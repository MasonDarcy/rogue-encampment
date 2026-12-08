/**
 * Arcade: SNES games played together.
 *
 * One person's app runs the emulator (the host) and streams it to everyone in the activity over
 * WebRTC; button presses travel straight to the host over a data channel. This file is the
 * shared state around that "console": who hosts it, who holds which controller, handing the
 * console to someone else, taking turns, and what's happening in the game.
 *
 * Seats 1-4 are controllers, independent of who hosts: the host is a machine, not a player.
 * They usually sit at P1, but can give it away (relay turns) or just watch.
 *
 * Handoff: the host saves the exact moment (see arcadeSaves.js) and names who gets it
 * (op 'handoff'); that person's app loads the same game and save, then takes over ('takeover').
 * Seats don't move, so nobody's controller changes.
 *
 * Ops:
 *   { t:'host', title, rom, mod, save }      start hosting (save: the save it continues from)
 *   { t:'unhost' } { t:'pause', on, away }   stop / pause
 *   { t:'sit', seat: 1..4 } { t:'stand' }    take / leave a controller
 *   { t:'give', seat, to }                   pass your controller (or, as host, any) to someone
 *   { t:'handoff', to, save } { t:'takeover' } { t:'handoffCancel' }
 *   { t:'ask' } { t:'askCancel' }            ask the host for the console / take it back
 *   { t:'relay', mode: off|timer|death, minutes } { t:'queue', on } { t:'next' }
 *   { t:'hud', hud } { t:'event', text, kind }  the host's game reader: status line, happenings
 *   { t:'watch', watch } { t:'unwatch', id }  trackers friends made with the memory search
 *   { t:'pcStart', game } { t:'pcJoin' } { t:'pcLeave' } { t:'pcEnd' }
 *                                            PC games: not emulated here, each player runs the
 *                                            game on their own computer (the desktop app can
 *                                            launch it). The Arcade just shows who's playing.
 */
import fs from 'node:fs';
import { netlog, nameOf } from '../netwatch.js';
import path from 'node:path';
import { DATA_DIR } from '../config.js';
import { getSave } from '../arcadeSaves.js';

// Two controller ports; a Multitap in port 2 makes it five.
const SEATS = [1, 2, 3, 4, 5];
const seatsFor = (h) => (h?.multitap ? 5 : 2);

/*
 * The library's "last played" record, shared by every Arcade: Shared Files path ->
 * { at, by, title }. Small, so one JSON file.
 */
const PLAYS_FILE = path.join(DATA_DIR, 'arcade-plays.json');
let plays = {};
try { plays = JSON.parse(fs.readFileSync(PLAYS_FILE, 'utf8')); } catch { /* none yet */ }
const savePlays = () => fs.writeFile(PLAYS_FILE, JSON.stringify(plays), () => {});
/*
 * Trackers ("watches"): values in a game's RAM that friends found with the memory search and
 * named, shared by everyone who plays that game. Keyed by the game's title (mods included).
 * { id, label, addr ($7E0000-$7FFFFF), size 1|2, offset (shown = value + offset),
 *   event: none|down|up|change|zero, kind: death|game, text, by }
 */
const WATCH_FILE = path.join(DATA_DIR, 'arcade-watches.json');
let watches = {};
try { watches = JSON.parse(fs.readFileSync(WATCH_FILE, 'utf8')); } catch { /* none yet */ }
const saveWatches = () => fs.writeFile(WATCH_FILE, JSON.stringify(watches), () => {});
const gameKey = (title) => String(title ?? '').toLowerCase().trim();
const watchesFor = (title) => watches[gameKey(title)] ?? [];

const clean = (v) => (typeof v === 'string' ? v.replace(/\.[^.]{1,5}$/, '').replace(/[_]+/g, ' ').replace(/[{}]/g, '').trim().slice(0, 80) : '');
const okPath = (p) => typeof p === 'string' && p.length > 0 && p.length < 500 && !p.includes('..');

/* PC games the Arcade can show a session for (the client has the same list, with details). */
const PC_GAMES = { 'dkr-r': 'Diddy Kong Racing', soh: 'Zelda: Ocarina of Time' };

const fresh = () => ({ pc: null, host: null, seats: {}, pending: null, ask: null, relay: { mode: 'off', minutes: 5, queue: [], turnAt: 0 }, resume: null, hud: null, events: [] });

function stateMsg(inst) {
  const d = inst.data;
  return { t: 'state', pc: d.pc, host: d.host, seats: d.seats, pending: d.pending, ask: d.ask, relay: d.relay, resume: d.resume, hud: d.hud, events: d.events, watches: d.host ? watchesFor(d.host.title) : [], plays };
}
function broadcast(inst) {
  inst.io.to(inst.room).emit('mod:op', { id: inst.id, from: 0, op: stateMsg(inst) });
  publish(inst);
}
const send = (inst, op) => inst.io.to(inst.room).emit('mod:op', { id: inst.id, from: 0, op });
function publish(inst) {
  const h = inst.data.host;
  const pc = inst.data.pc;
  if (pc && !h) { inst.setInfo({ title: pc.title, hostId: pc.by, players: pc.players.length, paused: false }); return; }
  inst.setInfo(h ? { title: h.title, hostId: h.userId, players: Object.keys(inst.data.seats).length, paused: !!h.paused } : null);
}
const members = (inst) => new Set(inst.members.values());
const seatOf = (d, uid) => Number(Object.entries(d.seats).find(([, u]) => u === uid)?.[0] ?? 0);
const unseat = (d, uid) => { for (const [s, u] of Object.entries(d.seats)) if (u === uid) delete d.seats[s]; };

function event(inst, text, kind = 'info') {
  const e = { at: Date.now(), text: String(text).slice(0, 140), kind };
  inst.data.events = [...inst.data.events.slice(-19), e];
  send(inst, { t: 'event', e });
}

/** The game just stopped (host left or pressed Stop): offer to continue from its latest save. */
function offerResume(inst, h) {
  const d = inst.data;
  d.resume = null;
  if (!h?.rom) return;
  const latest = h.lastSave && getSave(h.lastSave);
  if (latest && Date.now() - latest.at < 6 * 3600_000) d.resume = { save: latest.id, title: h.title, rom: h.rom, mod: h.mod || '', by: h.userId, at: latest.at };
}

/** Relay: hand P1 to the next person in the queue. */
function rotate(inst, why) {
  const d = inst.data;
  const q = d.relay.queue.filter((u) => members(inst).has(u));
  d.relay.queue = q;
  d.relay.turnAt = Date.now();
  if (!q.length) return false;
  const cur = d.seats[1];
  const next = q[(q.indexOf(cur) + 1) % q.length];
  if (next === cur) return false;
  const theirs = seatOf(d, next);
  unseat(d, next);
  d.seats[1] = next;
  if (theirs && cur) d.seats[theirs] = cur; // swap: whoever had P1 takes their controller
  event(inst, `${why ? `${why} ` : ''}Next up: {${next}}`, 'turn');
  return true;
}

function tick(inst) {
  const d = inst.data;
  let changed = false;
  if (d.pending && Date.now() - d.pending.at > 60_000) { d.pending = null; changed = true; event(inst, 'The handoff timed out', 'warn'); }
  if (d.ask && Date.now() - d.ask.at > 30_000) { d.ask = null; changed = true; }
  const r = d.relay;
  if (d.host && !d.host.paused && r.mode === 'timer' && r.queue.length > 1 && Date.now() - r.turnAt >= r.minutes * 60_000) changed = rotate(inst, 'Time\'s up!') || changed;
  if (changed) broadcast(inst);
}

export const arcadeType = {
  load(inst) {
    inst.data = fresh();
    inst.timer = setInterval(() => tick(inst), 2000);
    inst.timer.unref?.();
  },
  snapshot: (inst) => stateMsg(inst),
  applyOp(inst, op, user) {
    const d = inst.data;
    const fail = (m) => { const e = new Error(m); e.expose = true; throw e; };
    const isHost = d.host?.userId === user.id;
    switch (op.t) {
      case 'pcStart': {
        const title = PC_GAMES[op.game];
        if (!title) fail('Unknown game');
        if (d.host) fail('Stop the console game first');
        if (d.pc && d.pc.game !== op.game) fail(`${d.pc.title} is already going here`);
        if (!d.pc) {
          d.pc = { game: op.game, title, by: user.id, startedAt: Date.now(), players: [] };
          event(inst, `{${user.id}} started ${title}`, 'start');
          netlog('pcgame-start', `${nameOf(user.id)} started ${title} (a PC game) from the Arcade`, { uid: user.id });
        }
        if (!d.pc.players.includes(user.id)) d.pc.players.push(user.id);
        break;
      }
      case 'pcJoin':
        if (!d.pc) fail('Nobody is playing a PC game here');
        if (d.pc.players.includes(user.id)) return null;
        if (d.pc.players.length >= 12) fail('The game is full here');
        d.pc.players.push(user.id);
        event(inst, `{${user.id}} joined ${d.pc.title}`, 'info');
        netlog('pcgame-join', `${nameOf(user.id)} joined ${d.pc.title} with ${d.pc.players.filter((u) => u !== user.id).map(nameOf).join(', ')}`, { uid: user.id });
        break;
      case 'pcLeave':
        if (!d.pc?.players.includes(user.id)) return null;
        d.pc.players = d.pc.players.filter((u) => u !== user.id);
        if (!d.pc.players.length) { event(inst, `${d.pc.title} is over`, 'info'); netlog('pcgame-end', `${d.pc.title} is over (everyone left)`, { uid: user.id }); d.pc = null; }
        break;
      case 'pcEnd':
        if (!d.pc) return null;
        if (!d.pc.players.includes(user.id) && !user.isAdmin) fail('Only a player can end it');
        event(inst, `{${user.id}} ended ${d.pc.title}`, 'info');
        netlog('pcgame-end', `${nameOf(user.id)} ended ${d.pc.title} after ${Math.max(1, Math.round((Date.now() - d.pc.startedAt) / 60000))} min`, { uid: user.id });
        d.pc = null;
        break;
      case 'host': {
        if (d.host && !isHost) fail('Someone is already hosting a game here');
        if (d.pc) fail(`${d.pc.title} is going here: end it first`);
        const rom = okPath(op.rom) ? op.rom : '';
        d.host = { userId: user.id, title: clean(op.title) || 'A game', rom, mod: okPath(op.mod) ? op.mod : '', multitap: !!op.multitap, startedAt: Date.now(), paused: false, lastSave: typeof op.save === 'string' ? op.save.slice(0, 40) : null };
        d.pending = null; d.ask = null; d.resume = null; d.hud = null;
        // Hosted from the library (Shared Files): remember it for the tiles.
        if (rom) {
          plays[rom] = { at: Date.now(), by: user.id, title: d.host.title };
          const keys = Object.keys(plays);
          if (keys.length > 500) for (const k of keys.sort((a, b) => plays[a].at - plays[b].at).slice(0, keys.length - 500)) delete plays[k];
          savePlays();
        }
        for (const k of Object.keys(d.seats)) if (Number(k) > seatsFor(d.host)) delete d.seats[k];
        if (!seatOf(d, user.id) && !d.seats[1]) d.seats[1] = user.id;
        event(inst, op.save ? `{${user.id}} picked up ${d.host.title} from a save` : `{${user.id}} started ${d.host.title}`, 'start');
        break;
      }
      case 'unhost':
        if (!d.host) return null;
        if (!isHost && !user.isAdmin) fail('Only the host can stop the game');
        offerResume(inst, d.host);
        d.host = null; d.pending = null; d.ask = null; d.hud = null;
        break;
      case 'pause':
        if (!isHost) fail('Only the host can pause the game');
        d.host.paused = !!op.on;
        d.host.away = !!(op.on && op.away);
        break;
      case 'saved': // the host made a save of this game: it's what "continue" picks up
        if (!isHost) fail('Only the host saves the game');
        if (getSave(op.save)?.rom === d.host.rom) d.host.lastSave = op.save;
        return null;
      case 'sit': {
        const seat = Number(op.seat);
        if (!SEATS.includes(seat) || (d.host && seat > seatsFor(d.host))) fail('Bad seat');
        if (d.seats[seat] && d.seats[seat] !== user.id) fail('That seat is taken');
        unseat(d, user.id);
        d.seats[seat] = user.id;
        break;
      }
      case 'stand':
        unseat(d, user.id);
        break;
      case 'give': {
        const seat = Number(op.seat);
        const to = Number(op.to);
        if (!SEATS.includes(seat)) fail('Bad seat');
        if (d.seats[seat] !== user.id && !isHost) fail('That isn\'t your controller');
        if (!members(inst).has(to)) fail('They aren\'t here');
        const was = d.seats[seat];
        const theirs = seatOf(d, to);
        unseat(d, to);
        d.seats[seat] = to;
        if (theirs && was) d.seats[theirs] = was; // swap
        event(inst, `{${user.id}} passed P${seat} to {${to}}`, 'turn');
        break;
      }
      case 'handoff': {
        if (!isHost) fail('Only the host can hand the game over');
        if (d.pending) fail('A handoff is already happening');
        const to = Number(op.to);
        if (to === user.id || !members(inst).has(to)) fail('They aren\'t here');
        const save = getSave(op.save);
        if (!save || save.rom !== d.host.rom) fail('That save doesn\'t match this game');
        d.pending = { to, from: user.id, save: save.id, at: Date.now() };
        d.host.lastSave = save.id;
        d.ask = null;
        break;
      }
      case 'takeover': {
        if (!d.pending || d.pending.to !== user.id || !d.host) fail('Nobody is handing you a game');
        const from = d.host.userId;
        d.host = { ...d.host, userId: user.id, startedAt: Date.now(), paused: false, away: false, lastSave: d.pending.save };
        d.pending = null;
        event(inst, `{${from}} handed the console to {${user.id}}`, 'handoff');
        break;
      }
      case 'handoffCancel':
        if (!d.pending) return null;
        if (d.pending.to !== user.id && !isHost) fail('Not your handoff');
        if (op.reason) event(inst, `Handoff failed: ${String(op.reason).slice(0, 80)}`, 'warn');
        d.pending = null;
        break;
      case 'ask':
        if (!d.host || isHost) fail('Nothing to ask for');
        if (!d.host.rom) fail('This game isn\'t in the library, so it can\'t move to another computer');
        if (d.pending) fail('A handoff is already happening');
        d.ask = { uid: user.id, at: Date.now() };
        break;
      case 'askCancel':
        if (!d.ask) return null;
        if (d.ask.uid !== user.id && !isHost) fail('Not yours');
        if (isHost && op.declined) event(inst, `{${user.id}} kept the console`, 'info');
        d.ask = null;
        break;
      case 'relay': {
        if (!isHost && !user.isAdmin) fail('Only the host sets up turns');
        const mode = ['off', 'timer', 'death'].includes(op.mode) ? op.mode : 'off';
        const minutes = Math.min(60, Math.max(1, Number(op.minutes) || d.relay.minutes));
        d.relay = { ...d.relay, mode, minutes, turnAt: Date.now() };
        if (mode !== 'off' && !d.relay.queue.length) d.relay.queue = [d.seats[1] ?? user.id].filter(Boolean);
        event(inst, mode === 'off' ? 'Taking turns: off' : `Taking turns on P1: ${mode === 'timer' ? `every ${minutes} min` : 'pass on each death'}`, 'turn');
        break;
      }
      case 'queue': {
        const q = d.relay.queue.filter((u) => u !== user.id);
        if (op.on) q.push(user.id);
        d.relay.queue = q;
        break;
      }
      case 'next':
        if (!isHost && d.seats[1] !== user.id) fail('Only the host or whoever is on P1 can pass the turn');
        if (!rotate(inst, `{${user.id}} passed.`)) fail('Nobody else is queued');
        break;
      case 'watch': {
        if (!d.host) fail('Start a game first');
        const w = op.watch ?? {};
        const addr = Number(w.addr);
        if (!Number.isInteger(addr) || addr < 0x7e0000 || addr > 0x7fffff) fail("That address isn't in the console's RAM");
        const label = String(w.label ?? '').replace(/[{}]/g, '').trim().slice(0, 30);
        if (!label) fail('Give it a name');
        const entry = {
          id: typeof w.id === 'string' && /^[a-z0-9]{1,16}$/.test(w.id) ? w.id : Math.random().toString(36).slice(2, 10),
          label, addr, size: Number(w.size) === 2 ? 2 : 1,
          offset: Math.max(-1000, Math.min(1000, Math.round(Number(w.offset) || 0))),
          event: ['none', 'down', 'up', 'change', 'zero'].includes(w.event) ? w.event : 'none',
          kind: w.kind === 'death' ? 'death' : 'game',
          // Only {v} (the new value, filled in by the host) may keep its braces.
          text: String(w.text ?? '').replace(/\{v\}/g, '\u0001').replace(/[{}\u0001]/g, (c) => (c === '\u0001' ? '{v}' : '')).trim().slice(0, 60),
          by: user.id,
        };
        const key = gameKey(d.host.title);
        const list = (watches[key] ?? []).filter((x) => x.id !== entry.id);
        if (list.length >= 24) fail("That's plenty of trackers for one game");
        const old = (watches[key] ?? []).findIndex((x) => x.id === entry.id);
        if (old >= 0) list.splice(old, 0, entry); else list.push(entry);
        watches[key] = list;
        saveWatches();
        if (old < 0) event(inst, `{${user.id}} started tracking ${label}`, 'game');
        break;
      }
      case 'unwatch': {
        if (!d.host) return null;
        const key = gameKey(d.host.title);
        watches[key] = (watches[key] ?? []).filter((x) => x.id !== op.id);
        if (!watches[key].length) delete watches[key];
        saveWatches();
        break;
      }
      case 'hud': {
        if (!isHost) return null;
        const json = JSON.stringify(op.hud ?? null);
        if (json.length > 1500) fail('Too much');
        d.hud = op.hud ?? null;
        send(inst, { t: 'hud', hud: d.hud });
        return null;
      }
      case 'event': {
        if (!isHost) return null;
        const now = Date.now();
        inst.eventTimes = (inst.eventTimes ?? []).filter((t) => now - t < 3000);
        if (inst.eventTimes.length >= 4) return null; // a chatty tracker: at most 4 every 3 seconds
        inst.eventTimes.push(now);
        const p1 = d.seats[1];
        const text = String(op.text ?? '').replace(/[{}]/g, '').slice(0, 120);
        if (text) event(inst, p1 ? `{${p1}} ${text}` : text, op.kind === 'death' ? 'death' : 'game');
        if (op.kind === 'death' && d.relay.mode === 'death' && d.relay.queue.length > 1 && now - (inst.lastRotate ?? 0) > 4000) {
          inst.lastRotate = now;
          rotate(inst, '');
          break;
        }
        return null;
      }
      default:
        fail('Unknown arcade operation');
    }
    publish(inst);
    broadcast(inst);
    return null; // broadcast() already told everyone, sender included
  },
  /** Someone closed the activity: free their seat, and end the game if they were hosting. */
  onMemberLeave(inst, userId) {
    const d = inst.data;
    let changed = false;
    if (d.host?.userId === userId) {
      offerResume(inst, d.host);
      event(inst, `{${userId}} left, so the game stopped${d.resume ? '. Anyone can pick it up from the last save' : ''}`, 'warn');
      d.host = null; d.pending = null; d.ask = null; d.hud = null; changed = true;
    }
    if (d.pending?.to === userId) { d.pending = null; changed = true; }
    if (d.ask?.uid === userId) { d.ask = null; changed = true; }
    if (seatOf(d, userId)) { unseat(d, userId); changed = true; }
    if (d.pc?.players.includes(userId)) {
      d.pc.players = d.pc.players.filter((u) => u !== userId);
      if (!d.pc.players.length) d.pc = null;
      changed = true;
    }
    if (d.relay.queue.includes(userId)) { d.relay.queue = d.relay.queue.filter((u) => u !== userId); changed = true; }
    if (changed) broadcast(inst);
  },
  onIdle(inst) {
    clearInterval(inst.timer);
    inst.data = fresh();
  },
};
