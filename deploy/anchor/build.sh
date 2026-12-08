#!/bin/sh
# Build the Anchor server for the Pi (linux/arm64), with Campfire's tap (tap.go,
# campfire-tap.patch), and copy it there with its installer.
# Needs Go (any recent toolchain; a portable one from go.dev/dl works) and a checkout of
# github.com/garrettjoecox/anchor. Usage, from the repo root in Git Bash:
#   ANCHOR_SRC=/c/dev/_vendor/anchor GO=go sh deploy/anchor/build.sh
# then on the Pi: sudo sh ~/anchor/install.sh
set -e
cd "$(dirname "$0")"
here="$(pwd)"
out="$(mktemp -d)"
src="${ANCHOR_SRC:?set ANCHOR_SRC to the anchor checkout}"
# Campfire's read-only tap for the Hyrule Tracker: tap.go plus three one-line hooks.
if ! grep -q tapPacket "$src/client.go"; then
  cp "$here/tap.go" "$src/tap.go"
  (cd "$src" && git apply "$here/campfire-tap.patch")
fi
(cd "$src" && GOOS=linux GOARCH=arm64 CGO_ENABLED=0 "${GO:-go}" build -trimpath -ldflags='-s -w' -o "$out/anchor" .)
ssh pi 'mkdir -p ~/anchor'
scp -q "$out/anchor" "$here/anchor.service" "$here/install.sh" pi:anchor/
echo "Copied. Now run: ssh -t pi 'sudo sh ~/anchor/install.sh'"
