---
title: "Read Google Sheets rows with GET"
description: "Request one row by index or list rows in a Google Sheets tab. Compare the JSON for a single city with the results array for multiple cities."
---
# Read Google Sheets rows with GET

Add a row number to the tab URL to read one row. Leave it off to get a page of rows in a `results` array.

<a id="example-data"></a>

Use the [Cities test sheet](../getting-started.md) with `SHEETSON_API_KEY` and `SHEETSON_SPREADSHEET_ID` set on your server. Choose cURL or JavaScript. Run JavaScript as an ES module (`.mjs`) in Node.js 22 or later.

## Get a row

Row 3 contains Paris. Send a GET request to `/Cities/3`.

=== "cURL"

    ```sh
    curl -i 'https://api.sheetson.com/v2/sheets/Cities/3' \
      -H "Authorization: Bearer $SHEETSON_API_KEY" \
      -H "X-Spreadsheet-Id: $SHEETSON_SPREADSHEET_ID"
    ```

=== "JavaScript"

    ```js
    const url = new URL("https://api.sheetson.com/v2/sheets/Cities/3");
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${process.env.SHEETSON_API_KEY}`,
        "X-Spreadsheet-Id": process.env.SHEETSON_SPREADSHEET_ID
      }
    });
    if (response.status !== 200) throw new Error(`Sheetson returned ${response.status}`);
    const data = await response.json();
    if (String(data?.rowIndex) !== "3" || data.name !== "Paris") {
      throw new Error("Unexpected Sheetson response");
    }
    console.log("Response checked");
    ```

Require HTTP 200 and check both `rowIndex` and the fields you expect. The index alone doesn’t prove the row contains data. A blank row can return 200 with a string index and no city fields. Here’s an illustrative populated row with a numeric index:

```json
{"rowIndex":3,"name":"Paris","country":"France","population":"12458000"}
```

## Get multiple rows

Send a GET request to the tab URL to list rows.

=== "cURL"

    ```sh
    curl -i 'https://api.sheetson.com/v2/sheets/Cities' \
      -H "Authorization: Bearer $SHEETSON_API_KEY" \
      -H "X-Spreadsheet-Id: $SHEETSON_SPREADSHEET_ID"
    ```

=== "JavaScript"

    ```js
    const url = new URL("https://api.sheetson.com/v2/sheets/Cities");
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${process.env.SHEETSON_API_KEY}`,
        "X-Spreadsheet-Id": process.env.SHEETSON_SPREADSHEET_ID
      }
    });
    if (response.status !== 200) throw new Error(`Sheetson returned ${response.status}`);
    const data = await response.json();
    if (!Array.isArray(data?.results)) {
      throw new Error("Unexpected Sheetson response");
    }
    console.log("Response checked");
    ```

Require HTTP 200 and an array in `results`. On the unmodified test sheet, the response looks like this:

```json
{
  "results": [
    {"rowIndex":2,"name":"San Francisco","country":"USA","population":"3000000"},
    {"rowIndex":3,"name":"Paris","country":"France","population":"12458000"},
    {"rowIndex":4,"name":"Boston","country":"USA","population":"37400068"}
  ],
  "hasNextPage": false
}
```

## Filter rows

To find the two cities in the USA, see [Filter, sort and paginate rows](paginate-filter.md). For the exact request formats, see [Read one row](../reference/read.md) and [List rows](../reference/list.md).
