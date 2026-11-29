#!/bin/sh
# usage: shot.sh URL OUT.png WIDTH HEIGHT
"/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --disable-gpu --hide-scrollbars \
  --virtual-time-budget=3000 --window-size=${3:-800},${4:-1400} --screenshot="$2" "$1" >/dev/null 2>&1
