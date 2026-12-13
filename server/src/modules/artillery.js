import { sql } from '../db.js';
import {
  WEAPONS, WEAPON_IDS, KINDS, TANK_HP, TURN_SECONDS, MAX_PLAYERS,
  makeGround, groundWith, crater, heightAt, placeTanks, newWind, flyShot, blastDamage, rng,
  MOVES, moveProblem,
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
 * Ops (from a player):
 *   { t:'join' }  { t:'leave' }  { t:'start' }  { t:'rematch' }  { t:'lobby' }
 *   { t:'fire', weapon, bearing, elevation, power }   only the player whose turn it is
 *   { t:'move', x, z }   relocate: the player whose turn it is, once a turn, MOVES a game, up to
 *                        MOVE_RANGE metres; the turn goes on (they still fire)
 *   { t:'skip' }   the player whose turn it is, or anyone once that player has left or run out of time
 * To everyone: { t:'state', ... }, { t:'shot', by, weapon, aim, paths, impacts, hits, state } and
 * { t:'moved', k, from, to, state }.
 * Live aiming (the turret turning as you aim) goes as ephemeral messages; nothing to store.
 */

const TARGET = 0; // the practice target's uid

const fresh = () => ({ phase: 'lobby', seed: 1, kind: 'hills', craters: [], players: [], turn: 0, wind: { x: 0, z: 0 }, round: 0, winner: null, turnStarted: 0, games: 0, moved: false });

const stateMsg = (inst) => {
  const d = inst.data;
  return {
    t: 'state', phase: d.phase, seed: d.seed, kind: d.kind, craters: d.craters, players: d.players, turn: d.turn,
    wind: d.wind, round: d.round, winner: d.winner, moved: !!d.moved, turnLeft: d.phase === 'play' ? Math.min(TURN_SECONDS, Math.max(0, TURN_SECONDS - Math.round((Date.now() - d.turnStarted) / 1000))) : null,
    busyFor: Math.max(0, (inst.busyUntil ?? 0) - Date.now()),
  };
};
const toAll = (inst, op) => inst.io.to(inst.room).emit('mod:op', { id: inst.id, from: 0, op });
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
  const spots = placeTanks(d.seed, roster.length, inst.H);
  d.players = roster.map((p, i) => ({
    uid: p.uid, x: spots[i].x, y: spots[i].y, z: spots[i].z, hp: TANK_HP, alive: true, kills: 0, damage: 0,
    ammo: Object.fromEntries(WEAPON_IDS.map((w) => [w, WEAPONS[w].ammo])),
    moves: MOVES,
    // Start pointing at the middle of the field.
    aim: { bearing: Math.round(((Math.atan2(-spots[i].x, spots[i].z) * 180) / Math.PI + 360) % 360), elevation: 40, power: 60 },
  }));
  d.phase = 'play';
  d.round = 1;
  d.winner = null;
  d.wind = newWind(rng(d.seed ^ 77));
  d.turn = 0;
  if (d.players[0].uid === TARGET) d.turn = 1;
  startTurn(inst);
}

function startTurn(inst) {
  const d = inst.data;
  d.moved = false;
  // The clock starts once the last shot has landed.
  d.turnStarted = Math.max(Date.now(), inst.busyUntil ?? 0);
  clearTimeout(inst.turnTimer);
  inst.turnTimer = setTimeout(() => {
    if (d.phase !== 'play') return;
    nextTurn(inst);
    toAll(inst, stateMsg(inst));
    saveSoon(inst);
  }, TURN_SECONDS * 1000 + Math.max(0, (inst.busyUntil ?? 0) - Date.now()));
}

function nextTurn(inst) {
  const d = inst.data;
  const n = d.players.length;
  for (let k = 1; k <= n; k++) {
    const i = (d.turn + k) % n;
    const p = d.players[i];
    if (!p.alive || p.uid === TARGET) continue;
    if (i <= d.turn) d.round += 1;
    d.turn = i;
    d.wind = newWind(Math.random, d.wind);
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
  if (me.ammo[weapon] === 0) fail(`No ${WEAPONS[weapon].name} left`);
  const num = (v, lo, hi) => { const x = Number(v); if (!Number.isFinite(x)) fail('Bad aim'); return Math.max(lo, Math.min(hi, x)); };
  const aim = { bearing: ((num(op.bearing, -720, 720) % 360) + 360) % 360, elevation: num(op.elevation, 0, 89), power: num(op.power, 5, 100) };
  me.aim = { bearing: Math.round(aim.bearing * 10) / 10, elevation: Math.round(aim.elevation * 10) / 10, power: Math.round(aim.power * 10) / 10 };
  if (me.ammo[weapon] > 0) me.ammo[weapon] -= 1;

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

  const flight = Math.max(0, ...paths.map((p) => p[p.length - 4] ?? 0));
  inst.busyUntil = Date.now() + flight * 1000 + 2500;
  if (!checkOver(inst)) nextTurn(inst);
  saveSoon(inst);
  toAll(inst, { t: 'shot', by: user.id, shooter, weapon, aim, wind, paths, impacts, hits, state: stateMsg(inst) });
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
  saveSoon(inst);
  toAll(inst, { t: 'moved', k, from, to: { x: me.x, y: me.y, z: me.z }, state: stateMsg(inst) });
}

export const artilleryType = {
  initialState: () => fresh(),
  load(inst) {
    let s = null;
    try { s = JSON.parse(inst.row.state); } catch { /* fresh */ }
    inst.data = s && Array.isArray(s.players) ? { ...fresh(), ...s } : fresh();
    if (inst.data.phase === 'play') startTurn(inst);
  },
  save(inst) {
    sql('UPDATE modules SET state = ? WHERE id = ?').run(JSON.stringify(inst.data), inst.id);
  },
  snapshot: (inst) => stateMsg(inst),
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
    toAll(inst, stateMsg(inst));
    return null;
  },
  onIdle(inst) {
    clearTimeout(inst.saveTimer);
    clearTimeout(inst.turnTimer);
    artilleryType.save(inst);
  },
};
