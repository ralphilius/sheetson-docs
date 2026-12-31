---
title: "Google Sheets tool calling for AI agents"
description: "Give an AI agent a tool that reads Google Sheets rows through the Sheetson REST API, with OpenAI function calling and Claude tool use wiring."
---
# Google Sheets tool calling for AI agents

An AI agent can read your Google Sheet through a tool that your own code runs: the model asks for rows, your app calls the Sheetson REST API, and your app sends the rows back. There is no Sheetson MCP server today.

## What do you need?

You need the `Cities` test sheet from [Getting Started](../getting-started.md), shared as shown there, and Node.js 22 or later. On your server, set `SHEETSON_API_KEY` to your key from the [Dashboard](https://sheetson.com/dashboard/) and `SHEETSON_SPREADSHEET_ID` to the spreadsheet ID. Never put the key in a prompt.

## How do you define the tool?

Put both code blocks in one `.mjs` file. Your code fixes the sheet and columns. The model only chooses how many rows to read, up to 20.

```javascript
const listRowsSchema = {
  type: "object", properties: { limit: { type: "integer", description: "Rows to read, 1 to 20" } },
  required: ["limit"],
  additionalProperties: false
};

async function listRows({ limit }) {
  const url = new URL("https://api.sheetson.com/v2/sheets/Cities");
  url.searchParams.set("limit", Math.min(Math.max(Math.trunc(limit) || 5, 1), 20));
  url.searchParams.set("keys", "name,country");
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${process.env.SHEETSON_API_KEY}`,
      "X-Spreadsheet-Id": process.env.SHEETSON_SPREADSHEET_ID }
  });
  const data = await res.json().catch(() => null);
  if (!res.ok || !Array.isArray(data?.results)) {
    throw new Error(`Sheetson error (HTTP ${res.status}): ${data?.message ?? data?.name ?? "no results"}`);
  }
  return data.results; // [{ rowIndex: 2, name: "San Francisco", country: "USA" }, ...]
}
```

A response without a `results` array is an error, even with status 200, so the handler throws instead of returning an empty list. See [status codes](../status-codes.md).

## How do you connect it to OpenAI or Claude?

```javascript
const description = "Read rows from the Cities tab of a Google Sheet.";

// OpenAI Responses API: pass openaiTools as "tools"
const openaiTools = [{ type: "function", name: "list_rows", description, parameters: listRowsSchema }];
async function openaiResult(call) { // an output item with type "function_call"
  const rows = await listRows(JSON.parse(call.arguments));
  return { type: "function_call_output", call_id: call.call_id, output: JSON.stringify(rows) };
}

// Claude Messages API: pass claudeTools as "tools"
const claudeTools = [{ name: "list_rows", description, input_schema: listRowsSchema }];
async function claudeResult(block) { // a content block with type "tool_use"
  const rows = await listRows(block.input);
  return { type: "tool_result", tool_use_id: block.id, content: JSON.stringify(rows) };
}
```

- **OpenAI:** add the response's `output` items to your input, then a `function_call_output` for each call, and send the next request.
- **Claude:** add the response's `content` as an `assistant` message, then a `user` message with a `tool_result` for each call, and send the next request.

If `listRows` throws, send the error message back as the result (for Claude, with `is_error: true`). Returned rows go to the model provider, so list only the columns the model needs in `keys`. See also [Filter, sort and paginate rows](../manage-data/paginate-filter.md).
