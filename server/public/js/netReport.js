/**
 * Direct links for NET//WATCH.
 *
 * Voice, video, the Arcade's game stream and live feeds go straight from one computer to another
 * (WebRTC), so the server never sees them. While someone has NET//WATCH open, the server says so
 * ('net:watch'), and this file reports this app's direct links every two seconds: what kind
 * (voice / arcade / feed), with whom, which media (audio, video, data) and bytes per second.
 * Never the content: these numbers come from the browser's own connection statistics.
 */

const pcs = new Map(); // RTCPeerConnection -> { tag, peer, prev }
let timer = null;
let socket = null;

/** Called wherever Campfire makes a peer connection. peer: the other person's user id. */
export function trackPc(pc, tag, peer) {
  pcs.set(pc, { tag, peer: Number.isInteger(peer) ? peer : null, prev: null });
}

export function initNetReport(s) {
  socket = s;
  s.on('net:watch', ({ on }) => {
    clearInterval(timer);
    timer = on ? setInterval(report, 2000) : null;
    for (const m of pcs.values()) m.prev = null;
  });
  s.on('disconnect', () => { clearInterval(timer); timer = null; });
}

async function report() {
  const flows = [];
  for (const [pc, m] of pcs) {
    if (pc.connectionState === 'closed' || pc.signalingState === 'closed') { pcs.delete(pc); continue; }
    if (pc.connectionState !== 'connected') continue;
    let st;
    try { st = await pc.getStats(); } catch { continue; }
    let pair = null;
    st.forEach((r) => { if (r.type === 'transport' && r.selectedCandidatePairId) pair ??= st.get(r.selectedCandidatePairId); });
    if (!pair) st.forEach((r) => { if (r.type === 'candidate-pair' && r.nominated && r.state === 'succeeded') pair ??= r; });
    if (!pair) continue;
    const media = {};
    st.forEach((r) => {
      if ((r.type === 'outbound-rtp' || r.type === 'inbound-rtp') && r.kind) media[r.kind] = (media[r.kind] ?? 0) + (r.bytesSent ?? r.bytesReceived ?? 0);
      if (r.type === 'data-channel') media.data = (media.data ?? 0) + (r.bytesSent ?? 0) + (r.bytesReceived ?? 0);
    });
    const now = performance.now(), sent = pair.bytesSent ?? 0, recv = pair.bytesReceived ?? 0;
    if (m.prev) {
      const dt = Math.max(0.2, (now - m.prev.t) / 1000);
      flows.push({
        tag: m.tag,
        peer: m.peer,
        rip: st.get(pair.remoteCandidateId)?.address ?? null,
        up: Math.max(0, (sent - m.prev.sent) / dt),
        down: Math.max(0, (recv - m.prev.recv) / dt),
        kinds: Object.keys(media).filter((k) => media[k] > (m.prev.media[k] ?? 0)),
      });
    }
    m.prev = { t: now, sent, recv, media };
  }
  if (flows.length && socket?.connected) socket.emit('net:report', { flows });
}
