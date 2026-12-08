#!/bin/sh
# Builds the standalone Reliquary (Gems) page into deploy/reliquary/dist, from the real game files.
#   sh deploy/reliquary/build.sh            build
#   sh deploy/reliquary/build.sh --deploy   build, then copy to the Pi (/var/www/reliquary)
set -e
cd "$(dirname "$0")"
PUB=../../server/public
SRV=../../server/src
rm -rf dist && mkdir -p dist/js/activities dist/js/server
cp index.html standalone.js dist/
cp "$PUB/js/gem.js" "$PUB/js/gemClassic.js" dist/js/
cp "$PUB/js/activities/gems.js" dist/js/activities/
cp "$SRV/modules/gems.js" dist/js/server/gems.js
cp stubs/db.js stubs/state.js dist/js/
# util.js: just the DOM builder the game uses (Campfire's has app-wide imports).
node -e "
const s = require('fs').readFileSync('$PUB/js/util.js', 'utf8');
const a = s.indexOf('export function h('), b = s.indexOf('\n}', s.indexOf('function append(')) + 2;
require('fs').writeFileSync('dist/js/util.js', '// From Campfire util.js: the tiny DOM builder.\n' + s.slice(a, b) + '\n');
"
# style.css: the page, plus the game's rules from Campfire's stylesheet.
node -e "
const s = require('fs').readFileSync('$PUB/style.css', 'utf8').replace(/\r\n/g, '\n');
const a = s.indexOf('/* Gems, iteration 1'), end = '.gems-canvas {', b = s.indexOf('\n', s.indexOf(end)) + 1;
if (a < 0 || b <= 0) throw new Error('Gems styles not found');
const page = 'html, body { margin: 0; height: 100%; background: #060508; color: #dbdee1; font-family: \"Segoe UI\", system-ui, sans-serif; }\n.activity-body { position: fixed; inset: 0; }\n.stage-empty { margin: auto; color: #6d6f78; font-style: italic; }\nbutton { font: inherit; }\n';
require('fs').writeFileSync('dist/style.css', page + s.slice(a, b));
"
echo "built deploy/reliquary/dist"
if [ "$1" = "--deploy" ]; then
  ssh pi 'sudo mkdir -p /var/www/reliquary && sudo chown $(id -un):$(id -gn) /var/www/reliquary'
  scp -q -r dist/* pi:/var/www/reliquary/
  echo "copied to the Pi: https://m450n.lol/reliquary/"
fi
