---
name: verify-sheetson-docs
description: Verify the Sheetson docs site (MkDocs) by running its cURL and JavaScript examples, as a reader copies them from the built pages, against a disposable loopback Sheetson API, with screenshots at 1440 and 375 wide. Use for any change to docs pages, code examples or mkdocs.yml.
---

# Verify Sheetson docs

A reader opens a page, copies a code block and runs it. `scripts/verify.cjs` does the same: it builds the site, reads each block from the built page in Chromium, runs it in `bash` or `node`, and records what the API received. Read [the feature map](features/README.md) to choose pages.

## Launch

Needs Node 22, `uv`, `curl`, and a `ralphilius/sheetson` checkout (the API and its fixture come from its `verify-sheetson` skill). Commit changes to both checkouts first. One-time setup:

```bash
export SHEETSON_REPO=/path/to/sheetson
(cd "$SHEETSON_REPO" && pnpm install --frozen-lockfile --filter "@sheetson/server..." \
  && pnpm --filter @sheetson/utils build && pnpm --filter @sheetson/shared build)
D="$HOME/.capy/work/verify-sheetson-docs/deps"
npm install --prefix "$D" --no-audit --no-fund playwright-core isomorphic-fetch
"$D/node_modules/.bin/playwright-core" install chromium
```

There is nothing to keep running: each `drive` starts the API, MongoDB, a recording proxy and a static server on loopback, and stops them before it exits.

## Doctor

```bash
.agents/skills/verify-sheetson-docs/scripts/verify.cjs doctor
```

Read-only. It checks both checkouts are clean and the dependencies, Chromium, `curl` and `uvx` exist. It prints the commits that `drive` will record.

## Drive

`drive` runs the pages' code with your user's permissions and no sandbox. Read the code blocks of a change you do not trust before you drive it.

```bash
.agents/skills/verify-sheetson-docs/scripts/verify.cjs drive manage-data/retrieve-rows manage-data/paginate-filter
```

Arguments are page routes without slashes at either end. Set `DOCS_REPO` to drive another docs checkout than the one holding this skill. On the shared device, run it under `flock -w 3600 ~/.capy/locks/heavy-job.lock timeout 600`.

Every `shell` and `javascript` block on a page runs; `html` and unlabelled output samples are skipped, and any other fence language fails. A block passes when all of these hold:

- it exits 0 and, for cURL, the next pasted line still runs;
- it sends exactly one request, and the API answers 2xx without an error object;
- on a mapped page, it uses the documented method and status (read 200, create 201, update 200, delete 204);
- a JavaScript block has a cURL block before it and sends the same method, path and query.

The only edits to the copied text are the ones a reader makes: `YOUR_API_KEY`, `YOUR_SPREADSHEET_ID`, and the API host, which points at the loopback proxy. A block with any other URL fails without running.

The command exits 1 on any failure, including a page with no runnable block.

## Evidence

`~/.capy/work/verify-sheetson-docs/<run>/evidence/` (or `EVIDENCE_DIR`) holds `transcript.json` (commits, each block's source, requests, status, output; keys redacted) and `<page>-{curl,js}-{1440,375}.png`. Look at the screenshots; the script does not judge layout.

This proves the examples against synthetic data and a fake Google. It does not prove the production API, plan limits, or the GitHub Pages deploy.

## Cleanup

`drive` stops its own processes and removes the run's `state/` and `site/`, also after a failure. Evidence stays. If a run is killed, stop only the process IDs it left, then delete that run's `state/` and `site/`.
