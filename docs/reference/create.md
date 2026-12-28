---
title: "POST reference: Create a row"
description: "Check the Sheetson POST endpoint, required headers and JSON body for adding a row to a worksheet. See what the create request returns."
---
# Create a row

Append a row to the selected tab.

## HTTP Request

`POST https://api.sheetson.com/v2/sheets/{sheetName}`

## Path Parameters

- `sheetName`: The name of the tab, such as `Cities`.

## Headers

- `Authorization: Bearer YOUR_API_KEY` (use a key with write access)
- `X-Spreadsheet-Id: YOUR_SPREADSHEET_ID` — the ID of the spreadsheet that contains the tab.
- `Content-Type: application/json`

See [Keys & Authentication](../index.md#keys-authentication).

## Request body

Send a JSON object with keys matching the header row. For the Cities tab: `{"name":"Tokyo","country":"Japan"}`.

## Response body

Require 201 Created and a `rowIndex` field. The response also includes the submitted fields. Don’t assume the returned index is an integer. Verify the position and contents with a fresh read before using it for a write.

[Add a row](../manage-data/create-rows.md) · [Status codes](../status-codes.md)
