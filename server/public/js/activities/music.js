import { h, add, toast } from '../util.js';
import { icon } from '../icons.js';
import { uploadFile, api } from '../api.js';
import { openModal } from '../ui.js';

/**
 * Music: listen together. Each person's app streams the file itself and stays locked to the
 * server's timeline; the effects rack and visualiser are shared, so a knob turned by anyone
 * turns for everyone. Volume is the one personal control.
 *
 * Audio chain (WebAudio):
 *   <audio> → pitch shifter → high-pass → low-pass → EQ low/mid/high ─┬─ dry ────────┐
 *                                                                     ├─ echo (fb) ──┼→ analyser → volume → speakers
 *                                                                     └─ reverb ─────┘
 * Speed is the element's playbackRate. With "tape" off the browser keeps the pitch while
 * changing speed; with it on, pitch follows speed like a record. Pitch shifts on top of that.
 */

const FX = {
  speed: { min: 0.25, max: 2, def: 1, label: 'SPEED', fmt: (v) => `${v.toFixed(2)}x` },
  pitch: { min: -12, max: 12, def: 0, label: 'PITCH', fmt: (v) => `${v > 0 ? '+' : ''}${v.toFixed(1)}st`, step: 0.1 },
  tape: { min: 0, max: 1, def: 0 },
  hp: { min: 20, max: 8000, def: 20, label: 'LO CUT', fmt: hz, log: true },
  lp: { min: 200, max: 20000, def: 20000, label: 'HI CUT', fmt: hz, log: true },
  q: { min: 0.3, max: 18, def: 0.7, label: 'RESO', fmt: (v) => v.toFixed(1), log: true },
  low: { min: -18, max: 18, def: 0, label: 'LOW', fmt: db },
  mid: { min: -18, max: 18, def: 0, label: 'MID', fmt: db },
  high: { min: -18, max: 18, def: 0, label: 'HIGH', fmt: db },
  echoTime: { min: 0.03, max: 1.5, def: 0.33, label: 'TIME', fmt: (v) => `${Math.round(v * 1000)}ms`, log: true },
  echoFb: { min: 0, max: 0.9, def: 0.35, label: 'FDBK', fmt: pct },
  echoMix: { min: 0, max: 1, def: 0, label: 'MIX', fmt: pct },
  revSize: { min: 0.3, max: 8, def: 2.5, label: 'SIZE', fmt: (v) => `${v.toFixed(1)}s`, log: true },
  revMix: { min: 0, max: 1, def: 0, label: 'MIX', fmt: pct },
};
function hz(v) { return v >= 1000 ? `${(v / 1000).toFixed(v >= 10000 ? 0 : 1)}k` : `${Math.round(v)}`; }
function db(v) { return `${v > 0 ? '+' : ''}${v.toFixed(1)}dB`; }
function pct(v) { return `${Math.round(v * 100)}%`; }
const VIZ = [['bars', 'BARS'], ['scope', 'SCOPE'], ['radial', 'RADIAL'], ['alchemy', 'ALCHEMY']];
const THEMES = { green: '#39ff7a', amber: '#ffb63d', cyan: '#3de8ff', magenta: '#ff5cf0' };
const TOUCH_NAMES = { speed: 'SPEED', pitch: 'PITCH', tape: 'TAPE', hp: 'FILTER.LO_CUT', lp: 'FILTER.HI_CUT', q: 'FILTER.RESO', low: 'EQ.LOW', mid: 'EQ.MID', high: 'EQ.HIGH', echoTime: 'ECHO.TIME', echoFb: 'ECHO.FDBK', echoMix: 'ECHO.MIX', revSize: 'VERB.SIZE', revMix: 'VERB.MIX', viz: 'VISUALISER', reset: 'RESET.ALL' };
const AUDIO_RE = /\.(mp3|m4a|aac|flac|wav|ogg|oga|opus|webm)$/i;
const clock = (s) => { if (!Number.isFinite(s) || s < 0) s = 0; const m = Math.floor(s / 60); return `${String(m).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`; };
const sharedSrc = (p) => `/shared/dl/${p.split('/').map(encodeURIComponent).join('/')}`;

/**
 * The player itself: audio, effects and sync. It lives in the audio hub (audioHub.js), so the
 * music keeps going while you look at other things; the console below is just a view onto it.
 */
export function createEngine(ctx) {
  const listeners = new Set();
  const emit = (what) => { for (const fn of listeners) fn(what); };
  // ---------- shared state ----------
  let S = ctx.snapshot;
  let offset = Infinity; // client clock minus server clock (smallest seen = least network delay)
  const sample = (now) => { offset = Math.min(offset, Date.now() - now); };
  sample(S.now);
  const serverNow = () => Date.now() - offset;
  const currentItem = () => S.queue.find((q) => q.qid === S.current) ?? null;
  const targetPos = () => (S.playing ? S.pos + ((serverNow() - S.anchorAt) / 1000) * S.fx.speed : S.pos);
  const fx = { ...S.fx }; // what we're hearing: includes our own not-yet-confirmed knob turns
  const locks = new Map(); // fx key -> time until which incoming values are ignored (we're dragging it)
  const volKey = `campfire.music.vol.${ctx.module.id}`;
  let volume = Number(localStorage.getItem(volKey) ?? localStorage.getItem('campfire.music.vol') ?? 0.8);
  let muted = false;

  // ---------- audio ----------
  const ac = new AudioContext();
  const media = new Audio();
  media.preload = 'auto';
  const srcNode = ac.createMediaElementSource(media);
  const hp = new BiquadFilterNode(ac, { type: 'highpass' });
  const lp = new BiquadFilterNode(ac, { type: 'lowpass' });
  const low = new BiquadFilterNode(ac, { type: 'lowshelf', frequency: 220 });
  const mid = new BiquadFilterNode(ac, { type: 'peaking', frequency: 1200, Q: 0.8 });
  const high = new BiquadFilterNode(ac, { type: 'highshelf', frequency: 4500 });
  const dry = new GainNode(ac);
  const echo = new DelayNode(ac, { maxDelayTime: 2 });
  const echoTone = new BiquadFilterNode(ac, { type: 'lowpass', frequency: 3800 });
  const echoFb = new GainNode(ac);
  const echoWet = new GainNode(ac);
  const verb = new ConvolverNode(ac);
  const verbWet = new GainNode(ac);
  const analyser = new AnalyserNode(ac, { fftSize: 2048, smoothingTimeConstant: 0.78 });
  const vol = new GainNode(ac, { gain: volume });
  const meter = new AnalyserNode(ac, { fftSize: 512 });
  vol.connect(meter);
  let shifter = null;
  const head = new GainNode(ac); // pitch shifter slots in between srcNode and head once loaded
  srcNode.connect(head);
  head.connect(hp).connect(lp).connect(low).connect(mid).connect(high);
  high.connect(dry).connect(analyser);
  high.connect(echo);
  echo.connect(echoTone).connect(echoFb).connect(echo);
  echo.connect(echoWet).connect(analyser);
  high.connect(verb);
  verb.connect(verbWet).connect(analyser);
  analyser.connect(vol).connect(ac.destination);
  ac.audioWorklet.addModule('/js/activities/pitch-worklet.js').then(() => {
    if (ac.state === 'closed') return;
    shifter = new AudioWorkletNode(ac, 'pitch-shifter', { outputChannelCount: [2] });
    srcNode.disconnect();
    srcNode.connect(shifter).connect(head);
    applyFx();
  }).catch(() => { /* no pitch shifting, everything else still works */ });

  let verbSize = 0;
  let verbTimer = null;
  function buildReverb(size) {
    verbSize = size;
    const len = Math.floor(ac.sampleRate * size);
    const buf = ac.createBuffer(2, len, ac.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6);
    }
    verb.buffer = buf;
  }
  buildReverb(fx.revSize);

  function applyFx() {
    const t = ac.currentTime;
    const ramp = (param, v, k = 0.03) => param.setTargetAtTime(v, t, k);
    shifter?.parameters.get('ratio').setValueAtTime(Math.pow(2, fx.pitch / 12), t);
    ramp(hp.frequency, fx.hp);
    ramp(lp.frequency, fx.lp);
    ramp(hp.Q, fx.q);
    ramp(lp.Q, fx.q);
    ramp(low.gain, fx.low);
    ramp(mid.gain, fx.mid);
    ramp(high.gain, fx.high);
    ramp(echo.delayTime, fx.echoTime, 0.08);
    ramp(echoFb.gain, fx.echoFb);
    ramp(echoWet.gain, fx.echoMix * 0.9);
    ramp(verbWet.gain, fx.revMix * 1.4);
    ramp(dry.gain, 1 - fx.revMix * 0.45 - fx.echoMix * 0.15);
    media.preservesPitch = !fx.tape;
    if (Math.abs(fx.revSize - verbSize) > 0.05) { clearTimeout(verbTimer); verbTimer = setTimeout(() => buildReverb(fx.revSize), 250); }
  }
  applyFx();

  // ---------- sync to the shared timeline ----------
  let loadedQid = null;
  let nudge = 1;
  let endedSent = null;
  let blocked = false; // the browser wants a click before it will play sound

  function sync() {
    const item = currentItem();
    if (!item) {
      if (loadedQid !== null) { media.removeAttribute('src'); media.load(); loadedQid = null; }
      return;
    }
    if (loadedQid !== item.qid) {
      loadedQid = item.qid;
      endedSent = null;
      media.src = item.src;
      media.currentTime = Math.max(0, targetPos());
    }
    const target = targetPos();
    if (item.duration && target >= item.duration + 0.5 && S.playing) reportEnded(item);
    if (S.playing) {
      if (media.readyState >= 1) {
        const diff = media.currentTime - target;
        if (Math.abs(diff) > 0.4) { media.currentTime = Math.max(0, target + 0.05); nudge = 1; } else if (Math.abs(diff) > 0.03) nudge = 1 - Math.max(-0.05, Math.min(0.05, diff * 0.6)); else nudge = 1;
      }
      media.playbackRate = Math.max(0.0625, fx.speed * nudge);
      if (media.paused && !media.ended) {
        if (ac.state === 'suspended') ac.resume().catch(() => {});
        media.play().then(() => setBlocked(false)).catch((e) => { if (e.name === 'NotAllowedError') setBlocked(true); });
      }
    } else {
      if (!media.paused) media.pause();
      if (media.readyState >= 1 && Math.abs(media.currentTime - target) > 0.15) media.currentTime = Math.max(0, target);
    }
  }
  const syncTimer = setInterval(sync, 200);

  function reportEnded(item) {
    if (endedSent === item.qid) return;
    endedSent = item.qid;
    ctx.send({ t: 'ended', qid: item.qid }).catch(() => {});
  }
  media.addEventListener('ended', () => { const item = currentItem(); if (item && item.qid === loadedQid) reportEnded(item); });
  media.addEventListener('loadedmetadata', () => {
    const item = currentItem();
    if (item && item.qid === loadedQid && !item.duration && Number.isFinite(media.duration)) ctx.send({ t: 'meta', qid: item.qid, duration: media.duration }).catch(() => {});
    sync();
  });
  media.addEventListener('error', () => {
    const item = currentItem();
    if (!item || item.qid !== loadedQid) return;
    toast(`Couldn't play "${item.title}", skipping it`, 'error');
    setTimeout(() => { if (currentItem()?.qid === item.qid) reportEnded(item); }, 1500);
  });

  function setBlocked(b) { if (blocked !== b) { blocked = b; emit('blocked'); } }

  // ---------- knobs (shared) ----------
  let sendTimer = null;
  const pendingPatch = {};
  function setFx(key, value) {
    fx[key] = value;
    locks.set(key, performance.now() + 600);
    applyFx();
    emit('fx');
    pendingPatch[key] = value;
    if (!sendTimer) sendTimer = setTimeout(() => { sendTimer = null; const p = { ...pendingPatch }; for (const k in pendingPatch) delete pendingPatch[k]; ctx.send({ t: 'fx', patch: p }).catch((e) => toast(e.message, 'error')); }, 60);
  }

  function onState(op) {
    if (op.t !== 'state' && op.t !== 'patch') return;
    sample(op.now);
    S = op.t === 'state' ? op : { ...S, ...op };
    const now = performance.now();
    for (const k of Object.keys(FX)) if (!(locks.get(k) > now)) fx[k] = S.fx[k];
    applyFx();
    sync();
    emit('state');
  }
  ctx.onOp(onState);
  sync();

  const levelBuf = new Float32Array(512);
  return {
    get S() { return S; },
    fx, ac, media, analyser, module: ctx.module,
    send: ctx.send,
    currentItem, targetPos,
    offset: () => offset,
    loaded: () => loadedQid,
    get blocked() { return blocked; },
    unlock() { ac.resume(); media.play().then(() => setBlocked(false)).catch(() => {}); },
    setFx,
    get volume() { return volume; },
    get muted() { return muted; },
    setVolume(v) { volume = v; localStorage.setItem(volKey, String(v)); vol.gain.setTargetAtTime(muted ? 0 : v, ac.currentTime, 0.02); emit('volume'); },
    setMuted(m) { muted = m; vol.gain.setTargetAtTime(muted ? 0 : volume, ac.currentTime, 0.02); emit('volume'); },
    /** 0..1 loudness of what you hear (after your volume), for the sidebar meter. */
    level() { meter.getFloatTimeDomainData(levelBuf); let m = 0; for (const v of levelBuf) m = Math.max(m, Math.abs(v)); return Math.min(1, m); },
    /** Snapshot again after a reconnect. */
    reset(snapshot) { onState(snapshot); },
    on(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    destroy() {
      clearInterval(syncTimer);
      clearTimeout(sendTimer);
      clearTimeout(verbTimer);
      media.pause();
      media.removeAttribute('src');
      media.load();
      ac.close().catch(() => {});
      listeners.clear();
    },
  };
}

/** The phosphor console: a view onto an engine. `onTuneOut` stops listening entirely. */
export function mount(container, engine, { user, onTuneOut } = {}) {
  const E = engine;
  const ctx = { send: E.send, user };
  let S = E.S;
  const { fx, ac, media, analyser } = E;
  const currentItem = () => E.currentItem();
  const targetPos = () => E.targetPos();

  // ---------- DOM ----------
  const vizCanvas = h('canvas', { class: 'mx-viz' });
  const titleEl = h('div', { class: 'mx-title' });
  const timeEl = h('div', { class: 'mx-time' });
  const statusEl = h('div', { class: 'mx-status' });
  const unlock = h('button', { class: 'mx-unlock', hidden: !E.blocked, onclick: () => E.unlock() }, '[ CLICK TO PATCH INTO THE AUDIO ]');
  const screen = h('div', { class: 'mx-screen' }, vizCanvas, h('div', { class: 'mx-osd' }, titleEl, timeEl), statusEl, unlock);

  const seek = h('input', { type: 'range', class: 'mx-seek', min: 0, max: 1, step: 0.1, value: 0 });
  let seeking = false;
  seek.addEventListener('input', () => { seeking = true; timeEl.textContent = `${clock(Number(seek.value))} / ${clock(currentItem()?.duration)}`; });
  seek.addEventListener('change', () => { seeking = false; ctx.send({ t: 'seek', pos: Number(seek.value) }).catch(fail); });
  const playBtn = h('button', { class: 'mx-btn mx-play', onclick: () => ctx.send({ t: S.playing ? 'pause' : 'play' }).catch(fail) });
  const volIn = h('input', { type: 'range', class: 'mx-vol', min: 0, max: 1, step: 0.01, value: E.volume, title: 'Your volume (only you)' });
  volIn.addEventListener('input', () => E.setVolume(Number(volIn.value)));
  const transport = h('div', { class: 'mx-transport' },
    h('button', { class: 'mx-btn', title: 'Previous', onclick: () => ctx.send({ t: 'prev' }).catch(fail) }, icon('stepFwd', 18)),
    playBtn,
    h('button', { class: 'mx-btn', title: 'Next', onclick: () => ctx.send({ t: 'next' }).catch(fail) }, icon('stepFwd', 18)),
    seek,
    h('label', { class: 'mx-vol-wrap', title: 'Your volume (only you)' }, 'VOL', volIn),
    onTuneOut ? h('button', { class: 'mx-btn', title: 'Stop listening (the music carries on for everyone else)', onclick: onTuneOut }, 'TUNE OUT') : null);
  transport.firstChild.classList.add('mx-flip');

  const rack = h('div', { class: 'mx-rack' });
  const queueList = h('div', { class: 'mx-queue-list' });
  const fileIn = h('input', { type: 'file', accept: 'audio/*,.flac,.opus,.m4a', multiple: true, hidden: true });
  fileIn.addEventListener('change', () => { uploadSongs([...fileIn.files]); fileIn.value = ''; });
  const queue = h('div', { class: 'mx-queue' },
    h('div', { class: 'mx-panel-title' }, '[ QUEUE ]'),
    h('div', { class: 'mx-queue-actions' },
      h('button', { class: 'mx-btn mx-wide', onclick: () => fileIn.click(), title: 'Upload songs from this computer' }, '+ UPLOAD'),
      h('button', { class: 'mx-btn mx-wide', onclick: pickShared, title: 'Add songs from Shared Files' }, '+ SHARED FILES')),
    queueList, fileIn);
  const root = h('div', { class: 'mx-root' },
    h('div', { class: 'mx-main' }, screen, transport, rack),
    queue,
    h('div', { class: 'mx-scanlines' }));
  container.appendChild(root);
  function fail(e) { toast(e.message, 'error'); }

  // ---------- knobs ----------
  const setFx = (key, value) => E.setFx(key, value);

  const knobs = new Map();
  function knob(key) {
    const def = FX[key];
    const toNorm = (v) => (def.log ? Math.log(v / def.min) / Math.log(def.max / def.min) : (v - def.min) / (def.max - def.min));
    const fromNorm = (n) => { n = Math.min(1, Math.max(0, n)); return def.log ? def.min * Math.pow(def.max / def.min, n) : def.min + n * (def.max - def.min); };
    const arc = h('div', { class: 'mx-knob-dial' });
    const val = h('div', { class: 'mx-knob-val' });
    const el = h('div', { class: 'mx-knob', title: `${def.label}: drag up/down, double-click to reset` }, arc, h('div', { class: 'mx-knob-label' }, def.label), val);
    let drag = null;
    arc.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      try { arc.setPointerCapture(e.pointerId); } catch { /* synthetic */ }
      drag = { y: e.clientY, n: toNorm(fx[key]) };
      el.classList.add('active');
    });
    arc.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const n = drag.n + (drag.y - e.clientY) / (e.shiftKey ? 600 : 160);
      let v = fromNorm(n);
      if (key === 'pitch') v = Math.round(v * 10) / 10;
      if ((key === 'speed') && Math.abs(v - 1) < 0.02) v = 1;
      setFx(key, v);
    });
    const end = () => { drag = null; el.classList.remove('active'); };
    arc.addEventListener('pointerup', end);
    arc.addEventListener('pointercancel', end);
    arc.addEventListener('dblclick', () => setFx(key, def.def));
    arc.addEventListener('wheel', (e) => { e.preventDefault(); setFx(key, fromNorm(toNorm(fx[key]) - Math.sign(e.deltaY) * 0.02)); }, { passive: false });
    knobs.set(key, { el, arc, val, toNorm });
    return el;
  }
  function updateKnobs() {
    for (const [key, k] of knobs) {
      const n = k.toNorm(fx[key]);
      k.arc.style.setProperty('--n', n.toFixed(3));
      k.val.textContent = FX[key].fmt(fx[key]);
      k.el.classList.toggle('changed', Math.abs(fx[key] - FX[key].def) > 1e-6);
    }
    tapeBtn.classList.toggle('on', !!fx.tape);
  }

  // Filter display: the combined response of the filter + EQ, with draggable cutoff handles.
  const curve = h('canvas', { class: 'mx-curve', title: 'Drag the handles: left/right moves a cutoff, up/down changes resonance' });
  const cg = curve.getContext('2d');
  const FREQS = new Float32Array(160).map((_, i) => 20 * Math.pow(1000, i / 159));
  const fxPos = (f) => Math.log(f / 20) / Math.log(1000);
  function drawCurve() {
    const W = curve.clientWidth, H = curve.clientHeight;
    if (!W) return;
    const dpr = window.devicePixelRatio || 1;
    if (curve.width !== W * dpr) { curve.width = W * dpr; curve.height = H * dpr; }
    cg.setTransform(dpr, 0, 0, dpr, 0, 0);
    const col = THEMES[S.theme] ?? THEMES.green;
    cg.clearRect(0, 0, W, H);
    cg.strokeStyle = col;
    cg.globalAlpha = 0.15;
    cg.lineWidth = 1;
    for (const f of [50, 100, 200, 500, 1000, 2000, 5000, 10000]) { const x = fxPos(f) * W; cg.beginPath(); cg.moveTo(x, 0); cg.lineTo(x, H); cg.stroke(); }
    for (const d of [-12, 0, 12]) { const y = H / 2 - (d / 30) * H; cg.beginPath(); cg.moveTo(0, y); cg.lineTo(W, y); cg.stroke(); }
    cg.globalAlpha = 1;
    // Use a scratch context so the curve reflects the knobs immediately, even mid-ramp.
    const total = new Float32Array(FREQS.length);
    const mag = new Float32Array(FREQS.length), ph = new Float32Array(FREQS.length);
    for (const [type, f, gain, q] of [['highpass', fx.hp, 0, fx.q], ['lowpass', fx.lp, 0, fx.q], ['lowshelf', 220, fx.low, 1], ['peaking', 1200, fx.mid, 0.8], ['highshelf', 4500, fx.high, 1]]) {
      scratch.type = type; scratch.frequency.value = f; scratch.gain.value = gain; scratch.Q.value = q;
      scratch.getFrequencyResponse(FREQS, mag, ph);
      for (let i = 0; i < FREQS.length; i++) total[i] += 20 * Math.log10(Math.max(1e-5, mag[i]));
    }
    cg.beginPath();
    for (let i = 0; i < FREQS.length; i++) {
      const x = (i / (FREQS.length - 1)) * W;
      const y = H / 2 - (Math.max(-30, Math.min(30, total[i])) / 30) * H;
      if (i) cg.lineTo(x, y); else cg.moveTo(x, y);
    }
    cg.shadowColor = col;
    cg.shadowBlur = 8;
    cg.lineWidth = 2;
    cg.stroke();
    cg.lineTo(W, H); cg.lineTo(0, H); cg.closePath();
    cg.globalAlpha = 0.12; cg.fillStyle = col; cg.fill(); cg.globalAlpha = 1;
    cg.shadowBlur = 0;
    for (const [f, label] of [[fx.hp, 'LO'], [fx.lp, 'HI']]) {
      const x = fxPos(Math.min(20000, Math.max(20, f))) * W;
      cg.fillStyle = '#000';
      cg.strokeStyle = col;
      cg.lineWidth = 1.5;
      cg.fillRect(x - 6, H / 2 - 6, 12, 12);
      cg.strokeRect(x - 6, H / 2 - 6, 12, 12);
      cg.fillStyle = col;
      cg.font = '10px ui-monospace, Consolas, monospace';
      cg.fillText(`${label} ${hz(f)}`, Math.min(W - 52, Math.max(2, x - 20)), H / 2 - 10);
    }
  }
  const scratch = new BiquadFilterNode(new OfflineAudioContext(1, 128, 44100));
  let curveDrag = null;
  curve.addEventListener('pointerdown', (e) => {
    const r = curve.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const which = Math.abs(x - fxPos(fx.hp)) < Math.abs(x - fxPos(fx.lp)) ? 'hp' : 'lp';
    curveDrag = { which, y: e.clientY, q: fx.q };
    try { curve.setPointerCapture(e.pointerId); } catch { /* synthetic */ }
    moveCurve(e);
  });
  function moveCurve(e) {
    if (!curveDrag) return;
    const r = curve.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    const f = 20 * Math.pow(1000, x);
    const d = FX[curveDrag.which];
    setFx(curveDrag.which, Math.min(d.max, Math.max(d.min, f)));
    const q = curveDrag.q * Math.pow(2, (curveDrag.y - e.clientY) / 40);
    if (Math.abs(curveDrag.y - e.clientY) > 4) setFx('q', Math.min(FX.q.max, Math.max(FX.q.min, q)));
  }
  curve.addEventListener('pointermove', moveCurve);
  curve.addEventListener('pointerup', () => { curveDrag = null; });
  curve.addEventListener('dblclick', () => { setFx('hp', FX.hp.def); setFx('lp', FX.lp.def); setFx('q', FX.q.def); });

  const tapeBtn = h('button', { class: 'mx-toggle', title: 'Tape mode: pitch follows speed, like slowing a record down', onclick: () => setFx('tape', fx.tape ? 0 : 1) }, 'TAPE');
  const vizBtns = h('div', { class: 'mx-viz-btns' });
  const themeBtns = h('div', { class: 'mx-themes' }, Object.entries(THEMES).map(([name, col]) => h('button', { class: 'mx-theme', style: { background: col }, title: name, onclick: () => ctx.send({ t: 'theme', name }).catch(fail) })));
  const mod = (title, ...kids) => h('div', { class: 'mx-mod' }, h('div', { class: 'mx-mod-title' }, `[ ${title} ]`), h('div', { class: 'mx-mod-body' }, kids));
  add(rack,
    mod('TIME', knob('speed'), knob('pitch'), tapeBtn),
    mod('FILTER', h('div', { class: 'mx-filter' }, curve, h('div', { class: 'mx-filter-knobs' }, knob('hp'), knob('lp'), knob('q')))),
    mod('EQ', knob('low'), knob('mid'), knob('high')),
    mod('ECHO', knob('echoTime'), knob('echoFb'), knob('echoMix')),
    mod('REVERB', knob('revSize'), knob('revMix')),
    mod('DISPLAY', h('div', { class: 'mx-display' }, vizBtns, themeBtns,
      h('button', { class: 'mx-btn mx-reset', title: 'Put every effect back to normal, for everyone', onclick: () => ctx.send({ t: 'fxReset' }).catch(fail) }, 'RESET ALL FX'))));

  function renderViz() {
    vizBtns.innerHTML = '';
    for (const [name, label] of VIZ) vizBtns.appendChild(h('button', { class: `mx-toggle ${S.viz === name ? 'on' : ''}`, onclick: () => ctx.send({ t: 'viz', name }).catch(fail) }, label));
  }

  // ---------- queue ----------
  const uploading = new Map(); // tempId -> { name, pct }
  function renderQueue() {
    queueList.innerHTML = '';
    S.queue.forEach((q, i) => {
      const isCur = q.qid === S.current;
      queueList.appendChild(h('div', { class: `mx-q ${isCur ? 'current' : ''}`, onclick: () => ctx.send({ t: 'play', qid: q.qid }).catch(fail), title: `Added by ${ctx.user(q.by)?.displayName ?? '?'}` },
        h('span', { class: 'mx-q-n' }, isCur ? (S.playing ? '►' : '❚❚') : String(i + 1).padStart(2, '0')),
        h('span', { class: 'mx-q-title' }, q.title),
        h('span', { class: 'mx-q-dur' }, q.duration ? clock(q.duration) : '--:--'),
        h('button', { class: 'mx-q-x', title: 'Remove from queue', onclick: (e) => { e.stopPropagation(); ctx.send({ t: 'remove', qid: q.qid }).catch(fail); } }, '×')));
    });
    for (const u of uploading.values()) {
      queueList.appendChild(h('div', { class: 'mx-q pending' }, h('span', { class: 'mx-q-n' }, '↑'), h('span', { class: 'mx-q-title' }, u.name), h('span', { class: 'mx-q-dur' }, `${Math.round(u.pct * 100)}%`)));
    }
    if (!S.queue.length && !uploading.size) queueList.appendChild(h('div', { class: 'mx-q-empty' }, '> queue empty_', h('br'), h('br'), 'Drop audio files anywhere here, upload some, or pick from Shared Files.'));
  }

  async function uploadSongs(files) {
    files = files.filter((f) => f.type.startsWith('audio/') || AUDIO_RE.test(f.name));
    if (!files.length) { toast('Those aren\'t audio files'); return; }
    for (const f of files) {
      const tmp = Math.random().toString(36).slice(2);
      uploading.set(tmp, { name: f.name, pct: 0 });
      renderQueue();
      try {
        const res = await uploadFile(f, (p) => { uploading.get(tmp).pct = p; renderQueue(); }).promise;
        await ctx.send({ t: 'add', items: [{ src: `/files/${res.id}/${encodeURIComponent(res.filename)}`, title: f.name.replace(/\.[^.]+$/, '') }] });
      } catch (e) { fail(e); }
      uploading.delete(tmp);
      renderQueue();
    }
  }

  async function pickShared() {
    let list;
    try { list = (await api.get('/api/shared/audio')).results; } catch (e) { fail(e); return; }
    if (!list.length) { toast('No audio files in Shared Files yet'); return; }
    const chosen = new Set();
    const filter = h('input', { class: 'input', placeholder: `Filter ${list.length} songs…` });
    const box = h('div', { class: 'mx-pick-list' });
    const draw = () => {
      box.innerHTML = '';
      const q = filter.value.toLowerCase();
      for (const it of list.filter((x) => x.path.toLowerCase().includes(q)).slice(0, 400)) {
        const cb = h('input', { type: 'checkbox', checked: chosen.has(it.path) });
        cb.addEventListener('change', () => { if (cb.checked) chosen.add(it.path); else chosen.delete(it.path); });
        box.appendChild(h('label', { class: 'mx-pick' }, cb, h('span', { class: 'mx-pick-name' }, it.name), h('span', { class: 'mx-pick-path' }, it.path.split('/').slice(0, -1).join(' / '))));
      }
    };
    filter.addEventListener('input', draw);
    draw();
    openModal({
      title: 'Add from Shared Files',
      body: h('div', null, filter, box),
      actions: [{ label: 'Cancel', kind: 'link' }, {
        label: 'Add to queue',
        kind: 'primary',
        onClick: async () => {
          const items = list.filter((x) => chosen.has(x.path)).map((x) => ({ src: sharedSrc(x.path), title: x.name.replace(/\.[^.]+$/, '') }));
          if (!items.length) return false;
          await ctx.send({ t: 'add', items }).catch(fail);
        },
      }],
    });
    setTimeout(() => filter.focus(), 50);
  }

  root.addEventListener('dragover', (e) => { if ([...e.dataTransfer.types].includes('Files')) { e.preventDefault(); root.classList.add('drop'); } });
  root.addEventListener('dragleave', (e) => { if (!root.contains(e.relatedTarget)) root.classList.remove('drop'); });
  root.addEventListener('drop', (e) => { e.preventDefault(); root.classList.remove('drop'); uploadSongs([...e.dataTransfer.files]); });

  // ---------- applying server state ----------
  let touchTimer = null;
  function renderAll() {
    const item = currentItem();
    root.style.setProperty('--mx', THEMES[S.theme] ?? THEMES.green);
    titleEl.textContent = item ? `> NOW PLAYING :: ${item.title}` : '> NO SIGNAL';
    playBtn.innerHTML = '';
    playBtn.appendChild(icon(S.playing ? 'pause' : 'play', 22));
    playBtn.title = S.playing ? 'Pause (for everyone)' : 'Play (for everyone)';
    seek.max = String(item?.duration ?? 1);
    renderViz();
    renderQueue();
    updateKnobs();
    drawCurve();
    if (S.touch && Date.now() - (S.touch.at + E.offset()) < 8000) {
      const name = ctx.user(S.touch.by)?.displayName ?? '?';
      const k = S.touch.key;
      const v = FX[k]?.fmt ? FX[k].fmt(S.fx[k]) : k === 'tape' ? (S.fx.tape ? 'ON' : 'OFF') : k === 'viz' ? S.viz.toUpperCase() : '';
      statusEl.textContent = `> ${name} :: ${TOUCH_NAMES[k] ?? k} ${v ? '→ ' + v : ''}`;
      statusEl.classList.add('show');
      clearTimeout(touchTimer);
      touchTimer = setTimeout(() => statusEl.classList.remove('show'), 3500);
    }
  }

  const off = E.on((what) => {
    if (what === 'state') { S = E.S; renderAll(); } else if (what === 'fx') { updateKnobs(); drawCurve(); } else if (what === 'blocked') unlock.hidden = !E.blocked;
    else if (what === 'volume' && document.activeElement !== volIn) volIn.value = String(E.volume);
  });

  // ---------- visualisers ----------
  const vg = vizCanvas.getContext('2d');
  const freq = new Uint8Array(analyser.frequencyBinCount);
  const wave = new Uint8Array(analyser.fftSize);
  const peaks = new Float32Array(64);
  const trail = document.createElement('canvas');
  let raf = 0;
  let spin = 0;
  function frame() {
    raf = requestAnimationFrame(frame);
    const W = vizCanvas.clientWidth, H = vizCanvas.clientHeight;
    if (!W || !H) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (vizCanvas.width !== Math.round(W * dpr)) { vizCanvas.width = Math.round(W * dpr); vizCanvas.height = Math.round(H * dpr); trail.width = vizCanvas.width; trail.height = vizCanvas.height; }
    vg.setTransform(dpr, 0, 0, dpr, 0, 0);
    analyser.getByteFrequencyData(freq);
    analyser.getByteTimeDomainData(wave);
    const col = THEMES[S.theme] ?? THEMES.green;
    let bass = 0;
    for (let i = 2; i < 24; i++) bass += freq[i];
    bass /= 22 * 255;

    // Phosphor persistence: fade the last frame instead of clearing it.
    vg.globalCompositeOperation = 'source-over';
    vg.fillStyle = S.viz === 'scope' ? 'rgba(0,0,0,.22)' : 'rgba(0,0,0,.35)';
    if (S.viz !== 'alchemy') vg.fillRect(0, 0, W, H);
    vg.strokeStyle = col;
    vg.fillStyle = col;
    vg.shadowColor = col;
    vg.shadowBlur = 12;

    if (S.viz === 'bars') {
      const n = 64;
      const bw = W / n;
      const seg = Math.max(4, H / 40);
      for (let i = 0; i < n; i++) {
        // Log-spaced bands, so the bass isn't one fat bar.
        const a = Math.floor(Math.pow(freq.length * 0.7, i / n)), b = Math.max(a + 1, Math.floor(Math.pow(freq.length * 0.7, (i + 1) / n)));
        let v = 0;
        for (let j = a; j < b; j++) v = Math.max(v, freq[j]);
        v = v / 255;
        const bh = v * H * 0.92;
        for (let y = 0; y < bh; y += seg) vg.fillRect(i * bw + 1.5, H - y - seg + 1, bw - 3, seg - 2);
        peaks[i] = Math.max(peaks[i] - 0.008, v);
        vg.fillRect(i * bw + 1.5, H - peaks[i] * H * 0.92 - 3, bw - 3, 2);
      }
    } else if (S.viz === 'scope') {
      vg.lineWidth = 2;
      vg.beginPath();
      for (let i = 0; i < wave.length; i++) {
        const x = (i / (wave.length - 1)) * W;
        const y = H / 2 + ((wave[i] - 128) / 128) * H * 0.42;
        if (i) vg.lineTo(x, y); else vg.moveTo(x, y);
      }
      vg.stroke();
      vg.globalAlpha = 0.25;
      vg.lineWidth = 1;
      vg.beginPath(); vg.moveTo(0, H / 2); vg.lineTo(W, H / 2); vg.stroke();
      vg.globalAlpha = 1;
    } else if (S.viz === 'radial') {
      spin += 0.003 + bass * 0.02;
      const cx = W / 2, cy = H / 2, r0 = Math.min(W, H) * (0.18 + bass * 0.06);
      const n = 128;
      vg.lineWidth = 2;
      for (let i = 0; i < n; i++) {
        const v = freq[Math.floor(Math.pow(freq.length * 0.6, (i % (n / 2)) / (n / 2)))] / 255;
        const a = spin + (i / n) * Math.PI * 2;
        const r1 = r0 + v * Math.min(W, H) * 0.32;
        vg.beginPath();
        vg.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
        vg.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
        vg.stroke();
      }
      vg.beginPath();
      vg.arc(cx, cy, r0 * 0.92, 0, Math.PI * 2);
      vg.stroke();
    } else {
      // Alchemy: feed the last frame back in, slightly zoomed and turned, for a swirling tunnel.
      const tg = trail.getContext('2d');
      tg.setTransform(1, 0, 0, 1, 0, 0);
      tg.clearRect(0, 0, trail.width, trail.height);
      tg.drawImage(vizCanvas, 0, 0);
      vg.setTransform(1, 0, 0, 1, 0, 0);
      vg.fillStyle = '#000'; // replace, don't add: otherwise the feedback builds up into a solid haze
      vg.fillRect(0, 0, vizCanvas.width, vizCanvas.height);
      vg.save();
      vg.translate(vizCanvas.width / 2, vizCanvas.height / 2);
      vg.rotate(0.012 + bass * 0.03);
      const z = 1.025 + bass * 0.04;
      vg.scale(z, z);
      vg.globalAlpha = 0.86;
      vg.shadowBlur = 0;
      vg.drawImage(trail, -vizCanvas.width / 2, -vizCanvas.height / 2);
      vg.restore();
      vg.setTransform(dpr, 0, 0, dpr, 0, 0);
      vg.globalAlpha = 1;
      vg.shadowBlur = 14;
      vg.strokeStyle = col;
      vg.lineWidth = 2;
      const cx = W / 2, cy = H / 2, r = Math.min(W, H) * 0.16;
      vg.beginPath();
      for (let i = 0; i <= 256; i++) {
        const a = (i / 256) * Math.PI * 2;
        const v = (wave[Math.floor((i / 256) * (wave.length - 1))] - 128) / 128;
        const rr = r * (1 + v * 0.9);
        const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
        if (i) vg.lineTo(x, y); else vg.moveTo(x, y);
      }
      vg.stroke();
    }
    vg.shadowBlur = 0;

    const item = currentItem();
    const pos = media.readyState >= 1 && E.loaded() ? media.currentTime : targetPos();
    if (!seeking) {
      seek.value = String(pos);
      timeEl.textContent = `${clock(pos)} / ${clock(item?.duration)}${fx.speed !== 1 ? `  @${fx.speed.toFixed(2)}x` : ''}`;
    }
  }
  frame();

  const ro = new ResizeObserver(() => drawCurve());
  ro.observe(curve);
  renderAll();

  root.__mx = { media, ac, fx: () => fx, state: () => E.S, analyser, engine: E };

  return {
    destroy() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      off();
    },
  };
}
