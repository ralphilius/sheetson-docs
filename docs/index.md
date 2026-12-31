---
title: "Google Sheets REST API documentation"
description: "Use Sheetson to read and write Google Sheets rows over HTTPS. Find the API endpoint, authentication headers, request format and status codes."
---
# Google Sheets REST API documentation

<a id="introduction"></a>

Sheetson lets you read and write Google Sheets rows over HTTPS. Use the spreadsheet ID to select the file and the tab name to select the worksheet.

[Connect a spreadsheet](getting-started.md), then [choose a row operation](crud.md).

<a id="api-endpoint"></a>

## Keys & Authentication

Get your API key from the [Dashboard](https://sheetson.com/dashboard/). Keep it on your server. Send these two headers on each request:

```text
Authorization: Bearer YOUR_API_KEY
X-Spreadsheet-Id: YOUR_SPREADSHEET_ID
```

To list rows in a tab named `Cities`, send `GET https://api.sheetson.com/v2/sheets/Cities`. For a JSON body, also send `Content-Type: application/json`. To change data, use a key with write access and share the spreadsheet with Sheetson as Editor.

## Status Codes

A successful read or update returns 200, but an error object can also arrive with 200. Require a `results` array for a list and `rowIndex` plus the expected fields for a populated row or an update. For a new row, require 201 and `rowIndex`. For a deletion, require 204 with no body. If the expected fields are missing, check `code`, `name` and `message` before retrying. See [API status codes and error responses](status-codes.md).

Using an AI agent? See [Google Sheets tool calling for AI agents](examples/ai-agents.md).
