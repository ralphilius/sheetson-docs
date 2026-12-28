---
title: "Create, read, update and delete sheet rows"
description: "See which Sheetson endpoint and HTTP method to use for each row operation, from adding a row to changing or deleting one by index."
---
# Create, read, update and delete sheet rows

Use `https://api.sheetson.com` as the base URL. Send the [authentication headers](index.md#keys-authentication) on every request. These are independent examples for the `Cities` tab from [Getting Started](getting-started.md), not a script to run in sequence.

| Task | Method and path | Body |
|---|---|---|
| [Add a row](manage-data/create-rows.md) | `POST /v2/sheets/Cities` | `{"name":"Tokyo","country":"Japan"}` |
| [List rows](reference/list.md) | `GET /v2/sheets/Cities` | None |
| [Read a row](reference/read.md) | `GET /v2/sheets/Cities/2` | None |
| [Update a row](manage-data/update-rows.md) | `PATCH /v2/sheets/Cities/2` | `{"population":"3314000"}` |
| [Delete a row](manage-data/delete-rows.md) | `DELETE /v2/sheets/Cities/2` | None |

For POST and PATCH, send `Content-Type: application/json`. Test writes on a copy of your spreadsheet. Before updating or deleting, verify the disposable file, the `Cities` tab and San Francisco in row 2. Avoid PATCH on rows with formulas: a formula can become its displayed value. Require 200 and a `results` array for lists, 200 with `rowIndex` and expected fields for populated rows or updates, 201 and `rowIndex` for creates, and exactly 204 for deletes. A 200 error object is not a successful row response. To narrow a list or fetch another page, see [Filter, sort and paginate rows](manage-data/paginate-filter.md).
