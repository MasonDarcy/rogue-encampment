// Radix-2 FFT for real signals: a JavaScript port of engine/src/Fft.cpp.
// Buffers are Float32Array, like the C++ float storage, so results match the
// native engine closely. No allocation after construction.

export const isPowerOfTwo = (n) => n >= 2 && (n & (n - 1)) === 0;
export function nextPowerOfTwo(n) { let p = 2; while (p < n) p <<= 1; return p; }

export class RealFft {
  constructor(n) {
    if (!isPowerOfTwo(n)) throw new Error("FFT size must be a power of two");
    this.n = n;
    this.re = new Float32Array(n);
    this.im = new Float32Array(n);
    this.twRe = new Float32Array(n / 2);
    this.twIm = new Float32Array(n / 2);
    for (let k = 0; k < n / 2; ++k) {
      const a = -2 * Math.PI * k / n;
      this.twRe[k] = Math.cos(a);
      this.twIm[k] = Math.sin(a);
    }
    let bits = 0;
    while ((1 << bits) < n) ++bits;
    this.bitrev = new Uint32Array(n);
    for (let i = 0; i < n; ++i) {
      let r = 0;
      for (let b = 0; b < bits; ++b) if (i & (1 << b)) r |= 1 << (bits - 1 - b);
      this.bitrev[i] = r;
    }
  }

  transform(inverse) {
    const { n, re, im, twRe, twIm, bitrev } = this;
    for (let i = 0; i < n; ++i) {
      const j = bitrev[i];
      if (i < j) {
        let t = re[i]; re[i] = re[j]; re[j] = t;
        t = im[i]; im[i] = im[j]; im[j] = t;
      }
    }
    const sign = inverse ? -1 : 1;
    for (let len = 2; len <= n; len <<= 1) {
      const half = len >> 1, step = n / len;
      for (let start = 0; start < n; start += len) {
        for (let k = 0; k < half; ++k) {
          const wr = twRe[k * step], wi = sign * twIm[k * step];
          const a = start + k, b = a + half;
          const vr = re[b] * wr - im[b] * wi, vi = re[b] * wi + im[b] * wr;
          const ur = re[a], ui = im[a];
          re[a] = ur + vr; im[a] = ui + vi;
          re[b] = ur - vr; im[b] = ui - vi;
        }
      }
    }
  }

  /** n real samples in; n/2+1 bins out (outRe/outIm). */
  forward(input, outRe, outIm) {
    const { n, re, im } = this;
    for (let i = 0; i < n; ++i) { re[i] = input[i]; im[i] = 0; }
    this.transform(false);
    for (let k = 0; k <= n / 2; ++k) { outRe[k] = re[k]; outIm[k] = im[k]; }
  }

  /** n/2+1 bins in; n real samples out, scaled by 1/n. */
  inverse(inRe, inIm, out) {
    const { n, re, im } = this;
    for (let k = 0; k <= n / 2; ++k) { re[k] = inRe[k]; im[k] = inIm[k]; }
    for (let k = n / 2 + 1; k < n; ++k) { re[k] = inRe[n - k]; im[k] = -inIm[n - k]; }
    this.transform(true);
    const scale = Math.fround(1 / n);
    for (let i = 0; i < n; ++i) out[i] = re[i] * scale;
  }
}
