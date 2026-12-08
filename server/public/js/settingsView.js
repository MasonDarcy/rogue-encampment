import { openAvatarEditor } from './avatarEditor.js';
import { state, call } from './state.js';
import { settings, setSetting } from './settings.js';
import { h, avatar, toast, isDesktop, add } from './util.js';
import { icon } from './icons.js';
import { HEROES, heroOf, heroSprite } from './heroes.js';
import { api, uploadFile, logout } from './api.js';
import { VoiceEngine } from './voice.js';
import { listFor, addBinding, removeBinding, recordBinding, cancelRecording, MAX_BINDINGS, multiSupported } from './hotkeys.js';
import { renderSidebar } from './sidebar.js';
import { EVENTS, PACKS, playEvent, previewPack, sourceFor } from './sounds.js';

const COLORS = ['#5865f2', '#eb459e', '#3ba55c', '#faa61a', '#ed4245', '#9b59b6', '#1abc9c', '#e67e22', '#3498db', '#e91e63', '#607d8b', '#795548'];

let pageCleanup = null;

export function openSettings(initial = 'account') {
  let page = initial;
  const content = h('div', { class: 'settings-page' });
  const nav = h('div', { class: 'settings-nav-inner' });

  const pages = {
    account: ['My Account', accountPage],
    voice: ['Voice & Video', voicePage],
    keybinds: ['Keybinds', keybindsPage],
    notifications: ['Notifications', notificationsPage],
    sounds: ['Sounds', soundsPage],
    ...(isDesktop() ? { app: ['Desktop App', appPage] } : {}),
    ...(state.me?.isAdmin ? { invites: ['Invites', invitesPage] } : {}),
  };

  function show(p) {
    pageCleanup?.();
    pageCleanup = null;
    page = p;
    nav.innerHTML = '';
    add(nav, 
      h('div', { class: 'label' }, 'User Settings'),
      Object.entries(pages).map(([k, [label]]) => h('div', { class: `settings-nav-item ${k === page ? 'active' : ''}`, onclick: () => show(k) }, label)),
      h('div', { class: 'sep' }),
      h('div', { class: 'settings-nav-item danger', onclick: logout }, 'Log Out'));
    content.innerHTML = '';
    pages[p][1](content);
  }

  const close = () => {
    pageCleanup?.();
    pageCleanup = null;
    root.remove();
    document.removeEventListener('keydown', onKey, true);
    renderSidebar();
  };
  const onKey = (e) => {
    if (e.key === 'Escape' && !document.querySelector('.keybind.recording') && !document.querySelector('.modal-backdrop')) {
      e.stopPropagation();
      close();
    }
  };
  const root = h('div', { class: 'settings' },
    h('div', { class: 'settings-nav' }, nav),
    h('div', { class: 'settings-content' }, content,
      h('div', { class: 'settings-close' }, h('button', { onclick: close, title: 'Close' }, icon('close')), h('div', { class: 'esc' }, 'ESC'))));
  document.getElementById('modals').appendChild(root);
  document.addEventListener('keydown', onKey, true);
  show(page);
}

function row(title, sub, control) {
  return h('div', { class: 'setting-row' }, h('div', null, h('div', { class: 'sr-title' }, title), sub ? h('div', { class: 'sr-sub' }, sub) : null), control);
}

function toggle(checked, onChange) {
  const input = h('input', { type: 'checkbox', checked });
  input.addEventListener('change', () => onChange(input.checked));
  return h('label', { class: 'toggle' }, input, h('span'));
}

// ---------------- account ----------------
function accountPage(el) {
  const me = state.users.get(state.me.id) ?? state.me;
  const nameInput = h('input', { class: 'input', value: me.displayName, maxLength: 32 });
  const avatarInput = h('input', { type: 'file', accept: 'image/png,image/jpeg,image/gif,image/webp', hidden: true });
  let color = me.color;

  const swatches = h('div', { class: 'color-swatches' });
  const renderSwatches = () => {
    swatches.innerHTML = '';
    for (const c of COLORS) {
      swatches.appendChild(h('button', {
        class: c === color ? 'selected' : '', style: { background: c }, title: c,
        onclick: async () => { color = c; renderSwatches(); await save({ color: c }); },
      }));
    }
  };
  renderSwatches();

  async function save(patch) {
    try { await call('profile:update', patch); toast('Saved', 'success'); setTimeout(() => accountPage(clear(el)), 50); } catch (e) { toast(e.message, 'error'); }
  }

  const editIcon = () => openAvatarEditor(me, (id) => save({ avatarId: id }));

  avatarInput.addEventListener('change', async () => {
    const f = avatarInput.files[0];
    if (!f) return;
    if (f.size > 8 * 1024 * 1024) { toast('Avatar must be under 8 MB.', 'error'); return; }
    try {
      const att = await uploadFile(f).promise;
      await save({ avatarId: att.id });
    } catch (e) { toast(e.message, 'error'); }
  });

  const devices = h('div', { class: 'dev-list' });
  const cur = h('input', { class: 'input', type: 'password', autocomplete: 'current-password' });
  const next = h('input', { class: 'input', type: 'password', autocomplete: 'new-password' });

  add(el, 
    h('h2', null, 'My Account'),
    h('div', { class: 'account-card' },
      h('div', { class: 'account-banner', style: { background: me.color } }),
      h('div', { class: 'account-body' }, h('button', { class: 'av-edit-btn', title: 'Change your icon', onclick: editIcon }, avatar(me, 92)), h('div', { class: 'an' }, me.displayName, h('div', { class: 'hint', style: { marginTop: 0 } }, `@${me.username}`)))),
    h('hr', { class: 'sep' }),
    h('div', { class: 'field' }, h('label', null, 'Display Name'),
      h('div', { style: { display: 'flex', gap: '8px' } }, nameInput, h('button', { class: 'btn btn-primary', onclick: () => save({ displayName: nameInput.value }) }, 'Save'))),
    h('div', { class: 'field' }, h('label', null, 'Icon'),
      h('div', { style: { display: 'flex', gap: '8px' } },
        h('button', { class: 'btn btn-primary', onclick: editIcon }, 'Customize Icon'),
        me.avatarId ? h('button', { class: 'btn', onclick: () => save({ avatarId: null }) }, 'Remove Icon') : null),
      avatarInput),
    h('div', { class: 'field' }, h('label', null, 'Profile Color'), swatches),
    h('div', { class: 'field' }, h('label', null, 'Character'),
      h('div', { class: 'hint', style: { marginTop: 0, marginBottom: '8px' } }, 'Stands next to your name in the member list, and walks around the Campsite.'),
      h('div', { class: 'hero-grid' }, Object.entries(HEROES).map(([id, x]) => h('button', {
        class: `hero-opt ${heroOf(me) === id ? 'selected' : ''}`,
        title: x.label,
        onclick: async () => {
          try { await call('profile:hero', { hero: id }); toast(`You are now the ${x.label}`, 'success'); setTimeout(() => accountPage(clear(el)), 50); } catch (e) { toast(e.message, 'error'); }
        },
      }, heroSprite({ ...me, hero: id }, { w: 56, h: 72 }), h('span', null, x.label))))),
    h('hr', { class: 'sep' }),
    h('h3', null, 'Change Password'),
    h('div', { class: 'grid-2' },
      h('div', { class: 'field' }, h('label', null, 'Current Password'), cur),
      h('div', { class: 'field' }, h('label', null, 'New Password'), next)),
    h('button', {
      class: 'btn',
      onclick: async () => {
        try { await api.post('/api/password', { current: cur.value, next: next.value }); cur.value = ''; next.value = ''; toast('Password changed: your other devices were signed out', 'success'); loadDevices(); } catch (e) { toast(e.message, 'error'); }
      },
    }, 'Change Password'),
    h('div', { class: 'hint' }, 'Changing your password signs you out everywhere else.'),
    h('hr', { class: 'sep' }),
    h('h3', null, 'Signed-in Devices'),
    h('div', { class: 'hint', style: { marginTop: 0, marginBottom: '8px' } }, 'Everywhere you\'re signed in to Campfire. A device you don\'t use for 60 days is signed out by itself. Don\'t recognise one? Sign it out and change your password.'),
    h('div', { class: 'hint', style: { marginTop: 0, marginBottom: '8px' } }, 'Each device has its own DM key, for end-to-end encrypted direct messages: the private half stays on the device, and the Pi only keeps the public half (the code shown). Signing a device out deletes its key.'),
    devices);
  async function loadDevices() {
    try {
      const { sessions } = await api.get('/api/sessions');
      devices.innerHTML = '';
      for (const s of sessions) {
        devices.appendChild(h('div', { class: 'dev-row' },
          h('div', { class: 'dev-main' },
            h('b', null, deviceName(s.ua), s.current ? h('span', { class: 'dev-this' }, 'THIS DEVICE') : null),
            h('div', { class: 'hint', style: { marginTop: '2px' } }, `${s.ip || 'unknown address'} · signed in ${new Date(s.createdAt).toLocaleDateString()} · last used ${s.current ? 'now' : new Date(s.lastSeen).toLocaleDateString()}`),
            s.key
              ? h('div', { class: 'dev-key', title: `This device's DM encryption key. The private half never leaves the device.` }, h('span', { class: 'dev-key-tag' }, 'DM KEY'), h('code', null, s.key))
              : h('div', { class: 'dev-key none' }, h('span', { class: 'dev-key-tag' }, 'NO DM KEY'), 'made the next time Campfire opens there')),
          s.current ? null : h('button', { class: 'btn btn-danger', onclick: async () => {
            try { await api.post('/api/sessions/revoke', { id: s.id }); toast('Signed out', 'success'); loadDevices(); } catch (e) { toast(e.message, 'error'); }
          } }, 'Sign out')));
      }
      if (sessions.filter((s) => !s.current).length > 1) {
        devices.appendChild(h('button', { class: 'btn', style: { marginTop: '8px' }, onclick: async () => {
          try { const r = await api.post('/api/sessions/revoke', { others: true }); toast(`Signed out ${r.revoked} device${r.revoked === 1 ? '' : 's'}`, 'success'); loadDevices(); } catch (e) { toast(e.message, 'error'); }
        } }, 'Sign out all other devices'));
      }
    } catch (e) { devices.textContent = e.message; }
  }
  loadDevices();
}

/** "Campfire desktop app on Windows", "Chrome on Mac", "Safari on iPhone"... from a browser's user agent. */
function deviceName(ua = '') {
  const os = /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) ? 'iPad' : /Android/.test(ua) ? 'Android' : /Windows/.test(ua) ? 'Windows' : /Mac OS X|Macintosh/.test(ua) ? 'Mac' : /Linux/.test(ua) ? 'Linux' : 'unknown system';
  const app = /Electron/.test(ua) ? 'Campfire desktop app' : /Edg\//.test(ua) ? 'Edge' : /Firefox\//.test(ua) ? 'Firefox' : /Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : 'A browser';
  return ua ? `${app} on ${os}` : 'A device (signed in before this list existed)';
}

// ---------------- invites (admins) ----------------
function invitesPage(el) {
  const main = h('div');
  const list = h('div');
  const fresh = h('div');
  add(el,
    h('h2', null, 'Invites'),
    h('div', { class: 'hint', style: { marginTop: 0 } }, 'Joining Campfire needs the device to be on your ZeroTier network and an invite code. Everything here is logged in NET//WATCH.'),
    h('h3', null, 'Single-use invites'),
    h('div', { class: 'hint', style: { marginTop: 0, marginBottom: '8px' } }, 'The safest way to bring someone in: a code that works once, for 7 days. You see it only now, so send it straight to them.'),
    h('button', { class: 'btn btn-primary', onclick: async () => {
      try {
        const r = await api.post('/api/admin/invites');
        fresh.innerHTML = '';
        fresh.appendChild(h('div', { class: 'invite-new' }, h('code', null, r.code), h('button', { class: 'btn', onclick: () => navigator.clipboard.writeText(r.code).then(() => toast('Copied', 'success')) }, 'Copy'),
          h('div', { class: 'hint' }, `Works once, until ${new Date(r.expiresAt).toLocaleString()}.`)));
        load();
      } catch (e) { toast(e.message, 'error'); }
    } }, 'Make an invite'),
    fresh, list,
    h('hr', { class: 'sep' }),
    h('h3', null, 'Permanent invite code'),
    main);
  async function load() {
    try {
      const r = await api.get('/api/admin/invites');
      list.innerHTML = '';
      const open = r.invites.filter((i) => !i.usedBy && i.expiresAt > Date.now());
      const used = r.invites.filter((i) => i.usedBy);
      for (const i of open) list.appendChild(h('div', { class: 'dev-row' }, h('div', { class: 'dev-main' }, h('b', null, `${i.hint}…`), h('div', { class: 'hint', style: { marginTop: '2px' } }, `unused · expires ${new Date(i.expiresAt).toLocaleDateString()}`)),
        h('button', { class: 'btn btn-danger', onclick: async () => { try { await api.post('/api/admin/invites/revoke', { id: i.id }); load(); } catch (e) { toast(e.message, 'error'); } } }, 'Cancel')));
      for (const i of used) list.appendChild(h('div', { class: 'dev-row' }, h('div', { class: 'dev-main' }, h('b', null, `${i.hint}…`), h('div', { class: 'hint', style: { marginTop: '2px' } }, `used by ${state.users.get(i.usedBy)?.displayName ?? 'someone'} on ${new Date(i.usedAt).toLocaleDateString()}`))));
      main.innerHTML = '';
      const code = h('code', { class: 'invite-code' }, '••••••••••••');
      add(main,
        h('div', { class: 'hint', style: { marginTop: 0, marginBottom: '8px' } }, r.joinCode ? 'Anyone with this code (and ZeroTier access) can make an account, as many times as they like. Change it once everyone is in, or switch it off and use single-use invites.' : 'Switched off: new people need a single-use invite.'),
        r.joinCode ? h('div', { class: 'invite-new' }, code,
          h('button', { class: 'btn', onclick: () => { code.textContent = code.textContent.startsWith('•') ? r.joinCode : '••••••••••••'; } }, 'Show'),
          h('button', { class: 'btn', onclick: () => navigator.clipboard.writeText(r.joinCode).then(() => toast('Copied', 'success')) }, 'Copy')) : null,
        r.fromEnv ? h('div', { class: 'hint' }, 'Set by the server\'s JOIN_CODE setting, so it can\'t be changed here.') : h('div', { style: { display: 'flex', gap: '8px', marginTop: '8px' } },
          h('button', { class: 'btn', onclick: () => joincode('rotate') }, r.joinCode ? 'Change it' : 'Switch on with a new code'),
          r.joinCode ? h('button', { class: 'btn btn-danger', onclick: () => joincode('off') }, 'Switch it off') : null));
    } catch (e) { list.textContent = e.message; }
  }
  async function joincode(action) {
    try { await api.post('/api/admin/joincode', { action }); toast(action === 'off' ? 'Permanent code switched off' : 'New code made: the old one no longer works', 'success'); load(); } catch (e) { toast(e.message, 'error'); }
  }
  load();
}

function clear(el) { el.innerHTML = ''; return el; }

// ---------------- voice & video ----------------
function voicePage(el) {
  const engine = state.engine;
  const inputSel = h('select', { class: 'input' });
  const outputSel = h('select', { class: 'input' });
  const videoSel = h('select', { class: 'input' });

  async function fillDevices() {
    const devices = await navigator.mediaDevices.enumerateDevices();
    const fill = (sel, kind, current) => {
      sel.innerHTML = '';
      sel.appendChild(h('option', { value: '' }, 'Default'));
      for (const d of devices.filter((x) => x.kind === kind && x.deviceId !== 'default' && x.deviceId !== 'communications')) {
        sel.appendChild(h('option', { value: d.deviceId, selected: d.deviceId === current }, d.label || `${kind} (${d.deviceId.slice(0, 6)})`));
      }
    };
    fill(inputSel, 'audioinput', settings.inputDevice);
    fill(outputSel, 'audiooutput', settings.outputDevice);
    fill(videoSel, 'videoinput', settings.videoDevice);
  }
  inputSel.addEventListener('change', () => { setSetting('inputDevice', inputSel.value); restartTest(); });
  outputSel.addEventListener('change', () => setSetting('outputDevice', outputSel.value));
  videoSel.addEventListener('change', () => setSetting('videoDevice', videoSel.value));

  const outVol = h('input', { type: 'range', min: 0, max: 200, value: String(Math.round(settings.outputVolume * 100)) });
  const outVolLabel = h('span', null, `${outVol.value}%`);
  outVol.addEventListener('input', () => { outVolLabel.textContent = `${outVol.value}%`; setSetting('outputVolume', Number(outVol.value) / 100); });

  // Mic level meter + voice activity threshold.
  const fill = h('div', { class: 'meter-fill' });
  const marker = h('div', { class: 'meter-threshold' });
  const thr = h('input', { type: 'range', min: -100, max: 0, step: 1, value: String(settings.vadThreshold) });
  const thrLabel = h('span', null, `${settings.vadThreshold} dB`);
  const placeMarker = () => { marker.style.left = `calc(${settings.vadThreshold + 100}% - 1px)`; };
  thr.addEventListener('input', () => { setSetting('vadThreshold', Number(thr.value)); thrLabel.textContent = `${thr.value} dB`; placeMarker(); });
  placeMarker();

  let test = null; // own mic stream when not in voice
  let loopback = false;
  const buf = new Float32Array(1024);
  async function restartTest() {
    stopTest();
    if (engine.micStream) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: engine.micConstraints() });
      const src = engine.ctx.createMediaStreamSource(stream);
      const an = Object.assign(engine.ctx.createAnalyser(), { fftSize: 1024 });
      src.connect(an);
      if (loopback) src.connect(engine.master);
      test = { stream, src, an };
      fillDevices();
    } catch (e) {
      toast(`Microphone: ${e.message}`, 'error');
    }
  }
  function stopTest() {
    if (!test) return;
    test.stream.getTracks().forEach((t) => t.stop());
    test.src.disconnect();
    test = null;
  }
  const loopBox = toggle(false, (v) => {
    loopback = v;
    engine.ctx.resume();
    if (test) { if (v) test.src.connect(engine.master); else { test.src.disconnect(); test.src.connect(test.an); } }
  });

  let raf = 0;
  const tick = () => {
    const level = engine.micStream ? engine.localLevel : test ? VoiceEngine.rmsDb(test.an, buf) : -100;
    fill.style.width = `${Math.max(0, level + 100)}%`;
    fill.classList.toggle('hot', level > settings.vadThreshold);
    raf = requestAnimationFrame(tick);
  };
  tick();
  restartTest();
  fillDevices();

  const modeCard = (mode, title, sub) => {
    const radio = h('input', { type: 'radio', name: 'inmode', checked: settings.inputMode === mode });
    radio.addEventListener('change', () => { setSetting('inputMode', mode); voicePage(clear(el)); });
    return h('label', { class: `radio-card ${settings.inputMode === mode ? 'selected' : ''}` }, radio,
      h('div', null, h('div', { class: 'rc-title' }, title), h('div', { class: 'rc-sub' }, sub)));
  };

  const pttDelay = h('input', { type: 'range', min: 0, max: 1000, step: 20, value: String(settings.pttReleaseDelay) });
  const pttDelayLabel = h('span', null, `${settings.pttReleaseDelay} ms`);
  pttDelay.addEventListener('input', () => { setSetting('pttReleaseDelay', Number(pttDelay.value)); pttDelayLabel.textContent = `${pttDelay.value} ms`; });

  // Camera preview
  let camStream = null;
  const preview = h('div', { class: 'cam-preview', hidden: true });
  const camBtn = h('button', {
    class: 'btn',
    onclick: async () => {
      if (camStream) { stopCam(); return; }
      try {
        camStream = await navigator.mediaDevices.getUserMedia({ video: { deviceId: settings.videoDevice ? { exact: settings.videoDevice } : undefined } });
        const v = h('video', { autoplay: true, muted: true, playsInline: true });
        v.srcObject = camStream;
        preview.innerHTML = '';
        preview.appendChild(v);
        preview.hidden = false;
        camBtn.textContent = 'Stop Preview';
        fillDevices();
      } catch (e) { toast(`Camera: ${e.message}`, 'error'); }
    },
  }, 'Test Video');
  function stopCam() {
    camStream?.getTracks().forEach((t) => t.stop());
    camStream = null;
    preview.hidden = true;
    preview.innerHTML = '';
    camBtn.textContent = 'Test Video';
  }

  const pttKeys = listFor('ptt');
  add(el, 
    h('h2', null, 'Voice Settings'),
    h('div', { class: 'grid-2' },
      h('div', { class: 'field' }, h('label', null, 'Input Device'), inputSel),
      h('div', { class: 'field' }, h('label', null, 'Output Device'), outputSel)),
    h('div', { class: 'field' }, h('label', null, h('span', null, 'Output Volume '), outVolLabel), outVol),
    h('div', { class: 'field' },
      h('label', null, 'Mic Test'),
      h('div', { class: 'hint', style: { marginTop: 0 } }, engine.micStream ? 'The meter below shows your live voice-channel mic.' : 'Talk and watch the meter below. Turn on "Hear myself" to listen back.'),
      row('Hear myself', 'Plays your mic back to you (use headphones).', loopBox)),
    h('hr', { class: 'sep' }),
    h('div', { class: 'field' }, h('label', null, 'Input Mode'),
      modeCard('vad', 'Voice Activity', 'Transmit automatically when you talk above the sensitivity threshold.'),
      modeCard('ptt', 'Push to Talk', isDesktop() ? 'Hold a key to talk. Works even while a game is focused.' : 'Hold a key to talk. Works only while this tab is focused; get the desktop app for global hotkeys.')),
    settings.inputMode === 'vad'
      ? h('div', { class: 'field' },
        h('label', null, h('span', null, 'Input Sensitivity '), thrLabel),
        h('div', { class: 'vad-slider' }, h('div', { class: 'meter' }, fill, marker), thr),
        h('div', { class: 'hint' }, 'Drag to set the threshold. The bar turns green when you\'d be transmitting.'))
      : h('div', null,
        h('div', { class: 'field' }, h('label', null, 'Push to Talk Shortcut'),
          h('div', { class: 'hint', style: { marginTop: 0 } }, pttKeys.length ? `Currently: ${pttKeys.map((b) => b.label).join(', ')}` : 'Not set!', ' Change it in ', h('a', { href: '#', onclick: (e) => { e.preventDefault(); document.querySelectorAll('.settings-nav-item')[2]?.click(); } }, 'Keybinds'), '.'),
          h('div', { class: 'meter' }, fill)),
        h('div', { class: 'hint' }, 'The meter shows your mic level. You only transmit while holding the key.'),
        h('div', { class: 'field' }, h('label', null, h('span', null, 'Push to Talk Release Delay '), pttDelayLabel), pttDelay)),
    h('hr', { class: 'sep' }),
    h('h3', null, 'Voice Processing'),
    row('Echo Cancellation', null, toggle(settings.echoCancellation, (v) => { setSetting('echoCancellation', v); restartTest(); })),
    row('Noise Suppression', 'Filters background noise like fans and keyboards.', toggle(settings.noiseSuppression, (v) => { setSetting('noiseSuppression', v); restartTest(); })),
    row('Automatic Gain Control', null, toggle(settings.autoGainControl, (v) => { setSetting('autoGainControl', v); restartTest(); })),
    h('hr', { class: 'sep' }),
    h('h2', null, 'Video Settings'),
    h('div', { class: 'field' }, h('label', null, 'Camera'), videoSel),
    camBtn,
    preview,
  );

  pageCleanup = () => { cancelAnimationFrame(raf); stopTest(); stopCam(); };
}

// ---------------- keybinds ----------------
function keybindsPage(el) {
  const rowFor = (action, title, sub) => {
    const list = listFor(action);
    const chips = list.map((b, i) => h('div', { class: 'kb-chip' },
      h('span', null, b.label),
      i > 0 && !multiSupported() ? h('span', { class: 'kb-warn', title: 'Your desktop app only listens to the first key. Update the app to use all of them.' }, '!') : null,
      h('button', { class: 'kb-x', title: 'Remove', onclick: () => { removeBinding(action, i); keybindsPage(clear(el)); } }, icon('close', 14))));
    const recordBtn = h('button', { class: `btn btn-sm kb-add ${list.length ? '' : 'btn-primary'}`, hidden: list.length >= MAX_BINDINGS }, list.length ? '+ Add another' : 'Record');
    recordBtn.addEventListener('click', async () => {
      if (recordBtn.classList.contains('recording')) { cancelRecording(); return; }
      recordBtn.classList.add('recording');
      recordBtn.textContent = 'Press a key, combo, or mouse button… (Esc cancels)';
      const res = await recordBinding();
      recordBtn.classList.remove('recording');
      if (res && res.codes?.length) addBinding(action, res);
      keybindsPage(clear(el));
    });
    return h('div', { class: 'keybind-row' },
      h('div', null, h('div', { class: 'sr-title' }, title), h('div', { class: 'sr-sub' }, sub)),
      h('div', { class: 'kb-list' }, list.length ? chips : h('span', { class: 'kb-label empty' }, 'No keybind set'), recordBtn),
      h('span'));
  };
  add(el, 
    h('h2', null, 'Keybinds'),
    isDesktop()
      ? h('div', { class: 'notice' }, 'These shortcuts are global: they work even when a game or another app is focused. Mouse side buttons are supported.')
      : h('div', { class: 'notice warn' }, 'In a browser these shortcuts only work while this tab is focused. Use the Campfire desktop app for global push-to-talk.'),
    rowFor('ptt', 'Push to Talk', 'Hold to transmit. Add several keys if you like (e.g. a key and a mouse side button): any of them works.'),
    rowFor('mute', 'Toggle Mute', 'Mute or unmute your microphone.'),
    rowFor('deafen', 'Toggle Deafen', 'Stop hearing everyone (and mute yourself).'),
    settings.inputMode !== 'ptt' && listFor('ptt').length
      ? h('div', { class: 'notice warn', style: { marginTop: '20px' } }, 'You have a Push to Talk key, but your Input Mode is Voice Activity. ',
        h('a', { href: '#', onclick: (e) => { e.preventDefault(); setSetting('inputMode', 'ptt'); keybindsPage(clear(el)); } }, 'Switch to Push to Talk'))
      : null);
  pageCleanup = () => cancelRecording();
}

// ---------------- sounds ----------------
function soundsPage(el) {
  const redraw = () => soundsPage(clear(el));
  const setMap = (event, value) => {
    const m = { ...settings.soundMap };
    if (value === 'pack') delete m[event]; else m[event] = value;
    setSetting('soundMap', m);
  };
  const vol = h('input', { type: 'range', min: 0, max: 1.5, step: 0.05, value: String(settings.soundVolume ?? 1), class: 'snd-vol' });
  vol.addEventListener('change', () => { setSetting('soundVolume', Number(vol.value)); playEvent('message', { force: true }); });

  const packCards = h('div', { class: 'snd-packs' }, Object.entries(PACKS).map(([id, p]) => h('div', {
    class: `snd-pack ${settings.soundPack === id ? 'active' : ''}`,
    onclick: () => { setSetting('soundPack', id); previewPack(id); redraw(); },
  },
  h('div', { class: 'snd-pack-head' }, h('span', { class: 'snd-pack-name' }, p.name),
    p.silent ? null : h('button', { class: 'snd-play', title: 'Preview', onclick: (e) => { e.stopPropagation(); previewPack(id); } }, icon('play', 16))),
  h('div', { class: 'snd-pack-desc' }, p.desc))));

  const fileInput = h('input', { type: 'file', accept: 'audio/*', hidden: true });
  let uploadFor = null;
  fileInput.addEventListener('change', async () => {
    const f = fileInput.files[0];
    fileInput.value = '';
    if (!f || !uploadFor) return;
    if (f.size > 1024 * 1024) { toast('Keep sound clips under 1 MB (a second or two).', 'error'); return; }
    try {
      const att = await uploadFile(f).promise;
      setSetting('soundCustom', { ...settings.soundCustom, [uploadFor]: att.id });
      setMap(uploadFor, 'custom');
      playEvent(uploadFor, { force: true });
      redraw();
    } catch (e) { toast(e.message, 'error'); }
  });

  const rows = EVENTS.map(([event, label]) => {
    const current = settings.soundMap?.[event] ?? 'pack';
    const sel = h('select', { class: 'input snd-select' },
      h('option', { value: 'pack', selected: current === 'pack' }, `Pack (${PACKS[settings.soundPack]?.name ?? 'Campfire'})`),
      Object.entries(PACKS).filter(([, p]) => !p.silent).map(([id, p]) => h('option', { value: id, selected: current === id }, p.name)),
      h('option', { value: 'custom', selected: current === 'custom' }, settings.soundCustom?.[event] ? 'Your clip' : 'Your clip… (upload)'),
      h('option', { value: 'off', selected: current === 'off' }, 'Off'));
    sel.addEventListener('change', () => {
      if (sel.value === 'custom' && !settings.soundCustom?.[event]) { uploadFor = event; fileInput.click(); sel.value = current; return; }
      setMap(event, sel.value);
      playEvent(event, { force: true });
      redraw();
    });
    return h('div', { class: 'snd-row' },
      h('div', { class: 'snd-label' }, label),
      sel,
      h('button', { class: 'snd-play', title: 'Play', onclick: () => playEvent(event, { force: true, source: sourceFor(event) }) }, icon('play', 16)),
      current === 'custom' ? h('button', { class: 'btn btn-sm', title: 'Use a different clip', onclick: () => { uploadFor = event; fileInput.click(); } }, 'Replace') : h('span'));
  });

  add(el,
    h('h2', null, 'Sounds'),
    row('Play sounds', 'All of Campfire\'s sound effects.', toggle(settings.sounds, (v) => setSetting('sounds', v))),
    row('Volume', 'How loud the sound effects are (not voices or music).', vol),
    h('h3', { class: 'snd-h' }, 'Sound pack'),
    h('div', { class: 'hint', style: { marginTop: 0 } }, 'Click a pack to use it (and hear a sample).'),
    packCards,
    h('h3', { class: 'snd-h' }, 'Each sound'),
    h('div', { class: 'hint', style: { marginTop: 0 } }, 'Mix and match: give any sound a different pack, turn it off, or upload your own short clip.'),
    h('div', { class: 'snd-rows' }, rows),
    h('div', { style: { marginTop: '16px' } }, h('button', { class: 'btn', onclick: () => { setSetting('soundMap', {}); setSetting('soundCustom', {}); setSetting('soundPack', 'campfire'); setSetting('soundVolume', 1); redraw(); } }, 'Reset to defaults')),
    fileInput);
}

// ---------------- notifications ----------------
function notificationsPage(el) {
  const sel = h('select', { class: 'input', style: { width: '220px' } },
    [['all', 'All messages'], ['mentions', 'Only @mentions and replies'], ['none', 'Nothing']].map(([v, l]) => h('option', { value: v, selected: settings.notifications === v }, l)));
  sel.addEventListener('change', () => {
    setSetting('notifications', sel.value);
    if (sel.value !== 'none' && 'Notification' in window && Notification.permission === 'default') Notification.requestPermission();
  });
  add(el, 
    h('h2', null, 'Notifications'),
    row('Desktop notifications', 'When to notify you about messages in channels you aren\'t looking at.', sel),
    row('Sounds', 'Join/leave, mute and message sounds. Pick how they sound under Sounds.', toggle(settings.sounds, (v) => setSetting('sounds', v))),
    row('Link previews', 'Show a card with the title and picture for links in messages. The server fetches them for you, so sites never see your address.', toggle(settings.linkPreviews, (v) => setSetting('linkPreviews', v))),
    'Notification' in window && Notification.permission === 'denied'
      ? h('div', { class: 'notice warn', style: { marginTop: '16px' } }, 'Notifications are blocked by your browser for this site.')
      : null);
}

// ---------------- desktop app ----------------
function appPage(el) {
  add(el, 
    h('h2', null, 'Desktop App'),
    row('Server', location.origin, h('button', { class: 'btn', onclick: () => window.desktop.changeServer() }, 'Change Server')),
    row('Start with Windows', 'Launch Campfire minimized when you log in.',
      toggle(false, (v) => window.desktop.setAutoStart?.(v))),
    h('div', { class: 'hint', style: { marginTop: '16px' } }, `Desktop app ${window.desktop.version ?? ''} on ${window.desktop.platform}`));
  window.desktop.getAutoStart?.().then((v) => { const i = el.querySelectorAll('.toggle input')[0]; if (i) i.checked = v; });
}
