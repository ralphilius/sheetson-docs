# Write rows

## Sub-features

- Add a row
- Update a row
- Delete a row

## How to get to it (user POV)

Manage data, then Add data, Update data or Delete data.

## Driving it with verify.cjs

`verify.cjs drive manage-data/create-rows manage-data/update-rows manage-data/delete-rows`. Pass: each block sends the documented write and the API answers 201, 200 or 204. Only create can pass today (see Gotchas).

## Gotchas

- The fake Google behind the API has no row update or delete, so update and delete answer 200 with `Not found in the fake.` and fail. Report them as not verified.
- The cURL and JavaScript blocks both write, so the second one runs on a changed sheet.
- The delete JavaScript example calls `r.json()` on what the real API sends as an empty 204, so it rejects there. That is a bug in the page; this stack does not show it.
