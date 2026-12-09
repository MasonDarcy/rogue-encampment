import { netlog, nameOf } from '../netwatch.js';

/**
 * Game streaming for Diablo and DOS Games, like the Arcade: whoever is playing streams their game
 * to everyone else in the activity over WebRTC (public/js/activities/gamecast.js), and can hand
 * the mouse and keyboard to one friend at a time. The games themselves still run on the host's
 * computer only; this is the shared state around them.
 *
 * State: { host: { userId, title } | null, control: userId | null, asks: [userId] }
 *   control: the friend driving the host's game right now (the host can always play too)
 * Ops:
 *   { t:'host', title }   start streaming (or rename what's on); fails if someone else is
 *   { t:'unhost' }        stop (the host, or an admin)
 *   { t:'give', to }      the host hands the controls to someone here (to: null takes them back)
 *   { t:'drop' }          the one driving lets go
 *   { t:'ask' } { t:'askCancel' }  ask the host for the controls / stop asking
 */

const fail = (m) => { const e = new Error(m); e.expose = true; throw e; };
const cleanTitle = (t) => (typeof t === 'string' ? t.replace(/[\u0000-\u001f]/g, '').trim().slice(0, 80) : '');

function stateMsg(inst) {
  const d = inst.data;
  return { t: 'state', host: d.host, control: d.control, asks: d.asks };
}
function broadcast(inst) {
  inst.io.to(inst.room).emit('mod:op', { id: inst.id, from: 0, op: stateMsg(inst) });
  const h = inst.data.host;
  inst.setInfo(h ? { title: `${nameOf(h.userId)} streaming${h.title ? `: ${h.title}` : ''}` } : null);
}
const here = (inst, uid) => [...inst.members.values()].includes(uid);

export const gamecastType = {
  initialState: () => null,
  // Nothing is kept: a stream lives only while its host is in the activity.
  load(inst) { inst.data = { host: null, control: null, asks: [] }; },
  snapshot: (inst) => stateMsg(inst),
  applyOp(inst, op, user) {
    const d = inst.data;
    switch (op?.t) {
      case 'host': {
        if (d.host && d.host.userId !== user.id) fail(`${nameOf(d.host.userId)} is already streaming here`);
        const fresh = !d.host;
        d.host = { userId: user.id, title: cleanTitle(op.title) };
        if (fresh) {
          d.control = null;
          d.asks = [];
          netlog('cast', `${nameOf(user.id)} is streaming ${inst.row.type} "${inst.row.name}"`, { uid: user.id });
        }
        break;
      }
      case 'unhost':
        if (!d.host) return null;
        if (d.host.userId !== user.id && !user.isAdmin) fail('Only the one streaming can stop it');
        d.host = null;
        d.control = null;
        d.asks = [];
        break;
      case 'give': {
        if (d.host?.userId !== user.id) fail('Only the one streaming can hand out the controls');
        const to = op.to == null ? null : Number(op.to);
        if (to !== null && (!Number.isInteger(to) || to === user.id || !here(inst, to))) fail('They aren\'t here');
        d.control = to;
        d.asks = d.asks.filter((u) => u !== to);
        break;
      }
      case 'drop':
        if (d.control !== user.id) return null;
        d.control = null;
        break;
      case 'ask':
        if (!d.host || d.host.userId === user.id || d.control === user.id || d.asks.includes(user.id)) return null;
        d.asks = [...d.asks, user.id].slice(-10);
        break;
      case 'askCancel':
        d.asks = d.asks.filter((u) => u !== user.id);
        break;
      default:
        fail('Unknown op');
    }
    broadcast(inst);
    return null;
  },
  onMemberLeave(inst, uid) {
    const d = inst.data;
    if (d.host?.userId === uid) { d.host = null; d.control = null; d.asks = []; }
    if (d.control === uid) d.control = null;
    d.asks = d.asks.filter((u) => u !== uid);
    broadcast(inst);
  },
};
