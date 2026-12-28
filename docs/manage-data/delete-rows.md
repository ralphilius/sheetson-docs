---
title: "Delete a Google Sheets row by index"
description: "Find the row index in your Google Sheets tab and send a DELETE request to Sheetson. Check the target row before you remove it."
---
# Delete a Google Sheets row by index

Send DELETE to the URL of the row you want to remove. This example deletes row 2, not the second city in the list.

<a id="example-data"></a>

Use the [Cities test sheet](../getting-started.md) with `SHEETSON_API_KEY` and `SHEETSON_SPREADSHEET_ID` set on your server. Choose cURL or JavaScript. Run JavaScript as an ES module (`.mjs`) in Node.js 22 or later.

Use a fresh copy of the test sheet, Editor access for Sheetson and a key with write access. Run just one version of the request.

## Delete a row

[Read row 2](retrieve-rows.md) using the cURL example with `/Cities/2`. Open the disposable spreadsheet and confirm its ID, the exact `Cities` tab name and row 2 in the sheet itself before you delete. Never try this against a live dataset. Continue only if row 2 is San Francisco and you mean to remove it.

=== "cURL"

    ```sh
    curl -i -X DELETE 'https://api.sheetson.com/v2/sheets/Cities/2' \
      -H "Authorization: Bearer $SHEETSON_API_KEY" \
      -H "X-Spreadsheet-Id: $SHEETSON_SPREADSHEET_ID"
    ```

=== "JavaScript"

    ```js
    const url = new URL("https://api.sheetson.com/v2/sheets/Cities/2");
    const response = await fetch(url, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${process.env.SHEETSON_API_KEY}`,
        "X-Spreadsheet-Id": process.env.SHEETSON_SPREADSHEET_ID
      }
    });
    if (response.status !== 204) throw new Error(`Sheetson returned ${response.status}`);
    console.log(response.status);
    ```

Accept only 204 No Content. A 200 response, even with JSON, is not confirmation of deletion. There’s no JSON to parse. List the rows again to check that San Francisco is gone. Paris may now occupy row 2. Don’t repeat the request: you could delete that row too.

[DELETE request and response](../reference/delete.md) · [How row indexes work](../sheet-rows.md)
