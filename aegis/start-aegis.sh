#!/usr/bin/env sh
# Project AEGIS - open the offline app in your default browser.
# No server, no install, no internet needed.
DIR="$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)"
if command -v xdg-open >/dev/null 2>&1; then
  xdg-open "$DIR/index.html"
elif command -v open >/dev/null 2>&1; then
  open "$DIR/index.html"
elif command -v sensible-browser >/dev/null 2>&1; then
  sensible-browser "$DIR/index.html"
else
  echo "Open this file in a web browser: $DIR/index.html"
fi
