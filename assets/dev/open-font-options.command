#!/bin/bash
# Double-click to open the font comparison page (assets/dev/font-options.html).
# It needs a local server: the page changes fonts inside the guides, which the browser blocks for files opened from a folder.
# Serves this repo on this computer only (127.0.0.1) until you close this window.
cd "$(dirname "$0")/../.." || exit 1
PORT=8777
URL="http://127.0.0.1:$PORT/assets/dev/font-options.html"
if curl -s -o /dev/null "http://127.0.0.1:$PORT/"; then
  open "$URL"   # already running from an earlier double-click
  exit 0
fi
python3 -m http.server "$PORT" --bind 127.0.0.1 >/dev/null 2>&1 &
SERVER=$!
trap 'kill "$SERVER" 2>/dev/null' EXIT
for _ in $(seq 1 30); do curl -s -o /dev/null "http://127.0.0.1:$PORT/" && break; sleep 0.1; done
open "$URL"
echo "Font options page is open at $URL"
echo "Leave this window open while you look. Close it (or press Ctrl+C) to stop the server."
wait "$SERVER"
