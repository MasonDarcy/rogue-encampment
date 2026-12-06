/**
 * Arcade: one person hosts a game (the emulator runs in their app and streams video + sound to
 * everyone in the activity over WebRTC), and friends take controller seats 2-4. Button presses
 * travel straight to the host over a data channel; this file only keeps who's hosting and who
 * sits where, and relays the WebRTC setup (see modules.js 'mod:signal').
 *
 * Nothing about the game itself (ROM, saves) touches the server.
 *
 * Ops: { t:'host', title, rom } { t:'unhost' } { t:'pause', on } { t:'sit', seat: 2..4 } { t:'stand' } { t:'title', title }
 */
import fs from 'node:fs';
import path from 'node:path';
import { DATA_DIR } from '../config.js';

const SEATS = [2, 3, 4];

/*
 * The library's "last played" record, shared by every Arcade: Shared Files path ->
 * { at, by, title }. Small, so one JSON file.
 */
const PLAYS_FILE = path.join(DATA_DIR, 'arcade-plays.json');
let plays = {};
try { plays = JSON.parse(fs.readFileSync(PLAYS_FILE, 'utf8')); } catch { /* none yet */ }
const savePlays = () => fs.writeFile(PLAYS_FILE, JSON.stringify(plays), () => {});
const clean = (v) => (typeof v === 'string' ? v.replace(/\.[^.]{1,5}$/, '').replace(/[_]+/g, ' ').trim().slice(0, 80) : '');

function stateMsg(inst) {
  const d = inst.data;
  return { t: 'state', host: d.host, seats: d.seats, plays };
}
function broadcast(inst) {
  inst.io.to(inst.room).emit('mod:op', { id: inst.id, from: 0, op: stateMsg(inst) });
  publish(inst);
}
function publish(inst) {
  const h = inst.data.host;
  inst.setInfo(h ? { title: h.title, hostId: h.userId, players: 1 + Object.keys(inst.data.seats).length, paused: !!h.paused } : null);
}

export const arcadeType = {
  load(inst) {
    inst.data = { host: null, seats: {} };
  },
  snapshot: (inst) => stateMsg(inst),
  applyOp(inst, op, user) {
    const d = inst.data;
    const fail = (m) => { const e = new Error(m); e.expose = true; throw e; };
    switch (op.t) {
      case 'host': {
        if (d.host && d.host.userId !== user.id) fail('Someone is already hosting a game here');
        d.host = { userId: user.id, title: clean(op.title) || 'A game', startedAt: Date.now() };
        // Hosted from the library (Shared Files): remember it for the tiles.
        if (typeof op.rom === 'string' && op.rom.length < 500 && !op.rom.includes('..')) {
          plays[op.rom] = { at: Date.now(), by: user.id, title: d.host.title };
          const keys = Object.keys(plays);
          if (keys.length > 500) for (const k of keys.sort((a, b) => plays[a].at - plays[b].at).slice(0, keys.length - 500)) delete plays[k];
          savePlays();
        }
        for (const [s, uid] of Object.entries(d.seats)) if (uid === user.id) delete d.seats[s];
        break;
      }
      case 'unhost':
        if (!d.host) return null;
        if (d.host.userId !== user.id && !user.isAdmin) fail('Only the host can stop the game');
        d.host = null;
        d.seats = {};
        break;
      case 'pause':
        if (!d.host || d.host.userId !== user.id) fail('Only the host can pause the game');
        d.host.paused = !!op.on;
        break;
      case 'title':
        if (!d.host || d.host.userId !== user.id) fail('Only the host can rename the game');
        d.host.title = clean(op.title) || d.host.title;
        break;
      case 'sit': {
        if (!d.host) fail('Nobody is hosting a game yet');
        if (d.host.userId === user.id) fail('The host is always player 1');
        const seat = Number(op.seat);
        if (!SEATS.includes(seat)) fail('Bad seat');
        if (d.seats[seat] && d.seats[seat] !== user.id) fail('That seat is taken');
        for (const [s, uid] of Object.entries(d.seats)) if (uid === user.id) delete d.seats[s];
        d.seats[seat] = user.id;
        break;
      }
      case 'stand':
        for (const [s, uid] of Object.entries(d.seats)) if (uid === user.id) delete d.seats[s];
        break;
      default:
        fail('Unknown arcade operation');
    }
    broadcast(inst);
    return null; // broadcast() already told everyone, sender included
  },
  /** Someone closed the activity: free their seat, and end the game if they were hosting. */
  onMemberLeave(inst, userId) {
    const d = inst.data;
    let changed = false;
    if (d.host?.userId === userId) { d.host = null; d.seats = {}; changed = true; }
    for (const [s, uid] of Object.entries(d.seats)) if (uid === userId) { delete d.seats[s]; changed = true; }
    if (changed) broadcast(inst);
  },
  onIdle(inst) {
    inst.data = { host: null, seats: {} };
  },
};
