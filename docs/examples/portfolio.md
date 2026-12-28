---
title: "Build a portfolio with Vue and Google Sheets"
description: "Structure portfolio entries in a spreadsheet and use a Vue template to display the rows. See how the Sheetson response maps to the page."
---
# Build a portfolio with Vue and Google Sheets

Use one tab for information shared across the page and another for individual projects. In Vue, render the page title once and repeat a card for each project.

**Legacy example.** Use this page to see how spreadsheet columns map to the template. Don’t put your Sheetson key in browser code. Have your server [read the rows](../manage-data/retrieve-rows.md) and send the browser only the fields you want to publish.

## Spreadsheet structure

Put these columns and one data row in `Meta`:

| title | introduction |
|---|---|
| Studio projects | Maps and posters for local events. |

In `PortfolioItems`, put each project on its own row:

| title | description |
|---|---|
| Market map | A walking map for the Saturday market. |
| Summer concerts | A poster series for the park stage. |

## How do the two responses fit together?

Read the `Meta` and `PortfolioItems` tabs on your server. Require 200 and a `results` array for each response. Use the Meta row for page details and the PortfolioItems rows for the project list. Pass the first response’s `results[0]` as `meta` and the second response’s `results` array as `items`. Check that the Meta row exists before rendering.

```html
<section>
  <h2>{{ meta.title }}</h2>
  <p>{{ meta.introduction }}</p>
  <article v-for="item in items" :key="item.rowIndex">
    <h3>{{ item.title }}</h3>
    <p>{{ item.description }}</p>
  </article>
</section>
```

The heading reads “Studio projects”. The two cards read “Market map” and “Summer concerts”. This example illustrates a Vue template. Use the Vue version and build setup supported by your project.
