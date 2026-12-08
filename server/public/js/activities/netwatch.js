import { h, add } from '../util.js';
import { skinPicker } from './termSkins.js';
import { HEROES, heroOf, loadHero } from '../heroes.js';
import { state } from '../state.js';
import { assess } from './netwatchHealth.js';

/**
 * NET//WATCH: a live map of the ZeroTier network and what Campfire is sending across it, with a
 * log of what happens and a plain-English note on each thing.
 *
 * The Pi is in the middle; every device on the network sits on the ring around it. Lines are
 * links: to the Pi (measured by the server) and straight between computers (voice, game streams,
 * feeds; each app reports its own while this is open). Dots on a line are data moving, more dots
 * means more data. Nothing here shows *what* is sent, only that it is and how much.
 * Server side: src/netwatch.js.
 */

// ---------------- "check my computer" ----------------
// The last result is kept while the app is open (only you ever receive it).
let myCheck = null;
let myHealth = null; // the desktop app's security check-up of this PC (never leaves it)
const VERDICT = {
  stealth: { title: 'STEALTHY', cls: 'good', text: `Your computer didn't answer on any of the doors the Pi knocked on. Its firewall ignores knocks from the network, which is exactly what you want.` },
  closed: { title: 'CLOSED', cls: 'good', text: `Nothing is open. Your computer answers "nobody here" instead of staying silent, which is fine: some firewalls do that.` },
  open: { title: 'OPEN, LOW RISK', cls: 'warn', text: `A few things are open, but nothing attackers usually go for. Make sure you meant them to be.` },
  risky: { title: 'EXPOSED', cls: 'hot', text: `Services that attackers and worms try first can be reached by every device on the ZeroTier network. If any friend's computer ever got infected, it could try these on yours.` },
};
const FIX = `How to fix it on Windows: Settings → Network & internet → Advanced network settings, find the ZeroTier adapter, open its network and set it to "Public network". Windows Firewall then shields file sharing, Remote Desktop and the like from ZeroTier. Or switch the service off if you don't use it. On a Mac: System Settings → Network → Firewall → on.`;

// ---------------- what each kind of link is ----------------
const FLOW = {
  app: { label: 'APP LINK', c: 'p', what: 'The Campfire app\'s always-open line to the Pi: one encrypted WebSocket. Chat messages, who\'s online, typing dots, activity moves, and the introductions that set up calls all travel on it. When nothing\'s happening it still sends a tiny heartbeat every 25 seconds or so, so each end knows the other is still there.', sees: 'The Pi reads this traffic: it stores the chat and runs the activities.' },
  web: { label: 'APP FILES', c: 'pd', what: 'Ordinary HTTPS requests: the app\'s own code and styles, pictures, avatars. Mostly when the app starts or you open something new.', sees: 'The Pi serves these files.' },
  lookup: { label: 'INTERNET LOOKUP', c: 'pd', what: 'Steam stats, Wikipedia pages and link previews. Your app asks the Pi, and the Pi fetches it from the internet on your behalf, so the outside site sees the Pi\'s home connection, never your computer.', sees: 'The Pi makes the request for you.' },
  files: { label: 'FILES', c: 'warn', what: 'Uploads and downloads: chat attachments and Shared Files. They\'re stored on the Pi\'s drive.', sees: 'The Pi stores the files.' },
  arcade: { label: 'EMULATOR DATA', c: 'warn', what: 'The Arcade\'s emulator, games (ROMs) and save states, loaded from the Pi. Once loaded, the game itself runs on the host\'s computer.', sees: 'The Pi stores the games and saves.' },
  showdown: { label: 'SHOWDOWN', c: 'hot', what: 'Pokémon Showdown\'s battle server runs on the Pi itself. Each player keeps a WebSocket to it: your move goes up to the Pi, the battle engine works out the turn, and both players get the result. The two players\' computers never talk to each other directly.', sees: 'The Pi runs the battle.' },
  tcp: { label: 'OTHER SERVICE', c: 'pd', what: 'A connection to something on the Pi that isn\'t Campfire: SSH (a remote terminal login, which is how updates get deployed) or another app. Only the fact that it\'s open is shown here, not how much goes over it.', sees: 'Not Campfire\'s business: another program on the Pi handles it.' },
  'p2p-voice': { label: 'VOICE / VIDEO · DIRECT', c: 'ok', what: 'Voice, cameras and screen shares go straight between the two computers (WebRTC), encrypted with DTLS-SRTP inside ZeroTier\'s own encryption. Everyone in a call has a direct line to everyone else (a "mesh"). The Pi only passed along the introductions.', sees: 'The Pi can\'t see or hear this: it never goes through it.' },
  'p2p-arcade': { label: 'GAME STREAM · DIRECT', c: 'hot', what: 'The Arcade host\'s computer runs the emulator and streams the picture and sound straight to each player. Players send their button presses back over a tiny data channel on the same link. Going direct keeps the lag down.', sees: 'The Pi never sees the stream: it only helped the two computers find each other.' },
  'p2p-pcgame': { label: 'PC GAME · ITS OWN LINK', c: 'warn', what: 'A PC game started from the Arcade, like Diddy Kong Racing (DKR-R). It is its own program: it finds the other players through its own website lobby and then connects them with its own encrypted WebRTC link. That link might go over ZeroTier or straight over the internet, whichever route the game finds first. The line goes from whoever started the game to each player who joined; the game may also link players to each other.', sees: 'Neither the Pi nor the Campfire app can see or measure this traffic: it belongs to the game. That is why this line has no speed and no dots, only who is playing with whom.' },
  'p2p-feed': { label: 'LIVE FEED · DIRECT', c: 'ok', what: 'A live audio feed (a guitar, a movie\'s sound...), sent straight from the broadcaster to each listener as high-quality Opus audio.', sees: 'The Pi never hears it.' },
};
const flowKey = (f) => (f.b === 'pi' ? f.kind : `p2p-${f.kind}`);

// ---------------- what each log event means ----------------
const EXPLAIN = {
  'server-start': 'The Campfire server (re)started, usually because an update was deployed. Everyone\'s app reconnects by itself a few seconds later.',
  'app-connect': 'An app opened its encrypted link to the Pi: a WebSocket inside TLS, inside ZeroTier. It stays open the whole time the app runs, so new messages arrive instantly instead of the app having to ask.',
  'app-disconnect': 'That link closed: the app was closed or reloaded, the computer went to sleep, or the connection dropped. If it was a blip, the app reconnects on its own.',
  login: 'Someone signed in with their username and password. The Pi checked the password against a scrypt hash (it never stores passwords themselves) and gave that browser a session cookie.',
  'login-fail': 'A sign-in failed. One now and then is a typo. Lots in a row from one address is someone guessing: after 8 failures that address is locked out for 5 minutes.',
  register: 'A new account was created. That needs the invite code, and the device has to be on the ZeroTier network in the first place.',
  'register-fail': 'Someone tried to create an account with the wrong invite code. Worth a look if it wasn\'t a friend fumbling the code.',
  'rate-limit': 'Too many wrong attempts from this address, so the Pi is refusing it for a few minutes. This slows down anyone trying to guess passwords or the invite code.',
  'first-scan': 'NET//WATCH looked at the network for the first time and listed every device the Pi knows about. From now on, any address it has not seen before is logged as a new device.',
  password: 'Someone changed their password. Every other device they were signed in on was signed out, so anyone who had the old password is out too.',
  'session-revoke': 'Someone signed out one or more of their devices from Settings → My Account. Those devices are disconnected straight away.',
  'invite-new': 'An admin made a single-use invite: a code that creates one account, within 7 days. Safer than a permanent code, which works for anyone who has it.',
  'invite-revoke': 'An admin cancelled an invite before anyone used it.',
  joincode: 'An admin changed or switched off the permanent invite code. The old code stops working immediately.',
  'device-new': 'The Pi saw an address on the ZeroTier network that it has never talked to before. Usually a friend\'s new computer or phone. If nobody knows what it is, check the member list in ZeroTier Central and give it a name here once you do.',
  'ssh-open': 'Someone opened an SSH session to the Pi: a remote terminal with full control of the machine. Deploying a Campfire update does this. If nobody was deploying, find out who it was.',
  'ssh-close': 'The SSH session ended.',
  'tcp-open': 'A connection to another program on the Pi (not Campfire) opened.',
  'tcp-close': 'That connection closed.',
  msg: 'A chat message went up the app link to the Pi, was saved in its database and pushed down everyone else\'s app link. Its text isn\'t shown here, and direct messages aren\'t logged at all.',
  'voice-join': 'Joining voice: the app told the Pi which channel, and the Pi introduced it to everyone else there (this is called signalling). After that the computers connect directly to each other and the audio never touches the Pi.',
  'voice-leave': 'Left the call: the direct links to the others close.',
  'cam-on': 'A camera turned on: the video rides the same direct links as the voice.',
  'cam-off': 'Camera off.',
  'screen-on': 'Screen sharing started. To save everyone\'s upload, the picture only goes to people who click Watch.',
  'screen-off': 'Screen sharing stopped.',
  'watch-on': 'Someone clicked Watch on a screen share, so the sharer\'s computer starts sending them the picture directly.',
  'watch-off': 'Stopped watching: that direct video stops.',
  'act-join': 'Opened an activity. The app asks the Pi for its current state and then sends each change (a move, a stroke, a roll) up the app link; the Pi checks it and passes it on to everyone else in the activity.',
  'act-leave': 'Closed the activity.',
  'act-create': 'A new activity was created. Its state is saved in the Pi\'s database.',
  'act-delete': 'An activity was deleted, along with its saved state.',
  'feed-on': 'A live audio feed started. Listeners who tune in get a direct link from the broadcaster.',
  'feed-off': 'The feed ended.',
  'showdown-open': 'Connected to Pokémon Showdown\'s battle server, which runs on the Pi. Every move goes through the Pi, so both players see the same battle.',
  'showdown-close': 'Left Showdown.',
  transfer: 'A big transfer between someone\'s app and the Pi: a file, a game, a save, or the app loading itself for the first time. Only the size is recorded.',
  'pcgame-start': 'Someone launched a PC game from the Arcade. Campfire only starts the program and tells everyone who is playing; the game does its own networking from there.',
  'pcgame-join': 'Another player joined the PC game. NET//WATCH draws a line between them, but the traffic itself is invisible to Campfire.',
  'pcgame-end': 'The PC game session ended.',
  'p2p-start': 'Two computers started sending data straight to each other, skipping the Pi. ZeroTier gives every pair of devices a direct, encrypted route, so no relay server is needed. (Direct links only show while someone has NET//WATCH open, because each app reports its own.)',
  'p2p-end': 'That direct link closed. The total only counts the time someone was watching.',
  label: 'A device on the network was given a name, so everyone knows what it is.',
  'alert-scan': `A port scan: one device knocking on lots of different closed doors (ports) on the Pi in a short time, to see what answers. People rarely do this by hand. Malware that has got into a computer often does it, looking for the next machine to spread to. Find out who owns the device and whether they were testing something; if not, that computer should be checked with antivirus, and taken off ZeroTier until it is.`,
  'alert-guess': `Several failed sign-ins from one device in a short time (Campfire passwords, invite codes or SSH). A typo or two is normal. A run of them is what password-guessing looks like. The Pi locks the address out after 8 wrong Campfire attempts, and SSH only accepts keys, so guessing can't succeed. The question is why the device is trying.`,
  'alert-flood': `One device opened far more connections to Campfire than an app ever needs. It could be a bug, or a program on that computer hammering the Pi.`,
  'device-key': `A signed-in device made its own key for end-to-end encrypted DMs. The private half stays locked inside that device; the Pi only keeps the public half (the code shown), which lets other people's apps lock messages so only that device can open them. The code is also listed under Settings → My Account → Signed-in Devices.`,
  'device-key-changed': `A device that already had a DM key sent a different one. That happens if the app's storage on it was cleared. If nobody did that, check the device under Settings → Signed-in Devices: a key swapped by someone else is how messages could be redirected.`,
  'device-link-ask': `A device that was signed in after some DMs were sent asked the same person's other devices to unlock them. Nothing happens until one of those devices approves it, after checking that both screens show the same key code.`,
  'device-link': `Someone approved their own new device: their older device locked a copy of each DM's key to the new one, so it can read their history. Private keys never left either device, and the Pi still can't read the messages.`,
  'device-link-declined': `Someone turned down a request to unlock their DMs on another device. That's right if the request wasn't theirs. If they didn't sign in there, that device should be signed out (Settings → My Account) and the password changed.`,
  exposure: `Someone asked the Pi to check how their own computer looks from the network: it knocks on the ports attackers try first and tells them what's open. Only they see the result. It's a good habit: run it after changing firewall or sharing settings.`,
  'alert-ack': `Someone looked into the alerts on a device and cleared them. If it happens again, it'll alert again.`,
  'ssh-login': `Someone logged in to the Pi's command line over SSH. That gives full control of the Pi, so every login is recorded with where it came from. Deploying a Campfire update does this; a login nobody expected is worth asking about.`,
  'ssh-fail': `The Pi refused an SSH login. Only one key is accepted (no passwords), so this is either a misconfigured computer or someone trying their luck. Five within 10 minutes raises an alert.`,
  refused: `The Pi's firewall turned away a connection to a port that isn't open to the network. The odd one is harmless (a program looking for something). Many different ports in a row is a port scan, and raises an alert.`,
};
const LVL = { app: 'APP ', traffic: 'NET ', security: 'SEC ', warn: 'WARN' };
const NEIGH = {
  REACHABLE: 'The Pi talked to it in the last few seconds.',
  STALE: 'The Pi knows its address but hasn\'t talked to it lately. It may still be on.',
  DELAY: 'Just checking it\'s still there.', PROBE: 'Just checking it\'s still there.',
  FAILED: 'Didn\'t answer the last time the Pi tried: probably off or asleep.',
  INCOMPLETE: 'The Pi tried to reach it and is still waiting.',
};

const bps = (B) => { const b = B * 8; return b >= 1e6 ? `${(b / 1e6).toFixed(b >= 1e7 ? 0 : 1)} Mb/s` : b >= 1e3 ? `${Math.round(b / 1e3)} kb/s` : `${Math.round(b)} b/s`; };
const bytes = (n) => (n >= 1e9 ? `${(n / 1e9).toFixed(1)} GB` : n >= 1e6 ? `${(n / 1e6).toFixed(1)} MB` : `${Math.round(n / 1e3)} KB`);
const hms = (t) => new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
const dur = (ms) => { const s = Math.max(0, Math.round(ms / 1000)); return s < 90 ? `${s}s` : s < 5400 ? `${Math.round(s / 60)} min` : `${(s / 3600).toFixed(1)} h`; };

export function mount(container, ctx) {
  let tick = ctx.snapshot?.tick ?? null;
  const log = [...(ctx.snapshot?.log ?? [])];
  let sel = null; // { t:'pi' } | { t:'dev', ip } | { t:'flow', id }
  let filter = 'all';
  let destroyed = false;
  const open = new Set(); // expanded log lines

  const canvas = h('canvas', { class: 'nw-canvas' });
  const stats = h('div', { class: 'nw-stats' });
  const side = h('div', { class: 'nw-side' });
  const logList = h('div', { class: 'nw-log' });
  const filters = h('div', { class: 'nw-filters' });
  const root = h('div', { class: 'nw-root' },
    h('div', { class: 'nw-top' },
      h('div', { class: 'nw-logo' }, 'NET', h('span', null, '//'), 'WATCH'),
      h('div', { class: 'nw-sub' }, 'who is on the network · what is moving · never what\'s inside'),
      h('span', { class: 'nw-skin-slot' })),
    stats,
    h('div', { class: 'nw-body' },
      h('div', { class: 'nw-map' }, canvas, h('div', { class: 'nw-hint' }, 'click a device, the Pi or a line')),
      side),
    h('div', { class: 'nw-logwrap' }, filters, logList),
    h('div', { class: 'nw-scanlines' }));
  const skin = skinPicker(root, 'netwatch', 'green', { btnClass: 'nw-btn', onChange: readColors });
  root.querySelector('.nw-skin-slot').replaceWith(skin);
  container.appendChild(root);

  // ---------------- colours (from the skin) ----------------
  let C = {};
  function readColors() {
    const cs = getComputedStyle(root);
    for (const k of ['p', 'pb', 'pd', 'hot', 'warn', 'ok', 'bg']) C[k] = cs.getPropertyValue(`--${k}`).trim() || '#3f6';
    C.font = cs.getPropertyValue('--term-font').trim() || '"Cascadia Mono", Consolas, monospace';
    C.paper = root.dataset.skin === 'paper';
  }
  readColors();

  // ---------------- model helpers ----------------
  const people = () => tick?.people ?? {};
  const pname = (uid) => people()[uid]?.name ?? ctx.user(uid)?.displayName ?? `user ${uid}`;
  const devByIp = (ip) => tick?.devices.find((d) => d.ip === ip);
  function devName(d) {
    if (!d) return '?';
    if (d.label) return d.label;
    if (d.users?.length) return d.users.map(pname).join(' & ');
    if (d.seen?.length) return `${d.seen.join(' & ')}'s device`;
    return 'UNKNOWN DEVICE';
  }
  const flowId = (f) => `${f.a}|${f.b}|${flowKey(f)}|${f.service ?? ''}`;
  const isUnknown = (d) => !d.label && !d.users?.length && !d.seen?.length;
  const isAlert = (d) => d.alerts?.length > 0;

  // ---------------- header stats ----------------
  function renderStats() {
    stats.innerHTML = '';
    if (!tick) { stats.appendChild(h('div', { class: 'nw-dim' }, '> waiting for the first scan…')); return; }
    const devs = tick.devices, online = devs.filter((d) => d.users.length);
    const direct = tick.flows.filter((f) => f.b !== 'pi');
    const toPi = tick.flows.filter((f) => f.b === 'pi' && f.up != null).reduce((s, f) => s + f.up + f.down, 0);
    const measured = direct.filter((f) => f.up != null);
    const p2pRate = measured.reduce((s, f) => s + f.up + f.down, 0);
    const unknown = devs.filter(isUnknown).length;
    const alerting = devs.filter(isAlert).length;
    const stat = (k, v, sub, cls = '') => h('div', { class: `nw-stat ${cls}` }, h('small', null, k), h('b', null, String(v)), sub ? h('i', null, sub) : null);
    add(stats,
      stat('DEVICES', devs.length, `${online.length} running Campfire`),
      stat('PEOPLE ON', new Set(devs.flatMap((d) => d.users)).size, `${Object.values(people()).filter((p) => p.voice).length} in voice`),
      stat('TO/FROM THE PI', bps(toPi), tick.server.rate ? `ZeroTier adapter ${bps(tick.server.rate.rx + tick.server.rate.tx)}` : 'Campfire only'),
      stat('DIRECT LINKS', direct.length, measured.length ? bps(p2pRate) : direct.length ? 'PC game: not measurable' : 'none right now', direct.length ? 'ok' : ''),
      alerting ? stat('ALERTS', alerting, `device${alerting === 1 ? '' : 's'} acting suspiciously`, 'alert')
        : unknown ? stat('UNKNOWN', unknown, 'devices nobody has named', 'warn') : stat('SECURITY', 'OK', ((n) => `${n} warning${n === 1 ? '' : 's'} today`)(log.filter((e) => e.lvl === 'warn' && Date.now() - e.at < 86400000).length)));
  }

  // ---------------- map geometry ----------------
  let W = 0, H = 0, dpr = 1;
  const nodes = new Map(); // ip|'pi' -> { x, y, w, h }
  let edges = []; // { id, f, from, to, ctrl, color, off }
  function layout() {
    nodes.clear();
    const cx = W / 2, cy = H / 2;
    const devs = tick?.devices ?? [];
    const R = ringR();
    nodes.set('pi', { x: cx, y: cy, w: 150, h: 46 });
    devs.forEach((d, i) => {
      // Start so that two devices sit left and right of the Pi, where there's room.
      const a = -Math.PI / 2 + Math.PI / Math.max(1, devs.length) + (i / Math.max(1, devs.length)) * Math.PI * 2;
      nodes.set(d.ip, { x: cx + Math.cos(a) * R * (W > H ? 1.15 : 1), y: cy + Math.sin(a) * R, w: 138, h: 40 });
    });
    edges = [];
    const groups = new Map();
    for (const f of tick?.flows ?? []) {
      const pk = [f.a, f.b].sort().join('~');
      const g = groups.get(pk) ?? [];
      g.push(f);
      groups.set(pk, g);
    }
    for (const g of groups.values()) g.forEach((f, i) => {
      const A = nodes.get(f.a), B = nodes.get(f.b);
      if (!A || !B) return;
      const off = (i - (g.length - 1) / 2) * 7;
      const dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
      const from = { x: A.x + nx * off, y: A.y + ny * off }, to = { x: B.x + nx * off, y: B.y + ny * off };
      let ctrl = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 };
      // Direct links bow to one side so they visibly go *around* the Pi, not through it.
      if (f.b !== 'pi') {
        const towards = (cx - ctrl.x) * nx + (cy - ctrl.y) * ny;
        const side = Math.abs(towards) < 20 ? 1 : Math.sign(towards);
        const bow = Math.max(70, L * 0.3) * side;
        ctrl = { x: ctrl.x + nx * bow, y: ctrl.y + ny * bow };
      }
      edges.push({ id: flowId(f), f, from, to, ctrl, color: C[FLOW[flowKey(f)]?.c ?? 'p'] });
    });
  }
  const ringR = () => Math.max(90, Math.min(W * 0.42, H * 0.4));
  const at = (e, t) => {
    const u = 1 - t;
    return { x: u * u * e.from.x + 2 * u * t * e.ctrl.x + t * t * e.to.x, y: u * u * e.from.y + 2 * u * t * e.ctrl.y + t * t * e.to.y };
  };

  // ---------------- drawing ----------------
  const g = canvas.getContext('2d');
  const particles = []; // { e: edgeId, t, dir, size }
  const spawnAcc = new Map();
  let last = performance.now(), raf = 0;
  function resize() {
    const r = canvas.parentElement.getBoundingClientRect();
    dpr = window.devicePixelRatio || 1;
    W = Math.max(200, r.width); H = Math.max(200, r.height);
    canvas.width = W * dpr; canvas.height = H * dpr;
    canvas.style.width = `${W}px`; canvas.style.height = `${H}px`;
    layout();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(canvas.parentElement);

  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    g.font = `11px ${C.font}`;
    g.textBaseline = 'middle';
    const glow = (c, b) => { g.shadowColor = C.paper ? 'transparent' : c; g.shadowBlur = b; };
    const cx = W / 2, cy = H / 2;
    const pi = nodes.get('pi');

    // The ZeroTier ring.
    if (tick) {
      const R = ringR(), rx = R * (W > H ? 1.15 : 1), ry = R;
      g.save();
      g.setLineDash([2, 6]);
      g.strokeStyle = C.pd; g.globalAlpha = 0.6; g.lineWidth = 1;
      g.beginPath(); g.ellipse(cx, cy, Math.max(60, rx), Math.max(60, ry), 0, 0, Math.PI * 2); g.stroke();
      g.setLineDash([]);
      g.globalAlpha = 0.8; g.fillStyle = C.pd; g.textAlign = 'center';
      g.fillText(`ZEROTIER ${tick.server.subnet ?? ''} · ENCRYPTED END TO END`, cx, Math.max(12, cy - Math.max(60, ry) - 30));
      g.restore();
    }

    // Links.
    for (const e of edges) {
      const f = e.f, selected = sel?.t === 'flow' && sel.id === e.id;
      const touch = (sel?.t === 'dev' && (f.a === sel.ip || f.b === sel.ip)) || (sel?.t === 'pi' && f.b === 'pi');
      const rate = (f.up ?? 0) + (f.down ?? 0);
      g.save();
      g.strokeStyle = e.color;
      g.globalAlpha = selected ? 1 : sel && !touch ? 0.18 : rate > 500 ? 0.75 : 0.4;
      g.lineWidth = selected ? 2.5 : f.b !== 'pi' ? 1.8 : 1.2;
      if (f.kind === 'tcp' || f.kind === 'pcgame') g.setLineDash([4, 4]);
      if (f.b !== 'pi') glow(e.color, 6);
      g.beginPath(); g.moveTo(e.from.x, e.from.y); g.quadraticCurveTo(e.ctrl.x, e.ctrl.y, e.to.x, e.to.y); g.stroke();
      g.restore();
      // Spawn dots in each direction, more for busier links.
      if (f.up != null) for (const [dir, r] of [[1, f.up], [-1, f.down]]) {
        const rateDots = r > 30 ? Math.min(14, Math.log10(r) * 2.2 - 2) : 0;
        const k = `${e.id}|${dir}`;
        const acc = (spawnAcc.get(k) ?? Math.random()) + rateDots * dt;
        spawnAcc.set(k, acc % 1);
        for (let i = 0; i < Math.floor(acc); i++) particles.push({ e: e.id, t: dir > 0 ? 0 : 1, dir, size: Math.min(3.2, 1 + Math.log10(1 + r) / 2.5) });
      }
    }
    // Dots.
    const byId = new Map(edges.map((e) => [e.id, e]));
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i], e = byId.get(p.e);
      p.t += p.dir * dt * 0.55;
      if (!e || p.t < 0 || p.t > 1) { particles.splice(i, 1); continue; }
      const q = at(e, p.t);
      g.save();
      g.fillStyle = e.color; glow(e.color, 8);
      g.globalAlpha = sel && !(sel.t === 'flow' && sel.id === e.id) && !(sel.t === 'dev' && (e.f.a === sel.ip || e.f.b === sel.ip)) && !(sel.t === 'pi' && e.f.b === 'pi') ? 0.2 : 1;
      g.fillRect(q.x - p.size / 2, q.y - p.size / 2, p.size, p.size);
      g.restore();
    }
    if (particles.length > 1500) particles.splice(0, particles.length - 1500);
    // Labels on busy links.
    g.textAlign = 'center';
    for (const e of edges) {
      const f = e.f, rate = (f.up ?? 0) + (f.down ?? 0);
      if (f.b === 'pi' && rate < 2000 && !(sel?.t === 'flow' && sel.id === e.id)) continue;
      const m = at(e, 0.5);
      const text = `${f.title ?? FLOW[flowKey(f)]?.label.split(' ·')[0] ?? f.kind}${f.up != null ? ` ${bps(rate)}` : ''}`;
      g.save();
      g.fillStyle = C.bg; const w = g.measureText(text).width + 8;
      g.fillRect(m.x - w / 2, m.y - 8, w, 16);
      g.globalAlpha = sel && !(sel.t === 'flow' && sel.id === e.id) ? 0.45 : 1;
      g.fillStyle = e.color; g.fillText(text, m.x, m.y);
      g.restore();
    }

    // Nodes.
    const box = (n, lines, color, { strong, dim, blink } = {}) => {
      g.save();
      g.globalAlpha = dim ? 0.55 : 1;
      g.fillStyle = C.bg; g.fillRect(n.x - n.w / 2, n.y - n.h / 2, n.w, n.h);
      g.strokeStyle = color; g.lineWidth = strong ? 2 : 1; glow(color, strong ? 12 : 4);
      if (blink && Math.floor(performance.now() / 600) % 2) g.setLineDash([3, 3]);
      g.strokeRect(n.x - n.w / 2 + 0.5, n.y - n.h / 2 + 0.5, n.w - 1, n.h - 1);
      g.shadowBlur = 0; g.setLineDash([]);
      lines.forEach(([t, c, bold], i) => {
        g.fillStyle = c; g.font = `${bold ? 'bold ' : ''}${i ? 10 : 12}px ${C.font}`;
        let s = t; while (g.measureText(s).width > n.w - 10 && s.length > 3) s = `${s.slice(0, -2)}…`;
        g.fillText(s, n.x, n.y + (i - (lines.length - 1) / 2) * 14);
      });
      g.restore();
    };
    g.textAlign = 'center';
    if (pi && tick) box(pi, [['CAMPFIRE SERVER', C.pb, true], [`${tick.server.ip}:${tick.server.port}`, C.pd]], C.p, { strong: sel?.t === 'pi' });
    for (const d of tick?.devices ?? []) {
      const n = nodes.get(d.ip);
      if (!n) continue;
      const unknown = isUnknown(d), on = d.users.length > 0, alert = isAlert(d);
      const color = alert ? C.hot : unknown ? C.warn : on ? C.p : C.pd;
      const sub = on ? [...new Set(d.clients.map((c) => c.client))].join(' + ') : d.neigh === 'FAILED' ? 'not answering' : 'on network, no app';
      // Their characters stand on the top edge of the box, at the left.
      (on ? d.users : d.seenIds ?? []).slice(0, 3).forEach((uid, k) => drawHero(uid, n.x - n.w / 2 + 16 + k * 24, n.y - n.h / 2 + 1, 34, !on, on ? C.p : C.pd));
      box(n, [[devName(d), alert ? C.hot : unknown ? C.warn : on ? C.pb : C.p, true], [alert ? `⚠ ALERT · ${d.ip}` : `${d.ip} · ${sub}`, alert ? C.hot : C.pd]], color, { strong: alert || (sel?.t === 'dev' && sel.ip === d.ip), dim: !on && !unknown && !alert, blink: unknown || alert });
    }
    if (!tick) { g.fillStyle = C.pd; g.textAlign = 'center'; g.fillText('> scanning the network…', cx, cy); }
  }

  // ---------------- characters standing on each computer ----------------
  // Everyone's character from the member list, tinted to the skin: idling while their app is open,
  // standing still and dim when it isn't.
  const heroArt = new Map();
  const tint = document.createElement('canvas');
  function heroImg(name) {
    if (!heroArt.has(name)) { heroArt.set(name, null); loadHero(name).then((a) => heroArt.set(name, a)); }
    return heroArt.get(name);
  }
  function drawHero(uid, x, footY, height, still, color) {
    const name = heroOf(ctx.user(uid) ?? { id: uid });
    const A = heroImg(name);
    if (!A) return;
    const { meta, img } = A;
    const anim = meta.anims.idle;
    const [cw, ch] = meta.cell;
    const [ax, ay] = meta.anchor ?? [cw / 2, ch];
    const frame = still ? 0 : Math.floor((performance.now() / 1000) * HEROES[name].fps + uid * 0.37) % anim.frames;
    const s = (height / Math.max(ay, 70)) * (cw > 120 ? 0.85 : 1);
    const dir = Math.min(meta.dirs <= 1 ? 0 : Math.round(meta.dirs / 8), meta.dirs - 1);
    const w = Math.max(1, Math.ceil(cw * s)), hh = Math.max(1, Math.ceil(ch * s));
    if (tint.width !== w || tint.height !== hh) { tint.width = w; tint.height = hh; }
    const t = tint.getContext('2d');
    t.globalCompositeOperation = 'source-over';
    t.clearRect(0, 0, w, hh);
    t.imageSmoothingEnabled = s < 1;
    t.drawImage(img, (anim.col + frame) * cw, dir * ch, cw, ch, 0, 0, w, hh);
    if (!C.paper) {
      t.globalCompositeOperation = 'source-atop';
      t.globalAlpha = 0.55; t.fillStyle = color; t.fillRect(0, 0, w, hh); t.globalAlpha = 1;
    }
    g.save();
    g.globalAlpha = still ? 0.45 : 0.95;
    g.drawImage(tint, Math.round(x - ax * s), Math.round(footY - ay * s));
    g.restore();
  }

  // ---------------- picking things on the map ----------------
  function pick(x, y) {
    for (const [k, n] of nodes) if (Math.abs(x - n.x) <= n.w / 2 && Math.abs(y - n.y) <= n.h / 2) return k === 'pi' ? { t: 'pi' } : { t: 'dev', ip: k };
    let best = null, bd = 9;
    for (const e of edges) for (let i = 0; i <= 24; i++) {
      const q = at(e, i / 24), d = Math.hypot(q.x - x, q.y - y);
      if (d < bd) { bd = d; best = e; }
    }
    return best ? { t: 'flow', id: best.id } : null;
  }
  const pos = (ev) => { const r = canvas.getBoundingClientRect(); return [ev.clientX - r.left, ev.clientY - r.top]; };
  canvas.addEventListener('click', (ev) => { select(pick(...pos(ev))); });
  canvas.addEventListener('pointermove', (ev) => { canvas.style.cursor = pick(...pos(ev)) ? 'pointer' : 'default'; });

  function select(s) {
    sel = s;
    renderSide();
    renderLog();
  }

  // ---------------- side panel: explanations ----------------
  const sec = (t) => h('div', { class: 'nw-sec' }, t);
  const kv = (k, v) => h('div', { class: 'nw-kv' }, h('span', null, k), h('b', null, v));
  function flowRow(f) {
    const info = FLOW[flowKey(f)] ?? { label: f.kind, c: 'p' };
    const other = f.b === 'pi' ? 'the Pi' : devName(devByIp(sel?.ip === f.a ? f.b : f.a));
    return h('button', { class: `nw-flow c-${info.c}`, onclick: () => select({ t: 'flow', id: flowId(f) }) },
      h('span', null, `${info.label}${f.service ? ` · ${f.service}` : ''}`),
      h('i', null, f.up == null ? `↔ ${other}` : `↔ ${other} · ↑${bps(f.up)} ↓${bps(f.down)}`));
  }
  function renderSide() {
    side.innerHTML = '';
    side.scrollTop = 0;
    if (!tick) { side.appendChild(h('div', { class: 'nw-dim' }, '> scanning…')); return; }
    if (sel?.t === 'dev' && devByIp(sel.ip)) return renderDevice(devByIp(sel.ip));
    if (sel?.t === 'flow') { const e = edges.find((x) => x.id === sel.id); if (e) return renderFlow(e.f); }
    if (sel?.t === 'pi') return renderPi();
    if (sel?.t === 'expose') return renderExposure();
    if (sel?.t === 'health' && myHealth) return renderHealth();
    sel = null;
    renderPrimer();
  }
  function renderPrimer() {
    add(side,
      h('h2', { class: 'nw-h2' }, 'HOW CAMPFIRE TRAVELS'),
      h('ol', { class: 'nw-steps' },
        h('li', null, h('b', null, 'ZeroTier'), ' makes one private network across everyone\'s homes. Each device gets a 10.62.26.x address, and everything between devices is encrypted. Only devices approved in ZeroTier Central can join: that dotted ring.'),
        h('li', null, h('b', null, 'The Pi'), ' in the middle runs Campfire. Your app keeps one encrypted line open to it for chat, who\'s online and activities.'),
        h('li', null, h('b', null, 'Heavy, live stuff'), ' (voice, video, Arcade game streams, feeds) goes straight between computers, skipping the Pi. Those are the curved lines.'),
        h('li', null, h('b', null, 'Only that data moves, and how much'), ' is shown here, never what\'s in it. Every person sees the same map and log.')),
      sec('LEGEND'),
      ...Object.values(FLOW).map((f) => h('div', { class: `nw-legend c-${f.c}` }, h('span', null, f.label.includes('DIRECT') ? '◜◝' : '──'), f.label)),
      sec('IS MY COMPUTER EXPOSED?'),
      h('p', { class: 'nw-p' }, `The Pi knocks on the doors of the computer you're using right now: the ports worms and attackers try first (file sharing, Remote Desktop, databases…). That's exactly how your computer looks to everyone else on the network. Only you see the answer.`),
      checkButton(),
      myCheck ? h('button', { class: 'nw-btn nw-gap', onclick: () => select({ t: 'expose' }) }, 'SEE LAST RESULT') : null,
      sec('IS THIS COMPUTER SET UP SAFELY?'),
      h('p', { class: 'nw-p' }, `A check-up of this computer's own protection: firewall, how Windows treats the ZeroTier network, antivirus, Remote Desktop, shared folders and updates. It runs on your computer and nothing from it is sent anywhere.`),
      window.desktop?.healthCheck
        ? healthButton()
        : h('div', { class: 'nw-dim' }, 'Needs the Campfire desktop app (version 1.4 or newer) on Windows.'),
      myHealth ? h('button', { class: 'nw-btn nw-gap', onclick: () => select({ t: 'health' }) }, 'SEE LAST CHECK-UP') : null,
      h('div', { class: 'nw-dim nw-pad' }, 'Dots are data: each one moving towards a box is data arriving there. Busier links carry more dots. A blinking yellow box is a device nobody has named yet. A blinking red ALERT box is a device doing something suspicious: a port scan, a run of failed passwords, or a flood of connections. Click it to see what and why.'));
  }
  function renderPi() {
    const s = tick.server;
    const flows = tick.flows.filter((f) => f.b === 'pi');
    add(side,
      h('h2', { class: 'nw-h2' }, 'CAMPFIRE SERVER'),
      h('p', { class: 'nw-p' }, `The Raspberry Pi that runs Campfire. It keeps the chat history, files, saves and activity state, runs Pokémon Showdown's battles, and introduces computers to each other so they can connect directly. It listens only on its ZeroTier address, so nothing outside the network can reach it.`),
      kv('ADDRESS', `${s.ip}:${s.port}`), kv('MACHINE', s.platform), kv('UP FOR', dur(s.uptime * 1000)),
      s.rate ? kv('ZEROTIER ADAPTER', `↓${bps(s.rate.rx)} ↑${bps(s.rate.tx)}`) : null,
      s.rate ? h('div', { class: 'nw-dim' }, 'That\'s everything the Pi sends and receives on ZeroTier, Campfire or not.') : null,
      !s.linux ? h('div', { class: 'nw-dim nw-pad' }, 'This server isn\'t on Linux, so it can\'t list the network\'s other devices: only ones running Campfire appear.') : null,
      sec(`LINKS TO THE PI · ${flows.length}`),
      ...flows.map(flowRow));
  }
  let checking = false;
  function checkButton() {
    return h('button', { class: 'nw-btn', disabled: checking, onclick: async () => {
      checking = true; renderSide();
      try { await ctx.send({ t: 'expose' }); } catch (e) { checking = false; renderSide(); side.prepend(h('div', { class: 'nw-warnbox' }, e.message)); }
    } }, checking ? 'KNOCKING ON DOORS…' : 'CHECK MY COMPUTER');
  }
  let healthRunning = false;
  function healthButton() {
    return h('button', { class: 'nw-btn', disabled: healthRunning, onclick: async () => {
      healthRunning = true; renderSide();
      try { myHealth = assess(await window.desktop.healthCheck()); } catch (e) { myHealth = assess({ error: e.message }); }
      healthRunning = false;
      select({ t: 'health' });
    } }, healthRunning ? 'CHECKING…' : 'RUN CHECK-UP');
  }
  function renderHealth() {
    const r = myHealth;
    const head = r.verdict === 'bad' ? ['alert', `${r.bad} THING${r.bad === 1 ? '' : 'S'} TO FIX`] : r.verdict === 'warn' ? ['warn', `${r.warn} THING${r.warn === 1 ? '' : 'S'} WORTH A LOOK`] : r.verdict === 'good' ? ['', 'ALL GOOD'] : ['', 'CHECK-UP'];
    const mark = { good: '✓', warn: '!', bad: '✗', info: '·' };
    add(side,
      h('h2', { class: `nw-h2 ${head[0]}` }, `THIS COMPUTER: ${head[1]}`),
      r.os ? kv('SYSTEM', r.os) : null,
      r.at ? kv('CHECKED', new Date(r.at).toLocaleString()) : null,
      ...r.items.map((i) => h('div', { class: `nw-health lvl-${i.lvl}` },
        h('b', null, `${mark[i.lvl]} ${i.title}`),
        h('div', null, i.text),
        i.fix ? h('div', { class: 'nw-fix' }, `Fix: ${i.fix}`) : null)),
      h('div', { class: 'nw-dim nw-pad' }, 'This looked at your computer\'s settings from the inside. To see how it looks from the outside, use CHECK MY COMPUTER: the Pi knocks on its doors over ZeroTier. Nothing from this check-up was sent anywhere.'),
      h('div', { class: 'nw-row' }, healthButton(), h('button', { class: 'nw-btn', onclick: () => select(null) }, 'BACK')));
  }

  function renderExposure() {
    const r = myCheck;
    const v = VERDICT[r.verdict];
    add(side,
      h('h2', { class: `nw-h2 ${v.cls === 'hot' ? 'alert' : v.cls === 'warn' ? 'warn' : ''}` }, `YOUR COMPUTER: ${v.title}`),
      h('p', { class: 'nw-p' }, v.text),
      kv('ADDRESS', r.ip), kv('CHECKED', new Date(r.at).toLocaleString()),
      kv('DOORS KNOCKED ON', String(r.checked)), kv('OPEN', String(r.open.length)), kv('SAID "NOBODY HERE"', String(r.closed)), kv('NO ANSWER (FIREWALL)', String(r.quiet)),
      r.open.length ? sec(`WHAT'S OPEN`) : null,
      ...r.open.map((o) => h('div', { class: `nw-open risk-${o.risk}` }, h('b', null, `${o.port} · ${o.name}`), h('i', null, o.risk === 'high' ? ' · risky' : o.risk === 'medium' ? ' · check it' : ' · usually fine'), h('div', null, o.why))),
      r.verdict === 'risky' || r.verdict === 'open' ? h('div', { class: 'nw-dim nw-pad' }, FIX) : null,
      h('div', { class: 'nw-dim nw-pad' }, 'Only you can see this result. Everyone sees a line in the log saying you checked, not what was found.'),
      h('div', { class: 'nw-row' }, checkButton(), h('button', { class: 'nw-btn', onclick: () => select(null) }, 'BACK')));
  }

  function renderDevice(d) {
    const unknown = isUnknown(d);
    const flows = tick.flows.filter((f) => f.a === d.ip || f.b === d.ip);
    const name = h('input', { class: 'nw-input', value: d.label ?? '', placeholder: 'e.g. Alex\'s laptop', maxLength: 32 });
    const save = () => ctx.send({ t: 'label', ip: d.ip, text: name.value });
    name.addEventListener('keydown', (e) => { if (e.key === 'Enter') save(); });
    add(side,
      h('h2', { class: `nw-h2 ${isAlert(d) ? 'alert' : unknown ? 'warn' : ''}` }, devName(d)),
      isAlert(d) ? h('div', { class: 'nw-alertbox' },
        h('b', null, '⚠ SUSPICIOUS BEHAVIOUR'),
        ...d.alerts.map((a) => h('div', { class: 'nw-alert' }, h('div', null, a.text), h('i', null, `${new Date(a.at).toLocaleString()}${a.count > 1 ? ` · seen ${a.count} times` : ''}`), h('p', null, EXPLAIN[`alert-${a.kind}`] ?? ''))),
        h('div', { class: 'nw-dim' }, 'This is a sign, not proof. Ask whoever owns the device. Once you know what happened, clear it.'),
        h('button', { class: 'nw-btn', onclick: () => ctx.send({ t: 'ack', ip: d.ip }) }, 'MARK AS CHECKED')) : null,
      kv('ADDRESS', d.ip),
      kv('STATUS', d.users.length ? 'running Campfire' : d.neigh ? `on the network · ${d.neigh.toLowerCase()}` : 'seen earlier'),
      !d.users.length && d.seen?.length ? kv('USED BY', d.seen.join(', ')) : null,
      d.neigh && !d.users.length ? h('div', { class: 'nw-dim' }, NEIGH[d.neigh] ?? '') : null,
      d.first ? kv('FIRST SEEN', new Date(d.first).toLocaleString()) : null,
      d.refused ? kv('FIREWALL REFUSED (24 H)', `${d.refused.n}× · port${d.refused.ports.length === 1 ? '' : 's'} ${d.refused.ports.join(', ')}`) : null,
      unknown ? h('div', { class: 'nw-warnbox' }, 'Nobody has said what this is, and it isn\'t running Campfire. It\'s on your ZeroTier network, so someone approved it in ZeroTier Central: probably a friend\'s phone, another computer, or a server. If nobody recognises it, remove it in ZeroTier Central.') : null,
      ...d.clients.map((c) => {
        const p = people()[c.uid] ?? {};
        const doing = [p.voice ? `voice in #${p.voice}${p.cam ? ' + camera' : ''}${p.screen ? ' + screen share' : ''}` : null, p.pc ? `playing ${p.pc}` : null, ...(p.acts ?? []).map((a) => `${a.type} "${a.name}"`)].filter(Boolean);
        return h('div', { class: 'nw-person' }, h('b', null, pname(c.uid)), h('i', null, ` · ${c.client} · connected ${dur(Date.now() - c.since)} ago`),
          h('div', { class: 'nw-dim' }, doing.length ? `doing: ${doing.join(', ')}` : 'idle'));
      }),
      sec(`LINKS · ${flows.length}`),
      ...(flows.length ? flows.map(flowRow) : [h('div', { class: 'nw-dim' }, 'Nothing moving right now.')]),
      sec('NAME THIS DEVICE'),
      h('div', { class: 'nw-row' }, name, h('button', { class: 'nw-btn', onclick: save }, 'SAVE')),
      h('div', { class: 'nw-dim' }, 'Everyone sees the name. The change is logged.'));
  }
  function renderFlow(f) {
    const info = FLOW[flowKey(f)] ?? { label: f.kind, what: '', sees: '' };
    const A = devName(devByIp(f.a)), B = f.b === 'pi' ? 'the Pi' : devName(devByIp(f.b));
    add(side,
      h('h2', { class: `nw-h2 c-${info.c}` }, info.label),
      h('div', { class: 'nw-between' }, `${A} (${f.a}) ⇄ ${B}`),
      f.title ? kv('GAME', f.title) : null,
      f.service ? kv('SERVICE', `${f.service}${f.inbound ? ' on the Pi' : ` on ${f.a}`}`) : null,
      f.up != null ? kv(`${A} → ${B}`, bps(f.up)) : null,
      f.up != null ? kv(`${B} → ${A}`, bps(f.down)) : null,
      f.kinds?.length ? kv('CARRYING', f.kinds.join(' + ')) : null,
      f.since ? kv('OPEN FOR', dur(Date.now() - f.since)) : null,
      f.bytes ? kv('MOVED (WHILE WATCHED)', bytes(f.bytes)) : null,
      f.n > 1 ? kv('CONNECTIONS', f.n) : null,
      sec('WHAT IT IS'),
      h('p', { class: 'nw-p' }, info.what),
      sec('WHO CAN SEE IT'),
      h('p', { class: 'nw-p' }, info.sees),
      f.b !== 'pi' ? h('div', { class: 'nw-dim' }, 'Reported by the apps at each end (byte counts only), because the Pi can\'t see direct links.') : null);
  }

  // ---------------- log ----------------
  const FILTERS = [['all', 'ALL'], ['app', 'APP'], ['traffic', 'NETWORK'], ['security', 'SECURITY']];
  function renderFilters() {
    filters.innerHTML = '';
    add(filters, h('span', { class: 'nw-logt' }, '> tail -f netwatch.log'),
      ...FILTERS.map(([k, l]) => h('button', { class: `nw-chip ${filter === k ? 'on' : ''}`, onclick: () => { filter = k; renderFilters(); renderLog(true); } }, l)));
  }
  const shows = (e) => filter === 'all' || e.lvl === filter || (filter === 'security' && e.lvl === 'warn');
  function line(e) {
    const mine = sel?.t === 'dev' && e.ips.includes(sel.ip);
    const el = h('div', { class: `nw-line l-${e.lvl} ${mine ? 'mine' : ''} ${open.has(e.id) ? 'open' : ''}` },
      h('span', { class: 'nw-t' }, hms(e.at)), h('span', { class: 'nw-l' }, LVL[e.lvl] ?? e.lvl), h('span', { class: 'nw-x' }, e.text),
      EXPLAIN[e.k] ? h('span', { class: 'nw-q' }, open.has(e.id) ? '[−]' : '[?]') : null);
    el.addEventListener('click', () => {
      if (open.has(e.id)) open.delete(e.id); else open.add(e.id);
      const dev = e.ips.find((ip) => devByIp(ip));
      if (dev && !(sel?.t === 'dev' && sel.ip === dev)) { sel = { t: 'dev', ip: dev }; renderSide(); }
      renderLog();
    });
    if (!open.has(e.id) || !EXPLAIN[e.k]) return [el];
    return [el, h('div', { class: 'nw-explain' }, EXPLAIN[e.k])];
  }
  function renderLog(toBottom) {
    const stick = toBottom || logList.scrollHeight - logList.scrollTop - logList.clientHeight < 30;
    const keep = logList.scrollTop;
    logList.innerHTML = '';
    const rows = log.filter(shows).slice(-300);
    if (!rows.length) logList.appendChild(h('div', { class: 'nw-dim' }, '> nothing logged yet'));
    for (const e of rows) add(logList, ...line(e));
    logList.scrollTop = stick ? logList.scrollHeight : keep;
  }

  // ---------------- live updates ----------------
  const onExposure = (r) => { myCheck = r; checking = false; select({ t: 'expose' }); };
  state.socket?.on('net:exposure', onExposure);

  ctx.onOp((op) => {
    if (op.t === 'tick') {
      const { t, ...rest } = op;
      tick = rest;
      layout();
      renderStats();
      if (!(document.activeElement?.closest?.('.nw-side'))) renderSide();
    } else if (op.t === 'log') {
      log.push(op.e);
      if (log.length > 600) log.shift();
      if (shows(op.e)) renderLog();
    }
  });

  renderFilters();
  renderStats();
  renderSide();
  renderLog(true);
  resize();
  raf = requestAnimationFrame(frame);
  const clock = setInterval(() => { if (!destroyed) renderStats(); }, 10000);

  return {
    destroy() {
      destroyed = true;
      state.socket?.off('net:exposure', onExposure);
      cancelAnimationFrame(raf);
      clearInterval(clock);
      ro.disconnect();
      skin.destroy();
      root.remove();
    },
  };
}
