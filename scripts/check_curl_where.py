import json
import pathlib
import re
import sys

docs = pathlib.Path(__file__).resolve().parent.parent / "docs"
total = failed = 0
for path in sorted(docs.rglob("*.md")):
    for number, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
        for value in re.findall(r"'where=([^']*)'", line):
            total += 1
            try:
                json.loads(value)
            except ValueError as error:
                failed += 1
                print(f"FAIL {path.relative_to(docs.parent)}:{number}: {value} ({error})")
print(f"{total} where= values checked, {failed} invalid")
sys.exit(1 if failed or not total else 0)
