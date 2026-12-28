---
title: "Google Sheets row indexes and column names"
description: "See how Sheetson uses the first row for field names and rowIndex to identify a data row. Follow links to read, update or delete a row."
---
# Google Sheets row indexes and column names

`rowIndex` is a position in the tab, not a permanent record ID. Row 1 contains column names. If A1 is `name` and A2 is `San Francisco`, the first data row has `rowIndex` 2 and a `name` field with the value `San Francisco`.

## Which number goes in the URL?

Use the row number shown at the left of the sheet. To read San Francisco from the [Cities example](getting-started.md), send `GET /v2/sheets/Cities/2`. A second request for `/v2/sheets/Cities/3` reads Paris, even though it’s only the second data row.

## Is the index always a number?

No. A list and a populated row can return a number, but an update can return a string such as `"5"`. A blank row can also return a string index with no data fields. Compare positions consistently and check the contents, not just the index.

## What happens when rows move?

If you insert a row above San Francisco, the city moves to row 3. Before a write, read the current row, require 200 and `rowIndex`, and compare a field you recognize. Stop if it doesn’t match.

[Read a row](manage-data/retrieve-rows.md) · [Update a row](manage-data/update-rows.md) · [Delete a row](manage-data/delete-rows.md)
