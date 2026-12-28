---
title: "Add a row to Google Sheets with POST"
description: "Append a row to the Cities tab with a POST request. Match the JSON keys to your column headers and check the row index in the response."
---
# Add a row to Google Sheets with POST

Send a POST request to the tab URL, without a row number. Each JSON key should match a column name. This request adds Tokyo and Japan, leaving the population blank.

<a id="example-data"></a>

Use the [Cities test sheet](../getting-started.md) with `SHEETSON_API_KEY` and `SHEETSON_SPREADSHEET_ID` set on your server. Choose cURL or JavaScript. Run JavaScript as an ES module (`.mjs`) in Node.js 22 or later.

Use a fresh copy of the test sheet, Editor access for Sheetson and a key with write access. Run just one version of the request.

## Add a row

=== "cURL"

    ```sh
    curl -i -X POST 'https://api.sheetson.com/v2/sheets/Cities' \
      -H "Authorization: Bearer $SHEETSON_API_KEY" \
      -H "X-Spreadsheet-Id: $SHEETSON_SPREADSHEET_ID" \
      -H "Content-Type: application/json" \
      --data '{"name":"Tokyo","country":"Japan"}'
    ```

=== "JavaScript"

    ```js
    const url = new URL("https://api.sheetson.com/v2/sheets/Cities");
    const response = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.SHEETSON_API_KEY}`,
        "X-Spreadsheet-Id": process.env.SHEETSON_SPREADSHEET_ID,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({"name":"Tokyo","country":"Japan"})
    });
    if (response.status !== 201) throw new Error(`Sheetson returned ${response.status}`);
    const data = await response.json();
    if (data?.rowIndex == null || data.name !== "Tokyo" || data.country !== "Japan") {
      throw new Error("Unexpected Sheetson response");
    }
    console.log("Response checked");
    ```

Require 201 Created and a `rowIndex` field. A 200 response is not a successful append. On a fresh copy, look for Tokyo in row 5. Don’t assume the POST index is an integer. Open the sheet and confirm the new row. To verify it over HTTPS, use the single-row cURL example with `/Cities/5`. Sending the request again adds another row.

[POST request and response](../reference/create.md) · [Read the new row](retrieve-rows.md)
