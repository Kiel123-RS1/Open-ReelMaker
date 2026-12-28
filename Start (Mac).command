#!/bin/bash
# Double-click to open Open-ReelMaker on a Mac. On Linux, run it from a terminal.
cd "$(dirname "$0")" || exit 1
if ! command -v node >/dev/null; then echo "Node is missing. Get the LTS version from https://nodejs.org, install it, then open this again."; read -r -p "Press Enter to close."; exit 1; fi
[ -d node_modules ] || { echo "First start: fetching what it needs."; npm install --no-fund --no-audit || { read -r -p "That didn't work. Press Enter to close."; exit 1; }; }
# keep a Mac awake while this window is open, so reels go out on time
if command -v caffeinate >/dev/null; then caffeinate -i node bin/open-reelmaker.js; else node bin/open-reelmaker.js; fi
read -r -p "Open-ReelMaker has stopped. Press Enter to close."
