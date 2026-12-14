import { h, toast } from '../util.js';
import { W, H, buildTable, createGame, createRenderer, fmt } from './pinballEngine.js';
import starlane from './pinball/starlane.js';
import vaporwave from './pinball/vaporwave.js';
import calaveras from './pinball/calaveras.js';
import tristram from './pinball/tristram.js';
import horror from './pinball/horror.js';
import windmeadow from './pinball/windmeadow.js';

/**
 * PINBALL: six tables, each with its own layout, rules and look, played in your own browser.
 * The engine (pinballEngine.js) does the physics, the shared rules (modes, locks, multiball,
 * jackpots, wizard mode, combos) and the drawing; each table is a file in activities/pinball/.
 *
 * Shared through the activity: a high-score board per table (server/src/modules/pinball.js),
 * who is playing what right now (ephemeral 'pb'), and a live view of anyone's game: watching
 * sends 'watch' every couple of seconds and the player then streams small 'pf' frames.
 *
 * Keys: Z / Left Shift / ← left flippers, / / Right Shift / → right flippers, Space / ↓ plunger
 * (also starts a game), X / . / ↑ nudge (too much and the table tilts), P pause.
 */

const DEFS = [starlane, vaporwave, calaveras, tristram, horror, windmeadow];
const byId = Object.fromEntries(DEFS.map((d) => [d.id, d]));
const built = new Map();
const tableOf = (id) => { if (!built.has(id)) built.set(id, buildTable(byId[id] ?? starlane)); return built.get(id); };

// ---------------------------------------------------------------- sound

function makeSound() {
  let ac = null, master = null, on = localStorage.getItem('pinball-sound') !== 'off';
  let voice = { wave: 'square', pitch: 1 };
  const ensure = () => {
    if (!on) return null;
    if (!ac) { try { ac = new AudioContext(); master = ac.createGain(); master.gain.value = 0.22; master.connect(ac.destination); } catch { return null; } }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  };
  function tone(f0, f1, dur, type, vol = 0.5, delay = 0) {
    const a = ensure(); if (!a) return;
    const p = voice.pitch ?? 1;
    const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
    o.type = type ?? voice.wave; o.frequency.setValueAtTime(f0 * p, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1 * p), t + dur);
    if (voice.detune) o.detune.setValueAtTime(-25, t);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(dur, vol = 0.4, hp = 1500) {
    const a = ensure(); if (!a) return;
    const buf = a.createBuffer(1, Math.ceil(a.sampleRate * dur), a.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    f.type = hp > 0 ? 'highpass' : 'lowpass'; f.frequency.value = Math.abs(hp); g.gain.value = vol;
    s.buffer = buf; s.connect(f); f.connect(g); g.connect(master); s.start();
  }
  const arp = (notes, step = 0.08, dur = 0.14, vol = 0.25) => notes.forEach((f, i) => tone(f, f * 1.01, dur, undefined, vol, i * step));
  const fx = {
    flipper: () => noise(0.05, 0.35, 2500),
    bumper: () => { tone(880, 220, 0.12, undefined, 0.3); tone(1320, 660, 0.08, 'triangle', 0.2); },
    sling: () => tone(520, 180, 0.09, 'sawtooth', 0.25),
    lane: () => tone(1200, 1800, 0.1, 'triangle', 0.3),
    drop: () => { tone(300, 120, 0.12, undefined, 0.3); noise(0.06, 0.2, 800); },
    standup: () => tone(1500, 1500, 0.08, 'sine', 0.35),
    spin: () => tone(2200, 1800, 0.03, 'square', 0.12),
    rampin: () => tone(300, 900, 0.35, 'triangle', 0.2),
    orbitin: () => tone(500, 700, 0.25, 'sine', 0.2),
    ramp: () => arp([523, 784, 1047], 0.06, 0.1, 0.2),
    orbit: () => arp([659, 880], 0.06, 0.1, 0.2),
    scoop: () => { tone(200, 1200, 0.4, 'sawtooth', 0.2); tone(100, 600, 0.4, 'sine', 0.25); },
    mover: () => { tone(220, 110, 0.15, 'square', 0.3); noise(0.08, 0.25, 500); },
    magnet: () => tone(60, 200, 0.8, 'sawtooth', 0.3),
    kick: () => noise(0.2, 0.45, 200),
    lock: () => arp([392, 523, 659], 0.1, 0.2, 0.25),
    mode: () => arp([262, 330, 392, 523, 392, 523], 0.09, 0.16, 0.25),
    start: () => arp([523, 659, 784, 1047], 0.08, 0.14, 0.25),
    award: () => arp([523, 659, 784, 1047], 0.08, 0.14, 0.22),
    big: () => arp([392, 523, 659, 784, 1047, 1319], 0.09, 0.18, 0.25),
    drain: () => tone(400, 60, 0.7, 'sawtooth', 0.3),
    tilt: () => tone(90, 70, 0.8, 'square', 0.4),
    nudge: () => noise(0.08, 0.25, 200),
    plunge: () => noise(0.18, 0.4, 300),
    thunder: () => noise(1.6, 0.5, -300),
  };
  return {
    play: (n) => { try { fx[n]?.(); } catch { /* audio is best effort */ } },
    setVoice: (v) => { voice = v ?? voice; },
    get on() { return on; },
    toggle() { on = !on; localStorage.setItem('pinball-sound', on ? 'on' : 'off'); if (on) ensure(); return on; },
  };
}

// ---------------------------------------------------------------- the activity

export function mount(container, ctx) {
  const sound = makeSound();
  let tableId = byId[localStorage.getItem('pinball-table')] ? localStorage.getItem('pinball-table') : 'starlane';
  let T = tableOf(tableId);
  let game = null;
  let renderer = null;
  let scores = ctx.snapshot?.scores ?? [];
  const players = new Map();  // uid -> { s, b, r, tb, m, at }
  const watchers = new Map(); // uid -> last 'watch' time
  let watching = null, remote = null, remoteT = null, remoteR = null;
  let paused = false;
  let lastPb = 0, lastFrame = 0, lastWatchPing = 0;

  // ---------------- DOM
  const canvas = h('canvas', { class: 'pb-canvas' });
  const stage = h('div', { class: 'pb-stage' }, canvas);
  const dmd = h('canvas', { class: 'pb-dmd', width: 384, height: 96 });
  const startBtn = h('button', { class: 'btn btn-primary', onclick: () => startGame() }, 'Start game');
  const soundBtn = h('button', { class: 'btn', onclick: () => { sound.toggle(); soundBtn.textContent = sound.on ? 'Sound on' : 'Sound off'; } }, sound.on ? 'Sound on' : 'Sound off');
  const launchBtn = h('button', { class: 'btn pb-launch', title: 'Hold to pull the plunger back, let go to fire' }, 'Launch');
  const picker = h('div', { class: 'pb-picker' });
  const tableName = h('div', { class: 'pb-tname' });
  const tableBlurb = h('div', { class: 'pb-blurb' });
  const mission = h('div', { class: 'pb-mission' });
  const live = h('div', { class: 'pb-list' });
  const boardTitle = h('div', { class: 'pb-h' });
  const board = h('div', { class: 'pb-list' });
  const watchBar = h('div', { class: 'pb-watchbar', hidden: true });
  const side = h('div', { class: 'pb-side' },
    dmd,
    h('div', { class: 'pb-row' }, startBtn, soundBtn),
    h('div', { class: 'pb-h' }, 'Tables'), picker, tableName, tableBlurb,
    mission,
    h('div', { class: 'pb-h' }, 'Playing now'), live,
    boardTitle, board,
    h('details', { class: 'pb-keys' }, h('summary', null, 'Controls'),
      h('div', null, h('b', null, 'Z'), ' / ', h('b', null, 'Left Shift'), ' / ', h('b', null, '←'), ' left flippers'),
      h('div', null, h('b', null, '/'), ' / ', h('b', null, 'Right Shift'), ' / ', h('b', null, '→'), ' right flippers'),
      h('div', null, h('b', null, 'Space'), ' (hold, let go) plunger and start'),
      h('div', null, h('b', null, 'X'), ' / ', h('b', null, '.'), ' / ', h('b', null, '↑'), ' nudge, careful of the tilt'),
      h('div', null, h('b', null, 'P'), ' pause. Tap the left or right half of the table to flip.')));
  const root = h('div', { class: 'pb-root', tabindex: '0' }, h('style', null, CSS), h('div', { class: 'pb-main' }, watchBar, stage, launchBtn), side);
  container.appendChild(root);
  const g2 = canvas.getContext('2d');
  const dctx = dmd.getContext('2d');

  function useTable(id) {
    tableId = id;
    T = tableOf(id);
    localStorage.setItem('pinball-table', id);
    renderer = createRenderer(T);
    sound.setVoice(T.def.voice);
    game = createGame(T, { sound: (n) => sound.play(n), over: onGameOver });
    tableName.textContent = T.def.name;
    tableBlurb.textContent = T.def.blurb;
    root.style.setProperty('--pb-accent', T.def.dmd);
    mission.dataset.k = '';
    dmdKey = '';
    resize();
    renderPicker();
    renderBoard();
  }
  function renderPicker() {
    picker.innerHTML = '';
    for (const d of DEFS) {
      const th = h('canvas', { width: 72, height: 133 });
      createRenderer(tableOf(d.id)).thumb(th);
      picker.append(h('button', {
        class: `pb-card ${d.id === tableId ? 'on' : ''}`, title: d.blurb,
        onclick: () => {
          if (d.id === tableId) return;
          if (game && (game.G.mode === 'play' || game.G.mode === 'bonus')) { toast('Finish this game first (or let it drain)'); return; }
          if (watching) stopWatching();
          useTable(d.id);
        },
      }, th, h('span', null, d.name)));
    }
  }

  // ---------------- sizing
  let scale = 1, dpr = 1;
  function resize() {
    const r = stage.getBoundingClientRect();
    if (!r.width || !r.height) return;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    scale = Math.min(r.width / W, r.height / H);
    const cw = Math.floor(W * scale), ch = Math.floor(H * scale);
    canvas.style.width = cw + 'px'; canvas.style.height = ch + 'px';
    canvas.width = Math.floor(cw * dpr); canvas.height = Math.floor(ch * dpr);
    renderer?.layers(canvas.width, canvas.height, scale, dpr);
    if (remoteR) remoteR.layers(canvas.width, canvas.height, scale, dpr);
  }
  const ro = new ResizeObserver(resize);
  ro.observe(stage);

  // ---------------- game
  function startGame() {
    if (watching) stopWatching();
    game.start();
    paused = false;
    startBtn.textContent = 'Restart';
    root.focus();
  }
  function onGameOver(score, info) {
    startBtn.textContent = 'Start game';
    ctx.ephemeral({ t: 'pb', on: false, s: score });
    if (score > 0) ctx.send({ t: 'score', table: tableId, score: Math.min(2e9, Math.round(score)), rank: info.rank, modes: info.modes }).catch((e) => toast(e.message, 'error'));
  }

  // ---------------- input
  const typing = (e) => { const t = e.target; return t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable); };
  const LEFT = new Set(['KeyZ', 'ShiftLeft', 'ArrowLeft']);
  const RIGHT = new Set(['Slash', 'ShiftRight', 'ArrowRight']);
  const PLUNGE = new Set(['Space', 'ArrowDown', 'Enter']);
  function plunger(down) {
    if (down && (game.G.mode === 'attract' || game.G.mode === 'over')) { if (!watching) startGame(); return; }
    game.plunger(down);
  }
  function keydown(e) {
    if (!root.isConnected || typing(e) || e.ctrlKey || e.metaKey || e.altKey) return;
    if (!root.contains(document.activeElement) && document.activeElement !== document.body) return;
    const c = e.code;
    let used = true;
    if (paused && c !== 'KeyP') paused = false;
    if (LEFT.has(c)) game.flipper('L', true);
    else if (RIGHT.has(c)) game.flipper('R', true);
    else if (PLUNGE.has(c)) { if (!e.repeat) plunger(true); }
    else if (c === 'KeyX') { if (!e.repeat) game.nudge(1); }
    else if (c === 'Period') { if (!e.repeat) game.nudge(-1); }
    else if (c === 'ArrowUp') { if (!e.repeat) game.nudge(0); }
    else if (c === 'KeyP') { if (!e.repeat && game.G.mode !== 'attract') paused = !paused; }
    else used = false;
    if (used) e.preventDefault();
  }
  function keyup(e) {
    const c = e.code;
    if (LEFT.has(c)) game.flipper('L', false);
    else if (RIGHT.has(c)) game.flipper('R', false);
    else if (PLUNGE.has(c)) plunger(false);
  }
  const pointers = new Map();
  canvas.addEventListener('pointerdown', (e) => {
    root.focus();
    paused = false;
    if (game.G.mode === 'attract' || game.G.mode === 'over' || watching) return;
    const r = canvas.getBoundingClientRect();
    const k = e.clientX - r.left < r.width / 2 ? 'L' : 'R';
    pointers.set(e.pointerId, k);
    canvas.setPointerCapture(e.pointerId);
    game.flipper(k, true);
  });
  const pointerUp = (e) => { const k = pointers.get(e.pointerId); if (k == null) return; pointers.delete(e.pointerId); if (![...pointers.values()].includes(k)) game.flipper(k, false); };
  canvas.addEventListener('pointerup', pointerUp);
  canvas.addEventListener('pointercancel', pointerUp);
  launchBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); root.focus(); paused = false; plunger(true); });
  launchBtn.addEventListener('pointerup', () => plunger(false));
  launchBtn.addEventListener('pointerleave', () => { if (game.G.pulling) plunger(false); });
  const blur = () => { game.flipper('L', false); game.flipper('R', false); if (game.G.pulling) plunger(false); if (game.G.mode === 'play' || game.G.mode === 'bonus') paused = true; };
  window.addEventListener('keydown', keydown);
  window.addEventListener('keyup', keyup);
  window.addEventListener('blur', blur);

  // ---------------- sharing
  const tableTitle = (id) => byId[id]?.name ?? 'Starlane';
  ctx.onOp((op) => {
    if (op.t === 'scores') {
      scores = op.scores;
      renderBoard();
      const top = scores.filter((s) => (s.table ?? 'starlane') === op.last?.table)[0];
      if (op.last && op.last.uid !== ctx.me.id && top && op.last.score === top.score) toast(`${ctx.user(op.last.uid)?.displayName ?? 'Someone'} set a new ${tableTitle(op.last.table)} high score: ${fmt(op.last.score)}`);
    }
  });
  ctx.onEphemeral((d, from) => {
    if (d.t === 'pb') {
      if (d.on) players.set(from, { s: d.s, b: d.b, r: d.r, tb: d.tb, m: d.m, at: Date.now() });
      else { players.delete(from); if (watching === from) remote = { ...(remote ?? {}), over: true }; }
      renderLive();
    } else if (d.t === 'watch') {
      if (d.who === ctx.me.id) watchers.set(from, Date.now()); else watchers.delete(from);
    } else if (d.t === 'pf' && from === watching) {
      if (!remoteT || remoteT.id !== d.tb) {
        remoteT = tableOf(byId[d.tb] ? d.tb : 'starlane');
        remoteR = createRenderer(remoteT);
        remoteR.layers(canvas.width, canvas.height, scale, dpr);
      }
      remote = d;
    } else if (d.t === 'bye') {
      players.delete(from); watchers.delete(from);
      if (watching === from) stopWatching();
      renderLive();
    }
  });
  function watch(uid) {
    if (game.G.mode === 'play' || game.G.mode === 'bonus') { toast('Finish your game first'); return; }
    watching = uid; remote = null; remoteT = null; remoteR = null;
    ctx.ephemeral({ t: 'watch', who: uid });
    lastWatchPing = Date.now();
    watchBar.hidden = false; launchBtn.hidden = true;
    watchBar.innerHTML = '';
    watchBar.append(h('span', null, `Watching ${ctx.user(uid)?.displayName ?? 'a friend'}`), h('button', { class: 'btn', onclick: stopWatching }, 'Stop watching'));
    mission.dataset.k = '';
    renderLive();
  }
  function stopWatching() {
    if (watching) ctx.ephemeral({ t: 'watch', who: 0 });
    watching = null; remote = null; remoteT = null; remoteR = null;
    watchBar.hidden = true; launchBtn.hidden = false;
    mission.dataset.k = '';
    dmdKey = '';
    renderLive();
  }
  function renderLive() {
    live.innerHTML = '';
    const now = Date.now();
    for (const [uid, p] of players) if (now - p.at > 8000) players.delete(uid);
    if (!players.size) { live.append(h('div', { class: 'pb-empty' }, 'Nobody else is playing.')); return; }
    for (const [uid, p] of players) {
      live.append(h('div', { class: 'pb-item' },
        h('span', { class: 'pb-name' }, ctx.user(uid)?.displayName ?? 'Someone'),
        h('span', { class: 'pb-sub' }, `${tableTitle(p.tb)} · ${fmt(p.s)} · ball ${p.b}${p.m ? ` · ${p.m}` : ''}`),
        watching === uid ? h('button', { class: 'btn pb-mini', onclick: stopWatching }, 'Stop') : h('button', { class: 'btn pb-mini', onclick: () => watch(uid) }, 'Watch')));
    }
  }
  function renderBoard() {
    boardTitle.textContent = `High scores: ${T.def.name}`;
    board.innerHTML = '';
    const mine = scores.filter((s) => (s.table ?? 'starlane') === tableId);
    if (!mine.length) { board.append(h('div', { class: 'pb-empty' }, 'No scores on this table yet. Be the first.')); return; }
    mine.slice(0, 10).forEach((s, i) => {
      board.append(h('div', { class: `pb-item ${s.uid === ctx.me.id ? 'me' : ''}` },
        h('span', { class: 'pb-pos' }, `${i + 1}`),
        h('span', { class: 'pb-name' }, ctx.user(s.uid)?.displayName ?? 'Someone'),
        h('span', { class: 'pb-sub' }, T.def.rules.ranks[s.rank] ?? ''),
        h('span', { class: 'pb-score' }, fmt(s.score))));
    });
  }
  function renderMission() {
    if (watching) {
      const p = players.get(watching);
      const wk = `w|${watching}|${p?.tb}|${p?.r}|${p?.m}|${!!remote?.over}`;
      if (mission.dataset.k === wk) return;
      mission.dataset.k = wk;
      mission.innerHTML = '';
      mission.append(h('div', { class: 'pb-rank' }, `${ctx.user(watching)?.displayName ?? ''} on ${tableTitle(p?.tb ?? remote?.tb)}`),
        h('div', { class: 'pb-goal' }, p ? `${byId[p.tb]?.rules.ranks[p.r] ?? ''}${p.m ? `, playing ${p.m}` : ''}` : remote?.over ? 'Game over' : 'Waiting for their table…'));
      return;
    }
    const st = game.status();
    if (mission.dataset.k === st.key) return;
    mission.dataset.k = st.key;
    mission.innerHTML = '';
    mission.append(...[
      h('div', { class: 'pb-rank' }, `Rank: ${st.rank}`, game.G.multiball ? h('span', { class: 'pb-mb' }, 'MULTIBALL') : null),
      h('div', { class: 'pb-goal' }, st.goal),
      st.progress != null ? h('div', { class: 'pb-bar' }, h('div', { style: `width:${100 * st.progress}%` })) : null,
      h('div', { class: 'pb-goal pb-dim' }, st.lock),
      st.extra ? h('div', { class: 'pb-goal pb-dim' }, st.extra) : null,
      h('div', { class: 'pb-modes' }, st.modes.map((m) => h('span', { class: `pb-chip ${m.done ? 'done' : ''} ${m.on ? 'on' : ''}` }, m.name)))].filter(Boolean));
  }

  // ---------------- dot-matrix display
  const dmdSrc = document.createElement('canvas');
  dmdSrc.width = 128; dmdSrc.height = 32;
  const dsc = dmdSrc.getContext('2d', { willReadFrequently: true });
  let dmdKey = '';
  function drawDmd(lines, color) {
    const key = lines.join('|') + color;
    if (key === dmdKey) return;
    dmdKey = key;
    dsc.fillStyle = '#000'; dsc.fillRect(0, 0, 128, 32);
    dsc.fillStyle = '#fff'; dsc.textAlign = 'center'; dsc.textBaseline = 'middle';
    const fit = (text, size, y) => {
      let s = size;
      do { dsc.font = `bold ${s}px "Arial Narrow", Arial, sans-serif`; s--; } while (dsc.measureText(text).width > 124 && s > 6);
      dsc.fillText(text, 64, y);
    };
    fit(String(lines[0] ?? ''), 11, 8);
    fit(String(lines[1] ?? ''), 15, 23);
    const px = dsc.getImageData(0, 0, 128, 32).data;
    dctx.fillStyle = '#0c0604'; dctx.fillRect(0, 0, dmd.width, dmd.height);
    const c = dmd.width / 128;
    const lit = color, mid = color + '88', off = 'rgba(255,255,255,0.05)';
    for (let y = 0; y < 32; y++) for (let x = 0; x < 128; x++) {
      const v = px[(y * 128 + x) * 4];
      dctx.fillStyle = v > 110 ? lit : v > 50 ? mid : off;
      dctx.beginPath(); dctx.arc(x * c + c / 2, y * c + c / 2, c * 0.42, 0, Math.PI * 2); dctx.fill();
    }
  }

  // ---------------- the loop
  let raf = 0, last = performance.now();
  const idleView = (Tb) => ({ tb: Tb.id, b: [], f: Tb.flippers.map((f) => f.rest * 1000), p: 0, mv: [], sp: [], dr: '', up: '', ln: '', ar: '', k: 0, fx: [], mg: '', ex: {}, d: ['', ''] });
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(1 / 30, (now - last) / 1000);
    last = now;
    if (watching) {
      if (Date.now() - lastWatchPing > 2000) { ctx.ephemeral({ t: 'watch', who: watching }); lastWatchPing = Date.now(); }
      if (remoteR && remote) remoteR.draw(g2, remote);
      else renderer.draw(g2, idleView(T));
      drawDmd(remote?.d ?? ['CONNECTING', ''], byId[remote?.tb]?.dmd ?? T.def.dmd);
      renderMission();
      return;
    }
    const playing = game.G.mode === 'play' || game.G.mode === 'bonus';
    if (!paused && playing) game.advance(dt);
    const v = game.view();
    if (paused) v.d = ['PAUSED', 'PRESS ANY FLIPPER'];
    else if (game.G.mode === 'attract' && !(game.G.msg && performance.now() < game.G.msg.until)) {
      const top = scores.find((s) => (s.table ?? 'starlane') === tableId);
      v.d = [T.def.name.toUpperCase(), top ? `HIGH ${fmt(top.score)}` : 'PRESS START'];
    }
    renderer.draw(g2, v);
    drawDmd(v.d, T.def.dmd);
    renderMission();
    const t = Date.now();
    if (playing && t - lastPb > 1000) {
      lastPb = t;
      ctx.ephemeral({ t: 'pb', on: true, tb: tableId, s: Math.round(game.G.score), b: game.G.ball, r: game.rankIdx(), m: game.G.run?.def.name ?? (game.G.wizard ? T.def.rules.wizard.name : null) });
      renderLive();
    }
    for (const [uid, at] of watchers) if (t - at > 5000) watchers.delete(uid);
    if (watchers.size && t - lastFrame > 33) { lastFrame = t; ctx.ephemeral({ t: 'pf', ...v }); }
  }
  useTable(tableId);
  renderLive();
  raf = requestAnimationFrame(frame);
  root.focus();
  // For tests: run the simulation without waiting for real time.
  root.pbTest = {
    get G() { return game.G; }, get game() { return game; }, get T() { return T; },
    useTable, startGame, step: (dt) => game.advance(dt), flipper: (k, d) => game.flipper(k, d), plunger: (d) => game.plunger(d),
    nudge: (d) => game.nudge(d), setPaused: (p) => { paused = p; }, watch, stopWatching,
  };

  return {
    destroy() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('keydown', keydown);
      window.removeEventListener('keyup', keyup);
      window.removeEventListener('blur', blur);
      if (game.G.mode === 'play' || game.G.mode === 'bonus') ctx.ephemeral({ t: 'pb', on: false, s: game.G.score });
      if (watching) ctx.ephemeral({ t: 'watch', who: 0 });
    },
  };
}

// Styles live here (style.css only loads when the app starts, and this may arrive with an update).
const CSS = `
.pb-root{--pb-accent:#ff9a2e;display:flex;flex:1;width:100%;height:100%;min-height:0;gap:16px;padding:14px;box-sizing:border-box;background:radial-gradient(ellipse at 35% 0%,color-mix(in srgb,var(--pb-accent) 10%,#121218) 0%,#08080c 75%);outline:none;color:#e4e6ee}
.pb-main{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;gap:8px}
.pb-stage{flex:1;min-height:0;width:100%;display:flex;align-items:center;justify-content:center}
.pb-canvas{border-radius:16px;box-shadow:0 0 0 2px #3a3a44,0 0 0 7px #16161b,0 0 0 8px #2c2c34,0 18px 50px rgba(0,0,0,.7),0 0 60px color-mix(in srgb,var(--pb-accent) 18%,transparent);touch-action:none;cursor:pointer}
.pb-launch{min-width:160px}.pb-launch[hidden]{display:none}
.pb-watchbar{display:flex;gap:10px;align-items:center;font-weight:600;color:#ffcf5a}
.pb-watchbar[hidden]{display:none}
.pb-side{width:310px;flex:none;display:flex;flex-direction:column;gap:10px;overflow:auto;padding-right:2px}
.pb-dmd{width:100%;aspect-ratio:4/1;border-radius:6px;border:6px solid #17171c;outline:1px solid #34343e;background:#0c0604;box-shadow:inset 0 0 12px #000,0 0 22px color-mix(in srgb,var(--pb-accent) 25%,transparent)}
.pb-row{display:flex;gap:8px}.pb-row .btn{flex:1}
.pb-picker{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.pb-card{display:flex;flex-direction:row;align-items:center;gap:6px;padding:4px;border-radius:8px;border:2px solid transparent;background:rgba(255,255,255,.04);color:#c9d2f5;font-size:11px;font-weight:600;line-height:1.1;cursor:pointer;text-align:center}
.pb-card canvas{width:30px;height:55px;border-radius:4px;flex:none}.pb-card span{text-align:left}
.pb-card.on{border-color:var(--pb-accent);background:rgba(255,255,255,.1);color:#fff}
.pb-card:hover{background:rgba(255,255,255,.1)}
.pb-tname{font-weight:700;font-size:15px;color:var(--pb-accent)}
.pb-blurb{font-size:12px;color:#aab3d8;line-height:1.4;margin-top:-4px}
.pb-mission{background:linear-gradient(180deg,rgba(255,255,255,.06),rgba(255,255,255,.03));border:1px solid rgba(255,255,255,.1);border-left:3px solid var(--pb-accent);border-radius:10px;padding:10px;font-size:13px;line-height:1.4;display:flex;flex-direction:column;gap:5px}
.pb-rank{font-weight:700;color:#fff;display:flex;justify-content:space-between;align-items:center}
.pb-dim{color:#9aa4cc;font-size:12px}
.pb-mb{font-size:11px;color:#1a0f00;background:#ffcf5a;border-radius:4px;padding:1px 6px}
.pb-bar{height:6px;border-radius:3px;background:rgba(255,255,255,.1);overflow:hidden}.pb-bar>div{height:100%;background:var(--pb-accent)}
.pb-modes{display:flex;flex-wrap:wrap;gap:4px;margin-top:2px}
.pb-chip{font-size:10px;padding:1px 6px;border-radius:9px;background:rgba(255,255,255,.06);color:#8f9bd0}
.pb-chip.done{background:color-mix(in srgb,var(--pb-accent) 35%,transparent);color:#fff}
.pb-chip.on{outline:1px solid var(--pb-accent);color:#fff}
.pb-h{font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#8f9bd0;margin-top:3px}
.pb-list{display:flex;flex-direction:column;gap:4px}
.pb-item{display:flex;align-items:center;gap:8px;font-size:13px;padding:5px 8px;border-radius:6px;background:rgba(255,255,255,.04)}
.pb-item.me{background:rgba(120,90,255,.18)}
.pb-pos{width:18px;color:#8f9bd0;text-align:right}
.pb-name{font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100px}
.pb-sub{flex:1;color:#8f9bd0;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pb-score{font-variant-numeric:tabular-nums;font-weight:700;color:#ffcf5a}
.pb-mini{padding:2px 8px;font-size:12px}
.pb-empty{font-size:12px;color:#8f9bd0}
.pb-keys{font-size:12px;color:#8f9bd0;line-height:1.6;margin-top:auto;padding-top:8px}
.pb-keys summary{cursor:pointer;font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#8f9bd0;margin-bottom:4px}
.pb-keys b{color:#dfe6ff}
`;
