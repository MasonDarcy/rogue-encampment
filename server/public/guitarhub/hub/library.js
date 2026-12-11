// Guitar Hub song library: app/library/SongLibrary.cpp for the browser.
// Songs stay on the player's own PC, in this browser's IndexedDB (one database
// per Campfire user); nothing is uploaded.

import { fromJson, toJson, tickToSeconds, endTick, countNotes } from "./engine/song.js";
import { parseAsciiTab } from "./engine/ascii.js";
import { midiName } from "./engine/notemath.js";

const MAX_ASCII_BYTES = 2 * 1024 * 1024, MAX_SONG_BYTES = 32 * 1024 * 1024;
const utf8Bytes = (s) => new TextEncoder().encode(s).length;
const nowIso = () => new Date().toISOString();
export const validId = (id) => typeof id === "string" && id.length > 0 && id.length <= 40 && /^[a-z0-9-]+$/.test(id);

function req(r) { return new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); }

export class SongLibrary {
  constructor(user) { this.name = `guitarhub-library-${user}`; this.cache = new Map(); this.db = null; }

  async open() {
    if (this.db) return this.db;
    const r = indexedDB.open(this.name, 1);
    r.onupgradeneeded = () => { r.result.createObjectStore("songs"); r.result.createObjectStore("meta"); };
    this.db = await req(r);
    return this.db;
  }

  async tx(stores, mode, fn) {
    const db = await this.open();
    const t = db.transaction(stores, mode);
    const done = new Promise((res, rej) => { t.oncomplete = res; t.onerror = () => rej(t.error); t.onabort = () => rej(t.error); });
    const out = await fn(...stores.map((s) => t.objectStore(s)));
    await done;
    return out;
  }

  async importAscii(text, fileName) {
    if (utf8Bytes(text) > MAX_ASCII_BYTES) return { ok: false, error: "The file is too large for a text TAB (over 2 MB)." };
    const title = String(fileName).replace(/^.*[\\/]/, "").replace(/\.[^.]*$/, "");
    const parsed = parseAsciiTab(text, { title });
    if (!parsed.song) return { ok: false, error: parsed.error, warnings: parsed.warnings };
    parsed.song.sourceFile = fileName;
    parsed.song.importedAt = nowIso();
    return this.store(toJson(parsed.song), [...parsed.warnings, "Text TAB has no rhythm: note timing was estimated from the spacing. Set the tempo when you play it."]);
  }

  async importSongJson(json, fileName) {
    if (utf8Bytes(json) > MAX_SONG_BYTES) return { ok: false, error: "The song is too large to import." };
    const r = fromJson(json);
    if (!r.song) return { ok: false, error: `Could not import ${fileName}: ${r.error}` };
    if (!r.song.sourceFile) r.song.sourceFile = fileName;
    if (!r.song.importedAt) r.song.importedAt = nowIso();
    return this.store(toJson(r.song), []);
  }

  async store(songJson, warnings) {
    const d = new Date(), p = (n) => String(n).padStart(2, "0");
    const id = `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}-`
      + crypto.getRandomValues(new Uint32Array(1))[0].toString(16);
    try {
      await this.tx(["songs", "meta"], "readwrite", (songs, meta) => {
        songs.put(JSON.stringify(songJson), id);
        meta.put({ tags: [], updated: nowIso() }, id);
      });
    } catch (e) {
      return { ok: false, error: `Could not save the song in this browser: ${e?.message ?? e}`, warnings };
    }
    return { ok: true, id, warnings, summary: await this.summary(id) };
  }

  async summary(id) {
    const [text, meta] = await this.tx(["songs", "meta"], "readonly", (s, m) => Promise.all([req(s.get(id)), req(m.get(id))]));
    if (text === undefined) return null;
    const key = `${text.length}:${meta?.updated ?? ""}`;
    const hit = this.cache.get(id);
    if (hit && hit.key === key) return hit.value;
    const r = fromJson(text);
    let o;
    if (!r.song) o = { id, error: r.error };
    else {
      const s = r.song;
      o = { id, title: s.title, artist: s.artist, sourceFile: s.sourceFile, sourceFormat: s.sourceFormat, importedAt: s.importedAt,
            measures: s.measures.length, bpm: s.tempos.length ? s.tempos[0].bpm : 120, tempoChanges: s.tempos.length - 1,
            durationSec: tickToSeconds(s, endTick(s)), sections: s.measures.filter((m) => m.section).map((m) => m.section),
            tracks: s.tracks.map((t) => ({ name: t.name, strings: t.tuning.length, capo: t.capo, notes: countNotes(t), tuning: t.tuning.map(midiName) })),
            tags: Array.isArray(meta?.tags) ? meta.tags : [] };
    }
    this.cache.set(id, { key, value: o });
    return o;
  }

  async list() {
    const ids = await this.tx(["songs"], "readonly", (s) => req(s.getAllKeys()));
    const out = [];
    for (const id of ids.filter(validId).sort().reverse()) { const s = await this.summary(id); if (s) out.push(s); }
    return out;
  }

  async get(id) {
    if (!validId(id)) return null;
    const text = await this.tx(["songs"], "readonly", (s) => req(s.get(id)));
    return text === undefined ? null : JSON.parse(text);
  }

  async remove(id) {
    if (!validId(id)) return false;
    this.cache.delete(id);
    const had = await this.tx(["songs", "meta"], "readwrite", async (s, m) => {
      const t = await req(s.get(id));
      s.delete(id); m.delete(id);
      return t !== undefined;
    });
    return had;
  }

  async setTags(id, tags) {
    if (!validId(id)) return false;
    const clean = [];
    for (let t of Array.isArray(tags) ? tags : []) {
      t = String(t).trim().slice(0, 40);
      if (t && !clean.some((c) => c.toLowerCase() === t.toLowerCase())) clean.push(t);
    }
    return this.tx(["songs", "meta"], "readwrite", async (s, m) => {
      if ((await req(s.getKey(id))) === undefined) return false;
      m.put({ tags: clean, updated: nowIso() }, id);
      return true;
    });
  }
}
