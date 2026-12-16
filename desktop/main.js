const { app, BrowserWindow, ipcMain, session, desktopCapturer, shell, dialog, Menu, Tray, nativeImage, powerMonitor, screen } = require('electron');
const { downloadVerified } = require('./updater');
const { createFallback, isHomeIp } = require('./fallback');
const os = require('node:os');
const path = require('node:path');
const fs = require('node:fs');
const hotkeys = require('./hotkeys');
const { spawn, execFile } = require('node:child_process');
const readline = require('node:readline');

// Over ZeroTier, peers reach each other by their real virtual-LAN IPs; Chromium's default mDNS
// obfuscation of local IPs can stop them from connecting, so turn it off.
// Keep rendering when covered or minimized (occlusion), so a hosted Arcade game and streams don't freeze.
app.commandLine.appendSwitch('disable-features', 'WebRtcHideLocalIpsWithMdns,CalculateNativeWinOcclusion');
// Keep voice processing running at full speed while minimized / in a game.
app.commandLine.appendSwitch('disable-renderer-backgrounding');
app.commandLine.appendSwitch('disable-background-timer-throttling');

if (!app.requestSingleInstanceLock()) { app.quit(); process.exit(0); }

const CONFIG_PATH = path.join(app.getPath('userData'), 'config.json');
let config = { serverUrl: '', pins: {} };
try { config = { ...config, ...JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8')) }; } catch { /* first run */ }
const saveConfig = () => fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2));

let win = null;
let tray = null;
let quitting = false;
let pendingScreenSource = null; // { id, audio } chosen in our picker, consumed by getDisplayMedia

const ICON = path.join(__dirname, 'icon.png');
const serverOrigin = () => { try { return new URL(config.serverUrl).origin; } catch { return null; } };
const serverHost = () => { try { return new URL(config.serverUrl).hostname; } catch { return null; } };

/** Only our server's pages (and the local setup page) may use the privileged IPC API. */
function trusted(event) {
  const url = event.senderFrame?.url ?? '';
  if (url.startsWith('file://')) return url.includes('setup.html');
  const origin = serverOrigin();
  try { return !!origin && new URL(url).origin === origin; } catch { return false; }
}

function normalizeServer(input) {
  let s = String(input || '').trim();
  if (!s) return null;
  if (!/^https?:\/\//i.test(s)) s = `https://${s}`;
  const u = new URL(s);
  if (u.protocol !== 'https:') u.protocol = 'https:';
  if (!u.port) u.port = '8443';
  return u.origin;
}

function loadApp() {
  clearTimeout(retryTimer);
  if (config.serverUrl) win.loadURL(config.serverUrl);
  else win.loadFile(path.join(__dirname, 'setup.html'));
}

// ---------- Reaching the server: keep trying, and keep a diary of the times it didn't work ----------
// The app often starts with Windows, before ZeroTier is connected, or wakes from sleep before the
// network is back. So a failed load is retried by itself (5 s, doubling to a minute, and at once
// after sleep or unlocking), instead of leaving "Couldn't reach" up until someone notices. Each
// outage (when, how many tries, the errors, whether ZeroTier on this PC had an address) is kept
// in reach-log.json and handed to the server the next time the app gets through, so NET//WATCH
// can show what happened.
const REACH_PATH = path.join(app.getPath('userData'), 'reach-log.json');
const STARTED = Date.now();
let reach = { open: null, done: [] };
try { reach = { ...reach, ...JSON.parse(fs.readFileSync(REACH_PATH, 'utf8')) }; } catch { /* none yet */ }
const saveReach = () => { try { fs.writeFileSync(REACH_PATH, JSON.stringify(reach)); } catch { /* not kept */ } };
let retryTimer = null;
let retryDelay = 5000;
let failing = false;

/** Does this PC have an address on the server's ZeroTier subnet? 'up', 'none', or null (can't tell). */
function ztState() {
  const host = serverHost();
  if (!host || !/^\d+\.\d+\.\d+\.\d+$/.test(host)) return null;
  const prefix = `${host.split('.').slice(0, 3).join('.')}.`;
  for (const addrs of Object.values(os.networkInterfaces())) {
    if ((addrs ?? []).some((a) => a.family === 'IPv4' && a.address.startsWith(prefix))) return 'up';
  }
  return 'none';
}

// ---------- ZeroTier down, but on the server's home network: go over that (see fallback.js) ----------
let fallback = null;
function setupFallback() {
  const ses = session.defaultSession;
  fallback = createFallback({
    ses,
    target: () => {
      const host = serverHost();
      if (!host) return null;
      const lan = config.lan?.server === serverOrigin() ? config.lan.ip : null;
      return { host, port: Number(new URL(config.serverUrl).port || 443), pin: config.pins[host], lan };
    },
    onChange: (via) => tray?.setToolTip(via === 'lan' ? 'Campfire (over your home network: ZeroTier is down)' : 'Campfire'),
  });
  // Also while the page is open: its reconnecting shows up here as failed requests.
  ses.webRequest.onErrorOccurred((d) => {
    if (d.error === 'net::ERR_ABORTED') return;
    try { if (new URL(d.url).hostname === serverHost()) fallback.check(); } catch { /* not a URL */ }
  });
  setInterval(learnLan, 10 * 60_000);
}
/** Ask the server (signed in) what its home network address is, for the day it's needed. */
async function learnLan() {
  const server = serverOrigin();
  if (!server || failing) return;
  try {
    const r = await session.defaultSession.fetch(`${server}/api/lan`, { credentials: 'include' });
    if (!r.ok) return; // signed out, or an older server
    const { lan } = await r.json();
    const ip = isHomeIp(lan) ? lan : null;
    if (config.lan?.server === server && config.lan.ip === ip) return;
    config.lan = { server, ip };
    saveConfig();
  } catch { /* next time */ }
}

function noteUnreachable(desc) {
  const now = Date.now();
  const o = (reach.open ??= { from: now, tries: 0, errors: {}, zt: {}, startup: now - STARTED < 60_000 });
  o.to = now;
  o.tries++;
  o.errors[desc] = (o.errors[desc] ?? 0) + 1;
  const z = ztState();
  if (z) o.zt[z] = (o.zt[z] ?? 0) + 1;
  saveReach();
}
function noteReached() {
  failing = false;
  retryDelay = 5000;
  clearTimeout(retryTimer);
  if (!reach.open) return;
  reach.open.to = Date.now();
  reach.done = [...reach.done, reach.open].slice(-20);
  reach.open = null;
  saveReach();
}
function retrySoon() {
  clearTimeout(retryTimer);
  retryTimer = setTimeout(() => { if (failing) loadApp(); }, retryDelay);
  retryDelay = Math.min(retryDelay * 2, 60_000);
}
function retryNow() {
  if (!failing || !win) return;
  retryDelay = 5000;
  loadApp();
}

function createWindow() {
  win = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 940,
    minHeight: 560,
    backgroundColor: '#313338',
    title: 'Campfire',
    icon: fs.existsSync(ICON) ? ICON : undefined,
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      backgroundThrottling: false,
      spellcheck: true,
      additionalArguments: [`--campfire-version=${app.getVersion()}`],
    },
  });
  win.once('ready-to-show', () => {
    if (!process.argv.includes('--hidden')) win.show();
  });

  // Links open in the real browser; the window never navigates away from the server.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) {
      const origin = serverOrigin();
      if (origin && url.startsWith(origin + '/files/')) return { action: 'allow' }; // file previews
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e, url) => {
    const origin = serverOrigin();
    if (url.startsWith('file://') || (origin && url.startsWith(origin))) return;
    e.preventDefault();
    if (/^https?:\/\//i.test(url)) shell.openExternal(url);
  });
  win.webContents.on('did-fail-load', (_e, code, desc, url, isMainFrame) => {
    if (!isMainFrame || code === -3) return;
    if (!url.startsWith(serverOrigin() ?? '\0')) return; // the setup page itself
    loadFailed = true;
    failing = true;
    noteUnreachable(desc);
    const wait = Math.round(retryDelay / 1000);
    const why = ztState() === 'none'
      ? 'ZeroTier on this computer isn\'t connected to the Campfire network (it has no address on it). Open ZeroTier and check it\'s running and joined.'
      : 'Is the server running, and is ZeroTier connected?';
    win.loadFile(path.join(__dirname, 'setup.html'), { query: { error: `Couldn't reach ${url} (${desc}). ${why}`, retry: String(wait) } });
    retrySoon();
    fallback.check().then((changed) => { if (changed) retryNow(); });
  });
  // A failed load still "finishes" (Chromium's error page), so only a load with no failure counts.
  let loadFailed = false;
  win.webContents.on('did-start-loading', () => { loadFailed = false; });
  win.webContents.on('did-finish-load', () => {
    const origin = serverOrigin();
    if (!loadFailed && origin && win.webContents.getURL().startsWith(origin)) { noteReached(); learnLan(); }
  });

  // Recover from a crashed or hung page instead of leaving a blank window.
  win.webContents.on('render-process-gone', (_e, details) => {
    console.error('renderer gone:', details.reason);
    if (details.reason !== 'clean-exit') setTimeout(loadApp, 500);
  });
  win.on('unresponsive', () => win.webContents.reload());

  // Closing hides to tray (like Discord) so voice keeps going; quit from the tray menu.
  win.on('close', (e) => {
    if (!quitting && tray) { e.preventDefault(); win.hide(); }
  });

  loadApp();
}

function createTray() {
  const img = fs.existsSync(ICON) ? nativeImage.createFromPath(ICON).resize({ width: 16, height: 16 }) : nativeImage.createEmpty();
  tray = new Tray(img);
  tray.setToolTip('Campfire');
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: 'Open Campfire', click: () => { win.show(); win.focus(); } },
    { label: 'Change Server…', click: () => { failing = false; clearTimeout(retryTimer); win.show(); win.loadFile(path.join(__dirname, 'setup.html')); } },
    { type: 'separator' },
    { label: 'Quit', click: () => { quitting = true; app.quit(); } },
  ]));
  tray.on('click', () => { win.show(); win.focus(); });
}

// ---------- TLS: trust-on-first-use pinning of the server's self-signed certificate ----------
const pendingTrust = new Map();
function setupCertificatePinning() {
  session.defaultSession.setCertificateVerifyProc((req, callback) => {
    const host = serverHost();
    if (!host || req.hostname !== host) return callback(-3); // anything else: normal Chromium verification
    if (req.verificationResult === 'net::OK') return callback(0); // a real, CA-signed certificate
    const fp = req.certificate.fingerprint;
    const pinned = config.pins[host];
    if (pinned) {
      if (pinned === fp) return callback(0);
      callback(-2);
      if (!pendingTrust.has(`mismatch:${host}`)) {
        pendingTrust.set(`mismatch:${host}`, true);
        dialog.showMessageBox({
          type: 'warning',
          title: 'Server certificate changed',
          message: `The certificate for ${host} has changed since you first connected.`,
          detail: `If the server owner regenerated it, use "Change Server…" from the tray menu and reconnect. Otherwise someone may be impersonating the server.\n\nExpected: ${pinned}\nGot:      ${fp}`,
        }).finally(() => pendingTrust.delete(`mismatch:${host}`));
      }
      return;
    }
    // First connection: ask once and remember the answer.
    if (!pendingTrust.has(host)) {
      pendingTrust.set(host, dialog.showMessageBox(win ?? undefined, {
        type: 'question',
        buttons: ['Trust', 'Cancel'],
        defaultId: 0,
        cancelId: 1,
        title: 'Trust this server?',
        message: `First connection to ${host}`,
        detail: `The server uses a self-signed certificate. Check that this fingerprint matches the one printed in the server's console:\n\n${fp}`,
      }).then(({ response }) => {
        if (response === 0) { config.pins[host] = fp; saveConfig(); return true; }
        return false;
      }).finally(() => setTimeout(() => pendingTrust.delete(host), 1000)));
    }
    pendingTrust.get(host).then((ok) => callback(ok && config.pins[host] === fp ? 0 : -2));
  });
}

// ---------- permissions ----------
function setupPermissions() {
  // pointerLock: DOS Games and Diablo capture the mouse (click the game, Esc gives it back).
  const allowed = new Set(['media', 'display-capture', 'notifications', 'fullscreen', 'pointerLock', 'clipboard-sanitized-write', 'clipboard-read', 'speaker-selection']);
  const ok = (url) => {
    const origin = serverOrigin();
    try { return !!origin && new URL(url).origin === origin; } catch { return false; }
  };
  session.defaultSession.setPermissionRequestHandler((wc, permission, cb, details) => cb(allowed.has(permission) && ok(details.requestingUrl || wc.getURL())));
  session.defaultSession.setPermissionCheckHandler((wc, permission, requestingOrigin) => allowed.has(permission) && ok(requestingOrigin || wc?.getURL() || ''));

  // getDisplayMedia() in the page -> use the source the user picked in our picker.
  session.defaultSession.setDisplayMediaRequestHandler(async (_request, callback) => {
    const sel = pendingScreenSource;
    pendingScreenSource = null;
    if (!sel) return callback({});
    try {
      const sources = await desktopCapturer.getSources({ types: ['screen', 'window'] });
      const source = sources.find((s) => s.id === sel.id);
      if (!source) return callback({});
      const audio = sel.audio && process.platform === 'win32' ? 'loopback' : undefined;
      callback(audio ? { video: source, audio } : { video: source });
    } catch {
      callback({});
    }
  });
}

// ---------- IPC ----------
function setupIpc() {
  const handle = (channel, fn) => ipcMain.handle(channel, (event, ...args) => {
    if (!trusted(event)) throw new Error('untrusted sender');
    return fn(...args);
  });

  /*
   * "Computer audio" without Campfire's own sound: a small helper (native/loopback.cs) records
   * everything this PC plays except this app's process tree, so streaming your desktop audio
   * never sends friends their own voices back. Raw 48 kHz stereo float32, passed to the page.
   */
  const loopbacks = new Map(); // webContents id -> child process
  const loopbackExe = () => (app.isPackaged ? path.join(process.resourcesPath, 'CampfireLoopback.exe') : path.join(__dirname, 'native', 'CampfireLoopback.exe'));
  const stopLoopback = (id) => { const p = loopbacks.get(id); if (!p) return; loopbacks.delete(id); try { p.stdin.end(); } catch { /* gone */ } setTimeout(() => { try { p.kill(); } catch { /* gone */ } }, 500); };
  ipcMain.handle('loopback:start', (event) => {
    if (!trusted(event)) throw new Error('untrusted sender');
    if (process.platform !== 'win32' || !fs.existsSync(loopbackExe())) return { ok: false, reason: 'unsupported' };
    const wc = event.sender;
    stopLoopback(wc.id);
    return new Promise((resolve) => {
      const p = spawn(loopbackExe(), [String(process.pid), 'exclude'], { windowsHide: true });
      loopbacks.set(wc.id, p);
      let ready = false;
      p.stderr.on('data', (d) => { if (!ready && String(d).includes('ready')) { ready = true; resolve({ ok: true }); } });
      p.stdout.on('data', (chunk) => { if (!wc.isDestroyed() && loopbacks.get(wc.id) === p) wc.send('loopback:data', chunk); });
      p.on('exit', (code) => { if (loopbacks.get(wc.id) === p) loopbacks.delete(wc.id); if (!ready) resolve({ ok: false, reason: code === 2 ? 'unsupported' : `exit ${code}` }); });
      p.on('error', () => { if (!ready) resolve({ ok: false, reason: 'failed' }); });
      wc.once('destroyed', () => stopLoopback(wc.id));
      setTimeout(() => { if (!ready) { stopLoopback(wc.id); resolve({ ok: false, reason: 'timeout' }); } }, 5000);
    });
  });
  /*
   * Self-update: the page found a newer installer in Shared Files -> "Get the app" (see
   * /api/app/latest). Download it over the same pinned connection, check its SHA-256, then run
   * it silently and quit; the installer starts the new version when it's done.
   */
  let updating = false;
  ipcMain.handle('update:install', async (event, info) => {
    if (!trusted(event)) throw new Error('untrusted sender');
    if (!app.isPackaged) return { ok: false, reason: 'This is a development build.' };
    if (process.env.PORTABLE_EXECUTABLE_FILE) return { ok: false, reason: 'portable' };
    if (updating) return { ok: false, reason: 'Already updating.' };
    const origin = serverOrigin();
    let url;
    try { url = new URL(info?.url, origin); } catch { return { ok: false, reason: 'Bad update link.' }; }
    if (url.origin !== origin || !/^[0-9a-f]{64}$/.test(info?.sha256 ?? '') || !/^\d+\.\d+\.\d+$/.test(info?.version ?? '')) return { ok: false, reason: 'Bad update info.' };
    updating = true;
    const wc = event.sender;
    const file = path.join(os.tmpdir(), `Campfire-Setup-${info.version}.exe`);
    try {
      await downloadVerified({ url: url.href, sha256: info.sha256, size: info.size }, session.defaultSession, file, (p) => { if (!wc.isDestroyed()) wc.send('update:progress', p); });
    } catch (e) {
      updating = false;
      return { ok: false, reason: e.message };
    }
    // /S = silent; --force-run = start Campfire again once installed.
    spawn(file, ['/S', '--force-run'], { detached: true, stdio: 'ignore' }).unref();
    setTimeout(() => { quitting = true; app.quit(); }, 300);
    return { ok: true };
  });

  ipcMain.handle('loopback:stop', (event) => { if (trusted(event)) stopLoopback(event.sender.id); });

  /*
   * Security check-up (NET//WATCH): read-only facts about this PC's protection: firewall,
   * which network profile ZeroTier is on, antivirus, Remote Desktop, shared folders, last
   * update. A fixed script (the page can't pass anything into it), no admin rights needed.
   * The page explains the results; nothing is sent anywhere.
   */
  const HEALTH_PS = String.raw`
$ErrorActionPreference = 'SilentlyContinue'
$o = [ordered]@{}
$o.firewall = @(Get-NetFirewallProfile | ForEach-Object { @{ name = "$($_.Name)"; enabled = [bool]$_.Enabled } })
$o.zt = @(Get-NetConnectionProfile | Where-Object { $_.InterfaceAlias -like 'ZeroTier*' } | ForEach-Object { @{ alias = $_.InterfaceAlias; category = "$($_.NetworkCategory)" } })
$mp = Get-MpComputerStatus
$o.defender = if ($mp) { @{ rt = [bool]$mp.RealTimeProtectionEnabled; av = [bool]$mp.AntivirusEnabled; sigAgeDays = $mp.AntivirusSignatureAge } } else { $null }
$o.av = @(Get-CimInstance -Namespace root/SecurityCenter2 -ClassName AntiVirusProduct | ForEach-Object { @{ name = $_.displayName; state = $_.productState } })
$o.rdpDenied = (Get-ItemProperty 'HKLM:\System\CurrentControlSet\Control\Terminal Server').fDenyTSConnections
$o.shares = @(Get-CimInstance Win32_Share | Where-Object { $_.Name -notlike '*$' } | ForEach-Object { $_.Name })
$o.smbRunning = "$((Get-Service LanmanServer).Status)"
$hf = Get-HotFix | Sort-Object InstalledOn -Descending | Select-Object -First 1
$o.lastUpdate = if ($hf.InstalledOn) { $hf.InstalledOn.ToString('yyyy-MM-dd') } else { $null }
$os = Get-CimInstance Win32_OperatingSystem
$o.os = "$($os.Caption) $($os.BuildNumber)"
$o | ConvertTo-Json -Depth 4 -Compress
`;
  handle('health:check', () => new Promise((resolve) => {
    if (process.platform !== 'win32') return resolve({ unsupported: process.platform });
    execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-Command', HEALTH_PS], { windowsHide: true, timeout: 45000, maxBuffer: 1 << 20 }, (err, out) => {
      try { resolve({ ...JSON.parse(String(out).trim()), at: Date.now() }); } catch { resolve({ error: err?.message || 'The check-up could not run' }); }
    });
  }));

  handle('screen:sources', async () => {
    const sources = await desktopCapturer.getSources({ types: ['screen', 'window'], thumbnailSize: { width: 320, height: 180 }, fetchWindowIcons: true });
    return sources
      .filter((s) => s.name !== 'Campfire' || s.id.startsWith('screen'))
      .map((s) => ({
        id: s.id,
        name: s.name,
        isScreen: s.id.startsWith('screen'),
        thumbnail: s.thumbnail.toDataURL(),
        icon: s.appIcon && !s.appIcon.isEmpty() ? s.appIcon.toDataURL() : null,
      }));
  });
  handle('screen:select', (id, audio) => { pendingScreenSource = { id: String(id), audio: !!audio }; });

  handle('hotkeys:set', (bindings) => hotkeys.setBindings(bindings));
  handle('hotkeys:record', () => hotkeys.record());
  handle('hotkeys:cancel', () => hotkeys.cancelRecord());

  handle('app:save-server', (input) => {
    const url = normalizeServer(input);
    if (!url) throw new Error('Enter the server address');
    config.serverUrl = url;
    saveConfig();
    fallback.reset();
    win.loadURL(url);
    return url;
  });
  /*
   * PC games the Arcade can launch (e.g. Ship of Harkinian). The page only names a game id; the program is
   * one this person picked in a file dialog here, so a page can never run anything else.
   */
  config.games ??= {};
  const running = new Map(); // game id -> child process
  const okId = (id) => typeof id === 'string' && /^[a-z0-9-]{1,40}$/.test(id);
  const pickGame = async (id, name) => {
    const r = await dialog.showOpenDialog(win, {
      title: `Find ${String(name || 'the game').slice(0, 60)}`,
      properties: ['openFile'],
      filters: process.platform === 'win32' ? [{ name: 'Programs', extensions: ['exe'] }] : [],
    });
    if (r.canceled || !r.filePaths[0]) return null;
    config.games[id] = r.filePaths[0];
    saveConfig();
    return config.games[id];
  };
  handle('games:get', (id) => (okId(id) ? { path: config.games[id] ?? null, running: running.has(id) } : null));
  handle('games:pick', (id, name) => (okId(id) ? pickGame(id, name) : null));
  handle('games:launch', async (id, name) => {
    if (!okId(id)) return { ok: false, reason: 'Bad game' };
    if (running.has(id)) return { ok: true, already: true };
    let exe = config.games[id];
    if (!exe || !fs.existsSync(exe)) exe = await pickGame(id, name);
    if (!exe) return { ok: false, reason: 'cancelled' };
    try {
      const started = Date.now();
      const p = spawn(exe, [], { cwd: path.dirname(exe), detached: true, stdio: 'ignore' });
      running.set(id, p);
      p.on('error', () => running.delete(id));
      // A program that exits within seconds probably handed off to another process (a
      // launcher), so only report a real session ending.
      p.on('exit', () => {
        if (running.get(id) === p) running.delete(id);
        docks.delete(id);
        if (win && !win.isDestroyed()) win.webContents.send('games:exit', { id, quick: Date.now() - started < 15_000 });
      });
      p.unref();
      return { ok: true };
    } catch (e) {
      return { ok: false, reason: e.message };
    }
  });

  /*
   * Playing a PC game inside Campfire (Windows, 1.5+). The game still runs as its own program; a small
   * helper (native/dock.cs) takes its window's border off, makes this window its owner and keeps it
   * over a rectangle the page gives (the Arcade's stage). The page sends the rectangle in its own CSS
   * pixels whenever it changes; this side follows the window when it moves or resizes. Only a game
   * this app started can be docked (its process id is how its window is found).
   */
  const dockExe = () => (app.isPackaged ? path.join(process.resourcesPath, 'CampfireDock.exe') : path.join(__dirname, 'native', 'CampfireDock.exe'));
  const docks = new Map(); // game id -> { hwnd, rect, finding }
  let docker = null;
  const replies = [];      // resolvers for "find", answered in order
  const dockHelper = () => {
    if (docker) return docker;
    const p = spawn(dockExe(), [], { windowsHide: true, stdio: ['pipe', 'pipe', 'ignore'] });
    docker = p;
    readline.createInterface({ input: p.stdout }).on('line', (line) => {
      if (/^(found|notfound) /.test(line)) replies.shift()?.(line);
      else if (line.startsWith('gone ')) {
        const hwnd = line.slice(5);
        for (const [id, d] of docks) if (d.hwnd === hwnd) { docks.delete(id); win?.webContents.send('games:undocked', { id }); }
      }
    });
    const done = () => { if (docker === p) docker = null; while (replies.length) replies.shift()('notfound'); };
    p.on('exit', done);
    p.on('error', done);
    p.stdin.on('error', () => {});
    return p;
  };
  const tell = (s) => { try { dockHelper().stdin.write(`${s}\n`); } catch { /* helper gone */ } };
  const ask = (s) => new Promise((resolve) => { replies.push(resolve); tell(s); });
  const ownerHwnd = () => win.getNativeWindowHandle().readBigUInt64LE(0).toString();
  /** The page's rectangle (CSS pixels in the page) in physical screen pixels. */
  const physical = (r) => {
    const z = win.webContents.getZoomFactor(), c = win.getContentBounds();
    return screen.dipToScreenRect(win, { x: Math.round(c.x + r.x * z), y: Math.round(c.y + r.y * z), width: Math.round(r.width * z), height: Math.round(r.height * z) });
  };
  const place = (id) => {
    const d = docks.get(id);
    if (!d?.hwnd || !win || win.isDestroyed()) return;
    if (!d.rect || win.isMinimized()) return tell(`hide ${d.hwnd}`);
    const p = physical(d.rect);
    tell(`dock ${d.hwnd} ${ownerHwnd()} ${p.x} ${p.y} ${p.width} ${p.height}`);
  };
  const undock = (id) => { const d = docks.get(id); docks.delete(id); if (d?.hwnd) tell(`undock ${d.hwnd}`); };
  let following = false;
  const follow = () => {
    if (following) return;
    following = true;
    for (const e of ['move', 'resize', 'maximize', 'unmaximize', 'restore', 'enter-full-screen', 'leave-full-screen']) win.on(e, () => { for (const id of docks.keys()) place(id); });
    // A reload or another page: the game goes back to being its own window.
    win.webContents.on('did-start-navigation', (details) => { if (details.isMainFrame && !details.isSameDocument) for (const id of [...docks.keys()]) undock(id); });
    app.on('before-quit', () => { try { docker?.stdin.end(); } catch { /* gone */ } }); // the helper undocks everything as it exits
  };
  const cleanRect = (r) => {
    const n = (v) => (Number.isFinite(v) ? v : NaN);
    const out = r && { x: n(r.x), y: n(r.y), width: n(r.width), height: n(r.height) };
    return out && Object.values(out).every(Number.isFinite) && out.width >= 40 && out.height >= 40 ? out : null;
  };
  handle('games:dock', async (id, rect) => {
    if (process.platform !== 'win32') return { ok: false, reason: 'Only on Windows for now' };
    if (!okId(id)) return { ok: false, reason: 'Bad game' };
    const p = running.get(id);
    if (!p) return { ok: false, reason: 'not-running' };
    follow();
    let d = docks.get(id);
    if (!d) { d = { hwnd: null, rect: null, finding: null }; docks.set(id, d); }
    d.rect = cleanRect(rect);
    if (!d.hwnd) {
      d.finding ??= ask(`find ${p.pid}`).then((line) => (line.startsWith('found ') ? line.slice(6) : null));
      const hwnd = await d.finding;
      d.finding = null;
      if (docks.get(id) !== d) return { ok: false, reason: 'cancelled' };
      if (!hwnd) { docks.delete(id); return { ok: false, reason: 'Couldn’t find the game’s window (is it still starting?)' }; }
      d.hwnd = hwnd;
    }
    place(id);
    return { ok: true };
  });
  handle('games:undock', (id) => { if (okId(id)) undock(id); });
  handle('games:focus', (id) => { const d = okId(id) && docks.get(id); if (d?.hwnd) tell(`focus ${d.hwnd}`); });

  handle('app:get-server', () => config.serverUrl);
  handle('app:change-server', () => { failing = false; clearTimeout(retryTimer); return win.loadFile(path.join(__dirname, 'setup.html')); });
  handle('app:retry', () => retryNow());
  // The outages the server hasn't heard about yet (see "Reaching the server" above).
  handle('net:take-reach', () => { const list = reach.done; reach.done = []; saveReach(); return list; });
  handle('app:flash', () => { if (!win.isFocused()) win.flashFrame(true); });
  handle('app:get-autostart', () => app.getLoginItemSettings().openAtLogin);
  handle('app:set-autostart', (on) => app.setLoginItemSettings({ openAtLogin: !!on, args: ['--hidden'] }));
}

app.on('second-instance', () => { if (win) { win.show(); if (win.isMinimized()) win.restore(); win.focus(); } });
app.on('before-quit', () => { quitting = true; hotkeys.stop(); });
app.on('will-quit', () => hotkeys.stop());
app.on('browser-window-focus', () => win?.flashFrame(false));

app.whenReady().then(() => {
  // Must match the installer's shortcuts (build.appId), or Windows shows a pinned Campfire and
  // the running one as two separate taskbar buttons.
  app.setAppUserModelId('chat.campfire.desktop');
  setupCertificatePinning();
  setupPermissions();
  setupIpc();
  setupFallback();
  createWindow();
  createTray();
  // Back from sleep, or unlocked: if the server wasn't reachable, try again straight away.
  powerMonitor.on('resume', () => setTimeout(retryNow, 3000));
  powerMonitor.on('unlock-screen', retryNow);
  hotkeys.start((action, state) => win?.webContents.send('hotkey', { action, state }));
});

app.on('window-all-closed', () => app.quit());
