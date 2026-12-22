#!/bin/sh
# Project AEGIS - macOS launcher. Double-click to open the offline app.
DIR="$(cd "$(dirname "$0")" && pwd)"
open "$DIR/index.html"
