import { j as e, r as k, P as je, c as ks } from "./campfire-C2P1RHvB.js";
import { m as is, s as $e, u as ee, i as ke, a as Ms, b as ws, c as Ae, d as Ge, e as Cs, L as Is, p as $s } from "./astro-Bg7-w6bt.js";
import { f as Ns, i as Re, F as os, c as le, p as ls, m as Ne, s as Ls, a as qe, A as As, b as Ss } from "./deals-DGgAEuXh.js";
function ne(s, i) {
  const t = i * Math.PI / 180;
  return [s * Math.sin(t), -s * Math.cos(t)];
}
const Ee = (s) => s * 30 + 15;
function fe(s, i, t, a) {
  const r = a - t > 180 ? 1 : 0, [c, o] = ne(i, t), [n, l] = ne(i, a), [f, m] = ne(s, a), [g, p] = ne(s, t);
  return `M${c},${o} A${i},${i} 0 ${r} 1 ${n},${l} L${f},${m} A${s},${s} 0 ${r} 0 ${g},${p} Z`;
}
function Fs(s) {
  let i = 0, t = 0;
  for (const r of s) {
    const c = Ee(r) * Math.PI / 180;
    i += Math.sin(c), t += Math.cos(c);
  }
  return (Math.atan2(i, t) * 180 / Math.PI + 360) % 360;
}
function cs(s) {
  var a;
  const i = s.sources[0], t = (a = i.peak) != null && a.length ? i.peak : i.months;
  return is(t).sort((r, c) => c[1] - r[1]).map(([r, c]) => Array.from({ length: c }, (o, n) => (r + n) % 12));
}
function He(s, i, t) {
  const a = [], c = s.flatMap(
    (n) => cs(n).map((l, f) => ({ item: n, anchor: Fs(l), run: l, main: f === 0 }))
  ).sort((n, l) => n.anchor - l.anchor), o = [0];
  for (let n = 3; n <= 45; n += 3) o.push(n, -n);
  for (const { item: n, anchor: l, run: f, main: m } of c) {
    const g = l;
    let p = !1;
    for (const j of o) {
      for (const h of i) {
        const d = g + j, [y, b] = ne(h, d);
        if (a.every((N) => Math.hypot(N.x - y, N.y - b) > N.r + t + 4)) {
          a.push({ item: n, anchor: l, run: f, main: m, x: y, y: b, r: t, angle: d }), p = !0;
          break;
        }
      }
      if (p) break;
    }
    if (!p) {
      const [j, h] = ne(i[0], g);
      a.push({ item: n, anchor: l, run: f, main: m, x: j, y: h, r: t, angle: g });
    }
  }
  return a;
}
function Ue(s) {
  let i = s >>> 0;
  return () => {
    i = i + 1831565813 >>> 0;
    let t = i;
    return t = Math.imul(t ^ t >>> 15, t | 1), t ^= t + Math.imul(t ^ t >>> 7, t | 61), ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
const ds = "#a8843c", u = { stroke: ds, strokeWidth: 0.9, strokeLinejoin: "round" }, Le = "#6b4423", Ke = "#3f8a3a", ae = ({ d: s = "M0,-8 Q0.5,-11 2.5,-13.5" }) => /* @__PURE__ */ e.jsx("path", { d: s, stroke: Le, strokeWidth: 1.6, fill: "none", strokeLinecap: "round" }), te = ({ c: s, d: i = "M2,-11 Q7,-16 12,-12 Q7,-7.5 2,-11Z" }) => /* @__PURE__ */ e.jsx("path", { d: i, fill: s ?? Ke, ...u }), G = ({ cx: s = -4, cy: i = -4, rx: t = 2.6, ry: a = 1.6, rot: r = -35 }) => /* @__PURE__ */ e.jsx("ellipse", { cx: s, cy: i, rx: t, ry: a, fill: "#fff", opacity: 0.55, transform: `rotate(${r} ${s} ${i})` });
function Ws(s, i) {
  const t = i.main, a = i.accent ?? t, r = i.leaf ?? Ke, c = i.dark ?? "#00000055";
  switch (s) {
    case "apple":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("path", { d: "M0,-6 C5,-11 12,-7 11,1 C10,9 5,12 0,10 C-5,12 -11,9 -11,1 C-12,-7 -5,-11 0,-6Z", fill: t, ...u }),
        /* @__PURE__ */ e.jsx("path", { d: "M6,-3 C8,1 7,5 4,8", fill: "none", stroke: a, strokeWidth: 2, strokeLinecap: "round", opacity: 0.75 }),
        /* @__PURE__ */ e.jsx(ae, { d: "M0,-6 Q0.5,-10 2.5,-13" }),
        /* @__PURE__ */ e.jsx(te, { c: r, d: "M2,-10 Q7,-15 11,-11 Q7,-7 2,-10Z" }),
        /* @__PURE__ */ e.jsx(G, { cx: -5, cy: -3 })
      ] });
    case "peach":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("circle", { cy: 1, r: 11, fill: t, ...u }),
        /* @__PURE__ */ e.jsx("ellipse", { cx: 4, cy: 2, rx: 6.5, ry: 8, fill: a, opacity: 0.6 }),
        /* @__PURE__ */ e.jsx("path", { d: "M0,-9 Q-5,1 -1,12", fill: "none", stroke: c, strokeWidth: 1, opacity: 0.5 }),
        /* @__PURE__ */ e.jsx(ae, { d: "M0,-9 L0.5,-12" }),
        /* @__PURE__ */ e.jsx(te, { c: r, d: "M0.5,-11 Q6,-16 10,-12 Q5,-8 0.5,-11Z" }),
        /* @__PURE__ */ e.jsx(G, { cx: -5, cy: -3 })
      ] });
    case "plum":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("ellipse", { cy: 1, rx: 10, ry: 11.5, fill: t, ...u }),
        /* @__PURE__ */ e.jsx("path", { d: "M1,-9 Q-4,1 0,12", fill: "none", stroke: "#00000044", strokeWidth: 1 }),
        /* @__PURE__ */ e.jsx("ellipse", { cx: 4, cy: -2, rx: 3.5, ry: 6, fill: a, opacity: 0.45 }),
        /* @__PURE__ */ e.jsx(ae, { d: "M1,-10 Q1,-13 3,-14" }),
        /* @__PURE__ */ e.jsx(te, { c: r, d: "M2,-12 Q7,-16 11,-12 Q6,-9 2,-12Z" })
      ] });
    case "tomato":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("ellipse", { cy: 1.5, rx: 12.5, ry: 10.5, fill: t, ...u }),
        /* @__PURE__ */ e.jsx("ellipse", { cx: 5, cy: 4, rx: 4, ry: 5, fill: a, opacity: 0.5 }),
        /* @__PURE__ */ e.jsx("path", { d: "M0,-9 L2,-12 L2.5,-8.5 L6.5,-9 L3,-6.5 L4.5,-4 L0,-6 L-4.5,-4 L-3,-6.5 L-6.5,-9 L-2.5,-8.5 L-2,-12Z", fill: r, ...u }),
        /* @__PURE__ */ e.jsx(G, { cx: -6, cy: -2 })
      ] });
    case "orange":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("circle", { cy: 1.5, r: 11, fill: t, ...u }),
        [[-4, 3], [3, 6], [5, -2], [-1, -3], [-5, 8], [7, 4]].map(([o, n], l) => /* @__PURE__ */ e.jsx("circle", { cx: o, cy: n, r: 0.7, fill: a }, l)),
        /* @__PURE__ */ e.jsx(ae, { d: "M0,-9 L0.5,-11" }),
        /* @__PURE__ */ e.jsx(te, { c: r, d: "M0.5,-10 Q6,-16 11,-12 Q6,-7.5 0.5,-10Z" }),
        /* @__PURE__ */ e.jsx(G, { cx: -5, cy: -2 })
      ] });
    case "persimmon":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("ellipse", { cy: 2, rx: 12.5, ry: 10, fill: t, ...u }),
        /* @__PURE__ */ e.jsx("ellipse", { cx: 4, cy: 4, rx: 5, ry: 5, fill: a, opacity: 0.5 }),
        /* @__PURE__ */ e.jsx("path", { d: "M0,-7 C-6,-11 -9,-6 -4,-5 C-6,-2 -1,-2 0,-4 C1,-2 6,-2 4,-5 C9,-6 6,-11 0,-7Z", fill: r, ...u }),
        /* @__PURE__ */ e.jsx(ae, { d: "M0,-7 L0,-10" }),
        /* @__PURE__ */ e.jsx(G, { cx: -6, cy: 1 })
      ] });
    case "onion":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("path", { d: "M0,-13 C2,-8 12,-4 11,3 C10,10 5,12 0,12 C-5,12 -10,10 -11,3 C-12,-4 -2,-8 0,-13Z", fill: t, ...u }),
        /* @__PURE__ */ e.jsx("path", { d: "M-4,-6 Q-8,3 -4,11 M4,-6 Q8,3 4,11 M0,-9 L0,12", fill: "none", stroke: a, strokeWidth: 0.8, opacity: 0.6 }),
        /* @__PURE__ */ e.jsx("path", { d: "M-2,12 l-1,2 M0,12 l0,2.5 M2,12 l1,2", stroke: a, strokeWidth: 0.8 }),
        /* @__PURE__ */ e.jsx(G, { cx: -5, cy: 0 })
      ] });
    case "pomegranate":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("circle", { cy: 2, r: 11, fill: t, ...u }),
        /* @__PURE__ */ e.jsx("path", { d: "M-4,-7 L-3.5,-13 L-1.5,-10 L0,-14 L1.5,-10 L3.5,-13 L4,-7Z", fill: t, ...u }),
        /* @__PURE__ */ e.jsx("ellipse", { cx: 4, cy: 4, rx: 5, ry: 5.5, fill: a, opacity: 0.45 }),
        /* @__PURE__ */ e.jsx(G, { cx: -5, cy: -1 })
      ] });
    case "lychee":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("circle", { cy: 1, r: 10.5, fill: t, ...u }),
        [-6, -2, 2, 6].flatMap((o) => [-5, -1, 3, 7].map((n) => Math.hypot(o, n - 1) < 9.5 ? /* @__PURE__ */ e.jsx("circle", { cx: o + (n % 2 ? 1 : 0), cy: n, r: 1.1, fill: a, opacity: 0.55 }, `${o}${n}`) : null)),
        /* @__PURE__ */ e.jsx(ae, { d: "M0,-9 Q-1,-12 -3,-14" }),
        /* @__PURE__ */ e.jsx(te, { c: r, d: "M-2,-12 Q-8,-16 -12,-11 Q-7,-9 -2,-12Z" })
      ] });
    case "lemon":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("path", { d: "M-13,0 C-13,-2 -11,-2 -10,-3 C-8,-9 8,-9 10,-3 C11,-2 13,-2 13,0 C13,2 11,2 10,3 C8,9 -8,9 -10,3 C-11,2 -13,2 -13,0Z", fill: t, ...u }),
        /* @__PURE__ */ e.jsx("ellipse", { cx: 3, cy: 3, rx: 6, ry: 3, fill: a, opacity: 0.6 }),
        /* @__PURE__ */ e.jsx(te, { c: r, d: "M-2,-6 Q2,-14 9,-12 Q5,-6 -2,-6Z" }),
        /* @__PURE__ */ e.jsx(G, { cx: -4, cy: -3, rx: 3.5, ry: 1.4, rot: -10 })
      ] });
    case "pear":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("path", { d: "M0,-11 C3,-11 4,-6 5,-3 C10,1 10,12 0,12 C-10,12 -10,1 -5,-3 C-4,-6 -3,-11 0,-11Z", fill: t, ...u }),
        /* @__PURE__ */ e.jsx("ellipse", { cx: 4, cy: 5, rx: 4, ry: 5, fill: a, opacity: 0.45 }),
        /* @__PURE__ */ e.jsx(ae, { d: "M0,-11 Q0,-13 2,-14.5" }),
        /* @__PURE__ */ e.jsx(te, { c: r, d: "M1,-13 Q6,-17 10,-13 Q5,-10 1,-13Z" }),
        /* @__PURE__ */ e.jsx(G, { cx: -4, cy: 2 })
      ] });
    case "asianpear":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("circle", { cy: 1.5, r: 11.5, fill: t, ...u }),
        [[-5, 0], [2, -4], [5, 3], [-2, 6], [-6, -5], [7, -2], [0, 2], [3, 8], [-8, 5]].map(([o, n], l) => /* @__PURE__ */ e.jsx("circle", { cx: o, cy: n, r: 0.6, fill: a }, l)),
        /* @__PURE__ */ e.jsx(ae, { d: "M0,-10 L0.5,-13" }),
        /* @__PURE__ */ e.jsx(G, { cx: -5, cy: -3 })
      ] });
    case "fig":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("path", { d: "M0,-12 C2,-8 11,-3 10,5 C9,11 4,13 0,13 C-4,13 -9,11 -10,5 C-11,-3 -2,-8 0,-12Z", fill: t, ...u }),
        /* @__PURE__ */ e.jsx("path", { d: "M3,-5 C8,0 8,7 4,11", fill: "none", stroke: a, strokeWidth: 2.2, strokeLinecap: "round", opacity: 0.7 }),
        /* @__PURE__ */ e.jsx("path", { d: "M0,-12 L0,-14.5", stroke: r, strokeWidth: 2, strokeLinecap: "round" }),
        /* @__PURE__ */ e.jsx(G, { cx: -5, cy: 3 })
      ] });
    case "strawberry":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("path", { d: "M0,13 C-6,10 -12,2 -11,-3 C-10,-8 -4,-8 0,-7 C4,-8 10,-8 11,-3 C12,2 6,10 0,13Z", fill: t, ...u }),
        [[-6, -2], [-2, -3], [3, -3], [7, -2], [-7, 3], [-3, 2], [1, 2], [5, 3], [-4, 7], [0, 7], [3, 8], [0, 11]].map(([o, n], l) => /* @__PURE__ */ e.jsx("ellipse", { cx: o, cy: n, rx: 0.6, ry: 0.9, fill: a }, l)),
        /* @__PURE__ */ e.jsx("path", { d: "M0,-7 L-3,-11 L-1,-8.5 L0,-13 L1,-8.5 L3,-11 L1.5,-7.5 L6,-8 L2,-6 Z M0,-7 L-6,-8 L-2,-6Z", fill: r, ...u })
      ] });
    case "cherry":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("path", { d: "M-5,0 Q-3,-8 2,-13 M6,-1 Q5,-8 2,-13", fill: "none", stroke: Le, strokeWidth: 1.3, strokeLinecap: "round" }),
        /* @__PURE__ */ e.jsx(te, { c: r, d: "M2,-13 Q8,-16 12,-11 Q7,-9 2,-13Z" }),
        /* @__PURE__ */ e.jsx("circle", { cx: -5, cy: 5, r: 6.5, fill: t, ...u }),
        /* @__PURE__ */ e.jsx("circle", { cx: 6, cy: 4.5, r: 6.2, fill: t, ...u }),
        /* @__PURE__ */ e.jsx("circle", { cx: -7, cy: 3, r: 1.6, fill: a, opacity: 0.8 }),
        /* @__PURE__ */ e.jsx("circle", { cx: 4, cy: 2.5, r: 1.5, fill: a, opacity: 0.8 })
      ] });
    case "berries":
    case "sprouts":
    case "blueberries": {
      const o = [[-6, 5, 6], [6, 5, 6], [0, -4, 6.2], [-1, 9, 4.5]];
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        s === "sprouts" && /* @__PURE__ */ e.jsx(te, { c: Ke, d: "M-12,-4 Q-10,-13 0,-12 Q-8,-7 -12,-4Z" }),
        o.map(([n, l, f], m) => /* @__PURE__ */ e.jsxs("g", { children: [
          /* @__PURE__ */ e.jsx("circle", { cx: n, cy: l, r: f, fill: t, ...u }),
          s === "blueberries" && /* @__PURE__ */ e.jsx("path", { d: `M${n - 1.5},${l - f + 2.3} l1.5,1.2 l1.5,-1.2`, stroke: i.dark ?? "#222", strokeWidth: 0.9, fill: "none" }),
          s === "sprouts" && /* @__PURE__ */ e.jsx("path", { d: `M${n - f * 0.6},${l} Q${n},${l - f * 0.6} ${n + f * 0.6},${l}`, stroke: a, fill: "none", strokeWidth: 0.8 }),
          /* @__PURE__ */ e.jsx("circle", { cx: n - f * 0.35, cy: l - f * 0.35, r: f * 0.22, fill: s === "blueberries" ? a : "#fff", opacity: 0.55 })
        ] }, m))
      ] });
    }
    case "raspberry": {
      const o = [[-5, [-6, -2, 2, 6]], [0, [-7, -3.5, 0, 3.5, 7]], [5, [-5, -1.7, 1.7, 5]], [9.5, [-2.5, 2.5]]];
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        o.flatMap(([n, l]) => l.map((f) => /* @__PURE__ */ e.jsxs("g", { children: [
          /* @__PURE__ */ e.jsx("circle", { cx: f, cy: n, r: 2.9, fill: t, ...u, strokeWidth: 0.6 }),
          /* @__PURE__ */ e.jsx("circle", { cx: f - 0.8, cy: n - 0.8, r: 0.8, fill: a })
        ] }, `${f},${n}`))),
        /* @__PURE__ */ e.jsx("path", { d: "M0,-8 L-5,-11 L-1.5,-10 L0,-14 L1.5,-10 L5,-11Z", fill: r, ...u })
      ] });
    }
    case "grapes": {
      const o = [[-6, -4], [0, -4], [6, -4], [-3, 2], [3, 2], [0, 8]];
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx(ae, { d: "M0,-8 Q1,-12 4,-14" }),
        /* @__PURE__ */ e.jsx(te, { c: r, d: "M1,-9 Q-6,-17 -12,-10 Q-6,-6 1,-9Z" }),
        o.map(([n, l], f) => /* @__PURE__ */ e.jsxs("g", { children: [
          /* @__PURE__ */ e.jsx("circle", { cx: n, cy: l, r: 3.6, fill: t, ...u }),
          /* @__PURE__ */ e.jsx("circle", { cx: n - 1.1, cy: l - 1.1, r: 0.9, fill: a })
        ] }, f))
      ] });
    }
    case "corn":
      return /* @__PURE__ */ e.jsxs("g", { transform: "rotate(-30)", children: [
        /* @__PURE__ */ e.jsx("ellipse", { rx: 5.5, ry: 12.5, fill: t, ...u }),
        [-8, -4, 0, 4, 8].map((o) => /* @__PURE__ */ e.jsx("path", { d: `M-5,${o} Q0,${o + 1.2} 5,${o}`, stroke: a, strokeWidth: 0.7, fill: "none" }, o)),
        /* @__PURE__ */ e.jsx("path", { d: "M0,-12 L0,12", stroke: a, strokeWidth: 0.6 }),
        /* @__PURE__ */ e.jsx("path", { d: "M-1,13 C-10,6 -10,-4 -6,-11 C-6,-2 -4,6 1,12Z", fill: r, ...u }),
        /* @__PURE__ */ e.jsx("path", { d: "M1,13 C10,6 10,-2 7,-8 C6,0 4,6 -1,12Z", fill: r, ...u })
      ] });
    case "zucchini":
    case "cucumber":
      return /* @__PURE__ */ e.jsxs("g", { transform: "rotate(-40)", children: [
        /* @__PURE__ */ e.jsx("rect", { x: -5, y: -12, width: 10, height: 25, rx: 5, fill: t, ...u }),
        s === "zucchini" ? /* @__PURE__ */ e.jsx("path", { d: "M-2,-10 L-2,11 M2,-10 L2,11", stroke: a, strokeWidth: 0.9, opacity: 0.7 }) : [[-2, -6], [2, -2], [-2, 3], [2, 7]].map(([o, n], l) => /* @__PURE__ */ e.jsx("circle", { cx: o, cy: n, r: 0.8, fill: a }, l)),
        /* @__PURE__ */ e.jsx("rect", { x: -2, y: -15, width: 4, height: 4, rx: 1, fill: "#6a8a3a", ...u }),
        /* @__PURE__ */ e.jsx("ellipse", { cx: -2.5, cy: -2, rx: 1, ry: 6, fill: "#fff", opacity: 0.35 })
      ] });
    case "carrot":
      return /* @__PURE__ */ e.jsxs("g", { transform: "rotate(-25)", children: [
        /* @__PURE__ */ e.jsx("path", { d: "M0,-6 Q-4,-12 -6,-15 M0,-6 Q0,-12 1,-16 M0,-6 Q4,-11 7,-13", stroke: r, strokeWidth: 2.2, fill: "none", strokeLinecap: "round" }),
        /* @__PURE__ */ e.jsx("path", { d: "M-5,-6 Q0,-8 5,-6 Q3,4 0,14 Q-3,4 -5,-6Z", fill: t, ...u }),
        /* @__PURE__ */ e.jsx("path", { d: "M-3,-1 l2.5,0.5 M1,3 l2,0.3 M-2,7 l2,0.3", stroke: a, strokeWidth: 0.8, strokeLinecap: "round" })
      ] });
    case "asparagus":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        [-5, 0, 5].map((o, n) => /* @__PURE__ */ e.jsxs("g", { transform: `rotate(${(n - 1) * 8} ${o} 12)`, children: [
          /* @__PURE__ */ e.jsx("path", { d: `M${o - 2},13 L${o - 2},-7 Q${o},-14 ${o + 2},-7 L${o + 2},13Z`, fill: t, ...u }),
          /* @__PURE__ */ e.jsx("path", { d: `M${o - 2},-6 Q${o},-14 ${o + 2},-6 Q${o},-8 ${o - 2},-6Z`, fill: a }),
          /* @__PURE__ */ e.jsx("path", { d: `M${o - 2},0 l2,-1.5 M${o + 2},5 l-2,-1.5`, stroke: a, strokeWidth: 0.8 })
        ] }, o)),
        /* @__PURE__ */ e.jsx("rect", { x: -8, y: 6, width: 16, height: 3, fill: "#c43a3a", ...u })
      ] });
    case "rhubarb":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("path", { d: "M-9,-6 C-15,-13 -3,-18 1,-12 C7,-17 16,-8 7,-5 C10,0 -12,0 -9,-6Z", fill: r, ...u }),
        [-4, 0, 4].map((o, n) => /* @__PURE__ */ e.jsx("path", { d: `M${o - 1.8},-3 L${o - 1.5 + n},14 L${o + 1.5 + n},14 L${o + 1.8},-3Z`, fill: t, ...u }, o)),
        /* @__PURE__ */ e.jsx("path", { d: "M-4,-1 L-4,4 M0,-1 L0.5,4", stroke: a, strokeWidth: 1.2, opacity: 0.8 })
      ] });
    case "leek":
      return /* @__PURE__ */ e.jsxs("g", { transform: "rotate(-20)", children: [
        /* @__PURE__ */ e.jsx("path", { d: "M-3,-2 C-8,-10 -9,-13 -10,-15 L-6,-15 L-1,-6 L1,-14 L4,-15 L3,-4 C6,-9 9,-13 11,-14 L9,-9 L3,-2Z", fill: r, ...u }),
        /* @__PURE__ */ e.jsx("rect", { x: -3.5, y: -4, width: 7, height: 17, rx: 2, fill: t, ...u }),
        /* @__PURE__ */ e.jsx("rect", { x: -3.5, y: -4, width: 7, height: 5, fill: a, opacity: 0.7 }),
        /* @__PURE__ */ e.jsx("path", { d: "M-2,13 l-1,2 M0,13 l0,2.5 M2,13 l1,2", stroke: "#a89878", strokeWidth: 0.8 })
      ] });
    case "ramp":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("path", { d: "M-2,4 C-12,-2 -12,-12 -7,-15 C-4,-9 -3,-3 -2,4Z", fill: r, ...u }),
        /* @__PURE__ */ e.jsx("path", { d: "M2,4 C12,-2 12,-11 8,-15 C5,-9 3,-3 2,4Z", fill: r, ...u }),
        /* @__PURE__ */ e.jsx("path", { d: "M-1.5,3 L-1.5,9 M1.5,3 L1.5,9", stroke: a, strokeWidth: 2.4 }),
        /* @__PURE__ */ e.jsx("ellipse", { cy: 11, rx: 3.5, ry: 3, fill: t, ...u })
      ] });
    case "fiddlehead":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("path", { d: "M5,13 C5,5 -9,4 -9,-3 C-9,-11 5,-13 7,-5 C8,0 2,2 0,-2 C-1,-4 1,-6 2.5,-4.5", fill: "none", stroke: ds, strokeWidth: 4.4, strokeLinecap: "round" }),
        /* @__PURE__ */ e.jsx("path", { d: "M5,13 C5,5 -9,4 -9,-3 C-9,-11 5,-13 7,-5 C8,0 2,2 0,-2 C-1,-4 1,-6 2.5,-4.5", fill: "none", stroke: t, strokeWidth: 3, strokeLinecap: "round" }),
        /* @__PURE__ */ e.jsx("path", { d: "M-7,-8 l-2,-1.5 M-4,4 l-2,1", stroke: a, strokeWidth: 1.2, strokeLinecap: "round" })
      ] });
    case "pod":
      return /* @__PURE__ */ e.jsxs("g", { transform: "rotate(-30)", children: [
        /* @__PURE__ */ e.jsx("path", { d: "M-13,2 C-6,-7 6,-7 13,-2 C6,5 -6,7 -13,2Z", fill: t, ...u }),
        [-7, -2.5, 2, 6.5].map((o) => /* @__PURE__ */ e.jsx("circle", { cx: o, cy: 0, r: 2.4, fill: a, ...u, strokeWidth: 0.5 }, o)),
        /* @__PURE__ */ e.jsx("path", { d: "M13,-2 q2,-2 1,-4", stroke: t, strokeWidth: 1.4, fill: "none" })
      ] });
    case "lettuce":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("path", { d: "M0,12 C-10,12 -14,4 -12,-2 C-14,-8 -8,-12 -4,-10 C-2,-14 4,-14 5,-10 C10,-12 14,-6 12,-1 C14,5 9,12 0,12Z", fill: t, ...u }),
        /* @__PURE__ */ e.jsx("path", { d: "M0,10 C-6,10 -8,4 -7,0 C-8,-5 -3,-7 0,-5 C3,-7 8,-5 7,0 C8,4 6,10 0,10Z", fill: a, ...u }),
        /* @__PURE__ */ e.jsx("path", { d: "M0,10 L0,-4 M0,4 L-4,0 M0,6 L4,2", stroke: r, strokeWidth: 0.8, fill: "none" })
      ] });
    case "kale":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("path", { d: "M0,14 C-1,6 -2,0 -1,-6 C-6,-6 -10,-10 -8,-13 C-5,-12 -4,-14 -1,-14 C1,-15 3,-13 5,-13 C8,-14 10,-11 8,-9 C11,-7 10,-3 6,-3 C9,0 7,4 2,3 C2,7 1,10 0,14Z", fill: t, ...u }),
        /* @__PURE__ */ e.jsx("path", { d: "M-8,-1 C-12,-1 -13,4 -9,5 C-11,9 -5,10 -2,6Z", fill: t, ...u }),
        /* @__PURE__ */ e.jsx("path", { d: "M0,14 Q0,0 2,-12 M1,-3 L6,-7 M0,3 L-6,2", stroke: a, strokeWidth: 1, fill: "none" })
      ] });
    case "radicchio":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("circle", { cy: 1, r: 11.5, fill: t, ...u }),
        /* @__PURE__ */ e.jsx("path", { d: "M-7,8 Q-2,0 -6,-8 M0,11 Q2,1 0,-10 M7,8 Q3,0 7,-7", stroke: a, strokeWidth: 1.4, fill: "none" }),
        /* @__PURE__ */ e.jsx("path", { d: "M-11,1 Q-6,-2 -3,4", stroke: a, strokeWidth: 0.8, fill: "none" }),
        /* @__PURE__ */ e.jsx(G, { cx: -5, cy: -5 })
      ] });
    case "cabbage":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("circle", { cy: 1, r: 11.5, fill: t, ...u }),
        /* @__PURE__ */ e.jsx("path", { d: "M-11,2 C-9,-8 -2,-10 2,-10 C-4,-6 -6,2 -4,11", fill: "none", stroke: a, strokeWidth: 1 }),
        /* @__PURE__ */ e.jsx("path", { d: "M11,1 C9,-7 4,-10 0,-10 C5,-6 7,2 5,11", fill: "none", stroke: a, strokeWidth: 1 }),
        /* @__PURE__ */ e.jsx("path", { d: "M0,-10 L0,11 M0,-2 L-3,-5 M0,3 L3,0", stroke: a, strokeWidth: 0.8, opacity: 0.8 })
      ] });
    case "broccoli":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("path", { d: "M-3,2 L-4,14 L4,14 L3,2Z", fill: a, ...u }),
        [[-7, -2, 5], [0, -6, 6], [7, -2, 5], [-3, -10, 4], [4, -10, 4], [0, 1, 4.5]].map(([o, n, l], f) => /* @__PURE__ */ e.jsx("circle", { cx: o, cy: n, r: l, fill: t, ...u }, f)),
        [[-7, -3], [0, -7], [7, -3], [3, -10]].map(([o, n], l) => /* @__PURE__ */ e.jsx("circle", { cx: o, cy: n, r: 1, fill: a }, l))
      ] });
    case "cauliflower":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("path", { d: "M-13,6 C-12,-2 -8,2 -6,6 Z M13,6 C12,-2 8,2 6,6Z", fill: a, ...u }),
        /* @__PURE__ */ e.jsx("path", { d: "M-12,6 C-6,14 6,14 12,6 L0,9Z", fill: a, ...u }),
        [[-6, 0, 5], [0, -4, 6], [6, 0, 5], [-2, 4, 4], [3, 4, 4], [0, -9, 3.5]].map(([o, n, l], f) => /* @__PURE__ */ e.jsx("circle", { cx: o, cy: n, r: l, fill: t, ...u }, f))
      ] });
    case "pumpkin":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("ellipse", { cx: -5.5, cy: 2, rx: 7, ry: 10, fill: t, ...u }),
        /* @__PURE__ */ e.jsx("ellipse", { cx: 5.5, cy: 2, rx: 7, ry: 10, fill: t, ...u }),
        /* @__PURE__ */ e.jsx("ellipse", { cx: 0, cy: 2, rx: 5.5, ry: 10.5, fill: t, ...u }),
        /* @__PURE__ */ e.jsx("path", { d: "M0,-8 Q0,-12 3,-14", stroke: Le, strokeWidth: 2.4, fill: "none", strokeLinecap: "round" }),
        /* @__PURE__ */ e.jsx("path", { d: "M3,-10 q5,-3 7,1", stroke: r, strokeWidth: 1, fill: "none" }),
        /* @__PURE__ */ e.jsx("ellipse", { cx: -1.5, cy: -2, rx: 1.2, ry: 5, fill: "#fff", opacity: 0.3 })
      ] });
    case "butternut":
      return /* @__PURE__ */ e.jsxs("g", { transform: "rotate(-20)", children: [
        /* @__PURE__ */ e.jsx("path", { d: "M-3.5,-11 Q0,-13 3.5,-11 L4,-3 C10,0 10,13 0,13 C-10,13 -10,0 -4,-3Z", fill: t, ...u }),
        /* @__PURE__ */ e.jsx("path", { d: "M-5,3 Q0,1 5,3", stroke: a, strokeWidth: 0.8, fill: "none" }),
        /* @__PURE__ */ e.jsx("path", { d: "M0,-12 L0,-15", stroke: Le, strokeWidth: 2.2, strokeLinecap: "round" }),
        /* @__PURE__ */ e.jsx("ellipse", { cx: -3, cy: 4, rx: 1.4, ry: 4, fill: "#fff", opacity: 0.35 })
      ] });
    case "garlic":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("path", { d: "M0,-13 C1,-8 11,-4 10,4 C9,10 5,12 0,12 C-5,12 -9,10 -10,4 C-11,-4 -1,-8 0,-13Z", fill: t, ...u }),
        /* @__PURE__ */ e.jsx("path", { d: "M0,-8 Q-6,2 -2,12 M0,-8 Q6,2 2,12 M-4,-4 Q-10,4 -6,11 M4,-4 Q10,4 6,11", fill: "none", stroke: a, strokeWidth: 0.8, opacity: 0.75 }),
        /* @__PURE__ */ e.jsx("path", { d: "M-2,12 l-1,2 M0,12 l0,2.5 M2,12 l1,2", stroke: "#a89878", strokeWidth: 0.8 })
      ] });
    case "beet":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("path", { d: "M-1,-4 L-6,-13 M1,-4 L5,-14", stroke: a, strokeWidth: 1.4 }),
        /* @__PURE__ */ e.jsx("path", { d: "M-6,-13 C-12,-12 -11,-5 -6,-6 Z M5,-14 C11,-14 12,-7 6,-7Z", fill: r, ...u }),
        /* @__PURE__ */ e.jsx("path", { d: "M0,-5 C7,-5 10,0 9,4 C8,8 4,9 1,10 L0,15 L-1,10 C-4,9 -8,8 -9,4 C-10,0 -7,-5 0,-5Z", fill: t, ...u }),
        /* @__PURE__ */ e.jsx(G, { cx: -4, cy: 0 })
      ] });
    case "potato":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("path", { d: "M-12,0 C-13,-7 -3,-10 3,-9 C10,-8 13,-2 11,4 C9,10 -2,11 -7,8 C-10,6 -12,4 -12,0Z", fill: t, ...u }),
        [[-5, -3], [3, -4], [6, 3], [-2, 4]].map(([o, n], l) => /* @__PURE__ */ e.jsx("path", { d: `M${o - 1},${n} q1,-1 2,0`, stroke: a, strokeWidth: 0.9, fill: "none" }, l)),
        /* @__PURE__ */ e.jsx(G, { cx: -5, cy: -5 })
      ] });
    case "sweetpotato":
      return /* @__PURE__ */ e.jsxs("g", { transform: "rotate(-25)", children: [
        /* @__PURE__ */ e.jsx("path", { d: "M-14,0 C-8,-7 6,-8 14,-1 C6,6 -8,7 -14,0Z", fill: t, ...u }),
        /* @__PURE__ */ e.jsx("path", { d: "M-6,-2 l3,0.5 M2,1 l3,0.4 M-2,3 l2,0", stroke: a, strokeWidth: 0.9, strokeLinecap: "round" }),
        /* @__PURE__ */ e.jsx("ellipse", { cx: -2, cy: -3, rx: 5, ry: 1.2, fill: "#fff", opacity: 0.3 })
      ] });
    case "chestnut":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("path", { d: "M-11,4 C-11,-6 -3,-12 0,-13 C3,-12 11,-6 11,4 C11,9 -11,9 -11,4Z", fill: t, ...u }),
        /* @__PURE__ */ e.jsx("path", { d: "M-11,4 C-11,10 11,10 11,4 C6,6 -6,6 -11,4Z", fill: a, ...u }),
        /* @__PURE__ */ e.jsx("path", { d: "M0,-13 l0,-1.5", stroke: a, strokeWidth: 2, strokeLinecap: "round" }),
        /* @__PURE__ */ e.jsx(G, { cx: -4, cy: -4, rx: 3.5, ry: 1.6 })
      ] });
    case "artichoke":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("path", { d: "M-1.5,10 L-2,15 L2,15 L1.5,10Z", fill: t, ...u }),
        /* @__PURE__ */ e.jsx("ellipse", { cy: 0, rx: 10, ry: 11, fill: t, ...u }),
        [[-6, 6], [0, 7], [6, 6], [-7, 0], [-2, 1], [3, 1], [8, 0], [-5, -5], [0, -5], [5, -5], [-2, -10], [2, -10]].map(([o, n], l) => /* @__PURE__ */ e.jsx("path", { d: `M${o - 3},${n + 1} Q${o},${n - 4} ${o + 3},${n + 1}`, fill: "none", stroke: a, strokeWidth: 1.1 }, l))
      ] });
    case "kiwi":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("circle", { r: 12.5, fill: i.dark ?? "#6a4a2a", ...u }),
        /* @__PURE__ */ e.jsx("circle", { r: 10.5, fill: t }),
        Array.from({ length: 12 }, (o, n) => {
          const l = n * 30 * Math.PI / 180;
          return /* @__PURE__ */ e.jsx("ellipse", { cx: Math.sin(l) * 5.5, cy: -Math.cos(l) * 5.5, rx: 0.6, ry: 1.3, transform: `rotate(${n * 30} ${Math.sin(l) * 5.5} ${-Math.cos(l) * 5.5})`, fill: "#1a1a1a" }, n);
        }),
        /* @__PURE__ */ e.jsx("ellipse", { rx: 3.5, ry: 2.5, fill: a })
      ] });
    case "citrushalf":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("circle", { r: 12.5, fill: t, ...u }),
        /* @__PURE__ */ e.jsx("circle", { r: 11, fill: "#f8eedc" }),
        /* @__PURE__ */ e.jsx("circle", { r: 9.8, fill: a }),
        Array.from({ length: 8 }, (o, n) => {
          const l = n * 45 * Math.PI / 180;
          return /* @__PURE__ */ e.jsx("line", { x1: 0, y1: 0, x2: Math.sin(l) * 10, y2: -Math.cos(l) * 10, stroke: "#f8eedc", strokeWidth: 1.1 }, n);
        }),
        /* @__PURE__ */ e.jsx("circle", { r: 1.6, fill: "#f8eedc" }),
        /* @__PURE__ */ e.jsx("circle", { r: 12.5, fill: "none", ...u })
      ] });
    case "mango":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("path", { d: "M-11,4 C-13,-6 -3,-13 5,-11 C13,-8 13,4 7,9 C1,13 -8,12 -11,4Z", fill: t, ...u }),
        /* @__PURE__ */ e.jsx("path", { d: "M-9,3 C-11,-4 -4,-9 1,-9 C-3,-5 -5,1 -9,3Z", fill: a, opacity: 0.75 }),
        /* @__PURE__ */ e.jsx(ae, { d: "M5,-11 L6,-13.5" }),
        /* @__PURE__ */ e.jsx(te, { c: r, d: "M6,-13 Q12,-16 14,-11 Q9,-10 6,-13Z" })
      ] });
    case "pomelo":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("path", { d: "M0,-12 C7,-12 13,-6 13,2 C13,9 7,13 0,13 C-7,13 -13,9 -13,2 C-13,-6 -7,-12 0,-12Z", fill: t, ...u }),
        /* @__PURE__ */ e.jsx("ellipse", { cx: 4, cy: 5, rx: 6, ry: 5, fill: a, opacity: 0.35 }),
        /* @__PURE__ */ e.jsx(te, { c: r, d: "M0,-11 Q5,-17 11,-13 Q6,-9 0,-11Z" }),
        /* @__PURE__ */ e.jsx(G, { cx: -6, cy: -3 })
      ] });
    case "fennel":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("path", { d: "M-3,-3 L-6,-12 M0,-3 L0,-13 M3,-3 L6,-12", stroke: a, strokeWidth: 2 }),
        [[-6, -12], [0, -13], [6, -12]].map(([o, n], l) => /* @__PURE__ */ e.jsx("path", { d: `M${o},${n} l-3,-2 M${o},${n} l3,-2 M${o},${n + 2} l-3,-1 M${o},${n + 2} l3,-1`, stroke: r, strokeWidth: 1 }, l)),
        /* @__PURE__ */ e.jsx("path", { d: "M-4,-4 C-12,-2 -12,10 -4,12 C-1,13 1,13 4,12 C12,10 12,-2 4,-4Z", fill: t, ...u }),
        /* @__PURE__ */ e.jsx("path", { d: "M0,-3 Q-3,4 -1,12 M0,-3 Q3,4 1,12", stroke: a, strokeWidth: 0.8, fill: "none", opacity: 0.6 })
      ] });
    case "drop":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("path", { d: "M0,-13 C4,-6 10,-1 10,4 C10,10 5,13 0,13 C-5,13 -10,10 -10,4 C-10,-1 -4,-6 0,-13Z", fill: t, ...u }),
        /* @__PURE__ */ e.jsx("path", { d: "M-5,2 C-5,-1 -3,-4 -1,-6", stroke: a, strokeWidth: 2.2, fill: "none", strokeLinecap: "round" }),
        /* @__PURE__ */ e.jsx("path", { d: "M3,6 l1,-3 l1,2 l2,-1 l-1,3 l2,1 l-3,0 l0,2 l-2,-2 l-2,1 l1,-2 l-2,-1Z", fill: "#c43a2a", opacity: 0.85 })
      ] });
    case "pepper":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("path", { d: "M-9,-5 C-12,4 -8,12 -3,11 C-1,13 1,13 3,11 C8,12 12,4 9,-5 C6,-8 -6,-8 -9,-5Z", fill: t, ...u }),
        /* @__PURE__ */ e.jsx("path", { d: "M0,-6 Q-1,4 0,11", stroke: "#00000033", strokeWidth: 1, fill: "none" }),
        /* @__PURE__ */ e.jsx("path", { d: "M-4,-7 Q0,-9 4,-7 L2,-5 L-2,-5Z", fill: a, ...u }),
        /* @__PURE__ */ e.jsx("path", { d: "M0,-8 Q0,-12 3,-14", stroke: a, strokeWidth: 2, fill: "none", strokeLinecap: "round" }),
        /* @__PURE__ */ e.jsx(G, { cx: -5, cy: -1, rx: 1.5, ry: 3.5, rot: 10 })
      ] });
    case "mushroom":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("path", { d: "M-4,1 L-5,12 Q0,14 5,12 L4,1Z", fill: a, ...u }),
        /* @__PURE__ */ e.jsx("path", { d: "M-13,2 C-13,-10 13,-10 13,2 Q0,4.5 -13,2Z", fill: t, ...u }),
        /* @__PURE__ */ e.jsx("ellipse", { cx: -5, cy: -4, rx: 3, ry: 1.4, fill: "#fff", opacity: 0.35 })
      ] });
    case "vinetomato":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("path", { d: "M-12,-10 Q0,-14 12,-9 M-6,-11 L-6,-6 M3,-12 L4,-4", stroke: a, strokeWidth: 1.5, fill: "none", strokeLinecap: "round" }),
        [[-6, 0, 6], [5, 2, 6.5], [-1, 9, 5]].map(([o, n, l], f) => /* @__PURE__ */ e.jsxs("g", { children: [
          /* @__PURE__ */ e.jsx("circle", { cx: o, cy: n, r: l, fill: t, ...u }),
          /* @__PURE__ */ e.jsx("circle", { cx: o - l * 0.4, cy: n - l * 0.4, r: l * 0.22, fill: "#fff", opacity: 0.5 })
        ] }, f))
      ] });
    case "eggplant":
      return /* @__PURE__ */ e.jsxs("g", { transform: "rotate(-30)", children: [
        /* @__PURE__ */ e.jsx("path", { d: "M0,-8 C6,-8 8,-2 8,4 C8,11 4,14 0,14 C-4,14 -8,11 -8,4 C-8,-2 -6,-8 0,-8Z", fill: t, ...u }),
        /* @__PURE__ */ e.jsx("path", { d: "M-5,-8 Q0,-12 5,-8 L3,-5 L0,-7 L-3,-5Z", fill: r, ...u }),
        /* @__PURE__ */ e.jsx("path", { d: "M0,-11 L0,-15", stroke: r, strokeWidth: 2.2, strokeLinecap: "round" }),
        /* @__PURE__ */ e.jsx("ellipse", { cx: -3.5, cy: 2, rx: 1.4, ry: 5, fill: "#fff", opacity: 0.35 })
      ] });
    case "watermelon":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("path", { d: "M-13,-2 A13,13 0 0 0 13,-2Z", fill: t, ...u }),
        /* @__PURE__ */ e.jsx("path", { d: "M-11,-2 A11,11 0 0 0 11,-2Z", fill: "#f4f0d8" }),
        /* @__PURE__ */ e.jsx("path", { d: "M-10,-2 A10,10 0 0 0 10,-2Z", fill: a }),
        [[-5, 1], [0, 3], [5, 1], [-2, 6], [3, 6]].map(([o, n], l) => /* @__PURE__ */ e.jsx("ellipse", { cx: o, cy: n, rx: 0.8, ry: 1.3, fill: i.dark ?? "#1a1a1a" }, l)),
        /* @__PURE__ */ e.jsx("path", { d: "M-13,-2 L13,-2", ...u })
      ] });
    case "melon":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("circle", { cy: 1, r: 12, fill: t, ...u }),
        /* @__PURE__ */ e.jsx("path", { d: "M-9,-6 Q0,-2 9,-6 M-11,1 Q0,5 11,1 M-9,8 Q0,11 9,8 M-4,-10 Q-1,1 -5,12 M4,-10 Q1,1 5,12", stroke: a, strokeWidth: 0.9, fill: "none", opacity: 0.8 }),
        /* @__PURE__ */ e.jsx("path", { d: "M0,-11 L1,-14", stroke: r, strokeWidth: 2, strokeLinecap: "round" })
      ] });
    case "husk":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("path", { d: "M0,-13 C7,-9 12,-1 9,6 C7,11 3,13 0,13 C-3,13 -7,11 -9,6 C-12,-1 -7,-9 0,-13Z", fill: a, ...u }),
        /* @__PURE__ */ e.jsx("path", { d: "M0,-13 L0,13 M0,-13 C-5,-5 -6,5 -3,12 M0,-13 C5,-5 6,5 3,12", stroke: "#c9b07a", strokeWidth: 0.8, fill: "none" }),
        /* @__PURE__ */ e.jsx("circle", { cy: 4, r: 5, fill: t, ...u }),
        /* @__PURE__ */ e.jsx("circle", { cx: -1.6, cy: 2.4, r: 1.2, fill: "#fff", opacity: 0.6 })
      ] });
    case "morel":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("path", { d: "M-3,5 L-4,13 Q0,14.5 4,13 L3,5Z", fill: "#efe4d2", ...u }),
        /* @__PURE__ */ e.jsx("path", { d: "M0,-14 C7,-12 9,-2 7,6 Q0,8 -7,6 C-9,-2 -7,-12 0,-14Z", fill: t, ...u }),
        [[-3, -8], [2, -9], [-4, -2], [1, -3], [5, -2], [-2, 3], [3, 3]].map(([o, n], l) => /* @__PURE__ */ e.jsx("ellipse", { cx: o, cy: n, rx: 1.6, ry: 2.2, fill: a }, l))
      ] });
    case "durian":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("ellipse", { cy: 1, rx: 11, ry: 12, fill: t, ...u }),
        Array.from({ length: 14 }, (o, n) => {
          const l = n * 360 / 14;
          return /* @__PURE__ */ e.jsx("path", { d: "M-1.6,-11.5 L0,-15 L1.6,-11.5Z", fill: t, ...u, transform: `rotate(${l} 0 1)` }, n);
        }),
        [[-4, -3], [3, -5], [5, 3], [-3, 5], [0, 0]].map(([o, n], l) => /* @__PURE__ */ e.jsx("path", { d: `M${o - 1.5},${n + 1} L${o},${n - 1.5} L${o + 1.5},${n + 1}Z`, fill: a }, l)),
        /* @__PURE__ */ e.jsx("path", { d: "M0,-11 L0,-15", stroke: "#6b4423", strokeWidth: 2, strokeLinecap: "round" })
      ] });
    case "mangosteen":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("circle", { cy: 2, r: 11, fill: t, ...u }),
        /* @__PURE__ */ e.jsx("path", { d: "M0,-7 C-6,-11 -9,-6 -4,-5 C-6,-2 -1,-2 0,-4 C1,-2 6,-2 4,-5 C9,-6 6,-11 0,-7Z", fill: r, ...u }),
        /* @__PURE__ */ e.jsx("path", { d: "M0,-8 L0,-12", stroke: r, strokeWidth: 2, strokeLinecap: "round" }),
        /* @__PURE__ */ e.jsx("circle", { cx: -4, cy: -1, r: 1.8, fill: "#fff", opacity: 0.35 })
      ] });
    case "rambutan":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        Array.from({ length: 18 }, (o, n) => {
          const l = n * 360 / 18;
          return /* @__PURE__ */ e.jsx("path", { d: "M0,-9.5 Q2,-13 0.5,-15", stroke: a, strokeWidth: 1.2, fill: "none", strokeLinecap: "round", transform: `rotate(${l} 0 1)` }, n);
        }),
        /* @__PURE__ */ e.jsx("circle", { cy: 1, r: 10, fill: t, ...u }),
        [[-4, -3], [3, -4], [5, 4], [-3, 5], [0, 0]].map(([o, n], l) => /* @__PURE__ */ e.jsx("path", { d: `M${o},${n} q1.5,-2 0.5,-3.5`, stroke: a, strokeWidth: 1, fill: "none" }, l))
      ] });
    case "pricklypear":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("path", { d: "M0,-12 C7,-12 10,-4 9,4 C8,10 4,13 0,13 C-4,13 -8,10 -9,4 C-10,-4 -7,-12 0,-12Z", fill: t, ...u }),
        /* @__PURE__ */ e.jsx("ellipse", { cx: 4, cy: 4, rx: 4.5, ry: 6, fill: a, opacity: 0.5 }),
        [[-4, -6], [2, -8], [5, -2], [-6, 1], [-1, 0], [3, 5], [-4, 7], [1, 10]].map(([o, n], l) => /* @__PURE__ */ e.jsxs("g", { children: [
          /* @__PURE__ */ e.jsx("circle", { cx: o, cy: n, r: 0.9, fill: "#f4e8b0" }),
          /* @__PURE__ */ e.jsx("path", { d: `M${o},${n} l1.2,-1.2 M${o},${n} l-1.2,-1.2`, stroke: "#f4e8b0", strokeWidth: 0.5 })
        ] }, l))
      ] });
    case "koreanmelon":
      return /* @__PURE__ */ e.jsxs("g", { transform: "rotate(-20)", children: [
        /* @__PURE__ */ e.jsx("ellipse", { rx: 9.5, ry: 13, fill: t, ...u }),
        [-5, 0, 5].map((o) => /* @__PURE__ */ e.jsx("path", { d: `M${o},-12.5 Q${o * 1.3},0 ${o},12.5`, stroke: a, strokeWidth: 1.4, fill: "none" }, o)),
        /* @__PURE__ */ e.jsx("path", { d: "M0,-13 L0,-15.5", stroke: "#5a7a3a", strokeWidth: 1.8, strokeLinecap: "round" })
      ] });
    case "dates":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("path", { d: "M-11,-12 Q0,-8 11,-13", stroke: "#8a6a3a", strokeWidth: 1.4, fill: "none" }),
        [[-7, -9], [-1, -8], [6, -10], [-4, -1], [3, -2], [0, 6]].map(([o, n], l) => /* @__PURE__ */ e.jsxs("g", { children: [
          /* @__PURE__ */ e.jsx("ellipse", { cx: o, cy: n + 4, rx: 3.6, ry: 5.2, fill: l > 3 ? a : t, ...u }),
          /* @__PURE__ */ e.jsx("ellipse", { cx: o - 1.2, cy: n + 2, rx: 0.9, ry: 1.8, fill: "#fff", opacity: 0.4 })
        ] }, l))
      ] });
  }
}
function Bs({ art: s, colors: i }) {
  return Ws(s, i);
}
const Ps = { local: "rim-gold", import: "rim-copper", yearround: "rim-silver" }, Ds = { local: "field-local", import: "field-import", yearround: "field-year" };
function Es() {
  return /* @__PURE__ */ e.jsx("svg", { width: "0", height: "0", style: { position: "absolute" }, "aria-hidden": !0, children: /* @__PURE__ */ e.jsxs("defs", { children: [
    /* @__PURE__ */ e.jsxs("linearGradient", { id: "rim-gold", x1: "0", y1: "0", x2: "1", y2: "1", children: [
      /* @__PURE__ */ e.jsx("stop", { offset: "0", stopColor: "#f6e2a2" }),
      /* @__PURE__ */ e.jsx("stop", { offset: "0.45", stopColor: "#c99a3e" }),
      /* @__PURE__ */ e.jsx("stop", { offset: "0.7", stopColor: "#8a6424" }),
      /* @__PURE__ */ e.jsx("stop", { offset: "1", stopColor: "#e2c27a" })
    ] }),
    /* @__PURE__ */ e.jsxs("linearGradient", { id: "rim-copper", x1: "0", y1: "0", x2: "1", y2: "1", children: [
      /* @__PURE__ */ e.jsx("stop", { offset: "0", stopColor: "#f4c4a0" }),
      /* @__PURE__ */ e.jsx("stop", { offset: "0.45", stopColor: "#c0703e" }),
      /* @__PURE__ */ e.jsx("stop", { offset: "0.7", stopColor: "#7e3e1e" }),
      /* @__PURE__ */ e.jsx("stop", { offset: "1", stopColor: "#dc9c72" })
    ] }),
    /* @__PURE__ */ e.jsxs("linearGradient", { id: "rim-silver", x1: "0", y1: "0", x2: "1", y2: "1", children: [
      /* @__PURE__ */ e.jsx("stop", { offset: "0", stopColor: "#ffffff" }),
      /* @__PURE__ */ e.jsx("stop", { offset: "0.45", stopColor: "#b4b8bc" }),
      /* @__PURE__ */ e.jsx("stop", { offset: "0.7", stopColor: "#70767c" }),
      /* @__PURE__ */ e.jsx("stop", { offset: "1", stopColor: "#d8dcdf" })
    ] }),
    /* @__PURE__ */ e.jsxs("radialGradient", { id: "field-local", cx: "0.35", cy: "0.3", r: "0.8", children: [
      /* @__PURE__ */ e.jsx("stop", { offset: "0", stopColor: "#fffaf0" }),
      /* @__PURE__ */ e.jsx("stop", { offset: "1", stopColor: "#efe2c4" })
    ] }),
    /* @__PURE__ */ e.jsxs("radialGradient", { id: "field-import", cx: "0.35", cy: "0.3", r: "0.8", children: [
      /* @__PURE__ */ e.jsx("stop", { offset: "0", stopColor: "#f7fbfb" }),
      /* @__PURE__ */ e.jsx("stop", { offset: "1", stopColor: "#d6e4e6" })
    ] }),
    /* @__PURE__ */ e.jsxs("radialGradient", { id: "field-year", cx: "0.35", cy: "0.3", r: "0.8", children: [
      /* @__PURE__ */ e.jsx("stop", { offset: "0", stopColor: "#f6faef" }),
      /* @__PURE__ */ e.jsx("stop", { offset: "1", stopColor: "#d9e4c8" })
    ] }),
    /* @__PURE__ */ e.jsxs("radialGradient", { id: "center-disk", cx: "0.4", cy: "0.35", r: "0.75", children: [
      /* @__PURE__ */ e.jsx("stop", { offset: "0", stopColor: "#fffaf0" }),
      /* @__PURE__ */ e.jsx("stop", { offset: "1", stopColor: "#efe4cc" })
    ] }),
    /* @__PURE__ */ e.jsxs("radialGradient", { id: "center-disk-dark", cx: "0.4", cy: "0.35", r: "0.75", children: [
      /* @__PURE__ */ e.jsx("stop", { offset: "0", stopColor: "#2e281f" }),
      /* @__PURE__ */ e.jsx("stop", { offset: "1", stopColor: "#1a1611" })
    ] }),
    /* @__PURE__ */ e.jsx("filter", { id: "pin-shadow", x: "-50%", y: "-50%", width: "200%", height: "200%", children: /* @__PURE__ */ e.jsx("feDropShadow", { dx: "0", dy: "1.6", stdDeviation: "1.6", floodColor: "#3a2a10", floodOpacity: "0.35" }) }),
    /* @__PURE__ */ e.jsx("filter", { id: "soft-shadow", x: "-20%", y: "-20%", width: "140%", height: "140%", children: /* @__PURE__ */ e.jsx("feDropShadow", { dx: "0", dy: "6", stdDeviation: "10", floodColor: "#3a2a10", floodOpacity: "0.18" }) })
  ] }) });
}
const Ze = k.memo(function({ item: i, r: t, status: a = "season" }) {
  const r = (t - 3.2) / 14.5;
  return /* @__PURE__ */ e.jsxs("g", { className: `badge s-${a}`, children: [
    a === "peak" && /* @__PURE__ */ e.jsx("circle", { className: "peak-halo", r: t + 5, fill: "none", stroke: i.colors.main, strokeWidth: 2 }),
    /* @__PURE__ */ e.jsx("circle", { r: t + 2.2, fill: `url(#${Ps[i.origin]})`, filter: "url(#pin-shadow)" }),
    /* @__PURE__ */ e.jsx("circle", { r: t - 0.3, fill: `url(#${Ds[i.origin]})`, stroke: "#00000026", strokeWidth: 0.6 }),
    /* @__PURE__ */ e.jsx("g", { transform: `scale(${r})`, children: /* @__PURE__ */ e.jsx(Bs, { art: i.art, colors: i.colors }) }),
    /* @__PURE__ */ e.jsx(
      "path",
      {
        d: `M${-t * 0.72},${-t * 0.18} A${t * 0.74},${t * 0.74} 0 0 1 ${-t * 0.1},${-t * 0.73}`,
        stroke: "#fff",
        strokeWidth: t * 0.1,
        strokeLinecap: "round",
        fill: "none",
        opacity: 0.6
      }
    )
  ] });
});
function Fe({ item: s, size: i = 32, status: t }) {
  return /* @__PURE__ */ e.jsx("svg", { width: i, height: i, viewBox: "-22 -22 44 44", "aria-hidden": !0, className: "mini-badge", children: /* @__PURE__ */ e.jsx(Ze, { item: s, r: 18, status: t === "peak" ? "season" : t }) });
}
const us = k.createContext({ status: "loading" }), Ks = 3 * 60 * 60 * 1e3;
function Zs({ children: s }) {
  const [i, t] = k.useState({ status: "loading" });
  return k.useEffect(() => {
    let a = !0;
    const r = new AbortController(), c = () => Ns(r.signal).then((n) => a && t({ status: "ready", byItem: n })).catch(() => a && t((n) => n.status === "ready" ? n : { status: "error" }));
    c();
    const o = setInterval(c, Ks);
    return () => {
      a = !1, r.abort(), clearInterval(o);
    };
  }, []), /* @__PURE__ */ e.jsx(us.Provider, { value: i, children: s });
}
const _e = () => k.useContext(us), Os = { winter: "#e9eff2", spring: "#6a4a30", summer: "#77583a", autumn: "#6e4a2e" }, Ve = {
  winter: ["#8a7a5a", "#9a8a6a", "#7a6a4e"],
  spring: ["#8fcf5a", "#a8dc6a", "#7abf4a", "#b6e27a"],
  summer: ["#4f9a3a", "#3f8a32", "#5fae44", "#6ab84a"],
  autumn: ["#c9a24a", "#b8903a", "#d9b45a", "#a88a3a"]
}, Qs = { winter: 12, spring: 30, summer: 44, autumn: 34 }, Rs = { winter: [4, 9], spring: [10, 22], summer: [20, 40], autumn: [14, 28] }, _s = {
  winter: [],
  spring: ["#b48ad8", "#f2d24a", "#fbf6fb", "#e86a9a", "#8a9ae8"],
  summer: ["#f2c42a", "#e8503a", "#7a8ae0", "#ffffff", "#f08a3a", "#e85a9a"],
  autumn: ["#d9a42a", "#8a6ac8", "#e8c44a"]
}, Ye = ["#d9542a", "#e8962a", "#b8362a", "#c9a22a", "#a8462a"], ue = (s, i) => `rotate(${s.toFixed(2)}) translate(0 ${-i})`, Ts = k.memo(function({ soil0: i, soil1: t, plants: a, dark: r = !1 }) {
  const c = Ue(7), o = [], n = [];
  for (let m = 0; m < 12; m++) {
    const g = $e(m), p = m * 30;
    o.push(/* @__PURE__ */ e.jsx("path", { d: fe(i, t, p, p + 30), fill: r && g === "winter" ? "#a9bac4" : Os[g] }, `soil${m}`));
    for (let d = 0; d < Qs[g]; d++) {
      const y = p + c() * 30, [b, N] = Rs[g], L = b + c() * (N - b), Q = (c() - 0.5) * L * 0.5, x = 0.9 + c() * 0.9, C = Ve[g][Math.floor(c() * Ve[g].length)];
      o.push(
        /* @__PURE__ */ e.jsx("g", { transform: ue(y, t - 1), children: /* @__PURE__ */ e.jsx(
          "path",
          {
            className: "sway",
            style: { animationDelay: `${(-c() * 4).toFixed(2)}s`, animationDuration: `${(3 + c() * 2.5).toFixed(2)}s` },
            d: `M${-x},0 Q${Q * 0.3 - x * 0.4},${-L * 0.55} ${Q},${-L} Q${Q * 0.3 + x * 0.4},${-L * 0.55} ${x},0Z`,
            fill: C
          }
        ) }, `g${m}-${d}`)
      );
    }
    const j = _s[g], h = g === "summer" ? 7 : g === "spring" ? 6 : g === "autumn" ? 4 : 0;
    for (let d = 0; d < h; d++) {
      const y = p + 2 + c() * 26, b = (g === "summer" ? 24 : 14) + c() * 16, N = j[Math.floor(c() * j.length)], L = g === "summer" && c() < 0.18, Q = L ? 4.4 : 2.4 + c() * 1.2;
      n.push(
        /* @__PURE__ */ e.jsx("g", { transform: ue(y, t - 1), children: /* @__PURE__ */ e.jsxs("g", { className: "sway", style: { animationDelay: `${(-c() * 4).toFixed(2)}s` }, children: [
          /* @__PURE__ */ e.jsx("path", { d: `M0,0 Q${(c() - 0.5) * 6},${-b / 2} 0,${-b}`, stroke: "#4a8a3a", strokeWidth: 1, fill: "none" }),
          /* @__PURE__ */ e.jsx("ellipse", { cx: 2.5, cy: -b * 0.45, rx: 2.6, ry: 1.1, fill: "#5a9a3a", transform: `rotate(-30 2.5 ${-b * 0.45})` }),
          [0, 72, 144, 216, 288].map((x) => /* @__PURE__ */ e.jsx("ellipse", { cx: 0, cy: -b - Q * 0.75, rx: Q * 0.55, ry: Q * 0.85, fill: L ? "#f2c42a" : N, transform: `rotate(${x} 0 ${-b})` }, x)),
          /* @__PURE__ */ e.jsx("circle", { cy: -b, r: Q * 0.45, fill: L ? "#6a3a1a" : "#f6d24a" })
        ] }) }, `f${m}-${d}`)
      );
    }
    if (r && (g === "summer" || m === 8))
      for (let d = 0; d < 7; d++) {
        const y = p + c() * 30, b = t + 10 + c() * 50;
        n.push(
          /* @__PURE__ */ e.jsx("g", { transform: ue(y, b), children: /* @__PURE__ */ e.jsx("circle", { className: "firefly", style: { animationDelay: `${(-c() * 4).toFixed(2)}s`, animationDuration: `${(2.5 + c() * 2.5).toFixed(2)}s` }, r: 1.6, fill: "#f6e27a" }) }, `ff${m}-${d}`)
        );
      }
    if (g === "autumn")
      for (let d = 0; d < 9; d++) {
        const y = p + c() * 30, b = c() * 360, N = Ye[Math.floor(c() * Ye.length)];
        n.push(
          /* @__PURE__ */ e.jsxs("g", { transform: `${ue(y, t - 2 + c() * 6)} rotate(${b.toFixed(0)})`, children: [
            /* @__PURE__ */ e.jsx("path", { d: "M0,-3.5 C2.5,-2 2.5,2 0,3.5 C-2.5,2 -2.5,-2 0,-3.5Z", fill: N }),
            /* @__PURE__ */ e.jsx("path", { d: "M0,-3.5 L0,3.5", stroke: "#00000033", strokeWidth: 0.4 })
          ] }, `l${m}-${d}`)
        );
      }
    if (g === "winter") {
      for (let d = 0; d < 2; d++) {
        const y = p + 6 + d * 14 + c() * 6, b = 18 + c() * 12;
        n.push(
          /* @__PURE__ */ e.jsxs("g", { transform: ue(y, t - 1), children: [
            /* @__PURE__ */ e.jsx("rect", { x: -1, y: -3, width: 2, height: 3, fill: "#5a3a22" }),
            [0, 1, 2].map((N) => {
              const L = -3 - N * (b / 3.4), Q = (3 - N) * 3 + 1;
              return /* @__PURE__ */ e.jsxs("g", { children: [
                /* @__PURE__ */ e.jsx("path", { d: `M${-Q},${L} L0,${L - b / 2.4} L${Q},${L}Z`, fill: "#2f5a42" }),
                /* @__PURE__ */ e.jsx("path", { d: `M${-Q * 0.6},${L - b / 6} L0,${L - b / 2.4} L${Q * 0.6},${L - b / 6}`, fill: "#f6fafc", opacity: 0.9 })
              ] }, N);
            })
          ] }, `p${m}-${d}`)
        );
      }
      for (let d = 0; d < 10; d++) {
        const y = p + c() * 30, b = t + 8 + c() * 50;
        n.push(
          /* @__PURE__ */ e.jsx("g", { transform: ue(y, b), children: /* @__PURE__ */ e.jsx("circle", { className: "snow", style: { animationDelay: `${(-c() * 6).toFixed(2)}s` }, r: 0.9 + c() * 1.3, fill: "#ffffff", stroke: "#c9d6dd", strokeWidth: 0.3 }) }, `s${m}-${d}`)
        );
      }
    }
  }
  const l = Ue(42), f = a.map((m) => {
    const g = m.angle + (l() - 0.5) * 8, p = 30 + l() * 18, j = (l() - 0.5) * 8;
    return /* @__PURE__ */ e.jsx("g", { transform: ue(g, t - 1), children: /* @__PURE__ */ e.jsxs("g", { className: "sway slow", style: { animationDelay: `${(-l() * 5).toFixed(2)}s` }, children: [
      /* @__PURE__ */ e.jsx("path", { d: `M0,0 Q${j},${-p / 2} ${j * 0.6},${-p}`, stroke: m.leaf, strokeWidth: 1.6, fill: "none" }),
      /* @__PURE__ */ e.jsx("path", { d: `M0,${-p * 0.35} C5,${-p * 0.42} 9,${-p * 0.55} 10,${-p * 0.62} C5,${-p * 0.6} 2,${-p * 0.5} 0,${-p * 0.35}Z`, fill: m.leaf }),
      /* @__PURE__ */ e.jsx("path", { d: `M0,${-p * 0.55} C-5,${-p * 0.62} -9,${-p * 0.75} -10,${-p * 0.82} C-5,${-p * 0.8} -2,${-p * 0.7} 0,${-p * 0.55}Z`, fill: m.leaf }),
      /* @__PURE__ */ e.jsx("circle", { cx: j * 0.6, cy: -p - 3, r: 4.6, fill: m.fruit, stroke: "#a8843c", strokeWidth: 0.7 }),
      /* @__PURE__ */ e.jsx("circle", { cx: j * 0.6 - 1.4, cy: -p - 4.4, r: 1.2, fill: "#fff", opacity: 0.6 })
    ] }) }, `plant-${m.id}`);
  });
  return /* @__PURE__ */ e.jsxs("g", { className: "flora", pointerEvents: "none", children: [
    o,
    f,
    n
  ] });
}), S = {
  center: 92,
  yrIn: 98,
  yrOut: 148,
  impIn: 150,
  impOut: 262,
  locIn: 264,
  locOut: 398,
  monthIn: 400,
  monthOut: 430,
  soil0: 430,
  soil1: 446
}, zs = {
  light: {
    band: {
      winter: ["#e3ebef", "#edf2f4"],
      spring: ["#e2eed3", "#eef4e4"],
      summer: ["#f5e6b8", "#f8efd2"],
      autumn: ["#f1d6b8", "#f6e5d2"]
    },
    month: { winter: "#b9ccd6", spring: "#b5d29a", summer: "#ecc96a", autumn: "#e0a46e" },
    year: "#f1ede2",
    base: "#fbf6ea",
    divider: "#7a5a2a",
    wedge: "#fffdf6",
    wedgeOpacity: 0.35,
    disk: "center-disk"
  },
  dark: {
    band: {
      winter: ["#1d272e", "#222c32"],
      spring: ["#1e2a1b", "#243021"],
      summer: ["#30281a", "#372f20"],
      autumn: ["#33231b", "#3a2a21"]
    },
    month: { winter: "#46606e", spring: "#4c6b38", summer: "#8a6a26", autumn: "#8a4e2c" },
    year: "#211e19",
    base: "#1c1914",
    divider: "#e8d4a8",
    wedge: "#fff4d6",
    wedgeOpacity: 0.07,
    disk: "center-disk-dark"
  }
};
function Gs() {
  const s = je.filter((r) => r.origin === "local"), i = je.filter((r) => r.origin === "import"), t = je.filter((r) => r.origin === "yearround"), a = t.map((r, c) => {
    const o = c * 360 / t.length + 45, [n, l] = ne((S.yrIn + S.yrOut) / 2, o);
    return { item: r, anchor: o, run: [], main: !0, x: n, y: l, r: 13, angle: o };
  });
  return [
    ...He(s, [288, 327, 366], 17),
    ...He(i, [174, 210, 245], 16),
    ...a
  ];
}
function Je(s, i, t, a) {
  const { status: r } = ke(s, i);
  return !t.length || t.includes(i) ? r : cs(s).some((o) => o !== t && o.includes(i)) ? "off" : a ? r : "off";
}
function Xe({ r: s }) {
  const i = s * 0.78, t = -s * 0.78;
  return /* @__PURE__ */ e.jsxs("g", { className: "sale-tag", transform: `translate(${i} ${t})`, children: [
    /* @__PURE__ */ e.jsx("circle", { r: 5.2, fill: "#c8384a", stroke: "url(#rim-gold)", strokeWidth: 1.4 }),
    /* @__PURE__ */ e.jsx("text", { y: 2.4, textAnchor: "middle", fontSize: 6.5, fontWeight: 700, fill: "#fff", children: "%" })
  ] });
}
function qs({ month: s, rot: i, visible: t, focusId: a, onHover: r, onMove: c, onLeave: o, onPick: n, onMonth: l, dark: f }) {
  var Q;
  const m = k.useMemo(Gs, []), g = zs[f ? "dark" : "light"], p = ee(), j = _e(), h = k.useMemo(() => {
    const x = /* @__PURE__ */ new Set();
    if (j.status === "ready")
      for (const [C, D] of j.byItem) D.some((B) => Re(B)) && x.add(C);
    return x;
  }, [j]), d = k.useMemo(
    () => m.filter((x) => x.item.origin === "local").map((x, C) => ({ id: `${x.item.id}-${C}`, angle: x.anchor, fruit: x.item.colors.main, leaf: x.item.colors.leaf ?? "#4a8a3a" })),
    [m]
  ), y = ((Q = m.find((x) => x.item.id === a)) == null ? void 0 : Q.item) ?? null, b = k.useMemo(() => {
    let x = 0, C = 0;
    for (const D of je) {
      const B = ke(D, s).status;
      B !== "peak" && B !== "season" || (D.origin === "import" ? C++ : D.origin === "local" && x++);
    }
    return { local: x, imp: C };
  }, [s]), N = k.useMemo(() => {
    const x = [];
    for (let C = 0; C < 12; C++) {
      const D = $e(C), B = C * 30, I = B + 30;
      x.push(
        /* @__PURE__ */ e.jsx("path", { d: fe(S.locIn, S.locOut, B, I), fill: g.band[D][0] }, `loc${C}`),
        /* @__PURE__ */ e.jsx("path", { d: fe(S.impIn, S.impOut, B, I), fill: g.band[D][1] }, `imp${C}`),
        /* @__PURE__ */ e.jsx("path", { d: fe(S.yrIn, S.yrOut, B, I), fill: g.year }, `yr${C}`)
      );
      const [V, F] = ne(S.yrIn, B), [Z, _] = ne(S.monthOut, B);
      x.push(/* @__PURE__ */ e.jsx("line", { x1: V, y1: F, x2: Z, y2: _, stroke: g.divider, strokeOpacity: f ? 0.08 : 0.14, strokeWidth: 1 }, `div${C}`));
    }
    return x;
  }, [g, f]), L = (x) => $e(x) === "winter";
  return /* @__PURE__ */ e.jsxs("svg", { className: "wheel", viewBox: "-540 -540 1080 1080", role: "img", "aria-label": p.t.wheelLabel(p.months[s]), children: [
    /* @__PURE__ */ e.jsxs("g", { transform: `rotate(${i})`, children: [
      /* @__PURE__ */ e.jsx("circle", { r: S.monthOut, fill: g.base, filter: "url(#soft-shadow)" }),
      N,
      /* @__PURE__ */ e.jsx("circle", { r: S.locIn - 1, fill: "none", stroke: "#a8843c", strokeOpacity: 0.35, strokeWidth: 1.2 }),
      /* @__PURE__ */ e.jsx("circle", { r: S.impIn - 1, fill: "none", stroke: "#a8843c", strokeOpacity: 0.35, strokeWidth: 1.2 }),
      /* @__PURE__ */ e.jsx("circle", { r: S.locOut + 1, fill: "none", stroke: "#a8843c", strokeOpacity: 0.5, strokeWidth: 1.5 }),
      Array.from({ length: 12 }, (x, C) => {
        const [D, B] = ne((S.monthIn + S.monthOut) / 2, C * 30 + 15);
        return /* @__PURE__ */ e.jsxs("g", { className: "month-seg", onClick: () => l(C), children: [
          /* @__PURE__ */ e.jsx(
            "path",
            {
              d: fe(S.monthIn, S.monthOut, C * 30 + 0.4, C * 30 + 29.6),
              fill: g.month[$e(C)],
              opacity: C === s ? 1 : 0.7
            }
          ),
          /* @__PURE__ */ e.jsx(
            "text",
            {
              x: D,
              y: B,
              transform: `rotate(${-i} ${D} ${B})`,
              className: `month-label${C === s ? " current" : ""}${L(C) ? " cool" : ""}`,
              textAnchor: "middle",
              dominantBaseline: "central",
              children: p.mon[C].toUpperCase()
            }
          )
        ] }, `m${C}`);
      }),
      /* @__PURE__ */ e.jsx(Ts, { soil0: S.soil0, soil1: S.soil1, plants: d, dark: f }),
      y && y.sources.map((x, C) => {
        const [D, B] = y.origin === "local" ? [S.locIn, S.locOut] : y.origin === "import" ? [S.impIn, S.impOut] : [S.yrIn, S.yrOut];
        return [
          [x.storage ?? [], 0.12],
          [x.months, 0.22],
          [x.peak ?? [], 0.3]
        ].flatMap(
          ([V, F], Z) => is(V).map(([_, O]) => /* @__PURE__ */ e.jsx(
            "path",
            {
              d: fe(D + 2, B - 2, _ * 30 + 1, _ * 30 + O * 30 - 1),
              fill: y.colors.main,
              opacity: F,
              pointerEvents: "none"
            },
            `arc${C}-${Z}-${_}`
          ))
        );
      })
    ] }),
    /* @__PURE__ */ e.jsx("path", { d: fe(S.yrIn, S.monthOut, -15, 15), fill: g.wedge, opacity: g.wedgeOpacity, stroke: "#a8843c", strokeOpacity: 0.55, strokeWidth: 1.2, pointerEvents: "none" }),
    /* @__PURE__ */ e.jsx("path", { d: "M0,-394 l-7,-11 l14,0Z", fill: "#a8843c", pointerEvents: "none" }),
    /* @__PURE__ */ e.jsxs("g", { transform: `rotate(${i})`, children: [
      m.map(({ item: x, x: C, y: D, r: B, run: I, main: V }, F) => {
        if (!t.has(x.id)) return null;
        const Z = Je(x, s, I, V), _ = x.id === a;
        return /* @__PURE__ */ e.jsxs(
          "g",
          {
            transform: `translate(${C.toFixed(2)} ${D.toFixed(2)}) rotate(${-i})`,
            className: `pin${_ ? " active" : ""}`,
            tabIndex: 0,
            role: "button",
            "aria-label": `${p.item(x).name}: ${p.t.status[Z]}`,
            onMouseEnter: (O) => r(x, O),
            onMouseMove: c,
            onMouseLeave: o,
            onFocus: () => r(x, null),
            onBlur: o,
            onClick: () => n(x),
            onKeyDown: (O) => {
              (O.key === "Enter" || O.key === " ") && (O.preventDefault(), n(x));
            },
            children: [
              /* @__PURE__ */ e.jsx("circle", { className: "pin-hit", r: B + 2, fill: "none", pointerEvents: "all" }),
              /* @__PURE__ */ e.jsxs("g", { className: "pin-inner", pointerEvents: "none", children: [
                /* @__PURE__ */ e.jsx(Ze, { item: x, r: B, status: Z }),
                h.has(x.id) && /* @__PURE__ */ e.jsx(Xe, { r: B })
              ] })
            ]
          },
          `${x.id}-${F}`
        );
      }),
      m.filter((x) => x.item.id === a && t.has(x.item.id)).map((x, C) => /* @__PURE__ */ e.jsx("g", { transform: `translate(${x.x.toFixed(2)} ${x.y.toFixed(2)}) rotate(${-i})`, className: "pin-overlay", pointerEvents: "none", children: /* @__PURE__ */ e.jsxs("g", { className: "pin-inner", children: [
        /* @__PURE__ */ e.jsx(Ze, { item: x.item, r: x.r, status: Je(x.item, s, x.run, x.main) }),
        h.has(x.item.id) && /* @__PURE__ */ e.jsx(Xe, { r: x.r })
      ] }) }, `focus-${C}`))
    ] }),
    /* @__PURE__ */ e.jsxs("g", { pointerEvents: "none", children: [
      /* @__PURE__ */ e.jsx("circle", { r: S.center, fill: `url(#${g.disk})`, stroke: "url(#rim-gold)", strokeWidth: 5, filter: "url(#pin-shadow)" }),
      /* @__PURE__ */ e.jsx("circle", { r: S.center - 9, fill: "none", stroke: "#a8843c", strokeOpacity: 0.4, strokeWidth: 0.8 }),
      /* @__PURE__ */ e.jsx("text", { y: -22, className: "center-kicker", textAnchor: "middle", children: p.t.kicker }),
      /* @__PURE__ */ e.jsx("text", { y: 12, className: "center-month", textAnchor: "middle", children: p.months[s] }),
      /* @__PURE__ */ e.jsx("text", { y: 38, className: "center-counts", textAnchor: "middle", children: p.t.counts(b.local, b.imp) })
    ] })
  ] });
}
const fs = Object.fromEntries(
  os.filter((s) => s.tracker).map((s) => [s.tracker, { name: s.name, color: s.color ?? "#a8843c" }])
), Se = (s) => {
  var i;
  return ((i = fs[s]) == null ? void 0 : i.name) ?? s;
}, Oe = (s) => {
  var i;
  return ((i = fs[s]) == null ? void 0 : i.color) ?? "#a8843c";
};
function hs() {
  const { lang: s } = ee(), i = new Intl.DateTimeFormat(s === "de" ? "de-DE" : "en-CA", { day: "numeric", month: "short" });
  return (t) => i.format(/* @__PURE__ */ new Date(`${t}T12:00:00`));
}
function Hs({ rows: s, per: i }) {
  const t = hs(), a = s.map((d) => ({ r: d, c: le(d) })).filter((d) => d.c && d.c.per === i).map((d) => ({ store: d.r.store, t: Date.parse(d.r.observed_on), cents: d.c.cents, day: d.r.observed_on })).sort((d, y) => d.t - y.t);
  if (a.length < 2) return null;
  const r = 320, c = 120, o = { l: 40, r: 10, t: 10, b: 22 }, n = a[0].t, l = Math.max(a[a.length - 1].t, n + 7 * 864e5), f = Math.min(...a.map((d) => d.cents)), m = Math.max(...a.map((d) => d.cents)), g = Math.max(m - f, 20), p = (d) => o.l + (d - n) / (l - n) * (r - o.l - o.r), j = (d) => o.t + (1 - (d - f + g * 0.1) / (g * 1.2)) * (c - o.t - o.b), h = [...new Set(a.map((d) => d.store))];
  return /* @__PURE__ */ e.jsxs("svg", { className: "deal-chart", viewBox: `0 0 ${r} ${c}`, role: "img", "aria-label": "price history", children: [
    /* @__PURE__ */ e.jsx("line", { x1: o.l, x2: r - o.r, y1: c - o.b, y2: c - o.b, className: "axis" }),
    /* @__PURE__ */ e.jsx("text", { x: o.l - 6, y: j(m) + 4, className: "tick", textAnchor: "end", children: Ne(m) }),
    m !== f && /* @__PURE__ */ e.jsx("text", { x: o.l - 6, y: j(f) + 4, className: "tick", textAnchor: "end", children: Ne(f) }),
    /* @__PURE__ */ e.jsx("text", { x: o.l, y: c - 6, className: "tick", children: t(a[0].day) }),
    /* @__PURE__ */ e.jsx("text", { x: r - o.r, y: c - 6, className: "tick", textAnchor: "end", children: t(a[a.length - 1].day) }),
    h.map((d) => {
      const y = a.filter((b) => b.store === d);
      return /* @__PURE__ */ e.jsxs("g", { children: [
        y.length > 1 && /* @__PURE__ */ e.jsx(
          "polyline",
          {
            points: y.map((b) => `${p(b.t)},${j(b.cents)}`).join(" "),
            fill: "none",
            stroke: Oe(d),
            strokeWidth: 1.5,
            strokeOpacity: 0.7
          }
        ),
        y.map((b, N) => /* @__PURE__ */ e.jsx("circle", { cx: p(b.t), cy: j(b.cents), r: 3.2, fill: Oe(d), stroke: "var(--paper-2)", strokeWidth: 1, children: /* @__PURE__ */ e.jsx("title", { children: `${Se(d)} · ${t(b.day)} · ${Ne(b.cents)}/${i}` }) }, N))
      ] }, d);
    })
  ] });
}
function Us({ item: s }) {
  var j;
  const i = _e(), { t } = ee(), a = hs();
  if (i.status === "loading") return /* @__PURE__ */ e.jsx("p", { className: "fine", children: t.deals.loading });
  if (i.status === "error") return /* @__PURE__ */ e.jsx("p", { className: "fine", children: t.deals.error });
  const r = i.byItem.get(s.id) ?? [], c = r.filter((h) => Re(h)), o = /* @__PURE__ */ new Set(), n = c.filter((h) => {
    const d = `${h.store}|${h.name}|${h.price_cents}`;
    return o.has(d) ? !1 : (o.add(d), !0);
  }), l = r.map((h) => {
    var d;
    return (d = le(h)) == null ? void 0 : d.per;
  }).filter(Boolean), f = l.filter((h) => h === "lb").length >= l.filter((h) => h === "ea").length ? "lb" : "ea", m = r.filter((h) => {
    var d;
    return ((d = le(h)) == null ? void 0 : d.per) === f;
  }), g = m.reduce(
    (h, d) => !h || le(d).cents < le(h).cents ? d : h,
    null
  ), p = r.reduce((h, d) => d.observed_on < h ? d.observed_on : h, ((j = r[0]) == null ? void 0 : j.observed_on) ?? "");
  return /* @__PURE__ */ e.jsxs("div", { className: "deals", children: [
    n.length === 0 ? /* @__PURE__ */ e.jsx("p", { className: "fine", children: t.deals.none }) : /* @__PURE__ */ e.jsx("ul", { className: "deal-list", children: n.map((h) => /* @__PURE__ */ e.jsxs("li", { children: [
      /* @__PURE__ */ e.jsxs("span", { className: "deal-store", children: [
        /* @__PURE__ */ e.jsx("i", { style: { background: Oe(h.store) } }),
        Se(h.store)
      ] }),
      /* @__PURE__ */ e.jsx("span", { className: "deal-price", children: ls(h) }),
      /* @__PURE__ */ e.jsxs("span", { className: "deal-line", children: [
        h.name,
        h.valid_to && ` · ${t.deals.until(a(h.valid_to))}`
      ] })
    ] }, `${h.store}|${h.name}|${h.price_cents}`)) }),
    n.some((h) => !le(h)) && /* @__PURE__ */ e.jsx("p", { className: "fine", children: t.deals.unitNote }),
    r.length > 0 && /* @__PURE__ */ e.jsxs("div", { className: "deal-history", children: [
      /* @__PURE__ */ e.jsx("h4", { children: t.deals.history }),
      /* @__PURE__ */ e.jsx(Hs, { rows: r, per: f }),
      /* @__PURE__ */ e.jsxs("p", { className: "fine", children: [
        t.deals.since(r.length, a(p)),
        g && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          " · ",
          t.deals.lowest(`${Ne(le(g).cents)}/${f}`, Se(g.store), a(g.observed_on))
        ] })
      ] }),
      m.length < 2 && /* @__PURE__ */ e.jsx("p", { className: "fine", children: t.deals.building })
    ] })
  ] });
}
function Vs({ onPick: s, items: i }) {
  const t = _e(), a = ee();
  if (t.status !== "ready") return /* @__PURE__ */ e.jsx("p", { className: "fine", children: t.status === "loading" ? a.t.deals.loading : a.t.deals.error });
  const r = i.map((c) => {
    const o = (t.byItem.get(c.id) ?? []).filter((l) => Re(l));
    if (!o.length) return null;
    const n = [...o].sort((l, f) => {
      var m, g;
      return (((m = le(l)) == null ? void 0 : m.cents) ?? 1e9) - (((g = le(f)) == null ? void 0 : g.cents) ?? 1e9);
    })[0];
    return { p: c, best: n };
  }).filter(Boolean);
  return r.length ? /* @__PURE__ */ e.jsx("div", { className: "chips", children: r.map(({ p: c, best: o }) => /* @__PURE__ */ e.jsxs("button", { className: "chip deal-chip", onClick: () => s(c), children: [
    /* @__PURE__ */ e.jsx(Fe, { item: c, size: 26 }),
    a.item(c).name,
    /* @__PURE__ */ e.jsxs("span", { className: "chip-price", children: [
      ls(o),
      " · ",
      Se(o.store)
    ] })
  ] }, c.id)) }) : /* @__PURE__ */ e.jsx("p", { className: "fine", children: a.t.deals.noneThisWeek });
}
const ps = {
  maple: { fdcId: 169661, usda: "Syrups, maple", standIn: !1, per100g: { kcal: 260, carbs: 67.04, sugars: 60.46, fibre: 0, protein: 0.04, fat: 0.06, vitC: 0, vitA: 0, vitK: 0, folate: 0, vitB6: 2e-3, potassium: 212, iron: 0.11, calcium: 102, magnesium: 21 } },
  rhubarb: { fdcId: 167758, usda: "Rhubarb, raw", standIn: !1, per100g: { kcal: 21, carbs: 4.54, sugars: 1.1, fibre: 1.8, protein: 0.9, fat: 0.2, vitC: 8, vitA: 5, vitK: 29.3, folate: 7, vitB6: 0.024, potassium: 288, iron: 0.22, calcium: 86, magnesium: 12 } },
  fiddleheads: { fdcId: 169405, usda: "Fiddlehead ferns, raw", standIn: !1, per100g: { kcal: 34, carbs: 5.54, protein: 4.55, fat: 0.4, vitC: 26.6, vitA: 181, potassium: 370, iron: 1.31, calcium: 32, magnesium: 34 } },
  asparagus: { fdcId: 168389, usda: "Asparagus, raw", standIn: !1, per100g: { kcal: 20, carbs: 3.88, sugars: 1.88, fibre: 2.1, protein: 2.2, fat: 0.12, vitC: 5.6, vitA: 38, vitK: 41.6, folate: 52, vitB6: 0.091, potassium: 202, iron: 2.14, calcium: 24, magnesium: 14 } },
  strawberries: { fdcId: 167762, usda: "Strawberries, raw", standIn: !1, per100g: { kcal: 32, carbs: 7.68, sugars: 4.89, fibre: 2, protein: 0.67, fat: 0.3, vitC: 58.8, vitA: 1, vitK: 2.2, folate: 24, vitB6: 0.047, potassium: 153, iron: 0.41, calcium: 16, magnesium: 13 } },
  peas: { fdcId: 170419, usda: "Peas, green, raw", standIn: !1, per100g: { kcal: 81, carbs: 14.45, sugars: 5.67, fibre: 5.7, protein: 5.42, fat: 0.4, vitC: 40, vitA: 38, vitK: 24.8, folate: 65, vitB6: 0.169, potassium: 244, iron: 1.47, calcium: 25, magnesium: 33 } },
  lettuce: { fdcId: 169249, usda: "Lettuce, green leaf, raw", standIn: !1, per100g: { kcal: 15, carbs: 2.87, sugars: 0.78, fibre: 1.3, protein: 1.36, fat: 0.15, vitC: 9.2, vitA: 370, vitK: 126.3, folate: 38, vitB6: 0.09, potassium: 194, iron: 0.86, calcium: 36, magnesium: 13 } },
  cherries: { fdcId: 171719, usda: "Cherries, sweet, raw", standIn: !1, per100g: { kcal: 63, carbs: 16.01, sugars: 12.82, fibre: 2.1, protein: 1.06, fat: 0.2, vitC: 7, vitA: 3, vitK: 2.1, folate: 4, vitB6: 0.049, potassium: 222, iron: 0.36, calcium: 13, magnesium: 11 } },
  raspberries: { fdcId: 167755, usda: "Raspberries, raw", standIn: !1, per100g: { kcal: 52, carbs: 11.94, sugars: 4.42, fibre: 6.5, protein: 1.2, fat: 0.65, vitC: 26.2, vitA: 2, vitK: 7.8, folate: 21, vitB6: 0.055, potassium: 151, iron: 0.69, calcium: 25, magnesium: 22 } },
  blueberries: { fdcId: 171711, usda: "Blueberries, raw", standIn: !1, per100g: { kcal: 57, carbs: 14.49, sugars: 9.96, fibre: 2.4, protein: 0.74, fat: 0.33, vitC: 9.7, vitA: 3, vitK: 19.3, folate: 6, vitB6: 0.052, potassium: 77, iron: 0.28, calcium: 6, magnesium: 6 } },
  corn: { fdcId: 169998, usda: "Corn, sweet, yellow, raw", standIn: !1, per100g: { kcal: 86, carbs: 18.7, sugars: 6.26, fibre: 2, protein: 3.27, fat: 1.35, vitC: 6.8, vitA: 9, vitK: 0.3, folate: 42, vitB6: 0.093, potassium: 270, iron: 0.52, calcium: 2, magnesium: 37 } },
  zucchini: { fdcId: 169291, usda: "Squash, summer, zucchini, includes skin, raw", standIn: !1, per100g: { kcal: 17, carbs: 3.11, sugars: 2.5, fibre: 1, protein: 1.21, fat: 0.32, vitC: 17.9, vitA: 10, vitK: 4.3, folate: 24, vitB6: 0.163, potassium: 261, iron: 0.37, calcium: 16, magnesium: 18 } },
  tomatoes: { fdcId: 170457, usda: "Tomatoes, red, ripe, raw, year round average", standIn: !1, per100g: { kcal: 18, carbs: 3.89, sugars: 2.63, fibre: 1.2, protein: 0.88, fat: 0.2, vitC: 13.7, vitA: 42, vitK: 7.9, folate: 15, vitB6: 0.08, potassium: 237, iron: 0.27, calcium: 10, magnesium: 11 } },
  peaches: { fdcId: 169928, usda: "Peaches, yellow, raw", standIn: !1, per100g: { kcal: 39, carbs: 9.54, sugars: 8.39, fibre: 1.5, protein: 0.91, fat: 0.25, vitC: 6.6, vitA: 16, vitK: 2.6, folate: 4, vitB6: 0.025, potassium: 190, iron: 0.25, calcium: 6, magnesium: 9 } },
  plums: { fdcId: 169949, usda: "Plums, raw", standIn: !1, per100g: { kcal: 46, carbs: 11.42, sugars: 9.92, fibre: 1.4, protein: 0.7, fat: 0.28, vitC: 9.5, vitA: 17, vitK: 6.4, folate: 5, vitB6: 0.029, potassium: 157, iron: 0.17, calcium: 6, magnesium: 7 } },
  pears: { fdcId: 169118, usda: "Pears, raw", standIn: !1, per100g: { kcal: 57, carbs: 15.23, sugars: 9.75, fibre: 3.1, protein: 0.36, fat: 0.14, vitC: 4.3, vitA: 1, vitK: 4.4, folate: 7, vitB6: 0.029, potassium: 116, iron: 0.18, calcium: 9, magnesium: 7 } },
  apples: { fdcId: 171688, usda: "Apples, raw, with skin", standIn: !1, per100g: { kcal: 52, carbs: 13.81, sugars: 10.39, fibre: 2.4, protein: 0.26, fat: 0.17, vitC: 4.6, vitA: 3, vitK: 2.2, folate: 3, vitB6: 0.041, potassium: 107, iron: 0.12, calcium: 6, magnesium: 5 } },
  grapes: { fdcId: 174682, usda: "Grapes, american type (slip skin), raw", standIn: !1, per100g: { kcal: 67, carbs: 17.15, sugars: 16.25, fibre: 0.9, protein: 0.63, fat: 0.35, vitC: 4, vitA: 5, vitK: 14.6, folate: 4, vitB6: 0.11, potassium: 191, iron: 0.29, calcium: 14, magnesium: 5 } },
  garlic: { fdcId: 169230, usda: "Garlic, raw", standIn: !1, per100g: { kcal: 149, carbs: 33.06, sugars: 1, fibre: 2.1, protein: 6.36, fat: 0.5, vitC: 31.2, vitA: 0, vitK: 1.7, folate: 3, vitB6: 1.235, potassium: 401, iron: 1.7, calcium: 181, magnesium: 25 } },
  broccoli: { fdcId: 170379, usda: "Broccoli, raw", standIn: !1, per100g: { kcal: 34, carbs: 6.64, sugars: 1.7, fibre: 2.6, protein: 2.82, fat: 0.37, vitC: 89.2, vitA: 31, vitK: 101.6, folate: 63, vitB6: 0.175, potassium: 316, iron: 0.73, calcium: 47, magnesium: 21 } },
  cauliflower: { fdcId: 169986, usda: "Cauliflower, raw", standIn: !1, per100g: { kcal: 25, carbs: 4.97, sugars: 1.91, fibre: 2, protein: 1.92, fat: 0.28, vitC: 48.2, vitA: 0, vitK: 15.5, folate: 57, vitB6: 0.184, potassium: 299, iron: 0.42, calcium: 22, magnesium: 15 } },
  kale: { fdcId: 168421, usda: "Kale, raw", standIn: !1, per100g: { kcal: 35, carbs: 4.42, sugars: 0.99, fibre: 4.1, protein: 2.92, fat: 1.49, vitC: 93.4, vitA: 241, vitK: 389.6, folate: 62, vitB6: 0.147, potassium: 348, iron: 1.6, calcium: 254, magnesium: 33 } },
  carrots: { fdcId: 170393, usda: "Carrots, raw", standIn: !1, per100g: { kcal: 41, carbs: 9.58, sugars: 4.74, fibre: 2.8, protein: 0.93, fat: 0.24, vitC: 5.9, vitA: 835, vitK: 13.2, folate: 19, vitB6: 0.138, potassium: 320, iron: 0.3, calcium: 33, magnesium: 12 } },
  beets: { fdcId: 169145, usda: "Beets, raw", standIn: !1, per100g: { kcal: 43, carbs: 9.56, sugars: 6.76, fibre: 2.8, protein: 1.61, fat: 0.17, vitC: 4.9, vitA: 2, vitK: 0.2, folate: 109, vitB6: 0.067, potassium: 325, iron: 0.8, calcium: 16, magnesium: 23 } },
  potatoes: { fdcId: 170026, usda: "Potatoes, flesh and skin, raw", standIn: !1, per100g: { kcal: 77, carbs: 17.49, sugars: 0.82, fibre: 2.1, protein: 2.05, fat: 0.09, vitC: 19.7, vitA: 0, vitK: 2, folate: 15, vitB6: 0.298, potassium: 425, iron: 0.81, calcium: 12, magnesium: 23 } },
  onions: { fdcId: 17e4, usda: "Onions, raw", standIn: !1, per100g: { kcal: 40, carbs: 9.34, sugars: 4.24, fibre: 1.7, protein: 1.1, fat: 0.1, vitC: 7.4, vitA: 0, vitK: 0.4, folate: 19, vitB6: 0.12, potassium: 146, iron: 0.21, calcium: 23, magnesium: 10 } },
  leeks: { fdcId: 169246, usda: "Leeks, (bulb and lower leaf-portion), raw", standIn: !1, per100g: { kcal: 61, carbs: 14.15, sugars: 3.9, fibre: 1.8, protein: 1.5, fat: 0.3, vitC: 12, vitA: 83, vitK: 47, folate: 64, vitB6: 0.233, potassium: 180, iron: 2.1, calcium: 59, magnesium: 28 } },
  sweetpotato: { fdcId: 168482, usda: "Sweet potato, raw, unprepared", standIn: !1, per100g: { kcal: 86, carbs: 20.12, sugars: 4.18, fibre: 3, protein: 1.57, fat: 0.05, vitC: 2.4, vitA: 709, vitK: 1.8, folate: 11, vitB6: 0.209, potassium: 337, iron: 0.61, calcium: 30, magnesium: 25 } },
  pumpkin: { fdcId: 168448, usda: "Pumpkin, raw", standIn: !1, per100g: { kcal: 26, carbs: 6.5, sugars: 2.76, fibre: 0.5, protein: 1, fat: 0.1, vitC: 9, vitA: 426, vitK: 1.1, folate: 16, vitB6: 0.061, potassium: 340, iron: 0.8, calcium: 21, magnesium: 12 } },
  squash: { fdcId: 169295, usda: "Squash, winter, butternut, raw", standIn: !1, per100g: { kcal: 45, carbs: 11.69, sugars: 2.2, fibre: 2, protein: 1, fat: 0.1, vitC: 21, vitA: 532, vitK: 1.1, folate: 27, vitB6: 0.154, potassium: 352, iron: 0.7, calcium: 48, magnesium: 34 } },
  brussels: { fdcId: 170383, usda: "Brussels sprouts, raw", standIn: !1, per100g: { kcal: 43, carbs: 8.95, sugars: 2.2, fibre: 3.8, protein: 3.38, fat: 0.3, vitC: 85, vitA: 38, vitK: 177, folate: 61, vitB6: 0.219, potassium: 389, iron: 1.4, calcium: 42, magnesium: 23 } },
  cranberries: { fdcId: 171722, usda: "Cranberries, raw", standIn: !1, per100g: { kcal: 46, carbs: 11.97, sugars: 4.27, fibre: 3.6, protein: 0.46, fat: 0.13, vitC: 14, vitA: 3, vitK: 5, folate: 1, vitB6: 0.057, potassium: 80, iron: 0.23, calcium: 8, magnesium: 6 } },
  cabbage: { fdcId: 169975, usda: "Cabbage, raw", standIn: !1, per100g: { kcal: 25, carbs: 5.8, sugars: 3.2, fibre: 2.5, protein: 1.28, fat: 0.1, vitC: 36.6, vitA: 5, vitK: 76, folate: 43, vitB6: 0.124, potassium: 170, iron: 0.47, calcium: 40, magnesium: 12 } },
  parsnips: { fdcId: 170417, usda: "Parsnips, raw", standIn: !1, per100g: { kcal: 75, carbs: 17.99, sugars: 4.8, fibre: 4.9, protein: 1.2, fat: 0.3, vitC: 17, vitA: 0, vitK: 22.5, folate: 67, vitB6: 0.09, potassium: 375, iron: 0.59, calcium: 36, magnesium: 29 } },
  mushrooms: { fdcId: 168434, usda: "Mushrooms, brown, italian, or crimini, raw", standIn: !1, per100g: { kcal: 22, carbs: 4.3, sugars: 1.72, fibre: 0.6, protein: 2.5, fat: 0.1, vitC: 0, vitA: 0, vitK: 0, folate: 25, vitB6: 0.11, potassium: 448, iron: 0.4, calcium: 18, magnesium: 9 } },
  cucumbers: { fdcId: 168409, usda: "Cucumber, with peel, raw", standIn: !1, per100g: { kcal: 15, carbs: 3.63, sugars: 1.67, fibre: 0.5, protein: 0.65, fat: 0.11, vitC: 2.8, vitA: 5, vitK: 16.4, folate: 7, vitB6: 0.04, potassium: 147, iron: 0.28, calcium: 16, magnesium: 13 } },
  peppers: { fdcId: 169383, usda: "Peppers, sweet, yellow, raw", standIn: !1, per100g: { kcal: 27, carbs: 6.32, fibre: 0.9, protein: 1, fat: 0.21, vitC: 183.5, vitA: 10, folate: 26, vitB6: 0.168, potassium: 212, iron: 0.46, calcium: 11, magnesium: 12 } },
  vinetomatoes: { fdcId: 170457, usda: "Tomatoes, red, ripe, raw, year round average", standIn: !1, per100g: { kcal: 18, carbs: 3.89, sugars: 2.63, fibre: 1.2, protein: 0.88, fat: 0.2, vitC: 13.7, vitA: 42, vitK: 7.9, folate: 15, vitB6: 0.08, potassium: 237, iron: 0.27, calcium: 10, magnesium: 11 } },
  figs: { fdcId: 173021, usda: "Figs, raw", standIn: !1, per100g: { kcal: 74, carbs: 19.18, sugars: 16.26, fibre: 2.9, protein: 0.75, fat: 0.3, vitC: 2, vitA: 7, vitK: 4.7, folate: 6, vitB6: 0.113, potassium: 232, iron: 0.37, calcium: 35, magnesium: 17 } },
  persimmons: { fdcId: 169941, usda: "Persimmons, japanese, raw", standIn: !1, per100g: { kcal: 70, carbs: 18.59, sugars: 12.53, fibre: 3.6, protein: 0.58, fat: 0.19, vitC: 7.5, vitA: 81, vitK: 2.6, folate: 8, vitB6: 0.1, potassium: 161, iron: 0.15, calcium: 8, magnesium: 9 } },
  pomegranates: { fdcId: 169134, usda: "Pomegranates, raw", standIn: !1, per100g: { kcal: 83, carbs: 18.7, sugars: 13.67, fibre: 4, protein: 1.67, fat: 1.17, vitC: 10.2, vitA: 0, vitK: 16.4, folate: 38, vitB6: 0.075, potassium: 236, iron: 0.3, calcium: 10, magnesium: 12 } },
  chestnuts: { fdcId: 170575, usda: "Nuts, chestnuts, european, raw, peeled", standIn: !1, per100g: { kcal: 196, carbs: 44.17, protein: 1.63, fat: 1.25, vitC: 40.2, vitA: 1, folate: 58, vitB6: 0.352, potassium: 484, iron: 0.94, calcium: 19, magnesium: 30 } },
  asianpears: { fdcId: 168177, usda: "Pears, asian, raw", standIn: !1, per100g: { kcal: 42, carbs: 10.65, sugars: 7.05, fibre: 3.6, protein: 0.5, fat: 0.23, vitC: 3.8, vitA: 0, vitK: 4.5, folate: 8, vitB6: 0.022, potassium: 121, iron: 0, calcium: 4, magnesium: 8 } },
  clementines: { fdcId: 169105, usda: "Tangerines, (mandarin oranges), raw", standIn: !1, per100g: { kcal: 53, carbs: 13.34, sugars: 10.58, fibre: 1.8, protein: 0.81, fat: 0.31, vitC: 26.7, vitA: 34, vitK: 0, folate: 16, vitB6: 0.078, potassium: 166, iron: 0.15, calcium: 37, magnesium: 12 } },
  pomelo: { fdcId: 167754, usda: "Pummelo, raw", standIn: !1, per100g: { kcal: 38, carbs: 9.62, fibre: 1, protein: 0.76, fat: 0.04, vitC: 61, vitA: 0, vitB6: 0.036, potassium: 216, iron: 0.11, calcium: 4, magnesium: 6 } },
  radicchio: { fdcId: 168564, usda: "Radicchio, raw", standIn: !1, per100g: { kcal: 23, carbs: 4.48, sugars: 0.6, fibre: 0.9, protein: 1.43, fat: 0.25, vitC: 8, vitA: 1, vitK: 255.2, folate: 60, vitB6: 0.057, potassium: 302, iron: 0.57, calcium: 19, magnesium: 13 } },
  fennel: { fdcId: 169385, usda: "Fennel, bulb, raw", standIn: !1, per100g: { kcal: 31, carbs: 7.3, sugars: 3.93, fibre: 3.1, protein: 1.24, fat: 0.2, vitC: 12, vitA: 48, vitK: 62.8, folate: 27, vitB6: 0.047, potassium: 414, iron: 0.73, calcium: 49, magnesium: 17 } },
  chileancherries: { fdcId: 171719, usda: "Cherries, sweet, raw", standIn: !1, per100g: { kcal: 63, carbs: 16.01, sugars: 12.82, fibre: 2.1, protein: 1.06, fat: 0.2, vitC: 7, vitA: 3, vitK: 2.1, folate: 4, vitB6: 0.049, potassium: 222, iron: 0.36, calcium: 13, magnesium: 11 } },
  kiwi: { fdcId: 168153, usda: "Kiwifruit, green, raw", standIn: !1, per100g: { kcal: 61, carbs: 14.66, sugars: 8.99, fibre: 3, protein: 1.14, fat: 0.52, vitC: 92.7, vitA: 4, vitK: 40.3, folate: 25, vitB6: 0.063, potassium: 312, iron: 0.31, calcium: 34, magnesium: 17 } },
  meyer: { fdcId: 167746, usda: "Lemons, raw, without peel", standIn: !0, per100g: { kcal: 29, carbs: 9.32, sugars: 2.5, fibre: 2.8, protein: 1.1, fat: 0.3, vitC: 53, vitA: 1, vitK: 0, folate: 11, vitB6: 0.08, potassium: 138, iron: 0.6, calcium: 26, magnesium: 8 } },
  caracara: { fdcId: 169917, usda: "Oranges, raw, navels", standIn: !0, per100g: { kcal: 49, carbs: 12.54, sugars: 8.5, fibre: 2.2, protein: 0.91, fat: 0.15, vitC: 59.1, vitA: 12, vitK: 0, folate: 34, vitB6: 0.079, potassium: 166, iron: 0.13, calcium: 43, magnesium: 11 } },
  bloodoranges: { fdcId: 169097, usda: "Oranges, raw, all commercial varieties", standIn: !0, per100g: { kcal: 47, carbs: 11.75, sugars: 9.35, fibre: 2.4, protein: 0.94, fat: 0.12, vitC: 53.2, vitA: 11, vitK: 0, folate: 30, vitB6: 0.06, potassium: 181, iron: 0.1, calcium: 40, magnesium: 10 } },
  sumo: { fdcId: 169105, usda: "Tangerines, (mandarin oranges), raw", standIn: !0, per100g: { kcal: 53, carbs: 13.34, sugars: 10.58, fibre: 1.8, protein: 0.81, fat: 0.31, vitC: 26.7, vitA: 34, vitK: 0, folate: 16, vitB6: 0.078, potassium: 166, iron: 0.15, calcium: 37, magnesium: 12 } },
  artichokes: { fdcId: 169205, usda: "Artichokes, (globe or french), raw", standIn: !1, per100g: { kcal: 47, carbs: 10.51, sugars: 0.99, fibre: 5.4, protein: 3.27, fat: 0.15, vitC: 11.7, vitA: 1, vitK: 14.8, folate: 68, vitB6: 0.116, potassium: 370, iron: 1.28, calcium: 44, magnesium: 60 } },
  ataulfo: { fdcId: 169910, usda: "Mangos, raw", standIn: !0, per100g: { kcal: 60, carbs: 14.98, sugars: 13.66, fibre: 1.6, protein: 0.82, fat: 0.38, vitC: 36.4, vitA: 54, vitK: 4.2, folate: 43, vitB6: 0.119, potassium: 168, iron: 0.16, calcium: 11, magnesium: 10 } },
  alphonso: { fdcId: 169910, usda: "Mangos, raw", standIn: !0, per100g: { kcal: 60, carbs: 14.98, sugars: 13.66, fibre: 1.6, protein: 0.82, fat: 0.38, vitC: 36.4, vitA: 54, vitK: 4.2, folate: 43, vitB6: 0.119, potassium: 168, iron: 0.16, calcium: 11, magnesium: 10 } },
  fava: { fdcId: 170377, usda: "Broadbeans, immature seeds, raw", standIn: !1, per100g: { kcal: 72, carbs: 11.7, fibre: 4.2, protein: 5.6, fat: 0.6, vitC: 33, vitA: 18, folate: 96, vitB6: 0.038, potassium: 250, iron: 1.9, calcium: 22, magnesium: 38 } },
  lychee: { fdcId: 169086, usda: "Litchis, raw", standIn: !1, per100g: { kcal: 66, carbs: 16.53, sugars: 15.23, fibre: 1.3, protein: 0.83, fat: 0.44, vitC: 71.5, vitA: 0, vitK: 0.4, folate: 14, vitB6: 0.1, potassium: 171, iron: 0.31, calcium: 5, magnesium: 10 } },
  apricots: { fdcId: 171697, usda: "Apricots, raw", standIn: !1, per100g: { kcal: 48, carbs: 11.12, sugars: 9.24, fibre: 2, protein: 1.4, fat: 0.39, vitC: 10, vitA: 96, vitK: 3.3, folate: 9, vitB6: 0.054, potassium: 259, iron: 0.39, calcium: 13, magnesium: 10 } },
  beans: { fdcId: 169961, usda: "Beans, snap, green, raw", standIn: !1, per100g: { kcal: 31, carbs: 6.97, sugars: 3.26, fibre: 2.7, protein: 1.83, fat: 0.22, vitC: 12.2, vitA: 35, vitK: 43, folate: 33, vitB6: 0.141, potassium: 211, iron: 1.03, calcium: 37, magnesium: 25 } },
  radishes: { fdcId: 169276, usda: "Radishes, raw", standIn: !1, per100g: { kcal: 16, carbs: 3.4, sugars: 1.86, fibre: 1.6, protein: 0.68, fat: 0.1, vitC: 14.8, vitA: 0, vitK: 1.3, folate: 25, vitB6: 0.071, potassium: 233, iron: 0.34, calcium: 25, magnesium: 10 } },
  spinach: { fdcId: 168462, usda: "Spinach, raw", standIn: !1, per100g: { kcal: 23, carbs: 3.63, sugars: 0.42, fibre: 2.2, protein: 2.86, fat: 0.39, vitC: 28.1, vitA: 469, vitK: 482.9, folate: 194, vitB6: 0.195, potassium: 558, iron: 2.71, calcium: 99, magnesium: 79 } },
  eggplant: { fdcId: 169228, usda: "Eggplant, raw", standIn: !1, per100g: { kcal: 25, carbs: 5.88, sugars: 3.53, fibre: 3, protein: 0.98, fat: 0.18, vitC: 2.2, vitA: 1, vitK: 3.5, folate: 22, vitB6: 0.084, potassium: 229, iron: 0.23, calcium: 9, magnesium: 14 } },
  celery: { fdcId: 169988, usda: "Celery, raw", standIn: !1, per100g: { kcal: 14, carbs: 2.97, sugars: 1.34, fibre: 1.6, protein: 0.69, fat: 0.17, vitC: 3.1, vitA: 22, vitK: 29.3, folate: 36, vitB6: 0.074, potassium: 260, iron: 0.2, calcium: 40, magnesium: 11 } },
  watermelon: { fdcId: 167765, usda: "Watermelon, raw", standIn: !1, per100g: { kcal: 30, carbs: 7.55, sugars: 6.2, fibre: 0.4, protein: 0.61, fat: 0.15, vitC: 8.1, vitA: 28, vitK: 0.1, folate: 3, vitB6: 0.045, potassium: 112, iron: 0.24, calcium: 7, magnesium: 10 } },
  cantaloupe: { fdcId: 169092, usda: "Melons, cantaloupe, raw", standIn: !1, per100g: { kcal: 34, carbs: 8.16, sugars: 7.86, fibre: 0.9, protein: 0.84, fat: 0.19, vitC: 36.7, vitA: 169, vitK: 2.5, folate: 21, vitB6: 0.072, potassium: 267, iron: 0.21, calcium: 9, magnesium: 12 } },
  nectarines: { fdcId: 169914, usda: "Nectarines, raw", standIn: !1, per100g: { kcal: 44, carbs: 10.55, sugars: 7.89, fibre: 1.7, protein: 1.06, fat: 0.32, vitC: 5.4, vitA: 17, vitK: 2.2, folate: 5, vitB6: 0.025, potassium: 201, iron: 0.28, calcium: 6, magnesium: 9 } },
  currants: { fdcId: 173964, usda: "Currants, red and white, raw", standIn: !1, per100g: { kcal: 56, carbs: 13.8, sugars: 7.37, fibre: 4.3, protein: 1.4, fat: 0.2, vitC: 41, vitA: 2, vitK: 11, folate: 8, vitB6: 0.07, potassium: 275, iron: 1, calcium: 33, magnesium: 13 } },
  gooseberries: { fdcId: 173030, usda: "Gooseberries, raw", standIn: !1, per100g: { kcal: 44, carbs: 10.18, fibre: 4.3, protein: 0.88, fat: 0.58, vitC: 27.7, vitA: 15, folate: 6, vitB6: 0.08, potassium: 198, iron: 0.31, calcium: 25, magnesium: 10 } },
  rutabaga: { fdcId: 168454, usda: "Rutabagas, raw", standIn: !1, per100g: { kcal: 37, carbs: 8.62, sugars: 4.46, fibre: 2.3, protein: 1.08, fat: 0.16, vitC: 25, vitA: 0, vitK: 0.3, folate: 21, vitB6: 0.1, potassium: 305, iron: 0.44, calcium: 43, magnesium: 20 } },
  bokchoy: { fdcId: 170390, usda: "Cabbage, chinese (pak-choi), raw", standIn: !1, per100g: { kcal: 13, carbs: 2.18, sugars: 1.18, fibre: 1, protein: 1.5, fat: 0.2, vitC: 45, vitA: 223, vitK: 45.5, folate: 66, vitB6: 0.194, potassium: 252, iron: 0.8, calcium: 105, magnesium: 19 } },
  rapini: { fdcId: 170381, usda: "Broccoli raab, raw", standIn: !1, per100g: { kcal: 22, carbs: 2.85, sugars: 0.38, fibre: 2.7, protein: 3.17, fat: 0.49, vitC: 20.2, vitA: 131, vitK: 224, folate: 83, vitB6: 0.171, potassium: 196, iron: 2.14, calcium: 108, magnesium: 22 } },
  daikon: { fdcId: 168451, usda: "Radishes, oriental, raw", standIn: !1, per100g: { kcal: 18, carbs: 4.1, sugars: 2.5, fibre: 1.6, protein: 0.6, fat: 0.1, vitC: 22, vitA: 0, vitK: 0.3, folate: 28, vitB6: 0.046, potassium: 227, iron: 0.4, calcium: 27, magnesium: 16 } },
  morels: { fdcId: 168423, usda: "Mushrooms, morel, raw", standIn: !1, per100g: { kcal: 31, carbs: 5.1, sugars: 0.6, fibre: 2.8, protein: 3.12, fat: 0.57, vitA: 0, folate: 9, vitB6: 0.136, potassium: 411, iron: 12.18, calcium: 43, magnesium: 19 } },
  chanterelles: { fdcId: 168422, usda: "Mushrooms, Chanterelle, raw", standIn: !1, per100g: { kcal: 32, carbs: 6.86, sugars: 1.16, fibre: 3.8, protein: 1.49, fat: 0.53, folate: 2, vitB6: 0.044, potassium: 506, iron: 3.47, calcium: 15, magnesium: 13 } },
  quince: { fdcId: 168163, usda: "Quinces, raw", standIn: !1, per100g: { kcal: 57, carbs: 15.3, fibre: 1.9, protein: 0.4, fat: 0.1, vitC: 15, vitA: 2, folate: 3, vitB6: 0.04, potassium: 197, iron: 0.7, calcium: 11, magnesium: 8 } },
  jujube: { fdcId: 168151, usda: "Jujube, raw", standIn: !1, per100g: { kcal: 79, carbs: 20.23, protein: 1.2, fat: 0.2, vitC: 69, vitA: 2, vitB6: 0.081, potassium: 250, iron: 0.48, calcium: 21, magnesium: 10 } },
  cherimoya: { fdcId: 173953, usda: "Cherimoya, raw", standIn: !1, per100g: { kcal: 75, carbs: 17.71, sugars: 12.87, fibre: 3, protein: 1.57, fat: 0.68, vitC: 12.6, vitA: 0, folate: 23, vitB6: 0.257, potassium: 287, iron: 0.27, calcium: 10, magnesium: 17 } },
  durian: { fdcId: 168192, usda: "Durian, raw or frozen", standIn: !1, per100g: { kcal: 147, carbs: 27.09, fibre: 3.8, protein: 1.47, fat: 5.33, vitC: 19.7, vitA: 2, vitB6: 0.316, potassium: 436, iron: 0.43, calcium: 6, magnesium: 30 } },
  longan: { fdcId: 169089, usda: "Longans, raw", standIn: !1, per100g: { kcal: 60, carbs: 15.14, fibre: 1.1, protein: 1.31, fat: 0.1, vitC: 84, potassium: 266, iron: 0.13, calcium: 1, magnesium: 10 } },
  pricklypear: { fdcId: 167750, usda: "Prickly pears, raw", standIn: !1, per100g: { kcal: 41, carbs: 9.57, fibre: 3.6, protein: 0.73, fat: 0.51, vitC: 14, vitA: 2, folate: 6, vitB6: 0.06, potassium: 220, iron: 0.3, calcium: 56, magnesium: 85 } },
  groundcherries: { fdcId: 173043, usda: "Groundcherries, (cape-gooseberries or poha), raw", standIn: !0, per100g: { kcal: 53, carbs: 11.2, protein: 1.9, fat: 0.7, vitC: 11, vitA: 36, iron: 1, calcium: 9 } },
  koreanmelon: { fdcId: 169911, usda: "Melons, honeydew, raw", standIn: !0, per100g: { kcal: 36, carbs: 9.09, sugars: 8.12, fibre: 0.8, protein: 0.54, fat: 0.14, vitC: 18, vitA: 3, vitK: 2.9, folate: 19, vitB6: 0.088, potassium: 228, iron: 0.17, calcium: 6, magnesium: 10 } }
}, es = {
  fat: 75,
  fibre: 28,
  sugars: 100,
  vitC: 90,
  vitA: 900,
  vitK: 120,
  folate: 400,
  vitB6: 1.7,
  potassium: 3400,
  iron: 18,
  calcium: 1300,
  magnesium: 420
}, Ys = {
  kcal: "kcal",
  carbs: "g",
  sugars: "g",
  fibre: "g",
  protein: "g",
  fat: "g",
  vitC: "mg",
  vitA: "µg",
  vitK: "µg",
  folate: "µg",
  vitB6: "mg",
  potassium: "mg",
  iron: "mg",
  calcium: "mg",
  magnesium: "mg"
}, Js = ["vitC", "vitA", "vitK", "folate", "vitB6", "potassium", "magnesium", "iron", "calcium"], ms = (s, i) => i == null || !es[s] ? null : i / es[s] * 100;
function ye(s, i) {
  const t = s >= 100 ? 0 : s >= 10 || s >= 1 ? 1 : 2;
  return s.toLocaleString(i === "de" ? "de-DE" : "en-CA", { maximumFractionDigits: t });
}
function Xs({ item: s }) {
  const { t: i, lang: t } = ee(), a = ps[s.id];
  if (!a) return /* @__PURE__ */ e.jsx("p", { className: "fine", children: i.nutrition.none });
  const r = a.per100g, c = ["carbs", "sugars", "fibre", "protein", "fat"], o = Js.map((n) => ({ k: n, pct: ms(n, r[n]) })).filter((n) => n.pct != null && n.pct >= 1).sort((n, l) => l.pct - n.pct).slice(0, 5);
  return /* @__PURE__ */ e.jsxs("div", { className: "nutrition", children: [
    /* @__PURE__ */ e.jsxs("div", { className: "nut-head", children: [
      /* @__PURE__ */ e.jsx("span", { className: "nut-kcal", children: r.kcal != null ? ye(r.kcal, t) : "–" }),
      /* @__PURE__ */ e.jsx("span", { className: "nut-kcal-unit", children: "kcal" }),
      /* @__PURE__ */ e.jsx("span", { className: "nut-per", children: i.nutrition.per100 })
    ] }),
    /* @__PURE__ */ e.jsx("dl", { className: "nut-macros", children: c.map((n) => /* @__PURE__ */ e.jsxs("div", { className: n === "sugars" ? "sub" : "", children: [
      /* @__PURE__ */ e.jsx("dt", { children: i.nutrition.names[n] }),
      /* @__PURE__ */ e.jsx("dd", { children: r[n] != null ? `${ye(r[n], t)} g` : "–" })
    ] }, n)) }),
    o.length > 0 && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
      /* @__PURE__ */ e.jsx("h4", { children: i.nutrition.micros }),
      /* @__PURE__ */ e.jsx("ul", { className: "nut-micros", children: o.map(({ k: n, pct: l }) => /* @__PURE__ */ e.jsxs("li", { children: [
        /* @__PURE__ */ e.jsx("span", { className: "nut-name", children: i.nutrition.names[n] }),
        /* @__PURE__ */ e.jsx("span", { className: "nut-bar", "aria-hidden": !0, children: /* @__PURE__ */ e.jsx("i", { style: { width: `${Math.min(100, l)}%` } }) }),
        /* @__PURE__ */ e.jsxs("span", { className: "nut-pct", children: [
          ye(l, t),
          " %",
          /* @__PURE__ */ e.jsxs("small", { children: [
            " · ",
            ye(r[n], t),
            " ",
            Ys[n]
          ] })
        ] })
      ] }, n)) })
    ] }),
    a.standIn && /* @__PURE__ */ e.jsx("p", { className: "note", children: i.nutrition.standIn(a.usda) }),
    /* @__PURE__ */ e.jsx("p", { className: "fine", children: i.nutrition.source(a.usda, a.fdcId) })
  ] });
}
function et({ items: s, onPick: i }) {
  const t = ee(), r = ["vitC", "fibre", "potassium"].map((c) => {
    const o = s.map((n) => {
      var l;
      return { p: n, pct: ms(c, (l = ps[n.id]) == null ? void 0 : l.per100g[c]) };
    }).filter((n) => n.pct != null && n.pct > 0).sort((n, l) => l.pct - n.pct).slice(0, 3);
    return { k: c, top: o };
  }).filter((c) => c.top.length);
  return r.length ? /* @__PURE__ */ e.jsxs("div", { className: "nut-stars", children: [
    r.map(({ k: c, top: o }) => /* @__PURE__ */ e.jsxs("div", { className: "nut-star-row", children: [
      /* @__PURE__ */ e.jsx("span", { className: "nut-star-label", children: t.t.nutrition.names[c] }),
      /* @__PURE__ */ e.jsx("div", { className: "chips", children: o.map(({ p: n, pct: l }) => /* @__PURE__ */ e.jsxs("button", { className: "chip", onClick: () => i(n), children: [
        /* @__PURE__ */ e.jsx(Fe, { item: n, size: 22 }),
        t.item(n).name,
        /* @__PURE__ */ e.jsxs("span", { className: "chip-price", children: [
          ye(l, t.lang),
          " %"
        ] })
      ] }, n.id)) })
    ] }, c)),
    /* @__PURE__ */ e.jsx("p", { className: "fine", children: t.t.nutrition.starsNote })
  ] }) : null;
}
const st = {
  "monash-list": { label: "Monash University: High and low FODMAP foods", url: "https://www.monashfodmap.com/about-fodmap-and-ibs/high-and-low-fodmap-foods/", date: "" },
  "monash-fibre": { label: "Monash University blog: Getting enough fibre", url: "https://www.monashfodmap.com/blog/getting-enough-fibre/", date: "2021-01" },
  "ge-fruit": { label: "George Eats: Low FODMAP fruits (Monash app data)", url: "https://georgeats.com/posts/resources/low-fodmap-fruits-recipes-that-use-them/", date: "2026-08" },
  "ge-apples": { label: "George Eats: Are apples low FODMAP? (Monash app data)", url: "https://georgeats.com/posts/resources/are-apples-low-fodmap/", date: "2026-08" },
  "ge-celery": { label: "George Eats: Is celery low FODMAP? (Monash app data)", url: "https://georgeats.com/posts/resources/is-celery-low-fodmap/", date: "2026-08" },
  "ge-potatoes": { label: "George Eats: Are potatoes low FODMAP? (Monash app data)", url: "https://georgeats.com/posts/resources/are-potatoes-low-fodmap/", date: "2026-08" },
  "ge-kale": { label: "George Eats: Is kale low FODMAP? (Monash app data)", url: "https://georgeats.com/posts/resources/is-kale-low-fodmap/", date: "2026-08" },
  "ge-greenbeans": { label: "George Eats: Low FODMAP green beans (Monash app data)", url: "https://georgeats.com/recipes/low-fodmap-green-beans/", date: "2026-08" },
  "ge-carrots": { label: "George Eats: Are carrots low FODMAP? (Monash app data)", url: "https://georgeats.com/posts/resources/are-carrots-low-fodmap/", date: "2026-08" },
  "ge-cabbage": { label: "George Eats: Low FODMAP spring roll filling (Monash app data)", url: "https://georgeats.com/recipes/low-fodmap-spring-roll-filling-vegan/", date: "2026-08" },
  "ge-broccoli": { label: "George Eats: Low FODMAP broccoli cheddar soup (Monash app data)", url: "https://georgeats.com/recipes/low-fodmap-broccoli-cheddar-soup/", date: "2026-08" }
}, q = (s, i, t, a) => ({
  rating: s >= 150 ? "low" : "limited",
  upTo: s,
  types: i,
  src: t,
  note: a
}), H = (s, i) => ({ rating: "high", types: s, src: "monash-list", note: i }), ve = { rating: "low", src: "monash-list" }, De = (s, i) => ({ rating: "limited", at: s, src: "monash-fibre", note: i }), w = (s, i) => ({ rating: "untested", note: s, src: i }), tt = {
  // ── Ontario ──
  maple: ve,
  ramps: w({ en: "Not tested. Ramps are alliums, like garlic and onion, which are high in fructans.", de: "Nicht getestet. Bärlauch-Verwandte sind Lauchgewächse wie Knoblauch und Zwiebel, und die sind reich an Fruktanen." }),
  rhubarb: q(500, void 0, "ge-fruit"),
  fiddleheads: w(),
  asparagus: H(void 0),
  strawberries: q(74, ["fructose"], "ge-fruit"),
  peas: H(void 0, { en: "Monash lists green peas as high.", de: "Monash führt grüne Erbsen als FODMAP-reich." }),
  lettuce: ve,
  cherries: H(["fructose", "sorbitol"]),
  raspberries: q(74, ["fructose"], "ge-fruit"),
  blueberries: q(500, void 0, "ge-fruit"),
  corn: De(38, { en: "Half a cob (38 g, fresh) tested low.", de: "Ein halber Kolben (38 g, frisch) wurde als arm getestet." }),
  zucchini: { rating: "limited", upTo: 65, src: "ge-apples" },
  tomatoes: w({ en: "Published figures disagree, so none is shown here.", de: "Die veröffentlichten Werte widersprechen sich, daher steht hier keiner." }),
  peaches: H(["sorbitol"]),
  plums: H(["sorbitol"]),
  pears: H(["fructose"]),
  apples: {
    rating: "limited",
    upTo: 42,
    types: ["sorbitol", "fructose"],
    src: "ge-apples",
    note: {
      en: "Depends on the variety: unpeeled Granny Smith up to 42 g, unpeeled pink apples only 20 g. A whole apple is high in sorbitol and fructose.",
      de: "Je nach Sorte: Granny Smith mit Schale bis 42 g, rosa Äpfel mit Schale nur 20 g. Ein ganzer Apfel ist reich an Sorbit und Fruktose."
    }
  },
  grapes: w({
    en: "Concord grapes have not been tested. Seedless table grapes are low FODMAP only up to about 14 g (fructose).",
    de: "Concord-Trauben wurden nicht getestet. Kernlose Tafeltrauben sind nur bis etwa 14 g FODMAP-arm (Fruktose)."
  }, "ge-fruit"),
  garlic: H(["fructans"]),
  broccoli: {
    rating: "low",
    upTo: 207,
    types: ["fructose"],
    src: "ge-broccoli",
    note: { en: "Florets. The stalks are low only up to 42 g.", de: "Röschen. Die Stiele sind nur bis 42 g FODMAP-arm." }
  },
  cauliflower: w(),
  kale: q(221, ["gos"], "ge-kale", { en: "Monash has tested Tuscan kale (cavolo nero) only.", de: "Monash hat nur Schwarzkohl (Cavolo nero) getestet." }),
  carrots: q(500, void 0, "ge-carrots"),
  beets: w(),
  potatoes: q(500, void 0, "ge-potatoes", { en: "White and purple, unpeeled.", de: "Weiße und violette, ungeschält." }),
  onions: H(["fructans"]),
  leeks: H(["fructans"]),
  sweetpotato: q(149, ["fructans"], "ge-potatoes", { en: "Orange and purple sweet potatoes; white ones up to 139 g.", de: "Orange und violette Süßkartoffeln; weiße bis 139 g." }),
  pumpkin: w(),
  squash: w(),
  brussels: w(),
  cranberries: w(),
  cabbage: q(193, ["fructans"], "ge-cabbage", { en: "Common cabbage; 75 g is a typical low FODMAP serve.", de: "Weißkohl; 75 g sind eine übliche FODMAP-arme Portion." }),
  parsnips: De(75, { en: "One medium parsnip (75 g) tested low.", de: "Eine mittlere Pastinake (75 g) wurde als arm getestet." }),
  mushrooms: H(["mannitol"], { en: "Common mushrooms.", de: "Gewöhnliche Champignons." }),
  cucumbers: ve,
  peppers: H(void 0, { en: "Monash lists red bell peppers as high and green ones as low.", de: "Monash führt rote Paprika als FODMAP-reich, grüne als arm." }),
  vinetomatoes: w({ en: "Published figures disagree, so none is shown here.", de: "Die veröffentlichten Werte widersprechen sich, daher steht hier keiner." }),
  beans: q(119, ["sorbitol"], "ge-greenbeans"),
  radishes: w(),
  spinach: De(75, { en: "Baby spinach, 1½ cups (75 g), tested low.", de: "Babyspinat, 1½ Tassen (75 g), wurde als arm getestet." }),
  eggplant: ve,
  celery: q(74, ["mannitol"], "ge-celery", { en: "Stalks. The leaves are low up to 243 g.", de: "Stangen. Die Blätter sind bis 243 g arm." }),
  watermelon: { rating: "high", upTo: 23, types: ["fructose"], src: "ge-fruit", note: { en: "Low FODMAP only up to 23 g.", de: "Nur bis 23 g FODMAP-arm." } },
  cantaloupe: q(149, ["fructans"], "ge-fruit"),
  nectarines: H(void 0),
  haskap: w(),
  currants: w(),
  gooseberries: w(),
  scapes: w({ en: "Not tested. Garlic itself is high in fructans.", de: "Nicht getestet. Knoblauch selbst ist reich an Fruktanen." }),
  rutabaga: w(),
  bokchoy: ve,
  rapini: w(),
  daikon: w(),
  pawpaw: w({ en: "Not tested. (Not the same fruit as papaya, which is low.)", de: "Nicht getestet. (Nicht dieselbe Frucht wie Papaya, die arm ist.)" }),
  groundcherries: w(),
  morels: w(),
  chanterelles: w(),
  // ── imports ──
  figs: H(["fructose"]),
  persimmons: q(64, ["fructans"], "ge-fruit"),
  pomegranates: q(52, ["fructans"], "ge-fruit"),
  chestnuts: w(),
  asianpears: H(["fructose", "sorbitol"]),
  clementines: w({
    en: "Monash removed its clementine entry. Mandarins are low up to 96 g (fructose above).",
    de: "Monash hat den Eintrag für Clementinen entfernt. Mandarinen sind bis 96 g arm (darüber Fruktose)."
  }, "ge-fruit"),
  pomelo: w({ en: "Not tested. Grapefruit is low up to 120 g.", de: "Nicht getestet. Grapefruit ist bis 120 g arm." }, "ge-fruit"),
  radicchio: w(),
  fennel: w(),
  chileancherries: H(["fructose", "sorbitol"]),
  kiwi: { rating: "low", upTo: 275, types: ["fructans"], src: "ge-fruit", note: { en: "Green kiwi up to 275 g; gold up to 178 g.", de: "Grüne Kiwi bis 275 g, gelbe bis 178 g." } },
  meyer: w({ en: "Not tested as a fruit. Lemon juice is low up to 177 g.", de: "Als Frucht nicht getestet. Zitronensaft ist bis 177 g arm." }, "ge-fruit"),
  caracara: q(151, ["fructose"], "ge-fruit", { en: "Cara Cara is a navel orange; navel oranges are low up to 151 g.", de: "Cara Cara ist eine Navelorange; Navelorangen sind bis 151 g arm." }),
  bloodoranges: w({ en: "Not tested. Navel oranges are low up to 151 g.", de: "Nicht getestet. Navelorangen sind bis 151 g arm." }, "ge-fruit"),
  sumo: w({ en: "Not tested. Mandarins are low up to 96 g.", de: "Nicht getestet. Mandarinen sind bis 96 g arm." }, "ge-fruit"),
  artichokes: H(["fructans"]),
  ataulfo: { rating: "high", upTo: 8, types: ["fructose"], src: "ge-fruit", note: { en: "Mango is low FODMAP only up to 8 g.", de: "Mango ist nur bis 8 g FODMAP-arm." } },
  alphonso: { rating: "high", upTo: 8, types: ["fructose"], src: "ge-fruit", note: { en: "Mango is low FODMAP only up to 8 g.", de: "Mango ist nur bis 8 g FODMAP-arm." } },
  fava: w(),
  lychee: w(),
  apricots: w(),
  quince: w(),
  pricklypear: { rating: "low", at: 166, src: "ge-fruit" },
  jujube: w(),
  cherimoya: w(),
  koreanmelon: w(),
  greenalmonds: w(),
  durian: q(500, void 0, "ge-fruit"),
  mangosteen: q(102, ["fructans"], "ge-fruit"),
  rambutan: w({ en: "Published sources disagree, so none is shown here.", de: "Die veröffentlichten Quellen widersprechen sich, daher steht hier keine." }),
  longan: w(),
  dates: w({ en: "Fresh dates have not been tested. Dried pitted dates are low up to 45 g.", de: "Frische Datteln wurden nicht getestet. Getrocknete, entsteinte sind bis 45 g arm." }, "ge-fruit")
};
function at({ item: s }) {
  var l;
  const { lang: i, t } = ee(), a = tt[s.id], r = t.fodmap;
  if (!a) return /* @__PURE__ */ e.jsx("p", { className: "fine", children: r.untested });
  const c = (l = a.types) == null ? void 0 : l.map((f) => r.types[f]).join(", "), o = a.src ? st[a.src] : null, n = (f) => {
    const [m, g] = f.split("-").map(Number);
    return new Intl.DateTimeFormat(i === "de" ? "de-DE" : "en-CA", { month: "long", year: "numeric" }).format(new Date(m, g - 1, 1));
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "fodmap", children: [
    /* @__PURE__ */ e.jsxs("p", { className: "fodmap-line", children: [
      /* @__PURE__ */ e.jsx("span", { className: `pill fodmap-${a.rating}`, children: r.rating[a.rating] }),
      a.upTo != null && a.rating !== "untested" && /* @__PURE__ */ e.jsxs("span", { className: "fodmap-serve", children: [
        r.upTo(a.upTo),
        c && a.rating !== "high" && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          " · ",
          r.above(c)
        ] })
      ] }),
      a.at != null && /* @__PURE__ */ e.jsx("span", { className: "fodmap-serve", children: r.at(a.at) }),
      a.rating === "high" && a.upTo == null && c && /* @__PURE__ */ e.jsx("span", { className: "fodmap-serve", children: c })
    ] }),
    a.note && /* @__PURE__ */ e.jsx("p", { className: "note", children: a.note[i] }),
    a.rating === "untested" && !a.note && /* @__PURE__ */ e.jsx("p", { className: "fine", children: r.untested }),
    o && /* @__PURE__ */ e.jsxs("p", { className: "fine", children: [
      r.source,
      " ",
      /* @__PURE__ */ e.jsx("a", { href: o.url, target: "_blank", rel: "noopener noreferrer", children: o.label }),
      o.date && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        " (",
        n(o.date),
        ")"
      ] }),
      ". ",
      r.perMeal
    ] })
  ] });
}
function rt({ source: s, month: i }) {
  const { t, months: a } = ee();
  return /* @__PURE__ */ e.jsx("div", { className: "strip", "aria-hidden": !0, children: a.map((r, c) => {
    const o = ws(s, c);
    return /* @__PURE__ */ e.jsx("div", { className: `cell ${o}${c === i ? " now" : ""}`, title: `${r}: ${t.status[o]}`, children: r[0] }, r);
  }) });
}
const nt = /* @__PURE__ */ new Set(["maple", "ramps", "fiddleheads", "pawpaw", "groundcherries", "morels", "chanterelles"]);
function it(s) {
  return s.origin === "import" ? "import" : nt.has(s.id) ? "local" : "foodland";
}
function ss(s) {
  return s.name.replace(/\s*\(.*\)/, "").toLowerCase();
}
function ot({ base: s, month: i, pinned: t, onClose: a }) {
  const r = ee(), { t: c, mon: o, months: n } = r, l = r.item(s), { status: f, source: m } = ke(l, i), g = f === "off" || f === "storage" ? Ms(l, i) : null, p = Ls(l.where);
  return /* @__PURE__ */ e.jsxs("div", { className: "detail", children: [
    /* @__PURE__ */ e.jsxs("div", { className: "detail-head", children: [
      /* @__PURE__ */ e.jsx(Fe, { item: l, size: 76 }),
      /* @__PURE__ */ e.jsxs("div", { children: [
        /* @__PURE__ */ e.jsx("div", { className: "eyebrow", children: c.origin[l.origin] }),
        /* @__PURE__ */ e.jsx("h2", { children: l.name }),
        /* @__PURE__ */ e.jsxs("span", { className: `pill ${f}`, children: [
          c.statusIn(c.status[f], o[i]),
          f !== "off" && l.origin !== "local" ? ` · ${m.region}` : ""
        ] }),
        g !== null && /* @__PURE__ */ e.jsx("span", { className: "next", children: c.freshAgain(n[(i + g) % 12]) })
      ] }),
      t && /* @__PURE__ */ e.jsx("button", { className: "close", onClick: a, "aria-label": c.closeDetails, children: "×" })
    ] }),
    /* @__PURE__ */ e.jsx("p", { className: "blurb", children: l.blurb }),
    /* @__PURE__ */ e.jsxs("section", { children: [
      /* @__PURE__ */ e.jsx("h3", { children: c.season }),
      l.sources.map((j) => {
        var h;
        return /* @__PURE__ */ e.jsxs("div", { className: "source", children: [
          /* @__PURE__ */ e.jsxs("div", { className: "source-head", children: [
            /* @__PURE__ */ e.jsx("strong", { children: j.region }),
            /* @__PURE__ */ e.jsxs("span", { children: [
              r.range(j.months),
              (h = j.peak) != null && h.length ? ` · ${c.peakWord} ${r.range(j.peak)}` : ""
            ] })
          ] }),
          /* @__PURE__ */ e.jsx(rt, { source: j, month: i }),
          j.note && /* @__PURE__ */ e.jsx("p", { className: "note", children: j.note })
        ] }, j.region);
      }),
      /* @__PURE__ */ e.jsxs("div", { className: "strip-key", children: [
        /* @__PURE__ */ e.jsx("span", { className: "k peak" }),
        " ",
        c.key.peak,
        " ",
        /* @__PURE__ */ e.jsx("span", { className: "k season" }),
        " ",
        c.key.season,
        " ",
        /* @__PURE__ */ e.jsx("span", { className: "k storage" }),
        " ",
        c.key.storage
      ] }),
      /* @__PURE__ */ e.jsx("p", { className: "fine", children: c.seasonSource[it(l)] })
    ] }),
    /* @__PURE__ */ e.jsxs("section", { className: "two", children: [
      /* @__PURE__ */ e.jsxs("div", { children: [
        /* @__PURE__ */ e.jsx("h3", { children: c.picking }),
        /* @__PURE__ */ e.jsx("p", { children: l.pick })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { children: [
        /* @__PURE__ */ e.jsx("h3", { children: c.keeping }),
        /* @__PURE__ */ e.jsx("p", { children: l.keep })
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("section", { children: [
      /* @__PURE__ */ e.jsx("h3", { children: c.nutrition.title }),
      /* @__PURE__ */ e.jsx(Xs, { item: s })
    ] }),
    /* @__PURE__ */ e.jsxs("section", { children: [
      /* @__PURE__ */ e.jsx("h3", { children: c.fodmap.title }),
      /* @__PURE__ */ e.jsx(at, { item: s })
    ] }),
    /* @__PURE__ */ e.jsxs("section", { children: [
      /* @__PURE__ */ e.jsx("h3", { children: c.deals.title }),
      /* @__PURE__ */ e.jsx(Us, { item: s })
    ] }),
    /* @__PURE__ */ e.jsxs("section", { children: [
      /* @__PURE__ */ e.jsx("h3", { children: c.whereToLook }),
      l.where.includes("southasian") && /* @__PURE__ */ e.jsx("p", { className: "note", children: c.southAsianNote }),
      /* @__PURE__ */ e.jsxs("div", { className: "area favorites", children: [
        /* @__PURE__ */ e.jsxs("div", { className: "area-head", children: [
          /* @__PURE__ */ e.jsx("strong", { children: c.yourStores }),
          /* @__PURE__ */ e.jsx("a", { href: qe(ss(s), "M4P"), target: "_blank", rel: "noreferrer", children: c.flyerDeals })
        ] }),
        /* @__PURE__ */ e.jsx("ul", { className: "stores", children: os.map((j) => /* @__PURE__ */ e.jsx(ts, { raw: j }, j.id)) })
      ] }),
      /* @__PURE__ */ e.jsxs("details", { className: "more-stores", children: [
        /* @__PURE__ */ e.jsx("summary", { children: c.moreStores }),
        As.map(({ area: j, postal: h }) => {
          const d = p.filter((y) => y.area === j);
          return d.length === 0 ? null : /* @__PURE__ */ e.jsxs("div", { className: "area", children: [
            /* @__PURE__ */ e.jsxs("div", { className: "area-head", children: [
              /* @__PURE__ */ e.jsx("strong", { children: j }),
              /* @__PURE__ */ e.jsx("a", { href: qe(ss(s), h), target: "_blank", rel: "noreferrer", children: c.flyerDeals })
            ] }),
            /* @__PURE__ */ e.jsx("ul", { className: "stores", children: d.map((y) => /* @__PURE__ */ e.jsx(ts, { raw: y }, y.id)) })
          ] }, j);
        })
      ] })
    ] })
  ] });
}
function ts({ raw: s }) {
  const i = ee(), { t } = i, a = i.store(s);
  return /* @__PURE__ */ e.jsxs("li", { children: [
    /* @__PURE__ */ e.jsxs("div", { children: [
      /* @__PURE__ */ e.jsxs("span", { className: "store-name", children: [
        a.favorite && /* @__PURE__ */ e.jsx("span", { className: "fav", "aria-hidden": !0, children: "♥ " }),
        a.name
      ] }),
      /* @__PURE__ */ e.jsx("span", { className: "store-near", children: a.near }),
      a.note && /* @__PURE__ */ e.jsx("span", { className: "store-note", children: a.note })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "store-links", children: [
      /* @__PURE__ */ e.jsx("a", { href: Ss(s), target: "_blank", rel: "noreferrer", children: t.map }),
      a.url && /* @__PURE__ */ e.jsx("a", { href: a.url, target: "_blank", rel: "noreferrer", children: a.urlKind === "site" ? t.website : t.flyer })
    ] })
  ] });
}
function be({ items: s, onPick: i }) {
  const t = ee();
  return s.length ? /* @__PURE__ */ e.jsx("div", { className: "chips", children: s.map((a) => /* @__PURE__ */ e.jsxs("button", { className: "chip", onClick: () => i(a), children: [
    /* @__PURE__ */ e.jsx(Fe, { item: a, size: 26 }),
    t.item(a).name
  ] }, a.id)) }) : /* @__PURE__ */ e.jsx("p", { className: "fine", children: t.t.nothing });
}
function lt({ month: s, visible: i, onPick: t }) {
  const { t: a, months: r } = ee(), c = je.filter((h) => i.has(h.id)), o = (h) => c.filter(h), n = (h, d = s) => ke(h, d).status, l = (s + 1) % 12, f = o((h) => h.origin === "local" && n(h) === "peak"), m = o((h) => h.origin === "local" && n(h) === "season"), g = o((h) => h.origin === "import" && (n(h) === "peak" || n(h) === "season")), p = o((h) => h.origin === "local" && n(h) === "storage"), j = o((h) => h.origin !== "yearround" && (n(h) === "off" || n(h) === "storage") && ["peak", "season"].includes(n(h, l)));
  return /* @__PURE__ */ e.jsxs("div", { className: "overview", children: [
    /* @__PURE__ */ e.jsx("div", { className: "eyebrow", children: a.whatToBuy }),
    /* @__PURE__ */ e.jsx("h2", { children: r[s] }),
    /* @__PURE__ */ e.jsx("p", { className: "blurb", children: a.intro }),
    /* @__PURE__ */ e.jsxs("section", { children: [
      /* @__PURE__ */ e.jsx("h3", { children: a.deals.overview }),
      /* @__PURE__ */ e.jsx(Vs, { items: c, onPick: t })
    ] }),
    /* @__PURE__ */ e.jsxs("section", { children: [
      /* @__PURE__ */ e.jsx("h3", { children: a.peakLocal }),
      /* @__PURE__ */ e.jsx(be, { items: f, onPick: t })
    ] }),
    /* @__PURE__ */ e.jsxs("section", { children: [
      /* @__PURE__ */ e.jsx("h3", { children: a.alsoLocal }),
      /* @__PURE__ */ e.jsx(be, { items: m, onPick: t })
    ] }),
    /* @__PURE__ */ e.jsxs("section", { children: [
      /* @__PURE__ */ e.jsx("h3", { children: a.importsPrime }),
      /* @__PURE__ */ e.jsx(be, { items: g, onPick: t })
    ] }),
    /* @__PURE__ */ e.jsxs("section", { children: [
      /* @__PURE__ */ e.jsx("h3", { children: a.fromStorage }),
      /* @__PURE__ */ e.jsx(be, { items: p, onPick: t })
    ] }),
    /* @__PURE__ */ e.jsxs("section", { children: [
      /* @__PURE__ */ e.jsx("h3", { children: a.nutrition.stars }),
      /* @__PURE__ */ e.jsx(et, { items: [...f, ...m, ...g], onPick: t })
    ] }),
    /* @__PURE__ */ e.jsxs("section", { children: [
      /* @__PURE__ */ e.jsx("h3", { children: a.arriving(r[l]) }),
      /* @__PURE__ */ e.jsx(be, { items: j, onPick: t })
    ] })
  ] });
}
function ct({ item: s, pinned: i, month: t, visible: a, onPick: r, onClose: c }) {
  return /* @__PURE__ */ e.jsx("aside", { className: `sidebar${s ? " has-item" : ""}${s && i ? " is-pinned" : ""}`, children: s ? /* @__PURE__ */ e.jsx(ot, { base: s, month: t, pinned: i, onClose: c }, s.id) : /* @__PURE__ */ e.jsx(lt, { month: t, visible: a, onPick: r }) });
}
const Te = [
  { id: "toronto", name: { de: "Toronto", en: "Toronto" }, tz: "America/Toronto", lat: 43.65, lon: -79.38 },
  { id: "seoul", name: { de: "Seoul", en: "Seoul" }, tz: "Asia/Seoul", lat: 37.57, lon: 126.98 },
  { id: "milan", name: { de: "Mailand", en: "Milan" }, tz: "Europe/Rome", lat: 45.46, lon: 9.19 }
], dt = 15 * 60 * 1e3, gs = Te.map((s) => s.lat).join(","), xs = Te.map((s) => s.lon).join(","), ut = `https://api.open-meteo.com/v1/forecast?latitude=${gs}&longitude=${xs}&current=temperature_2m,apparent_temperature,weather_code,is_day&daily=temperature_2m_max,temperature_2m_min,uv_index_max&forecast_days=1&timezone=auto`, ft = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${gs}&longitude=${xs}&current=us_aqi,uv_index&timezone=auto`;
async function ht() {
  const [s, i] = await Promise.all([
    fetch(ut).then((r) => r.ok ? r.json() : Promise.reject(r.status)),
    // air quality is a nice-to-have; weather still shows if it fails
    fetch(ft).then((r) => r.ok ? r.json() : null).catch(() => null)
  ]), t = Array.isArray(s) ? s : [s], a = i ? Array.isArray(i) ? i : [i] : null;
  return t.map((r, c) => {
    var o, n, l, f;
    return {
      temp: r.current.temperature_2m,
      feels: r.current.apparent_temperature,
      code: r.current.weather_code,
      isDay: r.current.is_day === 1,
      hi: r.daily.temperature_2m_max[0],
      lo: r.daily.temperature_2m_min[0],
      uvMax: r.daily.uv_index_max[0],
      uv: ((n = (o = a == null ? void 0 : a[c]) == null ? void 0 : o.current) == null ? void 0 : n.uv_index) ?? null,
      aqi: ((f = (l = a == null ? void 0 : a[c]) == null ? void 0 : l.current) == null ? void 0 : f.us_aqi) ?? null
    };
  });
}
function pt(s) {
  return s === 0 || s === 1 ? "clear" : s === 2 ? "partly" : s === 3 ? "cloudy" : s === 45 || s === 48 ? "fog" : s >= 51 && s <= 57 ? "drizzle" : s >= 61 && s <= 67 || s >= 80 && s <= 82 ? "rain" : s >= 71 && s <= 77 || s === 85 || s === 86 ? "snow" : s >= 95 ? "storm" : "cloudy";
}
const mt = {
  de: { clear: "Klar", partly: "Teils bewölkt", cloudy: "Bewölkt", fog: "Nebel", drizzle: "Nieselregen", rain: "Regen", snow: "Schnee", storm: "Gewitter" },
  en: { clear: "Clear", partly: "Partly cloudy", cloudy: "Cloudy", fog: "Fog", drizzle: "Drizzle", rain: "Rain", snow: "Snow", storm: "Thunderstorm" }
};
function gt(s, i) {
  const t = i === "de";
  return s <= 50 ? { label: t ? "Gut" : "Good", color: "#4f9a3a" } : s <= 100 ? { label: t ? "Mäßig" : "Moderate", color: "#d9a62a" } : s <= 150 ? { label: t ? "Ungesund für Empfindliche" : "Unhealthy for sensitive groups", color: "#e0762a" } : s <= 200 ? { label: t ? "Ungesund" : "Unhealthy", color: "#c8382e" } : s <= 300 ? { label: t ? "Sehr ungesund" : "Very unhealthy", color: "#7a3a8a" } : { label: t ? "Gefährlich" : "Hazardous", color: "#6a1a2a" };
}
function xt(s, i) {
  const t = i === "de";
  return s < 3 ? { label: t ? "Niedrig" : "Low", color: "#4f9a3a" } : s < 6 ? { label: t ? "Mäßig" : "Moderate", color: "#d9a62a" } : s < 8 ? { label: t ? "Hoch" : "High", color: "#e0762a" } : s < 11 ? { label: t ? "Sehr hoch" : "Very high", color: "#c8382e" } : { label: t ? "Extrem" : "Extreme", color: "#7a3a8a" };
}
function jt({ sky: s, day: i }) {
  const t = /* @__PURE__ */ e.jsx("circle", { cx: "11", cy: "11", r: "5", fill: "#f2b632", stroke: "#a8843c", strokeWidth: "0.8" }), a = /* @__PURE__ */ e.jsx("path", { d: "M14 4.5a6.5 6.5 0 1 0 5 9.5 5.2 5.2 0 0 1-5-9.5Z", fill: "#e8dcb4", stroke: "#a8843c", strokeWidth: "0.8" }), r = (n = 0, l = "#e6e2da") => /* @__PURE__ */ e.jsx("path", { d: `M8 ${20 + n}h11a4 4 0 0 0 0-8 5.5 5.5 0 0 0-10.4-1.6A3.8 3.8 0 0 0 8 ${20 + n}Z`, fill: l, stroke: "#8a8478", strokeWidth: "0.8" }), c = (n, l) => Array.from({ length: n }, (f, m) => /* @__PURE__ */ e.jsx("line", { x1: 9 + m * 4, y1: 22, x2: 8 + m * 4, y2: 25, stroke: l, strokeWidth: "1.4", strokeLinecap: "round" }, m)), o = (() => {
    switch (s) {
      case "clear":
        return i ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          t,
          [0, 45, 90, 135, 180, 225, 270, 315].map((n) => /* @__PURE__ */ e.jsx("line", { x1: "11", y1: "2.5", x2: "11", y2: "4.2", stroke: "#f2b632", strokeWidth: "1.4", strokeLinecap: "round", transform: `rotate(${n} 11 11)` }, n))
        ] }) : a;
      case "partly":
        return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          i ? t : a,
          r(2)
        ] });
      case "cloudy":
        return r(-2);
      case "fog":
        return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          r(-4),
          /* @__PURE__ */ e.jsx("path", { d: "M5 20h16M7 23h12", stroke: "#8a8478", strokeWidth: "1.4", strokeLinecap: "round" })
        ] });
      case "drizzle":
        return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          r(-3),
          c(3, "#6a9ac8")
        ] });
      case "rain":
        return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          r(-3, "#c9c4ba"),
          c(4, "#3f7ab8")
        ] });
      case "snow":
        return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          r(-3),
          [9, 13, 17].map((n) => /* @__PURE__ */ e.jsx("circle", { cx: n, cy: 23.5, r: "1.3", fill: "#fff", stroke: "#8aa4b8", strokeWidth: "0.6" }, n))
        ] });
      case "storm":
        return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          r(-3, "#a8a296"),
          /* @__PURE__ */ e.jsx("path", { d: "M14 18l-3 5h3l-2 4", stroke: "#e8b62a", strokeWidth: "1.6", fill: "none", strokeLinejoin: "round" })
        ] });
    }
  })();
  return /* @__PURE__ */ e.jsx("svg", { viewBox: "0 0 28 28", width: "34", height: "34", "aria-hidden": !0, children: o });
}
function vt(s = 15e3) {
  const [i, t] = k.useState(() => /* @__PURE__ */ new Date());
  return k.useEffect(() => {
    const a = setInterval(() => t(/* @__PURE__ */ new Date()), s);
    return () => clearInterval(a);
  }, [s]), i;
}
function bt() {
  const [s, i] = k.useState(null), [t, a] = k.useState(!1);
  return k.useEffect(() => {
    let r = !0;
    const c = () => ht().then((n) => {
      r && (i(n), a(!1));
    }).catch(() => r && a(!0));
    c();
    const o = setInterval(c, dt);
    return () => {
      r = !1, clearInterval(o);
    };
  }, []), { data: s, failed: t };
}
const yt = { toronto: "tl", seoul: "tr", milan: "br" }, kt = 600;
function Mt() {
  const { lang: s, t: i } = ee(), t = vt(), { data: a, failed: r } = bt(), [c, o] = k.useState(null), [n, l] = k.useState(null);
  k.useEffect(() => {
    const p = n == null ? void 0 : n.parentElement, j = p == null ? void 0 : p.querySelector("svg.wheel");
    if (!p || !j) return;
    const h = () => {
      const y = j.getBoundingClientRect(), b = p.getBoundingClientRect(), N = Math.min(y.width, y.height);
      o({ left: y.left - b.left + (y.width - N) / 2, top: y.top - b.top + (y.height - N) / 2, size: N });
    };
    h();
    const d = new ResizeObserver(h);
    return d.observe(p), d.observe(j), () => d.disconnect();
  }, [n]);
  const f = s === "de" ? "de-DE" : "en-CA", m = !!c && c.size >= kt, g = (p, j) => {
    const h = new Intl.DateTimeFormat(f, { hour: "2-digit", minute: "2-digit", timeZone: p.tz }).format(t), d = a == null ? void 0 : a[j], y = d ? pt(d.code) : null, b = (d == null ? void 0 : d.aqi) != null ? gt(d.aqi, s) : null, N = d ? xt(Math.round(Math.max(d.uv ?? 0, d.uvMax)), s) : null, L = d ? `${p.name[s]} · ${i.world.feels} ${Math.round(d.feels)}° · ↑${Math.round(d.hi)}° ↓${Math.round(d.lo)}°` + (d.aqi != null && b ? ` · AQI ${Math.round(d.aqi)} (${b.label})` : "") + (N ? ` · UV ${d.uv != null ? Math.round(d.uv) : "–"}, ${i.world.uvMax} ${Math.round(d.uvMax)} (${N.label})` : "") : p.name[s];
    return /* @__PURE__ */ e.jsxs("div", { className: `wx-city${m ? ` wx-${yt[p.id]}` : ""}`, title: L, children: [
      /* @__PURE__ */ e.jsxs("div", { className: "wx-head", children: [
        /* @__PURE__ */ e.jsx("span", { className: "wx-name", children: p.name[s] }),
        /* @__PURE__ */ e.jsx("span", { className: "wx-time", children: h })
      ] }),
      d && y ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsxs("div", { className: "wx-now", children: [
          /* @__PURE__ */ e.jsx(jt, { sky: y, day: d.isDay }),
          /* @__PURE__ */ e.jsxs("span", { className: "wx-temp", children: [
            Math.round(d.temp),
            "°"
          ] }),
          /* @__PURE__ */ e.jsx("span", { className: "wx-sky", children: mt[s][y] })
        ] }),
        /* @__PURE__ */ e.jsxs("div", { className: "wx-air", children: [
          b && d.aqi != null && /* @__PURE__ */ e.jsxs("span", { children: [
            /* @__PURE__ */ e.jsx("i", { style: { background: b.color } }),
            "AQI ",
            Math.round(d.aqi)
          ] }),
          N && /* @__PURE__ */ e.jsxs("span", { children: [
            /* @__PURE__ */ e.jsx("i", { style: { background: N.color } }),
            "UV ",
            d.uv != null ? Math.round(d.uv) : "–"
          ] })
        ] })
      ] }) : /* @__PURE__ */ e.jsx("div", { className: "wx-air", children: r ? i.world.unavailable : i.world.loading })
    ] }, p.id);
  };
  return /* @__PURE__ */ e.jsx(
    "div",
    {
      ref: l,
      className: m ? "wx-box" : "wx-row",
      style: m && c ? { left: c.left, top: c.top, width: c.size, height: c.size } : void 0,
      "aria-label": i.world.title,
      role: "group",
      children: Te.map(g)
    }
  );
}
const he = 43.65, pe = -79.38, wt = 30, Ct = 15 * 60 * 1e3, It = `https://api.open-meteo.com/v1/forecast?latitude=${he}&longitude=${pe}&current=weather_code,cloud_cover,rain,showers,snowfall,wind_speed_10m,wind_direction_10m&timezone=auto`, as = 446, M = 540, Ie = 493;
async function $t() {
  const s = await fetch(It);
  if (!s.ok) throw new Error(String(s.status));
  const i = (await s.json()).current;
  return {
    code: i.weather_code,
    cloud: i.cloud_cover,
    rain: (i.rain ?? 0) + (i.showers ?? 0),
    snow: i.snowfall ?? 0,
    windSpeed: i.wind_speed_10m,
    windDir: i.wind_direction_10m
  };
}
const $ = (s) => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)], U = (s, i, t) => [s[0] + (i[0] - s[0]) * t, s[1] + (i[1] - s[1]) * t, s[2] + (i[2] - s[2]) * t], re = (s, i = 1) => `rgba(${s[0] | 0},${s[1] | 0},${s[2] | 0},${i})`, Y = (s, i = 0, t = 1) => Math.max(i, Math.min(t, s)), ce = [
  [-18, $("#070d22"), $("#121d3a")],
  [-10, $("#121c40"), $("#3a3560")],
  [-4, $("#2c3a72"), $("#c07068")],
  [1, $("#48609c"), $("#f0a46c")],
  [8, $("#5a88c6"), $("#f3cf9a")],
  [20, $("#4f8ed6"), $("#bcdaf0")],
  [60, $("#3f84d4"), $("#b0d4f0")]
];
function Nt(s) {
  if (s <= ce[0][0]) return [ce[0][1], ce[0][2]];
  for (let t = 1; t < ce.length; t++) {
    const [a, r, c] = ce[t], [o, n, l] = ce[t - 1];
    if (s <= a) {
      const f = (s - o) / (a - o);
      return [U(n, r, f), U(l, c, f)];
    }
  }
  const i = ce[ce.length - 1];
  return [i[1], i[2]];
}
function Lt(s) {
  return s <= 3 ? s <= 1 ? "clear" : "cloudy" : s === 45 || s === 48 ? "fog" : s >= 51 && s <= 57 ? "drizzle" : s >= 61 && s <= 67 || s >= 80 && s <= 82 ? "rain" : s >= 71 && s <= 77 || s === 85 || s === 86 ? "snow" : s >= 95 ? "storm" : "cloudy";
}
function Qe(s) {
  let i = s >>> 0;
  return () => {
    i = i + 1831565813 >>> 0;
    let t = i;
    return t = Math.imul(t ^ t >>> 15, t | 1), t ^= t + Math.imul(t ^ t >>> 7, t | 61), ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function rs(s, i) {
  const t = s * Math.PI / 180, a = i * Math.PI / 180;
  return Math.atan2(Math.sin(t), Math.sin(a) * Math.cos(t));
}
const At = (s) => Y(0.22 + (s + 4) / 5 * 0.78, 0.22, 1);
function St(s, i) {
  const t = Qe(i);
  return Array.from({ length: s }, (a, r) => {
    const c = 0.8 + t() * 0.7, o = Array.from({ length: 5 + Math.floor(t() * 4) }, (n, l) => ({
      dx: (l - 3) * 22 * c + (t() - 0.5) * 14,
      dy: -Math.abs((t() - 0.3) * 18 * c),
      r: (18 + t() * 16) * c
    }));
    return { x: -M + (r + t() * 0.7) / Math.max(1, s) * M * 2, y: -M + 40 + t() * (M * 1.4), s: c, puffs: o };
  });
}
const ze = "#a8843c", Ft = "#e8c878";
function Wt(s, i) {
  s.fillStyle = "rgba(20,12,0,0.28)", s.beginPath(), s.ellipse(3, 6, i, i * 0.96, 0, 0, Math.PI * 2), s.fill();
}
function js(s, i) {
  s.fillStyle = "rgba(255,255,255,0.55)", s.beginPath(), s.ellipse(-i * 0.38, -i * 0.42, i * 0.32, i * 0.16, -0.6, 0, Math.PI * 2), s.fill(), s.fillStyle = "rgba(255,255,255,0.5)", s.beginPath(), s.arc(-i * 0.05, -i * 0.62, i * 0.07, 0, Math.PI * 2), s.fill();
}
function Bt(s, i) {
  s.lineWidth = 3.4, s.strokeStyle = ze, s.beginPath(), s.arc(0, 0, i, 0, Math.PI * 2), s.stroke(), s.lineWidth = 1.2, s.strokeStyle = Ft, s.beginPath(), s.arc(0, 0, i - 0.6, Math.PI * 1.05, Math.PI * 1.65), s.stroke();
}
function Pt(s, i, t, a, r, c, o) {
  s.save(), s.translate(i, t), s.globalAlpha = c, s.save(), s.rotate(o);
  for (let l = 0; l < 16; l++) {
    const f = l % 2 === 0, m = l / 16 * Math.PI * 2, g = a + (f ? 22 : 12), p = f ? 0.16 : 0.12;
    s.beginPath(), s.moveTo(Math.cos(m - p) * (a + 3), Math.sin(m - p) * (a + 3)), s.lineTo(Math.cos(m) * g, Math.sin(m) * g), s.lineTo(Math.cos(m + p) * (a + 3), Math.sin(m + p) * (a + 3)), s.closePath(), s.fillStyle = re(U($("#f6c14a"), $("#f08a3c"), r * 0.8)), s.fill(), s.lineWidth = 1.6, s.strokeStyle = ze, s.stroke();
  }
  s.restore(), Wt(s, a);
  const n = s.createRadialGradient(-a * 0.3, -a * 0.35, a * 0.1, 0, 0, a);
  n.addColorStop(0, re(U($("#fff2b8"), $("#ffd08a"), r))), n.addColorStop(0.6, re(U($("#f8c548"), $("#f59a40"), r))), n.addColorStop(1, re(U($("#e8a020"), $("#d8642a"), r))), s.fillStyle = n, s.beginPath(), s.arc(0, 0, a, 0, Math.PI * 2), s.fill(), js(s, a), Bt(s, a), s.restore();
}
const Dt = [
  [0.32, -0.28, 0.17],
  [-0.12, 0.34, 0.13],
  [0.42, 0.3, 0.09],
  [-0.38, -0.05, 0.1],
  [0.05, -0.02, 0.07]
];
function Et(s, i, t, a, r, c, o, n) {
  if (s.save(), s.translate(i, t), s.globalAlpha = o, n > 0) {
    const l = s.createRadialGradient(0, 0, a, 0, 0, a * 4);
    l.addColorStop(0, `rgba(240,232,205,${0.32 * n * Math.max(0.25, r)})`), l.addColorStop(1, "rgba(240,232,205,0)"), s.fillStyle = l, s.beginPath(), s.arc(0, 0, a * 4, 0, Math.PI * 2), s.fill();
  }
  if (s.fillStyle = "rgba(232,224,196,0.14)", s.beginPath(), s.arc(0, 0, a, 0, Math.PI * 2), s.fill(), s.lineWidth = 1, s.strokeStyle = "rgba(168,132,60,0.45)", s.stroke(), r > 0.02) {
    s.rotate(c);
    const l = a * (1 - 2 * r), f = () => {
      s.beginPath(), s.arc(0, 0, a, -Math.PI / 2, Math.PI / 2), s.ellipse(0, 0, Math.max(0.5, Math.abs(l)), a, 0, Math.PI / 2, -Math.PI / 2, l > 0), s.closePath();
    };
    s.save(), s.translate(2.5, 5), f(), s.fillStyle = "rgba(20,12,0,0.25)", s.fill(), s.restore(), f(), s.save(), s.clip(), s.rotate(-c);
    const m = s.createRadialGradient(-a * 0.3, -a * 0.35, a * 0.1, 0, 0, a);
    m.addColorStop(0, "#fffbea"), m.addColorStop(1, "#e8d9a6"), s.fillStyle = m, s.fillRect(-a, -a, a * 2, a * 2);
    for (const [g, p, j] of Dt)
      s.fillStyle = "rgba(176,156,104,0.35)", s.beginPath(), s.arc(g * a, p * a, j * a, 0, Math.PI * 2), s.fill();
    js(s, a), s.restore(), f(), s.lineJoin = "round", s.lineWidth = 3, s.strokeStyle = ze, s.stroke();
  }
  s.restore();
}
const ns = NaN, Kt = Date.now(), xe = () => new Date(Number.isNaN(ns) ? Date.now() : ns + (Date.now() - Kt));
function Zt() {
  const [s, i] = k.useState(() => Ae(xe(), he, pe));
  return k.useEffect(() => {
    const t = setInterval(() => i(Ae(xe(), he, pe)), 6e5);
    return () => clearInterval(t);
  }, []), s;
}
function Ot() {
  const s = k.useRef(null), i = k.useRef(null);
  return k.useEffect(() => {
    let t = !0;
    const a = () => $t().then((c) => t && (i.current = c)).catch(() => {
    });
    a();
    const r = setInterval(a, Ct);
    return () => {
      t = !1, clearInterval(r);
    };
  }, []), k.useEffect(() => {
    var V;
    const t = s.current, a = t == null ? void 0 : t.parentElement;
    if (!t || !a) return;
    const r = t.getContext("2d");
    if (!r) return;
    const c = !!((V = window.matchMedia) != null && V.call(window, "(prefers-reduced-motion: reduce)").matches);
    let o = 600, n = 1;
    const l = () => {
      const F = a.querySelector("svg.wheel");
      if (!F) return;
      const Z = F.getBoundingClientRect(), _ = a.getBoundingClientRect();
      n = Math.min(window.devicePixelRatio || 1, 2), o = Math.max(100, Math.round(Math.min(Z.width, Z.height))), t.style.left = `${Z.left - _.left + (Z.width - o) / 2}px`, t.style.top = `${Z.top - _.top + (Z.height - o) / 2}px`, t.style.width = t.style.height = `${o}px`, t.width = t.height = Math.round(o * n);
    };
    l();
    const f = new ResizeObserver(l);
    f.observe(a);
    const m = a.querySelector("svg.wheel");
    m && f.observe(m);
    const g = Qe(7), p = Array.from({ length: 160 }, () => {
      const F = g() * Math.PI * 2, Z = as + 8 + g() * (M - as - 12);
      return { x: Math.cos(F) * Z, y: Math.sin(F) * Z, r: 0.8 + g() * 1.6, p: g() * 6.28 };
    }), j = Qe(11), h = Array.from({ length: 360 }, () => ({ x: j(), y: j(), v: 0.8 + j() * 0.4, p: j() * 6.28 }));
    let d = [], y = -1, b = 0, N = performance.now() + 8e3, L = null, Q = performance.now() + 4e4 + Math.random() * 9e4, x = { at: -1 / 0, sun: Ge(xe(), he, pe), moon: Ae(xe(), he, pe) }, C = 0, D = 0, B = performance.now();
    const I = (F) => {
      if (C = requestAnimationFrame(I), F - D < 1e3 / (c ? 0.02 : wt)) return;
      const Z = Math.min(0.1, (F - B) / 1e3);
      D = F, B = F;
      const _ = c ? 0 : F / 1e3;
      F - x.at > 3e4 && (x = { at: F, sun: Ge(xe(), he, pe), moon: Ae(xe(), he, pe) });
      const { sun: O, moon: We } = x, T = i.current, z = T ? Lt(T.code) : "clear", J = T ? Y(T.cloud / 100) : 0, ie = z === "rain" || z === "drizzle" || z === "snow" || z === "storm", oe = Y(J * (ie ? 0.97 : z === "fog" ? 0.9 : 0.6)), v = Y((-O.altitude - 3) / 12), X = o * n / (M * 2);
      r.setTransform(X, 0, 0, X, o * n / 2, o * n / 2), r.clearRect(-M, -M, M * 2, M * 2), r.save(), r.beginPath(), r.arc(0, 0, M, 0, Math.PI * 2), r.clip();
      let [de, me] = Nt(O.altitude);
      const Me = v > 0.5 ? [$("#15171c"), $("#272a30")] : [$("#979ca2"), $("#c9cbcd")];
      de = U(de, U(Me[0], de, v * 0.3), oe), me = U(me, U(Me[1], me, v * 0.3), oe);
      const ys = U(me, $("#1a1712"), 0.55), we = r.createLinearGradient(0, -M, 0, M);
      we.addColorStop(0, re(de)), we.addColorStop(0.5, re(me)), we.addColorStop(1, re(ys)), r.fillStyle = we, r.fillRect(-M, -M, M * 2, M * 2);
      const Be = v * (1 - J) ** 1.5;
      if (Be > 0.02) {
        r.fillStyle = "#fff8e8";
        for (const A of p) {
          const W = Y(-A.y / 200 + 0.4);
          r.globalAlpha = Be * W * (0.6 + 0.4 * Math.sin(_ * 0.8 + A.p * 3)), r.beginPath(), r.arc(A.x, A.y, A.r, 0, Math.PI * 2), r.fill();
        }
        if (r.globalAlpha = 1, !c && Be > 0.5 && F > Q && (L = { t0: F, a: -Math.PI * (0.25 + Math.random() * 0.5) }, Q = F + 6e4 + Math.random() * 12e4), L) {
          const A = (F - L.t0) / 1200;
          if (A >= 1) L = null;
          else {
            const W = L.a + A * 0.18, E = Math.cos(W) * 500, P = Math.sin(W) * 500, K = Math.cos(W - 0.1) * 500, R = Math.sin(W - 0.1) * 500, se = r.createLinearGradient(K, R, E, P);
            se.addColorStop(0, "rgba(255,248,232,0)"), se.addColorStop(1, `rgba(255,248,232,${0.85 * Math.sin(Math.PI * A)})`), r.strokeStyle = se, r.lineWidth = 2, r.beginPath(), r.moveTo(K, R), r.lineTo(E, P), r.stroke();
          }
        }
      }
      {
        const A = rs(O.altitude, O.azimuth), W = Math.cos(A) * Ie, E = -Math.sin(A) * Ie, P = At(O.altitude) * (O.altitude > 0 ? 1 - J * 0.8 : 1), K = Y(1 - O.altitude / 15), R = U($("#fff4d0"), $("#ffb070"), K);
        if (O.altitude > -4) {
          const ge = r.createRadialGradient(W, E, 20, W, E, 130);
          ge.addColorStop(0, re(R, 0.55 * P)), ge.addColorStop(1, re(R, 0)), r.fillStyle = ge, r.beginPath(), r.arc(W, E, 130, 0, Math.PI * 2), r.fill();
        }
        const se = O.altitude > 0 ? 1 : Y(0.4 + (O.altitude + 4) / 4 * 0.6, 0.4, 1);
        Pt(r, W, E, 26, K, se, c ? 0 : _ * 0.04);
      }
      {
        const A = rs(O.altitude, O.azimuth) + Math.PI, W = Math.cos(A) * Ie, E = -Math.sin(A) * Ie, P = Math.sin(A), K = P > 0 ? 1 : Y(0.4 + (P + 0.07) * 8.5, 0.4, 1), R = Math.atan2(-E, -W);
        Et(r, W, E, 24, We.fraction, R, K, P > 0 ? v * (1 - J) : 0);
      }
      const Ce = T ? Math.round(J * 14) + (ie ? 3 : 0) : 0;
      if (Ce !== y && (d = St(Ce, 3 + Ce), y = Ce), d.length && T) {
        const A = Math.sin(T.windDir * Math.PI / 180) * Y(T.windSpeed, 4, 60) * 0.35, W = U($("#ffffff"), $("#9aa2ac"), oe), E = U($("#3a4256"), $("#1c2028"), oe), P = Y(1 - Math.abs(O.altitude - 2) / 8) * (1 - oe), K = U(U(W, E, v), $("#f0a07a"), P * 0.45);
        r.fillStyle = re(K, 0.6 + oe * 0.3);
        for (const R of d) {
          R.x += A * Z * (0.8 + R.s * 0.3), R.x > M + 150 && (R.x = -M - 150), R.x < -M - 150 && (R.x = M + 150);
          for (const se of R.puffs)
            r.beginPath(), r.arc(R.x + se.dx, R.y + se.dy, se.r, 0, Math.PI * 2), r.fill();
        }
      }
      if (z === "storm" && !c) {
        F > N && (b = F, N = F + 12e3 + Math.random() * 25e3);
        const A = (F - b) / 1e3, W = A < 0.6 ? Math.max(0, Math.sin(A * 18)) * (1 - A / 0.6) : 0;
        W > 0 && (r.fillStyle = `rgba(235,235,255,${0.2 * W})`, r.fillRect(-M, -M, M * 2, M * 2));
      }
      if (z === "fog") {
        const A = v > 0.5 ? "120,128,140" : "226,228,230";
        for (let W = 0; W < 5; W++) {
          const E = -M + 90 + W * 200, P = _ * (6 + W * 3) % (M * 2) - M, K = r.createLinearGradient(0, E - 60, 0, E + 60);
          K.addColorStop(0, `rgba(${A},0)`), K.addColorStop(0.5, `rgba(${A},0.5)`), K.addColorStop(1, `rgba(${A},0)`), r.fillStyle = K, r.fillRect(P - M * 2, E - 60, M * 4, 120);
        }
      }
      if (T && (z === "rain" || z === "drizzle" || z === "storm")) {
        const A = z === "drizzle" ? 90 : Math.round(Y(80 + T.rain * 70, 100, 360)), W = Math.sin(T.windDir * Math.PI / 180) * Y(T.windSpeed, 0, 50) * 0.01, E = z === "drizzle" ? 10 : 24;
        r.strokeStyle = v > 0.5 ? "rgba(175,190,215,0.7)" : "rgba(235,242,250,0.8)", r.lineWidth = z === "drizzle" ? 1.6 : 2.4, r.beginPath();
        for (let P = 0; P < A; P++) {
          const K = h[P];
          K.y += Z * K.v * (z === "drizzle" ? 0.35 : 0.8), K.y > 1 && (K.y -= 1);
          const R = ((K.x + K.y * W) % 1 + 1) % 1, se = -M + R * M * 2, ge = -M + K.y * (M * 2 + E) - E;
          r.moveTo(se, ge), r.lineTo(se + W * E * 2, ge + E);
        }
        r.stroke();
      }
      if (T && z === "snow") {
        const A = Math.round(Y(100 + T.snow * 150, 100, 360)), W = Math.sin(T.windDir * Math.PI / 180) * Y(T.windSpeed, 0, 40) * 4e-3;
        r.fillStyle = "rgba(255,255,255,0.9)";
        for (let E = 0; E < A; E++) {
          const P = h[E];
          P.y += Z * P.v * 0.06, P.y > 1 && (P.y -= 1);
          const K = ((P.x + P.y * W + Math.sin(_ * 0.6 + P.p) * 0.01) % 1 + 1) % 1;
          r.beginPath(), r.arc(-M + K * M * 2, -M + P.y * M * 2, 2.6 + P.v * 2.4, 0, Math.PI * 2), r.fill();
        }
      }
      r.restore(), r.save(), r.globalCompositeOperation = "destination-out";
      const Pe = r.createRadialGradient(0, 0, M - 46, 0, 0, M);
      Pe.addColorStop(0, "rgba(0,0,0,0)"), Pe.addColorStop(1, "rgba(0,0,0,1)"), r.fillStyle = Pe, r.fillRect(-M, -M, M * 2, M * 2), r.restore();
    };
    return C = requestAnimationFrame(I), () => {
      cancelAnimationFrame(C), f.disconnect();
    };
  }, []), /* @__PURE__ */ e.jsx("canvas", { ref: s, className: "sky-halo", "aria-hidden": !0 });
}
const vs = "campfire-season-theme";
function bs() {
  try {
    const s = localStorage.getItem(vs);
    if (s === "light" || s === "dark") return s;
  } catch {
  }
  return "dark";
}
function Qt(s, i = 900) {
  const [t, a] = k.useState(s), r = k.useRef(s);
  return k.useEffect(() => {
    const c = r.current, o = s - c;
    if (Math.abs(o) < 0.01) return;
    const n = performance.now();
    let l = 0;
    const f = (m) => {
      const g = Math.min(1, (m - n) / i), p = g < 0.5 ? 4 * g * g * g : 1 - Math.pow(-2 * g + 2, 3) / 2;
      r.current = c + o * p, a(r.current), g < 1 && (l = requestAnimationFrame(f));
    };
    return l = requestAnimationFrame(f), () => cancelAnimationFrame(l);
  }, [s, i]), t;
}
function Rt({ root: s }) {
  var oe;
  const i = (/* @__PURE__ */ new Date()).getMonth(), [t, a] = k.useState(i), [r, c] = k.useState(-Ee(i)), o = Qt(r), [n, l] = k.useState(null), [f, m] = k.useState(null), [g, p] = k.useState(null), [j, h] = k.useState(!0), [d, y] = k.useState(!0), [b, N] = k.useState(!0), [L, Q] = k.useState("all"), [x, C] = k.useState(bs), D = k.useMemo(() => Cs("en"), []), B = Zt(), { t: I } = D;
  k.useEffect(() => {
    s.dataset.theme = x;
    try {
      localStorage.setItem(vs, x);
    } catch {
    }
  }, [s, x]);
  const V = k.useCallback((v) => {
    const X = (v % 12 + 12) % 12;
    a(X), c((de) => {
      const Me = ((-Ee(X) - de) % 360 + 540) % 360 - 180;
      return de + Me;
    });
  }, []), F = (v) => {
    if (!(v.target instanceof HTMLElement && ["INPUT", "TEXTAREA"].includes(v.target.tagName))) {
      if (v.key === "ArrowRight") V(t + 1);
      else if (v.key === "ArrowLeft") V(t - 1);
      else if (v.key === "Escape") m(null);
      else return;
      v.preventDefault();
    }
  }, Z = k.useMemo(
    () => new Set(
      je.filter((v) => !(v.origin === "local" && !j || v.origin === "import" && !d || v.origin === "yearround" && !b || L === "fruit" && v.kind !== "fruit" || L === "veg" && v.kind !== "veg")).map((v) => v.id)
    ),
    [j, d, b, L]
  ), _ = k.useMemo(() => {
    var v;
    return !!((v = window.matchMedia) != null && v.call(window, "(hover: hover)").matches);
  }, []), O = k.useCallback(
    (v, X) => {
      _ && (l(v), p(X ? { x: X.clientX, y: X.clientY } : null));
    },
    [_]
  ), We = k.useCallback((v) => p({ x: v.clientX, y: v.clientY }), []), T = k.useCallback(() => {
    l(null), p(null);
  }, []), z = k.useCallback((v) => m((X) => (X == null ? void 0 : X.id) === v.id ? null : v), []), J = n ?? f, ie = n ? ke(n, t) : null;
  return /* @__PURE__ */ e.jsx(Is, { value: D, children: /* @__PURE__ */ e.jsx(Zs, { children: /* @__PURE__ */ e.jsxs("div", { className: "app", tabIndex: 0, onKeyDown: F, children: [
    /* @__PURE__ */ e.jsx(Es, {}),
    /* @__PURE__ */ e.jsxs("header", { className: "top", children: [
      /* @__PURE__ */ e.jsx("div", { className: "brand", children: /* @__PURE__ */ e.jsx("h1", { children: I.title }) }),
      /* @__PURE__ */ e.jsxs("div", { className: "month-nav", children: [
        /* @__PURE__ */ e.jsx("button", { onClick: () => V(t - 1), "aria-label": I.prevMonth, children: "‹" }),
        /* @__PURE__ */ e.jsx("span", { className: "month-name", children: D.months[t] }),
        /* @__PURE__ */ e.jsx("button", { onClick: () => V(t + 1), "aria-label": I.nextMonth, children: "›" }),
        t !== i && /* @__PURE__ */ e.jsx("button", { className: "today", onClick: () => V(i), children: I.today })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "filters", children: [
        /* @__PURE__ */ e.jsxs("button", { className: `toggle gold${j ? " on" : ""}`, onClick: () => h((v) => !v), children: [
          /* @__PURE__ */ e.jsx("span", { className: "dot" }),
          " ",
          I.ontario
        ] }),
        /* @__PURE__ */ e.jsxs("button", { className: `toggle copper${d ? " on" : ""}`, onClick: () => y((v) => !v), children: [
          /* @__PURE__ */ e.jsx("span", { className: "dot" }),
          " ",
          I.imported
        ] }),
        /* @__PURE__ */ e.jsxs("button", { className: `toggle silver${b ? " on" : ""}`, onClick: () => N((v) => !v), children: [
          /* @__PURE__ */ e.jsx("span", { className: "dot" }),
          " ",
          I.allYear
        ] }),
        /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "theme-toggle",
            onClick: () => C((v) => v === "dark" ? "light" : "dark"),
            "aria-label": x === "dark" ? I.toLight : I.toDark,
            title: x === "dark" ? I.toLight : I.toDark,
            children: x === "dark" ? /* @__PURE__ */ e.jsxs("svg", { viewBox: "0 0 24 24", width: "16", height: "16", "aria-hidden": !0, children: [
              /* @__PURE__ */ e.jsx("circle", { cx: "12", cy: "12", r: "4.5", fill: "currentColor" }),
              [0, 45, 90, 135, 180, 225, 270, 315].map((v) => /* @__PURE__ */ e.jsx("line", { x1: "12", y1: "2.5", x2: "12", y2: "5", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", transform: `rotate(${v} 12 12)` }, v))
            ] }) : /* @__PURE__ */ e.jsx("svg", { viewBox: "0 0 24 24", width: "16", height: "16", "aria-hidden": !0, children: /* @__PURE__ */ e.jsx("path", { d: "M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z", fill: "currentColor" }) })
          }
        ),
        /* @__PURE__ */ e.jsx("div", { className: "seg", children: ["all", "fruit", "veg"].map((v) => /* @__PURE__ */ e.jsx("button", { className: L === v ? "on" : "", onClick: () => Q(v), children: v === "all" ? I.all : v === "fruit" ? I.fruit : I.veg }, v)) })
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("main", { className: "main cf-season-main", children: [
      /* @__PURE__ */ e.jsxs("div", { className: "wheel-wrap", children: [
        /* @__PURE__ */ e.jsx(Ot, {}),
        /* @__PURE__ */ e.jsx(
          qs,
          {
            month: t,
            rot: o,
            visible: Z,
            focusId: (J == null ? void 0 : J.id) ?? null,
            onHover: O,
            onMove: We,
            onLeave: T,
            onPick: z,
            onMonth: V,
            dark: x === "dark"
          }
        ),
        /* @__PURE__ */ e.jsx(Mt, {}),
        /* @__PURE__ */ e.jsxs("div", { className: "legend", children: [
          /* @__PURE__ */ e.jsxs("span", { children: [
            /* @__PURE__ */ e.jsx("i", { className: "sw gold" }),
            " ",
            I.legend.outer
          ] }),
          /* @__PURE__ */ e.jsxs("span", { children: [
            /* @__PURE__ */ e.jsx("i", { className: "sw copper" }),
            " ",
            I.legend.middle
          ] }),
          /* @__PURE__ */ e.jsxs("span", { children: [
            /* @__PURE__ */ e.jsx("i", { className: "sw silver" }),
            " ",
            I.legend.inner
          ] }),
          /* @__PURE__ */ e.jsxs("span", { children: [
            /* @__PURE__ */ e.jsx("i", { className: "sw glow" }),
            " ",
            I.legend.glow
          ] }),
          /* @__PURE__ */ e.jsxs("span", { children: [
            /* @__PURE__ */ e.jsx("i", { className: "sw faded" }),
            " ",
            I.legend.faded
          ] }),
          /* @__PURE__ */ e.jsxs("span", { className: "legend-moon", title: I.moonHelp, children: [
            /* @__PURE__ */ e.jsx("i", { className: "sw moon" }),
            " ",
            I.moonPhase[$s(B.phase)],
            " · ",
            Math.round(B.fraction * 100),
            " %"
          ] })
        ] })
      ] }),
      /* @__PURE__ */ e.jsx(ct, { item: J, pinned: !!f && (J == null ? void 0 : J.id) === f.id, month: t, visible: Z, onPick: (v) => m(v), onClose: () => m(null) })
    ] }),
    n && g && ie && /* @__PURE__ */ e.jsxs("div", { className: "tooltip", style: { left: g.x + 16, top: g.y + 16 }, children: [
      /* @__PURE__ */ e.jsx("strong", { children: D.item(n).name }),
      /* @__PURE__ */ e.jsx("span", { className: `pill ${ie.status}`, children: I.status[ie.status] }),
      /* @__PURE__ */ e.jsxs("span", { className: "tip-sub", children: [
        ((oe = D.item(n).sources[n.sources.indexOf(ie.source)]) == null ? void 0 : oe.region) ?? ie.source.region,
        " · ",
        D.range(ie.source.months)
      ] }),
      /* @__PURE__ */ e.jsx("span", { className: "tip-hint", children: (f == null ? void 0 : f.id) === n.id ? I.clickUnpin : I.clickPin })
    ] })
  ] }) }) });
}
function Gt(s) {
  const i = document.createElement("div");
  i.className = "season-root cf-toronto cf-season", i.dataset.theme = bs(), s.append(i);
  const t = ks(i);
  return t.render(/* @__PURE__ */ e.jsx(Rt, { root: i })), () => {
    t.unmount(), i.remove();
  };
}
export {
  Gt as mount
};
