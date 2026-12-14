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
const G_ACC = 1300;
const STEP = 1 / 720;
const MAX_V = 2600;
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
      const s = { ax, ay, bx, by, r: 2, e: 0.45, ...o };
      const dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy) || 1;
      s.nx = dy / l; s.ny = -dx / l;
      T.segs.push(s);
      return s;
    },
    wall(pts, o = {}) {
      for (let i = 1; i < pts.length; i++) B.seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], o);
      if (!o.hidden) T.lines.push({ pts, style: o.style ?? 'wall' });
    },
    post(x, y, r = 5, e = 0.6) { const c = { x, y, r, e }; T.circles.push(c); T.posts.push(c); },
    bumper(id, x, y, r = 24) { const c = { x, y, r, e: 0.5, kind: 'bumper', id }; T.circles.push(c); T.bumpers.push(c); },
    sling(id, a, b, c) {
      B.seg(a[0], a[1], b[0], b[1], { e: 0.4, r: 3 });
      B.seg(b[0], b[1], c[0], c[1], { e: 0.4, r: 3 });
      B.seg(a[0], a[1], c[0], c[1], { e: 0.6, r: 3, kind: 'sling', id });
      T.slings.push({ id, a, b, c });
    },
    divider(x, y0, y1) { B.seg(x, y0, x, y1, { r: 4, e: 0.5 }); T.dividers.push({ x, y0, y1 }); },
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
        ball.vx = id === 'L' ? 60 : -60; ball.vy = -1550;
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
        b.vx += nx * 620; b.vy += ny * 620;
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
      b.vx += nx * 560; b.vy += ny * 560;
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
    if (m.kind === 'bumper') { b.vx += nx * (m.kick ?? 380); b.vy += ny * (m.kick ?? 380); }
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
    if (rel < 0) { b.vx -= 1.3 * rel * nx; b.vy -= 1.3 * rel * ny; }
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
    const dt = realDt * G.timeScale;
    G.now += dt;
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
          if (h.kind === 'magnet') { const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2; b.vx = Math.cos(a) * 1150; b.vy = Math.sin(a) * 1150; }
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
      if (b.auto != null && G.now >= b.auto) { b.auto = null; b.vy = -1750; snd('plunge'); }
      b.px = b.x; b.py = b.y;
      b.vy += G_ACC * dt;
      if (!b.inLane) b.vx += G.wind * dt;
      const fr = G.rain ? 0.45 : 0.12;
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
    if (ball) { ball.vy = -(450 + 1550 * G.pull); snd('plunge'); }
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
      k: (G.kick.L ? 1 : 0) | (G.kick.R ? 2 : 0) | (G.now < G.saveUntil && G.mode === 'play' && G.saveUntil < 1e8 ? 4 : 0) | (G.tilted ? 8 : 0)
        | (G.skill >= 0 && G.balls.some((b) => b.inLane) ? 16 + (G.skill << 5) : 0) | (G.mult << 8),
      fx: [...T.bumpers.map((c) => Math.round((G.fx.b[c.id] ?? 0) * 9)), ...T.slings.map((s) => Math.round((G.fx.s[s.id] ?? 0) * 9)), Math.round(G.fx.flash * 9)],
      mg: T.magnets.map((m) => (G.magnetOn[m.id] ? 1 : 0)).join(''),
      ex: { dark: G.dark ? 1 : 0, rain: G.rain ? 1 : 0, wind: Math.round(G.wind), slow: G.timeScale < 1 ? 1 : 0, disc: G.discBoost, t: Math.round(G.now * 100) / 100, ...(HK.view?.(api) ?? {}) },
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

const ARROW_COLORS = { m: null, j: '#ffd23f', k: '#ff6b2e', l: '#43e8ff', s: '#ffffff', w: null };

export function createRenderer(T) {
  const def = T.def, P = def.pal;
  let under = null, over = null, scale = 1, dpr = 1;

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

  function drawUnder(a) {
    def.art(a, T);
    a.lineCap = 'round'; a.lineJoin = 'round';
    // Orbit lanes, faintly.
    for (const r of T.rails) {
      if (r.raised) continue;
      a.save();
      a.strokeStyle = P.orbit ?? 'rgba(255,255,255,0.12)'; a.lineWidth = 30; a.globalAlpha = 0.35;
      a.beginPath(); r.pts.forEach(([x, y], i) => (i ? a.lineTo(x, y) : a.moveTo(x, y))); a.stroke();
      a.restore();
    }
    // Walls.
    for (const l of T.lines) {
      a.beginPath();
      l.pts.forEach(([x, y], i) => (i ? a.lineTo(x, y) : a.moveTo(x, y)));
      if (P.wallGlow) { a.strokeStyle = P.wallGlow; a.lineWidth = 10; a.stroke(); }
      a.strokeStyle = P.wall; a.lineWidth = P.wallWidth ?? 3; a.stroke();
    }
    a.strokeStyle = P.gate ?? '#ffcf5a'; a.lineWidth = 3;
    a.beginPath(); a.moveTo(466, 300); a.lineTo(500, 262); a.stroke();
    a.fillStyle = 'rgba(255,255,255,0.03)'; a.fillRect(466, 300, 34, 660);
    for (const d of T.dividers) { a.strokeStyle = P.divider ?? P.wall; a.lineWidth = 8; a.beginPath(); a.moveTo(d.x, d.y0); a.lineTo(d.x, d.y1); a.stroke(); }
    for (const c of T.posts) { a.fillStyle = P.post ?? P.sling[1]; a.beginPath(); a.arc(c.x, c.y, c.r + 1, 0, Math.PI * 2); a.fill(); }
    for (const s of T.slings) {
      a.beginPath(); a.moveTo(...s.a); a.lineTo(...s.b); a.lineTo(...s.c); a.closePath();
      a.fillStyle = P.sling[0]; a.fill();
      a.strokeStyle = P.sling[1]; a.lineWidth = 3; a.stroke();
    }
    for (const sc of T.scoops) {
      a.beginPath(); a.arc(sc.x, sc.y, 19, 0, Math.PI * 2); a.fillStyle = '#000'; a.fill();
      a.strokeStyle = P.scoop ?? P.wall; a.lineWidth = 3; a.stroke();
    }
    for (const m of T.magnets) {
      a.beginPath(); a.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      a.fillStyle = 'rgba(0,0,0,0.35)'; a.fill(); a.strokeStyle = P.magnet ?? '#888'; a.lineWidth = 2; a.stroke();
    }
    for (const s of T.spinners) {
      a.strokeStyle = 'rgba(255,255,255,0.35)'; a.lineWidth = 2;
      for (const [x, y] of [[s.ax, s.ay], [s.bx, s.by]]) { a.beginPath(); a.arc(x, y, 3, 0, Math.PI * 2); a.stroke(); }
    }
    // Labels.
    for (const l of T.labels) {
      a.save(); a.translate(l.x, l.y); if (l.rot) a.rotate(l.rot);
      a.font = `${l.bold === false ? '' : 'bold '}${l.size ?? 9}px ${l.font ?? P.font ?? '"Trebuchet MS", sans-serif'}`;
      a.textAlign = 'center'; a.fillStyle = l.color ?? 'rgba(255,255,255,0.6)';
      if (l.glow) { a.shadowColor = l.glow; a.shadowBlur = 10; }
      a.fillText(l.text, 0, 0); a.restore();
    }
    // Standard inserts.
    a.font = `bold 9px ${P.font ?? '"Trebuchet MS", sans-serif'}`; a.textAlign = 'center'; a.fillStyle = 'rgba(255,255,255,0.45)';
    a.fillText((def.rules.saveName ?? 'SHOOT AGAIN').toUpperCase(), 250, 905);
  }

  function drawOver(o) {
    for (const r of T.rails) {
      if (!r.raised) continue;
      o.save();
      o.lineCap = 'round'; o.lineJoin = 'round';
      const path = () => { o.beginPath(); r.pts.forEach(([x, y], i) => (i ? o.lineTo(x, y) : o.moveTo(x, y))); };
      o.shadowColor = 'rgba(0,0,0,0.6)'; o.shadowBlur = 12; o.shadowOffsetX = 6; o.shadowOffsetY = 8;
      path(); o.strokeStyle = r.color ?? P.ramp ?? 'rgba(160,220,255,0.28)'; o.lineWidth = 30; o.stroke();
      o.shadowColor = 'transparent';
      path(); o.strokeStyle = r.rail ?? P.rampRail ?? 'rgba(255,255,255,0.75)'; o.lineWidth = 34; o.globalCompositeOperation = 'source-over';
      o.setLineDash([]); o.lineWidth = 2;
      // two rails either side
      for (const side of [-15, 15]) {
        o.beginPath();
        for (let i = 0; i < r.pts.length; i++) {
          const p = r.pts[i], q = r.pts[Math.min(r.pts.length - 1, i + 1)], pp = r.pts[Math.max(0, i - 1)];
          const dx = q[0] - pp[0], dy = q[1] - pp[1], l = Math.hypot(dx, dy) || 1;
          const x = p[0] - dy / l * side, y = p[1] + dx / l * side;
          i ? o.lineTo(x, y) : o.moveTo(x, y);
        }
        o.stroke();
      }
      // the mouth
      const [x0, y0] = r.pts[0];
      o.fillStyle = r.rail ?? P.rampRail ?? 'rgba(255,255,255,0.75)';
      o.beginPath(); o.arc(x0, y0, 4, 0, Math.PI * 2); o.fill();
      o.restore();
    }
    def.overArt?.(o, T);
  }

  function lamp(g, x, y, r, on, color, blink = false, t = 0) {
    const lit = on && (!blink || Math.sin(t * 12) > 0);
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2);
    g.fillStyle = lit ? color : 'rgba(255,255,255,0.08)';
    if (lit) { g.shadowColor = color; g.shadowBlur = 12; }
    g.fill(); g.shadowBlur = 0;
    g.strokeStyle = 'rgba(255,255,255,0.25)'; g.lineWidth = 1; g.stroke();
  }
  function arrow(g, a, st, t) {
    let col = ARROW_COLORS[st];
    if (st === 'm') col = P.mode ?? '#ff4fd8';
    if (st === 'w') col = `hsl(${(t * 200 + a.x) % 360},100%,65%)`;
    const lit = st !== '0' && Math.sin(t * 9 + a.x * 0.05) > -0.4;
    g.save(); g.translate(a.x, a.y); g.rotate(a.a ?? -Math.PI / 2);
    g.beginPath(); g.moveTo(10, 0); g.lineTo(-7, -8); g.lineTo(-3, 0); g.lineTo(-7, 8); g.closePath();
    g.fillStyle = lit ? col : 'rgba(255,255,255,0.1)';
    if (lit) { g.shadowColor = col; g.shadowBlur = 14; }
    g.fill(); g.shadowBlur = 0;
    g.strokeStyle = 'rgba(255,255,255,0.3)'; g.lineWidth = 1; g.stroke();
    g.restore();
  }
  function ball(g, x, y, r) {
    const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.4, 1, x, y, r);
    gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.35, P.ball?.[0] ?? '#d7dbe6'); gr.addColorStop(1, P.ball?.[1] ?? '#5a6070');
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2);
    g.fillStyle = gr; g.shadowColor = P.ballGlow ?? 'rgba(160,220,255,0.8)'; g.shadowBlur = 8; g.fill(); g.shadowBlur = 0;
  }

  function draw(g, v, cw, ch) {
    if (!under) return;
    const t = v.ex?.t ?? performance.now() / 1000;
    const now = performance.now() / 1000;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(under, 0, 0);
    g.setTransform(scale * dpr, 0, 0, scale * dpr, 0, 0);
    const banks = (s) => (s ? s.split('|') : []);
    // Lanes.
    const ln = banks(v.ln);
    Object.values(T.lanes).forEach((list, gi) => list.forEach((l, i) => {
      const skill = (v.k & 16) && ((v.k >> 5) & 7) === i && gi === Object.keys(T.lanes).indexOf(def.rules.skillLanes);
      lamp(g, l.x, l.y + (l.lampDy ?? 40), 7, ln[gi]?.[i] === '1' || skill, skill ? '#ffe45a' : P.lane ?? '#5affd2', skill, now);
    }));
    // Arrows.
    T.arrows.forEach((a, i) => arrow(g, a, v.ar?.[i] ?? '0', now));
    // Bumpers.
    T.bumpers.forEach((b, i) => {
      const f = (v.fx?.[i] ?? 0) / 9;
      if (def.drawBumper) { def.drawBumper(g, b, f, now); return; }
      const [c0, c1, c2] = P.bumper;
      g.beginPath(); g.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      const gr = g.createRadialGradient(b.x - 6, b.y - 6, 2, b.x, b.y, b.r);
      gr.addColorStop(0, f > 0 ? '#ffffff' : c0); gr.addColorStop(0.5, f > 0 ? c0 : c1); gr.addColorStop(1, c2);
      g.fillStyle = gr; g.shadowColor = c1; g.shadowBlur = 8 + f * 30; g.fill(); g.shadowBlur = 0;
      g.strokeStyle = P.bumperRing ?? '#fff'; g.lineWidth = 3; g.stroke();
      g.beginPath(); g.arc(b.x, b.y, b.r * 0.38, 0, Math.PI * 2); g.fillStyle = f > 0 ? '#fff' : (P.bumperCap ?? '#ffe9a8'); g.fill();
    });
    // Sling flashes.
    T.slings.forEach((s, i) => {
      const f = (v.fx?.[T.bumpers.length + i] ?? 0) / 9;
      if (!f) return;
      g.beginPath(); g.moveTo(...s.a); g.lineTo(...s.c);
      g.strokeStyle = `rgba(255,255,255,${f})`; g.lineWidth = 6; g.stroke();
    });
    // Drop targets and standups.
    const dr = banks(v.dr), up = banks(v.up);
    Object.values(T.drops).forEach((list, gi) => list.forEach((s, i) => {
      const down = dr[gi]?.[i] === '1';
      target(g, s, down ? 'down' : 'up', P.drop ?? '#ff8c3c');
    }));
    Object.values(T.ups).forEach((list, gi) => list.forEach((s, i) => {
      const lit = up[gi]?.[i] === '1';
      target(g, s, lit ? 'lit' : 'off', s.color ?? P.standup ?? '#6dff8a');
    }));
    // Spinners.
    T.spinners.forEach((s, i) => {
      const a = v.sp?.[i] ?? 0;
      const w = Math.abs(Math.cos(a));
      const mx = (s.ax + s.bx) / 2, my = (s.ay + s.by) / 2;
      const dx = (s.bx - s.ax) / 2, dy = (s.by - s.ay) / 2;
      g.save();
      g.strokeStyle = P.spinner ?? '#e6e6f0'; g.lineWidth = 3 + 5 * w;
      g.beginPath(); g.moveTo(mx - dx, my - dy); g.lineTo(mx + dx, my + dy); g.stroke();
      g.restore();
      def.drawSpinner?.(g, s, a, now);
    });
    // Discs and magnets.
    T.discs.forEach((d) => {
      if (def.drawDisc) { def.drawDisc(g, d, t * d.spin * (v.ex?.disc ?? 1), now, v); return; }
    });
    T.magnets.forEach((m, i) => {
      if (v.mg?.[i] === '1') { g.beginPath(); g.arc(m.x, m.y, m.r + 4 + Math.sin(now * 10) * 3, 0, Math.PI * 2); g.strokeStyle = P.magnetOn ?? '#ff3355'; g.lineWidth = 3; g.shadowColor = g.strokeStyle; g.shadowBlur = 14; g.stroke(); g.shadowBlur = 0; }
    });
    // Moving toys.
    T.movers.forEach((m, i) => {
      const x = v.mv?.[i * 3] ?? 0, y = v.mv?.[i * 3 + 1] ?? 0, st = v.mv?.[i * 3 + 2] ?? 1;
      if (!st) return;
      if (def.drawMover) def.drawMover(g, m, x, y, (st - 1) / 8, now, v);
      else { g.beginPath(); g.arc(x, y, m.r, 0, Math.PI * 2); g.fillStyle = '#ccc'; g.fill(); }
    });
    // Standard lamps: kickbacks, ball save, bonus multiplier.
    if (def.rules.kickback) {
      lamp(g, 65, 742, 6, v.k & 1, P.kick ?? '#ffcf5a');
      if (def.rules.kickback.includes('R')) lamp(g, 435, 742, 6, v.k & 2, P.kick ?? '#ffcf5a');
    }
    lamp(g, 250, 885, 8, v.k & 4, P.save ?? '#5ad8ff', true, now);
    const mult = (v.k >> 8) & 7;
    g.font = `bold 11px ${P.font ?? '"Trebuchet MS", sans-serif'}`; g.textAlign = 'center';
    [2, 3, 4, 5].forEach((m, i) => {
      const on = mult >= m;
      g.fillStyle = on ? (P.multLit ?? '#ffe45a') : 'rgba(255,255,255,0.15)';
      if (on) { g.shadowColor = g.fillStyle; g.shadowBlur = 8; }
      g.fillText(`${m}X`, 205 + i * 30, 818); g.shadowBlur = 0;
    });
    def.drawUnderBalls?.(g, v, now, T);
    // Plunger.
    const py = LANE.rest + ((v.p ?? 0) / 100) * LANE.travel;
    g.fillStyle = '#9aa3b8'; g.fillRect(472, py, 22, 960 - py);
    g.fillStyle = '#e8ecf5'; g.fillRect(470, py, 26, 6);
    // Flippers.
    T.flippers.forEach((f, i) => {
      const a = (v.f?.[i] ?? f.rest * 1000) / 1000;
      const ang = f.side > 0 ? a : Math.PI - a;
      const ex = f.x + Math.cos(ang) * f.len, ey = f.y + Math.sin(ang) * f.len;
      const nx = -Math.sin(ang), ny = Math.cos(ang);
      g.beginPath();
      g.moveTo(f.x + nx * f.r0, f.y + ny * f.r0);
      g.lineTo(ex + nx * f.r1, ey + ny * f.r1);
      g.arc(ex, ey, f.r1, ang + Math.PI / 2, ang - Math.PI / 2, true);
      g.lineTo(f.x - nx * f.r0, f.y - ny * f.r0);
      g.arc(f.x, f.y, f.r0, ang - Math.PI / 2, ang + Math.PI / 2, true);
      g.closePath();
      g.fillStyle = P.flipper?.[0] ?? '#f2f4ff'; g.shadowColor = P.flipper?.[2] ?? '#7fe6ff'; g.shadowBlur = 10; g.fill(); g.shadowBlur = 0;
      g.strokeStyle = P.flipper?.[1] ?? '#ff4f9a'; g.lineWidth = 3; g.stroke();
      g.beginPath(); g.arc(f.x, f.y, 3, 0, Math.PI * 2); g.fillStyle = '#555'; g.fill();
    });
    // Balls on the playfield.
    const raised = [];
    for (let i = 0; i < (v.b?.length ?? 0); i += 3) {
      if (v.b[i + 2] > 0) { raised.push([v.b[i], v.b[i + 1], v.b[i + 2] / 100]); continue; }
      ball(g, v.b[i], v.b[i + 1], R);
    }
    // Darkness (a flashlight round each ball).
    if (v.ex?.dark) {
      g.save();
      g.fillStyle = 'rgba(0,0,0,0.9)';
      g.beginPath(); g.rect(0, 0, W, H);
      for (let i = 0; i < v.b.length; i += 3) { g.moveTo(v.b[i] + 70, v.b[i + 1]); g.arc(v.b[i], v.b[i + 1], 70, 0, Math.PI * 2, true); }
      g.fill('evenodd');
      g.restore();
    }
    // Ramps above, then balls riding them.
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (!v.ex?.dark) g.drawImage(over, 0, 0);
    g.setTransform(scale * dpr, 0, 0, scale * dpr, 0, 0);
    for (const [x, y, z] of raised) {
      g.beginPath(); g.arc(x + 6 * z, y + 8 * z, R, 0, Math.PI * 2); g.fillStyle = 'rgba(0,0,0,0.35)'; g.fill();
      ball(g, x, y, R * (1 + 0.25 * z));
    }
    def.drawTop?.(g, v, now, T);
    const fl = (v.fx?.[v.fx.length - 1] ?? 0) / 9;
    if (fl) { g.fillStyle = `rgba(255,255,255,${fl * 0.25})`; g.fillRect(0, 0, W, H); }
    if (v.k & 8) {
      g.font = 'bold 64px "Trebuchet MS", sans-serif'; g.textAlign = 'center';
      g.fillStyle = `rgba(255,60,60,${0.5 + 0.5 * Math.sin(now * 10)})`;
      g.fillText('TILT', 250, 480);
    }
  }
  function target(g, s, state, color) {
    const dx = s.bx - s.ax, dy = s.by - s.ay, l = Math.hypot(dx, dy);
    g.save();
    g.translate((s.ax + s.bx) / 2, (s.ay + s.by) / 2);
    g.rotate(Math.atan2(dy, dx));
    if (state === 'down') { g.strokeStyle = color; g.globalAlpha = 0.3; g.lineWidth = 1; g.strokeRect(-l / 2, -4, l, 8); }
    else {
      g.fillStyle = state === 'off' ? shade(color) : color;
      if (state === 'lit' || state === 'up') { g.shadowColor = color; g.shadowBlur = state === 'lit' ? 14 : 4; }
      g.fillRect(-l / 2, -5, l, 10);
      g.shadowBlur = 0;
      g.fillStyle = 'rgba(255,255,255,0.45)'; g.fillRect(-l / 2 + 2, -3, l - 4, 2);
    }
    g.restore();
  }
  const shade = (c) => (c.startsWith('#') && c.length === 7 ? `rgba(${parseInt(c.slice(1, 3), 16) >> 1},${parseInt(c.slice(3, 5), 16) >> 1},${parseInt(c.slice(5, 7), 16) >> 1},1)` : c);

  /** A small still of the empty table, for the table picker. */
  function thumb(canvas) {
    const s = canvas.height / H;
    const a = canvas.getContext('2d');
    const keep = [under, over, scale, dpr];
    layers(canvas.width, canvas.height, s, 1);
    a.drawImage(under, 0, 0); a.drawImage(over, 0, 0);
    [under, over, scale, dpr] = keep;
  }

  return { layers, draw, thumb };
}
