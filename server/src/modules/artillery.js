import { sql } from '../db.js';
import {
  WEAPONS, WEAPON_IDS, KINDS, TANK_HP, TURN_SECONDS, MAX_PLAYERS,
  makeGround, groundWith, crater, heightAt, placeTanks, newWind, flyShot, blastDamage, rng,
  MOVES, moveProblem, FOG, arsenalOf, research, PIVOT, FIELD, windAt, addScan, shotSurvey, apexOf, forecastWind,
} from '../../public/js/activities/artillerySim.js';

/**
 * Artillery: field guns on a 3D field take turns shelling each other; last one standing wins.
 * The page draws it (public/js/activities/artillery.js); this keeps the game and decides every
 * shot with the shared physics (artillerySim.js), so everyone sees the same flight, the same
 * craters and the same damage. The ground is never sent: a seed and the list of craters is
 * enough for the page to make it again.
 *
 * Phases: lobby (join, then anyone in it starts) -> play (turns) -> over (rematch) -> play...
 * One player alone gets a practice target that doesn't shoot back.
 *
 * Fog of war (d.fog, chosen in the lobby; d.fogGame for the game on): each player has their own
 * intel (d.intel[uid]): the ground they've surveyed (circles), where they've seen the others and
 * when, rough fixes from muzzle flashes, wind telemetry from their shells, a forecast of the wind
 * aloft and whether a weather drone is up for them. Everything that goes out is made for whoever
 * it goes to (viewFor): a gun they haven't found has no position, a shell from one has only the
 * second half of its flight. Out of the game (watching, or knocked out) you see everything. The
 * guns are placed from a seed that's never sent (placeSeed), so the field's seed doesn't give
 * them away.
 *
 * Ops (from a player):
 *   { t:'join' }  { t:'leave' }  { t:'start' }  { t:'rematch' }  { t:'lobby' }
 *   { t:'fire', weapon, bearing, elevation, power }   only the player whose turn it is
 *   { t:'move', x, z }   relocate: the player whose turn it is, once a turn, MOVES a game, up to
 *                        MOVE_RANGE metres; the turn goes on (they still fire)
 *   { t:'skip' }   the player whose turn it is, or anyone once that player has left or run out of time
 *   { t:'fog', on }   in the lobby: fog of war for the next game
 *   { t:'drone' }   (fog) launch a scout drone: FOG.DRONES a game, one drone of either kind a turn
 *   { t:'dronePts', pts:[x, z, ...] }   where it's flown since the last batch (a few a second); the
 *                        server surveys under it, tells its owner of guns it passes over
 *                        ({ t:'contact', k, x, y, z }) and those guns' players that it's about
 *                        ({ t:'buzz', by, pts, spotted })
 *   { t:'droneEnd' }   it's landed (or its battery's out: the server ends it anyway)
 *   { t:'weather' }   (fog) a weather drone: the exact winds aloft for FOG.WEATHER_TURNS of your turns
 *   { t:'research' }   instead of firing: a random weapon not yet found (sim research()), the
 *                        player's lab grows a stage; the turn passes. To everyone:
 *                        { t:'researched', k, weapon, lab, state }
 * To each player, made for them: { t:'state', ... }, { t:'shot', by, weapon, aim, paths, impacts,
 * hits, state, hidden?, contacts?, tele?, survey? } and { t:'moved', k, from?, to?, hidden?, state }.
 * Live aiming (the turret turning as you aim) goes as ephemeral messages; nothing to store.
 */

const TARGET = 0; // the practice target's uid

const fresh = () => ({ phase: 'lobby', seed: 1, kind: 'hills', craters: [], players: [], turn: 0, wind: { x: 0, z: 0 }, round: 0, winner: null, turnStarted: 0, games: 0, moved: false, droned: false, fog: true, fogGame: false, intel: null });

const stateMsg = (inst) => {
  const d = inst.data;
  return {
    t: 'state', phase: d.phase, seed: d.seed, kind: d.kind, craters: d.craters, players: d.players, turn: d.turn,
    wind: d.wind, round: d.round, winner: d.winner, moved: !!d.moved, droned: !!d.droned, fog: d.fog !== false, fogGame: !!d.fogGame && d.phase !== 'lobby',
    droneUp: inst.drone?.kind ?? null,
    turnLeft: d.phase === 'play' ? Math.min(TURN_SECONDS, Math.max(0, TURN_SECONDS - Math.round((Date.now() - d.turnStarted) / 1000))) : null,
    busyFor: Math.max(0, (inst.busyUntil ?? 0) - Date.now()),
  };
};

/** Does uid see everything? Yes with no fog, out of a game, watching, or knocked out. */
function seesAll(d, uid) {
  if (!d.fogGame || d.phase !== 'play') return true;
  const me = d.players.find((p) => p.uid === uid);
  return !me || !me.alive || !d.intel?.[uid];
}
/** Does uid know exactly where gun k is right now? */
function knows(d, uid, k) {
  if (seesAll(d, uid)) return true;
  const p = d.players[k], s = d.intel[uid].seen[k];
  return !!p && (p.uid === uid || !p.alive || (!!s && !s.stale && s.x === p.x && s.z === p.z));
}
const r2 = (v) => Math.round(v * 100) / 100;

/** The state as uid may see it. */
function viewFor(inst, uid) {
  const d = inst.data, base = stateMsg(inst);
  if (seesAll(d, uid)) return { ...base, met: { exact: true, aloft: d.wind } };
  const k = d.players.findIndex((p) => p.uid === uid), me = d.players[k], I = d.intel[uid];
  const players = d.players.map((p, i) => {
    if (i === k || !p.alive) return p;
    if (Math.hypot(p.x - me.x, p.z - me.z) <= FOG.SIGHT) I.seen[i] = { x: p.x, y: p.y, z: p.z, round: d.round };
    const s = I.seen[i], f = I.flash[i];
    const out = { uid: p.uid, hp: p.hp, alive: p.alive, kills: p.kills, damage: p.damage, arsenal: p.arsenal, lab: p.lab, moves: p.moves, drones: p.drones, weather: p.weather };
    if (s) Object.assign(out, { x: s.x, y: s.y, z: s.z, seen: s.round, stale: !!s.stale || s.x !== p.x || s.z !== p.z });
    else out.hidden = true;
    if (s && !out.stale) out.aim = p.aim;
    if (f && (!s || out.stale || f.round > s.round)) out.flash = f;
    return out;
  });
  const exact = I.met > 0;
  return {
    ...base, players, scan: I.scan,
    wind: exact ? d.wind : forecastWind(d.wind, I.fc?.ea ?? 0, I.fc?.es ?? 0),
    met: { exact, left: I.met, surface: windAt(d.wind, me.y + PIVOT), tele: I.tele },
  };
}

/** Send each person in the activity their own version of a message (made once per person). */
function toEach(inst, make) {
  const made = new Map();
  for (const [sid, uid] of inst.members) {
    if (!made.has(uid)) made.set(uid, make(uid));
    const op = made.get(uid);
    if (op) inst.io.to(sid).emit('mod:op', { id: inst.id, from: 0, op });
  }
}
const toUid = (inst, uid, op) => { for (const [sid, u] of inst.members) if (u === uid) inst.io.to(sid).emit('mod:op', { id: inst.id, from: 0, op }); };
const toAll = (inst) => toEach(inst, (uid) => viewFor(inst, uid));
/** New dice for everyone's forecast aloft (the wind's just changed). */
function rollForecasts(d) {
  for (const I of Object.values(d.intel ?? {})) I.fc = { ea: Math.random() * 2 - 1, es: Math.random() * 2 - 1 };
}
function saveSoon(inst) {
  clearTimeout(inst.saveTimer);
  inst.saveTimer = setTimeout(() => artilleryType.save(inst), 1500);
}
const fail = (m) => { const e = new Error(m); e.expose = true; throw e; };
const present = (inst, uid) => [...inst.members.values()].includes(uid);

function ground(inst) {
  const d = inst.data;
  if (!inst.H || inst.Hkey !== `${d.seed}:${d.kind}:${d.games}`) {
    inst.H = groundWith(d.seed, d.kind, d.craters);
    inst.Hkey = `${d.seed}:${d.kind}:${d.games}`;
  }
  return inst.H;
}

function newGame(inst) {
  const d = inst.data;
  d.games += 1;
  d.seed = (Math.random() * 2 ** 31) >>> 0;
  d.kind = KINDS[Math.floor(Math.random() * KINDS.length)];
  d.craters = [];
  inst.H = makeGround(d.seed, d.kind);
  inst.Hkey = `${d.seed}:${d.kind}:${d.games}`;
  // Humans only; a lone player gets a practice target.
  const humans = d.players.filter((p) => p.uid !== TARGET);
  const roster = humans.length === 1 ? [...humans, { uid: TARGET }] : humans;
  // A fresh order each game.
  for (let i = roster.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [roster[i], roster[j]] = [roster[j], roster[i]]; }
  // Placed from a seed of their own that's never sent: the ground's seed doesn't give them away.
  d.placeSeed = (Math.random() * 2 ** 31) >>> 0;
  const spots = placeTanks(d.placeSeed, roster.length, inst.H);
  d.players = roster.map((p, i) => ({
    uid: p.uid, x: spots[i].x, y: spots[i].y, z: spots[i].z, hp: TANK_HP, alive: true, kills: 0, damage: 0,
    arsenal: ['shell'], lab: 0,
    moves: MOVES, drones: FOG.DRONES, weather: FOG.WEATHER,
    // Start pointing at the middle of the field.
    aim: { bearing: Math.round(((Math.atan2(-spots[i].x, spots[i].z) * 180) / Math.PI + 360) % 360), elevation: 40, power: 60 },
  }));
  d.fogGame = d.fog !== false;
  d.intel = d.fogGame ? Object.fromEntries(d.players.filter((p) => p.uid !== TARGET).map((p) => [p.uid, {
    scan: [[Math.round(p.x), Math.round(p.z), FOG.HOME]], seen: {}, flash: {}, tele: [], met: 0, fc: null,
  }])) : null;
  d.phase = 'play';
  d.round = 1;
  d.winner = null;
  d.wind = newWind(rng(d.seed ^ 77));
  rollForecasts(d);
  d.turn = 0;
  if (d.players[0].uid === TARGET) d.turn = 1;
  startTurn(inst);
}

function startTurn(inst) {
  const d = inst.data;
  d.moved = false;
  d.droned = false;
  // The clock starts once the last shot has landed.
  d.turnStarted = Math.max(Date.now(), inst.busyUntil ?? 0);
  clearTimeout(inst.turnTimer);
  inst.turnTimer = setTimeout(() => {
    if (d.phase !== 'play') return;
    nextTurn(inst);
    toAll(inst);
    saveSoon(inst);
  }, TURN_SECONDS * 1000 + Math.max(0, (inst.busyUntil ?? 0) - Date.now()));
}

function nextTurn(inst) {
  const d = inst.data;
  endDrone(inst, false);
  const n = d.players.length;
  for (let k = 1; k <= n; k++) {
    const i = (d.turn + k) % n;
    const p = d.players[i];
    if (!p.alive || p.uid === TARGET) continue;
    if (i <= d.turn) d.round += 1;
    d.turn = i;
    d.wind = newWind(Math.random, d.wind);
    rollForecasts(d);
    // A weather drone stays up for a few of its owner's turns.
    const I = d.intel?.[p.uid];
    if (I?.met > 0) I.met -= 1;
    startTurn(inst);
    return;
  }
}

function checkOver(inst) {
  const d = inst.data;
  const alive = d.players.filter((p) => p.alive);
  const humans = d.players.filter((p) => p.uid !== TARGET);
  const practice = humans.length === 1;
  const humansAlive = alive.filter((p) => p.uid !== TARGET);
  if (practice ? humansAlive.length === 0 || alive.length === 1 : alive.length <= 1) {
    d.phase = 'over';
    d.winner = alive.length === 1 ? alive[0].uid : null;
    clearTimeout(inst.turnTimer);
    endDrone(inst, false);
    return true;
  }
  return false;
}

function fire(inst, op, user) {
  const d = inst.data;
  if (d.phase !== 'play') fail('No game on');
  if (Date.now() < (inst.busyUntil ?? 0)) fail('Wait for the last shot to land');
  const me = d.players[d.turn];
  if (!me || me.uid !== user.id) fail('Not your turn');
  const weapon = WEAPON_IDS.includes(op.weapon) ? op.weapon : 'shell';
  if (!arsenalOf(me).includes(weapon)) fail(`You haven't got ${WEAPONS[weapon].name} yet`);
  const num = (v, lo, hi) => { const x = Number(v); if (!Number.isFinite(x)) fail('Bad aim'); return Math.max(lo, Math.min(hi, x)); };
  const aim = { bearing: ((num(op.bearing, -720, 720) % 360) + 360) % 360, elevation: num(op.elevation, 0, 89), power: num(op.power, 5, 100) };
  me.aim = { bearing: Math.round(aim.bearing * 10) / 10, elevation: Math.round(aim.elevation * 10) / 10, power: Math.round(aim.power * 10) / 10 };
  endDrone(inst, false);

  const H = ground(inst);
  const shooter = d.turn;
  const wind = { ...d.wind }; // the wind it flew in (the next turn gets its own)
  const { paths, impacts } = flyShot(H, d.players, shooter, aim, d.wind, weapon, (Math.random() * 2 ** 31) >>> 0);
  const W = WEAPONS[weapon];
  const hits = [];
  for (const im of impacts) {
    for (let k = 0; k < d.players.length; k++) {
      const p = d.players[k];
      if (!p.alive) continue;
      const dmg = blastDamage(weapon, im, p, im.tank === k);
      if (dmg <= 0) continue;
      p.hp = Math.max(0, p.hp - dmg);
      if (k !== shooter) me.damage += dmg;
      hits.push({ k, dmg, t: im.t });
      if (p.hp === 0) {
        p.alive = false;
        if (k !== shooter) me.kills += 1;
        hits.at(-1).killed = true;
      }
    }
    const c = [im.x, im.z, Math.round(W.radius * 8) / 10, W.crater];
    crater(H, ...c);
    d.craters.push(c);
  }
  // Guns settle onto the ground that's left.
  for (const p of d.players) p.y = Math.round(heightAt(H, p.x, p.z) * 100) / 100;

  // What the shell tells its gun, and what everyone else sees of it.
  let survey = null, contacts = [], tele = null;
  const I = d.fogGame ? d.intel?.[me.uid] : null;
  if (I) {
    survey = shotSurvey(paths, impacts);
    addScan(I.scan, survey.map((c) => c.slice(0, 3)));
    d.players.forEach((p, k) => {
      if (k === shooter) return;
      const near = impacts.some((im) => Math.hypot(im.x - p.x, im.z - p.z) <= FOG.IMPACT_SPOT) || hits.some((x) => x.k === k);
      if (!near) return;
      if (!knows(d, me.uid, k)) contacts.push(k);
      I.seen[k] = { x: p.x, y: p.y, z: p.z, round: d.round };
    });
    // A star shell lights up all round where it comes down.
    if (W.flare) {
      for (const im of impacts) {
        addScan(I.scan, [[im.x, im.z, W.flare]]);
        survey.push([im.x, im.z, W.flare, im.t]);
        d.players.forEach((p, k) => {
          if (k === shooter || Math.hypot(im.x - p.x, im.z - p.z) > W.flare) return;
          if (!knows(d, me.uid, k) && !contacts.includes(k)) contacts.push(k);
          I.seen[k] = { x: p.x, y: p.y, z: p.z, round: d.round };
        });
      }
    }
    const top = apexOf(paths[0]), w = windAt(wind, top.y);
    tele = { round: d.round, y: Math.round(top.y), x: r2(w.x), z: r2(w.z) };
    I.tele = [tele, ...I.tele].slice(0, 3);
  }
  if (d.fogGame) {
    // The flash and the boom give the gun away, roughly, to everyone who doesn't know where it is.
    for (const [uid, J] of Object.entries(d.intel ?? {})) {
      if (Number(uid) === me.uid || knows(d, Number(uid), shooter)) continue;
      const a = Math.random() * Math.PI * 2, off = Math.random() * FOG.FLASH_ERR * 0.6;
      J.flash[shooter] = { x: Math.round(me.x + Math.cos(a) * off), z: Math.round(me.z + Math.sin(a) * off), r: FOG.FLASH_ERR, round: d.round };
    }
  }

  const flight = Math.max(0, ...paths.map((p) => p[p.length - 4] ?? 0));
  // As long as the pages watch it go off (a big blast longer; see stepShot).
  inst.busyUntil = Date.now() + flight * 1000 + (W.nuke ? 8100 : W.radius >= 40 ? 3600 : 2500);
  if (!checkOver(inst)) nextTurn(inst);
  saveSoon(inst);
  // From a gun you haven't found you see the shell only coming down, from the top of its arc.
  const cut = apexOf(paths[0]).t;
  const trimmed = paths.map((path, n) => {
    if (n > 0) return path;
    let i = 0;
    while (i + 8 < path.length && path[i + 4] <= cut) i += 4;
    return path.slice(i);
  });
  toEach(inst, (uid) => {
    const full = uid === user.id || knows(d, uid, shooter);
    const msg = { t: 'shot', by: user.id, shooter, weapon, aim: full ? aim : null, wind: uid === user.id || seesAll(d, uid) ? wind : null, paths: full ? paths : trimmed, impacts, hits, state: viewFor(inst, uid) };
    if (!full) msg.hidden = true;
    if (uid === user.id && I) Object.assign(msg, { contacts, tele, survey });
    return msg;
  });
}

function move(inst, op, user) {
  const d = inst.data;
  if (d.phase !== 'play') fail('No game on');
  if (Date.now() < (inst.busyUntil ?? 0)) fail('Wait for the last shot to land');
  const k = d.turn, me = d.players[k];
  if (!me || me.uid !== user.id) fail('Not your turn');
  if (d.moved) fail('Once a turn');
  if ((me.moves ?? MOVES) <= 0) fail('No moves left');
  const x = Math.round(Number(op.x) * 10) / 10, z = Math.round(Number(op.z) * 10) / 10;
  const why = moveProblem(d.players, k, x, z);
  if (why) fail(why);
  const from = { x: me.x, y: me.y, z: me.z };
  me.x = x;
  me.z = z;
  me.y = Math.round(heightAt(ground(inst), x, z) * 100) / 100;
  me.moves = (me.moves ?? MOVES) - 1;
  d.moved = true;
  if (d.fogGame && d.intel) {
    // The new spot is surveyed as you dig in; everyone hears you've gone.
    if (d.intel[me.uid]) addScan(d.intel[me.uid].scan, [[x, z, FOG.MOVE_SCAN]]);
    for (const [uid, J] of Object.entries(d.intel)) {
      if (Number(uid) === me.uid) continue;
      if (J.seen[k]) J.seen[k].stale = true;
      if (J.flash[k]) J.flash[k].stale = true;
    }
  }
  saveSoon(inst);
  const to = { x: me.x, y: me.y, z: me.z };
  toEach(inst, (uid) => (uid === user.id || seesAll(inst.data, uid)
    ? { t: 'moved', k, from, to, state: viewFor(inst, uid) }
    : { t: 'moved', k, hidden: true, state: viewFor(inst, uid) }));
}

// ---------- research ----------

function doResearch(inst, user) {
  const d = inst.data;
  if (d.phase !== 'play') fail('No game on');
  if (Date.now() < (inst.busyUntil ?? 0)) fail('Wait for the last shot to land');
  const k = d.turn, me = d.players[k];
  if (!me || me.uid !== user.id) fail('Not your turn');
  const have = arsenalOf(me);
  const weapon = research(have, Math.random());
  if (!weapon) fail('Nothing left to find: you have every weapon');
  endDrone(inst, false);
  me.arsenal = [...have, weapon];
  me.lab = (me.lab ?? 0) + 1;
  if (!checkOver(inst)) nextTurn(inst);
  saveSoon(inst);
  toEach(inst, (uid) => ({ t: 'researched', k, weapon, lab: me.lab, state: viewFor(inst, uid) }));
}

// ---------- drones ----------

function canLaunch(inst, user) {
  const d = inst.data;
  if (d.phase !== 'play') fail('No game on');
  if (!d.fogGame) fail('Drones are for games with fog of war');
  if (Date.now() < (inst.busyUntil ?? 0)) fail('Wait for the last shot to land');
  const me = d.players[d.turn];
  if (!me || me.uid !== user.id) fail('Not your turn');
  if (d.droned || inst.drone) fail('One drone a turn');
  return me;
}

function launchDrone(inst, user) {
  const d = inst.data, me = canLaunch(inst, user);
  if ((me.drones ?? 0) <= 0) fail('No scout drones left');
  me.drones -= 1;
  d.droned = true;
  inst.drone = { kind: 'scout', uid: user.id, k: d.turn, at: Date.now(), x: me.x, z: me.z, dist: 0, lx: me.x, lz: me.z, spotted: new Set(), heard: new Set() };
  clearTimeout(inst.droneTimer);
  inst.droneTimer = setTimeout(() => { endDrone(inst, true); }, (FOG.DRONE_BATTERY + 6) * 1000);
}

/** Where the drone has flown: survey under it, find guns, tell those it flies near. */
function dronePts(inst, op, user) {
  const D = inst.drone, d = inst.data;
  if (!D || D.uid !== user.id) return;
  if (Date.now() - D.at > (FOG.DRONE_BATTERY + 4) * 1000) return;
  const pts = Array.isArray(op.pts) ? op.pts.slice(0, 400) : [];
  const I = d.intel?.[user.id];
  if (!I) return;
  const lim = FIELD / 2 + 150, maxDist = FOG.DRONE_SPEED * FOG.DRONE_BATTERY + 60, flown = [];
  for (let i = 0; i + 1 < pts.length; i += 2) {
    const x = Number(pts[i]), z = Number(pts[i + 1]);
    if (!Number.isFinite(x) || !Number.isFinite(z) || Math.abs(x) > lim || Math.abs(z) > lim) break;
    const step = Math.hypot(x - D.x, z - D.z);
    if (D.dist + step > maxDist) break;
    D.dist += step;
    D.x = x; D.z = z;
    flown.push(x, z);
    if (Math.hypot(x - D.lx, z - D.lz) >= FOG.DRONE_STEP) { addScan(I.scan, [[x, z, FOG.DRONE_SCAN]]); D.lx = x; D.lz = z; }
    d.players.forEach((p, k) => {
      if (k === D.k || !p.alive) return;
      const dd = Math.hypot(p.x - x, p.z - z);
      if (dd <= FOG.DRONE_SPOT) {
        I.seen[k] = { x: p.x, y: p.y, z: p.z, round: d.round };
        if (!D.spotted.has(k)) { D.spotted.add(k); toUid(inst, user.id, { t: 'contact', k, x: p.x, y: p.y, z: p.z }); }
      }
    });
  }
  if (!flown.length) return;
  // Those it flies near hear it (and are told if it's seen them), with where they saw it go.
  const heard = new Map();
  for (const p of d.players) {
    if (p.uid === user.id || p.uid === TARGET || !p.alive) continue;
    const near = [];
    for (let i = 0; i < flown.length; i += 2) if (Math.hypot(flown[i] - p.x, flown[i + 1] - p.z) <= FOG.DRONE_HEARD) near.push(Math.round(flown[i]), Math.round(flown[i + 1]));
    if (near.length) heard.set(p.uid, { t: 'buzz', by: user.id, pts: near, spotted: D.spotted.has(d.players.indexOf(p)) });
  }
  for (const [uid, msg] of heard) toUid(inst, uid, msg);
}

/** The drone's down: send everyone the state (its owner's survey has grown). */
function endDrone(inst, announce = true) {
  if (!inst.drone) return;
  clearTimeout(inst.droneTimer);
  inst.drone = null;
  if (announce) { saveSoon(inst); toAll(inst); }
}

function launchWeather(inst, user) {
  const d = inst.data, me = canLaunch(inst, user);
  if ((me.weather ?? 0) <= 0) fail('No weather drones left');
  me.weather -= 1;
  d.droned = true;
  d.intel[user.id].met = FOG.WEATHER_TURNS;
}

export const artilleryType = {
  initialState: () => fresh(),
  load(inst) {
    let s = null;
    try { s = JSON.parse(inst.row.state); } catch { /* fresh */ }
    inst.data = s && Array.isArray(s.players) ? { ...fresh(), ...s } : fresh();
    // A game saved before fog of war carries on without it.
    if (inst.data.fogGame && !inst.data.intel) inst.data.fogGame = false;
    if (inst.data.phase === 'play') startTurn(inst);
  },
  save(inst) {
    sql('UPDATE modules SET state = ? WHERE id = ?').run(JSON.stringify(inst.data), inst.id);
  },
  snapshot: (inst, uid) => viewFor(inst, uid),
  applyOp(inst, op, user) {
    const d = inst.data;
    switch (op.t) {
      case 'join': {
        if (d.phase === 'play') fail('A game is on: you can join the next one');
        if (d.players.some((p) => p.uid === user.id)) return null;
        if (d.players.filter((p) => p.uid !== TARGET).length >= MAX_PLAYERS) fail(`${MAX_PLAYERS} guns at most`);
        d.players = d.players.filter((p) => p.uid !== TARGET);
        d.players.push({ uid: user.id });
        if (d.phase === 'over') d.phase = 'lobby';
        break;
      }
      case 'leave': {
        if (d.phase === 'play') fail('Not during a game');
        d.players = d.players.filter((p) => p.uid !== user.id && p.uid !== TARGET);
        break;
      }
      case 'start':
      case 'rematch': {
        if (d.phase === 'play') fail('A game is on');
        if (!d.players.some((p) => p.uid === user.id)) fail('Join first');
        // Only those still here play again.
        d.players = d.players.filter((p) => p.uid !== TARGET && present(inst, p.uid));
        if (!d.players.length) fail('Nobody to play');
        newGame(inst);
        break;
      }
      case 'lobby': {
        if (d.phase !== 'over') fail('Not now');
        d.phase = 'lobby';
        d.players = d.players.filter((p) => p.uid !== TARGET).map((p) => ({ uid: p.uid }));
        break;
      }
      case 'fire':
        fire(inst, op, user);
        return null;
      case 'move':
        move(inst, op, user);
        return null;
      case 'fog': {
        if (d.phase === 'play') fail('Not during a game');
        if (!d.players.some((p) => p.uid === user.id)) fail('Join first');
        d.fog = !!op.on;
        break;
      }
      case 'drone':
        launchDrone(inst, user);
        break;
      case 'dronePts':
        dronePts(inst, op, user);
        return null;
      case 'droneEnd':
        if (inst.drone?.uid === user.id) endDrone(inst, true);
        return null;
      case 'weather':
        launchWeather(inst, user);
        break;
      case 'research':
        doResearch(inst, user);
        return null;
      case 'skip': {
        if (d.phase !== 'play') fail('No game on');
        const cur = d.players[d.turn];
        const late = Date.now() - d.turnStarted > TURN_SECONDS * 1000;
        if (cur.uid !== user.id && present(inst, cur.uid) && !late) fail('It\'s their turn');
        if (Date.now() < (inst.busyUntil ?? 0)) fail('Wait for the last shot to land');
        nextTurn(inst);
        break;
      }
      case 'concede': {
        if (d.phase !== 'play') fail('No game on');
        const p = d.players.find((x) => x.uid === user.id);
        if (!p?.alive) fail('You\'re not in this game');
        p.alive = false;
        p.hp = 0;
        if (!checkOver(inst) && d.players[d.turn] === p) nextTurn(inst);
        break;
      }
      default:
        fail('Unknown operation');
    }
    saveSoon(inst);
    toAll(inst);
    return null;
  },
  onIdle(inst) {
    clearTimeout(inst.saveTimer);
    clearTimeout(inst.turnTimer);
    endDrone(inst, false);
    artilleryType.save(inst);
  },
};
