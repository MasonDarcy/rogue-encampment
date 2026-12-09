import { j as o, r as Q, c as ge } from "./campfire-C2P1RHvB.js";
import { T as je } from "./deals-DGgAEuXh.js";
import { r as ft, u as ke, c as Ut } from "./rng-31lWbzks.js";
async function le(n) {
  const s = await fetch(`${je}/api/ttc-alerts`, { signal: n });
  if (!s.ok) throw new Error(`tracker answered ${s.status}`);
  return await s.json();
}
const ut = (n) => n.header.replace(/^[^:]{1,40}:\s*/, ""), u = (n, s, e) => ({ name: n, x: s, y: e }), ht = [
  {
    id: "1",
    name: "Yonge-University",
    colour: "#f8c300",
    ink: "#2e2618",
    trains: 1,
    stations: [
      u("Vaughan Metropolitan Centre", -7.6, 17.2),
      u("Highway 407", -7.2, 16.2),
      u("Pioneer Village", -6.8, 15.2),
      u("York University", -6.4, 14.2),
      u("Finch West", -6, 13),
      u("Downsview Park", -5.4, 12),
      u("Sheppard West", -5, 11),
      u("Wilson", -4.6, 10),
      u("Yorkdale", -4.2, 9),
      u("Lawrence West", -3.8, 8),
      u("Glencairn", -3.4, 7),
      u("Cedarvale", -3, 6),
      u("St Clair West", -2.6, 4),
      u("Dupont", -2.3, 2),
      u("Spadina", -2, 0),
      u("St George", -1, 0),
      u("Museum", -1, -1),
      u("Queen's Park", -1, -2),
      u("St Patrick", -1, -3),
      u("Osgoode", -1, -4),
      u("St Andrew", -1, -5),
      u("Union", 0, -6),
      u("King", 1, -5),
      u("Queen", 1, -4),
      u("TMU", 1, -3),
      u("College", 1, -2),
      u("Wellesley", 1, -1),
      u("Bloor-Yonge", 1, 0),
      u("Rosedale", 1, 1.5),
      u("Summerhill", 1, 2.8),
      u("St Clair", 1, 4),
      u("Davisville", 1, 5),
      u("Eglinton", 1, 6),
      u("Lawrence", 1, 7.6),
      u("York Mills", 1, 8.8),
      u("Sheppard-Yonge", 1, 10),
      u("North York Centre", 1, 11),
      u("Finch", 1, 12)
    ]
  },
  {
    id: "2",
    name: "Bloor-Danforth",
    colour: "#00923f",
    ink: "#ffffff",
    trains: 1,
    stations: [
      u("Kipling", -16, 0),
      u("Islington", -15, 0),
      u("Royal York", -14, 0),
      u("Old Mill", -13, 0),
      u("Jane", -12, 0),
      u("Runnymede", -11, 0),
      u("High Park", -10, 0),
      u("Keele", -9, 0),
      u("Dundas West", -8, 0),
      u("Lansdowne", -7, 0),
      u("Dufferin", -6, 0),
      u("Ossington", -5, 0),
      u("Christie", -4, 0),
      u("Bathurst", -3, 0),
      u("Spadina", -2, 0),
      u("St George", -1, 0),
      u("Bay", 0, 0),
      u("Bloor-Yonge", 1, 0),
      u("Sherbourne", 2, 0),
      u("Castle Frank", 3, 0),
      u("Broadview", 4.2, 0),
      u("Chester", 5.2, 0),
      u("Pape", 6.2, 0),
      u("Donlands", 7.2, 0),
      u("Greenwood", 8.2, 0),
      u("Coxwell", 9.2, 0),
      u("Woodbine", 10.2, 0),
      u("Main Street", 11.2, 0),
      u("Victoria Park", 12.2, 0.3),
      u("Warden", 13.2, 0.8),
      u("Kennedy", 14, 1.6)
    ]
  },
  {
    id: "4",
    name: "Sheppard",
    colour: "#a21a68",
    ink: "#ffffff",
    trains: 1,
    stations: [u("Sheppard-Yonge", 1, 10), u("Bayview", 2.5, 10), u("Bessarion", 3.6, 10), u("Leslie", 4.6, 10), u("Don Mills", 6, 10)]
  },
  {
    id: "5",
    name: "Eglinton",
    colour: "#f37021",
    ink: "#ffffff",
    trains: 1,
    stations: [
      u("Mount Dennis", -9, 6.6),
      u("Keelesdale", -8, 6.4),
      u("Caledonia", -7, 6.2),
      u("Fairbank", -5.7, 6),
      u("Oakwood", -4.4, 6),
      u("Cedarvale", -3, 6),
      u("Forest Hill", -2, 6),
      u("Chaplin", -1, 6),
      u("Avenue", 0, 6),
      u("Eglinton", 1, 6),
      u("Mount Pleasant", 2, 6),
      u("Leaside", 3, 6),
      u("Laird", 4, 6),
      u("Sunnybrook Park", 5, 6),
      u("Don Valley", 6, 6),
      u("Aga Khan Park & Museum", 7, 6),
      u("Wynford", 8, 6),
      u("Sloane", 9, 5.6),
      u("O'Connor", 10, 5.2),
      u("Pharmacy", 11, 4.8),
      u("Hakimi Lebovic", 12, 4.4),
      u("Golden Mile", 12.8, 4),
      u("Birchmount", 13.4, 3.3),
      u("Ionview", 13.8, 2.4),
      u("Kennedy", 14, 1.6)
    ]
  },
  {
    id: "6",
    name: "Finch West",
    colour: "#969594",
    ink: "#ffffff",
    trains: 1,
    stations: [
      u("Humber College", -19.6, 14),
      u("Westmore", -18.8, 13.4),
      u("Martin Grove", -18, 13),
      u("Albion", -17.2, 13),
      u("Stevenson", -16.4, 13),
      u("Mount Olive", -15.6, 13),
      u("Rowntree Mills", -14.8, 13),
      u("Pearldale", -14, 13),
      u("Duncanwoods", -13.2, 13),
      u("Milvan-Rumike", -12.4, 13),
      u("Emery", -11.6, 13),
      u("Signet-Arrow", -10.8, 13),
      u("Norfinch-Oakdale", -10, 13),
      u("Jane and Finch", -9.2, 13),
      u("Driftwood", -8.4, 13),
      u("Tobermory", -7.6, 13),
      u("Sentinel", -6.8, 13),
      u("Finch West", -6, 13)
    ]
  }
], we = {
  vaughan: "vaughan metropolitan centre",
  vmc: "vaughan metropolitan centre",
  "eglinton west": "cedarvale",
  "toronto metropolitan university": "tmu",
  dundas: "tmu",
  sheppard: "sheppard-yonge",
  "sheppard yonge": "sheppard-yonge",
  "bloor yonge": "bloor-yonge",
  "science centre": "don valley",
  "aga khan park and museum": "aga khan park & museum",
  "jane & finch": "jane and finch",
  "milvan rumike": "milvan-rumike",
  "signet arrow": "signet-arrow",
  "norfinch oakdale": "norfinch-oakdale",
  "mount olive (kipling)": "mount olive",
  "rowntree mills (islington)": "rowntree mills",
  "emery (weston)": "emery"
};
function St(n) {
  const s = n.toLowerCase().replace(/[.'’]/g, "").replace(/ stations?$/, "").replace(/\s+/g, " ").trim();
  return we[s] ?? s;
}
function Yt(n, s) {
  if (!s) return -1;
  const e = St(s);
  return n.stations.findIndex((t) => St(t.name) === e);
}
function Me() {
  const n = /* @__PURE__ */ new Map();
  for (const s of ht)
    for (const e of s.stations) {
      const t = n.get(e.name);
      t ? t.lines.push(s.id) : n.set(e.name, { ...e, lines: [s.id] });
    }
  return [...n.values()];
}
const be = /move slower than usual/i, Le = /* @__PURE__ */ new Set(["Subway", "LRT", "Light Rail"]), ve = (n, s) => (!n.start || Date.parse(n.start) <= s + 6e4) && (!n.end || Date.parse(n.end) > s), Ne = /\bno (?:subway |train |lrt )?service\b/i, Ae = /\bnightly\b|\bevery night\b|\beach night\b/i, Se = /\bthis weekend\b|\bSaturday and Sunday\b|\ball weekend\b/i, Ce = /\b(?:starting|beginning|from)\s+(?:at\s+)?(\d{1,2})(?::(\d{2}))?\s*([ap])\.?\s?m\b/i;
function Ee(n) {
  if (n.effect === "NO_SERVICE" || !Ne.test(n.header)) return null;
  if (Ae.test(n.header)) {
    const s = Ce.exec(n.header);
    if (!s) return null;
    const e = Number(s[1]) % 12 + (s[3].toLowerCase() === "p" ? 12 : 0), t = Number(s[2] ?? 0);
    return { nightly: { from: e * 60 + t, text: `${s[1]}:${s[2] ?? "00"} ${s[3].toLowerCase()}.m.` } };
  }
  return Se.test(n.header) ? { weekend: !0 } : null;
}
function De(n) {
  const s = new Intl.DateTimeFormat("en-CA", { hour: "numeric", minute: "numeric", weekday: "short", hourCycle: "h23", timeZone: "America/Toronto" }).formatToParts(new Date(n)), e = (r) => {
    var a;
    return ((a = s.find((i) => i.type === r)) == null ? void 0 : a.value) ?? "";
  }, t = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(e("weekday").slice(0, 3));
  return { min: Number(e("hour")) * 60 + Number(e("minute")), dow: t };
}
function Te(n, s) {
  const { min: e, dow: t } = De(s);
  if ("weekend" in n)
    return { closed: t === 6 || t === 0 || t === 1 && e < 120, soon: "Closed this weekend" };
  const r = (t === 0 ? 8 : 6) * 60, { from: a, text: i } = n.nightly;
  return { closed: a > r ? e >= a || e < r : e >= a && e < r, soon: `Closes ${i} tonight` };
}
function We(n) {
  return n.effect === "NO_EFFECT" ? "clear" : be.test(n.header) ? "slow" : n.effect === "NO_SERVICE" ? "closed" : n.effect === "REDUCED_SERVICE" || n.effect === "MODIFIED_SERVICE" ? "notice" : "delay";
}
const Re = (n) => Le.has(n.type ?? "") || /^Line [1-6]\b/i.test(n.header);
function ce(n, s = Date.now()) {
  const e = n.alerts.filter((d) => ve(d, s)), t = [], r = {};
  for (const d of e) {
    if (d.kind !== "route" || !Re(d)) continue;
    const x = Ee(d), f = x ? Te(x, s) : null;
    for (const y of ht) {
      if (!d.routes.includes(y.id)) continue;
      const p = y.stations.length - 1;
      let m = Yt(y, d.stopStart ?? d.stopEnd), g = Yt(y, d.stopEnd ?? d.stopStart);
      !d.stopStart && !d.stopEnd && (m = 0, g = p), (m < 0 || g < 0) && (m = 0, g = p);
      const A = f != null && f.closed ? "closed" : We(d);
      f && !f.closed && (r[y.id] = f.soon), t.push({ line: y.id, from: Math.min(m, g), to: Math.max(m, g), kind: A, alert: d });
    }
  }
  const a = new Map(ht.flatMap((d) => d.stations).map((d) => [St(d.name), d.name])), i = [];
  for (const d of e) {
    if (d.kind !== "access") continue;
    const x = a.get(St(d.header.split(":")[0]));
    x && i.push({ station: x, what: d.type ?? "", alert: d });
  }
  const c = {};
  for (const d of ht) {
    const x = t.filter((y) => y.line === d.id), f = (y) => y.from === 0 && y.to === d.stations.length - 1;
    c[d.id] = x.some((y) => y.kind === "closed" && f(y)) ? "closed" : x.some((y) => y.kind === "closed") ? "part" : x.some((y) => y.kind === "delay") ? "delay" : x.some((y) => y.kind === "slow") ? "slow" : "normal";
  }
  return { stretches: t, outages: i, state: c, soon: r };
}
const wt = 56, Ct = 28, xt = 3, at = (xt / 2) ** 2, Ze = 2 / xt, nt = { x0: -21, x1: 16, y0: -8.5, y1: 18.5 }, de = 34, zt = (nt.x1 - nt.x0) * xt, Dt = (nt.y1 - nt.y0) * xt, he = 300, Bt = 40, Ie = Dt * (wt / 2) + Bt, yt = (zt + Dt) * (wt / 2) + Bt * 2, mt = (zt + Dt) * (Ct / 2) + de + he + Bt;
function kt(n, s) {
  return { x: Ie + (n - s) * wt / 2, y: he + (n + s) * Ct / 2 };
}
const xe = (n, s) => ({ u: (n - nt.x0) * xt, v: (nt.y1 - s) * xt }), E = (n, s) => {
  const e = xe(n, s);
  return kt(e.u, e.v);
}, Gt = (n) => -6.75 + 0.18 * Math.sin(n * 0.9) + (n > 6 ? (n - 6) * 0.14 : 0), Tt = (n) => -12.6 + 0.4 * Math.sin(n / 1.7), Wt = (n) => 3.6 + 0.45 * Math.sin(n / 2), Mt = 0.42;
function it(n, s) {
  return s < Gt(n) || Math.abs(n - Tt(s)) < Mt || s < 12.5 && Math.abs(n - Wt(s)) < Mt ? "water" : s < Gt(n) + 0.35 || Math.abs(n - Tt(s)) < Mt + 0.35 || s < 12.5 && Math.abs(n - Wt(s)) < Mt + 0.35 ? "shore" : n > -1.6 && n < 0.8 && s > -7.8 && s < -7.15 || Math.abs(n - Tt(s)) < 1.6 || s < 12.5 && Math.abs(n - Wt(s)) < 1.5 || n > -10.8 && n < -9.1 && s > -2.8 && s < -0.4 ? "park" : n > -1.8 && n < 1.8 && s > -6.2 && s < -2.6 ? "paved" : "grass";
}
const Vt = (n, s) => it(n, s) === "water", Kt = 0.2;
function Fe() {
  const n = (e, t) => [e, t].sort().join("|"), s = /* @__PURE__ */ new Map();
  for (const e of ht)
    for (let t = 1; t < e.stations.length; t++) {
      const r = n(e.stations[t - 1].name, e.stations[t].name);
      s.set(r, [...s.get(r) ?? [], e.id]);
    }
  return ht.map((e) => {
    const t = e.stations.map((a, i) => {
      let c = 0, d = 0;
      for (const x of [i - 1, i + 1]) {
        if (x < 0 || x >= e.stations.length) continue;
        const f = e.stations[x], y = s.get(n(a.name, f.name)) ?? [];
        if (y.length < 2) continue;
        const p = f.x - a.x, m = f.y - a.y, g = Math.hypot(p, m) || 1, A = y.indexOf(e.id) === 0 ? 1 : -1;
        c = -m / g * Kt * A, d = p / g * Kt * A;
      }
      return { x: a.x + c, y: a.y + d };
    }), r = [0];
    for (let a = 1; a < t.length; a++) r.push(r[a - 1] + Math.hypot(t[a].x - t[a - 1].x, t[a].y - t[a - 1].y));
    return { line: e, pts: t, cum: r };
  });
}
function dt(n, s) {
  const e = Math.max(0, Math.min(n.cum[n.cum.length - 1], s));
  let t = 0;
  for (; t < n.cum.length - 2 && n.cum[t + 1] < e; ) t++;
  const r = n.pts[t], a = n.pts[t + 1], i = n.cum[t + 1] - n.cum[t] || 1, c = (e - n.cum[t]) / i;
  return { x: r.x + (a.x - r.x) * c, y: r.y + (a.y - r.y) * c, hx: (a.x - r.x) / i, hy: (a.y - r.y) / i };
}
const lt = 0.1, bt = (n, s, e, t, r) => {
  const a = 1 - r;
  return {
    x: a * a * a * n.x + 3 * a * a * r * s.x + 3 * a * r * r * e.x + r * r * r * t.x,
    y: a * a * a * n.y + 3 * a * a * r * s.y + 3 * a * r * r * e.y + r * r * r * t.y
  };
};
function Et(n, s, e, t) {
  const r = dt(n, s), a = { x: r.hx * e, y: r.hy * e }, i = { x: -a.y, y: a.x }, c = { x: r.x + i.x * lt, y: r.y + i.y * lt }, d = { x: r.x - i.x * lt, y: r.y - i.y * lt }, x = [];
  if (!t) {
    const v = { x: r.x + a.x * 0.28, y: r.y + a.y * 0.28 };
    for (let L = 1; L <= 10; L++) x.push(bt(c, { x: c.x + a.x * 0.14, y: c.y + a.y * 0.14 }, { x: v.x + i.x * lt, y: v.y + i.y * lt }, v, L / 10));
    for (let L = 1; L < 10; L++) x.push(bt(v, { x: v.x - i.x * lt, y: v.y - i.y * lt }, { x: d.x + a.x * 0.14, y: d.y + a.y * 0.14 }, d, L / 10));
    return x;
  }
  const f = 0.5, y = 0.7, p = { x: r.x + a.x * y, y: r.y + a.y * y }, m = { x: p.x + i.x * f, y: p.y + i.y * f }, g = { x: p.x - i.x * f, y: p.y - i.y * f }, A = y / 2;
  for (let v = 1; v <= 12; v++) x.push(bt(c, { x: c.x + a.x * A, y: c.y + a.y * A }, { x: m.x - a.x * A, y: m.y - a.y * A }, m, v / 12));
  for (let v = 1; v < 24; v++) {
    const L = Math.PI / 2 - Math.PI * v / 24;
    x.push({ x: p.x + (a.x * Math.cos(L) + i.x * Math.sin(L)) * f, y: p.y + (a.y * Math.cos(L) + i.y * Math.sin(L)) * f });
  }
  for (let v = 0; v < 12; v++) x.push(bt(g, { x: g.x - a.x * A, y: g.y - a.y * A }, { x: d.x + a.x * A, y: d.y + a.y * A }, d, v / 12));
  return x;
}
function Xt(n, s) {
  const e = n.cum[s[0]], t = n.cum[s[1]], r = n.cum.length - 1, a = [], i = 0.04;
  for (let f = e; f <= t + 1e-6; f += i) {
    const y = dt(n, Math.min(f, t));
    a.push({ x: y.x - y.hy * lt, y: y.y + y.hx * lt, d: Math.min(f, t), dir: 1 });
  }
  const [c, d] = fe(n);
  for (const f of Et(n, t, 1, s[1] === r && d)) a.push({ ...f, d: t, dir: 0 });
  for (let f = t; f >= e - 1e-6; f -= i) {
    const y = dt(n, Math.max(f, e));
    a.push({ x: y.x + y.hy * lt, y: y.y - y.hx * lt, d: Math.max(f, e), dir: -1 });
  }
  for (const f of Et(n, e, -1, s[0] === 0 && c)) a.push({ ...f, d: e, dir: 0 });
  const x = [0];
  for (let f = 1; f < a.length; f++) x.push(x[f - 1] + Math.hypot(a[f].x - a[f - 1].x, a[f].y - a[f - 1].y));
  return x.push(x[x.length - 1] + Math.hypot(a[0].x - a[a.length - 1].x, a[0].y - a[a.length - 1].y)), { pts: a, cum: x };
}
function fe(n) {
  const s = (t) => ht.some((r) => r.id !== n.line.id && r.stations.some((a) => a.name === t)), e = n.line.stations;
  return [!s(e[0].name), !s(e[e.length - 1].name)];
}
const Nt = (n) => {
  const [s, e] = fe(n);
  return [s ? Et(n, 0, -1, !0) : null, e ? Et(n, n.cum[n.cum.length - 1], 1, !0) : null].filter((t) => t !== null);
};
function ze(n, s) {
  switch (n) {
    case "broad":
    case "cedar":
    case "building":
    case "tower":
    case "home":
    case "landmark":
    case "barn":
      return s;
    case "lantern":
      return 62 * s;
    case "stack":
      return 58 * s;
    case "boulder":
      return 26 * s;
    default:
      return 18 * s;
  }
}
const Be = (n, s) => n === "landmark" || n === "barn" ? 90 : n === "home" ? s * 0.45 : n === "broad" ? s * 0.5 : n === "cedar" ? s * 0.22 : n === "building" ? 46 : n === "tower" ? 26 : 28 * s, Oe = /* @__PURE__ */ new Set(["Bloor-Yonge"]);
function He() {
  const n = ft(51015), s = Fe(), e = [];
  for (let h = 0; h < zt; h++)
    for (let j = 0; j < Dt; j++) {
      const M = nt.x0 + (h + 0.5) / xt, $ = nt.y1 - (j + 0.5) / xt;
      e.push({ x: M, y: $, kind: it(M, $), shade: n() });
    }
  const t = (h, j, M, $, w, N = 60) => {
    for (let I = 0, D = 0; D < j && I < j * N; I++) {
      const T = nt.x0 + 0.4 + n() * (nt.x1 - nt.x0 - 0.8), Z = nt.y0 + 0.4 + n() * (nt.y1 - nt.y0 - 0.8), F = it(T, Z);
      if (F === "water" || F === "shore" || !w(T, Z) || !y(T, Z, $ * Ze) || d(T, Z, 0.45) || m(T, Z, 0.6)) continue;
      const V = M();
      x(h, T, Z, V) || (f.push({ kind: h, x: T, y: Z, size: V, seed: Math.floor(n() * 1e9) }), D++);
    }
  }, r = [];
  for (const h of s) {
    const j = h.cum[h.cum.length - 1];
    for (let M = 0; M <= j; M += 0.2) {
      const $ = dt(h, M), w = E($.x, $.y);
      r.push({ x: w.x, y: w.y, gx: $.x, gy: $.y });
    }
    for (const M of Nt(h))
      for (let $ = 0; $ < M.length; $ += 3) {
        const w = E(M[$].x, M[$].y);
        r.push({ x: w.x, y: w.y, gx: M[$].x, gy: M[$].y });
      }
  }
  const a = (h, j, M, $) => {
    const w = $.x - M.x, N = $.y - M.y, I = Math.max(0, Math.min(1, ((h - M.x) * w + (j - M.y) * N) / (w * w + N * N || 1)));
    return Math.hypot(M.x + w * I - h, M.y + N * I - j);
  }, i = s.flatMap((h) => [{ id: h.line.id, main: !0, ps: h.pts }, ...Nt(h).map((j) => ({ id: h.line.id, main: !1, ps: j }))]), c = (h, j, M) => Math.min(
    ...i.filter(($) => !($.main && $.id === M)).map(({ ps: $ }) => $.slice(1).reduce((w, N, I) => Math.min(w, a(h, j, $[I], N)), 1 / 0))
  ), d = (h, j, M) => r.some(($) => Math.abs($.gx - h) < M && Math.abs($.gy - j) < M && Math.hypot($.gx - h, $.gy - j) < M), x = (h, j, M, $) => {
    const w = E(j, M), N = ze(h, $), I = Be(h, $);
    return r.some((D) => D.y < w.y + 4 && D.y > w.y - N - 10 && Math.abs(D.x - w.x) < I / 2 + 14);
  }, f = [], y = (h, j, M) => f.every(($) => Math.hypot($.x - h, $.y - j) > M), p = Me(), m = (h, j, M) => p.some(($) => Math.hypot($.x - h, $.y - j) < M);
  f.push({ kind: "tower", x: -1.55, y: -6.25, size: 300, seed: 1 });
  const g = [], A = (h, j, M, $, w, N) => {
    for (const [I, D] of [[0, 0], ...N]) {
      const T = M + I, Z = $ + D, F = it(T, Z);
      if (F === "water" || F === "shore" || d(T, Z, 0.45) || m(T, Z, 0.55)) continue;
      f.push({ kind: "home", x: T, y: Z, size: w, seed: h === "mason" ? 7 : 11, who: h });
      const V = E(T, Z);
      g.push({ who: h, label: j, x: V.x, y: V.y - w - 18 });
      return;
    }
  }, v = (h, j) => Array.from({ length: 14 }, (M, $) => [h * ($ + 1) * 0.15, j * ($ + 1) * 0.15]);
  A("mason", "", -2.9, 1, 72, v(-0.4, 1)), A("jane", "", 2.6, 6.9, 112, v(0.6, 1));
  const L = (h, j, M, $, w, N) => {
    for (const [I, D] of [[0, 0], ...N]) {
      const T = M + I, Z = $ + D, F = it(T, Z);
      if (!(F === "water" || F === "shore" || d(T, Z, 0.45) || m(T, Z, 0.55) || !y(T, Z, 0.6))) {
        f.push({ kind: "landmark", x: T, y: Z, size: w, seed: 3, which: h });
        return;
      }
    }
  };
  L("tsp", "Trinity-St. Paul's · Tafelmusik", -2.55, -0.6, 78, v(-0.2, -0.6)), L("dome", "SkyDome", -2.55, -6.05, 40, v(-0.3, 0.2)), t("building", Math.round(26 * at), () => 40 + n() * 120, 0.42, (h, j) => it(h, j) === "paved", 200);
  const R = (h, j) => it(h, j) === "park";
  t("broad", Math.round(150 * at), () => 90 + n() * 70, 0.5, R), t("cedar", Math.round(40 * at), () => 120 + n() * 70, 0.5, R), t("broad", Math.round(80 * at), () => 80 + n() * 60, 0.8, (h, j) => it(h, j) === "grass"), t("cedar", Math.round(15 * at), () => 110 + n() * 60, 0.9, (h, j) => it(h, j) === "grass");
  const B = (h, j) => it(h, j) === "grass";
  t("barn", Math.round(5 * at), () => 30 + n() * 8, 1.4, B, 300), t("fence", Math.round(22 * at), () => 0.9 + n() * 0.5, 0.7, B), t("flock", Math.round(10 * at), () => 0.85 + n() * 0.3, 1, B), t("hay", Math.round(22 * at), () => 0.8 + n() * 0.3, 0.5, B), t("flowers", Math.round(110 * at), () => 0.7 + n() * 0.6, 0.35, (h, j) => it(h, j) !== "paved"), t("boulder", Math.round(70 * at), () => 0.6 + n() * 0.7, 0.5, () => !0), t("stack", Math.round(14 * at), () => 0.7 + n() * 0.4, 0.6, R), t("fern", Math.round(160 * at), () => 0.7 + n() * 0.6, 0.3, () => !0);
  const Y = [], W = /* @__PURE__ */ new Set();
  for (const h of s)
    h.line.stations.forEach((j, M) => {
      var H;
      if (W.has(j.name)) return;
      W.add(j.name);
      const $ = dt(h, h.cum[M]), w = ((H = p.find((_) => _.name === j.name)) == null ? void 0 : H.lines) ?? [h.line.id], N = { x: -$.hy, y: $.hx }, I = E($.x + N.x * 0.5, $.y + N.y * 0.5), D = E($.x - N.x * 0.5, $.y - N.y * 0.5), T = I.y < D.y ? 1 : -1, Z = M === 0 || M === h.line.stations.length - 1, F = w.length > 1 || Z, V = F ? 0.46 : 0.3, ot = (_, J, et) => {
        const jt = $.x + $.hx * et - $.hy * _ * (0.52 + J), rt = $.y + $.hy * et + $.hx * _ * (0.52 + J);
        if (Vt(jt, rt)) return !1;
        for (const Ot of [-V, -V / 2, 0, V / 2, V])
          for (const $e of [0.38, 0.52, 0.66]) {
            const Ht = $e + J, _t = $.x + $.hx * (Ot + et) - $.hy * _ * Ht, Qt = $.y + $.hy * (Ot + et) + $.hx * _ * Ht;
            if (c(_t, Qt, h.line.id) < 0.35 || c(_t, Qt) < 0.27) return !1;
          }
        return !0;
      }, K = -T, ct = [0, V + 0.4, -(V + 0.4)].flatMap(
        (_) => [0, 0.2, 0.35, 0.5, 0.7].flatMap((J) => [
          [T, J, _],
          [K, J, _]
        ])
      ), l = Oe.has(j.name) ? void 0 : ct.find(([_, J, et]) => ot(_, J, et)), [k, b, S] = l ?? [T, 0, 0];
      Y.push({ name: j.name, lines: w, x: $.x, y: $.y, hx: $.hx, hy: $.hy, side: k, shift: b, slide: S, major: F, bare: !l, label: { dx: 0, dy: -42 } });
    });
  const U = 1 / (0.72 * 0.62), O = (h) => (h.name.length * 7.4 + h.lines.length * 10 + 12) * U, q = 16 * U, X = g.filter((h) => h.label).map((h) => ({ x0: h.x - 30 * U, y0: h.y - 18 * U, x1: h.x + 30 * U, y1: h.y })), z = Y.filter((h) => !h.bare).flatMap(
    (h) => [-0.3, 0, 0.3].map((j) => {
      const M = 0.52 + h.shift;
      return E(h.x + h.hx * (j + h.slide) - h.hy * h.side * M, h.y + h.hy * (j + h.slide) + h.hx * h.side * M);
    })
  ), C = s.flatMap((h) => {
    const j = h.cum[h.cum.length - 1], M = [];
    for (let $ = 0; $ <= j; $ += 0.04) {
      const w = dt(h, $);
      for (const N of [-0.18, 0, 0.18]) M.push(E(w.x - w.hy * N, w.y + w.hx * N));
    }
    for (const $ of Nt(h)) for (const w of $) M.push(E(w.x, w.y));
    return M;
  }), st = [...Y].sort((h, j) => Number(j.major) - Number(h.major));
  for (const h of st) {
    const j = E(h.x, h.y), M = O(h), $ = q, w = [];
    for (const D of [1, 1.7])
      w.push(
        [0, -(30 * D + $ / 2)],
        [M / 2 + 14 * D, -(18 * D + $ / 2)],
        [-(M / 2 + 14 * D), -(18 * D + $ / 2)],
        [M / 2 + 22 * D, 0],
        [-(M / 2 + 22 * D), 0],
        [M / 2 + 14 * D, 18 * D + $ / 2],
        [-(M / 2 + 14 * D), 18 * D + $ / 2],
        [0, 30 * D + $ / 2]
      );
    let N = w[0], I = 1 / 0;
    w.forEach(([D, T], Z) => {
      const F = { x0: j.x + D - M / 2 - 4, y0: j.y + T - $ / 2 - 4, x1: j.x + D + M / 2 + 4, y1: j.y + T + $ / 2 + 4 }, V = (K) => K.x > F.x0 && K.x < F.x1 && K.y > F.y0 && K.y < F.y1;
      let ot = Z * 2;
      for (const K of C) V(K) && (ot += 1);
      for (const K of z) V(K) && (ot += 10);
      for (const K of X) F.x0 < K.x1 && F.x1 > K.x0 && F.y0 < K.y1 && F.y1 > K.y0 && (ot += 60);
      ot < I && (I = ot, N = [D, T]);
    }), h.label = { dx: N[0], dy: N[1] }, X.push({ x0: j.x + N[0] - M / 2, y0: j.y + N[1] - $ / 2, x1: j.x + N[0] + M / 2, y1: j.y + N[1] + $ / 2 });
  }
  for (const h of Y) {
    if (n() > 0.35 || h.bare) continue;
    const j = { x: -h.hy * h.side, y: h.hx * h.side }, M = h.x + j.x * (0.62 + h.shift) + h.hx * (0.75 + h.slide), $ = h.y + j.y * (0.62 + h.shift) + h.hy * (0.75 + h.slide);
    !Vt(M, $) && !x("lantern", M, $, 0.8) && f.push({ kind: "lantern", x: M, y: $, size: 0.8, seed: 0 });
  }
  t("lantern", Math.round(30 * at), () => 0.8 + n() * 0.25, 0.8, R), f.sort((h, j) => E(h.x, h.y).y - E(j.x, j.y).y);
  const P = f.filter((h) => h.kind === "lantern").map((h) => {
    const j = E(h.x, h.y);
    return { x: j.x, y: j.y - 39 * h.size };
  }), G = f.flatMap((h) => {
    const j = E(h.x, h.y);
    return h.kind === "building" ? [{ x: j.x, y: j.y - h.size - 11 }] : h.kind === "tower" ? [{ x: j.x + 9, y: j.y - h.size * 0.7 }] : h.kind === "home" && h.who === "mason" ? [{ x: j.x, y: j.y - h.size - 13 }] : h.kind === "landmark" && h.which === "dome" ? [{ x: j.x, y: j.y - 66 }] : h.kind === "landmark" && h.which === "tsp" ? [{ x: j.x + 8, y: j.y - 44 }] : h.kind === "barn" ? [{ x: j.x, y: j.y - h.size - 22 }] : [];
  });
  return { tiles: e, tracks: s, stations: Y, things: f, lights: P, homes: g, perches: G };
}
const ye = "http://www.w3.org/2000/svg", Jt = {
  side: "#b59a6a",
  sideDark: "#9b8258",
  grass: ["#9fbf6a", "#a6c56f", "#98b864", "#adc977"],
  park: ["#7fa955", "#86b05b", "#78a24f"],
  paved: ["#d8cfbd", "#d1c7b4", "#ddd5c4"],
  shore: "#d9c99a",
  water: ["#6fa6c8", "#77adcd"],
  glint: "#e6f3fb",
  gravel: "#8f8576",
  sleeper: "#6b4a2c",
  rail: "#e1ddd4",
  bark: "#5c4430",
  barkLight: "#77593d",
  leaf: "#3f7a35",
  leafMid: "#4a8a3c",
  leafLight: "#6aa64e",
  leafDot: "#8cc062",
  leafUnder: "#2c5a26",
  cedar: "#2e6331",
  cedarLight: "#3f7d3e",
  cedarUnder: "#214a24",
  moss: "#7bb054",
  hang: ["#8ab868", "#76a056"],
  rock: "#9a9c92",
  rockDark: "#7b7e74",
  stone: "#b4b2a6",
  stoneDark: "#8d8b80",
  fern: "#4d8a3a",
  fernLight: "#68a34a",
  platform: "#9c9a90",
  platformTop: "#c4c1b6",
  roof: "#d6dade",
  wood: "#8a6a44",
  woodDark: "#614a2f",
  building: ["#c9b9a2", "#b7c2c8", "#a8a29a", "#c2a18a", "#9fb1ba"],
  window: "#5a6a78",
  windowLit: "#5a6a78",
  night: !1
}, qt = {
  side: "#1e2418",
  sideDark: "#151a11",
  grass: ["#284f27", "#2d5829", "#22451f", "#33612d"],
  park: ["#1d4122", "#214a25", "#1a3b1e"],
  paved: ["#3a3a36", "#34342f", "#403f3a"],
  shore: "#38472f",
  water: ["#1b3850", "#1f4058"],
  glint: "#8fb5d2",
  gravel: "#4b443a",
  sleeper: "#5a3d24",
  rail: "#c4c0b6",
  bark: "#2a2219",
  barkLight: "#3b3024",
  leaf: "#1a4224",
  leafMid: "#1d4a27",
  leafLight: "#24532c",
  leafDot: "#3a7240",
  leafUnder: "#102818",
  cedar: "#16371f",
  cedarLight: "#1e4627",
  cedarUnder: "#11291a",
  moss: "#42723a",
  hang: ["#5a8048", "#46693a"],
  rock: "#4a514a",
  rockDark: "#363c37",
  stone: "#6b7067",
  stoneDark: "#4b5049",
  fern: "#1e4524",
  fernLight: "#2a5a2e",
  platform: "#55554e",
  platformTop: "#8d8b80",
  roof: "#9aa0a6",
  wood: "#5a4128",
  woodDark: "#3e2c1b",
  building: ["#3a3631", "#33393d", "#2f2c29", "#3b302a", "#2c3438"],
  window: "#1d2228",
  windowLit: "#ffd88a",
  night: !0
}, tt = (n) => n.map((s) => `${s.x.toFixed(1)},${s.y.toFixed(1)}`).join(" "), _e = (n, s) => `M${n},${s - Ct / 2 - 0.6} L${n + wt / 2 + 1},${s} L${n},${s + Ct / 2 + 0.6} L${n - wt / 2 - 1},${s} Z`;
function Qe(n, s) {
  const e = (t) => t[Math.floor(n.shade * t.length)];
  switch (n.kind) {
    case "water":
      return e(s.water);
    case "shore":
      return s.shore;
    case "park":
      return e(s.park);
    case "paved":
      return e(s.paved);
    default:
      return e(s.grass);
  }
}
function Ue({ world: n, P: s }) {
  const e = (nt.x1 - nt.x0) * xt, t = (nt.y1 - nt.y0) * xt, r = kt(0, t), a = kt(e, t), i = kt(e, 0), c = (x) => ({ x: x.x, y: x.y + de }), d = ft(91);
  return /* @__PURE__ */ o.jsxs("g", { children: [
    /* @__PURE__ */ o.jsx("polygon", { points: tt([r, a, c(a), c(r)]), fill: s.side }),
    /* @__PURE__ */ o.jsx("polygon", { points: tt([a, i, c(i), c(a)]), fill: s.sideDark }),
    n.tiles.map((x, f) => {
      const y = E(x.x, x.y);
      return /* @__PURE__ */ o.jsx("path", { d: _e(y.x, y.y), fill: Qe(x, s) }, f);
    }),
    n.tiles.filter((x) => x.kind === "water" && d() < 0.35).map((x, f) => {
      const y = E(x.x, x.y);
      return /* @__PURE__ */ o.jsx("line", { x1: y.x - 8, y1: y.y + (d() - 0.5) * 6, x2: y.x + 6, y2: y.y + (d() - 0.5) * 6, stroke: s.glint, strokeWidth: 2, opacity: 0.25 + d() * 0.3 }, `g${f}`);
    })
  ] });
}
function Ye({ world: n, P: s }) {
  const e = [];
  return n.tracks.forEach((t) => {
    const r = t.cum[t.cum.length - 1], a = 0.12, i = (x) => {
      const f = [];
      for (let y = 0; y <= r + 1e-6; y += a) {
        const p = dt(t, y);
        f.push(E(p.x - p.hy * x, p.y + p.hx * x));
      }
      return f;
    };
    for (let x = 0; x < r; x += a) {
      const f = dt(t, x);
      if (it(f.x, f.y) !== "water") continue;
      const y = dt(t, Math.min(r, x + a)), p = E(f.x - f.hy * 0.42, f.y + f.hx * 0.42), m = E(y.x - y.hy * 0.42, y.y + y.hx * 0.42), g = E(f.x + f.hy * 0.42, f.y - f.hx * 0.42), A = E(y.x + y.hy * 0.42, y.y - y.hx * 0.42), v = p.y > g.y ? [p, m] : [g, A];
      e.push(
        /* @__PURE__ */ o.jsxs("g", { children: [
          /* @__PURE__ */ o.jsx("polygon", { points: tt([v[0], v[1], { x: v[1].x, y: v[1].y + 8 }, { x: v[0].x, y: v[0].y + 8 }]), fill: s.woodDark }),
          /* @__PURE__ */ o.jsx("polygon", { points: tt([p, m, A, g]), fill: s.wood }),
          Math.round(x / a) % 4 === 0 && /* @__PURE__ */ o.jsx("rect", { x: v[0].x - 1.5, y: v[0].y + 7, width: 3, height: 14, fill: s.woodDark })
        ] }, `br${t.line.id}${x.toFixed(2)}`)
      );
    }
    const c = i(0.34), d = i(-0.34);
    e.push(/* @__PURE__ */ o.jsx("polygon", { points: tt([...c, ...d.reverse()]), fill: s.gravel }, `bed${t.line.id}`)), e.push(/* @__PURE__ */ o.jsx("polyline", { points: tt(i(0.34)), fill: "none", stroke: t.line.colour, strokeWidth: 2.5 }, `el${t.line.id}`)), e.push(/* @__PURE__ */ o.jsx("polyline", { points: tt(i(-0.34)), fill: "none", stroke: t.line.colour, strokeWidth: 2.5 }, `er${t.line.id}`));
    for (let x = 0; x <= r; x += 0.16) {
      const f = dt(t, x), y = E(f.x - f.hy * 0.24, f.y + f.hx * 0.24), p = E(f.x + f.hy * 0.24, f.y - f.hx * 0.24);
      e.push(/* @__PURE__ */ o.jsx("line", { x1: y.x, y1: y.y, x2: p.x, y2: p.y, stroke: s.sleeper, strokeWidth: 3.5 }, `sl${t.line.id}${x.toFixed(2)}`));
    }
    e.push(/* @__PURE__ */ o.jsx("polyline", { points: tt(i(0.12)), fill: "none", stroke: s.rail, strokeWidth: 1.6 }, `r1${t.line.id}`)), e.push(/* @__PURE__ */ o.jsx("polyline", { points: tt(i(-0.12)), fill: "none", stroke: s.rail, strokeWidth: 1.6 }, `r2${t.line.id}`));
  }), n.tracks.forEach((t) => {
    Nt(t).forEach((r, a) => {
      const i = (x) => r.map((f, y) => {
        const p = r[Math.max(0, y - 1)], m = r[Math.min(r.length - 1, y + 1)], g = Math.hypot(m.x - p.x, m.y - p.y) || 1;
        return E(f.x - (m.y - p.y) / g * x, f.y + (m.x - p.x) / g * x);
      }), c = `lp${t.line.id}${a}`, d = i(-0.24).slice(6, -6);
      e.push(/* @__PURE__ */ o.jsx("polygon", { points: tt(i(0.24)), fill: s.gravel }, `${c}b`)), e.push(/* @__PURE__ */ o.jsx("polyline", { points: tt(i(0.24)), fill: "none", stroke: t.line.colour, strokeWidth: 2.5 }, `${c}e`)), d.length > 2 && e.push(/* @__PURE__ */ o.jsx("polygon", { points: tt(d), fill: s.grass[0] }, `${c}g`)), d.length > 2 && e.push(/* @__PURE__ */ o.jsx("polyline", { points: tt(d), fill: "none", stroke: t.line.colour, strokeWidth: 2 }, `${c}ie`)), r.forEach((x, f) => {
        if (f % 3) return;
        const y = r[Math.max(0, f - 1)], p = r[Math.min(r.length - 1, f + 1)], m = Math.hypot(p.x - y.x, p.y - y.y) || 1, g = -(p.y - y.y) / m, A = (p.x - y.x) / m, v = E(x.x + g * 0.13, x.y + A * 0.13), L = E(x.x - g * 0.13, x.y - A * 0.13);
        e.push(/* @__PURE__ */ o.jsx("line", { x1: v.x, y1: v.y, x2: L.x, y2: L.y, stroke: s.sleeper, strokeWidth: 3.5 }, `${c}s${f}`));
      }), e.push(/* @__PURE__ */ o.jsx("polyline", { points: tt(i(0.06)), fill: "none", stroke: s.rail, strokeWidth: 1.6 }, `${c}r1`)), e.push(/* @__PURE__ */ o.jsx("polyline", { points: tt(i(-0.06)), fill: "none", stroke: s.rail, strokeWidth: 1.6 }, `${c}r2`));
    });
  }), /* @__PURE__ */ o.jsx("g", { children: e });
}
const Pt = { 1: "#f8c300", 2: "#00923f", 4: "#a21a68", 5: "#f37021", 6: "#969594" };
function Ge({ world: n, P: s }) {
  return /* @__PURE__ */ o.jsx("g", { children: n.stations.filter((e) => !e.bare).map((e) => {
    const t = { x: -e.hy * e.side, y: e.hx * e.side }, r = (m, g) => E(e.x + e.hx * (m + e.slide) + t.x * (g + e.shift), e.y + e.hy * (m + e.slide) + t.y * (g + e.shift)), a = (m, g) => ({ x: m.x, y: m.y - g }), i = e.major ? 0.46 : 0.3, c = e.major ? 6 : 4, d = [r(-i, 0.38), r(i, 0.38), r(i, 0.66), r(-i, 0.66)], x = /* @__PURE__ */ o.jsxs(o.Fragment, { children: [
      /* @__PURE__ */ o.jsx("polygon", { points: tt([d[0], d[1], a(d[1], c), a(d[0], c)]), fill: s.platform }),
      /* @__PURE__ */ o.jsx("polygon", { points: tt(d.map((m) => a(m, c))), fill: s.platformTop }),
      /* @__PURE__ */ o.jsx("polyline", { points: tt([a(d[0], c), a(d[1], c)]), fill: "none", stroke: "#f2c200", strokeWidth: 2 })
    ] });
    if (!e.major) {
      const m = r(i * 0.7, 0.55);
      return /* @__PURE__ */ o.jsxs("g", { children: [
        x,
        /* @__PURE__ */ o.jsx("line", { x1: m.x, y1: m.y - c, x2: m.x, y2: m.y - c - 9, stroke: "#2a2a2a", strokeWidth: 1.5 }),
        /* @__PURE__ */ o.jsx("rect", { x: m.x - 2.5, y: m.y - c - 13, width: 5, height: 5, fill: Pt[e.lines[0]], stroke: "#202327", strokeWidth: 1 })
      ] }, e.name);
    }
    const f = [r(-i * 0.55, 0.47), r(i * 0.55, 0.47), r(i * 0.55, 0.64), r(-i * 0.55, 0.64)], y = 13, p = r(-i * 0.85, 0.55);
    return /* @__PURE__ */ o.jsxs("g", { children: [
      x,
      f.map((m, g) => /* @__PURE__ */ o.jsx("line", { x1: m.x, y1: m.y - c, x2: m.x, y2: m.y - c - y, stroke: "#3a3f45", strokeWidth: 1.5 }, g)),
      /* @__PURE__ */ o.jsx("polygon", { points: tt(f.map((m) => a(m, c + y))), fill: s.roof }),
      /* @__PURE__ */ o.jsx("polyline", { points: tt([a(f[0], c + y), a(f[1], c + y)]), fill: "none", stroke: "#da251d", strokeWidth: 1.5 }),
      /* @__PURE__ */ o.jsx("line", { x1: p.x, y1: p.y - c, x2: p.x, y2: p.y - c - 18, stroke: "#2a2a2a", strokeWidth: 1.5 }),
      /* @__PURE__ */ o.jsx("rect", { x: p.x - 2 - e.lines.length * 2.5, y: p.y - c - 24, width: e.lines.length * 5 + 4, height: 7, fill: "#202327" }),
      e.lines.map((m, g) => /* @__PURE__ */ o.jsx("rect", { x: p.x - e.lines.length * 2.5 + g * 5, y: p.y - c - 22.5, width: 4, height: 4, fill: Pt[m] }, m))
    ] }, e.name);
  }) });
}
function Ve(n, s, e, t, r, a) {
  return Array.from({ length: r }, (i, c) => {
    const d = s + (n() - 0.5) * t, x = 8 + n() * 20;
    return /* @__PURE__ */ o.jsx("path", { d: `M${d},${e} q${(n() - 0.5) * 6},${x * 0.5} ${(n() - 0.5) * 4},${x}`, stroke: a.hang[c % 2], strokeWidth: 1.6 + n(), fill: "none", strokeLinecap: "round" }, `h${c}`);
  });
}
function Ke({ o: n, P: s }) {
  const e = ft(n.seed), { x: t, y: r } = E(n.x, n.y), a = n.size, i = a * 0.06, c = (e() - 0.5) * a * 0.14, d = t + c, x = r - a * 0.5, f = `M${t - i * 1.1},${r} C${t - i * 0.9},${r - a * 0.18} ${d - i * 1.1 + c * 0.2},${r - a * 0.3} ${d - i * 0.6},${x} L${d + i * 0.6},${x} C${d + i * 0.9 + c * 0.2},${r - a * 0.3} ${t + i * 1},${r - a * 0.18} ${t + i * 1.1},${r} Z`, y = Array.from({ length: 4 }, (L, R) => {
    const B = R % 2 ? 1 : -1, Y = t + B * i * (1.8 + e() * 1.4);
    return /* @__PURE__ */ o.jsx("path", { d: `M${t + B * i * 0.3},${r - i * 1.2} Q${t + B * i * 1.2},${r - i * 0.4} ${Y},${r + (e() - 0.3) * 5} L${t + B * i * 0.5},${r + 2} Z`, fill: s.bark }, R);
  }), p = d, m = r - a * 0.72, g = a * (0.34 + e() * 0.1), A = a * 0.24, v = Array.from({ length: 9 }, () => {
    const L = e() * Math.PI * 2, R = Math.sqrt(e());
    return { x: p + Math.cos(L) * g * R * 0.8, y: m + Math.sin(L) * A * R * 0.8, r: a * (0.11 + e() * 0.08) };
  }).sort((L, R) => L.y - R.y);
  return /* @__PURE__ */ o.jsxs("g", { children: [
    /* @__PURE__ */ o.jsx("ellipse", { cx: p + 6, cy: r + 4, rx: g * 0.85, ry: g * 0.28, fill: "#000", opacity: 0.2 }),
    y,
    /* @__PURE__ */ o.jsx("path", { d: f, fill: s.bark }),
    /* @__PURE__ */ o.jsx("path", { d: `M${t - i * 0.3},${r - 6} C${t - i * 0.2},${r - a * 0.2} ${d - i * 0.3},${r - a * 0.32} ${d - i * 0.15},${x + 6}`, stroke: s.barkLight, strokeWidth: i * 0.4, fill: "none" }),
    /* @__PURE__ */ o.jsx("ellipse", { cx: t - i * 0.4, cy: r - i * 0.9, rx: i * 1.6, ry: i * 0.6, fill: s.moss }),
    v.map((L, R) => /* @__PURE__ */ o.jsx("ellipse", { cx: L.x + 2, cy: L.y + L.r * 0.3, rx: L.r, ry: L.r * 0.8, fill: s.leafUnder }, `u${R}`)),
    v.map((L, R) => /* @__PURE__ */ o.jsx("ellipse", { cx: L.x, cy: L.y, rx: L.r, ry: L.r * 0.78, fill: R % 3 ? s.leaf : s.leafMid }, `m${R}`)),
    v.map((L, R) => /* @__PURE__ */ o.jsx("ellipse", { cx: L.x - L.r * 0.25, cy: L.y - L.r * 0.3, rx: L.r * 0.55, ry: L.r * 0.38, fill: s.leafLight }, `t${R}`)),
    v.map((L, R) => /* @__PURE__ */ o.jsx("circle", { cx: L.x - L.r * 0.35, cy: L.y - L.r * 0.45, r: L.r * 0.12, fill: s.leafDot }, `d${R}`)),
    Ve(e, p, m + A * 0.75, g * 1.3, 6, s)
  ] });
}
function Xe({ o: n, P: s }) {
  const e = ft(n.seed), { x: t, y: r } = E(n.x, n.y), a = n.size, i = a * 0.06, c = `M${t - i},${r} Q${t - i * 2},${r + 2} ${t - i * 2.6},${r + 5} L${t + i * 2.6},${r + 5} Q${t + i * 2},${r + 2} ${t + i},${r} L${t + i * 0.55},${r - a * 0.86} L${t - i * 0.55},${r - a * 0.86} Z`, d = [];
  for (let x = 0; x < 7; x++) {
    const f = x / 6, y = x % 2 ? 1 : -1, p = r - a * (0.38 + f * 0.58), m = a * (0.15 - f * 0.08) * (0.85 + e() * 0.35), g = t + y * m * (0.35 + e() * 0.3);
    d.push(
      /* @__PURE__ */ o.jsxs("g", { children: [
        /* @__PURE__ */ o.jsx("path", { d: `M${g - m},${p} Q${g},${p - m * 0.55} ${g + m},${p} Q${g + m * 0.6},${p + m * 0.45} ${g},${p + m * 0.35} Q${g - m * 0.6},${p + m * 0.45} ${g - m},${p} Z`, fill: s.cedarUnder }),
        /* @__PURE__ */ o.jsx("ellipse", { cx: g, cy: p - m * 0.08, rx: m * 0.92, ry: m * 0.36, fill: s.cedar }),
        /* @__PURE__ */ o.jsx("ellipse", { cx: g - m * 0.25, cy: p - m * 0.18, rx: m * 0.5, ry: m * 0.18, fill: s.cedarLight })
      ] }, x)
    );
  }
  return /* @__PURE__ */ o.jsxs("g", { children: [
    /* @__PURE__ */ o.jsx("ellipse", { cx: t, cy: r + 4, rx: i * 5, ry: i * 1.6, fill: "#000", opacity: 0.2 }),
    /* @__PURE__ */ o.jsx("path", { d: c, fill: s.bark }),
    /* @__PURE__ */ o.jsx("ellipse", { cx: t - i * 0.8, cy: r - 2, rx: i * 2, ry: i * 0.8, fill: s.moss }),
    d
  ] });
}
function $t(n, s, e, t, r, a, i, c) {
  const d = e / 2;
  return /* @__PURE__ */ o.jsxs("g", { children: [
    /* @__PURE__ */ o.jsx("path", { d: `M${n - e},${s - d} L${n},${s} L${n},${s - t} L${n - e},${s - d - t} Z`, fill: a }),
    /* @__PURE__ */ o.jsx("path", { d: `M${n + e},${s - d} L${n},${s} L${n},${s - t} L${n + e},${s - d - t} Z`, fill: i }),
    /* @__PURE__ */ o.jsx("path", { d: `M${n},${s - t} L${n + e},${s - d - t} L${n},${s - e - t} L${n - e},${s - d - t} Z`, fill: r })
  ] }, c);
}
function Je({ o: n, P: s }) {
  const e = n.size, { x: t, y: r } = E(n.x, n.y), a = s.stone, i = s.stoneDark;
  return /* @__PURE__ */ o.jsxs("g", { children: [
    /* @__PURE__ */ o.jsx("ellipse", { cx: t, cy: r + 2, rx: 16 * e, ry: 6 * e, fill: "#000", opacity: 0.2 }),
    $t(t, r, 13 * e, 6 * e, a, i, s.rockDark),
    /* @__PURE__ */ o.jsx("rect", { x: t - 4 * e, y: r - 30 * e, width: 8 * e, height: 24 * e, fill: i }),
    /* @__PURE__ */ o.jsx("rect", { x: t - 4 * e, y: r - 30 * e, width: 4 * e, height: 24 * e, fill: a }),
    $t(t, r - 30 * e, 10 * e, 3 * e, a, i, s.rockDark),
    /* @__PURE__ */ o.jsx("rect", { x: t - 8 * e, y: r - 46 * e, width: 16 * e, height: 13 * e, fill: i }),
    /* @__PURE__ */ o.jsx("rect", { x: t - 5 * e, y: r - 43 * e, width: 10 * e, height: 8 * e, fill: s.night ? "#ffcf7a" : "#e8e1cc" }),
    s.night && /* @__PURE__ */ o.jsx("circle", { cx: t, cy: r - 39 * e, r: 26 * e, fill: "url(#lantern-glow)" }),
    /* @__PURE__ */ o.jsx("path", { d: `M${t - 17 * e},${r - 46 * e} Q${t},${r - 52 * e} ${t + 17 * e},${r - 46 * e} L${t + 8 * e},${r - 56 * e} L${t - 8 * e},${r - 56 * e} Z`, fill: a }),
    /* @__PURE__ */ o.jsx("ellipse", { cx: t - 2 * e, cy: r - 55 * e, rx: 9 * e, ry: 3 * e, fill: s.moss }),
    /* @__PURE__ */ o.jsx("circle", { cx: t, cy: r - 59 * e, r: 3.5 * e, fill: a })
  ] });
}
function qe({ o: n, P: s }) {
  const e = n.size, { x: t, y: r } = E(n.x, n.y);
  return /* @__PURE__ */ o.jsxs("g", { children: [
    $t(t, r, 12 * e, 14 * e, s.rock, s.rockDark, s.stoneDark),
    /* @__PURE__ */ o.jsx("ellipse", { cx: t - 3 * e, cy: r - 19 * e, rx: 8 * e, ry: 3 * e, fill: s.moss }),
    /* @__PURE__ */ o.jsx("circle", { cx: t, cy: r - 27 * e, r: 10 * e, fill: s.rock }),
    /* @__PURE__ */ o.jsx("ellipse", { cx: t + 1 * e, cy: r - 34 * e, rx: 7 * e, ry: 3 * e, fill: s.moss }),
    /* @__PURE__ */ o.jsx("path", { d: `M${t - 13 * e},${r - 38 * e} L${t + 13 * e},${r - 38 * e} L${t + 5 * e},${r - 45 * e} L${t - 5 * e},${r - 45 * e} Z`, fill: s.rockDark }),
    /* @__PURE__ */ o.jsx("circle", { cx: t, cy: r - 50 * e, r: 5 * e, fill: s.rock })
  ] });
}
function Pe({ o: n, P: s }) {
  const e = n.size, { x: t, y: r } = E(n.x, n.y);
  return /* @__PURE__ */ o.jsxs("g", { children: [
    /* @__PURE__ */ o.jsx("path", { d: `M${t - 24 * e},${r} Q${t - 26 * e},${r - 18 * e} ${t - 6 * e},${r - 24 * e} Q${t + 16 * e},${r - 26 * e} ${t + 24 * e},${r - 8 * e} Q${t + 22 * e},${r + 3 * e} ${t},${r + 3 * e} Z`, fill: s.rockDark }),
    /* @__PURE__ */ o.jsx("path", { d: `M${t - 22 * e},${r - 8 * e} Q${t - 20 * e},${r - 22 * e} ${t - 4 * e},${r - 24 * e} Q${t + 14 * e},${r - 25 * e} ${t + 20 * e},${r - 12 * e} Q${t},${r - 6 * e} ${t - 22 * e},${r - 8 * e} Z`, fill: s.moss })
  ] });
}
function tn({ o: n, P: s }) {
  const e = ft(n.seed), t = n.size, { x: r, y: a } = E(n.x, n.y);
  return /* @__PURE__ */ o.jsx("g", { children: Array.from({ length: 6 }, (i, c) => {
    const d = -Math.PI / 2 + (c / 5 - 0.5) * 2.4, x = (13 + e() * 8) * t, f = r + Math.cos(d) * x, y = a + Math.sin(d) * x * 0.8;
    return /* @__PURE__ */ o.jsx("path", { d: `M${r},${a} Q${(r + f) / 2},${y - 6 * t} ${f},${y}`, stroke: c % 2 ? s.fern : s.fernLight, strokeWidth: 4 * t, fill: "none", strokeLinecap: "round" }, c);
  }) });
}
function en({ o: n, P: s }) {
  const e = ft(n.seed), t = n.size, { x: r, y: a } = E(n.x, n.y), i = ["#ffffff", "#f6d33c", "#e889b5", "#9b8de0", "#ffffff", "#f2a03d"], c = ["#c9ccd6", "#b9a24a", "#a46a88", "#7468a8", "#c9ccd6", "#b07a3a"], d = s.night ? c : i, x = d[Math.floor(e() * d.length)];
  return /* @__PURE__ */ o.jsx("g", { children: Array.from({ length: 7 + Math.floor(e() * 5) }, (f, y) => {
    const p = r + (e() - 0.5) * 30 * t, m = a + (e() - 0.5) * 12 * t, g = (4 + e() * 5) * t, A = e() < 0.7 ? x : d[Math.floor(e() * d.length)];
    return /* @__PURE__ */ o.jsxs("g", { children: [
      /* @__PURE__ */ o.jsx("line", { x1: p, y1: m, x2: p, y2: m - g, stroke: s.fern, strokeWidth: 1.2 }),
      /* @__PURE__ */ o.jsx("circle", { cx: p, cy: m - g, r: 1.9 * t, fill: A }),
      /* @__PURE__ */ o.jsx("circle", { cx: p, cy: m - g, r: 0.7 * t, fill: s.night ? "#8a7a3a" : "#e3b02a" })
    ] }, y);
  }) });
}
function nn({ o: n, P: s }) {
  const e = n.size, { x: t, y: r } = E(n.x, n.y), a = s.night ? "#8a7440" : "#d8b65e", i = s.night ? "#a08850" : "#e9cd7c", c = s.night ? "#6a5830" : "#b8944a", d = 10 * e, x = 12 * e;
  return /* @__PURE__ */ o.jsxs("g", { children: [
    /* @__PURE__ */ o.jsx("ellipse", { cx: t + x * 0.4, cy: r + 2, rx: d + x * 0.6, ry: d * 0.45, fill: "#000", opacity: 0.18 }),
    /* @__PURE__ */ o.jsx("path", { d: `M${t},${r - 2 * d} L${t + x},${r - 2 * d - x * 0.5} A${d * 0.55},${d} 0 0 1 ${t + x},${r - x * 0.5} L${t},${r} Z`, fill: a }),
    /* @__PURE__ */ o.jsx("path", { d: `M${t + 2},${r - d * 1.4} L${t + x},${r - d * 1.4 - x * 0.5} M${t + 2},${r - d * 0.7} L${t + x},${r - d * 0.7 - x * 0.5}`, stroke: c, strokeWidth: 1 }),
    /* @__PURE__ */ o.jsx("ellipse", { cx: t, cy: r - d, rx: d * 0.55, ry: d, fill: i }),
    /* @__PURE__ */ o.jsx("path", { d: `M${t},${r - d} m-1,0 a1.5,2.5 0 1 1 2,0 a3,5 0 1 1 -4,-1 a4.5,7.5 0 1 1 6,1`, fill: "none", stroke: c, strokeWidth: 0.9 })
  ] });
}
function sn({ o: n, P: s }) {
  const e = ft(n.seed), t = n.size, { x: r, y: a } = E(n.x, n.y), i = s.night ? "#4a3a2c" : "#8a6a48", c = s.night ? "#3a2d22" : "#6e5238", d = e() < 0.5 ? 1 : -1, x = 3 + Math.floor(e() * 3), f = 13 * t, y = (g) => ({ x: r + (g - x / 2) * f, y: a + (g - x / 2) * f * 0.5 * d }), p = y(0), m = y(x);
  return /* @__PURE__ */ o.jsxs("g", { children: [
    [7, 12].map((g) => /* @__PURE__ */ o.jsx("line", { x1: p.x, y1: p.y - g * t, x2: m.x, y2: m.y - g * t, stroke: i, strokeWidth: 1.8 * t }, g)),
    Array.from({ length: x + 1 }, (g, A) => {
      const v = y(A);
      return /* @__PURE__ */ o.jsx("rect", { x: v.x - 1.2 * t, y: v.y - 15 * t, width: 2.4 * t, height: 15 * t, fill: c }, A);
    })
  ] });
}
function on({ o: n, P: s }) {
  const e = ft(n.seed), t = n.size, { x: r, y: a } = E(n.x, n.y), i = s.night ? "#b8b8b0" : "#f4f1e6", c = s.night ? "#909088" : "#d9d4c4", d = "#2b2725", x = 2 + Math.floor(e() * 3), f = Array.from({ length: x }, () => ({ dx: (e() - 0.5) * 46 * t, dy: (e() - 0.5) * 18 * t, f: e() < 0.5 ? 1 : -1, down: e() < 0.6 }));
  return f.sort((y, p) => y.dy - p.dy), /* @__PURE__ */ o.jsx("g", { children: f.map((y, p) => {
    const m = r + y.dx, g = a + y.dy, A = y.f;
    return /* @__PURE__ */ o.jsxs("g", { children: [
      /* @__PURE__ */ o.jsx("ellipse", { cx: m, cy: g + 1, rx: 9 * t, ry: 2.5 * t, fill: "#000", opacity: 0.18 }),
      [-4, 3].map((v) => /* @__PURE__ */ o.jsx("rect", { x: m + v * t * A - 0.8, y: g - 4 * t, width: 1.6 * t, height: 4.5 * t, fill: d }, v)),
      /* @__PURE__ */ o.jsx("ellipse", { cx: m, cy: g - 7 * t, rx: 8 * t, ry: 5 * t, fill: c }),
      /* @__PURE__ */ o.jsx("circle", { cx: m - 4 * t, cy: g - 9 * t, r: 3.6 * t, fill: i }),
      /* @__PURE__ */ o.jsx("circle", { cx: m + 1 * t, cy: g - 10.5 * t, r: 3.8 * t, fill: i }),
      /* @__PURE__ */ o.jsx("circle", { cx: m + 4.5 * t, cy: g - 8.5 * t, r: 3.2 * t, fill: i }),
      /* @__PURE__ */ o.jsx(
        "ellipse",
        {
          cx: m + 8.5 * t * A,
          cy: y.down ? g - 3.5 * t : g - 9.5 * t,
          rx: 2.6 * t,
          ry: 3.3 * t,
          transform: `rotate(${(y.down ? 35 : -15) * A} ${m + 8.5 * t * A} ${y.down ? g - 3.5 * t : g - 9.5 * t})`,
          fill: d
        }
      )
    ] }, p);
  }) });
}
function rn({ o: n, P: s }) {
  const { x: e, y: t } = E(n.x, n.y), r = n.size, a = 22, i = s.night ? "#5e2620" : "#a83a2c", c = s.night ? "#4a1d18" : "#862c22", d = s.night ? "#3a3a3e" : "#5d5f66", x = s.night ? "#2c2c30" : "#47494f", f = s.night ? "#b8b8b0" : "#f2efe6", y = 18;
  return /* @__PURE__ */ o.jsxs("g", { children: [
    /* @__PURE__ */ o.jsx("ellipse", { cx: e + 4, cy: t + 3, rx: a * 1.4, ry: a * 0.55, fill: "#000", opacity: 0.2 }),
    /* @__PURE__ */ o.jsx("path", { d: `M${e - a},${t - a / 2} L${e},${t} L${e},${t - r} L${e - a / 2},${t - r - a / 4 - y} L${e - a},${t - a / 2 - r} Z`, fill: i }),
    /* @__PURE__ */ o.jsx("path", { d: `M${e},${t} L${e + a},${t - a / 2} L${e + a},${t - a / 2 - r} L${e},${t - r} Z`, fill: c }),
    /* @__PURE__ */ o.jsx("path", { d: `M${e},${t - r} L${e + a},${t - a / 2 - r} L${e + a / 2},${t - r - a * 0.75 - y} L${e - a / 2},${t - r - a / 4 - y} Z`, fill: d }),
    /* @__PURE__ */ o.jsx("path", { d: `M${e - a / 2},${t - r - a / 4 - y} L${e + a / 2},${t - r - a * 0.75 - y}`, stroke: x, strokeWidth: 2 }),
    /* @__PURE__ */ o.jsx("path", { d: `M${e - a},${t - a / 2 - r} L${e - a / 2},${t - r - a / 4 - y} L${e},${t - r}`, fill: "none", stroke: f, strokeWidth: 1.5 }),
    /* @__PURE__ */ o.jsx("path", { d: `M${e - a * 0.72},${t - a * 0.36} L${e - a * 0.28},${t - a * 0.14} L${e - a * 0.28},${t - a * 0.14 - r * 0.6} L${e - a * 0.72},${t - a * 0.36 - r * 0.6} Z`, fill: c, stroke: f, strokeWidth: 1.2 }),
    /* @__PURE__ */ o.jsx("path", { d: `M${e - a * 0.72},${t - a * 0.36} L${e - a * 0.28},${t - a * 0.14 - r * 0.6} M${e - a * 0.28},${t - a * 0.14} L${e - a * 0.72},${t - a * 0.36 - r * 0.6}`, stroke: f, strokeWidth: 1 }),
    /* @__PURE__ */ o.jsx("rect", { x: e - a / 2 - 2.5, y: t - r - a / 4 - 4, width: 5, height: 5, fill: s.night ? "#ffd88a" : "#3e3430", stroke: f, strokeWidth: 0.8 })
  ] });
}
function an({ o: n, P: s }) {
  const e = ft(n.seed), { x: t, y: r } = E(n.x, n.y), a = n.size, i = 18 + e() * 8, c = s.building[Math.floor(e() * s.building.length)], d = [];
  for (let x = 10; x < a - 8; x += 11)
    for (let f = 0; f < 3; f++) {
      const y = s.night && e() < 0.45, p = t - i + 4 + f * (i / 3), m = r - i / 2 + f * (i / 3) / 2 - x + 2;
      d.push(/* @__PURE__ */ o.jsx("rect", { x: p, y: m - 5, width: 3.5, height: 5, fill: y ? s.windowLit : s.window }, `l${x}${f}`));
      const g = t + 4 + f * (i / 3), A = r - f * (i / 3) / 2 - x - 2;
      d.push(/* @__PURE__ */ o.jsx("rect", { x: g, y: A - 5, width: 3.5, height: 5, fill: s.night && e() < 0.45 ? s.windowLit : s.window, opacity: 0.85 }, `r${x}${f}`));
    }
  return /* @__PURE__ */ o.jsxs("g", { children: [
    $t(t, r, i, a, c, c, c),
    /* @__PURE__ */ o.jsx("path", { d: `M${t + i},${r - i / 2} L${t},${r} L${t},${r - a} L${t + i},${r - i / 2 - a} Z`, fill: "#000", opacity: 0.18 }),
    /* @__PURE__ */ o.jsx("path", { d: `M${t},${r - a} L${t + i},${r - i / 2 - a} L${t},${r - i - a} L${t - i},${r - i / 2 - a} Z`, fill: "#fff", opacity: 0.15 }),
    d
  ] });
}
function ln({ o: n, P: s }) {
  const { x: e, y: t } = E(n.x, n.y), r = n.size, a = s.night ? "#8d9196" : "#d9dbdc", i = s.night ? "#6d7176" : "#b9bcbf";
  return /* @__PURE__ */ o.jsxs("g", { children: [
    /* @__PURE__ */ o.jsx("ellipse", { cx: e, cy: t + 2, rx: 22, ry: 8, fill: "#000", opacity: 0.2 }),
    /* @__PURE__ */ o.jsx("path", { d: `M${e - 14},${t} L${e - 3},${t - r * 0.68} L${e + 3},${t - r * 0.68} L${e + 14},${t} Z`, fill: a }),
    /* @__PURE__ */ o.jsx("path", { d: `M${e},${t} L${e + 14},${t} L${e + 3},${t - r * 0.68} L${e},${t - r * 0.68} Z`, fill: i }),
    /* @__PURE__ */ o.jsx("ellipse", { cx: e, cy: t - r * 0.66, rx: 15, ry: 6, fill: i }),
    /* @__PURE__ */ o.jsx("rect", { x: e - 14, y: t - r * 0.7, width: 28, height: 9, rx: 4, fill: a }),
    /* @__PURE__ */ o.jsx("rect", { x: e - 14, y: t - r * 0.68, width: 28, height: 2, fill: s.night ? "#ffd88a" : "#5a6a78" }),
    /* @__PURE__ */ o.jsx("rect", { x: e - 2.5, y: t - r * 0.86, width: 5, height: r * 0.16, fill: a }),
    /* @__PURE__ */ o.jsx("rect", { x: e - 5, y: t - r * 0.86, width: 10, height: 5, rx: 2, fill: i }),
    /* @__PURE__ */ o.jsx("line", { x1: e, y1: t - r * 0.86, x2: e, y2: t - r, stroke: i, strokeWidth: 2 }),
    s.night && /* @__PURE__ */ o.jsx("circle", { cx: e, cy: t - r, r: 2.5, fill: "#ff4a3a" })
  ] });
}
function cn({ o: n, P: s }) {
  const e = ft(n.seed), { x: t, y: r } = E(n.x, n.y), a = n.size, i = n.who === "jane", c = i ? 30 : 22, d = i ? s.night ? "#8d8574" : "#e8dcc2" : s.night ? "#5a3428" : "#a5543c", x = i ? "#3f7a5a" : s.night ? "#3a2018" : "#7a3826", f = s.night ? "#ffd88a" : "#5a6a78", y = Math.floor((a - 12) / 12), p = [];
  for (let m = 0; m < y; m++) {
    const g = 10 + m * 12;
    for (let A = 0; A < 3; A++) {
      const v = !s.night || e() < 0.7, L = t - c + 5 + A * (c / 3), R = r - c / 2 + A * (c / 3) / 2 - g;
      p.push(/* @__PURE__ */ o.jsx("rect", { x: L, y: R - 6, width: 4, height: 6, fill: v ? f : s.window }, `l${m}${A}`));
      const B = t + 5 + A * (c / 3), Y = r - A * (c / 3) / 2 - g - 3;
      p.push(/* @__PURE__ */ o.jsx("rect", { x: B, y: Y - 6, width: 4, height: 6, fill: !s.night || e() < 0.7 ? f : s.window, opacity: 0.9 }, `r${m}${A}`)), i || p.push(/* @__PURE__ */ o.jsx("line", { x1: B - 1, y1: Y + 1, x2: B + 5, y2: Y - 2, stroke: x, strokeWidth: 1.5 }, `b${m}${A}`));
    }
  }
  return /* @__PURE__ */ o.jsxs("g", { children: [
    /* @__PURE__ */ o.jsx("ellipse", { cx: t + 4, cy: r + 3, rx: c * 1.3, ry: c * 0.5, fill: "#000", opacity: 0.2 }),
    $t(t, r, c, a, d, d, d),
    /* @__PURE__ */ o.jsx("path", { d: `M${t + c},${r - c / 2} L${t},${r} L${t},${r - a} L${t + c},${r - c / 2 - a} Z`, fill: "#000", opacity: 0.16 }),
    /* @__PURE__ */ o.jsx("path", { d: `M${t},${r - a} L${t + c},${r - c / 2 - a} L${t},${r - c - a} L${t - c},${r - c / 2 - a} Z`, fill: "#fff", opacity: 0.14 }),
    /* @__PURE__ */ o.jsx("path", { d: `M${t - c},${r - c / 2 - a + 5} L${t},${r - a + 5} L${t + c},${r - c / 2 - a + 5}`, fill: "none", stroke: x, strokeWidth: 3 }),
    p,
    /* @__PURE__ */ o.jsx("rect", { x: t - c / 2 - 3, y: r - c / 4 - 10, width: 6, height: 9, fill: x }),
    i ? (
      // a water tower on the roof
      /* @__PURE__ */ o.jsxs("g", { children: [
        /* @__PURE__ */ o.jsx("line", { x1: t - 4, y1: r - c / 2 - a, x2: t - 4, y2: r - c / 2 - a - 12, stroke: "#4a3a2a", strokeWidth: 1.5 }),
        /* @__PURE__ */ o.jsx("line", { x1: t + 4, y1: r - c / 2 - a, x2: t + 4, y2: r - c / 2 - a - 12, stroke: "#4a3a2a", strokeWidth: 1.5 }),
        /* @__PURE__ */ o.jsx("rect", { x: t - 6, y: r - c / 2 - a - 24, width: 12, height: 13, rx: 2, fill: "#8a6a44" }),
        /* @__PURE__ */ o.jsx("path", { d: `M${t - 7},${r - c / 2 - a - 24} L${t},${r - c / 2 - a - 30} L${t + 7},${r - c / 2 - a - 24} Z`, fill: "#5a4a36" })
      ] })
    ) : (
      // a rooftop garden: a few small green clumps
      /* @__PURE__ */ o.jsxs("g", { children: [
        /* @__PURE__ */ o.jsx("ellipse", { cx: t - 6, cy: r - c / 2 - a - 2, rx: 6, ry: 3, fill: s.leafLight }),
        /* @__PURE__ */ o.jsx("ellipse", { cx: t + 5, cy: r - c / 2 - a + 1, rx: 5, ry: 2.5, fill: s.leaf }),
        /* @__PURE__ */ o.jsx("ellipse", { cx: t, cy: r - c - a + 3, rx: 4, ry: 2, fill: s.leafMid })
      ] })
    )
  ] });
}
function dn({ x: n, y: s, P: e }) {
  const t = e.night ? "#6a4a3a" : "#a8705a", r = e.night ? "#553a2e" : "#8a5a48", a = e.night ? "#3a3a3e" : "#5d5f66", i = e.night ? "#ffcf7a" : "#3e4652";
  return /* @__PURE__ */ o.jsxs("g", { children: [
    /* @__PURE__ */ o.jsx("ellipse", { cx: n + 4, cy: s + 3, rx: 44, ry: 14, fill: "#000", opacity: 0.2 }),
    $t(n + 8, s, 26, 26, t, t, r),
    /* @__PURE__ */ o.jsx("path", { d: `M${n + 8 - 26},${s - 13 - 26} L${n + 8},${s - 26} L${n + 8},${s - 26 - 16} L${n + 8 - 26},${s - 13 - 26 - 16} Z`, fill: a }),
    /* @__PURE__ */ o.jsx("path", { d: `M${n + 8},${s - 26} L${n + 8 + 26},${s - 13 - 26} L${n + 8 + 26},${s - 13 - 26 - 16} L${n + 8},${s - 26 - 16} Z`, fill: r, opacity: 0.9 }),
    Array.from({ length: 3 }, (c, d) => /* @__PURE__ */ o.jsx("path", { d: `M${n - 12 + d * 7},${s - 8 + d * 3.5} l0,-9 a2,2 0 0 1 4,0 l0,9 Z`, fill: i }, d)),
    $t(n - 18, s - 2, 10, 64, t, t, r),
    /* @__PURE__ */ o.jsx("path", { d: `M${n - 28},${s - 2 - 5 - 64} L${n - 18},${s - 2 - 64 - 26} L${n - 8},${s - 2 - 5 - 64} L${n - 18},${s - 2 - 64} Z`, fill: a }),
    /* @__PURE__ */ o.jsx("path", { d: `M${n - 20.5},${s - 2 - 40} l0,-10 a2.5,2.5 0 0 1 5,0 l0,10 Z`, fill: i })
  ] });
}
function hn({ x: n, y: s, P: e }) {
  const t = e.night ? "#7d8288" : "#cfd3d6", r = e.night ? "#62676d" : "#aeb3b7", a = e.night ? "#b8bec4" : "#f2f3f4", i = 58, c = 26, d = 18;
  return /* @__PURE__ */ o.jsxs("g", { children: [
    /* @__PURE__ */ o.jsx("ellipse", { cx: n + 4, cy: s + 4, rx: i + 6, ry: c + 4, fill: "#000", opacity: 0.2 }),
    /* @__PURE__ */ o.jsx("path", { d: `M${n - i},${s} A${i},${c} 0 0 0 ${n + i},${s} L${n + i},${s - d} A${i},${c} 0 0 1 ${n - i},${s - d} Z`, fill: t }),
    /* @__PURE__ */ o.jsx("path", { d: `M${n},${s + c} A${i},${c} 0 0 0 ${n + i},${s} L${n + i},${s - d} A${i},${c} 0 0 1 ${n},${s - d + c} Z`, fill: r }),
    Array.from({ length: 10 }, (x, f) => {
      const y = Math.PI * (0.06 + f / 9 * 0.88), p = n - Math.cos(y) * i, m = s + Math.sin(y) * c;
      return /* @__PURE__ */ o.jsx("rect", { x: p - 2, y: m - d + 4, width: 4, height: 6, fill: e.night ? "#ffd88a" : "#7c8790", opacity: 0.8 }, f);
    }),
    /* @__PURE__ */ o.jsx("path", { d: `M${n - i},${s - d} A${i},${c * 1.9} 0 0 1 ${n + i},${s - d} A${i},${c} 0 0 1 ${n - i},${s - d} Z`, fill: a }),
    [-0.55, -0.15, 0.25, 0.6].map((x, f) => /* @__PURE__ */ o.jsx(
      "path",
      {
        d: `M${n + x * i},${s - d + Math.sqrt(1 - x * x) * c} Q${n + x * i * 0.7},${s - d - c * 1.5} ${n + x * i * 0.2},${s - d - c * 1.85}`,
        fill: "none",
        stroke: e.night ? "#8d949a" : "#c6ccd1",
        strokeWidth: 1.5
      },
      f
    ))
  ] });
}
function xn({ o: n, P: s }) {
  const { x: e, y: t } = E(n.x, n.y);
  return n.which === "dome" ? /* @__PURE__ */ o.jsx(hn, { x: e, y: t, P: s }) : /* @__PURE__ */ o.jsx(dn, { x: e, y: t, P: s });
}
function ue({ o: n, P: s }) {
  switch (n.kind) {
    case "broad":
      return /* @__PURE__ */ o.jsx(Ke, { o: n, P: s });
    case "cedar":
      return /* @__PURE__ */ o.jsx(Xe, { o: n, P: s });
    case "lantern":
      return /* @__PURE__ */ o.jsx(Je, { o: n, P: s });
    case "stack":
      return /* @__PURE__ */ o.jsx(qe, { o: n, P: s });
    case "boulder":
      return /* @__PURE__ */ o.jsx(Pe, { o: n, P: s });
    case "fern":
      return /* @__PURE__ */ o.jsx(tn, { o: n, P: s });
    case "building":
      return /* @__PURE__ */ o.jsx(an, { o: n, P: s });
    case "tower":
      return /* @__PURE__ */ o.jsx(ln, { o: n, P: s });
    case "home":
      return /* @__PURE__ */ o.jsx(cn, { o: n, P: s });
    case "landmark":
      return /* @__PURE__ */ o.jsx(xn, { o: n, P: s });
    case "flowers":
      return /* @__PURE__ */ o.jsx(en, { o: n, P: s });
    case "hay":
      return /* @__PURE__ */ o.jsx(nn, { o: n, P: s });
    case "fence":
      return /* @__PURE__ */ o.jsx(sn, { o: n, P: s });
    case "flock":
      return /* @__PURE__ */ o.jsx(on, { o: n, P: s });
    case "barn":
      return /* @__PURE__ */ o.jsx(rn, { o: n, P: s });
  }
}
function fn({ world: n, P: s }) {
  return /* @__PURE__ */ o.jsxs("svg", { xmlns: ye, viewBox: `0 0 ${yt} ${mt}`, preserveAspectRatio: "none", children: [
    /* @__PURE__ */ o.jsx("defs", { children: /* @__PURE__ */ o.jsxs("radialGradient", { id: "lantern-glow", children: [
      /* @__PURE__ */ o.jsx("stop", { offset: "0", stopColor: "#ffcf7a", stopOpacity: 0.45 }),
      /* @__PURE__ */ o.jsx("stop", { offset: "1", stopColor: "#ffcf7a", stopOpacity: 0 })
    ] }) }),
    /* @__PURE__ */ o.jsx(Ue, { world: n, P: s }),
    /* @__PURE__ */ o.jsx(Ye, { world: n, P: s }),
    /* @__PURE__ */ o.jsx(Ge, { world: n, P: s }),
    n.things.filter((e) => e.kind !== "home" && e.kind !== "landmark").map((e, t) => /* @__PURE__ */ o.jsx(ue, { o: e, P: s }, t))
  ] });
}
function yn({ world: n, P: s }) {
  return /* @__PURE__ */ o.jsx("svg", { xmlns: ye, viewBox: `0 0 ${yt} ${mt}`, preserveAspectRatio: "none", children: n.things.filter((e) => e.kind === "home" || e.kind === "landmark").map((e, t) => /* @__PURE__ */ o.jsx(ue, { o: e, P: s }, t)) });
}
const un = 34, pn = 0.16;
function te({
  perches: n,
  species: s
}) {
  const e = Q.useRef(null);
  return Q.useEffect(() => {
    const t = e.current;
    if (!t || n.length < 2) return;
    const r = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let a = n[Math.floor(Math.random() * n.length)], i = a, c = a, d = "sit", x = performance.now(), f = 3e3 + Math.random() * 5e3, y = 1, p = x + 800 + Math.random() * 1500, m = 0, g = 0;
    const A = (R, B) => {
      t.style.left = `${R / yt * 100}%`, t.style.top = `${B / mt * 100}%`, t.dataset.mode = d, t.style.setProperty("--face", String(y));
    }, v = () => {
      const R = n.filter(
        (Y) => Y !== a && Math.hypot(Y.x - a.x, Y.y - a.y) < 900
      ), B = R.length ? R : n.filter((Y) => Y !== a);
      return B[Math.floor(Math.random() * B.length)];
    }, L = (R) => {
      if (d === "sit") {
        let B = 0;
        R > p && (m = R, p = R + 900 + Math.random() * 2200, Math.random() < 0.5 && (y = -y));
        const Y = (R - m) / 220;
        Y < 1 && (B = Math.sin(Y * Math.PI) * 4), A(a.x, a.y - B), R - x > f && !r && (i = a, c = v(), y = c.x >= i.x ? 1 : -1, d = "fly", x = R, f = Math.max(900, Math.hypot(c.x - i.x, c.y - i.y) / pn));
      } else {
        const B = Math.min(1, (R - x) / f), Y = B < 0.5 ? 2 * B * B : 1 - (-2 * B + 2) ** 2 / 2, W = Math.hypot(c.x - i.x, c.y - i.y), U = Math.sin(Y * Math.PI) * Math.min(120, 30 + W * 0.25), O = Math.sin(R / 70) * 1.5;
        A(
          i.x + (c.x - i.x) * Y,
          i.y + (c.y - i.y) * Y - U + O
        ), B >= 1 && (a = c, d = "sit", x = R, f = 4e3 + Math.random() * 9e3, p = R + 600 + Math.random() * 1200);
      }
      g = requestAnimationFrame(L);
    };
    return g = requestAnimationFrame(L), () => cancelAnimationFrame(g);
  }, [n]), /* @__PURE__ */ o.jsx(
    "div",
    {
      ref: e,
      className: "dio-jay",
      style: { width: `${un / yt * 100}%` },
      "aria-hidden": "true",
      children: s === "cardinal" ? /* @__PURE__ */ o.jsx(mn, {}) : /* @__PURE__ */ o.jsx($n, {})
    }
  );
}
function mn() {
  return /* @__PURE__ */ o.jsxs("svg", { viewBox: "-12 -12 24 20", children: [
    /* @__PURE__ */ o.jsx("path", { d: "M-5,0 L-11.5,-2.5 L-11,2 Z", fill: "#9e1a17" }),
    /* @__PURE__ */ o.jsx("ellipse", { cx: 0, cy: 0, rx: 6, ry: 4, fill: "#c8231e" }),
    /* @__PURE__ */ o.jsx("path", { d: "M-3,1.8 Q2,5 6,1 Q2,2.8 -3,1.8 Z", fill: "#e0372c" }),
    /* @__PURE__ */ o.jsx(
      "path",
      {
        className: "jay-wing-rest",
        d: "M-4.5,-1 Q0,-3 4,-0.5 Q0,1.5 -4.5,-1 Z",
        fill: "#9e1a17"
      }
    ),
    /* @__PURE__ */ o.jsx(
      "path",
      {
        className: "jay-wing-up",
        d: "M-2,-1 L2,-10 L5,-9 L3,-1 Z",
        fill: "#b01f1a"
      }
    ),
    /* @__PURE__ */ o.jsx("circle", { cx: 6, cy: -3, r: 3, fill: "#d22a22" }),
    /* @__PURE__ */ o.jsx("path", { d: "M3.6,-4.5 L3.2,-11 L7.4,-5.2 Z", fill: "#c8231e" }),
    /* @__PURE__ */ o.jsx(
      "path",
      {
        d: "M6.2,-4.6 Q9.4,-4.4 9.6,-2 Q9,0.2 6.6,0 Q5.6,-2.2 6.2,-4.6 Z",
        fill: "#141414"
      }
    ),
    /* @__PURE__ */ o.jsx("circle", { cx: 7.1, cy: -3.4, r: 0.6, fill: "#3a3a3a" }),
    /* @__PURE__ */ o.jsx("path", { d: "M8.8,-4 L11.6,-2.6 L8.8,-1.2 Z", fill: "#f07a3a" }),
    /* @__PURE__ */ o.jsx(
      "path",
      {
        className: "jay-legs",
        d: "M-1,3.5 L-1.5,6 M2,3.5 L2,6",
        stroke: "#6a4a3a",
        strokeWidth: 0.7
      }
    )
  ] });
}
function $n() {
  return /* @__PURE__ */ o.jsxs("svg", { viewBox: "-12 -12 24 20", children: [
    /* @__PURE__ */ o.jsx("path", { d: "M-5,0 L-11,-2 L-11,2 Z", fill: "#2f5fa8" }),
    /* @__PURE__ */ o.jsx("path", { d: "M-10,-1.6 L-10,1.6", stroke: "#fff", strokeWidth: 0.8 }),
    /* @__PURE__ */ o.jsx("ellipse", { cx: 0, cy: 0, rx: 6, ry: 4, fill: "#3f78c8" }),
    /* @__PURE__ */ o.jsx("path", { d: "M-4,1.5 Q1,5.5 6,1 Q2,2.5 -4,1.5 Z", fill: "#eef2f4" }),
    /* @__PURE__ */ o.jsx(
      "path",
      {
        className: "jay-wing-rest",
        d: "M-4,-1 Q0,-3 4,-0.5 Q0,1.5 -4,-1 Z",
        fill: "#2f5fa8"
      }
    ),
    /* @__PURE__ */ o.jsx(
      "path",
      {
        className: "jay-wing-rest",
        d: "M-3,0 L-1,-1 M-1,0 L1,-1 M1,0 L3,-1",
        stroke: "#1b2430",
        strokeWidth: 0.6
      }
    ),
    /* @__PURE__ */ o.jsx(
      "path",
      {
        className: "jay-wing-up",
        d: "M-2,-1 L2,-10 L5,-9 L3,-1 Z",
        fill: "#3f78c8"
      }
    ),
    /* @__PURE__ */ o.jsx(
      "path",
      {
        className: "jay-wing-up",
        d: "M2,-10 L5,-9",
        stroke: "#fff",
        strokeWidth: 0.8
      }
    ),
    /* @__PURE__ */ o.jsx("circle", { cx: 6, cy: -3, r: 3, fill: "#4b86d4" }),
    /* @__PURE__ */ o.jsx("path", { d: "M4,-5 L4.5,-9.5 L7.5,-5.5 Z", fill: "#3f78c8" }),
    /* @__PURE__ */ o.jsx(
      "path",
      {
        d: "M3.4,-1.2 Q6,1.8 8.6,-1.4",
        fill: "none",
        stroke: "#141a22",
        strokeWidth: 0.9
      }
    ),
    /* @__PURE__ */ o.jsx(
      "path",
      {
        d: "M6.6,-1.6 Q7.8,-1.9 8.8,-2.4",
        fill: "none",
        stroke: "#f4f6f7",
        strokeWidth: 0.9
      }
    ),
    /* @__PURE__ */ o.jsx("circle", { cx: 7.1, cy: -3.4, r: 0.7, fill: "#0d1116" }),
    /* @__PURE__ */ o.jsx("path", { d: "M8.6,-3.4 L11,-2.8 L8.6,-2.2 Z", fill: "#1b2430" }),
    /* @__PURE__ */ o.jsx(
      "path",
      {
        className: "jay-legs",
        d: "M-1,3.5 L-1.5,6 M2,3.5 L2,6",
        stroke: "#2a2a2a",
        strokeWidth: 0.7
      }
    )
  ] });
}
const Lt = 0.55 / 1e3, Rt = 0.36, ee = 0.04, gn = 0.17, vt = 11, ne = 0.9, Ft = (n, s, e) => Math.min(s, e) >= n.from && Math.max(s, e) <= n.to;
function se(n, s) {
  const { pts: e, cum: t } = n, r = t[t.length - 1] || 1, a = (s % r + r) % r;
  let i = 0, c = t.length - 1;
  for (; c - i > 1; ) {
    const p = i + c >> 1;
    t[p] <= a ? i = p : c = p;
  }
  const d = e[i], x = e[(i + 1) % e.length], f = t[i + 1] - t[i] || 1, y = (a - t[i]) / f;
  return { x: d.x + (x.x - d.x) * y, y: d.y + (x.y - d.y) * y, hx: (x.x - d.x) / f, hy: (x.y - d.y) / f, d: y < 0.5 ? d.d : x.d, dir: y < 0.5 ? d.dir : x.dir };
}
function jn(n, s) {
  const e = n.cum.length, t = s.filter((c) => c.kind === "closed");
  let r = [0, e - 1], a = -1, i = 0;
  for (let c = 1; c <= e; c++)
    (c === e || t.some((x) => Ft(x, c - 1, c))) && (c - 1 - i > a && (a = c - 1 - i, r = [i, c - 1]), i = c);
  return r;
}
function kn({ tracks: n, px: s, view: e }) {
  const t = Q.useRef(null), r = Q.useRef(e);
  return r.current = e, Q.useEffect(() => {
    var Y;
    const a = t.current, i = a == null ? void 0 : a.getContext("2d");
    if (!a || !i) return;
    a.width = s.w, a.height = s.h;
    const c = s.w / yt, d = ((Y = window.matchMedia) == null ? void 0 : Y.call(window, "(prefers-reduced-motion: reduce)").matches) ?? !1;
    let x = 1234567;
    const f = () => (x = x * 1103515245 + 12345 & 2147483647, x / 2147483647), y = n.map((W) => {
      const U = W.line.id === "5" || W.line.id === "6" ? 3 : 6, O = W.line.trains, q = W.cum[W.cum.length - 1], X = Array.from({ length: O }, (P, G) => ({
        track: W,
        cars: U,
        s: G * 2 * q / O,
        v: Lt,
        stopAt: null,
        waitUntil: 0,
        lastStation: -1
      })), z = [0, W.cum.length - 1], C = Xt(W, z), st = C.cum[C.cum.length - 1];
      return X.forEach((P, G) => P.s = G * st / O), { track: W, sims: X, range: z, path: C };
    }), p = (W, U, O = 0) => {
      const q = xe(W, U), X = kt(q.u, q.v);
      return { x: Math.round(X.x * c), y: Math.round((X.y - O) * c) };
    }, m = (W, U) => {
      i.fillStyle = U, i.beginPath(), i.moveTo(W[0].x, W[0].y);
      for (let O = 1; O < W.length; O++) i.lineTo(W[O].x, W[O].y);
      i.closePath(), i.fill();
    }, g = (W, U, O) => ({ x: W.x + (U.x - W.x) * O, y: W.y + (U.y - W.y) * O }), A = (W, U, O, q, X, z, C) => m([g(W, O, X), g(U, q, X), g(U, q, z), g(W, O, z)], C), v = (W, U, O, q) => {
      const { hx: X, hy: z } = U, C = -z, st = X, P = Rt / 2, G = gn / 2, h = (N, I, D = 0) => p(U.x + X * N + C * I, U.y + z * N + st * I, D), j = [h(-P, -G), h(P, -G), h(P, G), h(-P, G)], M = [h(-P, -G, vt), h(P, -G, vt), h(P, G, vt), h(-P, G, vt)], $ = (j[0].y + j[2].y) / 2, w = W.line.id === "5" || W.line.id === "6";
      m(j.map((N) => ({ x: N.x + 1, y: N.y + 1 })), "rgba(0,0,0,0.3)");
      for (let N = 0; N < 4; N++) {
        const I = j[N], D = j[(N + 1) % 4];
        if ((I.y + D.y) / 2 < $) continue;
        const T = M[N], Z = M[(N + 1) % 4];
        if (N % 2 === 0) {
          m([I, D, Z, T], w ? "#eef0f1" : "#b9bec4"), w ? A(I, D, T, Z, 0.2, 0.34, W.line.colour) : A(I, D, T, Z, 0.28, 0.38, "#da251d"), A(I, D, T, Z, 0.48, 0.82, "#262b31");
          for (let F = 0; F < 3; F++) {
            const V = 0.12 + F * 0.28;
            A(g(I, D, V), g(I, D, V + 0.16), g(T, Z, V), g(T, Z, V + 0.16), 0.53, 0.77, "#e9f0f4");
          }
        } else {
          m([I, D, Z, T], w ? "#d5d8da" : "#9aa0a7");
          const F = N === 1;
          if (F && O || !F && q) {
            A(I, D, T, Z, 0.15, 0.88, "#1d2126");
            const V = g(g(I, D, 0.25), g(T, Z, 0.25), 0.28), ot = g(g(I, D, 0.75), g(T, Z, 0.75), 0.28);
            if (i.fillStyle = F ? "#fff2b0" : "#ff4030", i.fillRect(V.x - 1, V.y - 1, 2, 2), i.fillRect(ot.x - 1, ot.y - 1, 2, 2), F) {
              const K = g(g(I, D, 0.5), g(T, Z, 0.5), 0.72);
              i.fillStyle = W.line.colour, i.fillRect(K.x - 2, K.y - 1, 4, 3);
            }
          }
        }
      }
      m(M, w ? "#f4f5f6" : "#d6dade");
    };
    let L = 0, R = performance.now();
    const B = (W) => {
      var X;
      L = requestAnimationFrame(B);
      const U = Math.min(100, W - R);
      if (U < 1e3 / 30) return;
      R = W;
      const O = r.current;
      i.clearRect(0, 0, a.width, a.height);
      const q = [];
      for (const z of y) {
        const { track: C } = z, st = (O == null ? void 0 : O.stretches.filter(($) => $.line === C.line.id)) ?? [], P = C.cum.length;
        if (st.some(($) => $.kind === "closed" && $.from === 0 && $.to === P - 1)) continue;
        const G = jn(C, st);
        if (G[0] !== z.range[0] || G[1] !== z.range[1]) {
          const $ = z.path.cum[z.path.cum.length - 1] || 1;
          z.path = Xt(C, G);
          const w = z.path.cum[z.path.cum.length - 1] || 1;
          for (const N of z.sims)
            N.s = N.s / $ * w, N.stopAt = null;
          z.range = G;
        }
        const h = z.path, j = h.cum[h.cum.length - 1] || 1, M = (((X = z.sims[0]) == null ? void 0 : X.cars) ?? 1) * (Rt + ee);
        if (!d) {
          const $ = [...z.sims].sort((w, N) => w.s - N.s);
          $.forEach((w, N) => {
            const I = $[(N + 1) % $.length], D = $.length > 1 ? ((I.s - w.s) % j + j) % j : 1 / 0, T = se(h, w.s), Z = T.d;
            let F = 0;
            for (; F < P - 2 && C.cum[F + 1] < Z; ) F++;
            const V = st.some((S) => (S.kind === "slow" || S.kind === "delay") && Ft(S, F, F + 1)), ot = st.some((S) => S.kind === "delay" && Ft(S, F, F + 1)), K = T.dir === 0 ? 0 : Math.min(Z - C.cum[G[0]], C.cum[G[1]] - Z);
            let ct = Lt * (V ? 0.45 : 1) * (K < 0.6 ? 0.55 + K * 0.75 : 1);
            const l = C.cum.findIndex((S) => Math.abs(S - Z) < 0.05);
            if (l >= 0 && l !== w.lastStation && T.dir !== 0 && (w.lastStation = l, w.stopAt === null && f() < (ot ? 0.3 : 0.07))) {
              const S = l + T.dir;
              if (S >= G[0] && S <= G[1]) {
                const H = Math.abs(C.cum[S] - C.cum[l]);
                w.stopAt = w.s + H;
              }
            }
            if (W < w.waitUntil) ct = 0;
            else if (w.stopAt !== null) {
              const S = w.stopAt - w.s;
              S <= 0.01 ? (w.waitUntil = W + 1800 + f() * 2200, w.stopAt = null, ct = 0) : ct = Math.min(ct, Lt * Math.max(0.08, S / 1.2));
            }
            const k = D - M - ne;
            k < 0.8 && (ct = Math.min(ct, Lt * Math.max(0, k / 0.8))), w.v += (ct - w.v) * Math.min(1, U / 350);
            const b = Math.max(0, Math.min(w.v * U, Math.max(0, D - M - ne * 0.5)));
            w.s = (w.s + b) % j, w.stopAt !== null && w.stopAt >= j && (w.stopAt -= j);
          });
        }
        for (const $ of z.sims)
          for (let w = 0; w < $.cars; w++) {
            const N = se(h, $.s - w * (Rt + ee)), I = p(N.x, N.y).y;
            q.push({ y: I, draw: () => v(C, N, w === 0, w === $.cars - 1) });
          }
      }
      q.sort((z, C) => z.y - C.y).forEach((z) => z.draw());
    };
    return L = requestAnimationFrame(B), () => cancelAnimationFrame(L);
  }, [n, s.w, s.h]), /* @__PURE__ */ o.jsx("canvas", { ref: t, className: "dio-trains", "aria-hidden": !0, style: { aspectRatio: `${yt} / ${mt}` } });
}
const pe = 6e4, pt = 0.72, oe = 2.2, Zt = 0.3, It = 1.8, re = { x: 0.2, y: 3 }, me = {
  normal: "Running normally",
  slow: "Slow zones",
  delay: "Delays",
  part: "Part closed",
  closed: "No service"
}, ae = {
  closed: "No service",
  delay: "Delays",
  slow: "Slow zone",
  notice: "Planned or reduced service",
  clear: "All clear"
}, At = (n) => n ? new Intl.DateTimeFormat("en-CA", { hour: "numeric", minute: "2-digit", timeZone: "America/Toronto" }).format(new Date(n)).replace(/\./g, "") : "", ie = (n) => n ? new Intl.DateTimeFormat("en-CA", { weekday: "short", month: "short", day: "numeric", timeZone: "America/Toronto" }).format(
  new Date(n)
) : "", gt = (n, s) => ({ left: `${n / yt * 100}%`, top: `${s / mt * 100}%` });
function wn({ dark: n }) {
  return ke() ? /* @__PURE__ */ o.jsx(Mn, {}) : /* @__PURE__ */ o.jsx(bn, { dark: n });
}
function Mn() {
  const [n, s] = Q.useState(null), [e, t] = Q.useState(Date.now());
  Q.useEffect(() => {
    let a = new AbortController();
    const i = () => {
      a.abort(), a = new AbortController(), le(a.signal).then((d) => {
        s(d), t(Date.now());
      }).catch(() => {
      });
    };
    i();
    const c = window.setInterval(i, pe);
    return () => {
      a.abort(), window.clearInterval(c);
    };
  }, []);
  const r = Q.useMemo(() => n ? ce(n, e) : null, [n, e]);
  return /* @__PURE__ */ o.jsxs("section", { className: "model dio dio-lines", "aria-labelledby": "dio-title", children: [
    /* @__PURE__ */ o.jsxs("div", { className: "news-head", children: [
      /* @__PURE__ */ o.jsx("h2", { id: "dio-title", children: "The TTC" }),
      /* @__PURE__ */ o.jsxs("span", { className: "model-sub", children: [
        "How each line is running",
        (n == null ? void 0 : n.fetchedAt) && /* @__PURE__ */ o.jsxs(o.Fragment, { children: [
          " · as of ",
          At(n.fetchedAt)
        ] })
      ] })
    ] }),
    /* @__PURE__ */ o.jsx("div", { className: "model-lines", role: "list", "aria-label": "Lines", children: ht.map((a) => /* @__PURE__ */ o.jsxs("div", { className: "model-line", role: "listitem", children: [
      /* @__PURE__ */ o.jsx("span", { className: "model-bullet", style: { background: a.colour, color: a.ink }, children: a.id }),
      /* @__PURE__ */ o.jsx("span", { className: "model-line-name", children: a.name }),
      r && r.soon[a.id] && (r.state[a.id] === "normal" || r.state[a.id] === "slow") ? /* @__PURE__ */ o.jsx("span", { className: "model-state soon", children: r.soon[a.id] }) : /* @__PURE__ */ o.jsx("span", { className: `model-state ${(r == null ? void 0 : r.state[a.id]) ?? "normal"}`, children: r ? me[r.state[a.id]] : "…" })
    ] }, a.id)) }),
    /* @__PURE__ */ o.jsxs("p", { className: "news-note", children: [
      "The details are under “TTC now”.",
      " ",
      /* @__PURE__ */ o.jsx("a", { href: "https://www.ttc.ca/service-alerts", target: "_blank", rel: "noopener noreferrer", children: "All TTC alerts" })
    ] })
  ] });
}
function bn({ dark: n }) {
  const s = Q.useMemo(() => He(), []), [e, t] = Q.useState(""), [r, a] = Q.useState(""), [i, c] = Q.useState(null), [d, x] = Q.useState(!1), [f, y] = Q.useState(Date.now()), [p, m] = Q.useState(null), [g, A] = Q.useState(!1), [v, L] = Q.useState(null), [R, B] = Q.useState(() => {
    try {
      const l = localStorage.getItem("season-ttc-legend");
      return l ? l !== "closed" : window.innerWidth > 640;
    } catch {
      return window.innerWidth > 640;
    }
  }), Y = () => B((l) => {
    try {
      localStorage.setItem("season-ttc-legend", l ? "closed" : "open");
    } catch {
    }
    return !l;
  }), W = Q.useRef(null), U = Q.useRef(null), O = Q.useRef(null), q = yt * pt, X = mt * pt, z = { w: Math.round(q / oe), h: Math.round(X / oe) };
  Q.useEffect(() => {
    let l = !0;
    return t(""), Ut(/* @__PURE__ */ o.jsx(fn, { world: s, P: n ? qt : Jt }), { width: z.w, height: z.h, alpha: "binary" }).then(
      (k) => l && t(k)
    ), Ut(/* @__PURE__ */ o.jsx(yn, { world: s, P: n ? qt : Jt }), { width: z.w, height: z.h, alpha: "binary" }).then(
      (k) => l && a(k)
    ), () => {
      l = !1;
    };
  }, [s, n, z.w, z.h]), Q.useEffect(() => {
    let l = new AbortController();
    const k = () => {
      l.abort(), l = new AbortController(), le(l.signal).then((S) => {
        c(S), x(!1), y(Date.now());
      }).catch((S) => (S == null ? void 0 : S.name) !== "AbortError" && x(!0));
    };
    k();
    const b = window.setInterval(k, pe);
    return () => {
      l.abort(), window.clearInterval(b);
    };
  }, []);
  const C = Q.useMemo(() => i ? ce(i, f) : null, [i, f]), st = Q.useCallback(
    (l) => {
      const k = W.current;
      if (!k) return l;
      const b = k.clientWidth, S = k.clientHeight, H = Math.max(Zt, Math.min(It, l.z)), _ = q * H, J = X * H, et = Math.max(b / 3 - _, Math.min(b * 2 / 3, l.tx)), jt = Math.max(S / 3 - J, Math.min(S * 2 / 3, l.ty));
      return { tx: et, ty: jt, z: H };
    },
    [q, X]
  ), P = Q.useCallback(
    (l, k, b, S = !0) => {
      const H = W.current;
      H && (A(S), m(st({ tx: H.clientWidth / 2 - l * pt * b, ty: H.clientHeight / 2 - k * pt * b, z: b })));
    },
    [st]
  ), G = Q.useCallback(() => {
    const l = W.current;
    if (!l) return;
    const k = E(re.x, re.y);
    P(k.x, k.y, Math.max(Zt, Math.min(1.1, l.clientWidth / (q * 0.42))), p !== null);
  }, [P, q, p]);
  Q.useEffect(() => {
    p || G();
  }, [p, G]);
  const h = (l, k, b) => {
    const S = W.current;
    if (!S || !p) return;
    const H = k ?? S.clientWidth / 2, _ = b ?? S.clientHeight / 2, J = Math.max(Zt, Math.min(It, p.z * l)), et = J / p.z;
    A(k === void 0), m(st({ z: J, tx: H - (H - p.tx) * et, ty: _ - (_ - p.ty) * et }));
  }, j = (l) => {
    const k = W.current, b = s.tracks.find((rt) => rt.line.id === l);
    if (!k || !b) return;
    const S = b.pts.map((rt) => E(rt.x, rt.y)), H = Math.min(...S.map((rt) => rt.x)), _ = Math.max(...S.map((rt) => rt.x)), J = Math.min(...S.map((rt) => rt.y)), et = Math.max(...S.map((rt) => rt.y)), jt = Math.min(It, k.clientWidth * 0.85 / ((_ - H + 120) * pt), k.clientHeight * 0.8 / ((et - J + 160) * pt));
    P((H + _) / 2, (J + et) / 2 - 20, jt), L(null);
  }, M = (l) => {
    !p || l.target.closest("button, a, .dio-pop, .dio-legend") || (O.current = { x: l.clientX, y: l.clientY, tx: p.tx, ty: p.ty, moved: !1 }, l.currentTarget.setPointerCapture(l.pointerId), A(!1));
  }, $ = (l) => {
    const k = O.current;
    if (!k || !p) return;
    const b = l.clientX - k.x, S = l.clientY - k.y;
    Math.abs(b) + Math.abs(S) > 3 && (k.moved = !0), m(st({ z: p.z, tx: k.tx + b, ty: k.ty + S }));
  }, w = () => {
    O.current && !O.current.moved && L(null), O.current = null;
  };
  Q.useEffect(() => {
    const l = W.current;
    if (!l) return;
    const k = (b) => {
      if (!b.ctrlKey) return;
      b.preventDefault();
      const S = l.getBoundingClientRect();
      h(Math.exp(-b.deltaY * 25e-4), b.clientX - S.left, b.clientY - S.top);
    };
    return l.addEventListener("wheel", k, { passive: !1 }), () => l.removeEventListener("wheel", k);
  }), Q.useEffect(() => {
    if (!v) return;
    const l = (k) => k.key === "Escape" && L(null);
    return window.addEventListener("keydown", l), () => window.removeEventListener("keydown", l);
  }, [v]);
  const N = (l) => s.tracks.find((k) => k.line.id === l), I = (l) => N(l.line).pts.slice(l.from, l.to + 1).map((k) => E(k.x, k.y)).map((k) => `${k.x.toFixed(1)},${k.y.toFixed(1)}`).join(" "), D = (l) => {
    const k = N(l.line).pts;
    if (l.from === l.to) return E(k[l.from].x, k[l.from].y);
    const b = Math.floor((l.from + l.to) / 2), S = k[b], H = k[Math.min(l.to, b + 1)];
    return E((S.x + H.x) / 2, (S.y + H.y) / 2);
  }, T = (l) => ht.find((k) => k.id === l), Z = (l, k) => {
    var H;
    l.stopPropagation();
    const b = (H = U.current) == null ? void 0 : H.getBoundingClientRect(), S = l.currentTarget.getBoundingClientRect();
    b && L({ ...k, x: S.left + S.width / 2 - b.left, y: S.top - b.top });
  }, F = (C == null ? void 0 : C.stretches.filter((l) => l.kind !== "slow")) ?? [], V = ((C == null ? void 0 : C.stretches) ?? []).filter((l) => l.kind === "closed").flatMap((l) => {
    const k = N(l.line).pts;
    return (l.from === l.to ? [[l.from, l.from]] : [
      [l.from, l.from + 1],
      [l.to, l.to - 1]
    ]).map(([S, H]) => {
      const _ = k[S], J = k[H];
      return { st: l, ...E(_.x + (J.x - _.x) * 0.3, _.y + (J.y - _.y) * 0.3) };
    });
  }), ot = (C == null ? void 0 : C.stretches.filter((l) => l.kind === "slow")) ?? [], K = [
    ...ot.reduce((l, k) => {
      const b = `${k.line}:${k.from}-${k.to}`;
      return l.set(b, [...l.get(b) ?? [], k]), l;
    }, /* @__PURE__ */ new Map()).values()
  ], ct = (p == null ? void 0 : p.z) ?? 1;
  return /* @__PURE__ */ o.jsxs("section", { className: "model dio", ref: U, "aria-labelledby": "dio-title", children: [
    /* @__PURE__ */ o.jsxs("div", { className: "news-head", children: [
      /* @__PURE__ */ o.jsx("h2", { id: "dio-title", children: "The TTC" }),
      /* @__PURE__ */ o.jsxs("span", { className: "model-sub", children: [
        "Every subway and LRT stop, live",
        (i == null ? void 0 : i.fetchedAt) && /* @__PURE__ */ o.jsxs(o.Fragment, { children: [
          " · as of ",
          At(i.fetchedAt)
        ] })
      ] })
    ] }),
    /* @__PURE__ */ o.jsx("div", { className: "model-lines", role: "group", "aria-label": "Lines", children: ht.map((l) => /* @__PURE__ */ o.jsxs("button", { className: "model-line", onClick: () => j(l.id), title: `Go to Line ${l.id} ${l.name}`, children: [
      /* @__PURE__ */ o.jsx("span", { className: "model-bullet", style: { background: l.colour, color: l.ink }, children: l.id }),
      /* @__PURE__ */ o.jsx("span", { className: "model-line-name", children: l.name }),
      C && C.soon[l.id] && (C.state[l.id] === "normal" || C.state[l.id] === "slow") ? /* @__PURE__ */ o.jsx("span", { className: "model-state soon", children: C.soon[l.id] }) : /* @__PURE__ */ o.jsx("span", { className: `model-state ${(C == null ? void 0 : C.state[l.id]) ?? "normal"}`, children: C ? me[C.state[l.id]] : "…" })
    ] }, l.id)) }),
    /* @__PURE__ */ o.jsxs(
      "div",
      {
        className: "dio-view",
        ref: W,
        onPointerDown: M,
        onPointerMove: $,
        onPointerUp: w,
        onPointerCancel: w,
        role: "img",
        "aria-label": "A model railway of the TTC subway and LRT lines. Drag to move about; use the buttons to zoom.",
        children: [
          p && /* @__PURE__ */ o.jsxs(
            "div",
            {
              className: `dio-world${g ? " gliding" : ""}`,
              style: {
                width: q,
                height: X,
                transform: `translate(${p.tx}px, ${p.ty}px) scale(${p.z})`,
                "--inv": 1 / ct
              },
              children: [
                e && /* @__PURE__ */ o.jsx("img", { className: "dio-art", src: e, alt: "", draggable: !1 }),
                e && /* @__PURE__ */ o.jsx(kn, { tracks: s.tracks, px: z, view: C }),
                e && r && /* @__PURE__ */ o.jsx("img", { className: "dio-art", src: r, alt: "", draggable: !1 }),
                n && e && s.lights.map((l, k) => /* @__PURE__ */ o.jsx("i", { className: "dio-flame", style: { ...gt(l.x, l.y), animationDelay: `${-k * 0.37}s` } }, k)),
                /* @__PURE__ */ o.jsxs("svg", { className: "dio-overlay", viewBox: `0 0 ${yt} ${mt}`, preserveAspectRatio: "none", children: [
                  /* @__PURE__ */ o.jsx("defs", { children: /* @__PURE__ */ o.jsxs("pattern", { id: "dio-stripes", width: 10, height: 10, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)", children: [
                    /* @__PURE__ */ o.jsx("rect", { width: 10, height: 10, fill: "#f4f1ea" }),
                    /* @__PURE__ */ o.jsx("rect", { width: 5, height: 10, fill: "#d0281c" })
                  ] }) }),
                  C == null ? void 0 : C.stretches.map((l, k) => /* @__PURE__ */ o.jsx("polyline", { points: I(l), className: `dio-trouble ${l.kind}` }, `t${k}`)),
                  V.map((l, k) => /* @__PURE__ */ o.jsxs(
                    "g",
                    {
                      className: "dio-barrier",
                      transform: `translate(${l.x.toFixed(1)} ${l.y.toFixed(1)})`,
                      onClick: (b) => Z(b, {
                        title: `No service, Line ${l.st.line}`,
                        items: [{ line: T(l.st.line), alert: l.st.alert, text: ut(l.st.alert) }]
                      }),
                      children: [
                        /* @__PURE__ */ o.jsx("title", { children: ut(l.st.alert) }),
                        /* @__PURE__ */ o.jsx("ellipse", { cx: 0, cy: 2, rx: 24, ry: 6, fill: "#000", opacity: 0.25 }),
                        /* @__PURE__ */ o.jsx("rect", { x: -17, y: -16, width: 3, height: 18, fill: "#3a3a3a" }),
                        /* @__PURE__ */ o.jsx("rect", { x: 14, y: -16, width: 3, height: 18, fill: "#3a3a3a" }),
                        /* @__PURE__ */ o.jsx("rect", { x: -22, y: -24, width: 44, height: 10, rx: 1.5, fill: "url(#dio-stripes)", stroke: "#5a1410", strokeWidth: 1 })
                      ]
                    },
                    `b${k}`
                  )),
                  ot.map((l, k) => /* @__PURE__ */ o.jsx(
                    "polyline",
                    {
                      points: I(l),
                      className: "dio-slow-hit",
                      onClick: (b) => Z(b, {
                        title: `Slow zone, Line ${l.line}`,
                        items: [{ line: T(l.line), alert: l.alert, text: ut(l.alert) }]
                      }),
                      children: /* @__PURE__ */ o.jsx("title", { children: ut(l.alert) })
                    },
                    `z${k}`
                  ))
                ] }),
                s.stations.map((l) => {
                  const k = E(l.x, l.y);
                  return /* @__PURE__ */ o.jsx("span", { className: `dio-stn${l.major ? " major" : ""}`, style: gt(k.x, k.y - 34), children: /* @__PURE__ */ o.jsxs("span", { className: "dio-stn-name", style: { left: l.label.dx * pt, top: (l.label.dy + 34) * pt }, children: [
                    l.lines.map((b) => /* @__PURE__ */ o.jsx("i", { className: "dio-dot", style: { background: T(b).colour } }, b)),
                    l.name
                  ] }) }, l.name);
                }),
                e && /* @__PURE__ */ o.jsx(te, { perches: s.perches, species: "jay" }),
                e && /* @__PURE__ */ o.jsx(te, { perches: s.perches, species: "cardinal" }),
                s.homes.filter((l) => l.label).map((l) => /* @__PURE__ */ o.jsx("span", { className: `dio-home ${l.who}${l.landmark ? " landmark" : ""}`, style: gt(l.x, l.y), children: /* @__PURE__ */ o.jsx("span", { className: "dio-home-tag", children: l.label }) }, l.who)),
                F.map((l, k) => {
                  const b = D(l);
                  return /* @__PURE__ */ o.jsx(
                    "button",
                    {
                      className: `dio-lamp ${l.kind}`,
                      style: gt(b.x, b.y - 46),
                      onClick: (S) => Z(S, {
                        title: `${ae[l.kind]}, Line ${l.line}`,
                        items: [{ line: T(l.line), alert: l.alert, text: ut(l.alert) }]
                      }),
                      "aria-label": `${ae[l.kind]} on Line ${l.line}: ${ut(l.alert)}`
                    },
                    `l${k}`
                  );
                }),
                K.map((l, k) => {
                  const b = l[0], S = D(b);
                  return /* @__PURE__ */ o.jsx(
                    "button",
                    {
                      className: "dio-slow-sign",
                      style: gt(S.x, S.y - 30),
                      onClick: (H) => Z(H, {
                        title: `Slow zone${l.length > 1 ? "s" : ""}, Line ${b.line}`,
                        items: l.map((_) => ({ line: T(_.line), alert: _.alert, text: ut(_.alert) }))
                      }),
                      "aria-label": `Slow zone on Line ${b.line}: ${ut(b.alert)}`,
                      title: "Slow zone"
                    },
                    `s${k}`
                  );
                }),
                C == null ? void 0 : C.outages.map((l, k) => {
                  const b = s.stations.find((et) => et.name === l.station);
                  if (!b) return null;
                  const S = b.bare ? 0 : 0.52 + b.shift, H = (b.major ? 0.3 : 0.15) - b.slide, _ = E(b.x, b.y), J = b.bare ? { x: _.x + b.label.dx, y: _.y + b.label.dy + 26 } : E(b.x - b.hy * b.side * S - b.hx * H, b.y + b.hx * b.side * S - b.hy * H);
                  return /* @__PURE__ */ o.jsx(
                    "button",
                    {
                      className: "dio-outage",
                      style: gt(J.x, J.y - 6),
                      onClick: (et) => Z(et, {
                        title: `${l.station}: ${l.what.toLowerCase()} out of service`,
                        items: [{ alert: l.alert, text: l.alert.header }]
                      }),
                      "aria-label": `${l.what} out of service at ${l.station}`
                    },
                    `o${k}`
                  );
                })
              ]
            }
          ),
          !e && /* @__PURE__ */ o.jsx("p", { className: "dio-loading", children: "Laying the track…" }),
          /* @__PURE__ */ o.jsxs("div", { className: `dio-legend${R ? " open" : ""}`, children: [
            /* @__PURE__ */ o.jsx("button", { className: "dio-legend-toggle", onClick: Y, "aria-expanded": R, children: R ? "Legend ▾" : "Legend ▸" }),
            R && /* @__PURE__ */ o.jsxs("ul", { children: [
              /* @__PURE__ */ o.jsxs("li", { children: [
                /* @__PURE__ */ o.jsx("i", { className: "sym lamp red" }),
                " Delays or no service"
              ] }),
              /* @__PURE__ */ o.jsxs("li", { children: [
                /* @__PURE__ */ o.jsx("i", { className: "sym barrier" }),
                " Closed: no trains past here"
              ] }),
              /* @__PURE__ */ o.jsxs("li", { children: [
                /* @__PURE__ */ o.jsx("i", { className: "sym lamp blue" }),
                " Planned or reduced service"
              ] }),
              /* @__PURE__ */ o.jsxs("li", { children: [
                /* @__PURE__ */ o.jsx("i", { className: "sym lamp green" }),
                " All clear"
              ] }),
              /* @__PURE__ */ o.jsxs("li", { children: [
                /* @__PURE__ */ o.jsx("i", { className: "sym diamond" }),
                " Slow zone: trains run slower"
              ] }),
              /* @__PURE__ */ o.jsxs("li", { children: [
                /* @__PURE__ */ o.jsx("i", { className: "sym square" }),
                " Elevator or escalator out"
              ] }),
              /* @__PURE__ */ o.jsx("li", { className: "dio-legend-note", children: "Click any sign for the details." })
            ] })
          ] }),
          /* @__PURE__ */ o.jsxs("div", { className: "dio-controls", children: [
            /* @__PURE__ */ o.jsx("button", { onClick: () => h(1.35), "aria-label": "Zoom in", title: "Zoom in", children: "+" }),
            /* @__PURE__ */ o.jsx("button", { onClick: () => h(1 / 1.35), "aria-label": "Zoom out", title: "Zoom out", children: "−" }),
            /* @__PURE__ */ o.jsx("button", { onClick: G, "aria-label": "Back to the start", title: "Back to the start", children: "⌂" })
          ] })
        ]
      }
    ),
    v && /* @__PURE__ */ o.jsxs(
      "div",
      {
        className: "model-pop dio-pop",
        style: { left: v.x, top: v.y },
        onClick: (l) => l.stopPropagation(),
        role: "dialog",
        "aria-label": v.title,
        children: [
          /* @__PURE__ */ o.jsx("button", { className: "model-pop-close", onClick: () => L(null), "aria-label": "Close", children: "×" }),
          /* @__PURE__ */ o.jsx("strong", { children: v.title }),
          v.items.map((l, k) => /* @__PURE__ */ o.jsxs("div", { className: "model-pop-item", children: [
            l.line && /* @__PURE__ */ o.jsx("span", { className: "model-bullet small", style: { background: l.line.colour, color: l.line.ink }, children: l.line.id }),
            /* @__PURE__ */ o.jsxs("span", { children: [
              l.text,
              l.alert.direction && /* @__PURE__ */ o.jsxs("span", { className: "model-pop-meta", children: [
                " · ",
                l.alert.direction
              ] }),
              l.alert.start && /* @__PURE__ */ o.jsxs("span", { className: "model-pop-meta", children: [
                " ",
                "· since ",
                ie(l.alert.start),
                ", ",
                At(l.alert.start)
              ] }),
              l.alert.end && /* @__PURE__ */ o.jsxs("span", { className: "model-pop-meta", children: [
                " ",
                "· until ",
                ie(l.alert.end),
                ", ",
                At(l.alert.end)
              ] })
            ] })
          ] }, k))
        ]
      }
    ),
    /* @__PURE__ */ o.jsxs("p", { className: "model-hint", children: [
      C ? /* @__PURE__ */ o.jsx(o.Fragment, { children: "Drag to look around and zoom with the buttons or a pinch; click a line above to go to it. The legend in the corner explains the signs." }) : d ? "The TTC alerts could not be reached; the trains run as usual. Trying again in a minute." : "Asking the TTC…",
      (i == null ? void 0 : i.stale) && " The TTC has not answered for a while, so this may be out of date.",
      " ",
      /* @__PURE__ */ o.jsx("a", { href: "https://www.ttc.ca/service-alerts", target: "_blank", rel: "noopener noreferrer", children: "All TTC alerts" })
    ] })
  ] });
}
function An(n) {
  const s = document.createElement("div");
  s.className = "season-root cf-toronto cf-ttc", s.dataset.theme = "dark", n.append(s);
  const e = ge(s);
  return e.render(
    /* @__PURE__ */ o.jsx("div", { className: "model-wrap", children: /* @__PURE__ */ o.jsx(wn, { dark: !0 }) })
  ), () => {
    e.unmount(), s.remove();
  };
}
export {
  An as mount
};
