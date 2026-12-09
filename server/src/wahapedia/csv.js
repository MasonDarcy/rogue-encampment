/**
 * Reading Wahapedia's data export: linked CSV files with "|" between fields, UTF-8, and HTML in
 * the text fields. Shared by the pack builders (forty.js, old.js, aos.js).
 */

export const UA = 'CampfireForty/2.0 (self-hosted chat app for a group of friends; tabletop rules reference activity)';

/**
 * Rows of a Wahapedia CSV as objects keyed by its header. Every record ends with "|", and a text
 * field can run over several lines (some rules are long HTML), so a record is complete once it
 * has all its fields.
 */
export function parseCsv(text) {
  const lines = text.replace(/^﻿/, '').split(/\r?\n/);
  const head = lines.shift().split('|');
  if (head.at(-1) === '') head.pop();
  const rows = [];
  let buf = null;
  for (const l of lines) {
    buf = buf === null ? l : `${buf}\n${l}`;
    const cells = buf.split('|');
    if (cells.length <= head.length) continue; // not all fields yet
    const row = {};
    head.forEach((k, i) => { row[k] = cells[i]; });
    rows.push(row);
    buf = null;
  }
  return rows;
}

/** One file of an edition's export, as text. */
export async function download(base, name) {
  const res = await fetch(`${base}${name}.csv`, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(60000), redirect: 'follow' });
  if (!res.ok) throw new Error(`Wahapedia said ${res.status} for ${name}.csv`);
  const text = await res.text();
  if (/^\s*<!DOCTYPE/i.test(text)) throw new Error(`Wahapedia sent a page instead of ${name}.csv`);
  return text;
}

export const byKey = (rows, key) => {
  const m = new Map();
  for (const r of rows ?? []) {
    const k = r[key];
    if (!m.has(k)) m.set(k, []);
    m.get(k).push(r);
  }
  return m;
};
export const byLine = (a, b) => (Number(a.line) || 0) - (Number(b.line) || 0) || (Number(a.line_in_wargear) || 0) - (Number(b.line_in_wargear) || 0);
export const yes = (v) => v === 'true';
export const stripTags = (s) => (s ?? '').replace(/<[^>]*>/g, '').trim();
export const num = (v) => (v === '' || v === undefined || Number.isNaN(Number(v)) ? null : Number(v));
/** Unit lists read best in name order. */
export const byName = (a, b) => a.name.localeCompare(b.name);
