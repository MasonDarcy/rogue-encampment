import { useEffect, useRef } from "react";
import { SCENE_H, SCENE_W } from "./world";

/** How big the bird is drawn, in scene units. */
const SIZE = 34;
/** Scene units per millisecond in flight. */
const SPEED = 0.16;

type Perch = { x: number; y: number };

export type Species = "jay" | "cardinal";

/**
 * A bird that flits about the city, a blue jay or a cardinal: it sits on a
 * rooftop for a while, hops and looks about, then flies off in a low arc to
 * another roof. It is drawn with the world, so it pans and zooms with
 * everything else, and it moves by writing its own style each frame rather than
 * through React.
 */
export function Bird({
  perches,
  species,
}: {
  perches: Perch[];
  species: Species;
}) {
  const el = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = el.current;
    if (!node || perches.length < 2) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let at = perches[Math.floor(Math.random() * perches.length)];
    let from = at;
    let to = at;
    let mode: "sit" | "fly" = "sit";
    let t0 = performance.now();
    let dur = 3000 + Math.random() * 5000;
    let face = 1;
    let hopAt = t0 + 800 + Math.random() * 1500;
    let hopStart = 0;
    let frame = 0;

    const draw = (x: number, y: number) => {
      node.style.left = `${(x / SCENE_W) * 100}%`;
      node.style.top = `${(y / SCENE_H) * 100}%`;
      node.dataset.mode = mode;
      node.style.setProperty("--face", String(face));
    };

    const pickNext = () => {
      // Prefer a roof that isn't too far or too near, so flights look like hops across the block.
      const near = perches.filter(
        (p) => p !== at && Math.hypot(p.x - at.x, p.y - at.y) < 900,
      );
      const pool = near.length ? near : perches.filter((p) => p !== at);
      return pool[Math.floor(Math.random() * pool.length)];
    };

    const tick = (now: number) => {
      if (mode === "sit") {
        let lift = 0;
        if (now > hopAt) {
          // a little hop, sometimes turning about
          hopStart = now;
          hopAt = now + 900 + Math.random() * 2200;
          if (Math.random() < 0.5) face = -face;
        }
        const h = (now - hopStart) / 220;
        if (h < 1) lift = Math.sin(h * Math.PI) * 4;
        draw(at.x, at.y - lift);
        if (now - t0 > dur && !still) {
          from = at;
          to = pickNext();
          face = to.x >= from.x ? 1 : -1;
          mode = "fly";
          t0 = now;
          dur = Math.max(900, Math.hypot(to.x - from.x, to.y - from.y) / SPEED);
        }
      } else {
        const k = Math.min(1, (now - t0) / dur);
        const e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
        const dist = Math.hypot(to.x - from.x, to.y - from.y);
        // a gentle arc up and over, with a little bob from the wingbeats
        const arc = Math.sin(e * Math.PI) * Math.min(120, 30 + dist * 0.25);
        const bob = Math.sin(now / 70) * 1.5;
        draw(
          from.x + (to.x - from.x) * e,
          from.y + (to.y - from.y) * e - arc + bob,
        );
        if (k >= 1) {
          at = to;
          mode = "sit";
          t0 = now;
          dur = 4000 + Math.random() * 9000;
          hopAt = now + 600 + Math.random() * 1200;
        }
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [perches]);

  return (
    <div
      ref={el}
      className="dio-jay"
      style={{ width: `${(SIZE / SCENE_W) * 100}%` }}
      aria-hidden="true"
    >
      {species === "cardinal" ? <Cardinal /> : <Jay />}
    </div>
  );
}

/** A northern cardinal: all red, with a tall pointed crest, a black mask and a thick orange beak. */
function Cardinal() {
  return (
    <svg viewBox="-12 -12 24 20">
      {/* tail */}
      <path d="M-5,0 L-11.5,-2.5 L-11,2 Z" fill="#9e1a17" />
      {/* body and breast */}
      <ellipse cx={0} cy={0} rx={6} ry={4} fill="#c8231e" />
      <path d="M-3,1.8 Q2,5 6,1 Q2,2.8 -3,1.8 Z" fill="#e0372c" />
      {/* the closed wing, a darker red */}
      <path
        className="jay-wing-rest"
        d="M-4.5,-1 Q0,-3 4,-0.5 Q0,1.5 -4.5,-1 Z"
        fill="#9e1a17"
      />
      {/* the raised wing, for flight */}
      <path
        className="jay-wing-up"
        d="M-2,-1 L2,-10 L5,-9 L3,-1 Z"
        fill="#b01f1a"
      />
      {/* head and its tall crest */}
      <circle cx={6} cy={-3} r={3} fill="#d22a22" />
      <path d="M3.6,-4.5 L3.2,-11 L7.4,-5.2 Z" fill="#c8231e" />
      {/* the black mask round the beak, the eye in it, and the beak */}
      <path
        d="M6.2,-4.6 Q9.4,-4.4 9.6,-2 Q9,0.2 6.6,0 Q5.6,-2.2 6.2,-4.6 Z"
        fill="#141414"
      />
      <circle cx={7.1} cy={-3.4} r={0.6} fill="#3a3a3a" />
      <path d="M8.8,-4 L11.6,-2.6 L8.8,-1.2 Z" fill="#f07a3a" />
      {/* legs, when perched */}
      <path
        className="jay-legs"
        d="M-1,3.5 L-1.5,6 M2,3.5 L2,6"
        stroke="#6a4a3a"
        strokeWidth={0.7}
      />
    </svg>
  );
}

/** A blue jay: blue back and crest, a white belly and a black necklace. */
function Jay() {
  return (
    <svg viewBox="-12 -12 24 20">
      {/* tail */}
      <path d="M-5,0 L-11,-2 L-11,2 Z" fill="#2f5fa8" />
      <path d="M-10,-1.6 L-10,1.6" stroke="#fff" strokeWidth={0.8} />
      {/* body: blue back, pale belly */}
      <ellipse cx={0} cy={0} rx={6} ry={4} fill="#3f78c8" />
      <path d="M-4,1.5 Q1,5.5 6,1 Q2,2.5 -4,1.5 Z" fill="#eef2f4" />
      {/* the closed wing, barred black and white */}
      <path
        className="jay-wing-rest"
        d="M-4,-1 Q0,-3 4,-0.5 Q0,1.5 -4,-1 Z"
        fill="#2f5fa8"
      />
      <path
        className="jay-wing-rest"
        d="M-3,0 L-1,-1 M-1,0 L1,-1 M1,0 L3,-1"
        stroke="#1b2430"
        strokeWidth={0.6}
      />
      {/* the raised wing, for flight */}
      <path
        className="jay-wing-up"
        d="M-2,-1 L2,-10 L5,-9 L3,-1 Z"
        fill="#3f78c8"
      />
      <path
        className="jay-wing-up"
        d="M2,-10 L5,-9"
        stroke="#fff"
        strokeWidth={0.8}
      />
      {/* head, crest, black necklace, eye and beak */}
      <circle cx={6} cy={-3} r={3} fill="#4b86d4" />
      <path d="M4,-5 L4.5,-9.5 L7.5,-5.5 Z" fill="#3f78c8" />
      <path
        d="M3.4,-1.2 Q6,1.8 8.6,-1.4"
        fill="none"
        stroke="#141a22"
        strokeWidth={0.9}
      />
      <path
        d="M6.6,-1.6 Q7.8,-1.9 8.8,-2.4"
        fill="none"
        stroke="#f4f6f7"
        strokeWidth={0.9}
      />
      <circle cx={7.1} cy={-3.4} r={0.7} fill="#0d1116" />
      <path d="M8.6,-3.4 L11,-2.8 L8.6,-2.2 Z" fill="#1b2430" />
      {/* legs, when perched */}
      <path
        className="jay-legs"
        d="M-1,3.5 L-1.5,6 M2,3.5 L2,6"
        stroke="#2a2a2a"
        strokeWidth={0.7}
      />
    </svg>
  );
}
