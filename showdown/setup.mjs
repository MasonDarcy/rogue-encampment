/**
 * Sets up Pokémon Showdown for Campfire (see README-campfire.md). Run from anywhere:
 *   node showdown/setup.mjs
 * Clones the battle server and client at the versions Campfire was tested with, installs and
 * builds them, and applies the few local fixes the client build needs on Windows.
 */
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const here = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
const run = (cmd, cwd) => { console.log(`> ${cmd}`); execSync(cmd, { cwd, stdio: 'inherit' }); };
const PINS = { server: '7aa073fb2e466ad984fa24619312f87e42543a46', client: 'ce010f8d7c2a526368797e381a5be6b12f23a17b' };
const REPOS = { server: 'https://github.com/smogon/pokemon-showdown.git', client: 'https://github.com/smogon/pokemon-showdown-client.git' };

for (const [name, repo] of Object.entries(REPOS)) {
  const dir = path.join(here, name);
  if (!fs.existsSync(dir)) run(`git clone ${repo} ${name}`, here);
  run('git fetch --depth 1 origin ' + PINS[name], dir);
  run('git checkout --force ' + PINS[name], dir);
}

// Battle server
run('npm install --omit=dev --no-audit --no-fund', path.join(here, 'server'));
run('node build', path.join(here, 'server'));

// Client
const client = path.join(here, 'client');
run('npm install --no-audit --no-fund', client);
if (!fs.existsSync(path.join(client, 'config', 'config.js'))) fs.copyFileSync(path.join(client, 'config', 'config-example.js'), path.join(client, 'config', 'config.js'));
// Upstream's translation-template check fails on its own master; it only affects translations.
const tl = path.join(client, 'build-tools', 'translations.mts');
fs.writeFileSync(tl, fs.readFileSync(tl, 'utf8').split('\n').map((l) => (l.includes('UI translation template needs manual changes') && l.includes('throw')
  ? '\t\tconsole.warn(`(campfire) skipped ${update.errors.length} translation template warnings`);' : l)).join('\n'));
run('node build full', client);
// Git on Windows checks symlinks out as text files holding the target path: replace them.
const cfg = path.join(client, 'play.pokemonshowdown.com', 'config');
fs.copyFileSync(path.join(client, 'config', 'config.js'), path.join(cfg, 'config.js'));
for (const f of ['coil.json', 'colors.json']) fs.writeFileSync(path.join(cfg, f), '{}\n');
fs.writeFileSync(path.join(cfg, 'config-test.js'), '');
console.log('\nPokémon Showdown is ready. Restart the Campfire server to start it.');
