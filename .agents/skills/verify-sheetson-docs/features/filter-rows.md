# Filter, sort and paginate

## Sub-features

- Search with `where`
- Order ascending and descending
- `skip` and `limit`
- `keys`

## How to get to it (user POV)

Manage data, then Paginate & filter data.

## Driving it with verify.cjs

`verify.cjs drive manage-data/paginate-filter`. Pass: twelve blocks, each a GET that returns 200, in matching cURL and JavaScript pairs.

## Gotchas

- A query value encoded twice can still return 200 (`keys`), so compare the pair, not the status alone.
- The sheet has 10 data rows, so `skip=100` returns an empty list.
- The page says search and order need a paid plan. The loopback user does not prove plan limits.
