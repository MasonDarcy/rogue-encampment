import { cleanDesktopAudio } from './loopback.js';
import { settings, saveSettings } from './settings.js';
import { sounds } from './sounds.js';
import { sleep } from './util.js';
import { trackPc } from './netReport.js';

/**
 * Voice/video engine: a full WebRTC mesh between everyone in a voice channel.
 * Over ZeroTier every peer has a directly routable address, so no STUN/TURN is needed.
 *
 * Tracks per peer connection:
 *   mic     - always sent (enabled/disabled for mute, PTT and voice activity)
 *   cam     - sent to everyone while the camera is on
 *   screenV/screenA - sent ONLY to peers who clicked "Watch Stream" (saves upload bandwidth)
 */

export const STREAM_QUALITIES = {
  '720p30': { label: '720p 30fps', w: 1280, h: 720, fps: 30, bitrate: 2_500_000 },
  '720p60': { label: '720p 60fps', w: 1280, h: 720, fps: 60, bitrate: 4_000_000 },
  '1080p30': { label: '1080p 30fps', w: 1920, h: 1080, fps: 30, bitrate: 4_500_000 },
  '1080p60': { label: '1080p 60fps', w: 1920, h: 1080, fps: 60, bitrate: 8_000_000 },
  '1440p60': { label: '1440p 60fps', w: 2560, h: 1440, fps: 60, bitrate: 14_000_000 },
  source: { label: 'Source (native)', w: 3840, h: 2160, fps: 60, bitrate: 20_000_000 },
};

const MIC_BITRATE = 96_000;
const CAM_BITRATE = 1_500_000;

async function applyEncoding(sender, { maxBitrate, maxFramerate, degradation, priority }) {
  for (let i = 0; i < 40; i++) {
    if (!sender.track) return;
    const p = sender.getParameters();
    if (p.encodings?.length) {
      const e = p.encodings[0];
      if (maxBitrate) e.maxBitrate = maxBitrate;
      if (maxFramerate) e.maxFramerate = maxFramerate;
      if (priority) { e.priority = priority; e.networkPriority = priority; }
      if (degradation) p.degradationPreference = degradation;
      try { await sender.setParameters(p); } catch (err) { console.warn('setParameters failed', err); }
      return;
    }
    await sleep(250); // encodings appear once negotiation completes
  }
}

class Peer {
  constructor(engine, userId) {
    this.engine = engine;
    this.userId = userId;
    this.polite = engine.myId < userId; // "perfect negotiation" roles
    this.makingOffer = false;
    this.ignoreOffer = false;
    this.senders = { mic: null, cam: null, screenV: null, screenA: null };
    this.pc = new RTCPeerConnection({ iceServers: [], bundlePolicy: 'max-bundle' });
    trackPc(this.pc, 'voice', userId);

    this.pc.onnegotiationneeded = async () => {
      try {
        this.makingOffer = true;
        await this.pc.setLocalDescription();
        this.signal({ description: this.pc.localDescription });
      } catch (e) {
        console.warn('negotiation failed', e);
      } finally {
        this.makingOffer = false;
      }
    };
    this.pc.onicecandidate = ({ candidate }) => { if (candidate) this.signal({ candidate }); };
    this.pc.ontrack = (ev) => engine.handleRemoteTrack(userId, ev);
    this.pc.onconnectionstatechange = () => {
      const st = this.pc.connectionState;
      if (st === 'failed') this.pc.restartIce();
      engine.emit('peer-state', { userId, state: st });
    };
  }

  signal(data) {
    this.engine.socket.emit('voice:signal', { to: this.userId, data: JSON.parse(JSON.stringify(data)) });
  }

  async onSignal({ description, candidate }) {
    const pc = this.pc;
    try {
      if (description) {
        const collision = description.type === 'offer' && (this.makingOffer || pc.signalingState !== 'stable');
        this.ignoreOffer = !this.polite && collision;
        if (this.ignoreOffer) return;
        await pc.setRemoteDescription(description);
        if (description.type === 'offer') {
          await pc.setLocalDescription();
          this.signal({ description: pc.localDescription });
        }
      } else if (candidate) {
        try { await pc.addIceCandidate(candidate); } catch (e) { if (!this.ignoreOffer) throw e; }
      }
    } catch (e) {
      console.warn('signal handling failed', e);
    }
  }

  setTrack(kind, track, stream) {
    const s = this.senders[kind];
    if (track && s) { s.replaceTrack(track); return s; }
    if (track && !s) { this.senders[kind] = this.pc.addTrack(track, stream); return this.senders[kind]; }
    if (!track && s) {
      try { this.pc.removeTrack(s); } catch { /* closed */ }
      this.senders[kind] = null;
    }
    return null;
  }

  close() {
    try { this.pc.close(); } catch { /* ignore */ }
  }
}

export class VoiceEngine extends EventTarget {
  constructor({ socket, getMyId, getVoiceState }) {
    super();
    this.socket = socket;
    this.getMyId = getMyId;
    this.getVoiceState = getVoiceState; // userId -> server voice state
    this.channelId = null;
    this.status = 'idle'; // idle | connecting | connected
    this.peers = new Map();
    this.remoteStreams = new Map(); // userId -> Map(streamId -> MediaStream)
    this.remoteAudio = new Map(); // trackId -> { userId, streamId, el, source, gain, analyser, kind }
    this.micStream = null;
    this.micTrack = null;
    this.camStream = null;
    this.screenStream = null;
    this.screenQuality = null;
    this.viewers = new Set(); // users watching my screen
    this.watching = new Set(); // users whose screen I watch
    this.muted = false;
    this.deafened = false;
    this.pttActive = false;
    this.vadActive = false;
    this.localLevel = -100;
    this.speaking = new Set();
    this.pttReleaseTimer = 0;
    this.lastAboveThreshold = 0;
    this.rejoinChannel = null;

    this.ctx = new AudioContext({ latencyHint: 'interactive' });
    this.master = this.ctx.createGain();
    this.master.gain.value = settings.outputVolume;
    this.master.connect(this.ctx.destination);
    this.applyOutputDevice();

    socket.on('voice:peer-joined', ({ userId, channelId }) => {
      if (channelId !== this.channelId || userId === this.myId) return;
      this.ensurePeer(userId);
      sounds.join();
    });
    socket.on('voice:peer-left', ({ userId, channelId }) => {
      if (channelId !== this.channelId) return;
      this.closePeer(userId);
      sounds.leave();
    });
    socket.on('voice:signal', ({ from, data }) => {
      if (!this.channelId) return;
      const st = this.getVoiceState(from);
      const peer = this.peers.get(from) ?? (st?.channelId === this.channelId ? this.ensurePeer(from) : null);
      peer?.onSignal(data);
    });
    socket.on('stream:viewer', ({ viewerId, watching }) => {
      const peer = this.peers.get(viewerId);
      if (!peer) return;
      if (watching && this.screenStream) {
        this.viewers.add(viewerId);
        this.sendScreenTo(peer);
      } else {
        this.viewers.delete(viewerId);
        peer.setTrack('screenV', null);
        peer.setTrack('screenA', null);
      }
      this.emit('change');
    });
    socket.on('voice:kicked', () => this.cleanup({ notifyServer: false, keepRejoin: false }));
    socket.on('disconnect', () => {
      if (this.channelId) {
        this.rejoinChannel = this.channelId;
        this.cleanup({ notifyServer: false, keepRejoin: true });
      }
    });

    setInterval(() => this.tickLevels(), 50);
  }

  get myId() { return this.getMyId(); }
  emit(type, detail) { this.dispatchEvent(new CustomEvent(type, { detail })); }

  // ---------------- local media ----------------

  micConstraints() {
    return {
      deviceId: settings.inputDevice ? { exact: settings.inputDevice } : undefined,
      echoCancellation: settings.echoCancellation,
      noiseSuppression: settings.noiseSuppression,
      autoGainControl: settings.autoGainControl,
      channelCount: 1,
      sampleRate: 48000,
    };
  }

  async acquireMic() {
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: this.micConstraints() });
    } catch (e) {
      if (settings.inputDevice && (e.name === 'OverconstrainedError' || e.name === 'NotFoundError')) {
        stream = await navigator.mediaDevices.getUserMedia({ audio: { ...this.micConstraints(), deviceId: undefined } });
      } else throw e;
    }
    const track = stream.getAudioTracks()[0];
    track.contentHint = 'speech';
    if (this.micSource) this.micSource.disconnect();
    this.micAnalyser ??= Object.assign(this.ctx.createAnalyser(), { fftSize: 1024 });
    this.micSource = this.ctx.createMediaStreamSource(stream);
    this.micSource.connect(this.micAnalyser);
    // The raw track feeds the level meter/VAD and must stay enabled; peers get a clone that we
    // enable/disable for mute, PTT and voice activity (a disabled track outputs pure silence).
    const sendTrack = track.clone();
    const oldStreams = [this.micStream, this.micSendStream];
    this.micStream = stream;
    this.micSendStream = new MediaStream([sendTrack]);
    this.micTrack = sendTrack;
    track.onended = () => this.emit('error', { message: 'Microphone disconnected' });
    for (const peer of this.peers.values()) {
      const s = peer.setTrack('mic', sendTrack, this.micSendStream);
      if (s) applyEncoding(s, { maxBitrate: MIC_BITRATE, priority: 'high' });
    }
    for (const old of oldStreams) old?.getTracks().forEach((t) => t.stop());
    this.updateTransmit();
  }

  /** Re-acquire the mic after device/processing settings change. */
  async restartMic() {
    if (this.micStream) await this.acquireMic();
  }

  async applyOutputDevice() {
    const id = settings.outputDevice || '';
    if (typeof this.ctx.setSinkId === 'function') {
      try { await this.ctx.setSinkId(id); } catch (e) { console.warn('setSinkId failed', e); }
    }
  }

  setOutputVolume(v) {
    this.master.gain.value = this.deafened ? 0 : v;
  }

  // ---------------- channel lifecycle ----------------

  /** Join a voice channel. watchOnly: just watch and listen (phones): no microphone, muted. */
  async join(channelId, { watchOnly = false } = {}) {
    if (this.channelId === channelId && this.status !== 'idle') return;
    if (this.channelId) this.leave({ silent: true });
    this.ctx.resume();
    this.status = 'connecting';
    this.channelId = channelId;
    this.emit('change');
    try {
      if (watchOnly) this.muted = true;
      else if (!this.micStream) await this.acquireMic();
    } catch (e) {
      this.emit('error', { message: `Microphone unavailable (${e.name}). You're joining muted.` });
      this.muted = true;
    }
    const res = await new Promise((resolve) =>
      this.socket.timeout(10000).emit('voice:join', { channelId, muted: this.muted, deafened: this.deafened }, (err, r) => resolve(err ? { error: 'Timed out' } : r)));
    if (this.channelId !== channelId) return; // user switched again meanwhile
    if (res?.error) {
      this.cleanup({ notifyServer: false });
      this.emit('error', { message: res.error });
      return;
    }
    this.status = 'connected';
    for (const uid of res.peers) this.ensurePeer(uid);
    sounds.selfJoin();
    this.updateTransmit();
    this.emit('change');
  }

  leave({ silent = false } = {}) {
    if (!this.channelId) return;
    this.cleanup({ notifyServer: true });
    if (!silent) sounds.selfLeave();
  }

  cleanup({ notifyServer, keepRejoin = false }) {
    if (notifyServer) this.socket.emit('voice:leave');
    for (const uid of [...this.peers.keys()]) this.closePeer(uid);
    if (!keepRejoin) {
      this.stopScreen({ silent: true, publish: false });
      this.stopCamera({ publish: false });
      this.micStream?.getTracks().forEach((t) => t.stop());
      this.micSendStream?.getTracks().forEach((t) => t.stop());
      this.micStream = null;
      this.micSendStream = null;
      this.micTrack = null;
      this.micSource?.disconnect();
      this.micSource = null;
      this.rejoinChannel = null;
    }
    this.channelId = null;
    this.status = 'idle';
    this.viewers.clear();
    this.watching.clear();
    this.speaking.clear();
    this.emit('speaking');
    this.emit('change');
  }

  /** Called after the socket reconnects. */
  async rejoin() {
    const ch = this.rejoinChannel;
    this.rejoinChannel = null;
    if (!ch) return;
    // Screen/camera were kept alive during the outage; re-announce them after joining.
    await this.join(ch);
    this.publishState();
  }

  ensurePeer(userId) {
    let peer = this.peers.get(userId);
    if (peer) return peer;
    peer = new Peer(this, userId);
    this.peers.set(userId, peer);
    if (this.micTrack) {
      const s = peer.setTrack('mic', this.micTrack, this.micSendStream);
      applyEncoding(s, { maxBitrate: MIC_BITRATE, priority: 'high' });
    }
    if (this.camStream) {
      const s = peer.setTrack('cam', this.camStream.getVideoTracks()[0], this.camStream);
      applyEncoding(s, { maxBitrate: CAM_BITRATE });
    }
    this.emit('change');
    return peer;
  }

  closePeer(userId) {
    this.peers.get(userId)?.close();
    this.peers.delete(userId);
    this.viewers.delete(userId);
    this.watching.delete(userId);
    for (const [trackId, a] of this.remoteAudio) if (a.userId === userId) this.detachAudio(trackId);
    this.remoteStreams.delete(userId);
    if (this.speaking.delete(userId)) this.emit('speaking');
    this.emit('streams');
    this.emit('change');
  }

  publishState() {
    if (!this.channelId) return;
    this.socket.emit('voice:state', {
      muted: this.muted,
      deafened: this.deafened,
      camera: this.camStream?.id ?? null,
      screen: this.screenStream?.id ?? null,
    });
  }

  // ---------------- mute / deafen / PTT ----------------

  setMuted(muted) {
    if (this.deafened && !muted) this.deafened = false; // unmuting also undeafens (like Discord)
    this.muted = muted;
    muted ? sounds.mute() : sounds.unmute();
    this.setOutputVolume(settings.outputVolume);
    this.updateTransmit();
    this.publishState();
    this.emit('change');
  }

  toggleMute() { this.setMuted(!(this.muted || this.deafened)); }

  setDeafened(deafened) {
    this.deafened = deafened;
    deafened ? sounds.deafen() : sounds.undeafen();
    this.setOutputVolume(settings.outputVolume);
    this.updateTransmit();
    this.publishState();
    this.emit('change');
  }

  toggleDeafen() { this.setDeafened(!this.deafened); }

  setPtt(down) {
    clearTimeout(this.pttReleaseTimer);
    // Chime only for real transitions in a call (held keys repeat "down"; a quick re-press
    // inside the release delay never let go).
    const audible = () => this.channelId && settings.inputMode === 'ptt' && !this.muted && !this.deafened;
    if (down) {
      if (!this.pttActive && audible()) sounds.pttOn();
      this.pttActive = true;
      this.updateTransmit();
    } else {
      this.pttReleaseTimer = setTimeout(() => {
        if (this.pttActive && audible()) sounds.pttOff();
        this.pttActive = false;
        this.updateTransmit();
      }, settings.pttReleaseDelay);
    }
  }

  get transmitting() {
    if (this.muted || this.deafened || !this.micTrack) return false;
    return settings.inputMode === 'ptt' ? this.pttActive : this.vadActive;
  }

  updateTransmit() {
    const on = this.transmitting;
    if (this.micTrack && this.micTrack.enabled !== on) this.micTrack.enabled = on;
  }

  // ---------------- levels / speaking detection ----------------

  static rmsDb(analyser, buf) {
    analyser.getFloatTimeDomainData(buf);
    let sum = 0;
    for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
    const rms = Math.sqrt(sum / buf.length);
    return rms > 0 ? Math.max(-100, 20 * Math.log10(rms)) : -100;
  }

  tickLevels() {
    this._buf ??= new Float32Array(1024);
    let changed = false;
    const setSpeaking = (uid, on) => {
      if (on && !this.speaking.has(uid)) { this.speaking.add(uid); changed = true; }
      else if (!on && this.speaking.has(uid)) { this.speaking.delete(uid); changed = true; }
    };

    if (this.micAnalyser && this.micStream) {
      this.localLevel = VoiceEngine.rmsDb(this.micAnalyser, this._buf);
      const now = performance.now();
      if (this.localLevel > settings.vadThreshold) this.lastAboveThreshold = now;
      const vad = now - this.lastAboveThreshold < 350;
      if (vad !== this.vadActive) { this.vadActive = vad; this.updateTransmit(); }
      if (this.channelId) setSpeaking(this.myId, this.transmitting && vad);
    } else {
      this.localLevel = -100;
    }

    const perUser = new Map();
    for (const a of this.remoteAudio.values()) {
      if (a.kind !== 'voice') continue;
      const db = VoiceEngine.rmsDb(a.analyser, this._buf);
      perUser.set(a.userId, Math.max(perUser.get(a.userId) ?? -100, db));
    }
    for (const uid of this.peers.keys()) {
      const muted = settings.localMutes[uid] || this.deafened;
      setSpeaking(uid, !muted && (perUser.get(uid) ?? -100) > -55);
    }
    if (changed) this.emit('speaking');
  }

  // ---------------- remote media ----------------

  handleRemoteTrack(userId, ev) {
    const stream = ev.streams[0] ?? new MediaStream([ev.track]);
    if (!this.remoteStreams.has(userId)) this.remoteStreams.set(userId, new Map());
    const streams = this.remoteStreams.get(userId);
    streams.set(stream.id, stream);
    if (ev.track.kind === 'audio') this.attachAudio(userId, stream.id, ev.track);
    stream.onremovetrack = (e) => {
      if (e.track.kind === 'audio') this.detachAudio(e.track.id);
      if (!stream.getTracks().length) streams.delete(stream.id);
      this.emit('streams');
    };
    ev.track.onunmute = () => this.emit('streams');
    this.emit('streams');
  }

  attachAudio(userId, streamId, track) {
    if (this.remoteAudio.has(track.id)) return;
    const ms = new MediaStream([track]);
    // Chrome only pulls remote WebRTC audio into WebAudio if it is also attached to a media element.
    const el = new Audio();
    el.muted = true;
    el.srcObject = ms;
    el.play().catch(() => {});
    const source = this.ctx.createMediaStreamSource(ms);
    const gain = this.ctx.createGain();
    const analyser = Object.assign(this.ctx.createAnalyser(), { fftSize: 1024 });
    const kind = this.getVoiceState(userId)?.screen === streamId ? 'stream' : 'voice';
    source.connect(gain).connect(this.master);
    source.connect(analyser);
    this.remoteAudio.set(track.id, { userId, streamId, el, source, gain, analyser, kind });
    this.applyVolumes();
  }

  detachAudio(trackId) {
    const a = this.remoteAudio.get(trackId);
    if (!a) return;
    a.source.disconnect();
    a.gain.disconnect();
    a.el.srcObject = null;
    this.remoteAudio.delete(trackId);
  }

  applyVolumes() {
    for (const a of this.remoteAudio.values()) {
      // Re-check the kind in case the voice state arrived after the track.
      a.kind = this.getVoiceState(a.userId)?.screen === a.streamId ? 'stream' : 'voice';
      const vols = a.kind === 'stream' ? settings.streamVolumes : settings.userVolumes;
      const muted = a.kind === 'voice' && settings.localMutes[a.userId];
      a.gain.gain.value = muted ? 0 : (vols[a.userId] ?? 1);
    }
  }

  setUserVolume(userId, v) { settings.userVolumes[userId] = v; saveSettings('userVolumes'); this.applyVolumes(); }
  setStreamVolume(userId, v) { settings.streamVolumes[userId] = v; saveSettings('streamVolumes'); this.applyVolumes(); }
  setLocalMute(userId, m) {
    if (m) settings.localMutes[userId] = true; else delete settings.localMutes[userId];
    saveSettings('localMutes');
    this.applyVolumes();
    this.emit('change');
  }

  getRemoteStream(userId, streamId) {
    if (!streamId) return null;
    const s = this.remoteStreams.get(userId)?.get(streamId);
    return s && s.getVideoTracks().length ? s : null;
  }

  // ---------------- camera ----------------

  async startCamera() {
    if (this.camStream || !this.channelId) return;
    const stream = await navigator.mediaDevices.getUserMedia({
      video: {
        deviceId: settings.videoDevice ? { exact: settings.videoDevice } : undefined,
        width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30 },
      },
    });
    this.camStream = stream;
    const track = stream.getVideoTracks()[0];
    track.onended = () => this.stopCamera();
    this.publishState();
    for (const peer of this.peers.values()) {
      const s = peer.setTrack('cam', track, stream);
      applyEncoding(s, { maxBitrate: CAM_BITRATE });
    }
    this.emit('change');
    this.emit('streams');
  }

  stopCamera({ publish = true } = {}) {
    if (!this.camStream) return;
    this.camStream.getTracks().forEach((t) => t.stop());
    this.camStream = null;
    for (const peer of this.peers.values()) peer.setTrack('cam', null);
    if (publish) this.publishState();
    this.emit('change');
    this.emit('streams');
  }

  // ---------------- screen share ----------------

  /**
   * @param {{ quality: string, audio: boolean, sourceId?: string }} opts
   * In the desktop app, sourceId comes from our own picker; in browsers the native picker is shown.
   */
  async startScreen({ quality, audio, sourceId }) {
    if (!this.channelId) return;
    const q = STREAM_QUALITIES[quality] ?? STREAM_QUALITIES['1080p30'];
    // Desktop app: your computer's sound minus Campfire's own (friends' voices), when it can.
    const clean = audio && window.desktop && sourceId ? await cleanDesktopAudio() : null;
    const sysAudio = audio && !clean;
    if (window.desktop && sourceId) await window.desktop.selectSource(sourceId, sysAudio);
    let stream;
    try {
      stream = await navigator.mediaDevices.getDisplayMedia({
      video: { width: { ideal: q.w }, height: { ideal: q.h }, frameRate: { ideal: q.fps, max: q.fps } },
      audio: sysAudio
        ? { echoCancellation: false, noiseSuppression: false, autoGainControl: false, suppressLocalAudioPlayback: false, restrictOwnAudio: true }
        : false,
      systemAudio: sysAudio ? 'include' : 'exclude',
      selfBrowserSurface: 'exclude',
      surfaceSwitching: 'include',
    });
    } catch (e) { clean?.stop(); throw e; }
    if (clean) stream.addTrack(clean);
    if (this.screenStream) this.stopScreen({ silent: true });
    const vt = stream.getVideoTracks()[0];
    vt.contentHint = q.fps >= 60 ? 'motion' : 'detail';
    vt.onended = () => this.stopScreen();
    this.screenStream = stream;
    this.screenQuality = q;
    this.publishState();
    sounds.streamStart();
    this.emit('change');
    this.emit('streams');
  }

  sendScreenTo(peer) {
    if (!this.screenStream) return;
    const q = this.screenQuality;
    const vt = this.screenStream.getVideoTracks()[0];
    const at = this.screenStream.getAudioTracks()[0];
    const s = peer.setTrack('screenV', vt, this.screenStream);
    applyEncoding(s, { maxBitrate: q.bitrate, maxFramerate: q.fps, degradation: q.fps >= 60 ? 'maintain-framerate' : 'maintain-resolution' });
    if (at) {
      const sa = peer.setTrack('screenA', at, this.screenStream);
      applyEncoding(sa, { maxBitrate: 128_000 });
    }
  }

  stopScreen({ silent = false, publish = true } = {}) {
    if (!this.screenStream) return;
    this.screenStream.getTracks().forEach((t) => t.stop());
    this.screenStream = null;
    for (const uid of this.viewers) {
      const peer = this.peers.get(uid);
      peer?.setTrack('screenV', null);
      peer?.setTrack('screenA', null);
    }
    this.viewers.clear();
    if (publish) this.publishState();
    if (!silent) sounds.streamStop();
    this.emit('change');
    this.emit('streams');
  }

  watch(userId) {
    if (this.watching.has(userId)) return;
    this.watching.add(userId);
    this.socket.emit('stream:watch', { userId, watching: true });
    this.emit('change');
  }

  unwatch(userId) {
    if (!this.watching.delete(userId)) return;
    this.socket.emit('stream:watch', { userId, watching: false });
    this.emit('change');
  }

  /** Called whenever server voice states change. */
  onVoiceStates() {
    for (const uid of [...this.watching]) {
      const st = this.getVoiceState(uid);
      if (!st || !st.screen || st.channelId !== this.channelId) this.watching.delete(uid);
    }
    this.applyVolumes();
  }
}
