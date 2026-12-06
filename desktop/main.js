const { app, BrowserWindow, ipcMain, session, desktopCapturer, shell, dialog, Menu, Tray, nativeImage } = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const hotkeys = require('./hotkeys');

// Over ZeroTier, peers reach each other by their real virtual-LAN IPs; Chromium's default mDNS
// obfuscation of local IPs can stop them from connecting, so turn it off.
app.commandLine.appendSwitch('disable-features', 'WebRtcHideLocalIpsWithMdns');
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
  if (config.serverUrl) win.loadURL(config.serverUrl);
  else win.loadFile(path.join(__dirname, 'setup.html'));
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
    win.loadFile(path.join(__dirname, 'setup.html'), { query: { error: `Couldn't reach ${url} (${desc}). Is the server running and are you on ZeroTier?` } });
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
    { label: 'Change Server…', click: () => { win.show(); win.loadFile(path.join(__dirname, 'setup.html')); } },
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
  const allowed = new Set(['media', 'display-capture', 'notifications', 'fullscreen', 'clipboard-sanitized-write', 'clipboard-read', 'speaker-selection']);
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
    win.loadURL(url);
    return url;
  });
  handle('app:get-server', () => config.serverUrl);
  handle('app:change-server', () => win.loadFile(path.join(__dirname, 'setup.html')));
  handle('app:flash', () => { if (!win.isFocused()) win.flashFrame(true); });
  handle('app:get-autostart', () => app.getLoginItemSettings().openAtLogin);
  handle('app:set-autostart', (on) => app.setLoginItemSettings({ openAtLogin: !!on, args: ['--hidden'] }));
}

app.on('second-instance', () => { if (win) { win.show(); if (win.isMinimized()) win.restore(); win.focus(); } });
app.on('before-quit', () => { quitting = true; hotkeys.stop(); });
app.on('will-quit', () => hotkeys.stop());
app.on('browser-window-focus', () => win?.flashFrame(false));

app.whenReady().then(() => {
  app.setAppUserModelId('Campfire');
  setupCertificatePinning();
  setupPermissions();
  setupIpc();
  createWindow();
  createTray();
  hotkeys.start((action, state) => win?.webContents.send('hotkey', { action, state }));
});

app.on('window-all-closed', () => app.quit());
