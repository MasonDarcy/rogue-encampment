import { WebSocketServer } from 'ws';
import { sql } from './db.js';
import { userFromToken, parseCookies } from './auth.js';
import { netlog, nameOf } from './netwatch.js';

/**
 * DOS LAN: the network cable between the DOS games of one "DOS Games" activity.
 *
 * Each game window (public/dos/) opens a WebSocket here: /dosnet?m=<activity id>. It gets a peer
 * id and passes the emulator's IPX packets through us. DOSBox's IPX works like a hub: the host's
 * DOSBox runs the IPX server and everyone else's sends to it, so all we do is deliver datagrams
 * between peer ids of the same activity. That's the whole of what js-dos's WebRTC-NET would do
 * for us, without its public servers.
 *
 * Wire format:
 *   binary, client -> us:  [u32 LE destination peer id][packet]
 *   binary, us -> client:  [u32 LE source peer id][packet]
 *   text JSON, client -> us: { t:'host', game:{name, path, size} } | { t:'join' } | { t:'leave' }
 *   text JSON, us -> client: { t:'hello', peerId, me } | { t:'lan', lan } | { t:'gone', peerId }
 *
 * lan = null | { host: peerId, game, players: [{ peerId, uid, name }] } (the host is players[0]).
 * A LAN lasts as long as its host's window is connected.
 */

const MAX_PACKET = 8192; // IPX packets are at most ~1.5 KB; leave room, refuse anything silly
const MAX_SOCKETS_PER_USER = 6;

/** activity id -> { peers: Map(peerId -> peer), lan } ; peer = { ws, uid, peerId, inLan } */
const rooms = new Map();
let nextPeer = 1 + Math.floor(Math.random() * 1e6);

const send = (ws, obj) => { if (ws.readyState === 1) ws.send(JSON.stringify(obj)); };

function lanView(room) {
  const lan = room.lan;
  if (!lan) return null;
  const players = [...room.peers.values()].filter((p) => p.inLan)
    .sort((a, b) => (a.peerId === lan.host ? -1 : b.peerId === lan.host ? 1 : a.joinedAt - b.joinedAt))
    .map((p) => ({ peerId: p.peerId, uid: p.uid, name: nameOf(p.uid) }));
  return { host: lan.host, game: lan.game, players };
}

function announce(room) {
  const msg = { t: 'lan', lan: lanView(room) };
  for (const p of room.peers.values()) send(p.ws, msg);
}

function cleanGame(g) {
  if (!g || typeof g !== 'object') return null;
  const name = typeof g.name === 'string' ? g.name.trim().slice(0, 120) : '';
  if (!name) return null;
  const path = typeof g.path === 'string' && g.path.length < 1000 && !g.path.split('/').includes('..') ? g.path : null;
  const size = Number.isFinite(g.size) && g.size > 0 ? Math.floor(g.size) : null;
  return { name, path, size };
}

function endLan(room, why) {
  if (!room.lan) return;
  for (const p of room.peers.values()) p.inLan = false;
  room.lan = null;
  if (why) netlog('dos-lan', why, {});
  announce(room);
}

function onText(room, peer, raw) {
  let m;
  try { m = JSON.parse(raw); } catch { return; }
  switch (m?.t) {
    case 'host': {
      const game = cleanGame(m.game);
      if (!game) return;
      // Someone already has a game going here: join that instead.
      if (room.lan && room.lan.host !== peer.peerId) return send(peer.ws, { t: 'lan', lan: lanView(room) });
      room.lan = { host: peer.peerId, game };
      peer.inLan = true;
      peer.joinedAt = Date.now();
      netlog('dos-lan', `${nameOf(peer.uid)} is hosting ${game.name} on the DOS LAN`, { uid: peer.uid });
      announce(room);
      break;
    }
    case 'join':
      if (!room.lan || peer.inLan) return;
      peer.inLan = true;
      peer.joinedAt = Date.now();
      netlog('dos-lan', `${nameOf(peer.uid)} joined ${room.lan.game.name} on the DOS LAN`, { uid: peer.uid });
      announce(room);
      break;
    case 'leave':
      leaveLan(room, peer);
      break;
    default:
  }
}

function leaveLan(room, peer) {
  if (!peer.inLan) return;
  peer.inLan = false;
  if (room.lan?.host === peer.peerId) endLan(room, `${nameOf(peer.uid)} ended the ${room.lan.game.name} LAN game`);
  else {
    for (const p of room.peers.values()) if (p.inLan) send(p.ws, { t: 'gone', peerId: peer.peerId });
    announce(room);
  }
}

function onBinary(room, peer, buf) {
  if (buf.length < 5 || buf.length > MAX_PACKET + 4) return;
  // Only players in the game talk on the cable.
  if (!peer.inLan) return;
  const dest = room.peers.get(buf.readUInt32LE(0));
  if (!dest || !dest.inLan || dest === peer) return;
  buf.writeUInt32LE(peer.peerId, 0); // the receiver sees who it came from
  if (dest.ws.readyState === 1 && dest.ws.bufferedAmount < 4 * 1024 * 1024) dest.ws.send(buf, { binary: true });
}

export function attachDosNet(server) {
  const wss = new WebSocketServer({ noServer: true, maxPayload: MAX_PACKET + 64, perMessageDeflate: false });
  const perUser = new Map();

  server.on('upgrade', (req, socket, head) => {
    if (!req.url?.startsWith('/dosnet')) return;
    // Only Campfire's own pages may open this, with a signed-in session.
    const origin = req.headers.origin;
    if (origin) { let ok = false; try { ok = new URL(origin).host === req.headers.host; } catch { /* bad */ } if (!ok) { socket.end('HTTP/1.1 403 Forbidden\r\n\r\n'); return; } }
    const user = userFromToken(parseCookies(req.headers.cookie).sid);
    if (!user) { socket.end('HTTP/1.1 401 Unauthorized\r\n\r\n'); return; }
    const id = Number(new URL(req.url, 'https://x').searchParams.get('m'));
    const row = Number.isInteger(id) && id > 0 ? sql('SELECT type FROM modules WHERE id = ?').get(id) : null;
    if (row?.type !== 'dos') { socket.end('HTTP/1.1 404 Not Found\r\n\r\n'); return; }
    if ((perUser.get(user.id) ?? 0) >= MAX_SOCKETS_PER_USER) { socket.end('HTTP/1.1 429 Too Many Requests\r\n\r\n'); return; }
    wss.handleUpgrade(req, socket, head, (ws) => connected(ws, id, user));
  });

  function connected(ws, moduleId, user) {
    perUser.set(user.id, (perUser.get(user.id) ?? 0) + 1);
    let room = rooms.get(moduleId);
    if (!room) rooms.set(moduleId, (room = { peers: new Map(), lan: null }));
    const peerId = nextPeer++;
    if (nextPeer > 0x7fffffff) nextPeer = 1;
    const peer = { ws, uid: user.id, peerId, inLan: false, joinedAt: 0 };
    room.peers.set(peerId, peer);
    send(ws, { t: 'hello', peerId, me: user.id });
    send(ws, { t: 'lan', lan: lanView(room) });

    ws.on('message', (data, isBinary) => {
      if (isBinary) onBinary(room, peer, Buffer.isBuffer(data) ? data : Buffer.concat(data));
      else if (data.length < 4096) onText(room, peer, data.toString());
    });
    ws.on('close', () => {
      perUser.set(user.id, (perUser.get(user.id) ?? 1) - 1);
      leaveLan(room, peer);
      room.peers.delete(peerId);
      if (!room.peers.size) rooms.delete(moduleId);
    });
    ws.on('error', () => ws.terminate());
  }
}

/** The activity was deleted: hang up everyone in it. */
export function dosNetClose(moduleId) {
  const room = rooms.get(moduleId);
  if (!room) return;
  for (const p of room.peers.values()) p.ws.close(4404, 'activity deleted');
}
