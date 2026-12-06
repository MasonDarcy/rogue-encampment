/**
 * Desktop audio for streaming, minus Campfire's own sound (so friends don't hear their voices
 * come back). Needs the desktop app's loopback helper (Windows 10 2004+); returns null when it
 * isn't available, and the caller falls back to ordinary system-audio capture.
 */
export async function cleanDesktopAudio() {
  if (!window.desktop?.loopbackStart) return null;
  // Windows fixes which processes count as "Campfire" when capture starts, and Chromium only
  // launches its audio process once something plays. So get our audio output running first.
  const ac = new AudioContext({ sampleRate: 48000, latencyHint: 'interactive' });
  await ac.resume().catch(() => {});
  const keepAlive = new ConstantSourceNode(ac, { offset: 0 });
  keepAlive.connect(ac.destination);
  keepAlive.start();
  await new Promise((r) => setTimeout(r, 150));
  const res = await window.desktop.loopbackStart().catch(() => null);
  if (!res?.ok) { ac.close().catch(() => {}); return null; }
  await ac.audioWorklet.addModule('/js/pcm-worklet.js');
  const node = new AudioWorkletNode(ac, 'pcm-player', { numberOfInputs: 0, outputChannelCount: [2] });
  const dest = ac.createMediaStreamDestination();
  dest.channelCount = 2;
  node.connect(dest);
  // The pipe can split a frame (8 bytes: two floats) across chunks: carry the remainder over.
  let rest = new Uint8Array(0);
  const off = window.desktop.onLoopbackData((chunk) => {
    let bytes = chunk instanceof Uint8Array ? chunk : new Uint8Array(chunk);
    if (rest.length) { const joined = new Uint8Array(rest.length + bytes.length); joined.set(rest); joined.set(bytes, rest.length); bytes = joined; }
    const usable = bytes.length - (bytes.length % 8);
    rest = bytes.slice(usable);
    if (!usable) return;
    const f = new Float32Array(usable >> 2);
    new Uint8Array(f.buffer).set(bytes.subarray(0, usable));
    node.port.postMessage(f, [f.buffer]);
  });
  const track = dest.stream.getAudioTracks()[0];
  let stopped = false;
  const cleanup = () => {
    if (stopped) return;
    stopped = true;
    off();
    window.desktop.loopbackStop().catch(() => {});
    node.disconnect();
    ac.close().catch(() => {});
  };
  const stop = track.stop.bind(track);
  track.stop = () => { stop(); cleanup(); };
  track.contentHint = 'music';
  return track;
}
