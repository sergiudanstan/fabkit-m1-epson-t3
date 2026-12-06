#!/bin/bash
cd -- "$(dirname -- "$0")" || exit 1
exec python3 - <<'PY'
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import subprocess
with ThreadingHTTPServer(('127.0.0.1', 0), SimpleHTTPRequestHandler) as server:
    url = f'http://127.0.0.1:{server.server_port}/'
    print(f'FabKit M1 cell: {url}\nKeep this Terminal window open while viewing.', flush=True)
    subprocess.run(['open', url], check=True)
    server.serve_forever()
PY
