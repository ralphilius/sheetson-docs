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

cURL blocks use `sh` or `shell`. Fetch blocks use `js` or `javascript`. The verifier skips `html` and unlabelled output samples and fails on other fence languages. A block passes when all of these hold:

- it exits 0 and, for cURL, the next pasted line still runs;
- it sends exactly one request, and the API answers 2xx without an error object;
- on a mapped page, it uses the documented method and status (read 200, create 201, update 200, delete 204);
- a JavaScript block has a cURL block before it and sends the same method, path and query.

The verifier sets `SHEETSON_API_KEY` and `SHEETSON_SPREADSHEET_ID` for the disposable fixture, fills `YOUR_API_KEY` and `YOUR_SPREADSHEET_ID` placeholders, and points the API host at the loopback proxy. A block with any other URL fails without running.

The command exits 1 on any failure, including a page with no runnable block.

Run `node --test .agents/skills/verify-sheetson-docs/scripts/verify.test.cjs` with the same setup and lock on Linux to check that all 14 paginate and filter examples pass. The regression uses GNU `timeout` to send TERM to the verifier's process group after nine minutes. The shell stays alive so `timeout` can send KILL to the group after another 30 seconds, even if the verifier exits first.

## Evidence

`~/.capy/work/verify-sheetson-docs/<run>/evidence/` (or `EVIDENCE_DIR`) holds `transcript.json` (commits, each block's source, requests, status, output; keys redacted) and `<page>-{curl,js}-{1440,375}.png`. Look at the screenshots; the script does not judge layout.

This proves the examples against synthetic data and a fake Google. It does not prove the production API, plan limits, or the GitHub Pages deploy.

## Cleanup

`drive` stops its own processes and removes the run's `state/` and `site/`, also after a failure. Evidence stays. If a run is killed, stop only the process IDs it left, then delete that run's `state/` and `site/`.
