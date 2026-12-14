/**
 * The pinball engine behind every table in the Pinball activity (activities/pinball.js).
 *
 * A table (activities/pinball/<name>.js) is data plus a little code:
 *   build(B)   lays out the playfield with the builder below (walls, flippers, bumpers, slings,
 *              drop-target banks, standups, rollover lanes, spinners, scoops, ramps and orbits,
 *              moving toys, magnets, a spinning disc, kickbacks)
 *   rules      shots, timed modes, ball lock and multiball, jackpots, the wizard mode, ranks
 *   hooks      the table's own gimmicks (code that runs on events, every step, and when drawing)
 *   art / pal  its look
 *
 * World units: 520 x 960, y down. Every table shares the plunger lane on the right, the top arc and
 * the lower playfield (flippers, slings, inlanes, outlanes): standardFrame() builds those.
 *
 * Ramps and orbits are "rails": a ball that comes into the mouth fast enough and in the right
 * direction is carried along the rail's path (drawn raised, for a ramp) and let go at the end;
 * a weak shot rolls back out. Locks are virtual: the ball is counted and play goes on.
 */

export const W = 520, H = 960, R = 10;
const G_ACC = 1750;          // a heavy steel ball on a 6.5° playfield
const STEP = 1 / 720;
const MAX_V = 2250;
/** The ball moves at this fraction of real time: a slower, weightier game. Clocks (modes, ball save) still run in real time. */
const PACE = 0.88;
export const LANE = { x: 483, rest: 892, travel: 34 };

export function arcPts(cx, cy, r, a0, a1, n) {
  const out = [];
  for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
  return out;
}

// ---------------------------------------------------------------------------- building a table

export function buildTable(def) {
  const T = {
    def, id: def.id,
    segs: [], circles: [], flippers: [], drops: {}, ups: {}, lanes: {}, sensors: [], spinners: [], scoops: [],
    rails: [], movers: [], magnets: [], discs: [], lines: [], posts: [], slings: [], bumpers: [], dividers: [],
    arrows: def.arrows ?? [], labels: [],
  };
  const B = {
    seg(ax, ay, bx, by, o = {}) {
      const s = { ax, ay, bx, by, r: 2, e: 0.26, ...o };
      const dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy) || 1;
      s.nx = dy / l; s.ny = -dx / l;
      T.segs.push(s);
      return s;
    },
    wall(pts, o = {}) {
      for (let i = 1; i < pts.length; i++) B.seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], o);
      if (!o.hidden) T.lines.push({ pts, style: o.style ?? 'wall' });
    },
    post(x, y, r = 5, e = 0.4) { const c = { x, y, r, e }; T.circles.push(c); T.posts.push(c); },
    bumper(id, x, y, r = 24) { const c = { x, y, r, e: 0.4, kind: 'bumper', id }; T.circles.push(c); T.bumpers.push(c); },
    sling(id, a, b, c) {
      B.seg(a[0], a[1], b[0], b[1], { e: 0.4, r: 3 });
      B.seg(b[0], b[1], c[0], c[1], { e: 0.4, r: 3 });
      B.seg(a[0], a[1], c[0], c[1], { e: 0.5, r: 3, kind: 'sling', id });
      T.slings.push({ id, a, b, c });
    },
    divider(x, y0, y1) { B.seg(x, y0, x, y1, { r: 4, e: 0.4 }); T.dividers.push({ x, y0, y1 }); },
    drop(bank, ax, ay, bx, by) {
      const list = (T.drops[bank] ??= []);
      list.push(B.seg(ax, ay, bx, by, { r: 3, e: 0.3, kind: 'drop', bank, idx: list.length }));
    },
    /** n drop targets in a line from a to b. */
    dropBank(bank, a, b, n) {
      for (let i = 0; i < n; i++) {
        const t0 = (i + 0.08) / n, t1 = (i + 0.92) / n;
        B.drop(bank, a[0] + (b[0] - a[0]) * t0, a[1] + (b[1] - a[1]) * t0, a[0] + (b[0] - a[0]) * t1, a[1] + (b[1] - a[1]) * t1);
      }
    },
    standup(group, ax, ay, bx, by, o = {}) {
      const list = (T.ups[group] ??= []);
      list.push(B.seg(ax, ay, bx, by, { r: 3, e: 0.35, kind: 'standup', group, idx: list.length, ...o }));
    },
    lane(group, x, y, r = 16) { const list = (T.lanes[group] ??= []); list.push({ group, idx: list.length, x, y, r }); },
    sensor(kind, id, x, y, r) { T.sensors.push({ kind, id, x, y, r }); },
    spinner(id, ax, ay, bx, by) { T.spinners.push({ id, ax, ay, bx, by }); },
    scoop(id, x, y, kick, o = {}) { T.scoops.push({ id, x, y, kick, jitter: 160, r: 12, ...o }); },
    rail(id, kind, pts, o = {}) {
      const lens = [];
      let total = 0;
      for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); lens.push(l); total += l; }
      const d0 = Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]);
      T.rails.push({
        id, kind, pts, lens, total,
        dir: [(pts[1][0] - pts[0][0]) / d0, (pts[1][1] - pts[0][1]) / d0],
        r: 18, min: kind === 'ramp' ? 720 : 520, exit: kind === 'ramp' ? 420 : null, raised: kind === 'ramp', ...o,
      });
    },
    flipper(x, y, side, o = {}) {
      T.flippers.push({ x, y, side, len: 74, r0: 11, r1: 6, rest: 0.5, up: -0.45, key: side > 0 ? 'L' : 'R', ...o });
    },
    mover(id, o) { T.movers.push({ id, r: 16, kind: 'target', period: 6, phase: 0, ...o }); },
    magnet(id, x, y, r = 26) { T.magnets.push({ id, x, y, r }); },
    disc(id, x, y, r, spin = 1) { T.discs.push({ id, x, y, r, spin }); },
    label(text, x, y, o = {}) { T.labels.push({ text, x, y, ...o }); },
  };
  def.build(B, T);
  return T;
}

/** The parts every table shares: outer wall and arc, plunger lane, slings, inlanes, outlanes, flippers. */
export function standardFrame(B) {
  B.wall([[46, 960], [46, 700], [78, 630], [34, 560], [34, 245], ...arcPts(267, 245, 233, Math.PI, Math.PI * 2, 48).slice(1), [500, 960]]);
  B.wall([[454, 960], [454, 700], [422, 630], [466, 560], [466, 300]]);
  B.wall([[466, 560], [466, 960]]);
  B.seg(466, 300, 500, 262, { oneway: true, e: 0.3 });
  B.wall([[84, 700], [84, 790], [162, 846]], { e: 0.3 });
  B.wall([[416, 700], [416, 790], [338, 846]], { e: 0.3 });
  B.post(84, 700); B.post(416, 700);
  B.sling('L', [116, 690], [116, 778], [158, 806]);
  B.sling('R', [384, 690], [384, 778], [342, 806]);
  B.flipper(160, 860, 1);
  B.flipper(340, 860, -1);
  B.sensor('inlane', 'L', 100, 740, 13); B.sensor('inlane', 'R', 400, 740, 13);
  B.sensor('outlane', 'L', 65, 780, 15); B.sensor('outlane', 'R', 435, 780, 15);
}

/** Top rollover lanes between dividers at xs (n dividers make n-1 lanes). */
export function topLanes(B, group, xs, y0 = 80, y1 = 150) {
  for (const x of xs) B.divider(x, y0, y1);
  for (let i = 1; i < xs.length; i++) B.lane(group, (xs[i - 1] + xs[i]) / 2, (y0 + y1) / 2 + 8);
}

// ---------------------------------------------------------------------------- the game

const MAJOR = /^(ramp|orbit|scoop):/;

export function createGame(T, io = {}) {
  const def = T.def, RU = def.rules, HK = def.hooks ?? {};
  const modes = RU.modes;
  const SHOTS = new Set(T.arrows.map((a) => a.key));
  let G;
  const snd = (n) => io.sound?.(n);
  const say = (a, b = '', ms = 2200) => { G.msg = { a, b, until: performance.now() + ms }; io.say?.(a, b); };

  function fresh() {
    G = {
      mode: 'attract', score: 0, ball: 1, extra: 0, extraGiven: 0, mult: 1, bonus: 0, balls: [], queue: [], now: 0,
      drops: Object.fromEntries(Object.entries(T.drops).map(([k, v]) => [k, v.map(() => 0)])), dropsReset: {},
      ups: Object.fromEntries(Object.entries(T.ups).map(([k, v]) => [k, v.map(() => 0)])),
      lanes: Object.fromEntries(Object.entries(T.lanes).map(([k, v]) => [k, v.map(() => 0)])),
      modeIdx: 0, done: new Set(), doneTotal: 0, modeLit: false, run: null, lap: 0,
      lockLit: false, locks: 0, multiball: false, jackpots: 0, superLit: false, wizardLit: false, wizard: null, mbCount: 0,
      kick: { L: false, R: false }, saveUntil: 0, tiltMeter: 0, tilted: false, skill: -1, skillUntil: 0,
      combo: { n: 0, until: 0 }, jpLit: new Set(),
      flip: T.flippers.map((f) => ({ a: f.rest, w: 0, held: false })),
      pull: 0, pulling: false, cool: new Map(),
      fx: { b: {}, s: {}, flash: 0 },
      mv: T.movers.map((m) => ({ x: m.a?.[0] ?? m.cx, y: m.a?.[1] ?? m.cy, vx: 0, vy: 0, hp: m.hp ?? 0, on: true, hit: 0 })),
      spin: T.spinners.map(() => ({ a: 0, w: 0 })),
      magnetOn: {}, timeScale: 1, wind: 0, windGust: false, dark: false, rain: false, discBoost: 1,
      gim: {}, msg: null, endAt: 0,
    };
    if (RU.kickback) for (const s of RU.kickback) G.kick[s] = true;
  }
  fresh();

  // --- scoring and rules
  function add(p, bonus = 0) {
    if (G.mode !== 'play' || G.tilted) return;
    const x = (G.run?.def.x ?? 1) * (G.wizard ? 2 : 1);
    G.score += p * x;
    G.bonus += bonus;
  }
  const scale = (n) => Math.round(n * (1 + G.lap * 0.5));
  function lightMode() {
    if (G.modeLit || G.run || G.wizardLit || G.wizard) return;
    G.modeLit = true;
    const m = modes[G.modeIdx % modes.length];
    say(`${RU.modeWord ?? 'MODE'} LIT`, m.name.toUpperCase());
  }
  function lightLock() {
    if (G.lockLit || G.multiball || G.wizard) return;
    G.lockLit = true;
    say('LOCK IS LIT', (RU.lockName ?? '').toUpperCase());
  }
  function lightKick(side) {
    for (const s of side ? [side] : RU.kickback ?? ['L']) G.kick[s] = true;
    say(`${(RU.kickName ?? 'KICKBACK').toUpperCase()} LIT`, '', 1500);
  }
  function startMode() {
    const m = modes[G.modeIdx % modes.length];
    G.modeLit = false;
    G.run = { def: m, have: 0, need: scale(m.need), until: G.now + (m.time ?? 45) };
    setGim(m.gim, true);
    HK.modeStart?.(api, m);
    say(m.name.toUpperCase(), m.intro ?? '', 3000);
    snd('mode');
  }
  function endMode(won) {
    const r = G.run;
    if (!r) return;
    G.run = null;
    setGim(r.def.gim, false);
    HK.modeEnd?.(api, r.def, won);
    G.modeIdx++;
    if (won) {
      const award = (r.def.award ?? 75_000) * (1 + G.lap);
      add(award, 10_000);
      G.done.add(r.def.id);
      G.doneTotal++;
      say(`${r.def.name.toUpperCase()} COMPLETE`, fmt(award), 3000);
      snd('big');
      if (G.done.size >= modes.length) { G.wizardLit = true; setTimeout(() => say(`${RU.wizard.name.toUpperCase()} IS LIT`, 'SHOOT THE ' + (RU.modeScoopName ?? 'SCOOP').toUpperCase(), 3000), 3100); }
      if (G.doneTotal === 3 && G.extraGiven < 2) { G.extra++; G.extraGiven++; setTimeout(() => say('EXTRA BALL', ''), 3100); }
    } else {
      say(`${r.def.name.toUpperCase()}`, 'TIME UP', 2000);
    }
  }
  function setGim(g, on) {
    if (!g) return;
    if (g === 'slow') G.timeScale = on ? 0.6 : 1;
    if (g === 'dark') G.dark = on;
    if (g === 'wind') { G.windGust = on; if (!on) G.wind = 0; }
    if (g === 'rain') G.rain = on;
    if (g === 'disc') G.discBoost = on ? 3 : 1;
    if (g === 'magnet') for (const m of T.magnets) G.magnetOn[m.id] = on;
  }
  function startMultiball(total, name) {
    const adding = Math.max(0, total - G.balls.length);
    for (let i = 0; i < adding; i++) G.queue.push(G.now + 0.8 + i * 1.1);
    G.multiball = true;
    G.mbCount++;
    G.jackpots = 0;
    G.jpLit = new Set(RU.jackpotShots);
    G.saveUntil = Math.max(G.saveUntil, G.now + 15);
    say(name.toUpperCase(), 'JACKPOTS ARE LIT', 3000);
    snd('big');
  }
  function startWizard() {
    G.wizardLit = false;
    G.wizard = { until: G.now + 75 };
    if (G.run) endMode(false);
    say(RU.wizard.name.toUpperCase(), RU.wizard.intro ?? 'EVERY SHOT IS LIT', 3500);
    startMultiball(4, RU.wizard.name);
    HK.wizard?.(api, true);
  }
  function endWizard() {
    G.wizard = null;
    G.done.clear();
    G.lap++;
    HK.wizard?.(api, false);
    say(`${RU.wizard.name.toUpperCase()} OVER`, 'THE MODES START AGAIN', 2500);
  }

  function shot(key) {
    if (G.mode !== 'play' || G.tilted) return;
    if (MAJOR.test(key)) {
      if (G.now < G.combo.until) {
        G.combo.n++;
        const v = 25_000 * Math.min(G.combo.n, 6);
        add(v);
        say(`${G.combo.n + 1}-WAY COMBO`, fmt(v), 1400);
        if (G.combo.n === 4 && G.extraGiven < 2) { G.extra++; G.extraGiven++; say('COMBO EXTRA BALL', ''); }
      } else G.combo.n = 0;
      G.combo.until = G.now + 4;
    }
    if (G.wizard && SHOTS.has(key)) { add(150_000); G.fx.flash = 1; say('SUPER SHOT', '150,000', 900); }
    if (G.run && G.run.def.shots.includes(key)) {
      G.run.have++;
      add(G.run.def.value ?? 20_000);
      if (G.run.have >= G.run.need) endMode(true);
    }
    if (G.multiball && !G.wizard && G.jpLit.has(key)) {
      G.jpLit.delete(key);
      G.jackpots++;
      const j = 100_000 + 25_000 * Math.min(G.jackpots, 8) + 25_000 * Math.min(G.mbCount, 6);
      add(j);
      say('JACKPOT', fmt(j), 1800);
      snd('big');
      G.fx.flash = 1;
      if (!G.jpLit.size) { G.jpLit = new Set(RU.jackpotShots); G.superLit = true; setTimeout(() => say('SUPER JACKPOT LIT', 'SHOOT THE ' + (RU.modeScoopName ?? 'SCOOP').toUpperCase()), 1900); }
    }
    if (G.lockLit && key === RU.lockShot && !G.multiball && !G.wizard) {
      G.locks++;
      add(25_000);
      snd('lock');
      if (G.locks >= (RU.locks ?? 3)) { G.locks = 0; G.lockLit = false; startMultiball(3, RU.multiball); }
      else say(`BALL ${G.locks} LOCKED`, RU.lockName?.toUpperCase() ?? '', 2000);
    }
    HK.shot?.(api, key);
  }
  function event(name) {
    if (RU.lightModeOn?.includes(name)) lightMode();
    if (RU.lightLockOn?.includes(name)) lightLock();
    if (RU.kickOn?.includes(name)) lightKick();
    HK.event?.(api, name);
  }

  function hit(kind, id, ball, extra) {
    if (G.mode !== 'play' || G.tilted) return 0;
    if (kind === 'bumper') {
      G.fx.b[id] = 1; add(RU.bumper ?? 1000, 100); snd('bumper'); shot('bumpers'); HK.hit?.(api, kind, id, ball);
    } else if (kind === 'sling') {
      G.fx.s[id] = 1; add(250, 50); snd('sling'); shot('slings');
    } else if (kind === 'drop') {
      const st = G.drops[id];
      if (st[extra]) return 0;
      st[extra] = 1; add(1500, 500); snd('drop'); shot('bank:' + id);
      HK.hit?.(api, kind, id, ball, extra);
      if (st.every(Boolean)) { add(15_000, 2000); G.dropsReset[id] = G.now + 1.2; snd('award'); event('bankdone:' + id); }
    } else if (kind === 'standup') {
      const st = G.ups[id];
      const was = st[extra];
      st[extra] = 1; add(was ? 500 : 2000, 300); snd('standup'); shot('group:' + id);
      HK.hit?.(api, kind, id, ball, extra, was);
      if (!was && st.every(Boolean)) { add(15_000, 2000); st.fill(0); snd('award'); event('groupdone:' + id); }
    } else if (kind === 'lane') {
      const st = G.lanes[id];
      if (G.skill === extra && id === RU.skillLanes && G.now < G.skillUntil) { add(75_000); say('SKILL SHOT', '75,000'); snd('big'); }
      G.skill = -1;
      st[extra] = 1; add(2500, 250); snd('lane'); shot('lanes:' + id);
      if (st.every(Boolean)) {
        st.fill(0); add(10_000);
        if (G.mult < 5) { G.mult++; say('LANES COMPLETE', `BONUS ${G.mult}X`, 1500); }
        snd('award'); event('lanesdone:' + id);
      }
    } else if (kind === 'inlane') { add(500, 100); snd('lane'); HK.hit?.(api, kind, id, ball); }
    else if (kind === 'outlane') {
      add(2000);
      if (G.kick[id]) {
        G.kick[id] = false;
        ball.vx = id === 'L' ? 60 : -60; ball.vy = -1900;
        say((RU.kickName ?? 'KICKBACK').toUpperCase(), '', 1200); snd('kick');
      }
    } else if (kind === 'spin') {
      add((RU.spin ?? 300) * extra); snd('spin'); shot('spinner:' + id);
      HK.hit?.(api, kind, id, ball, extra);
    } else if (kind === 'rail') {
      add(extra === 'ramp' ? 10_000 : 7500, 1000); snd(extra === 'ramp' ? 'ramp' : 'orbit');
      shot(`${extra}:${id}`);
    } else if (kind === 'mover') {
      add(3000, 300); snd('mover'); shot('mover:' + id); HK.hit?.(api, kind, id, ball);
    } else if (kind === 'magnet') { add(5000); snd('magnet'); HK.hit?.(api, kind, id, ball); }
    return 0;
  }
  /** A ball sat in a scoop: decide what happens and how long it's held. */
  function scooped(sc, ball) {
    snd('scoop');
    if (G.mode !== 'play' || G.tilted) return 0.8;
    const key = 'scoop:' + sc.id;
    let hold = 0.9;
    if (key === RU.modeScoop) {
      if (G.wizardLit && !G.multiball) { startWizard(); hold = 2.5; }
      else if (G.superLit && G.multiball) {
        G.superLit = false;
        const j = 500_000 + 250_000 * G.mbCount;
        add(j); say('SUPER JACKPOT', fmt(j), 3000); snd('big'); G.fx.flash = 1; hold = 2;
      } else if (G.modeLit && !G.run && !G.wizard) { startMode(); hold = 2.2; }
    }
    add(5000, 500);
    shot(key);
    const extra = HK.scoop?.(api, sc.id, ball);
    return Math.max(hold, extra ?? 0);
  }

  // --- balls
  function serveBall(auto = false) {
    const b = { x: LANE.x, y: LANE.rest - R - 1, vx: 0, vy: 0, px: LANE.x, py: LANE.rest - R - 1, inside: new Set(), held: null, rail: null, auto: auto ? G.now + 0.5 : null, inLane: true, cool: 0 };
    G.balls.push(b);
    if (!auto && RU.skillLanes && G.lanes[RU.skillLanes]) { G.skill = Math.floor(Math.random() * G.lanes[RU.skillLanes].length); G.skillUntil = Infinity; }
    return b;
  }
  function start() {
    fresh();
    G.mode = 'play';
    serveBall();
    G.saveUntil = 1e9; // until the ball leaves the lane, then 10 s
    HK.init?.(api);
    say(def.ready ?? 'READY', 'BALL 1', 2000);
    snd('start');
  }
  function endBall() {
    if (G.run) endMode(false);
    if (G.wizard) endWizard();
    const bonus = G.tilted ? 0 : G.bonus * G.mult;
    G.score += bonus;
    say(G.tilted ? 'TILT' : `BONUS ${fmt(G.bonus)} X${G.mult}`, G.tilted ? 'NO BONUS' : fmt(bonus), 2200);
    G.endAt = G.now + 2.2;
    G.mode = 'bonus';
  }
  function nextBall() {
    G.tilted = false; G.tiltMeter = 0; G.bonus = 0; G.mult = 1; G.multiball = false; G.superLit = false;
    G.timeScale = 1; G.dark = false; G.rain = false; G.windGust = false; G.wind = 0; G.discBoost = 1;
    for (const k in G.magnetOn) G.magnetOn[k] = false;
    if (G.extra > 0) { G.extra--; say('SHOOT AGAIN', `BALL ${G.ball}`); }
    else if (G.ball >= (RU.balls ?? 3)) { gameOver(); return; }
    else { G.ball++; say(`BALL ${G.ball}`, rankName().toUpperCase()); }
    if (RU.kickback) for (const s of RU.kickback) G.kick[s] = true;
    G.mode = 'play';
    G.saveUntil = 1e9;
    serveBall();
    HK.ball?.(api);
  }
  function gameOver() {
    G.mode = 'over';
    say('GAME OVER', fmt(G.score), 6000);
    snd('drain');
    io.over?.(G.score, { rank: rankIdx(), modes: G.doneTotal });
  }
  function nudge(dx) {
    if (G.mode !== 'play' || G.tilted) return;
    for (const b of G.balls) if (!b.held && !b.rail && !b.inLane) { b.vx += dx * 110; b.vy -= 70; }
    G.tiltMeter += 1;
    snd('nudge');
    if (G.tiltMeter > 3) {
      G.tilted = true; say('TILT', '', 3000); snd('tilt');
      for (const f of G.flip) f.held = false;
      if (G.run) endMode(false);
    } else if (G.tiltMeter > 2) say('DANGER', 'CAREFUL', 1200);
  }
  const rankIdx = () => Math.min(RU.ranks.length - 1, G.doneTotal);
  const rankName = () => RU.ranks[rankIdx()];

  // --- physics
  function collideSeg(b, s) {
    if (s.kind === 'drop' && G.drops[s.bank][s.idx]) return;
    const dx = s.bx - s.ax, dy = s.by - s.ay;
    let t = ((b.x - s.ax) * dx + (b.y - s.ay) * dy) / (dx * dx + dy * dy);
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const cx = s.ax + dx * t, cy = s.ay + dy * t;
    let nx = b.x - cx, ny = b.y - cy;
    const rr = R + s.r, d2 = nx * nx + ny * ny;
    if (d2 >= rr * rr) return;
    if (s.oneway && (b.x - s.ax) * s.nx + (b.y - s.ay) * s.ny < 0) return;
    const d = Math.sqrt(d2) || 1e-4;
    nx /= d; ny /= d;
    b.x += nx * (rr - d); b.y += ny * (rr - d);
    const vn = b.vx * nx + b.vy * ny;
    if (vn < 0) {
      b.vx -= (1 + s.e) * vn * nx; b.vy -= (1 + s.e) * vn * ny;
      if (!s.kind) return;
      const key = s.kind + (s.id ?? s.bank ?? s.group) + (s.idx ?? '');
      if (G.now - (G.cool.get(key) ?? -1) < 0.08) return;
      if (s.kind === 'sling') {
        if (-vn < 70 || G.tilted) return;
        const out = b.vx * nx + b.vy * ny;
        if (out < 880) { b.vx += nx * (880 - out); b.vy += ny * (880 - out); }
        G.cool.set(key, G.now); hit('sling', s.id, b);
      } else if (s.kind === 'drop') { G.cool.set(key, G.now); hit('drop', s.bank, b, s.idx); }
      else if (s.kind === 'standup' && -vn > 40) { G.cool.set(key, G.now); hit('standup', s.group, b, s.idx); }
    }
  }
  function collideCircle(b, c) {
    let nx = b.x - c.x, ny = b.y - c.y;
    const rr = R + c.r, d2 = nx * nx + ny * ny;
    if (d2 >= rr * rr) return;
    const d = Math.sqrt(d2) || 1e-4;
    nx /= d; ny /= d;
    b.x = c.x + nx * rr; b.y = c.y + ny * rr;
    const vn = b.vx * nx + b.vy * ny;
    if (vn < 0) { b.vx -= (1 + c.e) * vn * nx; b.vy -= (1 + c.e) * vn * ny; }
    if (c.kind === 'bumper' && !G.tilted && G.now - (G.cool.get('bumper' + c.id) ?? -1) >= 0.06) {
      const out = b.vx * nx + b.vy * ny, kick = c.kick ?? 780;
      if (out < kick) { b.vx += nx * (kick - out); b.vy += ny * (kick - out); }
      G.cool.set('bumper' + c.id, G.now);
      hit('bumper', c.id, b);
    }
  }
  function collideMover(b, m, st) {
    if (!st.on) return;
    let nx = b.x - st.x, ny = b.y - st.y;
    const rr = R + m.r, d2 = nx * nx + ny * ny;
    const key = 'mover' + m.id;
    if (m.kind === 'ghost') {
      if (d2 < rr * rr && G.now - (G.cool.get(key) ?? -1) > 0.8) { G.cool.set(key, G.now); st.hit = 1; hit('mover', m.id, b); }
      return;
    }
    if (d2 >= rr * rr) return;
    const d = Math.sqrt(d2) || 1e-4;
    nx /= d; ny /= d;
    b.x = st.x + nx * rr; b.y = st.y + ny * rr;
    const rel = (b.vx - st.vx) * nx + (b.vy - st.vy) * ny;
    if (rel < 0) { b.vx -= 1.6 * rel * nx; b.vy -= 1.6 * rel * ny; }
    if (m.kind === 'bumper') { const out = (b.vx - st.vx) * nx + (b.vy - st.vy) * ny, k = m.kick ?? 540; if (out < k) { b.vx += nx * (k - out); b.vy += ny * (k - out); } }
    if (G.now - (G.cool.get(key) ?? -1) > 0.15 && (rel < -60 || m.kind === 'bumper')) { G.cool.set(key, G.now); st.hit = 1; hit('mover', m.id, b); }
  }
  function flipperGeom(f, st) {
    const ang = f.side > 0 ? st.a : Math.PI - st.a;
    return { px: f.x, py: f.y, ex: f.x + Math.cos(ang) * f.len, ey: f.y + Math.sin(ang) * f.len, w: f.side > 0 ? st.w : -st.w };
  }
  function collideFlipper(b, f, st) {
    const g = flipperGeom(f, st);
    const dx = g.ex - g.px, dy = g.ey - g.py;
    let t = ((b.x - g.px) * dx + (b.y - g.py) * dy) / (dx * dx + dy * dy);
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const rad = f.r0 + (f.r1 - f.r0) * t;
    const cx = g.px + dx * t, cy = g.py + dy * t;
    let nx = b.x - cx, ny = b.y - cy;
    const rr = R + rad, d2 = nx * nx + ny * ny;
    if (d2 >= rr * rr) return;
    const d = Math.sqrt(d2) || 1e-4;
    nx /= d; ny /= d;
    b.x += nx * (rr - d); b.y += ny * (rr - d);
    const rx = cx + nx * rad - g.px, ry = cy + ny * rad - g.py;
    const svx = -g.w * ry, svy = g.w * rx;
    const rel = (b.vx - svx) * nx + (b.vy - svy) * ny;
    if (rel < 0) { const k = Math.abs(g.w) < 0.5 && -rel < 320 ? 1.0 : 1.17; b.vx -= k * rel * nx; b.vy -= k * rel * ny; }
  }
  function collideBalls(a, b) {
    let nx = b.x - a.x, ny = b.y - a.y;
    const d2 = nx * nx + ny * ny;
    if (d2 >= 4 * R * R || d2 === 0) return;
    const d = Math.sqrt(d2); nx /= d; ny /= d;
    const push = (2 * R - d) / 2;
    a.x -= nx * push; a.y -= ny * push; b.x += nx * push; b.y += ny * push;
    const rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
    if (rel < 0) { const j = -0.95 * rel; a.vx -= j * nx; a.vy -= j * ny; b.vx += j * nx; b.vy += j * ny; }
  }
  function railPoint(r, s) {
    let i = 0;
    while (i < r.lens.length - 1 && s > r.lens[i]) { s -= r.lens[i]; i++; }
    const t = Math.min(1, s / r.lens[i]);
    const a = r.pts[i], b = r.pts[i + 1];
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, (b[0] - a[0]) / r.lens[i], (b[1] - a[1]) / r.lens[i]];
  }

  function step(realDt) {
    const dt = realDt * G.timeScale * PACE;
    G.now += realDt * G.timeScale;
    // Flippers.
    T.flippers.forEach((f, i) => {
      const st = G.flip[i], old = st.a;
      const up = st.held && !G.tilted && G.mode === 'play';
      st.a = up ? Math.max(f.up, st.a - 30 * dt) : Math.min(f.rest, st.a + 17 * dt);
      st.w = (st.a - old) / dt;
    });
    // Moving toys.
    T.movers.forEach((m, i) => {
      const st = G.mv[i], ox = st.x, oy = st.y;
      const ph = (G.now / m.period + m.phase) * Math.PI * 2;
      if (m.a) { const u = 0.5 - 0.5 * Math.cos(ph); st.x = m.a[0] + (m.b[0] - m.a[0]) * u; st.y = m.a[1] + (m.b[1] - m.a[1]) * u; }
      else { st.x = m.cx + Math.cos(ph) * m.rx; st.y = m.cy + Math.sin(ph * (m.fig ? 2 : 1)) * m.ry; }
      st.vx = (st.x - ox) / dt; st.vy = (st.y - oy) / dt;
      st.hit = Math.max(0, st.hit - dt * 4);
    });
    G.spin.forEach((s) => { s.a += s.w * dt; s.w *= 1 - 1.5 * dt; });
    if (G.pulling) G.pull = Math.min(1, G.pull + realDt * 1.4);
    const plY = LANE.rest + G.pull * LANE.travel;
    // Drop banks reset once clear of balls.
    for (const [bank, at] of Object.entries(G.dropsReset)) {
      if (at && G.now > at) { G.drops[bank].fill(0); G.dropsReset[bank] = 0; }
    }
    while (G.queue.length && G.now >= G.queue[0] && G.mode === 'play') { G.queue.shift(); serveBall(true); }
    // Mode timer, wind.
    if (G.run && G.now > G.run.until) endMode(false);
    if (G.wizard && G.now > G.wizard.until && !G.multiball) endWizard();
    if (G.windGust) G.wind = Math.sin(G.now * 0.9) * 380 + Math.sin(G.now * 2.3) * 160;
    HK.tick?.(api, dt);

    for (const b of G.balls) {
      if (b.held) {
        const h = b.held;
        if (h.kind === 'magnet') { b.x = h.x + Math.sin(G.now * 60) * 3; b.y = h.y + Math.cos(G.now * 47) * 3; }
        if (G.now >= h.until) {
          b.held = null; b.cool = G.now + 0.6;
          if (h.kind === 'magnet') { const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2; b.vx = Math.cos(a) * 1350; b.vy = Math.sin(a) * 1350; }
          else { b.vx = h.kick[0] + (Math.random() - 0.5) * h.jitter; b.vy = h.kick[1]; }
        }
        continue;
      }
      if (b.rail) {
        const rl = b.rail;
        rl.s += rl.sp * dt;
        if (rl.r.raised) rl.sp = Math.max(650, rl.sp - 120 * dt);
        if (rl.s >= rl.r.total) {
          const [x, y, dx, dy] = railPoint(rl.r, rl.r.total);
          const v = rl.r.exit ?? rl.sp;
          b.x = x; b.y = y; b.vx = dx * v; b.vy = dy * v; b.rail = null; b.z = 0; b.cool = G.now + 0.4;
          hit('rail', rl.r.id, b, rl.r.kind);
        } else {
          const [x, y] = railPoint(rl.r, rl.s);
          b.x = x; b.y = y;
          b.z = rl.r.raised ? Math.sin(Math.PI * Math.min(1, rl.s / rl.r.total)) : 0;
        }
        continue;
      }
      if (b.auto != null && G.now >= b.auto) { b.auto = null; b.vy = -2050; snd('plunge'); }
      b.px = b.x; b.py = b.y;
      b.vy += G_ACC * dt;
      if (!b.inLane) b.vx += G.wind * dt;
      const fr = G.rain ? 0.32 : 0.05;
      b.vx *= 1 - fr * dt; b.vy *= 1 - fr * dt;
      for (const d of T.discs) {
        const dx = b.x - d.x, dy = b.y - d.y, dd = Math.hypot(dx, dy);
        if (dd < d.r && dd > 1) { const k = d.spin * G.discBoost * 2200 * (1 - dd / d.r) * dt / dd; b.vx += -dy * k; b.vy += dx * k; }
      }
      const sp = Math.hypot(b.vx, b.vy);
      if (sp > MAX_V) { b.vx *= MAX_V / sp; b.vy *= MAX_V / sp; }
      b.x += b.vx * dt; b.y += b.vy * dt;
      for (const s of T.segs) collideSeg(b, s);
      for (const c of T.circles) collideCircle(b, c);
      T.movers.forEach((m, i) => collideMover(b, m, G.mv[i]));
      if (b.x > 466 && b.y + R > plY) { b.y = plY - R; if (b.vy > 0) b.vy = -b.vy * 0.15; }
      if (b.inLane && b.x < 460) { b.inLane = false; if (G.saveUntil > G.now + 10) G.saveUntil = G.now + 10; if (G.skill >= 0) G.skillUntil = G.now + 4; }
      T.flippers.forEach((f, i) => collideFlipper(b, f, G.flip[i]));
      // Rollovers and sensors fire on the way in.
      for (const [group, list] of Object.entries(T.lanes)) for (const l of list) sense(b, 'lane' + group + l.idx, l, () => hit('lane', group, b, l.idx));
      for (const s of T.sensors) sense(b, s.kind + s.id, s, () => hit(s.kind, s.id, b));
      // Spinners: crossing the line.
      T.spinners.forEach((s, i) => {
        const ex = s.bx - s.ax, ey = s.by - s.ay;
        const c0 = ex * (b.py - s.ay) - ey * (b.px - s.ax), c1 = ex * (b.y - s.ay) - ey * (b.x - s.ax);
        if ((c0 < 0) === (c1 < 0)) return;
        const t = ((b.x - s.ax) * ex + (b.y - s.ay) * ey) / (ex * ex + ey * ey);
        if (t < -0.05 || t > 1.05) return;
        const v = Math.hypot(b.vx, b.vy);
        const n = Math.max(1, Math.min(14, Math.round(v / 160)));
        G.spin[i].w = (c0 < 0 ? 1 : -1) * v / 14;
        hit('spin', s.id, b, n);
      });
      // Rails: into the mouth, fast enough and the right way.
      if (G.now > b.cool) {
        for (const r of T.rails) {
          const dx = b.x - r.pts[0][0], dy = b.y - r.pts[0][1];
          if (dx * dx + dy * dy > r.r * r.r) continue;
          const v = Math.hypot(b.vx, b.vy);
          if (v < 1 || (b.vx * r.dir[0] + b.vy * r.dir[1]) / v < 0.5) continue;
          if (v >= r.min) { b.rail = { r, s: 0, sp: Math.min(1500, Math.max(760, v * 0.85)) }; snd(r.raised ? 'rampin' : 'orbitin'); }
          else { b.vx *= -0.45; b.vy *= -0.45; b.cool = G.now + 0.35; }
          break;
        }
        if (b.rail) continue;
      }
      // Scoops.
      for (const sc of T.scoops) {
        const dw = (b.x - sc.x) ** 2 + (b.y - sc.y) ** 2;
        if (dw > 34 * 34) continue;
        const open = !sc.open || sc.open(G);
        if (dw < sc.r * sc.r && G.now > b.cool && open && Math.hypot(b.vx, b.vy) < 1250) {
          b.vx = b.vy = 0; b.x = sc.x; b.y = sc.y;
          const hold = scooped(sc, b);
          b.held = { kind: 'scoop', until: G.now + hold, kick: sc.kick, jitter: sc.jitter };
          break;
        } else if (open && G.now > b.cool) { b.vx += (sc.x - b.x) * 6 * dt; b.vy += (sc.y - b.y) * 6 * dt; }
      }
      if (b.held) continue;
      for (const m of T.magnets) {
        if (!G.magnetOn[m.id] || G.now < b.cool) continue;
        if ((b.x - m.x) ** 2 + (b.y - m.y) ** 2 < m.r * m.r) {
          b.held = { kind: 'magnet', until: G.now + 1.1, x: m.x, y: m.y };
          b.vx = b.vy = 0;
          hit('magnet', m.id, b);
        }
      }
    }
    for (let i = 0; i < G.balls.length; i++) for (let j = i + 1; j < G.balls.length; j++) {
      const a = G.balls[i], b = G.balls[j];
      if (!a.held && !b.held && !a.rail && !b.rail) collideBalls(a, b);
    }
    // Drains.
    for (let i = G.balls.length - 1; i >= 0; i--) {
      if (G.balls[i].y > H + 30) {
        G.balls.splice(i, 1);
        if (G.mode !== 'play') continue;
        if (G.now < G.saveUntil && !G.tilted) { G.queue.push(G.now + 0.8); say(RU.saveName?.toUpperCase() ?? 'BALL SAVED', 'SHOOT AGAIN', 1500); snd('award'); }
      }
    }
    if (G.mode === 'play' && G.multiball && G.balls.length + G.queue.length <= 1) {
      G.multiball = false; G.superLit = false;
      if (G.wizard) endWizard();
    }
    if (G.mode === 'play' && !G.balls.length && !G.queue.length) { snd('drain'); endBall(); }
    if (G.mode === 'bonus' && G.now > G.endAt) nextBall();
    G.tiltMeter = Math.max(0, G.tiltMeter - dt * 0.6);
    for (const k in G.fx.b) G.fx.b[k] = Math.max(0, G.fx.b[k] - dt * 6);
    for (const k in G.fx.s) G.fx.s[k] = Math.max(0, G.fx.s[k] - dt * 6);
    G.fx.flash = Math.max(0, G.fx.flash - dt * 2);
  }
  function sense(b, key, s, fire) {
    const inside = (b.x - s.x) ** 2 + (b.y - s.y) ** 2 < s.r * s.r;
    if (inside && !b.inside.has(key)) { b.inside.add(key); fire(); } else if (!inside) b.inside.delete(key);
  }
  function advance(dt) {
    while (dt > 1e-6) { const s = Math.min(STEP, dt); step(s); dt -= s; }
  }

  // --- controls
  function flipper(key, down) {
    let moved = false;
    T.flippers.forEach((f, i) => {
      if (f.key !== key) return;
      const st = G.flip[i];
      if (st.held === down) return;
      st.held = down;
      moved = true;
    });
    if (moved && down && G.mode === 'play' && !G.tilted) {
      snd('flipper');
      for (const st of Object.values(G.lanes)) {
        const l = [...st];
        for (let i = 0; i < l.length; i++) st[i] = key === 'L' ? l[(i + 1) % l.length] : l[(i + l.length - 1) % l.length];
      }
    }
  }
  function plunger(down) {
    if (down) { G.pulling = true; return; }
    if (!G.pulling) return;
    G.pulling = false;
    const ball = G.balls.find((b) => b.x > 466 && b.y > LANE.rest - R - 30 && !b.rail);
    if (ball) { ball.vy = -(560 + 1760 * G.pull); snd('plunge'); }
    G.pull = 0;
  }

  // --- what the screen (or a spectator) needs
  function arrowState(key) {
    if (G.wizard) return 'w';
    if (G.multiball && key === RU.modeScoop && G.superLit) return 'k';
    if (G.multiball && G.jpLit.has(key)) return 'j';
    if (G.run && G.run.def.shots.includes(key)) return 'm';
    if (key === RU.modeScoop && (G.wizardLit || (G.modeLit && !G.run))) return 's';
    if (G.lockLit && key === RU.lockShot) return 'l';
    return '0';
  }
  function view() {
    const bits = (o) => Object.values(o).map((a) => a.join('')).join('|');
    return {
      tb: T.id,
      b: G.balls.flatMap((b) => [Math.round(b.x), Math.round(b.y), b.rail?.r.raised ? Math.round((b.z ?? 0) * 100) : 0]),
      f: G.flip.map((f) => Math.round(f.a * 1000)),
      p: Math.round(G.pull * 100),
      mv: G.mv.flatMap((m) => [Math.round(m.x), Math.round(m.y), m.on ? 1 + Math.round(m.hit * 8) : 0]),
      sp: G.spin.map((s) => Math.round(s.a * 100) / 100),
      dr: bits(G.drops), up: bits(G.ups), ln: bits(G.lanes),
      ar: T.arrows.map((a) => arrowState(a.key)).join(''),
      hud: { s: Math.round(G.score), bl: G.ball, of: RU.balls ?? 3, xb: G.extra, bo: Math.round(G.bonus), mo: G.mode, mb: G.multiball ? 1 : 0, wz: G.wizard ? 1 : 0, md: G.run ? G.run.def.name : '', mt: G.run ? Math.max(0, Math.ceil(G.run.until - G.now)) : 0, mh: G.run ? `${G.run.have}/${G.run.need}` : '' },
      md: modes.map((m) => (G.run?.def.id === m.id ? '2' : G.done.has(m.id) ? '1' : G.modeLit && modes[G.modeIdx % modes.length].id === m.id ? '3' : '0')).join(''),
      k: (G.kick.L ? 1 : 0) | (G.kick.R ? 2 : 0) | (G.now < G.saveUntil && G.mode === 'play' && G.saveUntil < 1e8 ? 4 : 0) | (G.tilted ? 8 : 0)
        | (G.skill >= 0 && G.balls.some((b) => b.inLane) ? 16 + (G.skill << 5) : 0) | (G.mult << 8),
      fx: [...T.bumpers.map((c) => Math.round((G.fx.b[c.id] ?? 0) * 9)), ...T.slings.map((s) => Math.round((G.fx.s[s.id] ?? 0) * 9)), Math.round(G.fx.flash * 9)],
      mg: T.magnets.map((m) => (G.magnetOn[m.id] ? 1 : 0)).join(''),
      ex: { dark: G.dark ? 1 : 0, rain: G.rain ? 1 : 0, wind: Math.round(G.wind), slow: G.timeScale < 1 ? 1 : 0, disc: G.discBoost, t: Math.round(G.now * 100) / 100, att: G.mode === 'attract' || G.mode === 'over' ? 1 : 0, ...(HK.view?.(api) ?? {}) },
      d: dmd(),
    };
  }
  function dmd() {
    if (G.msg && performance.now() < G.msg.until) return [G.msg.a, G.msg.b];
    if (G.mode === 'attract') return [def.name.toUpperCase(), 'PRESS START'];
    if (G.mode === 'over') return ['GAME OVER', fmt(G.score)];
    if (G.run) return [`${G.run.def.name.toUpperCase()} ${Math.max(0, Math.ceil(G.run.until - G.now))}`, fmt(G.score)];
    if (G.wizard) return [RU.wizard.name.toUpperCase(), fmt(G.score)];
    return [`BALL ${G.ball}${G.multiball ? '  MULTIBALL' : ''}`, fmt(G.score)];
  }
  /** Plain-words status for the side panel. */
  function status() {
    const next = modes[G.modeIdx % modes.length];
    let goal;
    if (G.mode === 'attract' || G.mode === 'over') goal = def.howTo;
    else if (G.wizard) goal = `${RU.wizard.name}: every shot is lit. Keep the balls alive.`;
    else if (G.wizardLit) goal = `${RU.wizard.name} is lit: shoot the ${RU.modeScoopName}.`;
    else if (G.run) goal = `${G.run.def.name}: ${G.run.def.goal} (${G.run.have} / ${G.run.need}, ${Math.max(0, Math.ceil(G.run.until - G.now))}s)`;
    else if (G.modeLit) goal = `${next.name} is lit: shoot the ${RU.modeScoopName}.`;
    else goal = `Next: ${next.name}. ${RU.lightModeHow}`;
    const lock = G.multiball ? `${RU.multiball}: jackpots lit${G.superLit ? ', super jackpot at the ' + RU.modeScoopName : ''}.`
      : G.lockLit ? `Lock is lit (${G.locks} / ${RU.locks ?? 3}): ${RU.lockHow}` : `${RU.lightLockHow}`;
    return {
      rank: rankName(), goal, lock,
      progress: G.run ? G.run.have / G.run.need : null,
      modes: modes.map((m) => ({ name: m.name, done: G.done.has(m.id), on: G.run?.def.id === m.id })),
      extra: HK.status?.(api) ?? null,
      key: `${G.mode}|${G.run?.have}|${G.run?.def.id}|${Math.ceil((G.run?.until ?? 0) - G.now)}|${G.modeLit}|${G.lockLit}|${G.locks}|${G.multiball}|${G.superLit}|${G.wizard ? 1 : 0}|${G.wizardLit}|${G.done.size}|${HK.statusKey?.(api) ?? ''}`,
    };
  }

  const api = {
    T, get G() { return G; }, add, say, sound: snd, shot, event, lightMode, lightLock, lightKick, startMultiball,
    fmt, save(sec) { G.saveUntil = Math.max(G.saveUntil, G.now + sec); },
    giveExtra() { G.extra++; say('EXTRA BALL', ''); },
  };
  return { get G() { return G; }, start, advance, step, flipper, plunger, nudge, view, status, rankIdx, rankName, api };
}

export const fmt = (n) => Math.round(n).toLocaleString('en-US');

// ---------------------------------------------------------------------------- drawing
//
// The look every table shares: a cabinet round the playfield, printed art under a clear coat,
// plastic lamp inserts that glow when lit, beveled metal guide rails with shadows, rubber-ringed
// posts, plastic slingshots, 3D pop bumpers, chrome balls, clear ramps on wire rails, the apron
// with its instruction cards, and the glass over it all. A table supplies its art and palette
// and may draw its own bumper caps, toys, disc and effects.

export const OUTLINE = [[46, 960], [46, 700], [78, 630], [34, 560], [34, 245], ...arcPts(267, 245, 233, Math.PI, Math.PI * 2, 48).slice(1), [500, 960]];
const ARROW_COLORS = { m: null, j: '#ffd23f', k: '#ff6b2e', l: '#43e8ff', s: '#ffffff', w: null };

function rgb(c) {
  if (typeof c !== 'string') return null;
  if (c[0] === '#') {
    const h = c.length === 4 ? c.slice(1).split('').map((x) => x + x).join('') : c.slice(1, 7);
    const n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const m = c.match(/rgba?\(([^)]+)\)/);
  return m ? m[1].split(',').slice(0, 3).map((x) => Number(x)) : null;
}
export function alpha(c, a) { const v = rgb(c); return v ? `rgba(${v[0]},${v[1]},${v[2]},${a})` : c; }
export function shade(c, k) {
  const v = rgb(c); if (!v) return c;
  const f = (x) => Math.round(k < 0 ? x * (1 + k) : x + (255 - x) * k);
  return `rgb(${f(v[0])},${f(v[1])},${f(v[2])})`;
}
const METAL = (g, x0, y0, x1, y1) => { const m = g.createLinearGradient(x0, y0, x1, y1); m.addColorStop(0, '#f4f6fa'); m.addColorStop(0.45, '#aab1bd'); m.addColorStop(0.55, '#7c8390'); m.addColorStop(1, '#d9dde5'); return m; };

export function createRenderer(T) {
  const def = T.def, P = def.pal;
  const FONT = P.font ?? '"Trebuchet MS", sans-serif';
  const RUBBER = P.rubber ?? '#ecebe6';
  const WALL = P.wall, WALL_DARK = P.wallDark ?? shade(P.wall, -0.62);
  let under = null, over = null, scale = 1, dpr = 1;
  let prev = null, lastT = performance.now();
  const sparks = [];
  let trails = [];

  // Fixed inserts every table has.
  const LANE_GROUPS = Object.keys(T.lanes);
  const inserts = [];
  T.arrows.forEach((a, i) => inserts.push({ kind: 'arrow', i, x: a.x, y: a.y, a: a.a ?? -Math.PI / 2, s: 11 }));
  LANE_GROUPS.forEach((gname, gi) => T.lanes[gname].forEach((l, i) => inserts.push({ kind: 'lane', gi, i, x: l.x, y: l.y + (l.lampDy ?? 40), a: -Math.PI / 2, s: 8 })));
  [2, 3, 4, 5].forEach((m, i) => inserts.push({ kind: 'mult', m, x: 205 + i * 30, y: 816, w: 24, h: 13, text: `${m}X` }));
  { const text = (def.rules.saveName ?? 'Shoot again').toUpperCase(); inserts.push({ kind: 'save', x: 250, y: 913, w: Math.max(60, text.length * 7.4 + 18), h: 16, text }); }
  {
    const ring = { x: 250, y: 680, r: 104, a0: Math.PI * 1.12, a1: Math.PI * 1.88, ...def.modeRing };
    const ms = def.rules.modes, n = ms.length;
    ms.forEach((m, i) => {
      const a = n === 1 ? (ring.a0 + ring.a1) / 2 : ring.a0 + (ring.a1 - ring.a0) * i / (n - 1);
      inserts.push({ kind: 'mode', i, x: ring.x + Math.cos(a) * ring.r, y: ring.y + Math.sin(a) * ring.r, s: 7.5, label: m.short ?? m.name.split(' ').filter((w) => w.length > 3).pop() ?? m.name });
    });
  }
  if (def.rules.kickback) for (const side of def.rules.kickback) inserts.push({ kind: 'kick', side, x: side === 'L' ? 65 : 435, y: 742, a: -Math.PI / 2, s: 9 });

  function insertPath(g, n) {
    g.beginPath();
    if (n.kind === 'arrow' || n.kind === 'kick') {
      g.save(); g.translate(n.x, n.y); g.rotate(n.a);
      const s = n.s;
      g.moveTo(s, 0); g.lineTo(-s * 0.7, -s * 0.8); g.lineTo(-s * 0.35, 0); g.lineTo(-s * 0.7, s * 0.8); g.closePath();
      g.restore();
    } else if (n.kind === 'lane') {
      g.save(); g.translate(n.x, n.y);
      g.moveTo(0, -n.s); g.lineTo(n.s * 0.85, n.s * 0.6); g.lineTo(-n.s * 0.85, n.s * 0.6); g.closePath();
      g.restore();
    } else if (n.kind === 'mode') {
      g.arc(n.x, n.y, n.s, 0, Math.PI * 2);
    } else {
      const r = n.h / 2;
      g.roundRect(n.x - n.w / 2, n.y - n.h / 2, n.w, n.h, r);
    }
  }
  const insertColor = (n) => n.kind === 'mode' ? P.mode ?? '#ff4fd8' : n.kind === 'lane' ? P.lane ?? '#5affd2' : n.kind === 'mult' ? P.multLit ?? '#ffe45a' : n.kind === 'save' ? P.save ?? '#5ad8ff' : n.kind === 'kick' ? P.kick ?? '#ffcf5a' : P.insert ?? '#ffffff';
  function drawInsertBase(a, n) {
    const c = insertColor(n);
    insertPath(a, n); a.fillStyle = 'rgba(0,0,0,0.45)'; a.fill();
    insertPath(a, n); a.fillStyle = alpha(c, 0.2); a.fill();
    insertPath(a, n); a.strokeStyle = alpha(c, 0.55); a.lineWidth = 1; a.stroke();
    if (n.text) {
      a.font = `bold ${n.kind === 'save' ? 8 : 9}px ${FONT}`; a.textAlign = 'center'; a.textBaseline = 'middle';
      a.fillStyle = 'rgba(255,255,255,0.42)'; a.fillText(n.text, n.x, n.y + 0.5);
    }
    if (n.label) {
      a.font = `bold 6.5px ${FONT}`; a.textAlign = 'center'; a.textBaseline = 'top';
      a.fillStyle = 'rgba(0,0,0,0.6)'; a.fillText(n.label.toUpperCase(), n.x + 0.6, n.y + n.s + 3.6);
      a.fillStyle = alpha(P.modeText ?? '#ffffff', 0.72); a.fillText(n.label.toUpperCase(), n.x, n.y + n.s + 3);
    }
  }
  function drawInsertLit(g, n, col, k) {
    if (k <= 0) return;
    g.save();
    g.globalCompositeOperation = 'lighter';
    const R = (n.s ?? n.w / 2) * 2.6;
    const rg = g.createRadialGradient(n.x, n.y, 0, n.x, n.y, R);
    rg.addColorStop(0, alpha(col, 0.55 * k)); rg.addColorStop(1, alpha(col, 0));
    g.fillStyle = rg; g.beginPath(); g.arc(n.x, n.y, R, 0, Math.PI * 2); g.fill();
    insertPath(g, n); g.fillStyle = alpha(col, 0.9 * k); g.fill();
    insertPath(g, n); g.fillStyle = `rgba(255,255,255,${0.35 * k})`; g.fill();
    g.restore();
    if (n.text) {
      g.font = `bold ${n.kind === 'save' ? 8 : 9}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillStyle = `rgba(20,10,0,${0.8 * k})`; g.fillText(n.text, n.x, n.y + 0.5);
    }
  }

  const outline = (a) => { a.beginPath(); OUTLINE.forEach(([x, y], i) => (i ? a.lineTo(x, y) : a.moveTo(x, y))); a.lineTo(46, 960); a.closePath(); };
  const polyPath = (a, pts) => { a.beginPath(); pts.forEach(([x, y], i) => (i ? a.lineTo(x, y) : a.moveTo(x, y))); };
  function offsetPts(pts, d) {
    return pts.map((p, i) => {
      const q = pts[Math.min(pts.length - 1, i + 1)], pp = pts[Math.max(0, i - 1)];
      const dx = q[0] - pp[0], dy = q[1] - pp[1], l = Math.hypot(dx, dy) || 1;
      return [p[0] - dy / l * d, p[1] + dx / l * d];
    });
  }

  function layers(w, h, s, d) {
    scale = s; dpr = d;
    under = document.createElement('canvas'); under.width = w; under.height = h;
    over = document.createElement('canvas'); over.width = w; over.height = h;
    const a = under.getContext('2d'), o = over.getContext('2d');
    a.setTransform(s * d, 0, 0, s * d, 0, 0);
    o.setTransform(s * d, 0, 0, s * d, 0, 0);
    drawUnder(a);
    drawOver(o);
  }

  function rail3d(a, pts, color, width, o = {}) {
    a.lineCap = 'round'; a.lineJoin = 'round';
    a.save(); a.translate(3, 4); polyPath(a, pts); a.strokeStyle = 'rgba(0,0,0,0.42)'; a.lineWidth = width + 3; a.stroke(); a.restore();
    if (o.glow) { polyPath(a, pts); a.strokeStyle = o.glow; a.lineWidth = width + 8; a.stroke(); }
    polyPath(a, pts); a.strokeStyle = o.dark ?? shade(color, -0.6); a.lineWidth = width + 2; a.stroke();
    polyPath(a, pts); a.strokeStyle = color; a.lineWidth = width; a.stroke();
    a.save(); a.translate(-width * 0.18, -width * 0.18); polyPath(a, pts); a.strokeStyle = 'rgba(255,255,255,0.5)'; a.lineWidth = Math.max(1, width * 0.25); a.stroke(); a.restore();
  }
  function post(a, x, y, r) {
    a.beginPath(); a.arc(x + 2.5, y + 3.5, r + 3, 0, Math.PI * 2); a.fillStyle = 'rgba(0,0,0,0.4)'; a.fill();
    a.beginPath(); a.arc(x, y, r + 3, 0, Math.PI * 2); a.fillStyle = RUBBER; a.fill();
    a.strokeStyle = 'rgba(0,0,0,0.35)'; a.lineWidth = 1; a.stroke();
    a.beginPath(); a.arc(x, y, r - 0.5, 0, Math.PI * 2); a.fillStyle = METAL(a, x - r, y - r, x + r, y + r); a.fill();
    a.beginPath(); a.arc(x - r * 0.3, y - r * 0.3, r * 0.3, 0, Math.PI * 2); a.fillStyle = 'rgba(255,255,255,0.8)'; a.fill();
  }

  function drawUnder(a) {
    // Cabinet.
    a.fillStyle = P.cabinet ?? '#0c0c10'; a.fillRect(0, 0, W, H);
    // Playfield art under a clear coat.
    a.save(); outline(a); a.clip();
    def.art(a, T);
    const vig = a.createRadialGradient(250, 470, 180, 250, 470, 640);
    vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(0,0,0,0.5)');
    a.fillStyle = vig; a.fillRect(0, 0, W, H);
    // Orbit lanes: printed chevrons along the way.
    for (const r of T.rails) {
      if (r.raised) continue;
      let acc = 0;
      for (let i = 1; i < r.pts.length; i++) {
        const [x0, y0] = r.pts[i - 1], [x1, y1] = r.pts[i], l = Math.hypot(x1 - x0, y1 - y0);
        for (let s = (40 - acc % 40); s < l; s += 40) {
          const x = x0 + (x1 - x0) * s / l, y = y0 + (y1 - y0) * s / l, ang = Math.atan2(y1 - y0, x1 - x0);
          a.save(); a.translate(x, y); a.rotate(ang);
          a.beginPath(); a.moveTo(5, 0); a.lineTo(-4, -6); a.lineTo(-1, 0); a.lineTo(-4, 6); a.closePath();
          a.fillStyle = alpha(P.orbitArrow ?? P.lane ?? '#ffffff', 0.22); a.fill(); a.restore();
        }
        acc += l;
      }
    }
    // Lamp inserts, unlit.
    for (const n of inserts) drawInsertBase(a, n);
    // Plunger lane floor.
    const lane = a.createLinearGradient(466, 0, 500, 0); lane.addColorStop(0, 'rgba(0,0,0,0.45)'); lane.addColorStop(0.5, 'rgba(255,255,255,0.05)'); lane.addColorStop(1, 'rgba(0,0,0,0.45)');
    a.fillStyle = lane; a.fillRect(466, 262, 34, 700);
    // Printed labels.
    for (const l of T.labels) {
      a.save(); a.translate(l.x, l.y); if (l.rot) a.rotate(l.rot);
      a.font = `${l.bold === false ? '' : 'bold '}${l.size ?? 9}px ${l.font ?? FONT}`;
      a.textAlign = 'center'; a.textBaseline = 'alphabetic';
      a.fillStyle = 'rgba(0,0,0,0.55)'; a.fillText(l.text, 0.8, 0.8);
      a.fillStyle = l.color ?? 'rgba(255,255,255,0.7)';
      if (l.glow) { a.shadowColor = l.glow; a.shadowBlur = 10; }
      a.fillText(l.text, 0, 0); a.restore();
    }
    a.restore();
    // Scoops: a steel cup with a dark throat.
    for (const sc of T.scoops) {
      a.beginPath(); a.arc(sc.x + 3, sc.y + 4, 23, 0, Math.PI * 2); a.fillStyle = 'rgba(0,0,0,0.45)'; a.fill();
      a.beginPath(); a.arc(sc.x, sc.y, 22, 0, Math.PI * 2); a.fillStyle = METAL(a, sc.x - 22, sc.y - 22, sc.x + 22, sc.y + 22); a.fill();
      const th = a.createRadialGradient(sc.x - 3, sc.y - 4, 2, sc.x, sc.y, 17);
      th.addColorStop(0, '#000'); th.addColorStop(0.8, '#0b0b0b'); th.addColorStop(1, '#3a3a3a');
      a.beginPath(); a.arc(sc.x, sc.y, 17, 0, Math.PI * 2); a.fillStyle = th; a.fill();
      a.beginPath(); a.arc(sc.x, sc.y, 22, 0, Math.PI * 2); a.strokeStyle = alpha(P.scoop ?? WALL, 0.9); a.lineWidth = 2; a.stroke();
    }
    // Magnets: a round steel plate over the coil.
    for (const m of T.magnets) {
      const mg = a.createRadialGradient(m.x - 6, m.y - 6, 2, m.x, m.y, m.r);
      mg.addColorStop(0, '#6a6f78'); mg.addColorStop(1, '#22252b');
      a.beginPath(); a.arc(m.x, m.y, m.r, 0, Math.PI * 2); a.fillStyle = mg; a.fill();
      a.strokeStyle = 'rgba(255,255,255,0.25)'; a.lineWidth = 1;
      for (let r = 6; r < m.r; r += 6) { a.beginPath(); a.arc(m.x, m.y, r, 0, Math.PI * 2); a.stroke(); }
    }
    // Guide rails.
    for (const l of T.lines) rail3d(a, l.pts, WALL, P.wallWidth ?? 4, { glow: P.wallGlow, dark: WALL_DARK });
    a.strokeStyle = P.gate ?? '#e8e2d0'; a.lineWidth = 2; a.beginPath(); a.moveTo(466, 300); a.lineTo(500, 262); a.stroke();
    // Lane guides.
    for (const d of T.dividers) rail3d(a, [[d.x, d.y0], [d.x, d.y1]], P.divider ?? WALL, 7, { dark: shade(P.divider ?? WALL, -0.6) });
    for (const d of T.dividers) { post(a, d.x, d.y0, 3); }
    // Slingshots: rubber band round three posts, the plastic on top.
    for (const s of T.slings) {
      const tri = [s.a, s.b, s.c, s.a];
      a.save(); a.translate(3, 4); polyPath(a, tri); a.closePath(); a.fillStyle = 'rgba(0,0,0,0.4)'; a.fill(); a.restore();
      a.lineJoin = 'round';
      polyPath(a, tri); a.closePath(); a.strokeStyle = RUBBER; a.lineWidth = 7; a.stroke();
      polyPath(a, tri); a.closePath(); a.strokeStyle = 'rgba(0,0,0,0.25)'; a.lineWidth = 1; a.stroke();
      const cx = (s.a[0] + s.b[0] + s.c[0]) / 3, cy = (s.a[1] + s.b[1] + s.c[1]) / 3;
      const ins = tri.map(([x, y]) => [cx + (x - cx) * 0.72, cy + (y - cy) * 0.72]);
      const pg = a.createLinearGradient(cx - 20, cy - 40, cx + 20, cy + 40);
      pg.addColorStop(0, shade(P.sling[1], 0.25)); pg.addColorStop(1, shade(P.sling[1], -0.35));
      polyPath(a, ins); a.closePath(); a.fillStyle = pg; a.globalAlpha = 0.85; a.fill(); a.globalAlpha = 1;
      polyPath(a, ins); a.closePath(); a.strokeStyle = 'rgba(255,255,255,0.45)'; a.lineWidth = 1; a.stroke();
      for (const p of [s.a, s.b, s.c]) post(a, p[0], p[1], 4);
    }
    for (const c of T.posts) post(a, c.x, c.y, c.r);
  }

  function drawOver(o) {
    o.lineCap = 'round'; o.lineJoin = 'round';
    // Ramps: clear plastic on two wire rails, with their shadow on the playfield.
    for (const r of T.rails) {
      if (!r.raised) continue;
      const tint = r.color ?? P.ramp ?? 'rgba(160,220,255,0.28)';
      const rail = r.rail ?? P.rampRail ?? 'rgba(230,235,245,0.9)';
      o.save(); o.translate(10, 15); polyPath(o, r.pts); o.strokeStyle = 'rgba(0,0,0,0.28)'; o.lineWidth = 32; o.stroke(); o.restore();
      polyPath(o, r.pts); o.strokeStyle = tint; o.lineWidth = 30; o.stroke();
      polyPath(o, r.pts); o.strokeStyle = 'rgba(255,255,255,0.07)'; o.lineWidth = 18; o.stroke();
      o.save(); o.translate(-4, -4); polyPath(o, offsetPts(r.pts, -6)); o.strokeStyle = 'rgba(255,255,255,0.22)'; o.lineWidth = 2; o.stroke(); o.restore();
      for (const side of [-15, 15]) {
        const pts = offsetPts(r.pts, side);
        polyPath(o, pts); o.strokeStyle = 'rgba(0,0,0,0.45)'; o.lineWidth = 5; o.stroke();
        polyPath(o, pts); o.strokeStyle = rail; o.lineWidth = 2.6; o.stroke();
        polyPath(o, pts); o.strokeStyle = 'rgba(255,255,255,0.7)'; o.lineWidth = 0.8; o.stroke();
      }
      // Stanchions holding it up.
      let acc = 0;
      for (let i = 1; i < r.pts.length; i++) {
        const [x0, y0] = r.pts[i - 1], [x1, y1] = r.pts[i], l = Math.hypot(x1 - x0, y1 - y0);
        for (let s = (110 - acc % 110); s < l; s += 110) {
          const x = x0 + (x1 - x0) * s / l, y = y0 + (y1 - y0) * s / l, nx = -(y1 - y0) / l, ny = (x1 - x0) / l;
          for (const side of [-15, 15]) { o.beginPath(); o.arc(x + nx * side, y + ny * side, 2.6, 0, Math.PI * 2); o.fillStyle = '#d9dde5'; o.fill(); o.strokeStyle = 'rgba(0,0,0,0.5)'; o.lineWidth = 0.8; o.stroke(); }
        }
        acc += l;
      }
      // The mouth: a steel flap and a sign.
      const [x0, y0] = r.pts[0];
      const ang = Math.atan2(r.dir[1], r.dir[0]);
      o.save(); o.translate(x0, y0); o.rotate(ang + Math.PI / 2);
      o.fillStyle = METAL(o, -17, -4, 17, 4); o.beginPath(); o.roundRect(-17, -3, 34, 6, 3); o.fill();
      o.restore();
      const label = r.sign ?? r.id.toUpperCase();
      const sx = x0 + r.dir[0] * 34, sy = y0 + r.dir[1] * 34;
      o.font = `bold 8px ${FONT}`; o.textAlign = 'center'; o.textBaseline = 'middle';
      const tw = o.measureText(label).width + 10;
      o.fillStyle = 'rgba(0,0,0,0.5)'; o.beginPath(); o.roundRect(sx - tw / 2 + 2, sy - 7 + 3, tw, 14, 3); o.fill();
      o.fillStyle = P.sign ?? shade(P.mode ?? '#ff4fd8', -0.2); o.beginPath(); o.roundRect(sx - tw / 2, sy - 7, tw, 14, 3); o.fill();
      o.strokeStyle = 'rgba(255,255,255,0.6)'; o.lineWidth = 1; o.stroke();
      o.fillStyle = '#fff'; o.fillText(label, sx, sy + 0.5);
    }
    // Spinner brackets: a wire hoop over each spinner.
    for (const s of T.spinners) {
      const mx = (s.ax + s.bx) / 2, my = (s.ay + s.by) / 2;
      o.beginPath(); o.moveTo(s.ax, s.ay); o.quadraticCurveTo(mx, my - 22, s.bx, s.by);
      o.strokeStyle = 'rgba(0,0,0,0.4)'; o.lineWidth = 3.5; o.stroke();
      o.strokeStyle = '#d4d8e0'; o.lineWidth = 2; o.stroke();
    }
    def.overArt?.(o, T);
    // The apron and the shooter housing.
    o.save();
    o.beginPath();
    o.moveTo(46, 960); o.lineTo(46, 916); o.quadraticCurveTo(46, 911, 52, 911); o.lineTo(158, 911);
    o.quadraticCurveTo(190, 911, 206, 930); o.lineTo(294, 930); o.quadraticCurveTo(310, 911, 342, 911);
    o.lineTo(448, 911); o.quadraticCurveTo(454, 911, 454, 916); o.lineTo(454, 960); o.closePath();
    o.shadowColor = 'rgba(0,0,0,0.6)'; o.shadowBlur = 10; o.shadowOffsetY = -2;
    const ap = o.createLinearGradient(0, 910, 0, 960); ap.addColorStop(0, shade(P.apron ?? '#22222a', 0.15)); ap.addColorStop(1, shade(P.apron ?? '#22222a', -0.35));
    o.fillStyle = ap; o.fill();
    o.shadowColor = 'transparent';
    o.strokeStyle = 'rgba(255,255,255,0.45)'; o.lineWidth = 1.5; o.stroke();
    o.restore();
    const card = (x, lines) => {
      o.save();
      o.fillStyle = '#f2eee4'; o.beginPath(); o.roundRect(x, 920, 112, 32, 3); o.fill();
      o.strokeStyle = alpha(P.mode ?? '#888', 0.8); o.lineWidth = 1.2; o.strokeRect(x + 3, 923, 106, 26);
      o.fillStyle = '#1d1d22'; o.textAlign = 'center'; o.textBaseline = 'middle';
      o.font = `bold 8px ${FONT}`; o.fillText(lines[0], x + 56, 931);
      o.font = `7px ${FONT}`; o.fillText(lines[1], x + 56, 942);
      o.restore();
    };
    card(62, [def.name.toUpperCase(), `${def.rules.balls ?? 3} BALLS PER GAME`]);
    card(326, ['FLIPPERS: Z  AND  /', 'SPACE PLUNGES · X . ↑ NUDGE']);
    o.fillStyle = METAL(o, 466, 930, 500, 960); o.fillRect(466, 932, 34, 28);
    o.fillStyle = '#111'; o.fillRect(479, 932, 8, 28);
    // Chrome trim round the playfield, and the glass.
    outline(o); o.strokeStyle = 'rgba(0,0,0,0.6)'; o.lineWidth = 6; o.stroke();
    outline(o); o.strokeStyle = 'rgba(225,230,240,0.55)'; o.lineWidth = 1.5; o.stroke();
    o.save(); outline(o); o.clip();
    const glass = o.createLinearGradient(0, 0, W, H);
    glass.addColorStop(0, 'rgba(255,255,255,0.10)'); glass.addColorStop(0.22, 'rgba(255,255,255,0)');
    glass.addColorStop(0.56, 'rgba(255,255,255,0)'); glass.addColorStop(0.6, 'rgba(255,255,255,0.05)'); glass.addColorStop(0.66, 'rgba(255,255,255,0)');
    o.fillStyle = glass; o.fillRect(0, 0, W, H);
    o.restore();
  }

  // ---- moving parts
  function bumper(g, b, f, now) {
    const r = b.r;
    g.beginPath(); g.ellipse(b.x + 5, b.y + 7, r * 1.2, r * 1.15, 0, 0, Math.PI * 2); g.fillStyle = 'rgba(0,0,0,0.45)'; g.fill();
    // skirt
    g.beginPath(); g.arc(b.x, b.y + (f > 0.5 ? 1 : 0), r * 1.18, 0, Math.PI * 2); g.fillStyle = METAL(g, b.x - r, b.y - r, b.x + r, b.y + r); g.fill();
    g.strokeStyle = 'rgba(0,0,0,0.4)'; g.lineWidth = 1; g.stroke();
    if (def.drawBumper) { def.drawBumper(g, b, f, now); }
    else {
      const [c0, c1, c2] = P.bumper;
      // body
      g.beginPath(); g.arc(b.x, b.y, r * 0.98, 0, Math.PI * 2);
      const body = g.createLinearGradient(b.x - r, b.y, b.x + r, b.y); body.addColorStop(0, shade(c1, -0.4)); body.addColorStop(0.4, c1); body.addColorStop(1, shade(c1, -0.55));
      g.fillStyle = body; g.fill();
      // cap
      const cx = b.x - 1, cy = b.y - 2, cr = r * 0.78;
      const cap = g.createRadialGradient(cx - cr * 0.35, cy - cr * 0.4, 1, cx, cy, cr);
      cap.addColorStop(0, f > 0 ? '#ffffff' : shade(c0, 0.4)); cap.addColorStop(0.6, f > 0 ? shade(c0, 0.3) : c0); cap.addColorStop(1, c2);
      g.beginPath(); g.arc(cx, cy, cr, 0, Math.PI * 2); g.fillStyle = cap; g.fill();
      g.strokeStyle = P.bumperRing ?? 'rgba(255,255,255,0.7)'; g.lineWidth = 1.5; g.stroke();
      g.save(); g.translate(cx, cy);
      g.fillStyle = alpha(P.bumperCap ?? '#ffffff', 0.85);
      g.beginPath(); for (let k = 0; k < 10; k++) { const rr = k % 2 ? cr * 0.18 : cr * 0.42, aa = -Math.PI / 2 + k * Math.PI / 5; g.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr); } g.closePath(); g.fill();
      g.restore();
      g.beginPath(); g.ellipse(cx - cr * 0.35, cy - cr * 0.45, cr * 0.35, cr * 0.18, -0.6, 0, Math.PI * 2); g.fillStyle = 'rgba(255,255,255,0.45)'; g.fill();
    }
    if (f > 0) {
      g.save(); g.globalCompositeOperation = 'lighter';
      const gl = g.createRadialGradient(b.x, b.y, r * 0.3, b.x, b.y, r * 2.6);
      gl.addColorStop(0, alpha(P.bumper?.[1] ?? '#ffffff', 0.55 * f)); gl.addColorStop(1, alpha(P.bumper?.[1] ?? '#ffffff', 0));
      g.fillStyle = gl; g.beginPath(); g.arc(b.x, b.y, r * 2.6, 0, Math.PI * 2); g.fill();
      g.restore();
    }
  }
  function target(g, s, state, color) {
    const dx = s.bx - s.ax, dy = s.by - s.ay, l = Math.hypot(dx, dy);
    g.save();
    g.translate((s.ax + s.bx) / 2, (s.ay + s.by) / 2);
    g.rotate(Math.atan2(dy, dx));
    if (state === 'down') {
      g.fillStyle = 'rgba(0,0,0,0.65)'; g.fillRect(-l / 2, -3, l, 6);
      g.strokeStyle = 'rgba(200,205,215,0.6)'; g.lineWidth = 1; g.strokeRect(-l / 2, -3, l, 6);
      g.restore(); return;
    }
    g.fillStyle = 'rgba(0,0,0,0.45)'; g.fillRect(-l / 2 + 3, -4 + 4, l, 10);
    const face = g.createLinearGradient(0, -6, 0, 6);
    const base = state === 'off' ? shade(color, -0.45) : color;
    face.addColorStop(0, shade(base, 0.35)); face.addColorStop(0.5, base); face.addColorStop(1, shade(base, -0.4));
    g.fillStyle = face; g.beginPath(); g.roundRect(-l / 2, -5, l, 10, 2); g.fill();
    g.strokeStyle = 'rgba(0,0,0,0.5)'; g.lineWidth = 1; g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(-l / 2 + 2, -4, l - 4, 1.5);
    g.beginPath(); g.arc(0, 0, 2.6, 0, Math.PI * 2); g.fillStyle = 'rgba(255,255,255,0.55)'; g.fill();
    if (state === 'lit') {
      g.globalCompositeOperation = 'lighter';
      const gl = g.createRadialGradient(0, 0, 2, 0, 0, l);
      gl.addColorStop(0, alpha(color, 0.5)); gl.addColorStop(1, alpha(color, 0));
      g.fillStyle = gl; g.beginPath(); g.arc(0, 0, l, 0, Math.PI * 2); g.fill();
    }
    g.restore();
  }
  function flipper(g, f, a1000) {
    const a = a1000 / 1000;
    const ang = f.side > 0 ? a : Math.PI - a;
    const ex = f.x + Math.cos(ang) * f.len, ey = f.y + Math.sin(ang) * f.len;
    const nx = -Math.sin(ang), ny = Math.cos(ang);
    const shape = (dx = 0, dy = 0, grow = 0) => {
      g.beginPath();
      g.moveTo(f.x + dx + nx * (f.r0 + grow), f.y + dy + ny * (f.r0 + grow));
      g.lineTo(ex + dx + nx * (f.r1 + grow), ey + dy + ny * (f.r1 + grow));
      g.arc(ex + dx, ey + dy, f.r1 + grow, ang + Math.PI / 2, ang - Math.PI / 2, true);
      g.lineTo(f.x + dx - nx * (f.r0 + grow), f.y + dy - ny * (f.r0 + grow));
      g.arc(f.x + dx, f.y + dy, f.r0 + grow, ang - Math.PI / 2, ang + Math.PI / 2, true);
      g.closePath();
    };
    shape(4, 6); g.fillStyle = 'rgba(0,0,0,0.45)'; g.fill();
    shape(0, 0, 1.5); g.fillStyle = P.flipper?.[1] ?? '#ff4f9a'; g.fill();
    const body = g.createLinearGradient(f.x + nx * f.r0, f.y + ny * f.r0, f.x - nx * f.r0, f.y - ny * f.r0);
    const c = P.flipper?.[0] ?? '#f2f4ff';
    body.addColorStop(0, shade(c, -0.25)); body.addColorStop(0.55, c); body.addColorStop(1, shade(c, 0.3));
    shape(0, 0, -1.5); g.fillStyle = body; g.fill();
    g.beginPath(); g.moveTo(f.x - nx * (f.r0 - 4), f.y - ny * (f.r0 - 4)); g.lineTo(ex - nx * (f.r1 - 2.5), ey - ny * (f.r1 - 2.5));
    g.strokeStyle = 'rgba(255,255,255,0.6)'; g.lineWidth = 1.2; g.stroke();
    g.beginPath(); g.arc(f.x, f.y, 4.5, 0, Math.PI * 2); g.fillStyle = METAL(g, f.x - 4, f.y - 4, f.x + 4, f.y + 4); g.fill();
    g.strokeStyle = 'rgba(0,0,0,0.5)'; g.lineWidth = 0.8; g.stroke();
  }
  function ball(g, x, y, r, z = 0) {
    const sh = 4 + z * 8;
    g.beginPath(); g.ellipse(x + sh, y + sh * 1.4, r * 1.05, r * 0.95, 0, 0, Math.PI * 2); g.fillStyle = `rgba(0,0,0,${0.45 - z * 0.15})`; g.fill();
    const body = g.createRadialGradient(x - r * 0.35, y - r * 0.45, r * 0.05, x, y, r);
    body.addColorStop(0, '#ffffff'); body.addColorStop(0.18, P.ball?.[0] ?? '#e8ecf2'); body.addColorStop(0.6, shade(P.ball?.[1] ?? '#7a828f', 0.1)); body.addColorStop(0.92, shade(P.ball?.[1] ?? '#7a828f', -0.6)); body.addColorStop(1, '#16181d');
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = body; g.fill();
    // the playfield reflected in its lower half
    g.save(); g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.clip();
    g.fillStyle = alpha(P.reflect ?? P.mode ?? '#88aaff', 0.28); g.beginPath(); g.ellipse(x, y + r * 0.55, r * 0.9, r * 0.4, 0, 0, Math.PI * 2); g.fill();
    g.restore();
    g.beginPath(); g.ellipse(x - r * 0.38, y - r * 0.42, r * 0.26, r * 0.18, -0.6, 0, Math.PI * 2); g.fillStyle = 'rgba(255,255,255,0.95)'; g.fill();
  }

  function draw(g, v) {
    if (!under) return;
    const now = performance.now() / 1000;
    const dt = Math.min(0.05, now - lastT); lastT = now;
    const att = !!v.ex?.att;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(under, 0, 0);
    g.setTransform(scale * dpr, 0, 0, scale * dpr, 0, 0);
    const banks = (s) => (s ? s.split('|') : []);
    const ln = banks(v.ln);
    const chase = (i) => att && (Math.floor(now * 7) + i) % 5 === 0;
    // Lamps.
    for (const n of inserts) {
      let on = 0, col = insertColor(n);
      if (n.kind === 'arrow') {
        const st = v.ar?.[n.i] ?? '0';
        if (st !== '0') {
          col = st === 'm' ? P.mode ?? '#ff4fd8' : st === 'w' ? `hsl(${(now * 200 + n.x) % 360},100%,62%)` : ARROW_COLORS[st];
          on = Math.sin(now * 9 + n.x * 0.05) > -0.35 ? 1 : 0.25;
        } else if (chase(n.i)) on = 0.7;
      } else if (n.kind === 'lane') {
        const skill = (v.k & 16) && ((v.k >> 5) & 7) === n.i && n.gi === LANE_GROUPS.indexOf(def.rules.skillLanes);
        if (skill) { col = '#ffe45a'; on = Math.sin(now * 12) > 0 ? 1 : 0.2; } else if (ln[n.gi]?.[n.i] === '1') on = 1; else if (chase(n.i + 2)) on = 0.6;
      } else if (n.kind === 'mode') {
        const st = v.md?.[n.i] ?? '0';
        if (st === '1') on = 0.85;
        else if (st === '2' || st === '3') on = Math.sin(now * (st === '2' ? 10 : 5)) > -0.2 ? 1 : 0.2;
        else if (chase(n.i + 1)) on = 0.5;
        if (st === '1' && v.ar?.includes('w')) col = `hsl(${(now * 200 + n.x) % 360},100%,62%)`;
      } else if (n.kind === 'mult') on = ((v.k >> 8) & 7) >= n.m ? 1 : 0;
      else if (n.kind === 'save') on = v.k & 4 ? (Math.sin(now * 8) > -0.2 ? 1 : 0.3) : 0;
      else if (n.kind === 'kick') on = v.k & (n.side === 'L' ? 1 : 2) ? 1 : 0;
      drawInsertLit(g, n, col, on);
    }
    // Discs and magnets.
    T.discs.forEach((d) => def.drawDisc?.(g, d, (v.ex?.t ?? now) * d.spin * (v.ex?.disc ?? 1), now, v));
    T.magnets.forEach((m, i) => {
      if (v.mg?.[i] !== '1') return;
      g.save(); g.globalCompositeOperation = 'lighter';
      const k = 0.6 + 0.4 * Math.sin(now * 14);
      const mg = g.createRadialGradient(m.x, m.y, m.r * 0.3, m.x, m.y, m.r * 2);
      mg.addColorStop(0, alpha(P.magnetOn ?? '#ff3355', 0.6 * k)); mg.addColorStop(1, alpha(P.magnetOn ?? '#ff3355', 0));
      g.fillStyle = mg; g.beginPath(); g.arc(m.x, m.y, m.r * 2, 0, Math.PI * 2); g.fill(); g.restore();
    });
    // Targets.
    const dr = banks(v.dr), up = banks(v.up);
    Object.values(T.drops).forEach((list, gi) => list.forEach((s, i) => target(g, s, dr[gi]?.[i] === '1' ? 'down' : 'up', P.drop ?? '#ff8c3c')));
    Object.values(T.ups).forEach((list, gi) => list.forEach((s, i) => target(g, s, up[gi]?.[i] === '1' ? 'lit' : 'off', s.color ?? P.standup ?? '#6dff8a')));
    // Spinners: a steel flag that turns on its wire.
    T.spinners.forEach((s, i) => {
      const a = v.sp?.[i] ?? 0, w = Math.cos(a);
      const mx = (s.ax + s.bx) / 2, my = (s.ay + s.by) / 2, dx = (s.bx - s.ax) / 2, dy = (s.by - s.ay) / 2, l = Math.hypot(dx, dy);
      g.save(); g.translate(mx, my); g.rotate(Math.atan2(dy, dx));
      g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillRect(-l + 3, 4, l * 2 - 6, Math.abs(w) * 9);
      const pl = g.createLinearGradient(0, -8, 0, 8); pl.addColorStop(0, w > 0 ? '#f4f6fa' : '#80868f'); pl.addColorStop(1, w > 0 ? '#80868f' : '#f4f6fa');
      g.fillStyle = pl; g.fillRect(-l + 3, -Math.abs(w) * 9, l * 2 - 6, Math.abs(w) * 9 + 1);
      g.strokeStyle = 'rgba(0,0,0,0.4)'; g.lineWidth = 0.8; g.strokeRect(-l + 3, -Math.abs(w) * 9, l * 2 - 6, Math.abs(w) * 9 + 1);
      g.restore();
      def.drawSpinner?.(g, s, a, now);
    });
    // Bumpers.
    T.bumpers.forEach((b, i) => bumper(g, b, (v.fx?.[i] ?? 0) / 9, now));
    // Sling kicks.
    T.slings.forEach((s, i) => {
      const f = (v.fx?.[T.bumpers.length + i] ?? 0) / 9;
      if (!f) return;
      g.save(); g.globalCompositeOperation = 'lighter';
      g.beginPath(); g.moveTo(...s.a); g.lineTo(...s.c); g.strokeStyle = alpha(P.sling[1], f); g.lineWidth = 9; g.lineCap = 'round'; g.stroke();
      g.restore();
    });
    // Toys.
    T.movers.forEach((m, i) => {
      const x = v.mv?.[i * 3] ?? 0, y = v.mv?.[i * 3 + 1] ?? 0, st = v.mv?.[i * 3 + 2] ?? 1;
      if (!st) return;
      if (m.kind !== 'ghost') { g.beginPath(); g.ellipse(x + 5, y + 8, m.r, m.r * 0.8, 0, 0, Math.PI * 2); g.fillStyle = 'rgba(0,0,0,0.4)'; g.fill(); }
      if (def.drawMover) def.drawMover(g, m, x, y, (st - 1) / 8, now, v);
      else { g.beginPath(); g.arc(x, y, m.r, 0, Math.PI * 2); g.fillStyle = '#ccc'; g.fill(); }
    });
    def.drawUnderBalls?.(g, v, now, T);
    // Plunger.
    const py = LANE.rest + ((v.p ?? 0) / 100) * LANE.travel;
    g.fillStyle = METAL(g, 476, 0, 490, 0); g.fillRect(478, py + 6, 10, 960 - py);
    g.fillStyle = '#20232a'; g.beginPath(); g.roundRect(470, py, 26, 8, 3); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(472, py + 1, 22, 1.5);
    // Flippers.
    T.flippers.forEach((f, i) => flipper(g, f, v.f?.[i] ?? f.rest * 1000));
    // Balls on the playfield, with a short trail when they're quick.
    const balls = [];
    for (let i = 0; i < (v.b?.length ?? 0); i += 3) balls.push([v.b[i], v.b[i + 1], v.b[i + 2] / 100]);
    if (trails.length !== balls.length) trails = balls.map(() => []);
    balls.forEach(([x, y, z], i) => {
      const tr = trails[i];
      tr.push([x, y]); if (tr.length > 6) tr.shift();
      if (z > 0) return;
      const [px, py2] = tr[0];
      if (Math.hypot(x - px, y - py2) > 40) {
        tr.forEach(([tx, ty], k) => { g.beginPath(); g.arc(tx, ty, R * (0.5 + k * 0.08), 0, Math.PI * 2); g.fillStyle = alpha(P.ballGlow ?? '#bfe3ff', 0.05 + k * 0.03); g.fill(); });
      }
      ball(g, x, y, R);
    });
    // Darkness (a torch round each ball).
    if (v.ex?.dark) {
      g.save();
      g.fillStyle = 'rgba(0,0,0,0.92)';
      g.beginPath(); g.rect(0, 0, W, H);
      for (const [x, y] of balls) { g.moveTo(x + 75, y); g.arc(x, y, 75, 0, Math.PI * 2, true); }
      g.fill('evenodd');
      for (const [x, y] of balls) {
        const tg = g.createRadialGradient(x, y, 30, x, y, 76); tg.addColorStop(0, 'rgba(0,0,0,0)'); tg.addColorStop(1, 'rgba(0,0,0,0.92)');
        g.fillStyle = tg; g.beginPath(); g.arc(x, y, 76, 0, Math.PI * 2); g.fill();
      }
      g.restore();
    }
    // Ramps and the apron over everything, then balls riding the ramps.
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (!v.ex?.dark) g.drawImage(over, 0, 0);
    g.setTransform(scale * dpr, 0, 0, scale * dpr, 0, 0);
    for (const [x, y, z] of balls) if (z > 0) ball(g, x, y, R * (1 + 0.22 * z), z);
    // Sparks.
    if (prev) {
      T.bumpers.forEach((b, i) => { if ((v.fx?.[i] ?? 0) >= 8 && (prev.fx?.[i] ?? 0) < 8) burst(b.x, b.y, P.bumper?.[1] ?? '#fff', 14, b.r); });
      T.slings.forEach((s, i) => { const k = T.bumpers.length + i; if ((v.fx?.[k] ?? 0) >= 8 && (prev.fx?.[k] ?? 0) < 8) burst((s.a[0] + s.c[0]) / 2, (s.a[1] + s.c[1]) / 2, P.sling[1], 8, 4); });
      const pd = banks(prev.dr);
      Object.values(T.drops).forEach((list, gi) => list.forEach((s, i) => { if (dr[gi]?.[i] === '1' && pd[gi]?.[i] !== '1') burst((s.ax + s.bx) / 2, (s.ay + s.by) / 2, P.drop ?? '#fff', 10, 4); }));
    }
    prev = v;
    if (sparks.length) {
      g.save(); g.globalCompositeOperation = 'lighter';
      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i];
        p.life -= dt; if (p.life <= 0) { sparks.splice(i, 1); continue; }
        p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.92; p.vy = p.vy * 0.92 + 300 * dt;
        g.strokeStyle = alpha(p.c, Math.min(1, p.life * 3)); g.lineWidth = 1.6;
        g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx * 0.02, p.y - p.vy * 0.02); g.stroke();
      }
      g.restore();
    }
    def.drawTop?.(g, v, now, T);
    const fl = (v.fx?.[v.fx.length - 1] ?? 0) / 9;
    if (fl) {
      g.save(); g.globalCompositeOperation = 'lighter';
      g.fillStyle = alpha(P.mode ?? '#ffffff', fl * 0.22); g.fillRect(0, 0, W, H);
      g.restore();
    }
    if (v.k & 8) {
      g.font = `bold 70px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillStyle = `rgba(255,40,40,${0.55 + 0.45 * Math.sin(now * 10)})`;
      g.fillText('TILT', 250, 470);
    }
  }
  function burst(x, y, c, n, r) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, s = 180 + Math.random() * 320;
      sparks.push({ x: x + Math.cos(a) * r, y: y + Math.sin(a) * r, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.25 + Math.random() * 0.3, c });
    }
    if (sparks.length > 300) sparks.splice(0, sparks.length - 300);
  }

  /** A small still of the empty table, for the table picker. */
  function thumb(canvas) {
    const s = canvas.height / H;
    const a = canvas.getContext('2d');
    const keep = [under, over, scale, dpr];
    layers(canvas.width, canvas.height, s, 1);
    a.drawImage(under, 0, 0); a.drawImage(over, 0, 0);
    [under, over, scale, dpr] = keep;
  }
  /** The table's art alone at full size (for the backglass). */
  function artCanvas(w, h, sx, sy, sw, sh) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const a = c.getContext('2d');
    a.setTransform(w / sw, 0, 0, h / sh, -sx * w / sw, -sy * h / sh);
    def.art(a, T);
    return c;
  }

  return { layers, draw, thumb, artCanvas };
}
