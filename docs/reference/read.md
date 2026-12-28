---
title: "GET reference: Read one row"
description: "Look up the URL, path parameters and headers for reading a single worksheet row by index. See which fields the Sheetson response includes."
---
# Read one row

Get one row by its index.

## HTTP Request

`GET https://api.sheetson.com/v2/sheets/{sheetName}/{rowIndex}`

## Path Parameters

- `sheetName`: The name of the tab, such as `Cities`.
- `rowIndex`: The row number in the sheet. The [first data row](../sheet-rows.md) is row 2.

## Headers

- `Authorization: Bearer YOUR_API_KEY`
- `X-Spreadsheet-Id: YOUR_SPREADSHEET_ID` — the ID of the spreadsheet that contains the tab.

See [Keys & Authentication](../index.md#keys-authentication).

## URL Parameters

For field selection, use the [list endpoint](list.md). This request uses the row number in the path.

## Request body

None.

## Response body

Require 200 OK and a `rowIndex` field. A 200 error object is not a row. For a populated row, the response is a single object with `rowIndex` and fields named after the column headers. There’s no `results` wrapper. A populated row can have a numeric index such as `3`. A blank position or a position left empty after deletion can return 200 with a string index such as `"5"` and no city fields. Don’t rely on a 404.

[Read a row by index](../manage-data/retrieve-rows.md) · [Status codes](../status-codes.md)
