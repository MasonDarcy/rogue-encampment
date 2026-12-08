#!/bin/sh
# Build the Anchor server for the Pi (linux/arm64) and copy it there with its installer.
# Needs Go (any recent toolchain; a portable one from go.dev/dl works) and a checkout of
# github.com/garrettjoecox/anchor. Usage, from the repo root in Git Bash:
#   ANCHOR_SRC=/c/dev/_vendor/anchor GO=go sh deploy/anchor/build.sh
# then on the Pi: sudo sh ~/anchor/install.sh
set -e
cd "$(dirname "$0")"
here="$(pwd)"
out="$(mktemp -d)"
(cd "${ANCHOR_SRC:?set ANCHOR_SRC to the anchor checkout}" && GOOS=linux GOARCH=arm64 CGO_ENABLED=0 "${GO:-go}" build -trimpath -ldflags='-s -w' -o "$out/anchor" .)
ssh pi 'mkdir -p ~/anchor'
scp -q "$out/anchor" "$here/anchor.service" "$here/install.sh" pi:anchor/
echo "Copied. Now run: ssh -t pi 'sudo sh ~/anchor/install.sh'"
