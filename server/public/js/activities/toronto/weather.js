import { j as t, r as A, c as $e } from "./campfire-C2P1RHvB.js";
import { c as Me, d as Ae, u as ve, e as ke, L as Le } from "./astro-Bg7-w6bt.js";
import { r as it, u as Ne, c as At } from "./rng-31lWbzks.js";
const _t = 43.7069, Et = -79.3985;
function Se(e, a, s) {
  return e >= 95 ? "storm" : e >= 71 && e <= 77 || e === 85 || e === 86 || s > 0.05 ? "snow" : e >= 61 && e <= 67 || e >= 80 && e <= 82 ? "rain" : e >= 51 && e <= 57 ? "drizzle" : e === 45 || e === 48 ? "fog" : a > 0.2 ? "rain" : e >= 2 ? "cloudy" : "clear";
}
const re = (e, a, s) => new Date(Date.parse(`${e}T00:00:00Z`) + a * 6e4 - s * 1e3);
function _e(e, a) {
  return { alt: (c) => Ae(re(e, c, a), _t, Et).altitude, moonAt: (c) => Me(re(e, c, a), _t, Et) };
}
const Ee = `https://api.open-meteo.com/v1/forecast?latitude=${_t}&longitude=${Et}&hourly=temperature_2m,apparent_temperature,precipitation,snowfall,snow_depth,weather_code,cloud_cover,wind_speed_10m,uv_index&daily=sunrise,sunset,temperature_2m_max,temperature_2m_min&forecast_days=1&timezone=America%2FToronto`, ie = (e) => Number(e.slice(11, 13)) * 60 + Number(e.slice(14, 16));
function Re(e, a, s, x, c) {
  const { alt: n, moonAt: o } = _e(e, a), f = s.map((d, i) => ({
    ...d,
    hour: i,
    sky: Se(d.code, d.precip, d.snowfall),
    sunAlt: n(i * 60 + 30),
    moonAlt: o(i * 60 + 30).altitude
  }));
  let u = 6 * 60, w = 18 * 60;
  for (let d = 1; d < 24 * 60; d += 2) {
    const i = n(d - 2), p = n(d);
    i < -0.833 && p >= -0.833 && (u = d), i >= -0.833 && p < -0.833 && (w = d);
  }
  const g = o(12 * 60);
  return {
    date: e,
    hours: f,
    sunrise: u,
    sunset: w,
    hi: x ?? Math.max(...f.map((d) => d.temp)),
    lo: c ?? Math.min(...f.map((d) => d.temp)),
    moonLit: g.fraction,
    waxing: g.phase < 0.5
  };
}
const Oe = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${_t}&longitude=${Et}&hourly=us_aqi&forecast_days=1&timezone=America%2FToronto`;
async function Te(e) {
  var u;
  const [a, s] = await Promise.all([
    fetch(Ee, { signal: e }),
    // the air quality is a nice-to-have: the street still shows without it
    fetch(Oe, { signal: e }).then((w) => w.ok ? w.json() : null).catch(() => null)
  ]);
  if (!a.ok) throw new Error(`Open-Meteo answered ${a.status}`);
  const x = await a.json(), c = ((u = s == null ? void 0 : s.hourly) == null ? void 0 : u.us_aqi) ?? [], n = x.hourly, o = n.time[0].slice(0, 10), f = Re(
    o,
    x.utc_offset_seconds,
    n.time.slice(0, 24).map((w, g) => ({
      temp: n.temperature_2m[g],
      feels: n.apparent_temperature[g],
      precip: n.precipitation[g] ?? 0,
      snowfall: n.snowfall[g] ?? 0,
      snowDepth: n.snow_depth[g] ?? 0,
      cloud: n.cloud_cover[g] ?? 0,
      wind: n.wind_speed_10m[g] ?? 0,
      code: n.weather_code[g] ?? 0,
      uv: n.uv_index[g] ?? 0,
      aqi: c[g] ?? null
    })),
    x.daily.temperature_2m_max[0],
    x.daily.temperature_2m_min[0]
  );
  return x.daily.sunrise[0] && (f.sunrise = ie(x.daily.sunrise[0])), x.daily.sunset[0] && (f.sunset = ie(x.daily.sunset[0])), f;
}
function K(e, a, s) {
  const x = Math.max(0, Math.min(23, a / 60 - 0.5)), c = Math.floor(x), n = Math.min(23, c + 1), o = e.hours[c][s], f = e.hours[n][s];
  return o + (f - o) * (x - c);
}
const b = (e, a) => e.hours[Math.max(0, Math.min(23, Math.floor(a / 60)))], xt = (e) => e < 3 ? "low" : e < 6 ? "moderate" : e < 8 ? "high" : e < 11 ? "veryHigh" : "extreme", vt = { low: "#4caf50", moderate: "#e8c62a", high: "#f28c28", veryHigh: "#d8342c", extreme: "#8e44ad" }, ft = (e) => e <= 50 ? "good" : e <= 100 ? "moderate" : e <= 150 ? "sensitive" : e <= 200 ? "unhealthy" : e <= 300 ? "veryUnhealthy" : "hazardous", kt = {
  good: "#4caf50",
  moderate: "#e8c62a",
  sensitive: "#f28c28",
  unhealthy: "#d8342c",
  veryUnhealthy: "#8e44ad",
  hazardous: "#7a1f2b"
};
function Ie(e, a) {
  return (e.sky === "rain" || e.sky === "drizzle" || e.sky === "storm") && e.temp > 1 ? "rain" : e.sky === "snow" || e.feels < 4 ? "winter" : a && e.hour >= 8 && e.hour < 19 ? "hike" : e.feels < 18 ? "office" : "summer";
}
const Ce = (e) => [0, 6].includes((/* @__PURE__ */ new Date(`${e}T12:00:00Z`)).getUTCDay()), We = (e) => e.uv >= 6 && e.sky !== "rain" && e.sky !== "drizzle" && e.sky !== "storm" && e.sky !== "snow", Be = (e) => (e.aqi ?? 0) > 150, he = 60, xe = 120, Dt = 112, W = "#eac2a0", He = "#1b1714", Fe = {
  // a grey raincoat, hood up, over dark trousers and rubber boots
  rain: { coat: "#8a9098", hem: 92, sleeve: "#8a9098", legs: "#2a3040", shoes: "#2e3238", boots: 20, hands: W, pack: "#3f6b5a" },
  winter: { coat: "#2c3e66", hem: 96, sleeve: "#2c3e66", legs: "#26262c", shoes: "#5a3a26", boots: 18, hands: "#3a3a40", pack: "#3f6b5a" },
  // business casual: a navy blazer over a white blouse, grey trousers, loafers
  office: { coat: "#3a4256", hem: 76, sleeve: "#3a4256", legs: "#5a5e68", shoes: "#2a1e18", hands: W, pack: "#3f6b5a" },
  // in the warm: a short-sleeved blouse and tailored trousers
  summer: { coat: "#f1ece2", hem: 74, sleeve: W, legs: "#4a5262", shoes: "#2a1e18", hands: W, pack: "#3f6b5a" },
  // hiking: a teal shell, khaki trail trousers, proper boots and a bigger pack
  hike: { coat: "#2f7d74", hem: 78, sleeve: "#2f7d74", legs: "#7a7458", shoes: "#6a4a2a", boots: 12, hands: W, pack: "#d0642a", big: !0 }
}, De = [
  { leg: 24, bob: 0 },
  { leg: 2, bob: -1.6 },
  { leg: -24, bob: 0 },
  { leg: -2, bob: -1.6 }
];
function Ze({ outfit: e, frame: a, shades: s, hat: x, mask: c }) {
  const n = Fe[e], o = De[a % 4], f = { x: 30, y: 80 + o.bob }, u = { x: 31, y: 50 + o.bob }, w = (p, k) => /* @__PURE__ */ t.jsxs("g", { transform: `rotate(${-p} ${f.x} ${f.y})`, opacity: k ? 0.82 : 1, children: [
    /* @__PURE__ */ t.jsx("rect", { x: f.x - 3.5, y: f.y, width: 7, height: 36, rx: 3, fill: n.legs }),
    n.boots && /* @__PURE__ */ t.jsx("rect", { x: f.x - 4, y: f.y + 36 - n.boots, width: 8, height: n.boots, rx: 2, fill: n.shoes }),
    /* @__PURE__ */ t.jsx("rect", { x: f.x - 4, y: f.y + 33, width: 13, height: 6, rx: 2.5, fill: n.shoes })
  ] }), g = (p, k) => /* @__PURE__ */ t.jsxs("g", { transform: `rotate(${-p} ${u.x} ${u.y})`, opacity: k ? 0.82 : 1, children: [
    /* @__PURE__ */ t.jsx("rect", { x: u.x - 3.5, y: u.y, width: 7, height: n.sleeve === W ? 8 : 26, rx: 3, fill: n.coat }),
    n.sleeve === W && /* @__PURE__ */ t.jsx("rect", { x: u.x - 3, y: u.y + 7, width: 6, height: 19, rx: 3, fill: W }),
    /* @__PURE__ */ t.jsx("circle", { cx: u.x, cy: u.y + 27, r: 3.6, fill: n.hands })
  ] }), d = 46 + o.bob, i = { x: 32, y: 30 + o.bob };
  return /* @__PURE__ */ t.jsxs("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox: `0 0 ${he} ${xe}`, children: [
    w(-o.leg, !0),
    g(o.leg * 0.8, !0),
    /* @__PURE__ */ t.jsx("path", { d: `M22,${d + 4} Q23,${d - 2} 30,${d - 2} Q38,${d - 2} 39,${d + 4} L41,${n.hem + o.bob} L20,${n.hem + o.bob} Z`, fill: n.coat }),
    n.skirt && /* @__PURE__ */ t.jsx("path", { d: `M21,${68 + o.bob} L40,${68 + o.bob} L43,${86 + o.bob} L18,${86 + o.bob} Z`, fill: n.skirt }),
    e === "office" && /* @__PURE__ */ t.jsxs("g", { children: [
      /* @__PURE__ */ t.jsx("path", { d: `M33,${d - 1} L38,${d + 1} L35,${d + 14} Z`, fill: "#f4f1ea" }),
      /* @__PURE__ */ t.jsx("path", { d: `M34,${d} L36,${d + 16}`, stroke: "#2a3040", strokeWidth: 1.2 }),
      /* @__PURE__ */ t.jsx("rect", { x: 20, y: n.hem - 1 + o.bob, width: 21, height: 1.5, fill: "#2a3040" })
    ] }),
    e === "summer" && /* @__PURE__ */ t.jsx("rect", { x: 20, y: n.hem - 2 + o.bob, width: 21, height: 2, fill: "#3a4052" }),
    e === "hike" && /* @__PURE__ */ t.jsxs("g", { children: [
      /* @__PURE__ */ t.jsx("rect", { x: 35, y: d + 2, width: 1.2, height: n.hem - d - 4, fill: "#1f5a52" }),
      /* @__PURE__ */ t.jsx("rect", { x: 20, y: n.hem - 2 + o.bob, width: 21, height: 2.5, fill: "#5a5a40" })
    ] }),
    e === "winter" && [58, 68, 78, 88].map((p) => /* @__PURE__ */ t.jsx("rect", { x: 21, y: p + o.bob, width: 20, height: 1.5, fill: "#1e2b4a" }, p)),
    e === "rain" && /* @__PURE__ */ t.jsx("rect", { x: 34, y: d + 4, width: 1.5, height: n.hem - d - 6, fill: "#6a7078" }),
    n.big ? /* @__PURE__ */ t.jsxs("g", { children: [
      /* @__PURE__ */ t.jsx("rect", { x: 8, y: d - 4, width: 15, height: 34, rx: 5, fill: n.pack }),
      /* @__PURE__ */ t.jsx("rect", { x: 9, y: d + 12, width: 13, height: 2, fill: "#8a3a14" }),
      /* @__PURE__ */ t.jsx("rect", { x: 7, y: d - 6, width: 12, height: 5, rx: 2, fill: "#3a3a30" })
    ] }) : /* @__PURE__ */ t.jsxs("g", { children: [
      /* @__PURE__ */ t.jsx("rect", { x: 12, y: d + 3, width: 11, height: 24, rx: 4, fill: n.pack }),
      /* @__PURE__ */ t.jsx("rect", { x: 13, y: d + 14, width: 9, height: 2, fill: "#2c4d40" })
    ] }),
    /* @__PURE__ */ t.jsx("path", { d: `M21,${d + 2} Q27,${d + 1} 31,${d + 6}`, stroke: "#2c4d40", strokeWidth: 2, fill: "none" }),
    /* @__PURE__ */ t.jsx("rect", { x: 29, y: 39 + o.bob, width: 6, height: 7, fill: W }),
    /* @__PURE__ */ t.jsx("circle", { cx: i.x, cy: i.y, r: 10, fill: W }),
    /* @__PURE__ */ t.jsx("path", { d: `M${i.x + 9.4},${i.y - 1} q2.4,1.6 0.4,3.4`, fill: W }),
    /* @__PURE__ */ t.jsx(
      "path",
      {
        d: `M${i.x - 11},${i.y + 9} Q${i.x - 13},${i.y - 9} ${i.x - 2},${i.y - 12} Q${i.x + 9},${i.y - 13} ${i.x + 10},${i.y - 4} L${i.x + 3},${i.y - 4} Q${i.x - 2},${i.y - 2} ${i.x - 3},${i.y + 4} L${i.x - 4},${i.y + 10} Z`,
        fill: He
      }
    ),
    /* @__PURE__ */ t.jsx("circle", { cx: i.x + 4.5, cy: i.y - 0.5, r: 1.3, fill: "#2a1e18" }),
    /* @__PURE__ */ t.jsx("path", { d: `M${i.x + 6},${i.y + 5} q1.6,0.6 3,0`, stroke: "#b0786a", strokeWidth: 1, fill: "none" }),
    /* @__PURE__ */ t.jsx("rect", { x: i.x + 2, y: i.y - 3, width: 7, height: 4.6, rx: 1.4, fill: s ? "#15171a" : "none", stroke: "#2a2420", strokeWidth: 1.1 }),
    /* @__PURE__ */ t.jsx("path", { d: `M${i.x + 2},${i.y - 1.5} L${i.x - 4},${i.y - 1}`, stroke: "#2a2420", strokeWidth: 1 }),
    c && /* @__PURE__ */ t.jsxs("g", { children: [
      /* @__PURE__ */ t.jsx("path", { d: `M${i.x + 2},${i.y + 1} L${i.x + 11},${i.y + 1.5} Q${i.x + 11.5},${i.y + 7} ${i.x + 5},${i.y + 8.5} Q${i.x + 2},${i.y + 7} ${i.x + 2},${i.y + 1} Z`, fill: "#eef1f3" }),
      /* @__PURE__ */ t.jsx("path", { d: `M${i.x + 2},${i.y + 2} Q${i.x - 3},${i.y + 1} ${i.x - 3},${i.y + 4}`, stroke: "#d0d6da", strokeWidth: 1, fill: "none" })
    ] }),
    x && e !== "rain" && e !== "winter" && /* @__PURE__ */ t.jsxs("g", { children: [
      /* @__PURE__ */ t.jsx("ellipse", { cx: i.x, cy: i.y - 7, rx: 17, ry: 3.2, fill: "#d9b86a" }),
      /* @__PURE__ */ t.jsx("path", { d: `M${i.x - 8},${i.y - 7} Q${i.x - 8},${i.y - 17} ${i.x + 1},${i.y - 17} Q${i.x + 9},${i.y - 17} ${i.x + 8},${i.y - 7} Z`, fill: "#e4c67a" }),
      /* @__PURE__ */ t.jsx("rect", { x: i.x - 8, y: i.y - 10, width: 16, height: 3, fill: "#8a5a3a" })
    ] }),
    e === "rain" && /* @__PURE__ */ t.jsx(
      "path",
      {
        d: `M${i.x - 12},${i.y + 11} Q${i.x - 15},${i.y - 13} ${i.x},${i.y - 14} Q${i.x + 12},${i.y - 14} ${i.x + 11},${i.y - 3} L${i.x + 7},${i.y - 6} Q${i.x - 2},${i.y - 8} ${i.x - 4},${i.y + 4} L${i.x - 5},${i.y + 13} Z`,
        fill: n.coat
      }
    ),
    e === "winter" && /* @__PURE__ */ t.jsxs("g", { children: [
      /* @__PURE__ */ t.jsx("path", { d: `M${i.x - 11},${i.y - 3} Q${i.x - 9},${i.y - 17} ${i.x + 1},${i.y - 16} Q${i.x + 11},${i.y - 15} ${i.x + 10},${i.y - 3} Z`, fill: "#e8dfcc" }),
      /* @__PURE__ */ t.jsx("rect", { x: i.x - 11, y: i.y - 5, width: 21, height: 4, rx: 1.5, fill: "#cbbf9f" }),
      /* @__PURE__ */ t.jsx("circle", { cx: i.x - 1, cy: i.y - 18, r: 4, fill: "#e8dfcc" }),
      /* @__PURE__ */ t.jsx("rect", { x: 25, y: 41 + o.bob, width: 14, height: 6, rx: 2, fill: "#b8352f" }),
      /* @__PURE__ */ t.jsx("rect", { x: 25, y: 45 + o.bob, width: 5, height: 14, rx: 2, fill: "#b8352f" })
    ] }),
    w(o.leg, !1),
    g(-o.leg * 0.8, !1)
  ] });
}
const fe = 40, de = 24, ze = 40;
function Ue({ frame: e }) {
  const a = e % 2 ? -1 : 0, s = Array.from({ length: 11 }, (x, c) => {
    const n = Math.PI * (0.95 + c / 10 * 0.9), o = 18 + Math.cos(n) * 11, f = 15 + a + Math.sin(n) * 9, u = 18 + Math.cos(n - 0.25) * 16, w = 15 + a + Math.sin(n - 0.25) * 13;
    return /* @__PURE__ */ t.jsx("path", { d: `M${o - 2},${f} L${u},${w} L${o + 2},${f + 1} Z`, fill: c % 2 ? "#8e2f20" : "#a83a26" }, c);
  });
  return /* @__PURE__ */ t.jsxs("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox: `0 0 ${fe} ${de}`, children: [
    [8, 13, 21, 26].map((x, c) => /* @__PURE__ */ t.jsx("rect", { x: x + ((c + e) % 2 ? 1.5 : -1.5), y: 19 + a, width: 3, height: 4 - a, rx: 1, fill: "#5a2a20" }, x)),
    /* @__PURE__ */ t.jsx("ellipse", { cx: 18, cy: 15 + a, rx: 13, ry: 9, fill: "#b5442c" }),
    s,
    /* @__PURE__ */ t.jsx("path", { d: `M26,${10 + a} Q33,${11 + a} 37,${16 + a} Q33,${20 + a} 26,${20 + a} Z`, fill: "#e8c9a8" }),
    /* @__PURE__ */ t.jsx("circle", { cx: 37.2, cy: 16 + a, r: 1.6, fill: "#1b1714" }),
    /* @__PURE__ */ t.jsx("circle", { cx: 30, cy: 13.5 + a, r: 1.2, fill: "#1b1714" }),
    /* @__PURE__ */ t.jsx("ellipse", { cx: 27, cy: 10 + a, rx: 2, ry: 1.6, fill: "#c88a6a" })
  ] });
}
const Rt = 400, zt = 112, qe = 256, dt = Rt / zt * qe;
function Ge() {
  const e = "#ffd88a", a = Rt - 12, s = [
    [40, 74],
    [78, 112],
    [158, 192],
    [196, 230],
    [234, 268],
    [272, 306]
  ];
  return /* @__PURE__ */ t.jsxs("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox: `0 0 ${Rt} ${zt}`, children: [
    /* @__PURE__ */ t.jsx("rect", { x: 60, y: 8, width: 110, height: 10, rx: 4, fill: "#d8dadc" }),
    /* @__PURE__ */ t.jsx("rect", { x: 200, y: 10, width: 60, height: 8, rx: 3, fill: "#d0d2d4" }),
    /* @__PURE__ */ t.jsx("path", { d: `M12,18 L${a - 14},18 Q${a},18 ${a},34 L${a},96 L12,96 Q8,96 8,90 L8,24 Q8,18 12,18 Z`, fill: "#f2f2f0" }),
    /* @__PURE__ */ t.jsx("rect", { x: 14, y: 30, width: a - 20, height: 36, rx: 4, fill: "#1b1d22" }),
    s.map(([x, c]) => /* @__PURE__ */ t.jsx("rect", { x, y: 33, width: c - x, height: 30, rx: 2, fill: e, opacity: 0.9 }, x)),
    /* @__PURE__ */ t.jsx("path", { d: `M${a - 22},30 L${a - 2},30 L${a - 2},74 L${a - 22},74 Z`, fill: "#1b1d22" }),
    /* @__PURE__ */ t.jsx("path", { d: `M${a - 19},34 L${a - 5},34 L${a - 5},70 L${a - 19},70 Z`, fill: e, opacity: 0.75 }),
    /* @__PURE__ */ t.jsx("rect", { x: a - 52, y: 21, width: 46, height: 8, rx: 1.5, fill: "#111" }),
    /* @__PURE__ */ t.jsx("rect", { x: a - 50, y: 23, width: 42, height: 4, fill: "#f2a43a", opacity: 0.9 }),
    [a - 52, 118].map((x) => /* @__PURE__ */ t.jsxs("g", { children: [
      /* @__PURE__ */ t.jsx("rect", { x, y: 32, width: 34, height: 64, fill: "#2a2e34" }),
      /* @__PURE__ */ t.jsx("rect", { x: x + 3, y: 35, width: 13, height: 58, fill: e, opacity: 0.7 }),
      /* @__PURE__ */ t.jsx("rect", { x: x + 18, y: 35, width: 13, height: 58, fill: e, opacity: 0.7 })
    ] }, x)),
    /* @__PURE__ */ t.jsx("rect", { x: 8, y: 76, width: a - 8, height: 12, fill: "#da251d" }),
    /* @__PURE__ */ t.jsx("rect", { x: 8, y: 88, width: a - 8, height: 8, fill: "#2a2a2a" }),
    /* @__PURE__ */ t.jsx("rect", { x: a - 8, y: 80, width: 8, height: 6, rx: 2, fill: "#fff6c8" }),
    /* @__PURE__ */ t.jsx("rect", { x: 8, y: 78, width: 5, height: 8, rx: 1, fill: "#ff4030" }),
    [64, 300].map((x) => /* @__PURE__ */ t.jsxs("g", { children: [
      /* @__PURE__ */ t.jsx("path", { d: `M${x - 22},96 A22,22 0 0 1 ${x + 22},96 Z`, fill: "#2a2a2a" }),
      /* @__PURE__ */ t.jsx("circle", { cx: x, cy: 98, r: 14, fill: "#151515" }),
      /* @__PURE__ */ t.jsx("circle", { cx: x, cy: 98, r: 6, fill: "#8a8e94" })
    ] }, x))
  ] });
}
const j = 2880, v = 900, Qe = j / 24, l = 700, ut = 772, I = 806, et = 456, st = 20, V = (e) => e / 1440 * j, Pe = (e) => e / j * 1440, O = (e) => [parseInt(e.slice(1, 3), 16), parseInt(e.slice(3, 5), 16), parseInt(e.slice(5, 7), 16)], rt = (e) => `rgb(${e.map((a) => Math.round(Math.max(0, Math.min(255, a)))).join(",")})`, Y = (e, a, s) => [e[0] + (a[0] - e[0]) * s, e[1] + (a[1] - e[1]) * s, e[2] + (a[2] - e[2]) * s], J = (e, a = 0, s = 1) => Math.max(a, Math.min(s, e)), X = (e) => J((e + 7) / 15);
function Zt(e, a, s) {
  const x = [O("#060a1a"), O("#16204a")], c = [O("#26346c"), O("#e0845a")], n = [O("#4a6fb0"), O("#f3b27a")], o = [O("#3f84d2"), O("#a8d4f4")], f = (p, k, r) => [Y(p[0], k[0], r), Y(p[1], k[1], r)];
  let u;
  e < -10 ? u = x : e < -2 ? u = f(x, c, (e + 10) / 8) : e < 6 ? u = f(c, n, (e + 2) / 8) : e < 16 ? u = f(n, o, (e - 6) / 10) : u = o;
  const w = X(e), g = [Y(O("#15181f"), O("#8a95a2"), w), Y(O("#20242c"), O("#b8bfc7"), w)], d = J(a / 100 * 0.85 + Math.min(0.15, s * 0.1));
  u = f(u, g, d);
  const i = 1 - Math.min(0.35, s * 0.12);
  return [u[0].map((p) => p * i), u[1].map((p) => p * i)];
}
const ae = [
  "CAFÉ",
  "BOOKS",
  "BLACKBIRD",
  "FLOWERS",
  "KINTON RAMEN",
  "PHARMACY",
  "RECORDS",
  "BUBBLE TEA",
  "TAILOR",
  "DELI",
  "DEATH IN VENICE",
  "OPTICAL",
  "SUSHI",
  "PIZZA",
  "CHEESE",
  "TEA HOUSE",
  "YARN",
  "BIKES",
  "NOODLES",
  "FRAMING",
  "DIM SUM",
  "HARDWARE"
], Ke = /* @__PURE__ */ new Set(["KINTON RAMEN", "DEATH IN VENICE", "BLACKBIRD"]), le = ["#8e4a3a", "#a35a44", "#7a5446", "#b8a58a", "#5e6b72", "#8a6f5a", "#9a4f3f", "#c2b195", "#6d4c41"], ne = ["#1f3a5f", "#2f5d3a", "#7a1f2b", "#2b2b2b", "#5a3a7a", "#8a5a1f", "#1f5a5a"], oe = [["#2f6b4a", "#e9e2d0"], ["#8a2a2a", "#e9e2d0"], ["#1f4a7a", "#e9e2d0"], ["#c08a2a", "#3a2a1a"], ["#5a2a5a", "#e9e2d0"]];
function ue() {
  const e = it(4417), a = [
    { x: 760, w: 120, street: "SOUDAN AVE" },
    { x: 1600, w: 150, street: "EGLINTON AVE E" },
    { x: 2380, w: 120, street: "ROEHAMPTON AVE" }
  ], s = [];
  let x = 0, c = -20;
  for (; c < j + 20; ) {
    const u = a.find((i) => c >= i.x - 30 && c < i.x + i.w);
    if (u) {
      c = u.x + u.w;
      continue;
    }
    const w = a.find((i) => i.x > c);
    let g = 150 + Math.floor(e() * 110);
    if (w && c + g > w.x && (g = w.x - c), g < 70) {
      c += g;
      continue;
    }
    const d = c >= 1750 && c < 1900 && !s.some((i) => i.station);
    s.push({
      x: c,
      w: g,
      h: d ? 170 : 300 + Math.floor(e() * 200),
      facade: le[Math.floor(e() * le.length)],
      shop: d ? void 0 : ae[x++ % ae.length],
      sign: ne[Math.floor(e() * ne.length)],
      awning: e() < 0.55 ? oe[Math.floor(e() * oe.length)] : void 0,
      station: d,
      seed: Math.floor(e() * 1e9)
    }), c += g;
  }
  const n = (u, w, g, d) => {
    const i = s.filter((p) => !p.station && !p.fav && p.w >= g).sort((p, k) => Math.abs(p.x + p.w / 2 - w) - Math.abs(k.x + k.w / 2 - w))[0];
    i && Object.assign(i, { fav: u, ...d });
  };
  n("gouter", 1060, 150, { shop: "Goûter", facade: "#ece0cf", sign: "#4a2e2a", awning: ["#e3a0b0", "#f7efe6"], h: 330 }), n("fiesta", 1380, 190, { shop: "FIESTA FARMS", facade: "#d9cdb5", sign: "#c0302a", awning: void 0, h: 300 }), n("ambrosia", 2180, 150, { shop: "AMBROSIA", facade: "#6d5a48", sign: "#2f6b3a", awning: ["#2f6b3a", "#e9e2d0"] });
  const o = a[a.length - 1], f = s.find((u) => u.x === o.x + o.w && !u.fav && !u.station);
  return f && Object.assign(f, { fav: "burgershack", shop: "THE BURGER SHACK", h: 250, awning: void 0, facade: "#b0643c" }), { buildings: s, corners: a };
}
const be = [540, 1290, 2560], Ve = 990, St = 1915, Je = 2700, C = 1180;
function Ye() {
  const e = it(1793), a = Array.from({ length: 34 }, (x, c) => ({ x: c * 86 + e() * 40, w: 40 + e() * 46, h: 120 + e() * 170 })), s = 96;
  return /* @__PURE__ */ t.jsxs("g", { opacity: 0.72, children: [
    a.map((x, c) => /* @__PURE__ */ t.jsx("rect", { x: x.x, y: l - 110 - x.h, width: x.w, height: x.h + 110, fill: c % 3 ? "#7c8b9a" : "#6f7e8e" }, c)),
    /* @__PURE__ */ t.jsx("path", { d: `M${C - 16},${l - 110} L${C - 5},${s + 250} L${C + 5},${s + 250} L${C + 16},${l - 110} Z`, fill: "#7a8796" }),
    /* @__PURE__ */ t.jsx("rect", { x: C - 4, y: s + 120, width: 8, height: 140, fill: "#7a8796" }),
    /* @__PURE__ */ t.jsx("ellipse", { cx: C, cy: s + 250, rx: 26, ry: 9, fill: "#6a7787" }),
    /* @__PURE__ */ t.jsx("rect", { x: C - 22, y: s + 234, width: 44, height: 14, rx: 6, fill: "#7a8796" }),
    /* @__PURE__ */ t.jsx("ellipse", { cx: C, cy: s + 132, rx: 9, ry: 5, fill: "#6a7787" }),
    /* @__PURE__ */ t.jsx("rect", { x: C - 1.5, y: s, width: 3, height: 130, fill: "#8794a3" })
  ] });
}
function Xe({ x: e }) {
  return /* @__PURE__ */ t.jsxs("g", { children: [
    /* @__PURE__ */ t.jsx("rect", { x: e, y: l - 22, width: 24, height: 36, rx: 3, fill: "#2e7d32" }),
    /* @__PURE__ */ t.jsx("rect", { x: e - 2, y: l - 26, width: 28, height: 6, rx: 2, fill: "#245f27" }),
    /* @__PURE__ */ t.jsx("rect", { x: e + 28, y: l - 22, width: 24, height: 36, rx: 3, fill: "#1f5fa8" }),
    /* @__PURE__ */ t.jsx("rect", { x: e + 26, y: l - 26, width: 28, height: 6, rx: 2, fill: "#184a84" }),
    /* @__PURE__ */ t.jsx("circle", { cx: e + 5, cy: l + 15, r: 3, fill: "#222" }),
    /* @__PURE__ */ t.jsx("circle", { cx: e + 33, cy: l + 15, r: 3, fill: "#222" })
  ] });
}
function ts({ x: e }) {
  return /* @__PURE__ */ t.jsxs("g", { children: [
    /* @__PURE__ */ t.jsx("path", { d: `M${e + 4},${l - 26} Q${e - 10},${l - 34} ${e - 14},${l - 20}`, stroke: "#6a6a6a", strokeWidth: 7, fill: "none", strokeLinecap: "round" }),
    [-12, -7].map((a) => /* @__PURE__ */ t.jsx("circle", { cx: e + a, cy: l - 26 + (a === -12 ? 4 : 0), r: 3.4, fill: "#2a2a2a" }, a)),
    /* @__PURE__ */ t.jsx("ellipse", { cx: e + 12, cy: l - 32, rx: 13, ry: 9, fill: "#7a7a7a" }),
    /* @__PURE__ */ t.jsx("circle", { cx: e + 24, cy: l - 38, r: 8, fill: "#8a8a8a" }),
    /* @__PURE__ */ t.jsx("path", { d: `M${e + 18},${l - 46} l2,-6 l4,5 Z M${e + 26},${l - 46} l3,-6 l3,6 Z`, fill: "#6a6a6a" }),
    /* @__PURE__ */ t.jsx("rect", { x: e + 19, y: l - 41, width: 13, height: 4, rx: 2, fill: "#1b1b1b" }),
    /* @__PURE__ */ t.jsx("circle", { cx: e + 28, cy: l - 39, r: 1.3, fill: "#f4e6a0" }),
    /* @__PURE__ */ t.jsx("circle", { cx: e + 33, cy: l - 36, r: 1.6, fill: "#1b1b1b" }),
    /* @__PURE__ */ t.jsx("rect", { x: e + 22, y: l - 26, width: 4, height: 6, fill: "#5a5a5a" })
  ] });
}
function es({ x: e }) {
  return /* @__PURE__ */ t.jsxs("g", { children: [
    /* @__PURE__ */ t.jsx("rect", { x: e, y: l - 30, width: 30, height: 46, rx: 3, fill: "#c8102e" }),
    /* @__PURE__ */ t.jsx("path", { d: `M${e},${l - 28} Q${e + 15},${l - 46} ${e + 30},${l - 28} Z`, fill: "#c8102e" }),
    /* @__PURE__ */ t.jsx("rect", { x: e + 7, y: l - 22, width: 16, height: 3, fill: "#5a0a14" }),
    /* @__PURE__ */ t.jsx("rect", { x: e + 5, y: l - 4, width: 20, height: 9, fill: "#f4f4f4", opacity: 0.9 })
  ] });
}
function ss({ x: e }) {
  return /* @__PURE__ */ t.jsxs("g", { children: [
    /* @__PURE__ */ t.jsx("rect", { x: e - 2.5, y: l - 170, width: 5, height: 186, fill: "#6a6e74" }),
    /* @__PURE__ */ t.jsx("rect", { x: e - 22, y: l - 176, width: 44, height: 56, rx: 3, fill: "#f4f4f4", stroke: "#da251d", strokeWidth: 3 }),
    /* @__PURE__ */ t.jsx("rect", { x: e - 22, y: l - 176, width: 44, height: 18, fill: "#da251d" })
  ] });
}
function rs({ x: e }) {
  return /* @__PURE__ */ t.jsxs("g", { children: [
    /* @__PURE__ */ t.jsx("rect", { x: e - 6, y: l - 40, width: 8, height: 56, fill: "#3a3f46" }),
    /* @__PURE__ */ t.jsx("rect", { x: e - 10, y: l - 52, width: 16, height: 14, rx: 2, fill: "#6aa548" }),
    [0, 1, 2].map((a) => {
      const s = e + 14 + a * 50;
      return /* @__PURE__ */ t.jsxs("g", { children: [
        /* @__PURE__ */ t.jsx("rect", { x: s - 4, y: l + 6, width: 6, height: 10, fill: "#3a3f46" }),
        /* @__PURE__ */ t.jsx("circle", { cx: s + 6, cy: l + 2, r: 12, fill: "none", stroke: "#222", strokeWidth: 3 }),
        /* @__PURE__ */ t.jsx("circle", { cx: s + 40, cy: l + 2, r: 12, fill: "none", stroke: "#222", strokeWidth: 3 }),
        /* @__PURE__ */ t.jsx("path", { d: `M${s + 6},${l + 2} L${s + 20},${l - 14} L${s + 34},${l - 14} L${s + 40},${l + 2} M${s + 20},${l - 14} L${s + 22},${l + 2} L${s + 34},${l - 14}`, stroke: "#6aa548", strokeWidth: 4, fill: "none" }),
        /* @__PURE__ */ t.jsx("rect", { x: s + 2, y: l - 22, width: 12, height: 9, rx: 2, fill: "#6aa548" }),
        /* @__PURE__ */ t.jsx("path", { d: `M${s + 32},${l - 14} l2,-8 l6,0`, stroke: "#222", strokeWidth: 3, fill: "none" })
      ] }, a);
    })
  ] });
}
function is({ buildings: e }) {
  return /* @__PURE__ */ t.jsx("g", { children: e.map((a) => {
    if (a.fav === "gouter") {
      const s = a.x + a.w / 2 - 30;
      return /* @__PURE__ */ t.jsxs("g", { children: [
        /* @__PURE__ */ t.jsx("rect", { x: s - 4, y: l - 16, width: 6, height: 32, fill: "#3a2a22" }),
        /* @__PURE__ */ t.jsx("rect", { x: s + 54, y: l - 16, width: 6, height: 32, fill: "#3a2a22" }),
        /* @__PURE__ */ t.jsx("ellipse", { cx: s + 28, cy: l - 4, rx: 18, ry: 4, fill: "#3a2a22" }),
        /* @__PURE__ */ t.jsx("rect", { x: s + 26, y: l - 4, width: 4, height: 20, fill: "#3a2a22" }),
        /* @__PURE__ */ t.jsx("rect", { x: s + 22, y: l - 12, width: 8, height: 7, rx: 2, fill: "#f4f1ea" })
      ] }, "g");
    }
    if (a.fav === "burgershack") {
      const s = a.x + a.w * 0.55;
      return /* @__PURE__ */ t.jsxs("g", { children: [
        /* @__PURE__ */ t.jsx("rect", { x: s, y: l - 8, width: 64, height: 7, rx: 2, fill: "#8a5a32" }),
        /* @__PURE__ */ t.jsx("rect", { x: s, y: l - 22, width: 64, height: 6, rx: 2, fill: "#9a6a3a" }),
        /* @__PURE__ */ t.jsx("rect", { x: s + 4, y: l - 1, width: 4, height: 16, fill: "#3a2a22" }),
        /* @__PURE__ */ t.jsx("rect", { x: s + 56, y: l - 1, width: 4, height: 16, fill: "#3a2a22" })
      ] }, "bs");
    }
    if (a.fav === "fiesta") {
      const s = ["#c8302a", "#f0a030", "#6aa548", "#e8c62a", "#7a3a8a"];
      return /* @__PURE__ */ t.jsx("g", { children: [0, 1, 2, 3].map((x) => {
        const c = a.x + 18 + x * ((a.w - 40) / 4);
        return /* @__PURE__ */ t.jsxs("g", { children: [
          /* @__PURE__ */ t.jsx("rect", { x: c, y: l - 6, width: (a.w - 40) / 4 - 8, height: 22, fill: "#a07a4a" }),
          /* @__PURE__ */ t.jsx("rect", { x: c, y: l - 6, width: (a.w - 40) / 4 - 8, height: 3, fill: "#7a5a32" }),
          Array.from({ length: 6 }, (n, o) => /* @__PURE__ */ t.jsx("circle", { cx: c + 6 + o * (((a.w - 40) / 4 - 20) / 5), cy: l - 9, r: 5, fill: s[(x + o) % s.length] }, o))
        ] }, x);
      }) }, "f");
    }
    return null;
  }) });
}
function as({ day: e, month: a }) {
  const { buildings: s, corners: x } = ue(), c = it(99), n = Array.from({ length: j / st }, (r, y) => {
    const m = y * st, N = Pe(m + st / 2), _ = K(e, N, "sunAlt"), F = K(e, N, "cloud"), Z = K(e, N, "precip"), z = b(e, N), U = [0, 1, 2].map((D) => e.hours[Math.max(0, z.hour - D)]), R = J(Math.max(...U.map((D) => D.sky === "snow" ? 0 : D.precip)) / 1.5), at = J(K(e, N, "snowDepth") / 0.03), lt = K(e, N, "temp"), nt = at < 0.2 && lt <= 0.5 && X(_) < 0.7 ? J((1 - lt) / 3, 0.25, 0.6) : 0, yt = K(e, N, "aqi") || 0, gt = K(e, N, "uv");
    return { x: m, m: N, alt: _, cloud: F, precip: Z, L: X(_), wet: R, snow: at, frost: nt, aqi: yt, uv: gt, fog: [-50, -25, 0, 25, 50].filter((D) => b(e, N + D).sky === "fog").length / 5, hour: z };
  }), o = (r) => n[Math.max(0, Math.min(n.length - 1, Math.floor(r / st)))], f = s.flatMap((r) => [r.x, r.x + r.w]).filter((r) => !x.some((y) => r > y.x - 40 && r < y.x + y.w + 40)), u = [
    ...new Set(
      Array.from({ length: 12 }, (r, y) => 250 + y * 240).filter((r) => !x.some((y) => r > y.x - 20 && r < y.x + y.w + 20)).map((r) => f.reduce((y, m) => Math.abs(m - r) < Math.abs(y - r) ? m : y, f[0]))
    )
  ], w = be.map((r) => {
    const y = s.find((m) => m.fav && r > m.x - 60 && r < m.x + m.w);
    return y ? y.x + y.w + 10 : r;
  }), g = (r, y) => /* @__PURE__ */ t.jsx("linearGradient", { id: r, x1: "0", y1: "0", x2: "1", y2: "0", children: n.map((m, N) => {
    const [_, F] = y(m);
    return /* @__PURE__ */ t.jsx("stop", { offset: (m.x + st / 2) / j, stopColor: _, stopOpacity: F }, N);
  }) }), d = a <= 2 || a === 11 ? null : a <= 4 ? ["#9cc76a", "#f2c6d4"] : a <= 7 ? ["#4e8a3a", "#6aa548"] : a <= 9 ? ["#d98a2a", "#c4522a"] : ["#b8742a", "#8a5a2a"], i = e.hours.reduce((r, y) => y.sunAlt > r.sunAlt ? y : r), p = e.hours.filter((r) => X(r.sunAlt) < 0.15 && r.moonAlt > 8), k = p.length ? p.reduce((r, y) => y.moonAlt > r.moonAlt ? y : r) : null;
  return /* @__PURE__ */ t.jsxs("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox: `0 0 ${j} ${v}`, preserveAspectRatio: "none", children: [
    /* @__PURE__ */ t.jsxs("defs", { children: [
      g("skyTop", (r) => [rt(Zt(r.alt, r.cloud, r.precip)[0]), 1]),
      g("skyLow", (r) => [rt(Zt(r.alt, r.cloud, r.precip)[1]), 1]),
      g("night", (r) => ["#0a1030", (1 - r.L) * 0.55]),
      g("dim", (r) => ["#2a3040", r.L > 0.2 && (r.cloud > 60 || r.precip > 0.2) ? Math.min(0.28, (r.cloud - 60) / 160 + r.precip * 0.05) : 0]),
      g("wet", (r) => ["#1a2230", r.wet * 0.35]),
      g("frost", (r) => ["#dfeefa", r.frost]),
      g("snow", (r) => ["#f4f7fb", r.snow > 0.05 ? 0.5 + r.snow * 0.5 : 0]),
      g("fog", (r) => ["#d8dde2", r.fog * 0.42]),
      g("haze", (r) => ["#b89a62", J((r.aqi - 50) / 200) * 0.5]),
      g("glare", (r) => ["#fff4c4", J((r.uv - 5) / 6) * 0.35 * r.L]),
      /* @__PURE__ */ t.jsxs("linearGradient", { id: "fadeDown", x1: "0", y1: "0", x2: "0", y2: "1", children: [
        /* @__PURE__ */ t.jsx("stop", { offset: "0.15", stopColor: "#000" }),
        /* @__PURE__ */ t.jsx("stop", { offset: "1", stopColor: "#fff" })
      ] }),
      /* @__PURE__ */ t.jsxs("g", { id: "fgArt", children: [
        ye(s, x).map((r, y) => /* @__PURE__ */ t.jsx(cs, { x: r, leaves: d, seed: y }, `t${y}`)),
        u.map((r) => /* @__PURE__ */ t.jsxs("g", { children: [
          /* @__PURE__ */ t.jsx("rect", { x: r - 3, y: et, width: 6, height: l + 14 - et, fill: "#2c3036" }),
          /* @__PURE__ */ t.jsx("path", { d: `M${r},${et + 5} q24,-10 40,4`, stroke: "#2c3036", strokeWidth: 5, fill: "none" }),
          /* @__PURE__ */ t.jsx("rect", { x: r + 30, y: et + 6, width: 22, height: 9, rx: 3, fill: "#3a3f46" })
        ] }, `l${r}`)),
        x.filter(ge).map((r) => /* @__PURE__ */ t.jsx(hs, { x: r.x - 14 }, `s${r.street}`))
      ] }),
      /* @__PURE__ */ t.jsx("filter", { id: "whiten", x: "0", y: "0", width: "1", height: "1", children: /* @__PURE__ */ t.jsx("feColorMatrix", { type: "matrix", values: "0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1 0" }) }),
      /* @__PURE__ */ t.jsx("mask", { id: "fgMask", maskUnits: "userSpaceOnUse", x: 0, y: 0, width: j, height: v, children: /* @__PURE__ */ t.jsx("use", { href: "#fgArt", filter: "url(#whiten)" }) }),
      /* @__PURE__ */ t.jsx("mask", { id: "toHorizon", children: /* @__PURE__ */ t.jsx("rect", { x: 0, y: 0, width: j, height: I, fill: "url(#fadeDown)" }) }),
      /* @__PURE__ */ t.jsxs("radialGradient", { id: "glow", children: [
        /* @__PURE__ */ t.jsx("stop", { offset: "0", stopColor: "#ffd88a", stopOpacity: 0.55 }),
        /* @__PURE__ */ t.jsx("stop", { offset: "1", stopColor: "#ffd88a", stopOpacity: 0 })
      ] }),
      /* @__PURE__ */ t.jsxs("radialGradient", { id: "sunglow", children: [
        /* @__PURE__ */ t.jsx("stop", { offset: "0", stopColor: "#fff6c8", stopOpacity: 0.7 }),
        /* @__PURE__ */ t.jsx("stop", { offset: "1", stopColor: "#fff6c8", stopOpacity: 0 })
      ] })
    ] }),
    /* @__PURE__ */ t.jsx("rect", { x: 0, y: 0, width: j, height: I, fill: "url(#skyTop)" }),
    /* @__PURE__ */ t.jsx("rect", { x: 0, y: 0, width: j, height: I, fill: "url(#skyLow)", mask: "url(#toHorizon)" }),
    Array.from({ length: 260 }, (r, y) => {
      const m = c() * j, N = c() * 420, _ = o(m), F = (1 - _.L * 3) * (1 - _.cloud / 100);
      return F > 0.08 ? /* @__PURE__ */ t.jsx("rect", { x: m, y: N, width: 2.5, height: 2.5, fill: "#fff", opacity: Math.min(0.9, F * (0.4 + c() * 0.6)) }, y) : null;
    }),
    i.sunAlt > 2 && /* @__PURE__ */ t.jsxs("g", { opacity: 1 - i.cloud / 100 * 0.92, children: [
      /* @__PURE__ */ t.jsx("circle", { cx: V(i.hour * 60 + 30), cy: 560 - i.sunAlt * 8, r: 90, fill: "url(#sunglow)" }),
      /* @__PURE__ */ t.jsx("circle", { cx: V(i.hour * 60 + 30), cy: 560 - i.sunAlt * 8, r: 34, fill: "#fff1b0" })
    ] }),
    k && e.moonLit > 0.04 && /* @__PURE__ */ t.jsxs("g", { opacity: 1 - k.cloud / 100 * 0.9, children: [
      /* @__PURE__ */ t.jsx("circle", { cx: V(k.hour * 60 + 30), cy: 480 - k.moonAlt * 5, r: 24, fill: "#e8e6dc" }),
      e.moonLit < 0.97 && /* @__PURE__ */ t.jsx(
        "circle",
        {
          cx: V(k.hour * 60 + 30) + (e.waxing ? -1 : 1) * 48 * e.moonLit,
          cy: 480 - k.moonAlt * 5,
          r: 24,
          fill: rt(Zt(k.sunAlt, 0, 0)[0]),
          opacity: 0.92
        }
      )
    ] }),
    e.hours.map((r) => {
      const y = Math.round(r.cloud / 100 * 4), m = X(r.sunAlt), N = r.sky === "rain" || r.sky === "storm" || r.sky === "snow" ? 0.35 : r.sky === "drizzle" ? 0.2 : 0, _ = Y(Y(O("#2a2f3a"), O("#f4f6f8"), m), O("#5a606a"), N * Math.max(0.4, m));
      return Array.from({ length: y }, (F, Z) => {
        const z = V(r.hour * 60) + c() * Qe, U = 90 + c() * 260, R = 0.7 + c() * 0.7;
        return /* @__PURE__ */ t.jsxs("g", { opacity: 0.55 + r.cloud / 100 * 0.4, children: [
          /* @__PURE__ */ t.jsx("ellipse", { cx: z, cy: U, rx: 70 * R, ry: 24 * R, fill: rt(_) }),
          /* @__PURE__ */ t.jsx("ellipse", { cx: z - 30 * R, cy: U - 14 * R, rx: 36 * R, ry: 24 * R, fill: rt(_) }),
          /* @__PURE__ */ t.jsx("ellipse", { cx: z + 22 * R, cy: U - 20 * R, rx: 42 * R, ry: 30 * R, fill: rt(Y(_, [255, 255, 255], 0.12 * m)) })
        ] }, `c${r.hour}-${Z}`);
      });
    }),
    /* @__PURE__ */ t.jsx(Ye, {}),
    x.map((r) => /* @__PURE__ */ t.jsx("rect", { x: r.x, y: l - 120, width: r.w, height: 120, fill: "#56606a", opacity: 0.6 }, r.street)),
    s.map((r) => /* @__PURE__ */ t.jsx(ns, { b: r }, r.x)),
    /* @__PURE__ */ t.jsx("rect", { x: 0, y: l, width: j, height: I - l, fill: "#a9a59c" }),
    Array.from({ length: j / 64 }, (r, y) => /* @__PURE__ */ t.jsx("rect", { x: y * 64, y: l, width: 2, height: I - l, fill: "#8e8a82" }, `j${y}`)),
    x.map((r) => /* @__PURE__ */ t.jsxs("g", { children: [
      /* @__PURE__ */ t.jsx("rect", { x: r.x, y: l, width: r.w, height: I - l, fill: "#4a4c50" }),
      Array.from({ length: Math.floor(r.w / 22) }, (y, m) => /* @__PURE__ */ t.jsx("rect", { x: r.x + 6 + m * 22, y: l + 8, width: 11, height: I - l - 16, fill: "#e8e6de", opacity: 0.85 }, m))
    ] }, `x${r.street}`)),
    /* @__PURE__ */ t.jsx("rect", { x: 0, y: I, width: j, height: 12, fill: "#c4c0b6" }),
    /* @__PURE__ */ t.jsx("rect", { x: 0, y: I + 12, width: j, height: v - I - 12, fill: "#3a3c40" }),
    Array.from({ length: j / 120 }, (r, y) => /* @__PURE__ */ t.jsx("rect", { x: y * 120 + 20, y: 866, width: 60, height: 6, fill: "#e8d36a", opacity: 0.8 }, `d${y}`)),
    /* @__PURE__ */ t.jsx(is, { buildings: s }),
    w.map((r) => /* @__PURE__ */ t.jsx(Xe, { x: r }, `b${r}`)),
    /* @__PURE__ */ t.jsx(es, { x: Ve }),
    /* @__PURE__ */ t.jsx(ss, { x: St }),
    /* @__PURE__ */ t.jsx(rs, { x: Je }),
    /* @__PURE__ */ t.jsx("rect", { x: 0, y: 0, width: j, height: l, fill: "url(#glare)" }),
    /* @__PURE__ */ t.jsx("rect", { x: 0, y: 0, width: j, height: v, fill: "url(#night)" }),
    /* @__PURE__ */ t.jsx("rect", { x: 0, y: 0, width: j, height: v, fill: "url(#dim)" }),
    (() => {
      const r = o(C);
      return r.L > 0.5 ? null : /* @__PURE__ */ t.jsxs("g", { opacity: 1 - r.L * 2, children: [
        /* @__PURE__ */ t.jsx("circle", { cx: C, cy: 98, r: 4, fill: "#ff4030" }),
        /* @__PURE__ */ t.jsx("circle", { cx: C, cy: 98, r: 14, fill: "#ff4030", opacity: 0.25 }),
        /* @__PURE__ */ t.jsx("rect", { x: C - 20, y: 336, width: 40, height: 4, fill: "#d8a8ff", opacity: 0.7 })
      ] });
    })(),
    (() => {
      const r = w.find((y) => o(y).L < 0.25);
      return r === void 0 ? null : /* @__PURE__ */ t.jsx(ts, { x: r });
    })(),
    s.map((r) => /* @__PURE__ */ t.jsx(os, { b: r, at: o }, `w${r.x}`)),
    /* @__PURE__ */ t.jsx("use", { href: "#fgArt" }),
    /* @__PURE__ */ t.jsx("rect", { x: 0, y: 0, width: j, height: v, fill: "url(#night)", mask: "url(#fgMask)" }),
    /* @__PURE__ */ t.jsx("rect", { x: 0, y: 0, width: j, height: v, fill: "url(#dim)", mask: "url(#fgMask)" }),
    u.map((r) => {
      const y = o(r + 40);
      return y.L > 0.45 ? null : /* @__PURE__ */ t.jsxs("g", { opacity: 1 - y.L * 2, children: [
        /* @__PURE__ */ t.jsx("ellipse", { cx: r + 41, cy: l + 40, rx: 110, ry: 34, fill: "url(#glow)" }),
        /* @__PURE__ */ t.jsx("circle", { cx: r + 41, cy: et + 20, r: 46, fill: "url(#glow)" }),
        /* @__PURE__ */ t.jsx("rect", { x: r + 32, y: et + 14, width: 18, height: 4, fill: "#ffe7a8" })
      ] }, `g${r}`);
    }),
    /* @__PURE__ */ t.jsx("rect", { x: 0, y: l, width: j, height: v - l, fill: "url(#wet)" }),
    /* @__PURE__ */ t.jsx("rect", { x: 0, y: l, width: j, height: I + 12 - l, fill: "url(#frost)" }),
    /* @__PURE__ */ t.jsx("rect", { x: 0, y: l - 2, width: j, height: I + 12 - l, fill: "url(#snow)" }),
    n.map((r, y) => r.snow > 0.3 ? /* @__PURE__ */ t.jsx("rect", { x: r.x, y: I + 4, width: st, height: 14 * r.snow, rx: 4, fill: "#eef2f8" }, `sb${y}`) : null),
    Array.from({ length: 30 }, (r, y) => {
      const m = 40 + y * 97 + y % 3 * 13, N = o(m);
      return N.wet < 0.3 ? null : /* @__PURE__ */ t.jsx("ellipse", { cx: m, cy: l + 60 + y % 4 * 9, rx: 34, ry: 5, fill: N.L > 0.4 ? "#cfe0ef" : "#ffd88a", opacity: 0.35 * N.wet }, `pd${y}`);
    }),
    s.map((r) => {
      const y = o(r.x + r.w / 2);
      return y.snow < 0.1 ? null : /* @__PURE__ */ t.jsxs("g", { opacity: 0.6 + y.snow * 0.4, children: [
        /* @__PURE__ */ t.jsx("rect", { x: r.x - 4, y: l - r.h - 8, width: r.w + 8, height: 10, rx: 4, fill: "#f4f7fb" }),
        r.awning && /* @__PURE__ */ t.jsx("rect", { x: r.x + 6, y: l - 157, width: r.w - 12, height: 6, rx: 3, fill: "#f4f7fb" })
      ] }, `sr${r.x}`);
    }),
    /* @__PURE__ */ t.jsx("rect", { x: 0, y: 0, width: j, height: v, fill: "url(#fog)" }),
    /* @__PURE__ */ t.jsx("rect", { x: 0, y: 0, width: j, height: v, fill: "url(#haze)" })
  ] });
}
function ls({ b: e }) {
  const a = l - e.h, s = l - 150, x = Math.max(3, Math.round((e.w - 16) / 34)), c = (e.w - 16) / x;
  return /* @__PURE__ */ t.jsxs("g", { children: [
    /* @__PURE__ */ t.jsx("rect", { x: e.x, y: a, width: e.w, height: e.h, fill: "#b0643c" }),
    Array.from({ length: Math.floor((s - a) / 9) }, (n, o) => /* @__PURE__ */ t.jsx("rect", { x: e.x, y: a + 8 + o * 9, width: e.w, height: 1.5, fill: "#8a4a2a", opacity: 0.55 }, o)),
    /* @__PURE__ */ t.jsx("rect", { x: e.x - 3, y: a - 6, width: e.w + 6, height: 10, fill: "#2e2e30" }),
    /* @__PURE__ */ t.jsx("rect", { x: e.x + 8, y: s, width: e.w - 16, height: 124, fill: "#2a3440" }),
    /* @__PURE__ */ t.jsx("rect", { x: e.x + 8, y: s, width: e.w - 16, height: 124, fill: "#a9c4d4", opacity: 0.3 }),
    Array.from({ length: x }, (n, o) => {
      const f = e.x + 8 + c * (o + 0.5);
      return /* @__PURE__ */ t.jsxs("g", { children: [
        /* @__PURE__ */ t.jsx("rect", { x: f - 12, y: l - 64, width: 24, height: 8, fill: "#5a5a60" }),
        /* @__PURE__ */ t.jsx("rect", { x: f - 16, y: l - 78, width: 6, height: 52, fill: "#3a3a40" }),
        /* @__PURE__ */ t.jsx("line", { x1: f, y1: s, x2: f, y2: s + 22, stroke: "#2a2a2a", strokeWidth: 1.5 }),
        /* @__PURE__ */ t.jsx("path", { d: `M${f - 9},${s + 32} Q${f},${s + 18} ${f + 9},${s + 32} Z`, fill: "#c8302a" }),
        /* @__PURE__ */ t.jsx("rect", { x: f - 9, y: s + 30, width: 18, height: 3, fill: "#f4efe2" })
      ] }, o);
    }),
    Array.from({ length: x + 1 }, (n, o) => /* @__PURE__ */ t.jsx("rect", { x: e.x + 6 + c * o, y: s, width: 4, height: 124, fill: "#1e1e22" }, `m${o}`)),
    /* @__PURE__ */ t.jsx("rect", { x: e.x + 6, y: s - 3, width: e.w - 12, height: 5, fill: "#1e1e22" }),
    /* @__PURE__ */ t.jsx("path", { d: `M${e.x + 20},${l - 30} L${e.x + 56},${s + 6} L${e.x + 66},${s + 6} L${e.x + 30},${l - 30} Z`, fill: "#fff", opacity: 0.16 }),
    /* @__PURE__ */ t.jsx("rect", { x: e.x, y: l - 26, width: e.w, height: 26, fill: "#8a3a2a" }),
    Array.from(
      { length: 3 },
      (n, o) => Array.from({ length: Math.ceil(e.w / 22) }, (f, u) => /* @__PURE__ */ t.jsx("rect", { x: e.x + u * 22 + o % 2 * 11, y: l - 26 + o * 9, width: 20, height: 1.2, fill: "#c2a08a", opacity: 0.5 }, `${o}-${u}`))
    ),
    /* @__PURE__ */ t.jsx("rect", { x: e.x + 18, y: a + 30, width: e.w - 36, height: 52, fill: "#f7f6f2", stroke: "#151515", strokeWidth: 4 })
  ] });
}
function ns({ b: e }) {
  const a = it(e.seed), s = l - e.h;
  if (e.fav === "burgershack") return /* @__PURE__ */ t.jsx(ls, { b: e });
  if (e.station)
    return /* @__PURE__ */ t.jsxs("g", { children: [
      /* @__PURE__ */ t.jsx("rect", { x: e.x, y: s, width: e.w, height: e.h, fill: "#8fa3ad" }),
      /* @__PURE__ */ t.jsx("rect", { x: e.x, y: s, width: e.w, height: 18, fill: "#2b2f36" }),
      /* @__PURE__ */ t.jsx("rect", { x: e.x + 10, y: s + 30, width: e.w - 20, height: e.h - 30, fill: "#5d7380" }),
      Array.from({ length: Math.floor((e.w - 20) / 30) }, (o, f) => /* @__PURE__ */ t.jsx("rect", { x: e.x + 10 + f * 30, y: s + 30, width: 3, height: e.h - 30, fill: "#2b2f36" }, f)),
      /* @__PURE__ */ t.jsx("rect", { x: e.x + 14, y: s - 34, width: e.w - 28, height: 26, fill: "#1e2125" }),
      /* @__PURE__ */ t.jsx("rect", { x: e.x + 14, y: s - 8, width: e.w - 28, height: 4, fill: "#da251d" })
    ] });
  const x = Math.max(1, Math.floor((e.h - 195) / 74)), c = Math.max(2, Math.floor((e.w - 24) / 44)), n = (e.w - 24) / c;
  return /* @__PURE__ */ t.jsxs("g", { children: [
    /* @__PURE__ */ t.jsx("rect", { x: e.x, y: s, width: e.w, height: e.h, fill: e.facade }),
    /* @__PURE__ */ t.jsx("rect", { x: e.x - 3, y: s, width: e.w + 6, height: 12, fill: "#3a2e28", opacity: 0.55 }),
    /* @__PURE__ */ t.jsx("rect", { x: e.x, y: s + 12, width: e.w, height: 4, fill: "#000", opacity: 0.15 }),
    Array.from(
      { length: x },
      (o, f) => Array.from({ length: c }, (u, w) => {
        const g = e.x + 12 + w * n + (n - 24) / 2, d = s + 34 + f * 74;
        return /* @__PURE__ */ t.jsxs("g", { children: [
          /* @__PURE__ */ t.jsx("rect", { x: g - 3, y: d - 3, width: 30, height: 50, fill: "#000", opacity: 0.18 }),
          /* @__PURE__ */ t.jsx("rect", { x: g, y: d, width: 24, height: 44, fill: "#3a4654" }),
          /* @__PURE__ */ t.jsx("rect", { x: g, y: d, width: 24, height: 44, fill: "#9fb6c6", opacity: 0.25 + a() * 0.2 }),
          /* @__PURE__ */ t.jsx("rect", { x: g + 11, y: d, width: 2, height: 44, fill: e.facade, opacity: 0.8 })
        ] }, `${f}-${w}`);
      })
    ),
    /* @__PURE__ */ t.jsx("rect", { x: e.x + 6, y: l - 192, width: e.w - 12, height: 38, fill: e.sign }),
    /* @__PURE__ */ t.jsx("rect", { x: e.x + 6, y: l - 192, width: e.w - 12, height: 3, fill: "#000", opacity: 0.2 }),
    e.awning && /* @__PURE__ */ t.jsxs("g", { children: [
      Array.from({ length: Math.floor((e.w - 12) / 16) }, (o, f) => /* @__PURE__ */ t.jsx("rect", { x: e.x + 6 + f * 16, y: l - 154, width: 16, height: 22, fill: f % 2 ? e.awning[1] : e.awning[0] }, f)),
      /* @__PURE__ */ t.jsx("rect", { x: e.x + 6, y: l - 132, width: e.w - 12, height: 4, fill: "#000", opacity: 0.25 })
    ] }),
    /* @__PURE__ */ t.jsx("rect", { x: e.x + 12, y: l - 126, width: e.w - 58, height: 112, fill: "#2a3440" }),
    /* @__PURE__ */ t.jsx("rect", { x: e.x + 12, y: l - 126, width: e.w - 58, height: 112, fill: "#a9c4d4", opacity: 0.35 }),
    /* @__PURE__ */ t.jsx("path", { d: `M${e.x + 22},${l - 20} L${e.x + 60},${l - 120} L${e.x + 70},${l - 120} L${e.x + 32},${l - 20} Z`, fill: "#fff", opacity: 0.18 }),
    e.fav === "gouter" ? [0, 1].map(
      (o) => Array.from({ length: Math.floor((e.w - 70) / 18) }, (f, u) => /* @__PURE__ */ t.jsx("ellipse", { cx: e.x + 24 + u * 18, cy: l - 70 + o * 30, rx: 7, ry: 4.5, fill: ["#d9a05a", "#b8743a", "#f2d7a0", "#e3a0b0"][(u + o) % 4] }, `${o}-${u}`))
    ) : e.fav ? Array.from({ length: Math.floor((e.w - 70) / 14) }, (o, f) => /* @__PURE__ */ t.jsx("circle", { cx: e.x + 22 + f * 14, cy: l - 40 - f % 2 * 8, r: 6, fill: e.fav === "ambrosia" ? ["#4e8a3a", "#6aa548", "#8a5a2a"][f % 3] : ["#c8302a", "#f0a030", "#6aa548", "#e8c62a"][f % 4] }, f)) : Array.from({ length: 4 }, (o, f) => /* @__PURE__ */ t.jsx("rect", { x: e.x + 20 + f * ((e.w - 74) / 4), y: l - 48 - a() * 26, width: (e.w - 74) / 4 - 8, height: 34, fill: ["#c4522a", "#e2b84a", "#5a8a6a", "#7a5aa8"][(e.seed + f) % 4], opacity: 0.5 }, f)),
    /* @__PURE__ */ t.jsx("rect", { x: e.x + e.w - 40, y: l - 136, width: 30, height: 136, fill: "#3a2a22" }),
    /* @__PURE__ */ t.jsx("rect", { x: e.x + e.w - 36, y: l - 128, width: 22, height: 64, fill: "#a9c4d4", opacity: 0.35 }),
    /* @__PURE__ */ t.jsx("rect", { x: e.x + 12, y: l - 14, width: e.w - 58, height: 14, fill: e.facade })
  ] });
}
function os({ b: e, at: a }) {
  const s = it(e.seed + 1), x = a(e.x + e.w / 2), c = 1 - x.L, n = x.m / 60, o = n >= 7 && n < 22, f = l - e.h, u = [];
  if (e.station)
    return c > 0.25 && u.push(/* @__PURE__ */ t.jsx("rect", { x: e.x + 10, y: f + 30, width: e.w - 20, height: e.h - 30, fill: "#ffe7a8", opacity: 0.55 * c }, "st")), /* @__PURE__ */ t.jsx("g", { children: u });
  if (e.fav === "burgershack")
    return c > 0.25 && (n >= 10 || n < 1) && (u.push(/* @__PURE__ */ t.jsx("rect", { x: e.x + 8, y: l - 150, width: e.w - 16, height: 124, fill: "#ffd28a", opacity: 0.6 * c }, "bg")), u.push(/* @__PURE__ */ t.jsx("rect", { x: e.x + 18, y: f + 30, width: e.w - 36, height: 52, fill: "#fffbe8", opacity: 0.35 * c }, "bs"))), /* @__PURE__ */ t.jsx("g", { children: u });
  c > 0.25 && o && (u.push(/* @__PURE__ */ t.jsx("rect", { x: e.x + 12, y: l - 126, width: e.w - 58, height: 112, fill: "#ffd88a", opacity: 0.75 * c }, "sf")), u.push(/* @__PURE__ */ t.jsx("rect", { x: e.x + 6, y: l - 192, width: e.w - 12, height: 38, fill: "#ffe7a8", opacity: 0.2 * c }, "sg")));
  const w = Math.max(1, Math.floor((e.h - 195) / 74)), g = Math.max(2, Math.floor((e.w - 24) / 44)), d = (e.w - 24) / g;
  for (let i = 0; i < w; i++)
    for (let p = 0; p < g; p++) {
      const k = e.x + 12 + p * d + (d - 24) / 2, r = f + 34 + i * 74, y = s() < (n >= 1 && n < 6 ? 0.12 : 0.55);
      c > 0.3 && y && u.push(/* @__PURE__ */ t.jsx("rect", { x: k, y: r, width: 24, height: 44, fill: "#ffcf7a", opacity: 0.85 * c }, `${i}-${p}`)), x.frost > 0 && u.push(/* @__PURE__ */ t.jsx("path", { d: `M${k},${r + 44} l0,-14 q6,8 14,14 Z M${k + 24},${r} l0,12 q-6,-6 -12,-12 Z`, fill: "#f2f8ff", opacity: x.frost }, `f${i}-${p}`));
    }
  return /* @__PURE__ */ t.jsx("g", { children: u });
}
function cs({ x: e, leaves: a, seed: s }) {
  const x = it(s + 50);
  return /* @__PURE__ */ t.jsxs("g", { children: [
    /* @__PURE__ */ t.jsx("rect", { x: e - 16, y: l + 4, width: 32, height: 10, fill: "#5a4a3a" }),
    /* @__PURE__ */ t.jsx("path", { d: `M${e - 4},${l + 6} L${e - 3},${l - 150} L${e + 3},${l - 150} L${e + 4},${l + 6} Z`, fill: "#4a3628" }),
    /* @__PURE__ */ t.jsx("path", { d: `M${e},${l - 120} L${e - 40},${l - 190} M${e},${l - 140} L${e + 36},${l - 200} M${e},${l - 150} L${e - 6},${l - 230}`, stroke: "#4a3628", strokeWidth: 5 }),
    a && Array.from({ length: 9 }, (c, n) => /* @__PURE__ */ t.jsx("circle", { cx: e + (x() - 0.5) * 120, cy: l - 200 + (x() - 0.5) * 80, r: 26 + x() * 18, fill: a[n % 2], opacity: 0.92 }, n))
  ] });
}
function hs({ x: e }) {
  return /* @__PURE__ */ t.jsxs("g", { children: [
    /* @__PURE__ */ t.jsx("rect", { x: e - 3, y: l - 300, width: 6, height: 310, fill: "#55595f" }),
    me.map((a) => /* @__PURE__ */ t.jsx("rect", { x: e - a.w / 2, y: a.y, width: a.w, height: 32, rx: 3, fill: "#1d4f91", stroke: "#f4f4f4", strokeWidth: 2 }, a.text))
  ] });
}
function ye(e, a) {
  return Array.from({ length: 12 }, (s, x) => 130 + x * 240).filter(
    (s) => !a.some((x) => s > x.x - 30 && s < x.x + x.w + 30) && !e.some((x) => (x.fav || x.station || Ke.has(x.shop ?? "")) && s > x.x - 50 && s < x.x + x.w + 50)
  );
}
const xs = (e) => !(e <= 2 || e === 11), ge = (e) => e.street === "EGLINTON AVE E", me = [{ text: "EGLINTON AVE", y: l - 300, w: 172 }];
function fs({ month: e }) {
  const { buildings: a, corners: s } = ue(), x = xs(e) ? ye(a, s) : [], c = "Arial, Helvetica, sans-serif", n = (o, f, u, w = 0.62) => o.length * f * w > u ? { textLength: u, lengthAdjust: "spacingAndGlyphs" } : {};
  return /* @__PURE__ */ t.jsxs("svg", { className: "street-labels", viewBox: `0 0 ${j} ${v}`, preserveAspectRatio: "none", "aria-hidden": !0, children: [
    a.map((o) => {
      if (o.fav === "burgershack") {
        const g = l - o.h, d = g + 58, i = o.x + o.w / 2, p = (o.w - 36) / 2 - 30, k = (r, y, m) => /* @__PURE__ */ t.jsx("text", { x: y, y: d + 11, textAnchor: m, fill: "#151515", fontFamily: "Impact, 'Arial Black', sans-serif", fontSize: 30, letterSpacing: 0.5, ...n(r, 30, p, 0.5), children: r });
        return /* @__PURE__ */ t.jsxs("g", { children: [
          /* @__PURE__ */ t.jsx("text", { x: o.x + 24, y: g + 41, fill: "#151515", fontFamily: c, fontWeight: 700, fontSize: 9, children: "THE" }),
          k("BURGER", i - 22, "end"),
          k("SHACK", i + 22, "start"),
          /* @__PURE__ */ t.jsx("path", { d: `M${i - 18},${d + 2} A18,18 0 0 1 ${i + 18},${d + 2} Z`, fill: "#f2d23a" }),
          Array.from({ length: 7 }, (r, y) => {
            const m = Math.PI * (1 + (y + 0.5) / 7);
            return /* @__PURE__ */ t.jsx("line", { x1: i + Math.cos(m) * 10, y1: d + 2 + Math.sin(m) * 10, x2: i + Math.cos(m) * 20, y2: d + 2 + Math.sin(m) * 20, stroke: "#e8a82a", strokeWidth: 2 }, y);
          }),
          /* @__PURE__ */ t.jsx("ellipse", { cx: i, cy: d - 2, rx: 14, ry: 7, fill: "#f08a9a" }),
          /* @__PURE__ */ t.jsx("path", { d: `M${i - 13},${d + 4} Q${i},${d - 6} ${i + 13},${d + 4} Z`, fill: "#d8963a" }),
          /* @__PURE__ */ t.jsx("rect", { x: i - 13, y: d + 4, width: 26, height: 3, fill: "#5aa040" }),
          /* @__PURE__ */ t.jsx("rect", { x: i - 13, y: d + 7, width: 26, height: 5, rx: 2, fill: "#4a2a1a" }),
          /* @__PURE__ */ t.jsx("rect", { x: i - 13, y: d + 12, width: 26, height: 5, rx: 2, fill: "#d8963a" }),
          /* @__PURE__ */ t.jsx("rect", { x: o.x + 24, y: l - 120, width: 38, height: 16, rx: 4, fill: "#1a0a0a", stroke: "#ff3a2a", strokeWidth: 1.5 }),
          /* @__PURE__ */ t.jsx("text", { x: o.x + 43, y: l - 108, textAnchor: "middle", fill: "#ff5a3a", fontFamily: c, fontWeight: 700, fontSize: 11, children: "OPEN" })
        ] }, o.x);
      }
      if (o.station)
        return /* @__PURE__ */ t.jsx("text", { x: o.x + o.w / 2, y: l - o.h - 13, textAnchor: "middle", fill: "#fff", fontFamily: c, fontWeight: 700, fontSize: 19, ...n("EGLINTON STATION", 19, o.w - 36), children: "EGLINTON STATION" }, o.x);
      const f = o.fav === "gouter", u = f ? 30 : 25, w = Math.min(o.w - 30, (o.shop ?? "").length * u * 0.68) / 2;
      return x.some((g) => Math.abs(g - (o.x + o.w / 2)) < w + 40) ? null : /* @__PURE__ */ t.jsxs("g", { children: [
        /* @__PURE__ */ t.jsx(
          "text",
          {
            x: o.x + o.w / 2,
            y: l - 163,
            textAnchor: "middle",
            fill: f ? "#f8e6dc" : "#f6f1e4",
            fontFamily: f ? "Georgia, serif" : o.fav ? c : "Georgia, serif",
            fontStyle: f ? "italic" : void 0,
            fontWeight: 700,
            fontSize: u,
            letterSpacing: f ? 0 : 1,
            ...n(o.shop ?? "", u, o.w - 30, f ? 0.55 : 0.68),
            children: o.shop
          }
        ),
        o.fav === "ambrosia" && /* @__PURE__ */ t.jsx("text", { x: o.x + 12 + (o.w - 58) / 2, y: l - 108, textAnchor: "middle", fill: "#f4efe2", fontFamily: c, fontWeight: 700, fontSize: 14, letterSpacing: 2, opacity: 0.92, children: "NATURAL FOODS" })
      ] }, o.x);
    }),
    s.filter(ge).map(
      (o) => me.map((f) => /* @__PURE__ */ t.jsx("text", { x: o.x - 14, y: f.y + 23, textAnchor: "middle", fill: "#fff", fontFamily: c, fontWeight: 700, fontSize: 19, ...n(f.text, 19, f.w - 12, 0.66), children: f.text }, o.street + f.text))
    ),
    /* @__PURE__ */ t.jsx("text", { x: St, y: l - 161, textAnchor: "middle", fill: "#fff", fontFamily: c, fontWeight: 700, fontSize: 13, children: "TTC" }),
    /* @__PURE__ */ t.jsx("text", { x: St, y: l - 136, textAnchor: "middle", fill: "#da251d", fontFamily: c, fontWeight: 700, fontSize: 19, children: "32" }),
    /* @__PURE__ */ t.jsx("text", { x: St, y: l - 123, textAnchor: "middle", fill: "#222", fontFamily: c, fontWeight: 700, fontSize: 7.5, children: "EGLINTON" })
  ] });
}
const ds = 15e4, ce = 42e3, us = 9e3, Q = 3, Lt = 2, ys = 30 * 6e4, gs = 250, Nt = () => {
  const e = new Intl.DateTimeFormat("en-CA", {
    hour: "numeric",
    minute: "numeric",
    hourCycle: "h23",
    timeZone: "America/Toronto"
  }).formatToParts(/* @__PURE__ */ new Date()), a = (s) => {
    var x;
    return Number(((x = e.find((c) => c.type === s)) == null ? void 0 : x.value) ?? 0);
  };
  return a("hour") * 60 + a("minute");
};
function ms({ nobody: e = !1 } = {}) {
  const a = ve(), s = a.t.street, x = a.lang === "de" ? "de-DE" : "en-CA", c = Ne(), [n, o] = A.useState(null), [f, u] = A.useState(!1), [w, g] = A.useState(null), [d, i] = A.useState({}), [p, k] = A.useState(Nt), [r, y] = A.useState(null), [m, N] = A.useState({
    min: Nt(),
    outfit: "office",
    shades: !1,
    hat: !1,
    mask: !1
  }), [_, F] = A.useState([]), [Z, z] = A.useState(null), U = A.useRef(null), R = A.useRef(null), at = A.useRef(null), lt = A.useRef(null), nt = A.useRef(null), yt = A.useRef(null), gt = A.useRef(null), D = A.useRef(null);
  A.useEffect(() => {
    let h = new AbortController();
    const M = () => {
      h.abort(), h = new AbortController(), Te(h.signal).then((E) => {
        o(E), u(!1);
      }).catch((E) => (E == null ? void 0 : E.name) !== "AbortError" && u(!0));
    };
    M();
    const L = window.setInterval(M, ys), S = window.setInterval(() => k(Nt()), 6e4);
    return () => {
      h.abort(), window.clearInterval(L), window.clearInterval(S);
    };
  }, []);
  const Ut = A.useRef(!1);
  A.useEffect(() => {
    const h = R.current;
    !h || !w || Ut.current || h.scrollWidth <= h.clientWidth || (Ut.current = !0, h.scrollLeft = p / 1440 * h.scrollWidth - h.clientWidth / 2);
  }, [w, p]), A.useEffect(() => {
    if (!n || c) return;
    let h = !0;
    const M = Number(n.date.slice(5, 7)) - 1;
    return At(/* @__PURE__ */ t.jsx(as, { day: n, month: M }), {
      width: j / Q,
      height: v / Q,
      alpha: "binary"
    }).then((L) => h && g(L)), () => {
      h = !1;
    };
  }, [n, c]);
  const mt = (h, M) => `${h.outfit}-${h.shades}-${h.hat}-${h.mask}-${M}`;
  A.useEffect(() => {
    if (![0, 1, 2, 3].map((S) => mt(m, S)).filter((S) => !d[S]).length || c || e) return;
    let M = !0;
    const L = m;
    return Promise.all(
      [0, 1, 2, 3].map(
        (S) => At(/* @__PURE__ */ t.jsx(Ze, { outfit: L.outfit, frame: S, shades: L.shades, hat: L.hat, mask: L.mask }), {
          width: he / Lt,
          height: xe / Lt,
          alpha: "binary"
        })
      )
    ).then((S) => {
      M && i((E) => ({
        ...E,
        ...Object.fromEntries(S.map((P, Ct) => [mt(L, Ct), P]))
      }));
    }), () => {
      M = !1;
    };
  }, [m.outfit, m.shades, m.hat, m.mask, d, c, e]), A.useEffect(() => {
    if (c) return;
    let h = !0;
    const M = {
      width: Math.round(dt / Q),
      height: Math.round(dt / Q * (zt / Rt)),
      alpha: "binary"
    };
    return At(/* @__PURE__ */ t.jsx(Ge, {}), M).then((L) => h && z(L)), () => {
      h = !1;
    };
  }, [c]), A.useEffect(() => {
    if (c || e) return;
    let h = !0;
    return Promise.all(
      [0, 1].map(
        (M) => At(/* @__PURE__ */ t.jsx(Ue, { frame: M }), {
          width: fe / Lt,
          height: de / Lt,
          alpha: "binary"
        })
      )
    ).then((M) => h && F(M)), () => {
      h = !1;
    };
  }, [c, e]);
  const ot = A.useMemo(() => {
    if (!n) return null;
    const h = j / Q;
    return Array.from({ length: h }, (M, L) => {
      const S = b(n, L / h * 1440), E = S.sky === "rain" || S.sky === "storm" ? Math.min(1, 0.25 + S.precip / 3) : S.sky === "drizzle" ? 0.15 : 0, P = S.sky === "snow" ? Math.min(1, 0.3 + S.snowfall / 1.5) : 0;
      return {
        rain: E,
        snow: P,
        wind: S.wind,
        storm: S.sky === "storm",
        hour: S.hour
      };
    });
  }, [n]), qt = A.useRef(d);
  qt.current = d;
  const Gt = A.useRef(_);
  Gt.current = _;
  const Qt = A.useRef(Z);
  Qt.current = Z;
  const Pt = A.useRef(m);
  Pt.current = m, A.useEffect(() => {
    var te;
    if (!n || !ot || c) return;
    const h = at.current, M = h == null ? void 0 : h.getContext("2d");
    if (!h || !M) return;
    const L = j / Q, S = v / Q;
    h.width = L, h.height = S;
    const E = ((te = window.matchMedia) == null ? void 0 : te.call(window, "(prefers-reduced-motion: reduce)").matches) ?? !1, P = ut / Q + 4, Ct = Array.from({ length: 900 }, () => ({
      x: Math.random() * L,
      y: Math.random() * P,
      k: Math.random(),
      v: 0.6 + Math.random() * 0.6
    })), ct = performance.now(), bt = Nt();
    let wt = { until: 0, hour: -1 }, Wt = 0, Vt = -1, Jt = -1, Yt = ct + 600;
    const Xt = (H) => {
      Wt = requestAnimationFrame(Xt);
      const Bt = E ? bt : (bt + (H - ct) / ds * 1440) % 1440, pt = V(Bt), ht = lt.current;
      ht && (ht.style.left = `${pt / j * 100}%`), nt.current && (nt.current.style.left = `${pt / j * 100}%`);
      const Ht = E ? 0 : Math.floor((H - ct) / 150) % 4, G = b(n, Bt);
      if (G.hour !== Jt) {
        Jt = G.hour;
        const $ = Ie(G, Ce(n.date)), T = G.sky === "clear" && X(G.sunAlt) > 0.8 && G.cloud < 30;
        N({ min: Bt, outfit: $, shades: T, hat: We(G), mask: Be(G) });
      }
      const pe = Pt.current, Ft = qt.current[mt(pe, Ht)], $t = yt.current;
      if ($t) {
        const $ = (pt - 78 + j) % j;
        $t.style.left = `${$ / j * 100}%`;
        const T = Gt.current[E ? 0 : Math.floor((H - ct) / 110) % 2];
        T && $t.getAttribute("src") !== T && $t.setAttribute("src", T);
      }
      const Mt = D.current;
      if (Mt && Qt.current) {
        const $ = (H - ct + ce - 6e3) % ce / us;
        if (E || $ > 1) Mt.style.opacity = "0";
        else {
          const T = -dt + $ * (j + dt);
          Mt.style.opacity = "1", Mt.style.left = `${T / j * 100}%`;
        }
      }
      const ee = gt.current;
      if (ee && !E && H > Yt) {
        Yt = H + 900 + Math.random() * 900;
        const $ = document.createElement("span");
        $.className = "street-note", $.textContent = Math.random() < 0.5 ? "♪" : "♫", $.style.left = `${(pt + 6) / j * 100}%`, $.style.bottom = `${(v - ut + Dt * 0.82) / v * 100}%`, $.style.setProperty("--dx", `${(Math.random() * 16 + 4).toFixed(1)}px`), $.addEventListener("animationend", () => $.remove()), ee.appendChild($);
      }
      if (ht && Ft && (Ht !== Vt || ht.getAttribute("src") !== Ft) && (ht.setAttribute("src", Ft), Vt = Ht), M.clearRect(0, 0, L, S), !E) {
        for (const $ of Ct) {
          const T = ot[Math.floor($.x) % L];
          T.snow > 0 ? ($.y += $.v * 0.5, $.x += Math.sin(H / 600 * $.v + $.k * 10) * 0.25 + T.wind / 400) : ($.y += $.v * 4.5, $.x += T.wind / 120), ($.y > P || $.x < 0 || $.x >= L) && ($.y = Math.random() * -20, $.x = Math.random() * L);
          const se = ot[Math.floor($.x) % L];
          se.snow > $.k ? (M.fillStyle = "rgba(250,252,255,0.9)", M.fillRect(Math.round($.x), Math.round($.y), 1, 1)) : se.rain > $.k && (M.fillStyle = "rgba(190,210,235,0.55)", M.fillRect(Math.round($.x), Math.round($.y), 1, 3));
        }
        if (H > wt.until && Math.random() < 4e-3) {
          const $ = ot.filter((T) => T.storm);
          $.length && (wt = {
            until: H + 90,
            hour: $[Math.floor(Math.random() * $.length)].hour
          });
        }
        H < wt.until && (M.fillStyle = "rgba(255,255,240,0.45)", M.fillRect(wt.hour / 24 * L, 0, L / 24, P));
      }
    };
    return Wt = requestAnimationFrame(Xt), () => cancelAnimationFrame(Wt);
  }, [n, ot, c]);
  const q = (h) => {
    const M = new Date(Date.UTC(2e3, 0, 1, Math.floor(h / 60) % 24, Math.floor(h % 60)));
    return new Intl.DateTimeFormat(x, {
      hour: "numeric",
      minute: h % 60 ? "2-digit" : void 0,
      timeZone: "UTC"
    }).format(M).replace(":00", "");
  }, Ot = (h) => {
    const M = X(h.sunAlt) > 0.5;
    return h.sky === "clear" ? M ? s.sky.sunny : s.sky.clear : h.sky === "cloudy" ? h.cloud < 70 ? s.sky.partly : s.sky.cloudy : h.sky === "rain" && h.precip >= 4 ? s.sky.heavyRain : s.sky[h.sky];
  }, je = (h) => [h.uv >= 1 ? `${s.uv} ${Math.round(h.uv)}` : "", h.aqi !== null ? `${s.aqi} ${Math.round(h.aqi)}` : ""].filter(Boolean).join(" · "), Tt = (h) => [`${Math.round(h.temp)}°`, Ot(h), je(h)].filter(Boolean).join(" · "), It = n ? Math.max(...n.hours.map((h) => h.uv)) : 0, jt = (h) => n ? `linear-gradient(to right, ${n.hours.map((M) => `${h(M)} ${(M.hour + 0.5) / 24 * 100}%`).join(", ")})` : "none", we = (h) => {
    var L;
    const M = (L = U.current) == null ? void 0 : L.getBoundingClientRect();
    M && y(Math.max(0, Math.min(1439, (h.clientX - M.left) / M.width * 1440)));
  }, tt = (h) => `${V(h) / j * 100}%`, B = n ? b(n, p) : null, Kt = n && r !== null ? b(n, r) : null;
  return /* @__PURE__ */ t.jsxs("section", { className: "news street", "aria-labelledby": "street-title", children: [
    /* @__PURE__ */ t.jsxs("div", { className: "news-head", children: [
      /* @__PURE__ */ t.jsx("h2", { id: "street-title", children: s.title }),
      /* @__PURE__ */ t.jsx("span", { className: "model-sub", children: s.sub })
    ] }),
    n && B && /* @__PURE__ */ t.jsxs("div", { className: "street-facts", children: [
      /* @__PURE__ */ t.jsxs("span", { className: "street-now-big", children: [
        Math.round(B.temp),
        "°"
      ] }),
      /* @__PURE__ */ t.jsxs("span", { children: [
        Ot(B),
        " · ",
        s.feels,
        " ",
        Math.round(B.feels),
        "°"
      ] }),
      /* @__PURE__ */ t.jsxs("span", { children: [
        s.high,
        " ",
        Math.round(n.hi),
        "° · ",
        s.low,
        " ",
        Math.round(n.lo),
        "°"
      ] }),
      /* @__PURE__ */ t.jsxs("span", { children: [
        s.sunrise,
        " ",
        q(n.sunrise),
        " · ",
        s.sunset,
        " ",
        q(n.sunset)
      ] }),
      /* @__PURE__ */ t.jsxs("span", { children: [
        /* @__PURE__ */ t.jsx("i", { className: "street-dot", style: { background: vt[xt(It)] } }),
        s.uvToday,
        " ",
        Math.round(It),
        " (",
        s.uvBands[xt(It)],
        ")"
      ] }),
      B.aqi !== null && /* @__PURE__ */ t.jsxs("span", { children: [
        /* @__PURE__ */ t.jsx("i", { className: "street-dot", style: { background: kt[ft(B.aqi)] } }),
        s.airNow,
        ": ",
        s.aqi,
        " ",
        Math.round(B.aqi),
        " (",
        s.aqiBands[ft(B.aqi)],
        ")"
      ] })
    ] }),
    c ? /* @__PURE__ */ t.jsxs(t.Fragment, { children: [
      n && /* @__PURE__ */ t.jsx("div", { className: "wx-hours", role: "list", children: n.hours.filter((h) => h.hour >= Math.floor(p / 60)).map((h) => /* @__PURE__ */ t.jsxs("div", { className: "wx-hour", role: "listitem", children: [
        /* @__PURE__ */ t.jsx("span", { className: "wx-hour-time", children: q(h.hour * 60) }),
        /* @__PURE__ */ t.jsxs("span", { className: "wx-hour-temp", children: [
          Math.round(h.temp),
          "°"
        ] }),
        /* @__PURE__ */ t.jsx("span", { className: "wx-hour-sky", children: Ot(h) }),
        /* @__PURE__ */ t.jsxs("span", { className: "wx-hour-dots", children: [
          /* @__PURE__ */ t.jsx("i", { title: `${s.uv} ${Math.round(h.uv)}`, style: { background: vt[xt(h.uv)] } }),
          h.aqi !== null && /* @__PURE__ */ t.jsx("i", { title: `${s.aqi} ${Math.round(h.aqi)}`, style: { background: kt[ft(h.aqi)] } })
        ] })
      ] }, h.hour)) }),
      n && /* @__PURE__ */ t.jsxs("div", { className: "street-bands", children: [
        /* @__PURE__ */ t.jsx("span", { className: "street-band-name", children: s.uv }),
        /* @__PURE__ */ t.jsx("span", { className: "street-band", style: { background: jt((h) => vt[xt(h.uv)]) } }),
        /* @__PURE__ */ t.jsx("span", { className: "street-band-name", children: s.air }),
        /* @__PURE__ */ t.jsx("span", { className: "street-band", style: { background: jt((h) => h.aqi === null ? "#777" : kt[ft(h.aqi)]) } })
      ] }),
      /* @__PURE__ */ t.jsx("div", { className: "street-hours", "aria-hidden": !0, children: [0, 6, 12, 18].map((h) => /* @__PURE__ */ t.jsx("span", { style: { left: tt(h * 60) }, children: q(h * 60) }, h)) }),
      !n && /* @__PURE__ */ t.jsx("p", { className: "news-note", children: f ? s.unavailable : s.loading })
    ] }) : /* @__PURE__ */ t.jsx("div", { className: "street-frame", ref: R, children: /* @__PURE__ */ t.jsxs("div", { className: "street-strip", children: [
      /* @__PURE__ */ t.jsxs(
        "div",
        {
          className: "street-scene",
          ref: U,
          style: { aspectRatio: `${j} / ${v}` },
          onMouseMove: we,
          onMouseLeave: () => y(null),
          role: "img",
          "aria-label": n && B ? `${s.title}: ${Tt(B)}` : s.title,
          children: [
            w && /* @__PURE__ */ t.jsx("img", { className: "street-art", src: w, alt: "", draggable: !1 }),
            w && n && /* @__PURE__ */ t.jsx(fs, { month: Number(n.date.slice(5, 7)) - 1 }),
            /* @__PURE__ */ t.jsx("canvas", { className: "street-fall", ref: at, "aria-hidden": !0 }),
            n && /* @__PURE__ */ t.jsxs(
              "div",
              {
                className: "street-clock",
                style: {
                  left: tt(p),
                  bottom: `${(v - l - 10) / v * 100}%`,
                  height: `${gs / v * 100}%`
                },
                children: [
                  /* @__PURE__ */ t.jsx("span", { className: "street-clock-face", children: q(p) }),
                  /* @__PURE__ */ t.jsx("span", { className: "street-clock-pole" })
                ]
              }
            ),
            w && /* @__PURE__ */ t.jsxs(t.Fragment, { children: [
              !e && /* @__PURE__ */ t.jsxs(t.Fragment, { children: [
                /* @__PURE__ */ t.jsx(
                  "img",
                  {
                    ref: yt,
                    className: "street-hog",
                    alt: "",
                    src: _[0],
                    style: {
                      width: `${ze / j * 100}%`,
                      bottom: `${(v - ut - 1) / v * 100}%`
                    }
                  }
                ),
                /* @__PURE__ */ t.jsx("div", { ref: gt, className: "street-notes", "aria-hidden": !0 }),
                /* @__PURE__ */ t.jsx(
                  "img",
                  {
                    ref: lt,
                    className: "street-jane",
                    src: d[mt(m, 0)],
                    alt: "",
                    style: {
                      left: tt(m.min),
                      height: `${Dt / v * 100}%`,
                      bottom: `${(v - ut) / v * 100}%`
                    }
                  }
                ),
                /* @__PURE__ */ t.jsxs(
                  "span",
                  {
                    ref: nt,
                    className: "street-tag",
                    style: {
                      left: tt(m.min),
                      bottom: `${(v - ut + Dt - 14) / v * 100}%`
                    },
                    children: [
                      q(m.min - m.min % 60),
                      " · ",
                      Tt(b(n, m.min))
                    ]
                  }
                )
              ] }),
              Z && /* @__PURE__ */ t.jsx(
                "img",
                {
                  ref: D,
                  className: "street-bus",
                  alt: "",
                  src: Z,
                  style: {
                    width: `${dt / j * 100}%`,
                    bottom: `${2 / v * 100}%`,
                    opacity: 0
                  }
                }
              )
            ] }),
            r !== null && Kt && /* @__PURE__ */ t.jsx("div", { className: "street-hover", style: { left: tt(r) }, children: /* @__PURE__ */ t.jsxs("span", { children: [
              q(r - r % 60),
              " · ",
              Tt(Kt)
            ] }) }),
            !w && /* @__PURE__ */ t.jsx("p", { className: "dio-loading", children: f ? s.unavailable : s.loading })
          ]
        }
      ),
      n && /* @__PURE__ */ t.jsxs("div", { className: "street-bands", children: [
        /* @__PURE__ */ t.jsx("span", { className: "street-band-name", children: s.uv }),
        /* @__PURE__ */ t.jsx("span", { className: "street-band", style: { background: jt((h) => vt[xt(h.uv)]) } }),
        /* @__PURE__ */ t.jsx("span", { className: "street-band-name", children: s.air }),
        /* @__PURE__ */ t.jsx(
          "span",
          {
            className: "street-band",
            style: {
              background: jt((h) => h.aqi === null ? "#777" : kt[ft(h.aqi)])
            }
          }
        )
      ] }),
      /* @__PURE__ */ t.jsx("div", { className: "street-hours", "aria-hidden": !0, children: [0, 3, 6, 9, 12, 15, 18, 21].map((h) => /* @__PURE__ */ t.jsx("span", { style: { left: tt(h * 60) }, children: q(h * 60) }, h)) })
    ] }) }),
    !c && /* @__PURE__ */ t.jsx("p", { className: "news-note small", children: s.note })
  ] });
}
function js() {
  const e = A.useMemo(() => ke("en"), []);
  return /* @__PURE__ */ t.jsx(Le, { value: e, children: /* @__PURE__ */ t.jsx("div", { className: "model-wrap library-wrap", children: /* @__PURE__ */ t.jsx(ms, { nobody: !0 }) }) });
}
function Ms(e) {
  const a = document.createElement("div");
  a.className = "season-root cf-toronto cf-weather", a.dataset.theme = "dark", e.append(a);
  const s = $e(a);
  return s.render(/* @__PURE__ */ t.jsx(js, {})), () => {
    s.unmount(), a.remove();
  };
}
export {
  Ms as mount
};
