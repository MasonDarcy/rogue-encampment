/**
 * The Loot Forge's roll engine: the classic ARPG item generator, run on the real tables
 * (lootData.json, built by tools/build-loot-data.py).
 *
 *   1. Pick a base item (its "quality level", qlvl, must be at or below the treasure class).
 *   2. Roll its quality: unique, set, rare, magic, superior, normal, else low quality, in that order.
 *      Each check is chance = (ratio - (ilvl - qlvl) / divisor) * 128, lowered by magic find
 *      (with diminishing returns for unique/set/rare), floored at a minimum; success if
 *      rand(chance) < 128. A unique with no candidate becomes a rare (3x durability), a set a magic.
 *   3. Work out the affix level (alvl) from ilvl and qlvl, and roll affixes whose level <= alvl
 *      that fit the item's type, weighted by frequency, one per group.
 *
 * Pure: no DOM. Items are plain JSON so they can be saved and shown again later.
 */

const QUALS = ['Unique', 'Set', 'Rare', 'Magic', 'HiQuality', 'Normal'];
export const QUALITY = { low: 'Low Quality', normal: 'Normal', superior: 'Superior', magic: 'Magic', rare: 'Rare', set: 'Set', unique: 'Unique' };
const QKEY = { Unique: 'unique', Set: 'set', Rare: 'rare', Magic: 'magic', HiQuality: 'superior', Normal: 'normal' };
const JEWELRY = new Set(['ring', 'amul', 'scha', 'mcha', 'lcha', 'jewl']);
const CHARMS = new Set(['scha', 'mcha', 'lcha']);
const SKILLCODES = new Set(['oskill', 'skill', 'aura', 'hit-skill', 'gethit-skill', 'att-skill', 'kill-skill', 'death-skill', 'levelup-skill', 'charged']);

export function createEngine(D, rand = Math.random) {
  const ri = (lo, hi) => (hi < lo ? ri(hi, lo) : lo + Math.floor(rand() * (hi - lo + 1)));
  const pickW = (list, w) => {
    const total = list.reduce((s, x) => s + w(x), 0);
    if (total <= 0) return null;
    let r = rand() * total;
    for (const x of list) { r -= w(x); if (r < 0) return x; }
    return list.at(-1);
  };
  const baseByCode = new Map(D.bases.map((b) => [b.c, b]));

  // The type chain: a "Short Sword" is a swor, which is a blde, mele, weap…
  const chainCache = new Map();
  function chain(t) {
    if (chainCache.has(t)) return chainCache.get(t);
    const out = new Set();
    const walk = (x) => { if (!x || out.has(x)) return; out.add(x); for (const e of D.types[x]?.eq ?? []) walk(e); };
    walk(t);
    chainCache.set(t, out);
    return out;
  }
  const classOf = (b) => { for (const t of chain(b.t)) if (D.types[t]?.cls) return D.types[t].cls; return null; };
  const has = (b, t) => chain(b.t).has(t);

  // ---------------- base items ----------------
  function category(b) {
    if (b.cat === 'weapon') return 'weapon';
    if (b.cat === 'armor') return 'armor';
    if (b.t === 'ring' || b.t === 'amul') return 'jewelry';
    if (CHARMS.has(b.t)) return 'charm';
    if (b.t === 'jewl') return 'jewel';
    return 'misc';
  }
  function eligibleBases({ tc = 99, cat = 'any', tier = 'any' } = {}) {
    return D.bases.filter((b) => b.q <= tc && (cat === 'any' || category(b) === cat) && (tier === 'any' || b.tier === Number(tier)));
  }

  // ---------------- quality ----------------
  function ratioRow(b) { return classOf(b) ? D.ratio.cls : b.tier > 0 ? D.ratio.uber : D.ratio.normal; }
  const effMF = (q, mf) => (q === 'Unique' ? (mf * 250) / (mf + 250) : q === 'Set' ? (mf * 500) / (mf + 500) : q === 'Rare' ? (mf * 600) / (mf + 600) : q === 'Magic' ? mf : 0);
  /** Each check's "1 in N" (N = chance / 128) for this base. */
  function qualityChecks(b, ilvl, mf) {
    const row = ratioRow(b);
    return QUALS.map((q) => {
      let chance = (row[q] - Math.floor((ilvl - b.q) / row[`${q}Divisor`])) * 128;
      const m = effMF(q, mf);
      if (m > 0) chance = Math.floor((chance * 100) / (100 + m));
      const min = row[`${q}Min`];
      if (min && chance < min) chance = min;
      chance = Math.max(1, chance);
      return { q, chance, p: Math.min(1, 128 / chance) };
    });
  }
  /** The real odds of each outcome after the checks run in order (for the "learn" panel). */
  function qualityOdds(b, ilvl, mf) {
    let left = 1;
    const out = {};
    for (const c of qualityChecks(b, ilvl, mf)) { out[QKEY[c.q]] = left * c.p; left *= 1 - c.p; }
    out.low = left;
    return out;
  }

  // ---------------- affix level ----------------
  function affixLevel(b, ilvl) {
    let i = Math.min(99, ilvl);
    if (i < b.q) i = b.q;
    let a;
    if (b.ml) a = i + b.ml;
    else a = i < 99 - Math.floor(b.q / 2) ? i - Math.floor(b.q / 2) : 2 * i - 99;
    return Math.max(1, Math.min(99, a));
  }
  function fits(a, b, alvl, rare) {
    if (a.l > alvl || (a.ml && a.ml < alvl)) return false;
    if (rare && !a.r) return false;
    const ch = chain(b.t);
    if (!a.it.some((t) => ch.has(t))) return false;
    if (a.et?.some((t) => ch.has(t))) return false;
    if (a.cls && a.cls !== classOf(b)) return false;
    return true;
  }
  function pool(b, alvl, rare) {
    return { pre: D.prefixes.filter((a) => fits(a, b, alvl, rare)), suf: D.suffixes.filter((a) => fits(a, b, alvl, rare)) };
  }

  // ---------------- mods ----------------
  const isRange = (code) => /#-#/.test(D.tips[code] ?? '') || code === 'dmg-pois';
  /** Turn a table row's [code, param, min, max] into a rolled mod. */
  function rollMod([k, p, lo, hi], src, ilvl) {
    const m = { k, s: src };
    if (p != null) m.p = p;
    if (k.endsWith('/lvl')) { m.v = p ?? 0; return m; }
    if (k === 'charged') {
      // Negative numbers scale with item level.
      const lvl = hi < 0 ? Math.max(1, Math.min(-hi, Math.ceil((ilvl * -hi) / 99))) : hi;
      const charges = Math.abs(lo) || 1;
      m.v = lvl; m.v2 = charges;
      return m;
    }
    if (['hit-skill', 'gethit-skill', 'att-skill', 'kill-skill', 'death-skill', 'levelup-skill'].includes(k)) { m.v = lo || 5; m.v2 = hi; return m; }
    if (k === 'skill-rand') { m.k = 'skill'; m.p = ri(lo, hi); m.v = p; return m; }
    if (k === 'randclassskill') { m.p = ri(0, 6); m.v = 3; return m; }
    if (isRange(k)) { m.v = lo; m.v2 = hi; return m; }
    if (lo == null && hi == null) { m.v = 1; return m; }
    m.v = ri(lo ?? hi, hi ?? lo);
    if (lo !== hi) m.r = [lo, hi];
    return m;
  }
  const rollAll = (rows, src, ilvl) => rows.map((r) => rollMod(r, src, ilvl));

  // ---------------- the roll ----------------
  function maxSockets(b, ilvl) {
    let cap = 0;
    for (const t of chain(b.t)) {
      const ty = D.types[t];
      if (!ty?.sock) continue;
      const s = ilvl < ty.thr[0] ? ty.sock[0] : ilvl < ty.thr[1] ? ty.sock[1] : ty.sock[2];
      if (s) { cap = s; break; }
    }
    return Math.min(cap, b.sock ?? 0);
  }

  /**
   * opts: { ilvl, tc, mf, cat, tier, force (quality key or 'auto'), base (code) }
   * Returns { item, log } where log explains what happened.
   */
  function roll(opts = {}) {
    const ilvl = Math.max(1, Math.min(99, Math.round(opts.ilvl ?? 50)));
    const mf = Math.max(0, Number(opts.mf) || 0);
    const log = [];
    let b = opts.base ? baseByCode.get(opts.base) : null;
    if (!b) {
      const list = eligibleBases({ tc: opts.tc ?? ilvl, cat: opts.cat, tier: opts.tier });
      b = pickW(list, (x) => x.rar);
      if (!b) return { item: null, log: ['No base item fits those settings: raise the treasure class.'] };
    }
    const misc = JEWELRY.has(b.t);
    const alvl = affixLevel(b, ilvl);
    log.push(`Base: ${b.n} (qlvl ${b.q}${b.tier ? `, ${b.tier === 1 ? 'exceptional' : 'elite'}` : ''}) · ilvl ${ilvl} → affix level ${alvl}`);

    // quality
    let q = opts.force && opts.force !== 'auto' ? opts.force : null;
    if (!q) {
      for (const c of qualityChecks(b, ilvl, mf)) {
        const hit = Math.floor(rand() * c.chance) < 128;
        if (hit) { q = QKEY[c.q]; log.push(`Quality: ${QUALITY[q]} check passed (1 in ${(c.chance / 128).toFixed(1)}).`); break; }
      }
      q ??= 'low';
      if (q === 'low') log.push('Quality: every check failed → Low Quality.');
    } else log.push(`Quality forced: ${QUALITY[q]}.`);
    if (misc && ['low', 'normal', 'superior'].includes(q)) { q = 'magic'; log.push('Rings, amulets, charms and jewels are never white → Magic.'); }
    if (CHARMS.has(b.t) && q === 'rare') { q = 'magic'; log.push('Charms are never rare → Magic.'); }

    const item = { v: 1, c: b.c, q, ilvl, alvl, w: b.w, h: b.h, mods: [], at: Date.now() };
    let durMult = 1;

    if (q === 'unique') {
      const cands = D.uniques.filter((u) => u.c === b.c && u.l <= ilvl);
      const u = pickW(cands, (x) => x.rar);
      if (u) {
        item.n = u.n; item.rq = u.rq;
        item.mods = rollAll(u.m, u.n, ilvl);
        log.push(`Unique: ${u.n} (one of ${cands.length} for this base).`);
      } else {
        q = item.q = CHARMS.has(b.t) ? 'magic' : 'rare'; durMult = 3; item.fail = 'unique';
        log.push(`No unique ${b.n} exists at ilvl ${ilvl} → becomes ${QUALITY[q]}${b.dur ? ' with 3× durability' : ''}.`);
      }
    } else if (q === 'set') {
      const cands = D.setItems.filter((s) => s.c === b.c && s.l <= ilvl);
      const s = pickW(cands, (x) => x.rar);
      if (s) {
        item.n = s.n; item.rq = s.rq; item.set = s.set;
        item.mods = rollAll(s.m, s.n, ilvl);
        item.setBonus = s.a.map(([n, row]) => ({ n, m: rollMod(row, s.n, ilvl) }));
        log.push(`Set: ${s.n}, part of ${D.sets[s.set]?.n ?? s.set}.`);
      } else {
        q = item.q = 'magic'; durMult = 2; item.fail = 'set';
        log.push(`No set ${b.n} exists at ilvl ${ilvl} → becomes Magic with 2× durability.`);
      }
    }

    if (q === 'magic') {
      const P = pool(b, alvl, false);
      const r = rand();
      const want = r < 0.25 ? ['pre'] : r < 0.5 ? ['suf'] : ['pre', 'suf'];
      for (const side of want) {
        const a = pickW(P[side], (x) => x.f);
        if (a) { item.mods.push(...rollAll(a.m, a.n, ilvl).map((m) => ({ ...m, side, al: a.l, arq: a.rq }))); item[side] = a.n; }
      }
      log.push(`Magic: ${P.pre.length} prefixes and ${P.suf.length} suffixes fit at alvl ${alvl}; ${want.length === 2 ? 'rolled one of each' : `rolled a ${want[0] === 'pre' ? 'prefix' : 'suffix'} only`}.`);
    } else if (q === 'rare') {
      const P = pool(b, alvl, true);
      const jewel = b.t === 'jewl';
      const n = jewel ? ri(3, 4) : ri(3, 6), cap = jewel ? 2 : 3;
      const got = { pre: 0, suf: 0 }, groups = new Set();
      for (let i = 0; i < n; i++) {
        let side = rand() < 0.5 ? 'pre' : 'suf';
        if (got[side] >= cap) side = side === 'pre' ? 'suf' : 'pre';
        if (got[side] >= cap) break;
        const a = pickW(P[side].filter((x) => !groups.has(x.g)), (x) => x.f);
        if (!a) continue;
        groups.add(a.g);
        got[side]++;
        item.mods.push(...rollAll(a.m, a.n, ilvl).map((m) => ({ ...m, side, al: a.l, arq: a.rq })));
      }
      const ch = chain(b.t);
      const rp = pickW(D.rarePre.filter((x) => !x.it.length || x.it.some((t) => ch.has(t))), () => 1);
      const rs = pickW(D.rareSuf.filter((x) => !x.it.length || x.it.some((t) => ch.has(t))), () => 1);
      item.n = `${rp?.n ?? 'Grim'} ${rs?.n ?? 'Shard'}`;
      log.push(`Rare: aimed for ${n} affixes (max ${cap} prefixes, ${cap} suffixes) from ${P.pre.length} + ${P.suf.length} that fit; got ${got.pre} + ${got.suf}.`);
    } else if (q === 'superior') {
      const kinds = b.cat === 'armor' ? (has(b, 'shld') ? ['shield', 'armor'] : has(b, 'boot') ? ['boots', 'armor'] : has(b, 'glov') ? ['gloves', 'armor'] : has(b, 'belt') ? ['belt', 'armor'] : ['armor']) : ['weapon', has(b, 'bow') ? 'bow' : null, has(b, 'staf') ? 'staff' : null, has(b, 'wand') ? 'wand' : null, has(b, 'scep') ? 'scepter' : null].filter(Boolean);
      const rows = D.superior.filter((s) => s.k.some((k) => kinds.includes(k)));
      const s = pickW(rows, () => 1);
      if (s) item.mods.push(...rollAll(s.m, 'Superior', ilvl));
      log.push('Superior: one bonus from the superior table.');
    } else if (q === 'low') {
      item.lowName = ['Crude', 'Cracked', 'Damaged', 'Low Quality'][ri(0, 3)];
    }

    // Class items carry an automatic affix (e.g. +2 to Bow and Crossbow Skills) below unique/set.
    if (b.ap && ['normal', 'superior', 'magic', 'rare'].includes(q)) {
      const a = pickW(D.automagic.filter((x) => x.g === b.ap && x.l <= alvl && (!x.ml || x.ml >= alvl)), (x) => x.f);
      if (a) { item.mods.unshift(...rollAll(a.m, a.n, ilvl).map((m) => ({ ...m, side: 'auto', al: a.l, arq: a.rq }))); log.push(`Class item: automatic mod "${a.n}".`); }
    }

    // Sockets: white items only (others get them from mods).
    const sockCap = maxSockets(b, ilvl);
    if (['normal', 'superior'].includes(q) && sockCap && rand() < 1 / 6) {
      item.sock = ri(1, sockCap);
      log.push(`Socketed: ${item.sock} (max ${sockCap} for this base at ilvl ${ilvl}).`);
    }
    const sockMod = item.mods.find((m) => m.k === 'sock');
    if (sockMod) item.sock = Math.min(sockMod.v, Math.max(sockCap, sockMod.v));

    // Ethereal: weapons and armor, not set items.
    if (!misc && q !== 'set' && !b.nodur && rand() < 0.05) { item.eth = 1; log.push('Ethereal (1 in 20): +50% damage/defense, lower requirements, cannot be repaired.'); }
    if (item.mods.some((m) => m.k === 'ethereal')) item.eth = 1;

    // Base defense: items with Enhanced Defense use the maximum + 1.
    if (b.ac) {
      const ed = item.mods.some((m) => m.k === 'ac%');
      item.ac = ed ? b.ac[1] + 1 : ri(b.ac[0], b.ac[1]);
    }
    if (b.dur && !b.nodur) item.dm = durMult;
    return { item, log };
  }

  // ---------------- describing an item ----------------
  const skillName = (id) => D.skills[id]?.[0] ?? (typeof id === 'string' ? id : `Skill ${id}`);
  const className = (c) => D.classes[c] ?? c;
  function modText(m) {
    let t = D.tips[m.k];
    if (!t) return null;
    const abs = (v) => (/-#/.test(t) && v < 0 ? -v : v);
    if (m.k.endsWith('/lvl')) {
      const per = (m.v ?? 0) / 8;
      return t.replace('#', `(${+per.toFixed(3)} per Character Level) ${Math.floor(per)}-${Math.floor(per * 99)}`);
    }
    if (m.k === 'dmg-pois') {
      const frames = m.p || 25;
      const lo = Math.round((m.v * frames) / 256), hi = Math.round((m.v2 * frames) / 256);
      return `Adds ${lo}-${hi} Poison Damage Over ${+(frames / 25).toFixed(1)} Seconds`;
    }
    if (m.k === 'charged') return `Level ${m.v} ${skillName(m.p)} (${m.v2}/${m.v2} Charges)`;
    if (m.k === 'howl') return `Hit Causes Monster to Flee ${Math.round((m.v * 100) / 128)}%`;
    if (m.k === 'rep-dur') return `Repairs 1 Durability in ${Math.max(1, Math.round(100 / (m.p || 1)))} Seconds`;
    if (m.k === 'rep-quant') return `Replenishes 1 Quantity in ${Math.max(1, Math.round(100 / (m.p || 1)))} Seconds`;
    if (m.k === 'skilltab') return `+${m.v} to ${D.tabs[m.p] ?? `Skill Tree ${(m.p % 3) + 1}`} (${className(D.tabClass[m.p] ?? ['ama', 'sor', 'nec', 'pal', 'bar', 'dru', 'ass', 'war'][Math.floor(m.p / 3)])} Only)`;
    if (m.k === 'randclassskill') return `+${m.v} to ${className(['ama', 'sor', 'nec', 'pal', 'bar', 'dru', 'ass'][m.p])} Skill Levels`;
    if (['hit-skill', 'gethit-skill', 'att-skill', 'kill-skill', 'death-skill', 'levelup-skill'].includes(m.k)) return t.replace('#', m.v).replace('#', m.v2).replace('[Skill]', skillName(m.p));
    if (m.k === 'skill') { const s = D.skills[m.p]; return `+${m.v} to ${skillName(m.p)}${s?.[1] ? ` (${className(s[1])} Only)` : ''}`; }
    if (SKILLCODES.has(m.k)) return t.replace('#', m.v).replace('[Skill]', skillName(m.p));
    if (m.v2 != null) return t.replace('#', abs(m.v)).replace('#', abs(m.v2));
    if (t.includes('#')) return t.replace('#', abs(m.v)).replace('#', abs(m.v));
    return t;
  }

  /** Merge min/max pairs into the single lines the game shows ("Adds 3-9 Fire Damage"). */
  function displayMods(mods) {
    const out = [];
    const used = new Set();
    const pair = (lo, hi, len, label) => {
      const a = mods.findIndex((m, i) => !used.has(i) && m.k === lo);
      const b = mods.findIndex((m, i) => !used.has(i) && m.k === hi);
      if (a < 0 || b < 0) return;
      used.add(a); used.add(b);
      let text = `Adds ${mods[a].v}-${mods[b].v} ${label} Damage`;
      if (len) {
        const c = mods.findIndex((m) => m.k === len);
        const frames = c >= 0 ? mods[c].v : 25;
        if (label === 'Poison') text = `Adds ${Math.round((mods[a].v * frames) / 256)}-${Math.round((mods[b].v * frames) / 256)} Poison Damage Over ${+(frames / 25).toFixed(1)} Seconds`;
      }
      out.push({ text, mods: [mods[a], mods[b]] });
    };
    pair('fire-min', 'fire-max', null, 'Fire');
    pair('ltng-min', 'ltng-max', null, 'Lightning');
    pair('cold-min', 'cold-max', 'cold-len', 'Cold');
    pair('pois-min', 'pois-max', 'pois-len', 'Poison');
    // Identical stats from different affixes add up into one line, as in the game.
    const merged = new Map();
    mods.forEach((m, i) => {
      if (used.has(i)) return;
      const key = m.v2 == null && typeof m.v === 'number' && !m.k.endsWith('/lvl') && !SKILLCODES.has(m.k) ? `${m.k}|${m.p ?? ''}` : `#${i}`;
      const prev = merged.get(key);
      if (prev) { prev.sum.v += m.v; prev.mods.push(m); } else merged.set(key, { sum: { ...m }, mods: [m] });
    });
    for (const { sum, mods: ms } of merged.values()) {
      const text = modText(sum);
      if (text) out.push({ text, mods: ms });
    }
    return out;
  }

  const sum = (mods, k) => mods.filter((m) => m.k === k).reduce((s, m) => s + (m.v || 0), 0);
  function speedName(s) { return s <= -20 ? 'Very Fast' : s <= -5 ? 'Fast' : s <= 5 ? 'Normal' : s <= 15 ? 'Slow' : 'Very Slow'; }
  const TYPE_NAMES = { axe: 'Axe', swor: 'Sword', knif: 'Dagger', mace: 'Mace', club: 'Club', hamm: 'Hammer', scep: 'Scepter', wand: 'Wand', staf: 'Staff', bow: 'Bow', xbow: 'Crossbow', spea: 'Spear', pole: 'Polearm', jave: 'Javelin', tkni: 'Throwing Knife', taxe: 'Throwing Axe', h2h: 'Claw', h2h2: 'Claw', orb: 'Orb', abow: 'Bow', aspe: 'Spear', ajav: 'Javelin' };

  /** Everything a tooltip shows, in order. */
  function describe(item) {
    const b = baseByCode.get(item.c);
    if (!b) return { title: ['Unknown item'], lines: [] };
    const mods = item.mods ?? [];
    const q = item.q;
    const title = [];
    if (q === 'unique' || q === 'set' || q === 'rare') title.push(item.n, b.n);
    else if (q === 'magic') title.push([item.pre, b.n, item.suf].filter(Boolean).join(' '));
    else if (q === 'superior') title.push(`Superior ${b.n}`);
    else if (q === 'low') title.push(`${item.lowName ?? 'Crude'} ${b.n}`);
    else title.push(b.n);

    const stats = [];
    const eth = !!item.eth;
    const lowMult = q === 'low' ? 0.75 : 1;
    if (b.cat === 'weapon') {
      const ed = sum(mods, 'dmg%');
      const minAdd = sum(mods, 'dmg-min') + sum(mods, 'dmg-norm');
      const maxAdd = sum(mods, 'dmg-max') + mods.filter((m) => m.k === 'dmg-norm').reduce((s, m) => s + (m.v2 || 0), 0);
      const calc = ([lo, hi]) => {
        const f = (v) => Math.floor(Math.floor(v * (eth ? 1.5 : 1) * lowMult) * (100 + ed) / 100);
        let a = f(lo) + minAdd, z = f(hi) + maxAdd;
        if (a >= z) z = a + 1;
        return `${a} to ${z}`;
      };
      const boosted = ed || minAdd || maxAdd || eth;
      if (b.dt) stats.push({ text: `Throw Damage: ${calc(b.dt)}`, blue: boosted });
      if (b.d1 && !b.two) stats.push({ text: `One-Hand Damage: ${calc(b.d1)}`, blue: boosted });
      if (b.d2) stats.push({ text: `Two-Hand Damage: ${calc(b.d2)}`, blue: boosted });
    }
    if (b.ac) {
      const ed = sum(mods, 'ac%'), flat = sum(mods, 'ac');
      const base = Math.floor((item.ac ?? b.ac[0]) * (eth ? 1.5 : 1) * lowMult);
      const def = Math.floor((base * (100 + ed)) / 100) + flat;
      stats.push({ text: `Defense: ${def}`, blue: !!(ed || flat || eth) });
      if (b.blk) stats.push({ text: `Chance to Block: ${b.blk + sum(mods, 'block')}%`, blue: !!sum(mods, 'block') });
    }
    const indestructible = mods.some((m) => m.k === 'indestruct');
    if (b.dur && !b.nodur && !indestructible) {
      let d = b.dur * (item.dm || 1);
      if (eth) d = Math.floor(d / 2) + 1;
      d += sum(mods, 'dur');
      d = Math.floor((d * (100 + sum(mods, 'dur%'))) / 100);
      stats.push({ text: `Durability: ${d} of ${d}` });
    }
    const ease = sum(mods, 'ease');
    const req = (v) => Math.max(0, Math.floor(((v - (eth ? 10 : 0)) * (100 + ease)) / 100));
    if (b.dex) stats.push({ text: `Required Dexterity: ${req(b.dex)}` });
    if (b.str) stats.push({ text: `Required Strength: ${req(b.str)}` });
    const lvl = Math.max(b.rq || 0, item.rq || 0, ...mods.map((m) => m.arq || 0));
    if (lvl > 1) stats.push({ text: `Required Level: ${lvl}` });
    const cls = classOf(b);
    if (cls) stats.push({ text: `(${className(cls)} Only)` });
    if (b.cat === 'weapon') {
      const tn = [...chain(b.t)].map((t) => TYPE_NAMES[t]).find(Boolean) ?? 'Weapon';
      stats.push({ text: `${tn} Class - ${speedName(b.spd ?? 0)} Attack Speed` });
    }
    const lines = displayMods(mods.filter((m) => m.k !== 'sock' && m.k !== 'ethereal'));
    const tail = [];
    if (eth) tail.push('Ethereal (Cannot be Repaired)');
    if (item.sock) tail.push(`Socketed (${item.sock})`);
    let set = null;
    if (q === 'set' && item.set) {
      const S = D.sets[item.set];
      set = {
        bonus: (item.setBonus ?? []).map((s) => ({ n: s.n, text: modText(s.m) })).filter((s) => s.text),
        name: S?.n ?? item.set,
        items: S?.items ?? [],
        partial: (S?.p ?? []).map(([n, row]) => ({ n, text: modText(rollMod(row, '', item.ilvl)) })).filter((s) => s.text),
        full: (S?.f ?? []).map((row) => modText(rollMod(row, '', item.ilvl))).filter(Boolean),
      };
    }
    return { title, stats, lines, tail, set, base: b, lvl };
  }

  return { roll, describe, qualityOdds, qualityChecks, affixLevel, pool, eligibleBases, category, classOf, chain, base: (c) => baseByCode.get(c), modText, D };
}
