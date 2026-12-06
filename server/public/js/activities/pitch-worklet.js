/**
 * A small real-time pitch shifter (AudioWorklet), so pitch can move independently of speed.
 *
 * Classic two-tap granular method: the input goes into a ring buffer and is read back by two
 * heads whose delay sweeps up or down (reading faster or slower than it's written = higher or
 * lower pitch). The heads are half a window apart and cross-fade with sin² windows that always
 * sum to 1, so each head is silent at the moment it jumps back.
 */
const WINDOW = 2048; // ~46 ms at 44.1 kHz: a good compromise between smearing and warble
const SIZE = 1 << 14;

class PitchShifter extends AudioWorkletProcessor {
  static get parameterDescriptors() {
    return [{ name: 'ratio', defaultValue: 1, minValue: 0.25, maxValue: 4, automationRate: 'k-rate' }];
  }

  constructor() {
    super();
    this.buf = [];
    this.w = 0;
    this.phase = 0;
  }

  process(inputs, outputs, params) {
    const input = inputs[0];
    const output = outputs[0];
    const ratio = params.ratio[0];
    const n = output[0]?.length ?? 128;
    if (!input.length) return true;
    // Bypass at (nearly) 1: two taps at different delays would otherwise colour the sound.
    if (Math.abs(ratio - 1) < 0.001) {
      for (let c = 0; c < output.length; c++) output[c].set(input[c] ?? input[0]);
      return true;
    }
    while (this.buf.length < output.length) this.buf.push(new Float32Array(SIZE));
    const step = (1 - ratio) / WINDOW;
    let w = this.w, phase = this.phase;
    for (let i = 0; i < n; i++) {
      phase += step;
      phase -= Math.floor(phase);
      const p2 = (phase + 0.5) % 1;
      const g1 = Math.sin(Math.PI * phase) ** 2;
      const g2 = 1 - g1;
      const d1 = phase * WINDOW + 1, d2 = p2 * WINDOW + 1;
      for (let c = 0; c < output.length; c++) {
        const b = this.buf[c];
        b[w] = (input[c] ?? input[0])[i];
        output[c][i] = read(b, w - d1) * g1 + read(b, w - d2) * g2;
      }
      w = (w + 1) & (SIZE - 1);
    }
    this.w = w;
    this.phase = phase;
    return true;
  }
}

function read(b, pos) {
  const p = pos < 0 ? pos + SIZE : pos;
  const i = Math.floor(p);
  const f = p - i;
  return b[i & (SIZE - 1)] * (1 - f) + b[(i + 1) & (SIZE - 1)] * f;
}

registerProcessor('pitch-shifter', PitchShifter);
