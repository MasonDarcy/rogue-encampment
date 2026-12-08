#!/bin/sh
# Ship code changes to the Pi and restart it (run from the repo root in Git Bash).
# Data (server/data) and the Showdown builds stay as they are on the Pi.
set -e
cd "$(dirname "$0")/.."
# The Pi has no git checkout: ship the history as a snapshot for the PATCH//NOTES activity.
node server/src/patchnotes.js
tar -cz --exclude='server/data' --exclude='server/node_modules' server deploy | ssh pi 'cd ~/campfire && cp server/package-lock.json /tmp/campfire-lock.old 2>/dev/null || true; tar -xz && if ! cmp -s server/package-lock.json /tmp/campfire-lock.old; then (cd server && npm ci --omit=dev --no-audit --no-fund); fi; sudo systemctl restart campfire && sleep 3 && systemctl is-active campfire'
