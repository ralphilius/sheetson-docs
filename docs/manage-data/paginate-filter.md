---
title: "Filter, sort and paginate Google Sheets rows"
description: "Filter the Cities tab by country or population, sort by name and page through rows. Use the keys parameter to choose which fields to return."
---
# Filter, sort and paginate Google Sheets rows

Use `limit` and `skip` to read a page at a time. Use `where` to select matching rows, `order` to sort them and `keys` to choose the fields you get back.

<a id="example-data"></a>

Use the [Cities test sheet](../getting-started.md) with `SHEETSON_API_KEY` and `SHEETSON_SPREADSHEET_ID` set on your server. Choose cURL or JavaScript. Run JavaScript as an ES module (`.mjs`) in Node.js 22 or later.

For every list example, check for HTTP 200 and an array in `results`. An error object can come back with 200. Check `code`, `name` and `message` if the array is missing.

**Watch for the header.** A request with `where` or `order` can include the column names as a result with `rowIndex` 1. Discard that row before displaying data or selecting a row for a write. It takes a place on the page, so advance `skip` by the number of rows the API returned, not the number left after removing the header. Check `hasNextPage` even when no data rows remain on that page.

## Search data

You can filter rows for free. On both plans, `where` searches only the first 1,000 data rows. The `limit` parameter sets the page size, not how many rows `where` searches.

Send `where` as JSON. The following text search finds rows where `country` contains `USA`, ignoring case. On the sample sheet that gives you San Francisco and Boston. Use `{"country":{"$eq":"USA"}}` for an exact match instead.

=== "cURL"

    ```sh
    curl -i -G 'https://api.sheetson.com/v2/sheets/Cities' \
      --data-urlencode 'where={"country":"USA"}' \
      -H "Authorization: Bearer $SHEETSON_API_KEY" \
      -H "X-Spreadsheet-Id: $SHEETSON_SPREADSHEET_ID"
    ```

=== "JavaScript"

    ```js
    const url = new URL("https://api.sheetson.com/v2/sheets/Cities");
    url.searchParams.set("where", JSON.stringify({"country":"USA"}));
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
    const rows = data.results.filter(row => Number(row.rowIndex) !== 1);
    console.log(rows.length, data.hasNextPage);
    ```

Use these operators in the `where` parameter:

| Operator | Match |
|---|---|
| `$lt` | Less than |
| `$lte` | Less than or equal to |
| `$gt` | Greater than |
| `$gte` | Greater than or equal to |
| `$eq` | Equal to |
| `$neq` | Not equal to |
| `$text` | Contains the text, ignoring case |

This example pairs a lower bound (`$gte`) with an upper bound (`$lte`) on `population`. The sample cells contain text. Check the returned values before relying on a numeric comparison.

=== "cURL"

    ```sh
    curl -i -G 'https://api.sheetson.com/v2/sheets/Cities' \
      --data-urlencode 'where={"population":{"$gte":10000000,"$lte":30000000}}' \
      -H "Authorization: Bearer $SHEETSON_API_KEY" \
      -H "X-Spreadsheet-Id: $SHEETSON_SPREADSHEET_ID"
    ```

=== "JavaScript"

    ```js
    const url = new URL("https://api.sheetson.com/v2/sheets/Cities");
    url.searchParams.set("where", JSON.stringify({"population":{"$gte":10000000,"$lte":30000000}}));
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
    const rows = data.results.filter(row => Number(row.rowIndex) !== 1);
    console.log(rows.length, data.hasNextPage);
    ```

## Order data

Sort by `name`. On the three-city sheet, the raw order was Boston, the header (`name`), Paris, San Francisco. Remove row 1 by index, not by dropping the first result:

=== "cURL"

    ```sh
    curl -i -G 'https://api.sheetson.com/v2/sheets/Cities' \
      --data-urlencode 'order=name' \
      -H "Authorization: Bearer $SHEETSON_API_KEY" \
      -H "X-Spreadsheet-Id: $SHEETSON_SPREADSHEET_ID"
    ```

=== "JavaScript"

    ```js
    const url = new URL("https://api.sheetson.com/v2/sheets/Cities");
    url.searchParams.set("order", "name");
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
    const rows = data.results.filter(row => Number(row.rowIndex) !== 1);
    console.log(rows.length, data.hasNextPage);
    ```

Prefix the field with a minus sign for descending order. With Tokyo added as row 5, the raw order was Tokyo, San Francisco, Paris, the header (`name`), Boston. Without Tokyo, look for San Francisco first. Discard row 1 again:

=== "cURL"

    ```sh
    curl -i -G 'https://api.sheetson.com/v2/sheets/Cities' \
      --data-urlencode 'order=-name' \
      -H "Authorization: Bearer $SHEETSON_API_KEY" \
      -H "X-Spreadsheet-Id: $SHEETSON_SPREADSHEET_ID"
    ```

=== "JavaScript"

    ```js
    const url = new URL("https://api.sheetson.com/v2/sheets/Cities");
    url.searchParams.set("order", "-name");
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
    const rows = data.results.filter(row => Number(row.rowIndex) !== 1);
    console.log(rows.length, data.hasNextPage);
    ```

## Paginate data

By default, a request returns up to 24 rows. Set `limit` to get more: up to 1,000 on paid plans and up to 100 on the free plan.

!!! note "Changed on December 31, 2026"

    Paid plans can now get up to 1,000 rows per request. Before, every request stopped at 100. If your code sets `limit` above 100 but moves `skip` forward by 100, it will now receive duplicate rows. Set `limit=100` to keep the old behaviour, or set `limit` to at most 1,000 and move `skip` forward by that same number until `hasNextPage` is `false`.

Use a positive `limit` for the page size. With three data rows, `limit=1&skip=1` returned the second city and `skip=3` returned an empty array in `results`. In that same example, `limit=0` returned all three rows. Don’t use zero to ask for an empty page or assume it will return every row in a larger sheet.

Start with `limit=2` and `skip=0` for the first two cities:

=== "cURL"

    ```sh
    curl -i -G 'https://api.sheetson.com/v2/sheets/Cities' \
      --data-urlencode 'skip=0' \
      --data-urlencode 'limit=2' \
      -H "Authorization: Bearer $SHEETSON_API_KEY" \
      -H "X-Spreadsheet-Id: $SHEETSON_SPREADSHEET_ID"
    ```

=== "JavaScript"

    ```js
    const url = new URL("https://api.sheetson.com/v2/sheets/Cities");
    url.searchParams.set("skip", "0");
    url.searchParams.set("limit", "2");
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

Require 200 and a `results` array. If `hasNextPage` is `true`, advance `skip` by two to read the next page:

=== "cURL"

    ```sh
    curl -i -G 'https://api.sheetson.com/v2/sheets/Cities' \
      --data-urlencode 'skip=2' \
      --data-urlencode 'limit=2' \
      -H "Authorization: Bearer $SHEETSON_API_KEY" \
      -H "X-Spreadsheet-Id: $SHEETSON_SPREADSHEET_ID"
    ```

=== "JavaScript"

    ```js
    const url = new URL("https://api.sheetson.com/v2/sheets/Cities");
    url.searchParams.set("skip", "2");
    url.searchParams.set("limit", "2");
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

On the sample sheet the second page contains Boston and `hasNextPage` is `false`. Keep the same page size as you move through this example. If rows are added or removed between requests, the positions can change.

## Restrict fields returned

Set `keys` to a comma-separated list of column names. This request returns the name and country with each row’s `rowIndex`, without the population:

=== "cURL"

    ```sh
    curl -i -G 'https://api.sheetson.com/v2/sheets/Cities' \
      --data-urlencode 'keys=name,country' \
      -H "Authorization: Bearer $SHEETSON_API_KEY" \
      -H "X-Spreadsheet-Id: $SHEETSON_SPREADSHEET_ID"
    ```

=== "JavaScript"

    ```js
    const url = new URL("https://api.sheetson.com/v2/sheets/Cities");
    url.searchParams.set("keys", "name,country");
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

See the [list parameter reference](../reference/list.md) and [API status codes](../status-codes.md).
