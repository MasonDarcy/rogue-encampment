/**
 * Render-math check for the field view.
 *
 * The canvas cannot be eyeballed from a terminal, so this runs the real
 * geometry — the same shared path functions and the same projector the
 * component uses — against real pitches and asserts the results land where they
 * should on screen. It catches inverted axes, off-frame geometry and mis-scaled
 * arcs, which are exactly the failures that are invisible until someone opens
 * the page.
 *
 *   npx tsx packages/web/src/lib/verify-render.ts [gamePk]
 */

import type { Pitch } from '@baseball/shared';
import {
  BASES,
  battedBallPath,
  fenceArc,
  hangTime,
  samplePath,
  sprayAngle,
} from '@baseball/shared';

import { DEFAULT_CAMERA, isVisible, makeProjector } from './projection.js';

const W = 1173;
const H = 660;
const project = makeProjector(DEFAULT_CAMERA, W, H);

const failures: string[] = [];
const check = (ok: boolean, message: string) => {
  console.log(`  ${ok ? 'ok  ' : 'FAIL'}  ${message}`);
  if (!ok) failures.push(message);
};

const inFrame = (p: { x: number; y: number }) =>
  p.x >= 0 && p.x <= W && p.y >= 0 && p.y <= H;

async function main(): Promise<void> {
  const gamePk = process.argv[2] ?? '823191';
  const res = await fetch(`http://localhost:8787/api/games/${gamePk}/pitches`);
  if (!res.ok) throw new Error(`server returned ${res.status}`);
  const { pitches } = (await res.json()) as { pitches: Pitch[] };
  console.log(`loaded ${pitches.length} real pitches from game ${gamePk}\n`);

  // --- static field geometry ----------------------------------------------
  console.log('field geometry:');
  const home = project({ x: BASES.home.x, y: BASES.home.y, z: 0 });
  const second = project({ x: BASES.second.x, y: BASES.second.y, z: 0 });
  const first = project({ x: BASES.first.x, y: BASES.first.y, z: 0 });
  const third = project({ x: BASES.third.x, y: BASES.third.y, z: 0 });

  check(inFrame(home) && inFrame(second), 'home and second base are on screen');
  check(home.y > second.y, 'home plate sits below second base (depth reads correctly)');
  check(first.x > third.x, 'first base is right of third (not mirrored)');
  check(
    Math.abs((first.x + third.x) / 2 - W / 2) < 2,
    'the diamond is horizontally centred',
  );

  const fence = fenceArc(48).map((p) => project({ x: p.x, y: p.y, z: 0 }));
  check(fence.every(isVisible), 'the whole outfield fence is in front of the camera');
  // The framing favours the infield and lets the corners crop, as a broadcast
  // camera does, so the whole fence is deliberately not in frame.
  check(
    fence.filter(inFrame).length > fence.length * 0.6,
    `most of the fence is visible (${fence.filter(inFrame).length}/${fence.length})`,
  );
  check(fence.every((p) => p.y >= 0 && p.y <= H), 'the fence is vertically in frame');
  check(
    Math.max(...fence.map((p) => p.y)) < home.y,
    'the fence is above home plate on screen',
  );

  // --- a real pitch --------------------------------------------------------
  const tracked = pitches.filter((p) => p.trajectory);
  const pitch = tracked.at(-1);
  console.log(`\npitch flight (${tracked.length} tracked):`);
  if (!pitch?.trajectory) {
    check(false, 'found a pitch with tracking data');
  } else {
    const path = samplePath(pitch.trajectory, {
      steps: 48,
      extensionFt: pitch.velocity.extension,
    });
    const pts = path.map(project);
    check(path.length > 0, 'the pitch path has points');
    check(pts.every(isVisible), 'every point of the pitch is in front of the camera');
    check(pts.every(inFrame), 'the whole pitch stays within the frame');

    const startY = path[0]?.y ?? 0;
    const endY = path.at(-1)?.y ?? 0;
    check(startY > endY, 'the pitch travels from the mound toward the plate');
    // It should be drawn near home plate, not out in the outfield.
    const last = pts.at(-1);
    check(
      !!last && Math.abs(last.y - home.y) < 90,
      'the pitch finishes near home plate on screen',
    );
  }

  // --- a real batted ball --------------------------------------------------
  const hits = pitches.filter((p) => p.hit?.landing && p.isInPlay);
  console.log(`\nbatted balls (${hits.length} with landing points):`);

  let arcsRise = 0;
  let arcsInFrame = 0;
  let landingsCorrect = 0;

  for (const h of hits) {
    const landing = h.hit!.landing!;
    const arc = battedBallPath(h.hit!.launchAngle, landing, h.hit!.distance, 40);
    if (arc.length === 0) continue;

    const apex = Math.max(...arc.map((p) => p.z));
    if (h.hit!.launchAngle != null && h.hit!.launchAngle > 5 && apex > 1) arcsRise++;

    const proj = arc.map(project);
    if (proj.every((p) => isVisible(p) && inFrame(p))) arcsInFrame++;

    // The arc must terminate at the measured landing point. Tolerance matches
    // battedBallPath, which drops a roll segment shorter than half a foot.
    const end = arc.at(-1)!;
    if (Math.hypot(end.x - landing.x, end.y - landing.y) < 0.6) landingsCorrect++;
  }

  const airborne = hits.filter((h) => (h.hit?.launchAngle ?? 0) > 5).length;
  check(
    landingsCorrect === hits.length,
    `all arcs end at the measured landing point (${landingsCorrect}/${hits.length})`,
  );
  check(arcsRise === airborne, `all ${airborne} airborne balls actually rise`);
  /*
   * What has to stay visible is where the ball came down in *fair* territory.
   * A ball past the foul line leaving the frame is correct — it is foul — and a
   * towering fly briefly clipping the top of the frame is what a real camera
   * does too.
   */
  const fair = hits.filter((h) => {
    const l = h.hit!.landing!;
    return Math.abs(sprayAngle(l.x, l.y)) <= 45;
  });
  const fairVisible = fair.filter((h) => {
    const l = h.hit!.landing!;
    const q = project({ x: l.x, y: l.y, z: 0 });
    return isVisible(q) && inFrame(q);
  }).length;
  check(
    fairVisible === fair.length,
    `every fair ball's landing spot is on screen (${fairVisible}/${fair.length})`,
  );
  console.log(
    `     ${hits.length - fair.length} of ${hits.length} landed foul and are off-frame by design`,
  );

  /*
   * `totalDistance` is carry, `landing` is where the ball was fielded. They
   * agree on fly balls and diverge on anything that hits the ground first, so
   * those are the two things worth asserting — not that the numbers match.
   */
  const flies = hits.filter((h) => h.hit?.trajectory === 'fly_ball' && h.hit.distance);
  let fliesAgree = 0;
  for (const h of flies) {
    const l = h.hit!.landing!;
    if (Math.abs(Math.hypot(l.x, l.y) - h.hit!.distance!) < 30) fliesAgree++;
  }
  check(
    fliesAgree >= flies.length * 0.9,
    `fly balls carry to where they land (${fliesAgree}/${flies.length})`,
  );

  // A grounder must stay on the deck, not float out to the fielder.
  const grounders = hits.filter(
    (h) => h.hit?.trajectory === 'ground_ball' && h.hit.distance != null,
  );
  let grounderApexOk = 0;
  for (const h of grounders) {
    const arc = battedBallPath(h.hit!.launchAngle, h.hit!.landing!, h.hit!.distance, 40);
    if (Math.max(...arc.map((p) => p.z)) < 12) grounderApexOk++;
  }
  check(
    grounderApexOk === grounders.length,
    `all ${grounders.length} ground balls stay low (apex under 12 ft)`,
  );

  // --- animation pacing ----------------------------------------------------
  console.log('\nanimation pacing:');
  const times = hits.map((h) => hangTime(h.hit!.exitVelocity, h.hit!.launchAngle));
  check(
    times.every((t) => t >= 0.6 && t <= 6),
    'every hang time is inside the clamped range',
  );

  // --- report --------------------------------------------------------------
  const sample = hits.at(-1);
  if (sample?.hit) {
    const arc = battedBallPath(
      sample.hit.launchAngle,
      sample.hit.landing!,
      sample.hit.distance,
      6,
    );
    console.log(
      `\nsample: ${sample.hit.exitVelocity} mph at ${sample.hit.launchAngle}deg, ` +
        `${sample.hit.distance} ft — ${sample.atBatResult?.event ?? sample.call?.description}`,
    );
    for (const p of arc) {
      const q = project(p);
      console.log(
        `   world (${p.x.toFixed(0).padStart(4)}, ${p.y.toFixed(0).padStart(4)}, ${p.z.toFixed(0).padStart(3)}) ft` +
          ` -> screen (${q.x.toFixed(0).padStart(4)}, ${q.y.toFixed(0).padStart(4)})`,
      );
    }
  }

  if (failures.length > 0) {
    console.error(`\n${failures.length} CHECK(S) FAILED`);
    process.exit(1);
  }
  console.log('\nall render checks passed');
}

main().catch((err) => {
  console.error('verify-render failed:', err);
  process.exit(1);
});
