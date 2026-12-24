# Read rows

## Sub-features

- Get a row by `rowIndex`
- Get multiple rows

## How to get to it (user POV)

Manage data, then Read data. Each example has a cURL and a JavaScript tab.

## Driving it with verify.cjs

`verify.cjs drive manage-data/retrieve-rows`. Pass: four blocks, each a GET that returns 200, and each JavaScript request equals its cURL request. Row 3 is Los Angeles.

## Gotchas

- A cURL block without `-G` and with `--data-urlencode` sends a POST.
