import { createContext, useCallback, useContext, useEffect, useRef, useSyncExternalStore, type ReactNode } from 'react';

/*
 * Looking at Toronto together. Campfire hands the activity a ctx (its shared channel); this keeps
 * the activity's shared view (server/src/modules/view.js): which tab, which month on the wheel,
 * where the TTC map is looking. Anyone can move it and everyone following moves with them, like
 * WIKI//TERM; "free look" keeps your own copy until you rejoin.
 *
 * Who's where (each person's tab, their pointer on the weather street) goes out as ephemeral
 * messages and is never stored.
 *
 * Outside Campfire (no ctx) every hook here works on local state alone.
 */

export interface CampfireUser {
  id: number;
  displayName?: string;
  username?: string;
  color?: string;
  avatarId?: number | string | null;
}

export interface Ctx {
  snapshot?: { view?: Record<string, unknown>; by?: number | null } | null;
  me: { id: number };
  user: (id: number) => CampfireUser | undefined;
  send: (op: unknown) => Promise<unknown>;
  ephemeral: (data: unknown) => void;
  onOp: (fn: (op: any, from: number) => void) => void;
  onEphemeral: (fn: (data: any, from: number) => void) => void;
}

export interface Peer {
  id: number;
  tab?: string;
  free?: boolean;
  /** where their pointer is, in minutes along the weather street, or null */
  hover?: number | null;
  at: number;
}

const SEND_EVERY_MS = 100;
const HEARTBEAT_MS = 15_000;
const PEER_STALE_MS = 45_000;

export class Shared {
  private view: Record<string, unknown>;
  private local: Record<string, unknown> = {};
  follow = true;
  by: number | null;
  readonly peers = new Map<number, Peer>();
  private mine: Omit<Peer, 'id' | 'at'> = {};
  private listeners = new Set<() => void>();
  private remote = new Map<string, Set<(v: unknown) => void>>();
  private pending = new Map<string, { value: unknown; timer: number | null; last: number }>();
  private beat = 0;
  private announcing = 0;
  version = 0;

  constructor(readonly ctx: Ctx | null) {
    this.view = { ...(ctx?.snapshot?.view ?? {}) };
    this.by = ctx?.snapshot?.by ?? null;
    if (!ctx) return;
    ctx.onOp((op) => {
      if (op?.t !== 'set') return;
      this.view[op.key] = op.value;
      this.by = op.by ?? null;
      if (this.follow) this.fire(op.key);
      this.bump();
    });
    ctx.onEphemeral((data, from) => {
      if (from === ctx.me.id) return;
      if (data?.t === 'bye') this.peers.delete(from);
      else if (data?.t === 'me') {
        // someone new: tell them where we are, so they needn't wait for the heartbeat
        if (!this.peers.has(from)) window.setTimeout(() => this.announce(), 200);
        this.peers.set(from, { id: from, tab: data.tab, free: !!data.free, hover: typeof data.hover === 'number' ? data.hover : null, at: Date.now() });
      } else return;
      this.bump();
    });
    this.beat = window.setInterval(() => {
      this.announce();
      for (const [id, p] of this.peers) if (Date.now() - p.at > PEER_STALE_MS) this.peers.delete(id);
      this.bump();
    }, HEARTBEAT_MS);
  }

  destroy() {
    window.clearInterval(this.beat);
    window.clearTimeout(this.announcing);
    for (const p of this.pending.values()) if (p.timer) window.clearTimeout(p.timer);
  }

  subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  };
  private bump() {
    this.version++;
    for (const fn of this.listeners) fn();
  }

  get(key: string): unknown {
    if (!this.follow && key in this.local) return this.local[key];
    return this.view[key];
  }

  set(key: string, value: unknown) {
    if (!this.follow) {
      this.local[key] = value;
      this.bump();
      return;
    }
    this.view[key] = value;
    this.by = this.ctx?.me.id ?? null;
    this.bump();
    if (!this.ctx) return;
    // throttled, keeping the latest
    const p = this.pending.get(key) ?? { value, timer: null, last: 0 };
    p.value = value;
    this.pending.set(key, p);
    const flush = () => {
      p.timer = null;
      p.last = performance.now();
      this.ctx!.send({ t: 'set', key, value: p.value }).catch(() => {});
    };
    if (performance.now() - p.last > SEND_EVERY_MS) flush();
    else if (!p.timer) p.timer = window.setTimeout(flush, SEND_EVERY_MS);
  }

  /** Called when the group's value for key changes under us (and we're following). */
  onRemote(key: string, fn: (v: unknown) => void) {
    let set = this.remote.get(key);
    if (!set) this.remote.set(key, (set = new Set()));
    set.add(fn);
    return () => {
      set!.delete(fn);
    };
  }
  private fire(key: string) {
    for (const fn of this.remote.get(key) ?? []) fn(this.view[key]);
  }

  setFollow(on: boolean) {
    if (on === this.follow) return;
    if (!on) this.local = { ...this.view };
    this.follow = on;
    if (on) {
      const changed = Object.keys(this.view).filter((k) => JSON.stringify(this.local[k]) !== JSON.stringify(this.view[k]));
      this.local = {};
      for (const k of changed) this.fire(k);
    }
    this.me({ free: !on });
    this.bump();
  }

  /** What I'm doing, for everyone else's presence (merged, then sent). */
  me(patch: Omit<Peer, 'id' | 'at'>) {
    const next = { ...this.mine, ...patch };
    if (JSON.stringify(next) === JSON.stringify(this.mine)) return;
    this.mine = next;
    this.announce();
  }
  // Ephemeral messages are "volatile": one sent while the last is still going out is dropped. So
  // changes made together (going free and changing tab) are gathered into one message.
  private announce() {
    if (!this.ctx || this.announcing) return;
    this.announcing = window.setTimeout(() => {
      this.announcing = 0;
      this.ctx?.ephemeral({ t: 'me', ...this.mine, free: !this.follow });
    }, 40);
  }

  livePeers(): Peer[] {
    return [...this.peers.values()].filter((p) => Date.now() - p.at < PEER_STALE_MS);
  }

  name(id: number | null) {
    if (id == null) return '';
    const u = this.ctx?.user(id);
    return u?.displayName || u?.username || 'someone';
  }
}

const SharedContext = createContext<Shared | null>(null);
const LOCAL = new Shared(null);

export function SharedProvider({ store, children }: { store: Shared; children: ReactNode }) {
  return <SharedContext.Provider value={store}>{children}</SharedContext.Provider>;
}

export function useStore(): Shared {
  const s = useContext(SharedContext) ?? LOCAL;
  useSyncExternalStore(s.subscribe, () => s.version);
  return s;
}

/** The store, without re-rendering on its changes (for reading and setting from effects). */
export function useSharedStore(): Shared {
  return useContext(SharedContext) ?? LOCAL;
}

/** Like useState, but shared with everyone following (when there is a Campfire ctx). */
export function useShared<T>(key: string, initial: T): [T, (v: T | ((prev: T) => T)) => void] {
  const s = useStore();
  const raw = s.get(key);
  const value = (raw === undefined ? initial : raw) as T;
  const ref = useRef(value);
  ref.current = value;
  const set = useCallback(
    (v: T | ((prev: T) => T)) => s.set(key, typeof v === 'function' ? (v as (p: T) => T)(ref.current) : v),
    [s, key],
  );
  return [value, set];
}

/** Calls fn when the group's value for key changes (while following). */
export function useRemote(key: string, fn: (v: unknown) => void) {
  const s = useContext(SharedContext) ?? LOCAL;
  const ref = useRef(fn);
  ref.current = fn;
  useEffect(() => s.onRemote(key, (v) => ref.current(v)), [s, key]);
}

/** A person's face: their avatar picture, or their initial on their colour. */
export function Face({ id, size = 20, title }: { id: number; size?: number; title?: string }) {
  const s = useStore();
  const u = s.ctx?.user(id);
  const name = s.name(id);
  return (
    <span className="cf-face" style={{ width: size, height: size, background: u?.color || '#5865f2', fontSize: Math.round(size * 0.5) }} title={title ?? name}>
      {u?.avatarId ? <img src={`/files/${u.avatarId}/avatar`} alt="" draggable={false} /> : [...name][0]?.toUpperCase()}
    </span>
  );
}

/** The follow / free-look switch, and who last moved the view. */
export function FollowSwitch() {
  const s = useStore();
  if (!s.ctx) return null;
  return (
    <button
      className={`cf-follow${s.follow ? '' : ' is-free'}`}
      onClick={() => s.setFollow(!s.follow)}
      title={s.follow ? 'You see what the group sees, and what you do moves everyone. Click to look around on your own.' : "You're looking on your own. Click to rejoin the group."}
    >
      <span className="cf-follow-dot" aria-hidden />
      {s.follow ? 'Following the group' : 'Free look'}
    </button>
  );
}
