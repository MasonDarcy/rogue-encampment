import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

/**
 * Patch notes: the git history of Campfire and of the group's two WoW servers, for the PATCH//NOTES
 * activity (a tab each).
 *
 * The live server has no git checkout (deploy/deploy.sh copies files), so the deploy runs this
 * file to write server/patchnotes.json first:   node server/src/patchnotes.js
 * When that file is missing (on a development PC), the notes are read from git directly.
 * The WoW repos are Campfire's siblings on the host PC (C:\dev\wotlk-server, C:\dev\bg3-wow); a project
 * whose repo isn't there is left out.
 *
 * { generated, projects: [{ id, name, live, dirty, releases, builds }] }
 * Each build: { hash, short, date, title, notes: [lines], areas: { area: [added, removed] },
 *               files, added, removed, ai, repo?, release? }
 * repo names a second repository a project draws on (the Runeword server's core fork); release is the
 * client update a commit announced (news.txt's "UPDATE vN"). Author e-mail addresses are left out on purpose.
 */

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '..', '..');
const DEV = path.resolve(REPO, '..');
const FILE = path.resolve(HERE, '..', 'patchnotes.json');

const areasBy = (rules) => (f) => rules.find(([re]) => re.test(f))?.[1] ?? 'other';

const PROJECTS = [
  {
    id: 'campfire', name: 'CAMPFIRE', path: '/srv/campfire',
    repos: [{
      dir: REPO,
      area: areasBy([
        [/^server\/src\//, 'server'],
        [/^server\/public\/js\/activities\//, 'activities'],
        [/^server\/public\//, 'app'],
        [/^desktop\//, 'desktop app'],
        [/^(scrabble|showdown)\//, 'games'],
        [/^(deploy|tools)\//, 'ops'],
        [/\.md$/, 'docs'],
      ]),
    }],
  },
  {
    id: 'runeword', name: 'RUNEWORD WOW', path: '/srv/wotlk-server',
    repos: [
      {
        dir: path.join(DEV, 'wotlk-server'),
        news: 'client-updates/news.txt',
        area: areasBy([
          [/^client-updates\/files\/Interface\//, 'addons'],
          [/^client-updates\//, 'client'],
          [/^custom-sql\/.*\.py$/, 'generators'],
          [/^custom-sql\//, 'world data'],
          [/^server\//, 'config'],
          [/\.(ps1|cmd|bat)$|^update-server|^server-cmd/, 'ops'],
          [/\.md$/, 'docs'],
        ]),
      },
      {
        // the AzerothCore fork: only our own commits, not upstream's thousands
        dir: path.join(DEV, 'wotlk-server', 'azerothcore-pb'), rev: 'custom', repo: 'core', ownOnly: true,
        area: areasBy([
          [/^modules\//, 'server modules'],
          [/^src\//, 'core'],
        ]),
      },
    ],
  },
  {
    id: 'bg3', name: 'BG3 WOW', path: '/srv/bg3-wow',
    repos: [{
      dir: path.join(DEV, 'bg3-wow'),
      area: areasBy([
        [/^addon\//, 'addon'],
        [/^tools\/launcher\/|\.cmd$/, 'launcher'],
        [/^tools\//, 'tools'],
        [/^(assets|data)\//, 'art & data'],
        [/^scripts\//, 'ops'],
        [/\.md$/, 'docs'],
      ]),
    }],
  },
];

function git(dir, args) {
  return execFileSync('git', args, { cwd: dir, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] });
}

/** Commit body → readable lines: "- " bullets joined with their wrapped continuations, trailers dropped. */
function noteLines(body) {
  const out = [];
  for (const raw of body.split('\n')) {
    const line = raw.trimEnd();
    if (!line.trim() || /^[\w-]+-by:/i.test(line.trim())) continue;
    if (/^\s*[-*•] /.test(line) || !out.length) out.push(line.replace(/^\s*[-*•] /, '').trim());
    else out[out.length - 1] += ` ${line.trim()}`;
  }
  return out;
}

/** {commit hash: "vN"} for the commits that first wrote each "UPDATE vN:" into a news file. */
function releases(dir, file) {
  const out = {}, seen = new Set();
  let hash = null;
  const log = git(dir, ['log', '--reverse', '--format=%x1e%H', '-p', '--unified=0', '--', file]);
  for (const line of log.split('\n')) {
    if (line.startsWith('\x1e')) { hash = line.slice(1).trim(); continue; }
    const m = /^\+UPDATE v(\d+):/.exec(line);
    if (m && hash && !seen.has(m[1])) { seen.add(m[1]); out[hash] = `v${m[1]}`; }
  }
  return out;
}

function repoBuilds(r) {
  const args = ['log', '--no-merges', '--numstat', '--format=%x1e%H%x1f%h%x1f%an%x1f%aI%x1f%s%x1f%b%x1f'];
  if (r.ownOnly) {
    let me = '';
    try { me = git(r.dir, ['config', 'user.name']).trim(); } catch { /* none */ }
    if (!me) return [];
    args.push(`--author=${me}`);
  }
  if (r.rev) args.push(r.rev);
  const raw = git(r.dir, args);
  const rel = r.news ? releases(r.dir, r.news) : {};
  const builds = [];
  for (const chunk of raw.split('\x1e')) {
    if (!chunk.trim()) continue;
    const [hash, short, author, date, title, body, stat = ''] = chunk.split('\x1f');
    const areas = {};
    let added = 0, removed = 0, files = 0;
    for (const l of stat.split('\n')) {
      const m = /^(\d+|-)\t(\d+|-)\t(.+)$/.exec(l.trim());
      if (!m) continue;
      const a = m[1] === '-' ? 0 : Number(m[1]), d = m[2] === '-' ? 0 : Number(m[2]);
      const area = r.area(m[3].replace(/^.*=> /, '').replace(/[{}]/g, ''));
      areas[area] ??= [0, 0];
      areas[area][0] += a; areas[area][1] += d;
      added += a; removed += d; files++;
    }
    const b = { hash, short: short.slice(0, 7), author, date, title, notes: noteLines(body), areas, files, added, removed, ai: /co-authored-by:.*(claude|anthropic)/i.test(body) };
    if (r.repo) b.repo = r.repo;
    if (rel[hash]) b.release = rel[hash];
    builds.push(b);
  }
  return builds;
}

function buildProject(p) {
  const builds = p.repos.filter((r) => fs.existsSync(path.join(r.dir, '.git'))).flatMap(repoBuilds);
  if (!builds.length) return null;
  builds.sort((a, b) => new Date(b.date) - new Date(a.date));
  let dirty = false;
  try { dirty = git(p.repos[0].dir, ['status', '--porcelain', '--untracked-files=no']).trim().length > 0; } catch { /* no git */ }
  const rel = builds.filter((b) => b.release);
  return { id: p.id, name: p.name, path: p.path, live: builds[0].hash, dirty, releases: rel.length, builds };
}

export function buildNotes() {
  const projects = [];
  for (const p of PROJECTS) {
    try { const built = buildProject(p); if (built) projects.push(built); } catch { /* a repo we can't read: leave it out */ }
  }
  return { generated: new Date().toISOString(), projects };
}

function headsNow() {
  return PROJECTS.flatMap((p) => p.repos).map((r) => {
    try { return git(r.dir, ['rev-parse', r.rev ?? 'HEAD']).trim(); } catch { return '-'; }
  }).join(',');
}

let cache = null;
function readNotes() {
  try {
    const st = fs.statSync(FILE);
    if (!cache || cache.mtime !== st.mtimeMs) cache = { mtime: st.mtimeMs, data: JSON.parse(fs.readFileSync(FILE, 'utf8')) };
    return cache.data;
  } catch { /* no snapshot: read git */ }
  // reading every repo's history takes seconds: only when one of them has moved (checked at most every 30 s)
  if (!cache?.live || Date.now() - cache.at > 30_000) {
    const heads = headsNow();
    if (!cache?.live || cache.heads !== heads) cache = { live: true, heads, data: buildNotes() };
    cache.at = Date.now();
  }
  return cache.data;
}

export function patchNotesRoutes(app, requireAuth) {
  app.get('/api/patchnotes', requireAuth, (req, res) => {
    try { res.json(readNotes()); } catch (e) { res.status(500).json({ error: `No patch notes available (${e.message})` }); }
  });
}

// `node server/src/patchnotes.js` writes the snapshot the deploy ships.
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const notes = buildNotes();
  fs.writeFileSync(FILE, JSON.stringify(notes));
  const kb = Math.round(fs.statSync(FILE).size / 1024);
  console.log(`patch notes: ${notes.projects.map((p) => `${p.id} ${p.builds.length} builds${p.dirty ? ' (+ uncommitted)' : ''}`).join(', ')} → ${path.relative(REPO, FILE)} (${kb} KB)`);
}
