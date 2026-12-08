/**
 * Synthesized game sounds.
 *
 * Everything is generated with the Web Audio API rather than loaded from files:
 * no binary assets, nothing to fetch, and the timbre can be driven by the data —
 * a 108 mph barrel genuinely cracks harder than a 71 mph flare.
 *
 * Browsers refuse to start audio without a user gesture, so the context is
 * created lazily on the first unmute. That makes the toggle itself the gesture,
 * which is also the polite default: nothing makes noise until asked.
 */

type Sound =
  | 'crack'
  | 'mitt'
  | 'glove'
  | 'bounce'
  /** Lifting a tile off the rack. */
  | 'tile-lift'
  /** Setting a tile down on a square. */
  | 'tile-set'
  /** A word accepted. `intensity` carries how well it scored. */
  | 'word-good'
  /** A move refused. */
  | 'word-bad'
  /** Tiles turning over as the rack is shuffled. */
  | 'rattle';

export class AudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private enabled = false;
  /** Campfire's mixer level for the table (0..1), on top of on/off. */
  private mixLevel = 1;
  private meter: AnalyserNode | null = null;
  private meterBuf = new Float32Array(256);

  setMixLevel(v: number): void {
    this.mixLevel = v;
    if (this.master && this.enabled) this.master.gain.value = 0.9 * v;
  }

  /** Peak level of what's playing, 0..1, for Campfire's mixer meter. */
  peak(): number {
    if (!this.meter) return 0;
    this.meter.getFloatTimeDomainData(this.meterBuf);
    let m = 0;
    for (const v of this.meterBuf) m = Math.max(m, Math.abs(v));
    return Math.min(1, m);
  }

  /** The rain bed: a looping noise source with its own filter and gain. */
  private rain: {
    source: AudioBufferSourceNode;
    gain: GainNode;
    filter: BiquadFilterNode;
    wobble: OscillatorNode;
    wobbleGain: GainNode;
  } | null = null;

  get isEnabled(): boolean {
    return this.enabled;
  }

  /** Call from a user gesture — creating the context anywhere else is blocked. */
  async setEnabled(on: boolean): Promise<void> {
    this.enabled = on;
    if (!on) {
      if (this.master) this.master.gain.value = 0;
      this.stopRain();
      return;
    }

    if (!this.ctx) {
      const Ctor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!Ctor) {
        this.enabled = false;
        return;
      }
      this.ctx = new Ctor();
      this.master = this.ctx.createGain();
      this.master.connect(this.ctx.destination);
      this.meter = this.ctx.createAnalyser();
      this.meter.fftSize = 256;
      this.master.connect(this.meter);
      this.noise = this.makeNoise(this.ctx);
    }

    // Autoplay policy can leave a fresh context suspended.
    if (this.ctx.state === 'suspended') await this.ctx.resume();
    if (this.master) this.master.gain.value = 0.9 * this.mixLevel;
  }

  /**
   * Rain ambience: filtered noise, held at a level set by how hard it is
   * actually raining at the ballpark.
   *
   * Real rain is broadband noise shaped by what it is falling on, so a lowpass
   * over white noise gets most of the way there. The two refinements that stop
   * it sounding like a hiss are a very slow gain wobble — rain gusts, it does
   * not hold a constant level — and opening the filter as it gets heavier, since
   * heavier rain is brighter as well as louder.
   *
   * @param intensity 0 for dry, 1 for a downpour
   */
  setRain(intensity: number): void {
    const ctx = this.ctx;
    const master = this.master;
    if (!ctx || !master || !this.noise) return;

    const amount = Math.min(1, Math.max(0, intensity));
    const target = this.enabled ? amount * 0.16 : 0;

    if (amount <= 0.001) {
      this.stopRain();
      return;
    }

    if (!this.rain) {
      const source = ctx.createBufferSource();
      source.buffer = this.noise;
      source.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.Q.value = 0.6;

      const gain = ctx.createGain();
      gain.gain.value = 0;

      // Sub-audio oscillator on the gain: the slow swell of a shower.
      const wobble = ctx.createOscillator();
      wobble.type = 'sine';
      wobble.frequency.value = 0.09;
      const wobbleGain = ctx.createGain();
      wobbleGain.gain.value = 0.03;
      wobble.connect(wobbleGain).connect(gain.gain);

      source.connect(filter).connect(gain).connect(master);
      source.start();
      wobble.start();

      this.rain = { source, gain, filter, wobble, wobbleGain };
    }

    const now = ctx.currentTime;
    // Ramp rather than jump, so a weather refresh doesn't click.
    this.rain.gain.gain.cancelScheduledValues(now);
    this.rain.gain.gain.setTargetAtTime(target, now, 1.5);
    this.rain.filter.frequency.setTargetAtTime(900 + amount * 3200, now, 1.5);
    this.rain.wobbleGain.gain.setTargetAtTime(target * 0.35, now, 1.5);
  }

  stopRain(): void {
    const rain = this.rain;
    if (!rain || !this.ctx) return;
    const now = this.ctx.currentTime;
    rain.gain.gain.cancelScheduledValues(now);
    rain.gain.gain.setTargetAtTime(0, now, 0.8);
    // Let the fade finish before tearing the nodes down.
    const nodes = rain;
    this.rain = null;
    setTimeout(() => {
      try {
        nodes.source.stop();
        nodes.wobble.stop();
        nodes.source.disconnect();
        nodes.gain.disconnect();
        nodes.filter.disconnect();
      } catch {
        // Already stopped.
      }
    }, 3000);
  }

  /** One second of white noise, reused as the source for every percussive hit. */
  private makeNoise(ctx: AudioContext): AudioBuffer {
    const buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    return buffer;
  }

  /**
   * @param intensity 0-1, scales level and brightness. For a batted ball this
   * is exit velocity, so weak contact sounds weak.
   */
  play(sound: Sound, intensity = 0.6): void {
    const ctx = this.ctx;
    const master = this.master;
    if (!this.enabled || !ctx || !master || !this.noise) return;
    if (ctx.state !== 'running') return;

    const now = ctx.currentTime;
    const amount = Math.min(1, Math.max(0, intensity));

    switch (sound) {
      case 'crack':
        // Bat on ball: a bright noise transient for the crack, plus a low sine
        // for the body of the hit. Harder contact is louder and brighter.
        this.burst(now, {
          type: 'bandpass',
          frequency: 1500 + amount * 2200,
          q: 1.4,
          gain: 0.35 + amount * 0.45,
          decay: 0.09 + amount * 0.05,
        });
        this.tone(now, {
          frequency: 150 + amount * 90,
          gain: 0.28 + amount * 0.2,
          decay: 0.11,
        });
        break;

      case 'mitt':
        // Catcher receiving: a dry, low pop with almost no ring.
        this.burst(now, {
          type: 'lowpass',
          frequency: 700 + amount * 500,
          q: 0.8,
          gain: 0.3 + amount * 0.25,
          decay: 0.045,
        });
        this.tone(now, { frequency: 110, gain: 0.16, decay: 0.05 });
        break;

      case 'glove':
        // Fielder's catch: softer and slightly more open than the mitt.
        this.burst(now, {
          type: 'bandpass',
          frequency: 900,
          q: 0.9,
          gain: 0.3,
          decay: 0.07,
        });
        break;

      case 'bounce':
        // Ball meeting dirt or grass: dull, quiet, quickly gone.
        this.burst(now, {
          type: 'lowpass',
          frequency: 380,
          q: 0.7,
          gain: 0.22,
          decay: 0.1,
        });
        break;

      /*
       * The board sounds are all wood: short, dry and quiet. A tile is a small
       * piece of maple, so these are filtered noise bursts with fast decays rather
       * than tones — a pitched blip sounds like a user interface, and this should
       * sound like a table.
       */
      case 'tile-lift':
        this.burst(now, {
          type: 'bandpass',
          frequency: 2600,
          q: 2.4,
          gain: 0.14 * amount,
          decay: 0.05,
        });
        break;

      case 'tile-set': {
        // Two layers: the click of the tile face, and a low knock from the board
        // underneath it. Either alone sounds thin.
        this.burst(now, {
          type: 'bandpass',
          frequency: 1500,
          q: 1.6,
          gain: 0.26 * amount,
          decay: 0.07,
        });
        const knock = ctx.createOscillator();
        knock.type = 'triangle';
        knock.frequency.setValueAtTime(190, now);
        knock.frequency.exponentialRampToValueAtTime(92, now + 0.08);
        const knockGain = ctx.createGain();
        knockGain.gain.setValueAtTime(0.14 * amount, now);
        knockGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);
        knock.connect(knockGain).connect(master);
        knock.start(now);
        knock.stop(now + 0.12);
        break;
      }

      case 'word-good': {
        /*
         * A rising arpeggio whose length grows with the score, so a seven-tile
         * bingo sounds like more than a two-letter connector without needing a
         * second sound.
         */
        const root = 392; // G4
        const steps = [0, 4, 7, 11];
        const notes = 2 + Math.round(amount * 2);
        for (let i = 0; i < notes; i++) {
          const at = now + i * 0.07;
          const osc = ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.value = root * 2 ** ((steps[i] ?? 12) / 12);
          const gain = ctx.createGain();
          gain.gain.setValueAtTime(0, at);
          gain.gain.linearRampToValueAtTime(0.1, at + 0.012);
          gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.26);
          osc.connect(gain).connect(master);
          osc.start(at);
          osc.stop(at + 0.3);
        }
        break;
      }

      case 'word-bad': {
        // Not a buzzer. A refusal should be a shake of the head.
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(196, now);
        osc.frequency.linearRampToValueAtTime(165, now + 0.16);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
        osc.connect(gain).connect(master);
        osc.start(now);
        osc.stop(now + 0.22);
        break;
      }

      case 'rattle':
        // Seven overlapping clicks: a handful of tiles turning over.
        for (let i = 0; i < 7; i++) {
          this.burst(now + i * 0.024, {
            type: 'bandpass',
            frequency: 1800 + i * 260,
            q: 3,
            gain: 0.09,
            decay: 0.05,
          });
        }
        break;
    }
  }

  /** Filtered noise with an exponential decay. */
  private burst(
    at: number,
    opts: { type: BiquadFilterType; frequency: number; q: number; gain: number; decay: number },
  ): void {
    const ctx = this.ctx;
    if (!ctx || !this.master || !this.noise) return;

    const src = ctx.createBufferSource();
    src.buffer = this.noise;

    const filter = ctx.createBiquadFilter();
    filter.type = opts.type;
    filter.frequency.value = opts.frequency;
    filter.Q.value = opts.q;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(opts.gain, at);
    // exponentialRamp cannot reach zero, so decay to a floor and stop.
    gain.gain.exponentialRampToValueAtTime(0.0001, at + opts.decay);

    src.connect(filter).connect(gain).connect(this.master);
    src.start(at);
    src.stop(at + opts.decay + 0.02);
  }

  /** A short decaying sine, for the low body of an impact. */
  private tone(
    at: number,
    opts: { frequency: number; gain: number; decay: number },
  ): void {
    const ctx = this.ctx;
    if (!ctx || !this.master) return;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(opts.frequency, at);
    // A slight downward bend reads as an impact rather than a musical note.
    osc.frequency.exponentialRampToValueAtTime(opts.frequency * 0.6, at + opts.decay);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(opts.gain, at);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + opts.decay);

    osc.connect(gain).connect(this.master);
    osc.start(at);
    osc.stop(at + opts.decay + 0.02);
  }
}

export const audio = new AudioEngine();
