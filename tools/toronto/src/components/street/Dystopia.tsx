import { useEffect, useRef, useState } from 'react';
import { crunch } from '../../lib/pixelate';
import { FIRES } from './rundown';
import { FEET, H, W } from './scene';

/*
 * What moves on the rundown street (rundown.tsx), for Campfire's Weather tab: people
 * staggering along the pavement, someone pushing a shopping cart of everything they own,
 * now and then a squad of riot police marching through under a flashing light, and the
 * fires burning, smoke rising off them.
 *
 * Each sprite is drawn as SVG and crunched to pixels at half its size, like Jane on the
 * season page's street, then moved along by one animation loop here.
 */

const ART = 2;

/* ── the sprites ─────────────────────────────────────────────────── */

const PW = 64;
const PH = 124;

/**
 * Someone staggering along, hunched in a hoodie, head hanging, arms loose. Four frames: the
 * legs step and the body sways. `coat` and `legs` vary them.
 */
function Shuffler({ frame, coat, legs, skin }: { frame: number; coat: string; legs: string; skin: string }) {
  const sway = [-5, 2, 6, -1][frame];
  const step = [0, 1, 0, -1][frame];
  const bob = frame % 2 ? 2 : 0;
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${PW} ${PH}`}>
      <g transform={`rotate(${sway} 30 ${PH})`}>
        {/* legs: a slow, uneven step */}
        <path d={`M28,${78 + bob} L${22 - step * 8},${PH - 4}`} stroke={legs} strokeWidth={10} strokeLinecap="round" />
        <path d={`M32,${78 + bob} L${38 + step * 8},${PH - 4}`} stroke={legs} strokeWidth={10} strokeLinecap="round" />
        <rect x={16 - step * 8} y={PH - 8} width={14} height={7} rx={3} fill="#1a1612" />
        <rect x={34 + step * 8} y={PH - 8} width={14} height={7} rx={3} fill="#1a1612" />
        {/* hunched: the back curved, shoulders forward */}
        <path d={`M30,${80 + bob} Q26,${54 + bob} 40,${40 + bob}`} stroke={coat} strokeWidth={24} fill="none" strokeLinecap="round" />
        {/* arms hanging loose */}
        <path d={`M40,${46 + bob} L${44 + step * 3},${82 + bob}`} stroke={coat} strokeWidth={8} strokeLinecap="round" />
        <circle cx={44 + step * 3} cy={84 + bob} r={4} fill={skin} />
        {/* head down, hood up */}
        <circle cx={46} cy={34 + bob} r={11} fill={coat} />
        <path d={`M48,${38 + bob} a7,6 0 0 0 9,2`} fill={skin} />
      </g>
    </svg>
  );
}

const CW = 150;

/** Someone pushing a shopping cart heaped with bags. Two frames. */
function CartPusher({ frame }: { frame: number }) {
  const step = frame ? 1 : -1;
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${CW} ${PH}`}>
      {/* the person, leaning into it */}
      <path d={`M26,78 L${20 - step * 7},${PH - 4}`} stroke="#3a3a2e" strokeWidth={10} strokeLinecap="round" />
      <path d={`M30,78 L${36 + step * 7},${PH - 4}`} stroke="#3a3a2e" strokeWidth={10} strokeLinecap="round" />
      <path d={`M28,80 L42,40`} stroke="#6a4a2a" strokeWidth={22} strokeLinecap="round" />
      <path d="M44,46 L64,62" stroke="#6a4a2a" strokeWidth={7} strokeLinecap="round" />
      <circle cx={46} cy={28} r={11} fill="#c89a7a" />
      <path d="M35,26 a11,11 0 0 1 22,0 Z" fill="#2a2a30" />
      <path d="M44,34 q6,8 12,0" fill="#8a8478" />
      {/* the cart */}
      <path d={`M66,62 L72,58 L142,58 L134,98 L80,98 Z`} fill="none" stroke="#9aa0a8" strokeWidth={3} />
      {[90, 104, 118].map((x) => (
        <path key={x} d={`M${x},58 L${x - 2},98`} stroke="#9aa0a8" strokeWidth={1.5} />
      ))}
      <circle cx={86} cy={PH - 10} r={6} fill="#222" />
      <circle cx={128} cy={PH - 10} r={6} fill="#222" />
      <path d="M80,98 L86,110 M134,98 L128,110" stroke="#9aa0a8" strokeWidth={3} />
      <ellipse cx={94} cy={48} rx={18} ry={14} fill="#1a1a1a" />
      <ellipse cx={120} cy={46} rx={20} ry={16} fill="#3a6aa8" />
      <ellipse cx={106} cy={30} rx={24} ry={10} fill="#8a3a3a" />
      <rect x={124} y={20} width={14} height={22} fill="#e0d8c0" />
    </svg>
  );
}

/** A riot cop marching: helmet and visor, black armour, a clear shield with POLICE on it, baton up. Two frames. */
function RiotCop({ frame }: { frame: number }) {
  const step = frame ? 1 : -1;
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${PW} ${PH}`}>
      <path d={`M26,74 L${22 - step * 9},${PH - 4}`} stroke="#15171c" strokeWidth={11} strokeLinecap="round" />
      <path d={`M34,74 L${38 + step * 9},${PH - 4}`} stroke="#15171c" strokeWidth={11} strokeLinecap="round" />
      <rect x={14 - step * 9} y={PH - 9} width={16} height={8} rx={3} fill="#050505" />
      <rect x={30 + step * 9} y={PH - 9} width={16} height={8} rx={3} fill="#050505" />
      <rect x={18} y={34} width={26} height={44} rx={6} fill="#1e2128" />
      <rect x={18} y={56} width={26} height={5} fill="#3a3e48" />
      {/* baton up over the shoulder */}
      <path d="M22,40 L12,22" stroke="#1e2128" strokeWidth={8} strokeLinecap="round" />
      <path d="M12,22 L4,6" stroke="#0a0a0a" strokeWidth={4} strokeLinecap="round" />
      {/* helmet and visor */}
      <circle cx={32} cy={24} r={12} fill="#22252c" />
      <rect x={30} y={20} width={15} height={11} rx={3} fill="#8aa0b8" opacity={0.7} />
      {/* the shield, held in front */}
      <rect x={36} y={30} width={22} height={62} rx={3} fill="#c8d8e8" opacity={0.45} stroke="#e8f0f8" strokeWidth={2} />
      <rect x={37} y={44} width={20} height={9} fill="#f4f4f4" opacity={0.9} />
      <path d="M40,47 h14 M40,50 h10" stroke="#1a2a5a" strokeWidth={2} />
    </svg>
  );
}

const FW = 48;
const FH = 64;

/** Flames, three frames of flicker. */
function Fire({ frame }: { frame: number }) {
  const t = [
    [0, 0, 0],
    [4, -6, 3],
    [-3, 5, -4],
  ][frame];
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${FW} ${FH}`}>
      <path d={`M6,${FH} Q2,${40 + t[0]} 12,${30 + t[1]} Q14,${44} 18,${36} Q20,${10 + t[2]} 26,${4 + t[1]} Q30,${24 + t[0]} 34,${30} Q40,${18 + t[2]} 40,${36 + t[1]} Q46,${48} 42,${FH} Z`} fill="#e8501a" />
      <path d={`M12,${FH} Q10,${48 + t[1]} 18,${42} Q20,${30 + t[0]} 25,${22 + t[2]} Q30,${36} 32,${40 + t[0]} Q38,${46} 36,${FH} Z`} fill="#ffa030" />
      <path d={`M18,${FH} Q18,${54} 24,${46 + t[2]} Q28,${52} 30,${FH} Z`} fill="#ffe680" />
    </svg>
  );
}

/* ── the cast ────────────────────────────────────────────────────── */

type Kind = 'shufflerA' | 'shufflerB' | 'cart' | 'cop' | 'fire';
const FRAMES: Record<Kind, { n: number; w: number; h: number; art: (f: number) => JSX.Element }> = {
  shufflerA: { n: 4, w: PW, h: PH, art: (f) => <Shuffler frame={f} coat="#4a3a3a" legs="#2e3240" skin="#c89a7a" /> },
  shufflerB: { n: 4, w: PW, h: PH, art: (f) => <Shuffler frame={f} coat="#3a4a3a" legs="#3a3428" skin="#8a5a3a" /> },
  cart: { n: 2, w: CW, h: PH, art: (f) => <CartPusher frame={f} /> },
  cop: { n: 2, w: PW, h: PH, art: (f) => <RiotCop frame={f} /> },
  fire: { n: 3, w: FW, h: FH, art: (f) => <Fire frame={f} /> },
};

/** How tall the people stand in the street, in scene units: a little shorter than the season page's Jane. */
const PERSON = 108;
const scaleOf = (h: number) => PERSON / PH * h;

/** Who walks, which way, how fast (seconds to cross the street), where they start, and how fast they step. */
const WALKERS: { kind: Kind; dir: 1 | -1; cross: number; phase: number; stepMs: number; depth: number }[] = [
  { kind: 'shufflerA', dir: 1, cross: 95, phase: 0.15, stepMs: 300, depth: 0 },
  { kind: 'shufflerB', dir: -1, cross: 120, phase: 0.6, stepMs: 340, depth: 6 },
  { kind: 'cart', dir: 1, cross: 75, phase: 0.45, stepMs: 260, depth: 10 },
];
/** The riot squad: four abreast-in-file, through every so often, quickly. */
const SQUAD = 4;
const SQUAD_EVERY = 70_000;
const SQUAD_CROSS = 16_000;
const SQUAD_GAP = 58;

const pct = (x: number) => `${(x / W) * 100}%`;
const fromBottom = (y: number) => `${((H - y) / H) * 100}%`;

export function Dystopia() {
  const [frames, setFrames] = useState<Partial<Record<Kind, string[]>>>({});
  const walkers = useRef<(HTMLImageElement | null)[]>([]);
  const cops = useRef<(HTMLImageElement | null)[]>([]);
  const siren = useRef<HTMLDivElement | null>(null);
  const fires = useRef<(HTMLImageElement | null)[]>([]);
  const smoke = useRef<HTMLDivElement | null>(null);

  // Crunch every sprite's frames once.
  useEffect(() => {
    let alive = true;
    void Promise.all(
      (Object.keys(FRAMES) as Kind[]).map(async (k) => {
        const f = FRAMES[k];
        const srcs = await Promise.all(Array.from({ length: f.n }, (_, i) => crunch(f.art(i), { width: Math.round(f.w / ART), height: Math.round(f.h / ART), alpha: 'binary' })));
        return [k, srcs] as const;
      }),
    ).then((all) => alive && setFrames(Object.fromEntries(all)));
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!frames.fire) return;
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const start = performance.now();
    let raf = 0;
    let nextSmoke = start;
    const set = (el: HTMLImageElement | null, src: string | undefined) => {
      if (el && src && el.getAttribute('src') !== src) el.setAttribute('src', src);
    };
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const t = still ? 0 : now - start;
      WALKERS.forEach((w, i) => {
        const el = walkers.current[i];
        const f = frames[w.kind];
        if (!el || !f) return;
        const span = W + 300;
        const k = (w.phase + t / 1000 / w.cross) % 1;
        const x = w.dir > 0 ? -150 + k * span : W + 150 - k * span;
        el.style.left = pct(x);
        set(el, f[Math.floor(t / w.stepMs) % f.length]);
      });
      // the squad: off the street most of the time, then through at a march
      const f = frames.cop;
      const k = ((t + SQUAD_EVERY - 20_000) % SQUAD_EVERY) / SQUAD_CROSS;
      const on = !still && k <= 1;
      const lead = -SQUAD * SQUAD_GAP - 60 + k * (W + SQUAD * SQUAD_GAP + 200);
      cops.current.forEach((el, i) => {
        if (!el || !f) return;
        el.style.opacity = on ? '1' : '0';
        el.style.left = pct(lead - i * SQUAD_GAP);
        set(el, f[(Math.floor(t / 220) + i) % 2]);
      });
      if (siren.current) {
        siren.current.style.opacity = on ? '1' : '0';
        siren.current.style.left = pct(lead - ((SQUAD - 1) * SQUAD_GAP) / 2);
      }
      fires.current.forEach((el, i) => set(el, frames.fire![(Math.floor(t / 130) + i) % 3]));
      // smoke off the fires
      const s = smoke.current;
      if (s && !still && now > nextSmoke) {
        nextSmoke = now + 500 + Math.random() * 500;
        const fire = FIRES[Math.floor(Math.random() * FIRES.length)];
        const p = document.createElement('span');
        p.className = 'dys-smoke';
        p.style.left = pct(fire.x + (Math.random() - 0.5) * 16);
        p.style.bottom = fromBottom(fire.top - 40 * fire.size);
        p.style.setProperty('--dx', `${(Math.random() * 14 - 4).toFixed(1)}px`);
        p.addEventListener('animationend', () => p.remove());
        s.appendChild(p);
      }
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [frames]);

  if (!frames.fire) return null;
  const cop = FRAMES.cop;
  return (
    <div className="dys" aria-hidden>
      <div className="dys-smokes" ref={smoke} />
      {FIRES.map((fire, i) => (
        <img
          key={fire.x}
          ref={(el) => (fires.current[i] = el)}
          className="dys-sprite"
          alt=""
          src={frames.fire![0]}
          style={{ left: pct(fire.x), bottom: fromBottom(fire.top + 6), width: pct(FW * 1.1 * fire.size) }}
        />
      ))}
      {WALKERS.map((w, i) => (
        <img
          key={i}
          ref={(el) => (walkers.current[i] = el)}
          className={`dys-sprite${w.dir < 0 ? ' dys-flip' : ''}`}
          alt=""
          src={frames[w.kind]?.[0]}
          style={{ left: pct(-200), bottom: fromBottom(FEET + w.depth), width: pct(scaleOf(FRAMES[w.kind].w)) }}
        />
      ))}
      <div className="dys-siren" ref={siren} style={{ bottom: fromBottom(FEET - PERSON * 0.6), opacity: 0 }} />
      {Array.from({ length: SQUAD }, (_, i) => (
        <img
          key={`c${i}`}
          ref={(el) => (cops.current[i] = el)}
          className="dys-sprite"
          alt=""
          src={frames.cop?.[0]}
          style={{ left: pct(-400), bottom: fromBottom(FEET + 14), width: pct(scaleOf(cop.w)), opacity: 0 }}
        />
      ))}
    </div>
  );
}
