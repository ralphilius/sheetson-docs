---
title: "API status codes and error responses"
description: "Troubleshoot Sheetson requests with HTTP status codes and error messages. Learn why a 403 response can be empty and what to check next."
---
# API status codes and error responses

Check the status and the response shape. Some errors have an empty body. Others return HTTP 200 with a JSON error object. If the expected fields are missing, inspect `code`, `name` and `message` when present. A row can have a `name` column too, so don’t use that field alone to detect errors.

## What does a successful request return?

| Status | Response |
|---|---|
| 200 OK | Require a `results` array for a list. For a row or update, check `rowIndex` and the expected fields. Blank and deleted positions can return 200 without data. |
| 201 Created | Require `rowIndex` alongside the submitted fields. |
| 204 No Content | Only 204 confirms deletion. Don’t parse a JSON body. |

## Why did my request fail?

| Status | What to check |
|---|---|
| 400 Bad Request | Use numbers for `limit` and `skip`. A malformed `where` filter returned 400. Send a valid JSON object. |
| 403 Forbidden | A missing or unrecognized API key or a missing spreadsheet ID can return 403 with no body. Check both headers. |
| 405 Method Not Allowed | A read-only key can’t write rows. A POST with one returned 405 with no body. Check the key and the method for this endpoint. |

These are common cases, not a complete list. If a write times out, check the sheet before retrying so you don’t append the same row twice.

See [Keys & Authentication](index.md#keys-authentication) and [row operations](crud.md).
