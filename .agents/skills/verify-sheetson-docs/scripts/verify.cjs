#!/usr/bin/env node
const { execFileSync, spawn } = require('node:child_process');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const { createRequire } = require('node:module');
const { setTimeout: sleep } = require('node:timers/promises');

const docs = path.resolve(process.env.DOCS_REPO || path.join(__dirname, '../../../..'));
const sheetson = process.env.SHEETSON_REPO && path.resolve(process.env.SHEETSON_REPO);
const work = path.join(os.homedir(), '.capy/work/verify-sheetson-docs');
const modules = path.join(work, 'deps/node_modules');
// What the pages in the feature map document; other pages accept any method and 2xx status.
const documented = {
  'manage-data/retrieve-rows': { methods: ['GET'], status: 200 },
  'manage-data/paginate-filter': { methods: ['GET'], status: 200 },
  'manage-data/create-rows': { methods: ['POST'], status: 201 },
  'manage-data/update-rows': { methods: ['PUT', 'PATCH'], status: 200 },
  'manage-data/delete-rows': { methods: ['DELETE'], status: 204 },
};
const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();

async function doctor() {
  if (!sheetson) throw new Error('Set SHEETSON_REPO to a ralphilius/sheetson checkout');
  for (const file of [
    path.join(sheetson, '.agents/skills/verify-sheetson/scripts/serve.cjs'),
    path.join(sheetson, 'apps/server/node_modules/express'),
    path.join(sheetson, 'packages/utils/dist'),
    path.join(modules, 'playwright-core'),
    path.join(modules, 'isomorphic-fetch'),
  ]) if (!fs.existsSync(file)) throw new Error(`Missing ${file}; see Launch`);
  const { chromium } = require(path.join(modules, 'playwright-core'));
  await (await chromium.launch()).close();
  for (const tool of ['curl', 'uvx']) execFileSync(tool, ['--version'], { stdio: 'ignore' });
  const commits = {};
  for (const [name, repo] of [['docs', docs], ['api', sheetson]]) {
    if (git(repo, 'status', '--porcelain')) throw new Error(`${repo} is not clean`);
    commits[name] = git(repo, 'rev-parse', 'HEAD');
  }
  console.log(`OK: docs ${commits.docs}, api ${commits.api}`);
  return commits;
}

const listen = handler => new Promise(resolve => {
  const server = http.createServer(handler);
  server.listen(0, '127.0.0.1', () => resolve({ server, url: `http://127.0.0.1:${server.address().port}` }));
});

// The API can answer 200 with an error object instead of a row or a list.
function apiError(text) {
  try {
    const body = JSON.parse(text);
    if (body.results || body.rowIndex !== undefined || !(body.code || body.error || body.message)) return undefined;
    return body.message || body.error?.message || String(body.error || body.code);
  } catch {
    return undefined;
  }
}

async function startApi(state) {
  const fixture = path.join(sheetson, '.agents/skills/verify-sheetson/scripts/sheets-fixture.cjs');
  const wrapper = path.join(state, 'serve-cities.cjs');
  fs.writeFileSync(wrapper, `const fixture = require(${JSON.stringify(fixture)});
fixture.spreadsheets[fixture.spreadsheetId].Cities = [['name','state','country','population'],
  ['San Francisco','CA','USA','3314000'],['Los Angeles','CA','USA','12458000'],['Washington, D.C.','null','USA','5207000'],
  ['Tokyo','null','Japan','37400068'],['Shanghai','null','China','25582000'],['Paris','null','France','10901000'],
  ['Sao Paulo','null','Brazil','21650000'],['Madrid','null','Spain','6497000'],['Toronto','null','Canada','6082000'],['Chicago','IL','USA','8864000']];
require(${JSON.stringify(path.join(path.dirname(fixture), 'serve.cjs'))});
`);
  const log = fs.openSync(path.join(state, 'server.log'), 'w', 0o600);
  const child = spawn(process.execPath, [wrapper, state], { stdio: ['ignore', log, log], env: { PATH: process.env.PATH, HOME: os.homedir() } });
  const stop = async () => {
    if (child.exitCode !== null || child.signalCode) return;
    child.kill('SIGTERM');
    for (let i = 0; i < 50 && child.exitCode === null && !child.signalCode; i++) await sleep(100);
    child.kill('SIGKILL');
  };
  try {
    const ready = path.join(state, 'ready.json');
    for (let i = 0; i < 1800 && !fs.existsSync(ready); i++) {
      if (child.exitCode !== null || child.signalCode) throw new Error('API exited during startup');
      await sleep(100);
    }
    const { port, keys } = JSON.parse(fs.readFileSync(ready));
    const url = `http://127.0.0.1:${port}`;
    const appRequire = createRequire(path.join(sheetson, 'apps/server/package.json'));
    const user = appRequire('@sheetson/utils/fixtures/sync-user.json');
    const { generateApiKey, generateReadonlyApiKey } = appRequire('@sheetson/utils/worker');
    const apiKey = await generateApiKey(keys.encryption, user.uid);
    const sync = await fetch(`${url}/internal/users/${user.uid}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${keys.sync}`, 'content-type': 'application/json' },
      body: JSON.stringify({ ...user.body, api_key: apiKey, readonly_api_key: await generateReadonlyApiKey(keys.encryption, user.uid) }),
    });
    if (!sync.ok) throw new Error(`Synthetic user sync returned ${sync.status}`);
    return { url, port, apiKey, stop };
  } catch (error) {
    await stop();
    error.message += `\n${fs.readFileSync(path.join(state, 'server.log'), 'utf8').slice(-2000)}`;
    throw error;
  }
}

// Examples run in their own process groups, so a stopped verifier has to end them itself.
const running = new Set();
for (const [signal, code] of [['SIGINT', 130], ['SIGTERM', 143]]) {
  process.on(signal, () => {
    for (const pid of running) process.kill(-pid, 'SIGKILL');
    process.exit(code);
  });
}

function run(command, args, input, env, cwd) {
  return new Promise(resolve => {
    const child = spawn(command, args, { env, cwd, detached: true });
    if (child.pid) running.add(child.pid);
    let output = '';
    let timedOut = false;
    child.stdout.on('data', data => { output += data; });
    child.stderr.on('data', data => { output += data; });
    const timer = setTimeout(() => {
      timedOut = true;
      process.kill(-child.pid, 'SIGKILL');
    }, 20000);
    const done = status => {
      running.delete(child.pid);
      clearTimeout(timer);
      resolve({ status, output, timedOut });
    };
    child.on('error', error => {
      output += error.message;
      done(127);
    });
    child.on('close', done);
    child.stdin.on('error', () => {});
    child.stdin.end(input);
  });
}

// The built page has no language on its code blocks, so it comes from the
// Markdown fences, which render in the same order.
function fenceLanguages(route) {
  const file = [`${route}.md`, `${route}/index.md`].map(name => path.join(docs, 'docs', name)).find(fs.existsSync);
  if (!file) throw new Error(`No Markdown source for ${route}`);
  const fences = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n').matchAll(/^([ \t]*)```[ \t]*([^\n`]*?)[ \t]*\n[\s\S]*?^\1```[ \t]*$/gm);
  return [...fences].map(fence => fence[2]);
}

async function drive(pages) {
  if (!pages.length) throw new Error('Name at least one page route, such as manage-data/retrieve-rows');
  const commits = await doctor();
  fs.mkdirSync(work, { recursive: true });
  const dir = fs.mkdtempSync(path.join(work, 'run-'));
  const state = path.join(dir, 'state');
  const site = path.join(dir, 'site');
  const evidence = path.resolve(process.env.EVIDENCE_DIR || path.join(dir, 'evidence'));
  for (const folder of [state, path.join(state, 'mongo'), evidence]) fs.mkdirSync(folder, { recursive: true });
  const transcript = { ...commits, at: new Date().toISOString(), passed: false, pages: {} };
  let api, proxy, files, browser;
  try {
    execFileSync('uvx', ['--with', 'mkdocs-material', 'mkdocs', 'build', '-q', '-f', path.join(docs, 'mkdocs.yml'), '-d', site], { stdio: ['ignore', 'ignore', 'pipe'] });
    api = await startApi(state);
    let requests = [];
    proxy = await listen((req, res) => {
      const url = new URL(req.url, 'http://proxy.invalid');
      const entry = { method: req.method, path: url.pathname, query: [...url.searchParams].sort() };
      requests.push(entry);
      if (req.url.startsWith('http') && url.hostname !== '127.0.0.1') {
        entry.status = 502;
        return res.writeHead(502).end();
      }
      const upstream = http.request({ host: '127.0.0.1', port: api.port, method: req.method, path: url.pathname + url.search, headers: req.headers }, reply => {
        entry.status = reply.statusCode;
        res.writeHead(reply.statusCode, reply.headers);
        const chunks = [];
        reply.on('data', chunk => chunks.push(chunk));
        reply.on('end', () => {
          entry.error = apiError(Buffer.concat(chunks).toString());
          res.end(Buffer.concat(chunks));
        });
      });
      upstream.on('error', () => res.destroy());
      req.pipe(upstream);
    });
    files = await listen((req, res) => {
      let file;
      try {
        file = path.join(site, decodeURIComponent(req.url.split('?')[0]));
        if (req.url.split('?')[0].endsWith('/')) file = path.join(file, 'index.html');
        if (!file.startsWith(site + path.sep) || !fs.statSync(file).isFile()) return res.writeHead(404).end();
      } catch {
        return res.writeHead(404).end();
      }
      const type = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg' }[path.extname(file)];
      res.writeHead(200, { 'content-type': type || 'application/octet-stream' });
      fs.createReadStream(file).pipe(res);
    });
    const { chromium } = require(path.join(modules, 'playwright-core'));
    browser = await chromium.launch();
    const redact = text => text.replaceAll(api.apiKey, 'API_KEY');
    for (const route of pages) {
      const blocks = transcript.pages[route] = [];
      const page = await browser.newPage();
      await page.route(url => url.hostname !== '127.0.0.1', r => r.abort());
      for (const width of [1440, 375]) {
        await page.setViewportSize({ width, height: 900 });
        const response = await page.goto(`${files.url}/${route}/`);
        if (!response.ok()) throw new Error(`${route} is not a page of the built site`);
        const name = `${evidence}/${path.basename(route)}`;
        await page.screenshot({ path: `${name}-curl-${width}.png`, fullPage: true });
        const tabs = await page.locator('.tabbed-labels label', { hasText: /javascript/i }).all();
        for (const tab of tabs) await tab.click();
        if (tabs.length) await page.screenshot({ path: `${name}-js-${width}.png`, fullPage: true });
      }
      const sources = await page.$$eval('pre', elements => elements.map(element => element.textContent));
      await page.close();
      let curlRequest;
      const languages = fenceLanguages(route);
      if (languages.length !== sources.length) {
        throw new Error(`${route}: ${sources.length} rendered code blocks, ${languages.length} in the Markdown`);
      }
      for (const [index, source] of sources.entries()) {
        const fence = languages[index];
        if (fence === 'html' || (fence === '' && !/^\s*curl |\bfetch\(/.test(source))) continue;
        const language = (fence === 'sh' || fence === 'shell') && /\bcurl\s/.test(source) ? 'curl'
          : (fence === 'js' || fence === 'javascript') && source.includes('fetch(') ? 'javascript' : null;
        if (!language) {
          blocks.push({ language: fence || 'unlabelled', source, failures: ['not a cURL (`sh` or `shell`) or fetch (`js` or `javascript`) example'] });
          curlRequest = undefined;
          continue;
        }
        const code = source.replace(/https?:\/\/api\.sheetson\.com/g, proxy.url)
          .replaceAll('YOUR_API_KEY', api.apiKey).replaceAll('YOUR_SPREADSHEET_ID', 'verify-sheetson');
        const pasted = code.endsWith('\n') ? code : `${code}\n`;
        const block = { language, source, failures: [] };
        blocks.push(block);
        requests = [];
        if ((code.match(/[a-z][a-z0-9+.-]*:\/\/[^\s"']+/gi) || []).some(url => !url.startsWith(proxy.url))) {
          block.failures.push('calls a URL other than the API');
        } else {
          const env = {
            PATH: process.env.PATH, HOME: state, NODE_PATH: modules,
            http_proxy: proxy.url, https_proxy: proxy.url, no_proxy: '127.0.0.1',
            SHEETSON_API_KEY: api.apiKey, SHEETSON_SPREADSHEET_ID: 'verify-sheetson',
          };
          let result;
          if (language === 'curl') {
            const report = 'set -o pipefail\ncurl() { command curl -sS -w "\\nHTTP %{http_code}\\n" "$@"; }\n';
            result = await run('bash', [], `${report}${pasted}echo next-command $?\n`, env, state);
            const next = /next-command (\d+)\n$/.exec(result.output);
            if (!next && !result.timedOut) block.failures.push('the next pasted line is read as part of the example');
            if (next) result.status = Number(next[1]);
          } else {
            fs.writeFileSync(path.join(state, 'example.js'), pasted);
            result = await run(process.execPath, [path.join(state, 'example.js')], '', env, state);
          }
          if (result.timedOut) block.failures.push('timed out');
          block.exit = result.status;
          block.output = redact(result.output).slice(0, 2000);
          if (result.status !== 0) block.failures.push(`exit ${result.status}`);
          if (requests.length !== 1) block.failures.push(`${requests.length} requests`);
          else if (!(requests[0].status >= 200 && requests[0].status < 300)) block.failures.push(`HTTP ${requests[0].status}`);
          else if (requests[0].error) block.failures.push(`HTTP ${requests[0].status} with an error: ${requests[0].error}`);
          else if (documented[route] && (!documented[route].methods.includes(requests[0].method) || documented[route].status !== requests[0].status)) {
            block.failures.push(`${requests[0].method} with HTTP ${requests[0].status}, the page documents ${documented[route].methods.join(' or ')} with ${documented[route].status}`);
          }
        }
        block.failures = block.failures.map(redact);
        block.requests = JSON.parse(redact(JSON.stringify(requests)));
        const sent = block.requests.length === 1 && JSON.stringify([requests[0].method, requests[0].path, requests[0].query]);
        if (language === 'curl') curlRequest = sent;
        else {
          if (curlRequest === undefined) block.failures.push('no cURL block before it');
          else if (curlRequest && sent && sent !== curlRequest) block.failures.push('differs from the cURL request');
          curlRequest = undefined;
        }
      }
      const failed = blocks.filter(block => block.failures.length);
      console.log(`${failed.length || !blocks.length ? 'FAIL' : 'PASS'} ${route}: ${blocks.length - failed.length}/${blocks.length} blocks`);
      blocks.forEach((block, i) => {
        if (block.failures.length) console.log(`  block ${i + 1} ${block.language}: ${block.failures.join('; ')}`);
      });
    }
    transcript.passed = Object.values(transcript.pages).every(blocks => blocks.length && blocks.every(block => !block.failures.length));
    process.exitCode = transcript.passed ? 0 : 1;
  } finally {
    try {
      fs.writeFileSync(path.join(evidence, 'transcript.json'), `${JSON.stringify(transcript, null, 2)}\n`);
    } finally {
      await browser?.close();
      proxy?.server.close();
      files?.server.close();
      await api?.stop();
      fs.rmSync(state, { recursive: true, force: true });
      fs.rmSync(site, { recursive: true, force: true });
    }
    console.log(`Evidence: ${evidence}`);
  }
}

const [command, ...pages] = process.argv.slice(2);
Promise.resolve()
  .then(() => {
    if (command === 'doctor') return doctor();
    if (command === 'drive') return drive(pages);
    throw new Error('Usage: verify.cjs doctor | drive <page route>...');
  })
  .catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
