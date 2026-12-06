#!/bin/sh
# One-time setup on the Pi (run there: sh ~/campfire/deploy/pi-install.sh).
# 1. Opens Campfire's port on the ZeroTier interface only (like copyparty/aura/codec).
# 2. Installs the systemd service (not started: deploy/cutover.sh starts it after copying the data).
set -e
sudo /usr/sbin/ufw allow in on ztsjsib42k to any port 9443 proto tcp comment 'campfire (ZeroTier)'
sudo cp "$(dirname "$0")/campfire.service" /etc/systemd/system/campfire.service
sudo systemctl daemon-reload
echo "Done. Campfire's port is open on ZeroTier and the service is installed (not started yet)."
