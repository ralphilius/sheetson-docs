---
title: "GET reference: List rows"
description: "Look up the Sheetson list endpoint and its query parameters. Use limit, skip, order, keys and where to control the rows and fields you get back."
---
# List rows

Get a page of rows from the selected tab.

## HTTP Request

`GET https://api.sheetson.com/v2/sheets/{sheetName}`

## Path Parameters

- `sheetName`: The name of the tab, such as `Cities`.

## Headers

- `Authorization: Bearer YOUR_API_KEY`
- `X-Spreadsheet-Id: YOUR_SPREADSHEET_ID` — the ID of the spreadsheet that contains the tab.

See [Keys & Authentication](../index.md#keys-authentication).

## URL Parameters

| Parameter | Value |
|---|---|
| `limit` | Requested page size. By default, a request returns up to 24 rows. Set `limit` to get more: up to 1,000 on paid plans and up to 100 on the free plan. Use a positive number. In a three-row example, `limit=0` returned all three data rows. |
| `skip` | Number of rows to skip. Start at 0. |
| `order` | One column name. Use `name` for ascending order or `-name` for descending order. |
| `keys` | Comma-separated column names, such as `name,country`. |
| `where` | JSON filter, such as `{"country":{"$eq":"USA"}}`. See the [filter example](../manage-data/paginate-filter.md#search-data). |

With `where` or `order`, the header can appear as `rowIndex` 1, even in the middle of a page. Exclude it from displayed data, not from the raw count you use to advance `skip`.

## Request body

None.

## Response body

200 OK. Require an array in `results`; a 200 error object is not a page. `results` contains the rows for this page. `hasNextPage` tells you whether another page is available. An empty page has `results: []`.

[Filter, sort and paginate rows](../manage-data/paginate-filter.md) · [Status codes](../status-codes.md)
