---
title: "Update a Google Sheets row with PATCH"
description: "Send a PATCH request to the Cities tab with a row index and the fields to change. See how to update the population for San Francisco."
---
# Update a Google Sheets row with PATCH

Send a PATCH request to the row URL with the fields you want to change. This request changes the sample population for San Francisco from `3000000` to `3314000`.

<a id="example-data"></a>

Use the [Cities test sheet](../getting-started.md) with `SHEETSON_API_KEY` and `SHEETSON_SPREADSHEET_ID` set on your server. Choose cURL or JavaScript. Run JavaScript as an ES module (`.mjs`) in Node.js 22 or later.

Use a fresh copy of the test sheet, Editor access for Sheetson and a key with write access. Run just one version of the request.

## Update a row

Use a values-only test row. PATCH can rewrite other cells in the row with their displayed values, replacing formulas even in columns you didn’t send.

[Read row 2](retrieve-rows.md) first. Use the cURL example with `/Cities/2` instead of `/Cities/3`. Stop if the name isn’t San Francisco.

=== "cURL"

    ```sh
    curl -i -X PATCH 'https://api.sheetson.com/v2/sheets/Cities/2' \
      -H "Authorization: Bearer $SHEETSON_API_KEY" \
      -H "X-Spreadsheet-Id: $SHEETSON_SPREADSHEET_ID" \
      -H "Content-Type: application/json" \
      --data '{"population":"3314000"}'
    ```

=== "JavaScript"

    ```js
    const url = new URL("https://api.sheetson.com/v2/sheets/Cities/2");
    const response = await fetch(url, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${process.env.SHEETSON_API_KEY}`,
        "X-Spreadsheet-Id": process.env.SHEETSON_SPREADSHEET_ID,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({"population":"3314000"})
    });
    if (response.status !== 200) throw new Error(`Sheetson returned ${response.status}`);
    const data = await response.json();
    if (String(data?.rowIndex) !== "2" || data.population !== "3314000") {
      throw new Error("Unexpected Sheetson response");
    }
    console.log("Response checked");
    ```

Require 200 OK, `rowIndex` and the submitted population. The index may be a string such as `"2"`. A 200 response without the index is not confirmation. Read row 2 again to check the rest of the row. Don’t treat the update response as a fresh copy of every cell.

[PATCH request and response](../reference/update.md)
