---
title: "DELETE reference: Remove a row"
description: "Review the Sheetson DELETE endpoint, required headers and path parameters before removing a row from a Google Sheets tab by index."
---
# Delete a row

Remove the row at the specified index. Verify the spreadsheet ID, exact tab name and row contents before sending the request. Test only on a disposable copy.

## HTTP Request

`DELETE https://api.sheetson.com/v2/sheets/{sheetName}/{rowIndex}`

## Path Parameters

- `sheetName`: The name of the tab, such as `Cities`.
- `rowIndex`: The row number in the sheet. The [first data row](../sheet-rows.md) is row 2.

## Headers

- `Authorization: Bearer YOUR_API_KEY` (use a key with write access)
- `X-Spreadsheet-Id: YOUR_SPREADSHEET_ID` — the ID of the spreadsheet that contains the tab.

See [Keys & Authentication](../index.md#keys-authentication).

## Request body

None.

## Response body

Require 204 No Content, not 200. There is no response body. List the rows again to verify removal. A GET at the same position can return 200 for a blank row or show a different record. Don’t repeat the DELETE.

[Delete a row by index](../manage-data/delete-rows.md) · [Status codes](../status-codes.md)
