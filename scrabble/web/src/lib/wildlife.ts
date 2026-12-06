/**
 * The animals.
 *
 * Every one of these is a pure function of the clock. No state is kept between
 * frames, which is the same discipline the rest of the scene follows: a deer's
 * position, whether its head is down, and which turkey is pecking are all
 * derived from `timeMs`. That keeps the whole view restartable — resize it,
 * remount it, come back to the tab an hour later, and nothing is in a broken
 * half-updated pose.
 *
 * Only the songbirds remain. Deer, turkeys, squirrels and a tire swing were all
 * here and all cut: at this scale a deer is a few ellipses and a squirrel is three
 * pixels, and what they added to a wide dark clearing was small moving blobs
 * rather than animals. The birds survive because colour does the identifying — a
 * blue smudge and a red smudge in a tree read as a jay and a cardinal — and
 * because they sit in the trees, where something bird-sized belongs.
 */

import type { Projected, Projector } from './projection.js';

function parseHex(c: string): [number, number, number] {
  const m = /^#?([0-9a-f]{6})$/i.exec(c.trim());
  if (!m) return [0, 0, 0];
  const n = Number.parseInt(m[1]!, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function mix(a: string, b: string, t: number): string {
  const pa = parseHex(a);
  const pb = parseHex(b);
  const k = Math.max(0, Math.min(1, t));
  return `rgb(${Math.round(pa[0] + (pb[0] - pa[0]) * k)},${Math.round(
    pa[1] + (pb[1] - pa[1]) * k,
  )},${Math.round(pa[2] + (pb[2] - pa[2]) * k)})`;
}

const lit = (colour: string, daylight: number): string =>
  mix('#0a0d12', colour, 0.22 + daylight * 0.78);

function pt(project: Projector, x: number, y: number, z: number): Projected | null {
  const p = project({ x, y, z });
  return Number.isFinite(p.x) && Number.isFinite(p.y) ? p : null;
}

function scaleAt(project: Projector, x: number, y: number): number {
  const a = pt(project, x, y, 0);
  const b = pt(project, x + 10, y, 0);
  return a && b ? Math.abs(b.x - a.x) / 10 : 1;
}

// ---------------------------------------------------------------------------
// Songbirds
// ---------------------------------------------------------------------------

interface Perch {
  x: number;
  y: number;
  z: number;
}

/**
 * Blue jays and cardinals, perching and making short flights.
 *
 * Each bird has two perches and spends most of its time on one of them; the
 * flight between is a low arc lasting under a second. Colour is doing the
 * identification here — at four pixels a jay is a blue smudge and a cardinal is
 * a red one, and that is genuinely how you tell them apart from a deck chair.
 */
export function drawSongbirds(
  ctx: CanvasRenderingContext2D,
  project: Projector,
  daylight: number,
  timeMs: number,
  /** Where they are allowed to sit. Supplied by the caller from its trees. */
  perches: readonly Perch[],
): void {
  if (perches.length < 2) return;
  const t = timeMs / 1000;

  const species = [
    { colour: lit('#3f7cc4', daylight), crest: lit('#1f4d86', daylight), period: 11 },
    { colour: lit('#c9342c', daylight), crest: lit('#8f1f1a', daylight), period: 14.5 },
    { colour: lit('#4a86cf', daylight), crest: lit('#24558f', daylight), period: 17.5 },
  ];

  for (let i = 0; i < species.length; i++) {
    const b = species[i]!;

    /*
     * Two perches per bird, picked from the list and never anywhere else. The
     * earlier version carried its own hard-coded coordinates, which had been
     * copied from a different set of trees — so the birds sat in mid-air.
     */
    const from = perches[(i * 3) % perches.length]!;
    const to = perches[(i * 3 + 2) % perches.length]!;
    if (from === to) continue;

    const phase = ((t + i * 4) % b.period) / b.period;
    const outbound = phase > 0.45 && phase < 0.55;
    const inbound = phase > 0.95;
    const flying = outbound || inbound;

    let x: number;
    let y: number;
    let z: number;

    if (flying) {
      const k = outbound ? (phase - 0.45) / 0.1 : (phase - 0.95) / 0.05;
      const a = outbound ? from : to;
      const c = outbound ? to : from;
      x = a.x + (c.x - a.x) * k;
      y = a.y + (c.y - a.y) * k;
      // Arc up over the middle of the hop, clearing the canopy between.
      z = a.z + (c.z - a.z) * k + Math.sin(Math.PI * k) * 11;
    } else {
      const perch = phase < 0.5 ? from : to;
      x = perch.x;
      y = perch.y;
      // Perched birds are never quite still.
      z = perch.z + Math.sin(t * 3 + i * 2) * 0.3;
    }

    const p = pt(project, x, y, z);
    if (!p) continue;
    const s = Math.max(1.2, scaleAt(project, x, y) * 1.5);

    ctx.fillStyle = b.colour;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, s * 1.4, s * 0.95, 0, 0, Math.PI * 2);
    ctx.fill();

    // Head and crest — both these species have one, which helps the silhouette.
    ctx.fillStyle = b.crest;
    ctx.beginPath();
    ctx.arc(p.x + s * 1.2, p.y - s * 0.6, s * 0.66, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = b.crest;
    ctx.lineWidth = Math.max(1, s * 0.6);
    ctx.beginPath();
    ctx.moveTo(p.x - s * 1.2, p.y);
    ctx.lineTo(p.x - s * 2.8, p.y + s * 0.5);
    ctx.stroke();

    if (flying) {
      const beat = Math.sin(t * 26 + i) * s * 1.5;
      ctx.strokeStyle = b.colour;
      ctx.lineWidth = Math.max(1, s * 0.7);
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - s * 0.6, p.y - beat);
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x + s * 0.6, p.y - beat);
      ctx.stroke();
    }
  }
}
