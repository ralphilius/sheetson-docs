---
title: "Connect a Google Sheet to the API"
description: "Set up a header row, share your spreadsheet with Sheetson and find the spreadsheet ID and tab name you need for your first API request."
---
# Connect a Google Sheet to the API

Create a test spreadsheet with a tab named `Cities`. Share the file with Sheetson, then use its ID and your API key to read the tab.

<a id="preparing-worksheets"></a>

## What goes in the first row?

Use the first row for column names. Sheetson uses those names as JSON keys for each data row. Enter these values in A1:C4 on an otherwise empty tab. Use the Plain text format for all three columns so the population values stay unformatted. These are test data, not census figures.

| name | country | population |
|---|---|---|
| San Francisco | USA | 3000000 |
| Paris | France | 12458000 |
| Boston | USA | 37400068 |

Here’s an illustrative first row from a list response:

```json
{"rowIndex":2,"name":"San Francisco","country":"USA","population":"3000000"}
```

See [how row indexes work](sheet-rows.md).

<a id="sharing-your-spreadsheet"></a>

## How do I share the spreadsheet?

Share the spreadsheet with `google@sheetson.com`. Choose Editor for this read-and-write walkthrough. Keep general access restricted. Confirm with Send or Share, then remove access when you finish the walkthrough. You don’t need to publish the spreadsheet.

![Google Sheets sharing dialog for google@sheetson.com](static/sheetson_preparation_01_docked.png)

*An earlier Google Sheets sharing dialog shows the setup for writes. The confirmation button may say Share or Send.*

<a id="getting-spreadsheet-id-and-sheet-name"></a>

## Where do I find the spreadsheet ID and tab name?

In the spreadsheet URL, copy the text between `/d/` and `/edit`. That’s the spreadsheet ID. Use the tab label at the bottom of the sheet, not the file title or the numeric `gid`. Match the capitalization of `Cities`.

## How do I make my first request?

Get your key as shown in [Keys & Authentication](index.md#keys-authentication). Set `SHEETSON_API_KEY` and `SHEETSON_SPREADSHEET_ID` in your server environment. Use a private shell on that server with tracing off. Keep keys out of browser code, URLs and shared shell history. Don’t save request headers or response rows in logs. Run this command:

```sh
curl -i 'https://api.sheetson.com/v2/sheets/Cities' \
  -H "Authorization: Bearer $SHEETSON_API_KEY" \
  -H "X-Spreadsheet-Id: $SHEETSON_SPREADSHEET_ID"
```

Require HTTP 200 and a `results` array with the three cities. A 200 response with `code` or `name` instead of `results` is an error, not an empty list. If the request fails, check the [status code](status-codes.md). Next, [read a single row](manage-data/retrieve-rows.md).
