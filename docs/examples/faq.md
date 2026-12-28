---
title: "Build an FAQ from Google Sheets"
description: "Organize questions and answers in Google Sheets and display them in an FAQ. This legacy example uses Sheetson, Handlebars and Bootstrap 4."
---
# Build an FAQ from Google Sheets

Give each question and answer its own row. The Handlebars template uses the question as the button label and the answer as the text that opens below it.

**Legacy example.** Use this page to see how spreadsheet columns map to the template. Don’t put your Sheetson key in browser code. Have your server [read the rows](../manage-data/retrieve-rows.md) and send the browser only the fields you want to publish.

## What goes in the FAQ tab?

| question | answer |
|---|---|
| Can I collect my order? | Yes. Choose pickup at checkout. |
| Where do I collect it? | Bring your order number to the front desk. |

Use `question` and `answer` as the column names. Keep each pair in the same row so it stays together when you rearrange the list.

## Fetch the rows and render the FAQ

Read the `FAQ` tab on your server. Require 200 and a `results` array before rendering. Pass the `results` array to the Handlebars template to render each question and answer. Keep `rowIndex` to give each answer a distinct ID on this page.

```handlebars
{{#each this}}
  <button type="button" data-toggle="collapse"
          data-target="#answer{{rowIndex}}" aria-expanded="false"
          aria-controls="answer{{rowIndex}}">{{question}}</button>
  <div class="collapse" id="answer{{rowIndex}}">{{answer}}</div>
{{/each}}
```

For the first row, the button says “Can I collect my order?” and points to `answer2`. This example illustrates Bootstrap 4 and jQuery markup. It isn’t a dependency guide for a new project.
