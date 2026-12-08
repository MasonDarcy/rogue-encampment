import { cleanDesktopAudio } from './loopback.js';
import { state, call, emit, on, user } from './state.js';
import { toast } from './util.js';
import { trackPc } from './netReport.js';

/**
 * Everything you're listening to besides voice: music rooms you've tuned into, live feeds from
 * friends, and feeds you're broadcasting. It lives outside any screen, so audio keeps playing
 * while you click around, and the sidebar mixer shows a volume, mute and meter for each.
 *
 * Sessions are keyed 'm:<activityId>' (music), 'f:<feedId>' (listening to a feed) and
 * 'b:<feedId>' (your own broadcast). The bus event 'audio' fires when the set changes.
 */

export const sessions = new Map();
const changed = () => emit('audio');

// ======================= music rooms =======================

const opHandlers = new Map(); // activity id -> fn(op)

export async function tuneMusic(id) {
  const key = `m:${id}`;
  if (sessions.has(key)) return sessions.get(key);
  if (sessions.get(`pending:${key}`)) return sessions.get(`pending:${key}`);
  const p = (async () => {
    const [{ module, snapshot }, { createEngine }] = await Promise.all([call('mod:join', { id }), import('./activities/music.js')]);
    const engine = createEngine({
      module, snapshot, me: state.me, user,
      send: (op) => call('mod:op', { id, op }),
      onOp: (fn) => opHandlers.set(id, fn),
    });
    const s = {
      key, kind: 'music', id, engine,
      get volume() { return engine.volume; }, setVolume: (v) => engine.setVolume(v),
      get muted() { return engine.muted; }, setMuted: (m) => engine.setMuted(m),
      level: () => engine.level(),
      stats: () => {
        const it = engine.currentItem();
        if (!it) return 'nothing queued';
        const f = engine.fx;
        const t = (x) => { x = Math.max(0, x || 0); return `${Math.floor(x / 60)}:${String(Math.floor(x % 60)).padStart(2, '0')}`; };
        const on = [f.speed !== 1 ? `${f.speed.toFixed(2)}x` : null, f.pitch ? `${f.pitch > 0 ? '+' : ''}${f.pitch.toFixed(1)}st` : null,
          f.hp > 25 || f.lp < 19000 ? 'filter' : null, f.low || f.mid || f.high ? 'eq' : null, f.echoMix > 0.01 ? 'echo' : null, f.revMix > 0.01 ? 'verb' : null].filter(Boolean);
        return `${engine.S.playing ? '▶' : '❚❚'} ${t(engine.media.currentTime)} / ${t(it.duration)}${on.length ? ` · ${on.join(' ')}` : ''}`;
      },
      stop() { engine.destroy(); opHandlers.delete(id); sessions.delete(key); call('mod:leave', { id }).catch(() => {}); changed(); },
    };
    sessions.set(key, s);
    changed();
    return s;
  })();
  sessions.set(`pending:${key}`, p);
  try { return await p; } finally { sessions.delete(`pending:${key}`); }
}

// ======================= activity volumes =======================
// Anything else that makes sound (a game, an activity's effects, the app's own sounds)
// registers a channel while it's around; the mixer under the member list shows a strip for
// each. Your volume and mute for each channel are remembered on this computer.

export const channels = new Map();
const mixKey = (key) => `campfire.mix.${key}`;

/**
 * registerChannel('diablo', { label, icon, apply(volume, muted), level?, max?, open? })
 *   apply  sets the real output; called now and on every change
 *   level  optional () => 0..1 peak, for the meter
 *   open   optional () => void, what clicking the name does (e.g. go to the activity)
 * Returns { reapply(), setLabel(label), remove() }. reapply() is for when the thing being
 * controlled was (re)created, e.g. a game started.
 */
export function registerChannel(key, { label, icon = 'volume', apply, level = null, max = 1, open = null, order = 50 }) {
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(mixKey(key))) ?? {}; } catch { /* fresh */ }
  const ch = {
    key, kind: 'channel', label, icon, max, open, order,
    volume: Math.min(max, saved.v ?? 1), muted: !!saved.m,
    hasMeter: !!level,
    level: () => { try { return level?.() ?? 0; } catch { return 0; } },
    stats: () => '',
    setVolume(v) { ch.volume = v; save(); run(); },
    setMuted(m) { ch.muted = m; save(); run(); changed(); },
  };
  const save = () => localStorage.setItem(mixKey(key), JSON.stringify({ v: ch.volume, m: ch.muted }));
  const run = () => { try { apply(ch.volume, ch.muted); } catch (e) { console.warn('mixer', key, e); } };
  channels.set(key, ch);
  run();
  changed();
  return {
    reapply: run,
    setLabel(l) { if (ch.label !== l) { ch.label = l; changed(); } },
    remove() { if (channels.get(key) === ch) { channels.delete(key); changed(); } },
  };
}

/** A channel's saved volume and mute, for things that need it before they register. */
export function savedChannel(key) {
  try { const s = JSON.parse(localStorage.getItem(mixKey(key))) ?? {}; return { volume: s.v ?? 1, muted: !!s.m }; } catch { return { volume: 1, muted: false }; }
}

/** Whatever has this key: a music room, a feed, a broadcast or a channel. */
export const audioSource = (key) => sessions.get(key) ?? channels.get(key);

export function stopSession(key) { sessions.get(key)?.stop?.(); }
export const isTuned = (key) => sessions.has(key) && !key.startsWith('pending:');

// ======================= live feeds: shared bits =======================

export const FEED_KINDS = {
  guitar: { label: 'Guitar / instrument', icon: 'feedGuitar' },
  music: { label: 'Music', icon: 'music' },
  movie: { label: 'Movie / show', icon: 'movie' },
  game: { label: 'Game audio', icon: 'activity' },
  talk: { label: 'Talk / podcast', icon: 'mic' },
  other: { label: 'Other', icon: 'feedWave' },
};

const RTC = { iceServers: [] }; // ZeroTier: everyone is directly reachable

/** Ask for high-quality stereo Opus (music-grade, not voice-grade). */
export function hifi(sdp) {
  const m = sdp.match(/a=rtpmap:(\d+) opus\/48000\/2/i);
  if (!m) return sdp;
  const pt = m[1];
  const params = 'stereo=1;sprop-stereo=1;maxaveragebitrate=256000;maxplaybackrate=48000;usedtx=0;cbr=0';
  const re = new RegExp(`a=fmtp:${pt} ([^\\r\\n]*)`);
  if (re.test(sdp)) return sdp.replace(re, (_, p) => `a=fmtp:${pt} ${p.split(';').filter((x) => !/^(stereo|sprop-stereo|maxaveragebitrate|maxplaybackrate|usedtx|cbr)=/.test(x)).concat(params).join(';')}`);
  return sdp.replace(`a=rtpmap:${pt} opus/48000/2`, `a=rtpmap:${pt} opus/48000/2\r\na=fmtp:${pt} ${params}`);
}

/** A meter for a MediaStream (or node), returning peak 0..1. */
function makeMeter(ac, node) {
  const an = new AnalyserNode(ac, { fftSize: 512 });
  node.connect(an);
  const buf = new Float32Array(512);
  return () => { an.getFloatTimeDomainData(buf); let m = 0; for (const v of buf) m = Math.max(m, Math.abs(v)); return Math.min(1, m); };
}

async function readStats(pc, prev, dir) {
  const report = await pc.getStats();
  let bytes = 0, codec = null, channels = null, jitter = null, lost = 0, rtt = null;
  const codecs = new Map();
  report.forEach((r) => { if (r.type === 'codec') codecs.set(r.id, r); });
  report.forEach((r) => {
    if (r.type === (dir === 'in' ? 'inbound-rtp' : 'outbound-rtp') && r.kind === 'audio') {
      bytes += dir === 'in' ? r.bytesReceived : r.bytesSent;
      const c = codecs.get(r.codecId);
      if (c) { codec = c.mimeType?.split('/')[1]; channels = c.channels; }
      if (dir === 'in') { jitter = r.jitter; lost += r.packetsLost ?? 0; }
    }
    if (r.type === 'candidate-pair' && r.nominated && r.currentRoundTripTime !== undefined) rtt = r.currentRoundTripTime;
  });
  const now = performance.now();
  const kbps = prev ? ((bytes - prev.bytes) * 8) / (now - prev.t) : null;
  return { bytes, t: now, kbps, codec, channels, jitter, lost, rtt };
}
const fmtStats = (s) => s ? [s.codec ?? '?', s.channels === 2 ? 'stereo' : s.channels === 1 ? 'mono' : null, s.kbps != null ? `${Math.round(s.kbps)} kbps` : null, s.rtt != null ? `${Math.round(s.rtt * 1000)} ms` : null, s.lost ? `${s.lost} lost` : null].filter(Boolean).join(' · ') : 'connecting…';

// ======================= listening to a feed =======================

export async function listenFeed(feedId) {
  const key = `f:${feedId}`;
  if (sessions.has(key)) return sessions.get(key);
  const feed = state.feeds.find((f) => f.id === feedId);
  if (!feed) throw new Error('That feed has ended');
  const ac = new AudioContext();
  const gain = new GainNode(ac, { gain: Number(localStorage.getItem(`campfire.feed.vol.${feed.ownerId}.${feed.kind}`) ?? 0.9) });
  gain.connect(ac.destination);
  let meter = () => 0;
  let pc = null;
  let pending = [];
  let stats = null;
  let statsTimer = null;
  let muted = false;
  let vol = gain.gain.value;
  const sink = new Audio(); // Chrome only starts WebRTC audio if an element plays it too
  sink.muted = true;

  const s = {
    key, kind: 'listen', id: feedId,
    get volume() { return vol; },
    setVolume(v) { vol = v; localStorage.setItem(`campfire.feed.vol.${feed.ownerId}.${feed.kind}`, String(v)); gain.gain.setTargetAtTime(muted ? 0 : v, ac.currentTime, 0.02); },
    get muted() { return muted; },
    setMuted(m) { muted = m; gain.gain.setTargetAtTime(m ? 0 : vol, ac.currentTime, 0.02); changed(); },
    level: () => meter(),
    stats: () => fmtStats(stats),
    async signal(data) {
      if (data.description) {
        if (!pc) pc = makePc();
        await pc.setRemoteDescription(data.description);
        const answer = await pc.createAnswer();
        answer.sdp = hifi(answer.sdp);
        await pc.setLocalDescription(answer);
        state.socket.emit('feed:signal', { id: feedId, to: feed.ownerId, data: { description: pc.localDescription } });
        for (const c of pending) await pc.addIceCandidate(c).catch(() => {});
        pending = [];
      } else if (data.candidate) {
        if (pc?.remoteDescription) await pc.addIceCandidate(data.candidate).catch(() => {});
        else pending.push(data.candidate);
      }
    },
    stop({ silent = false } = {}) {
      clearInterval(statsTimer);
      pc?.close();
      sink.srcObject = null;
      ac.close().catch(() => {});
      sessions.delete(key);
      if (!silent && state.socket.connected) call('feed:listen', { id: feedId, on: false }).catch(() => {});
      changed();
    },
  };

  function makePc() {
    const p = new RTCPeerConnection(RTC);
    trackPc(p, 'feed', feed.ownerId);
    p.onicecandidate = (e) => { if (e.candidate) state.socket.emit('feed:signal', { id: feedId, to: feed.ownerId, data: { candidate: e.candidate } }); };
    p.ontrack = (e) => {
      const stream = e.streams[0] ?? new MediaStream([e.track]);
      sink.srcObject = stream;
      sink.play().catch(() => {});
      const src = ac.createMediaStreamSource(stream);
      src.connect(gain);
      meter = makeMeter(ac, gain);
      if (ac.state === 'suspended') ac.resume().catch(() => {});
    };
    p.onconnectionstatechange = () => { if (p.connectionState === 'failed') toast(`Lost the "${feed.title}" feed`, 'error'); changed(); };
    statsTimer = setInterval(async () => { if (p.connectionState === 'connected') { stats = await readStats(p, stats, 'in').catch(() => stats); emit('audio-stats'); } }, 2000);
    return p;
  }

  sessions.set(key, s);
  changed();
  try { await call('feed:listen', { id: feedId, on: true }); } catch (e) { s.stop({ silent: true }); throw e; }
  return s;
}

// ======================= broadcasting a feed =======================

/** source: { type: 'device', deviceId } or { type: 'computer' } (everything your PC plays). */
export async function startBroadcast({ kind, title, detail, source }) {
  let stream;
  const clean = source.type === 'computer' ? await cleanDesktopAudio() : null;
  if (clean) {
    stream = new MediaStream([clean]); // everything your PC plays, minus Campfire's own sound
  } else if (source.type === 'computer') {
    if (window.desktop) {
      const screens = (await window.desktop.getSources()).filter((x) => x.id.startsWith('screen:'));
      if (screens[0]) await window.desktop.selectSource(screens[0].id, true);
    }
    const ds = await navigator.mediaDevices.getDisplayMedia({ video: { width: 2, height: 2, frameRate: 1 }, audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, suppressLocalAudioPlayback: false }, systemAudio: 'include' });
    ds.getVideoTracks().forEach((t) => t.stop());
    if (!ds.getAudioTracks().length) throw new Error('No audio was shared. Tick "share audio" when picking what to share.');
    stream = new MediaStream(ds.getAudioTracks());
  } else {
    // Instruments and line inputs: no voice processing, stereo, full bandwidth.
    stream = await navigator.mediaDevices.getUserMedia({ audio: { deviceId: source.deviceId ? { exact: source.deviceId } : undefined, echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: { ideal: 2 }, sampleRate: 48000, latency: 0 } });
  }
  const track = stream.getAudioTracks()[0];
  track.contentHint = 'music';
  let feed;
  try { feed = (await call('feed:start', { kind, title, detail })).feed; } catch (e) { stream.getTracks().forEach((t) => t.stop()); throw e; }

  const ac = new AudioContext();
  const inputGain = new GainNode(ac);
  ac.createMediaStreamSource(stream).connect(inputGain);
  const meter = makeMeter(ac, inputGain);
  const monitor = new GainNode(ac, { gain: 0 });
  inputGain.connect(monitor).connect(ac.destination);
  const peers = new Map(); // listener userId -> { pc, stats }
  let statsTimer = null;
  let monitoring = false;

  const key = `b:${feed.id}`;
  const s = {
    key, kind: 'broadcast', id: feed.id, source,
    // For your own feed the slider is "hear yourself" (off by default, so no echo).
    get volume() { return monitor.gain.value; },
    setVolume(v) { monitor.gain.setTargetAtTime(monitoring ? v : 0, ac.currentTime, 0.02); s._mon = v; },
    get muted() { return track.enabled === false; },
    setMuted(m) { track.enabled = !m; changed(); },
    get monitoring() { return monitoring; },
    setMonitoring(m) { monitoring = m; monitor.gain.setTargetAtTime(m ? (s._mon ?? 0.8) : 0, ac.currentTime, 0.02); changed(); },
    level: () => (track.enabled ? meter() : 0),
    stats: () => {
      const list = [...peers.values()].map((p) => p.stats).filter(Boolean);
      const kbps = list.reduce((a, x) => a + (x.kbps ?? 0), 0);
      const c = list[0];
      const settings = track.getSettings();
      const fmt = [`${settings.channelCount === 2 ? 'stereo' : settings.channelCount === 1 ? 'mono' : ''}`, settings.sampleRate ? `${settings.sampleRate / 1000} kHz` : null].filter(Boolean).join(' ');
      return peers.size ? `→ ${peers.size} · ${c?.codec ?? 'opus'} · ${Math.round(kbps)} kbps up` : `${fmt || 'live'} · nobody tuned in yet`;
    },
    async addListener(userId) {
      peers.get(userId)?.pc.close();
      const pc = new RTCPeerConnection(RTC);
      trackPc(pc, 'feed', userId);
      const entry = { pc, stats: null, pending: [] };
      peers.set(userId, entry);
      const sender = pc.addTrack(track, stream);
      pc.onicecandidate = (e) => { if (e.candidate) state.socket.emit('feed:signal', { id: feed.id, to: userId, data: { candidate: e.candidate } }); };
      const offer = await pc.createOffer();
      offer.sdp = hifi(offer.sdp);
      await pc.setLocalDescription(offer);
      try { const p = sender.getParameters(); p.encodings = [{ ...(p.encodings?.[0] ?? {}), maxBitrate: 256000, priority: 'high', networkPriority: 'high' }]; await sender.setParameters(p); } catch { /* fine */ }
      state.socket.emit('feed:signal', { id: feed.id, to: userId, data: { description: pc.localDescription } });
      changed();
    },
    removeListener(userId) { peers.get(userId)?.pc.close(); peers.delete(userId); changed(); },
    async signal(from, data) {
      const entry = peers.get(from);
      if (!entry) return;
      if (data.description) {
        await entry.pc.setRemoteDescription(data.description);
        for (const c of entry.pending) await entry.pc.addIceCandidate(c).catch(() => {});
        entry.pending = [];
      } else if (data.candidate) {
        if (entry.pc.remoteDescription) await entry.pc.addIceCandidate(data.candidate).catch(() => {});
        else entry.pending.push(data.candidate);
      }
    },
    stop({ silent = false } = {}) {
      clearInterval(statsTimer);
      for (const p of peers.values()) p.pc.close();
      stream.getTracks().forEach((t) => t.stop());
      ac.close().catch(() => {});
      sessions.delete(key);
      if (!silent && state.socket.connected) call('feed:stop', { id: feed.id }).catch(() => {});
      changed();
    },
  };
  track.onended = () => { toast(`Your "${feed.title}" feed's input went away, so it stopped`); s.stop(); };
  statsTimer = setInterval(async () => {
    for (const p of peers.values()) if (p.pc.connectionState === 'connected') p.stats = await readStats(p.pc, p.stats, 'out').catch(() => p.stats);
    emit('audio-stats');
  }, 2000);
  sessions.set(key, s);
  changed();
  return s;
}

// ======================= socket wiring (called once from app.js) =======================

export function initAudioHub(socket) {
  // Music strips show a running clock.
  setInterval(() => { for (const s of sessions.values()) if (s?.kind === 'music') { emit('audio-stats'); return; } }, 1000);
  socket.on('mod:op', ({ id, op }) => opHandlers.get(id)?.(op));
  socket.on('mod:deleted', ({ id }) => { const s = sessions.get(`m:${id}`); if (s) { s.engine.destroy(); opHandlers.delete(id); sessions.delete(`m:${id}`); changed(); } });
  socket.on('feed:listener', ({ id, userId, on: listening }) => {
    const s = sessions.get(`b:${id}`);
    if (!s) return;
    if (listening) s.addListener(userId).catch((e) => console.warn('feed offer failed', e));
    else s.removeListener(userId);
  });
  socket.on('feed:signal', ({ id, from, data }) => {
    const b = sessions.get(`b:${id}`);
    if (b) { b.signal(from, data).catch(() => {}); return; }
    sessions.get(`f:${id}`)?.signal(data).catch((e) => console.warn('feed answer failed', e));
  });
  socket.on('feed:ended', ({ id }) => {
    const s = sessions.get(`f:${id}`);
    if (s) { s.stop({ silent: true }); toast('A feed you were listening to ended'); }
  });
  // After a reconnect the server has forgotten us: re-join music rooms, re-tune feeds, and
  // restart our own broadcasts (feed ids change, so listeners re-tune from the sidebar).
  socket.on('init', async () => {
    for (const s of [...sessions.values()]) {
      if (!s?.key) continue;
      if (s.kind === 'music') {
        try { const { snapshot } = await call('mod:join', { id: s.id }); s.engine.reset(snapshot); } catch { s.engine.destroy(); opHandlers.delete(s.id); sessions.delete(s.key); }
      } else if (s.kind === 'listen') {
        s.stop({ silent: true });
      } else if (s.kind === 'broadcast') {
        s.stop({ silent: true });
      }
    }
    changed();
  });
  on('feeds', () => {
    // A feed we were listening to vanished from the list (e.g. the broadcaster dropped).
    for (const s of [...sessions.values()]) if (s?.kind === 'listen' && !state.feeds.some((f) => f.id === s.id)) s.stop({ silent: true });
  });
}
