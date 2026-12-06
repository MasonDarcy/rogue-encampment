/**
 * A table's whiteboard, kept apart from its game.
 *
 * Its own file and its own revision rather than a field in the saved game, for two
 * reasons. The saved game is written whole after every change and copied whole into the
 * keeper's rollbacks, and a board full of drawing would make both slow. And a doodle
 * should have no way to disturb a score: nothing here can reach the game at all.
 */

import { randomBytes, randomUUID, timingSafeEqual } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

import {
  cleanSavedState,
  isActivityId,
  type PanelState,
  WHITEBOARD_MAX_BATCH,
  WHITEBOARD_MAX_ITEMS,
  WHITEBOARD_MAX_TOTAL_POINTS,
  cleanWhiteboardDraft,
  type TableId,
  type WhiteboardDraft,
  type WhiteboardInk,
  type WhiteboardItem,
  type WhiteboardLive,
  type WhiteboardView,
} from '@baseball/shared';

import { config } from './config.js';
import { logger } from './log.js';

/** Changes each piece may make in ten seconds. Generous: handwriting is many short strokes. */
const CHANGES = 80;
const CHANGES_MS = 10_000;
const SAVE_MS = 1_000;
/** Updates to a line being drawn, per piece in ten seconds. The page sends one every 80ms at most. */
const INKS = 250;
/** A line nobody has added to in this long belongs to a page that went away mid-stroke. */
const INK_MS = 10_000;
/** Changes to the shared panel, per piece in ten seconds. A slider being dragged sends one every 150ms. */
const PANEL_CHANGES = 120;

type Refusal = { error: string; status: number };
const refuse = (error: string, status = 400): Refusal => ({ error, status });

export class Whiteboard {
  private rev = 0;
  private items: WhiteboardItem[] = [];
  private writeChain: Promise<void> = Promise.resolve();
  private saving = false;
  /**
   * Goes up with every change, a line growing included, so a waiting page can be told.
   * Never saved: a page that sends back a number this board does not have is answered
   * at once, which is what happens after a restart.
   */
  private tick = 0;
  /** The lines being drawn now, by piece, with the number each page gave its stroke. */
  private inks = new Map<string, WhiteboardInk & { stroke: number; at: number }>();
  /** The last stroke each piece finished, so an update that arrives after it is ignored. */
  private finished = new Map<string, number>();
  private inkTimes = new Map<string, number[]>();
  /**
   * The panel the table shares (activities.ts), as the last person to touch it left it.
   * In memory only: after a restart each page carries on from what it has, and the
   * next change anybody makes is shared again.
   */
  private panel: PanelState | null = null;
  private panelTimes = new Map<string, number[]>();
  /** Pages watching the board, each over its own socket (routes.ts). */
  private watchers = new Set<() => void>();
  /** When each piece last changed the board. In memory: a restart forgives. */
  private times = new Map<string, number[]>();
  private readonly file: string;

  constructor(table: TableId) {
    this.file = join(config.dataDir, table === 'a' ? 'whiteboard.json' : `whiteboard-${table}.json`);
  }

  async start(): Promise<void> {
    try {
      const parsed = JSON.parse(await readFile(this.file, 'utf8')) as { rev?: unknown; items?: unknown };
      if (!Array.isArray(parsed.items)) return;
      // Through the same check as anything arriving: a file edited by hand is only input.
      for (const raw of parsed.items as unknown[]) {
        const draft = cleanWhiteboardDraft(raw);
        if (!draft) continue;
        const { id, by } = raw as { id?: unknown; by?: unknown };
        if (typeof id === 'string' && typeof by === 'string') this.items.push({ ...draft, id, by });
      }
      if (typeof parsed.rev === 'number' && Number.isInteger(parsed.rev)) this.rev = parsed.rev;
    } catch {
      // Nothing drawn yet. Normal.
    }
    /*
     * A lost file must not start again from nothing: a page still showing revision 40
     * would take everything up to it for old news. Counting from the clock cannot go back.
     */
    if (this.rev === 0) this.rev = Math.floor(Date.now() / 1000);
  }

  get revision(): number {
    return this.rev;
  }

  view(): WhiteboardView {
    return { rev: this.rev, items: this.items };
  }

  /**
   * Draw, rub out, or wipe, as `by`. Anybody at the table may rub out anybody's, as with
   * a real one. `now` is only passed by the checks.
   */
  change(by: string, body: Record<string, unknown>, now = Date.now()): WhiteboardView | Refusal {
    const recent = (this.times.get(by) ?? []).filter((t) => now - t < CHANGES_MS);
    if (recent.length >= CHANGES) return refuse('The marker needs a rest. Give it a few seconds.', 429);

    const asked = body.add === undefined ? [] : body.add;
    const erase = body.erase === undefined ? [] : body.erase;
    if (!Array.isArray(asked) || !Array.isArray(erase)) return refuse('That could not be drawn.');
    if (asked.length > WHITEBOARD_MAX_BATCH || erase.length > WHITEBOARD_MAX_ITEMS) return refuse('That is too much at once.', 413);
    const drafts: WhiteboardDraft[] = [];
    for (const raw of asked) {
      const draft = cleanWhiteboardDraft(raw);
      if (!draft) return refuse('That could not be drawn.');
      drafts.push(draft);
    }

    const gone = new Set<unknown>(erase);
    const kept = body.clear === true ? [] : this.items.filter((item) => !gone.has(item.id));
    const next = [...kept, ...drafts.map((draft): WhiteboardItem => ({ ...draft, id: randomUUID(), by }))];
    // Only adding can fill it: rubbing out must work however full it is.
    if (drafts.length > 0) {
      const points = next.reduce((n, item) => n + (item.kind === 'stroke' ? item.points.length / 2 : 0), 0);
      if (next.length > WHITEBOARD_MAX_ITEMS || points > WHITEBOARD_MAX_TOTAL_POINTS) {
        return refuse('The whiteboard is full. Rub something out first.', 409);
      }
    }

    recent.push(now);
    this.times.set(by, recent);
    // The pen lifted: its line is a stroke now, so the ink of it goes.
    this.finish(by, body.done);
    // Somebody else may have rubbed it out first; nothing changed, and that is fine.
    if (drafts.length === 0 && kept.length === this.items.length) return this.view();
    this.items = next;
    this.rev += 1;
    this.persist();
    this.bump();
    return this.view();
  }

  /**
   * A line still being drawn, as it stands, or `clear` when the drawing stopped without
   * a stroke. `stroke` is the page's number for this line; numbers only go up, so a
   * late update for a line already finished is recognised and dropped.
   */
  ink(by: string, name: string, body: Record<string, unknown>, now = Date.now()): { ok: true } | Refusal {
    const stroke = typeof body.stroke === 'number' && Number.isFinite(body.stroke) ? body.stroke : null;
    if (stroke === null) return refuse('That could not be drawn.');
    if (body.clear === true) {
      this.finish(by, stroke);
      return { ok: true };
    }
    const recent = (this.inkTimes.get(by) ?? []).filter((t) => now - t < CHANGES_MS);
    if (recent.length >= INKS) return refuse('The marker needs a rest. Give it a few seconds.', 429);
    recent.push(now);
    this.inkTimes.set(by, recent);
    const draft = cleanWhiteboardDraft({ kind: 'stroke', colour: body.colour, width: body.width, points: body.points });
    if (!draft || draft.kind !== 'stroke') return refuse('That could not be drawn.');
    if (stroke <= (this.finished.get(by) ?? -Infinity)) return { ok: true };
    this.inks.set(by, { by, name, colour: draft.colour, width: draft.width, points: draft.points, stroke, at: now });
    this.bump();
    return { ok: true };
  }

  /** A piece's line is done (up to stroke number `upTo`): its ink goes. */
  private finish(by: string, upTo: unknown): void {
    if (typeof upTo !== 'number' || !Number.isFinite(upTo)) return;
    if (upTo > (this.finished.get(by) ?? -Infinity)) this.finished.set(by, upTo);
    const ink = this.inks.get(by);
    if (ink && ink.stroke <= upTo) {
      this.inks.delete(by);
      this.bump();
    }
  }

  private liveInks(now = Date.now()): WhiteboardInk[] {
    const out: WhiteboardInk[] = [];
    for (const [by, ink] of this.inks) {
      if (now - ink.at > INK_MS) this.inks.delete(by);
      else out.push({ by: ink.by, name: ink.name, colour: ink.colour, width: ink.width, points: ink.points });
    }
    return out;
  }

  /**
   * Somebody changed the panel: which activity, and its settings as a flat handful of
   * plain values (cleanSavedState), whatever that activity makes of them.
   */
  setPanel(by: string, name: string, body: Record<string, unknown>, now = Date.now()): { seq: number } | Refusal {
    const recent = (this.panelTimes.get(by) ?? []).filter((t) => now - t < CHANGES_MS);
    if (recent.length >= PANEL_CHANGES) return refuse('That is a lot of changing. Give it a few seconds.', 429);
    if (!isActivityId(body.activity)) return refuse('There is no such activity.');
    const state = cleanSavedState(body.state ?? {});
    if (!state) return refuse('That cannot be shared.');
    const from = typeof body.from === 'string' ? body.from.slice(0, 40) : '';
    recent.push(now);
    this.panelTimes.set(by, recent);
    const seq = Math.max(now, (this.panel?.seq ?? 0) + 1);
    this.panel = { seq, activity: body.activity, state, by, name, from };
    this.bump();
    return { seq };
  }

  /** Something changed: every watching page is told. */
  private bump(): void {
    this.tick += 1;
    for (const tell of [...this.watchers]) tell();
  }

  /** Be told of every change, until the function this returns is called. */
  watch(tell: () => void): () => void {
    this.watchers.add(tell);
    return () => {
      this.watchers.delete(tell);
    };
  }

  /**
   * The board as a watching page needs it: the lines being drawn, and the drawing too
   * unless the page already has revision `rev`.
   */
  snapshot(rev: number, panelSeq = Number.NaN): WhiteboardLive {
    return {
      tick: this.tick,
      rev: this.rev,
      inks: this.liveInks(),
      ...(rev !== this.rev ? { items: this.items } : {}),
      ...(this.panel && this.panel.seq !== panelSeq ? { panel: this.panel } : {}),
    };
  }

  /** How many pages are watching. For the checks. */
  get watching(): number {
    return this.watchers.size;
  }

  /** A saved copy back in place of whatever is there (shelf.ts). Already checked. */
  restore(by: string, drafts: readonly WhiteboardDraft[]): void {
    this.items = drafts.map((draft): WhiteboardItem => ({ ...draft, id: randomUUID(), by }));
    this.rev += 1;
    this.persist();
    this.bump();
  }

  /** Wiped with the table, as the chat is. */
  wipe(): void {
    if (this.items.length === 0) return;
    this.items = [];
    this.rev += 1;
    this.persist();
    this.bump();
  }

  /**
   * Saved at most once a second, whatever is being drawn. Handwriting is several strokes
   * a second and each save is the whole board, which the Pi's card need not be put through.
   */
  private persist(): void {
    if (this.saving) return;
    this.saving = true;
    setTimeout(() => this.save(), SAVE_MS).unref();
  }

  private save(): void {
    this.saving = false;
    const snapshot = JSON.stringify({ rev: this.rev, items: this.items });
    this.writeChain = this.writeChain
      .then(async () => {
        await mkdir(config.dataDir, { recursive: true });
        // Written beside and moved into place, so a power cut never leaves half a board.
        await writeFile(`${this.file}.tmp`, snapshot, 'utf8');
        await rename(`${this.file}.tmp`, this.file);
      })
      .catch((err) => logger.warn('whiteboard: could not save', err));
  }
}

/**
 * The key that lets something without a seat write on the board: a helper run on the Pi
 * (tools/whiteboard.mjs) to put up an equation or a diagram. Made once, kept in the data
 * directory readable only by its owner, and never sent anywhere by the server.
 */
export class WhiteboardKey {
  private key: Buffer | null = null;
  private readonly file = join(config.dataDir, 'whiteboard-key');

  async start(): Promise<void> {
    try {
      const saved = (await readFile(this.file, 'utf8')).trim();
      if (saved.length >= 32) {
        this.key = Buffer.from(saved);
        return;
      }
    } catch {
      // None yet.
    }
    const made = randomBytes(32).toString('hex');
    try {
      await mkdir(config.dataDir, { recursive: true });
      await writeFile(this.file, `${made}\n`, { encoding: 'utf8', mode: 0o600 });
      this.key = Buffer.from(made);
    } catch (err) {
      logger.warn('whiteboard: no key could be kept, so only seats may draw', err);
    }
  }

  opens(given: unknown): boolean {
    if (!this.key || typeof given !== 'string') return false;
    const offered = Buffer.from(given);
    return offered.length === this.key.length && timingSafeEqual(offered, this.key);
  }
}
