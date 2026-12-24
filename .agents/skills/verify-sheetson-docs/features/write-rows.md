# Write rows

## Sub-features

- Add a row
- Update a row
- Delete a row

## How to get to it (user POV)

Manage data, then Add data, Update data or Delete data.

## Driving it with verify.cjs

`verify.cjs drive manage-data/create-rows manage-data/update-rows manage-data/delete-rows`. Pass: each block sends the documented write and the API answers 201, 200 or 204.

## Gotchas

- The cURL and JavaScript blocks both write, so the second one runs on a changed sheet.
- The delete JavaScript example calls `r.json()` on an empty 204 and fails. That is a bug in the page; do not relax the check.
