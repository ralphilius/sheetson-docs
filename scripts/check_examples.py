import http.server
import json
import os
import pathlib
import re
import subprocess
import sys
import tempfile
import textwrap
import threading
import urllib.parse

docs = pathlib.Path(__file__).resolve().parent.parent / "docs"
run_pages = {"manage-data/paginate-filter.md", "manage-data/retrieve-rows.md"}
fence = re.compile(r"^([ \t]*)```[ \t]*(shell|javascript)[ \t]*\n(.*?)^\1```", re.M | re.S | re.I)
requests = []
failures = []


class Api(http.server.BaseHTTPRequestHandler):
    def handle_request(self):
        self.rfile.read(int(self.headers.get("Content-Length") or 0))
        url = urllib.parse.urlsplit(self.path)
        query = urllib.parse.parse_qs(url.query)
        requests.append((self.command, url.path, query))
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.end_headers()
        self.wfile.write(b'{"results": []}')

    do_GET = do_POST = do_PUT = do_PATCH = do_DELETE = handle_request

    def log_message(self, *args):
        pass


def run(command, stdin=None, env=None):
    requests.clear()
    return subprocess.run(command, input=stdin, env=env, capture_output=True, text=True, timeout=30)


server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Api)
threading.Thread(target=server.serve_forever, daemon=True).start()
local = f"http://127.0.0.1:{server.server_port}"

with tempfile.TemporaryDirectory() as temporary:
    module = pathlib.Path(temporary, "node_modules", "isomorphic-fetch")
    module.mkdir(parents=True)
    module.joinpath("index.js").write_text("module.exports = fetch;\n")
    script = pathlib.Path(temporary, "example.js")
    checked = 0
    for path in sorted(docs.rglob("*.md")):
        page = path.relative_to(docs).as_posix()
        text = path.read_text(encoding="utf-8")
        curl_request = None
        for match in fence.finditer(text):
            language = match[2].lower()
            code = textwrap.dedent(match[3])
            where = f"docs/{page}:{text[:match.start()].count(chr(10)) + 1} {language}"
            code = re.sub(r"https?://api\.sheetson\.com", local, code)
            checked += 1
            if language == "shell":
                result = run(["bash"], stdin=code + "echo next-command $?\n", env={**os.environ, "http_proxy": local, "no_proxy": "127.0.0.1"})
                pasted = re.search(r"next-command (\d+)\n\Z", result.stdout)
                if not pasted:
                    failures.append(f"{where}: the next pasted line is read as part of the example")
                    curl_request = None
                    continue
            else:
                script.write_text(code)
                result = run(["node", "--check", str(script)])
                if result.returncode:
                    error = next((line for line in result.stderr.splitlines() if "Error" in line), "")
                    failures.append(f"{where}: {error}")
                    continue
            if page not in run_pages:
                continue
            if language == "javascript":
                result = run(["node", str(script)], env={**os.environ, "NODE_PATH": str(module.parent)})
            status = int(pasted[1]) if language == "shell" else result.returncode
            if language == "shell":
                curl_request = None
            if status or len(requests) != 1:
                failures.append(f"{where}: exit {status}, {len(requests)} requests")
            elif language == "shell":
                if requests[0][0] == "GET":
                    curl_request = requests[0]
                else:
                    failures.append(f"{where}: sends {requests[0][0]} for a read example")
            elif curl_request and requests[0] != curl_request:
                failures.append(f"{where}: sends {json.dumps(requests[0])}, cURL sends {json.dumps(curl_request)}")

server.shutdown()
for failure in failures:
    print(f"FAIL {failure}")
print(f"{checked} examples checked, {len(failures)} failures")
sys.exit(1 if failures or not checked else 0)
