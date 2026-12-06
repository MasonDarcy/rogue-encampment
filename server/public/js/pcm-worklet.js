/**
 * Plays raw 48 kHz stereo float32 PCM pushed in from the page (the desktop app's loopback
 * helper). A small ring buffer: kept short so the stream stays live, never stuck behind.
 */
const SIZE = 48000; // 1 s per channel
const TARGET = 2400; // aim for ~50 ms queued
const MAX = 9600; // past ~200 ms behind, skip ahead

class PcmPlayer extends AudioWorkletProcessor {
  constructor() {
    super();
    this.l = new Float32Array(SIZE);
    this.r = new Float32Array(SIZE);
    this.w = 0;
    this.rd = 0;
    this.filled = 0;
    this.started = false;
    this.port.onmessage = (e) => {
      const f = e.data; // interleaved stereo
      for (let i = 0; i + 1 < f.length; i += 2) {
        this.l[this.w] = f[i];
        this.r[this.w] = f[i + 1];
        this.w = (this.w + 1) % SIZE;
      }
      this.filled = Math.min(SIZE, this.filled + (f.length >> 1));
      if (this.filled > MAX) { const skip = this.filled - TARGET; this.rd = (this.rd + skip) % SIZE; this.filled -= skip; }
    };
  }

  process(_inputs, outputs) {
    const [L, R] = outputs[0];
    const n = L.length;
    if (!this.started && this.filled < TARGET) return true;
    this.started = true;
    for (let i = 0; i < n; i++) {
      if (this.filled > 0) {
        L[i] = this.l[this.rd];
        if (R) R[i] = this.r[this.rd];
        this.rd = (this.rd + 1) % SIZE;
        this.filled--;
      } else { L[i] = 0; if (R) R[i] = 0; }
    }
    if (this.filled === 0) this.started = false; // underrun: rebuild a little cushion
    return true;
  }
}
registerProcessor('pcm-player', PcmPlayer);
