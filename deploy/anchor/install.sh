#!/bin/sh
# Install or update the Anchor co-op server on the Pi. Run on the Pi with sudo:
#   sudo sh ~/anchor/install.sh
# Expects ~/anchor/anchor (the linux-arm64 build) and ~/anchor/anchor.service next to this file.
set -e
here="$(cd "$(dirname "$0")" && pwd)"
install -d -m 755 /opt/anchor
install -m 755 "$here/anchor" /opt/anchor/anchor
install -m 644 "$here/anchor.service" /etc/systemd/system/anchor.service
# Friends on ZeroTier only: nothing from the internet or the home network.
ufw allow in on ztsjsib42k to any port 43383 proto tcp comment 'anchor: SoH co-op (ZeroTier)' >/dev/null
systemctl daemon-reload
systemctl enable --now anchor >/dev/null 2>&1
systemctl restart anchor
sleep 1
systemctl is-active anchor
