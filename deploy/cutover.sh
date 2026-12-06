#!/bin/sh
# Move the live server from this PC to the Pi (run from the repo root in Git Bash).
# Stops the PC server, copies server/data (database, uploads, Shared Files, TLS cert so the
# fingerprint stays the same, invite code) to the Pi, then starts and enables the Pi service.
set -e
cd "$(dirname "$0")/.."
echo "Stopping the PC server..."
pid=$(powershell -NoProfile -Command "(Get-NetTCPConnection -State Listen -LocalPort 8443 -ErrorAction SilentlyContinue).OwningProcess")
[ -n "$pid" ] && taskkill //PID "$pid" //T //F > /dev/null || true
sleep 1
echo "Copying data to the Pi..."
ssh pi 'mkdir -p ~/campfire/server && [ ! -e ~/campfire/server/data ] || mv ~/campfire/server/data ~/campfire/server/data.before-cutover.$(date +%s)'
tar -cz -C server data | ssh pi 'tar -xz -C ~/campfire/server && chmod 600 ~/campfire/server/data/*.pem 2>/dev/null; du -sh ~/campfire/server/data'
echo "Starting Campfire on the Pi..."
ssh pi 'sudo systemctl enable --now campfire && sleep 20 && systemctl --no-pager --lines=0 status campfire | head -3 && journalctl -u campfire --no-pager -n 15 | grep -E "URL|Cert|now listening"'
echo "Done: https://10.62.26.175:9443"
