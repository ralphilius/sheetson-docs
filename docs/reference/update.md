---
title: "PATCH reference: Update a row"
description: "Check the path, headers and JSON body for a Sheetson PATCH request. Specify the tab name and row index to update an existing row."
---
# Update a row

Change fields in the row at the specified index.

## HTTP Request

`PATCH https://api.sheetson.com/v2/sheets/{sheetName}/{rowIndex}`

PUT is also accepted at this URL. The guide uses PATCH.

## Path Parameters

- `sheetName`: The name of the tab, such as `Cities`.
- `rowIndex`: The row number in the sheet. The [first data row](../sheet-rows.md) is row 2.

## Headers

- `Authorization: Bearer YOUR_API_KEY` (use a key with write access)
- `X-Spreadsheet-Id: YOUR_SPREADSHEET_ID` — the ID of the spreadsheet that contains the tab.
- `Content-Type: application/json`

See [Keys & Authentication](../index.md#keys-authentication).

## Request body

Use a values-only test row. PATCH can replace formulas in other cells in the row with their displayed values. Send a JSON object with the fields to change. For the sample population: `{"population":"3314000"}`.

## Response body

Require 200 OK and a `rowIndex` field. A 200 error object is not confirmation. The response includes the fields you sent. The index can be a string: updating row 5 returned `"5"`. Read the row again to check the full result.

[Update a row with PATCH](../manage-data/update-rows.md) · [Status codes](../status-codes.md)
