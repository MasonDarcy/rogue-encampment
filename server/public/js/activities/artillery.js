import * as THREE from '../vendor/three/three.module.js';
import { GLTFLoader } from '../vendor/three/addons/loaders/GLTFLoader.js';
import { h, toast } from '../util.js';
import { registerChannel } from '../audioHub.js';
import { setView } from '../app.js';
import * as S from './artillerySim.js';

/**
 * Artillery: field guns on a 3D field take turns shelling each other; last one standing wins.
 *
 * The server keeps the game and flies every shot (server/src/modules/artillery.js, with the
 * shared physics in artillerySim.js); this draws it with three.js (public/js/vendor/three) and
 * lets you aim. The ground comes from the game's seed and the craters so far, so it's the same
 * for everyone without being sent. While you aim, the others see your gun turn (ephemeral
 * {t:'aim'}); nothing about aiming is stored until you fire.
 *
 * Keys (with the activity in view, not typing): ←/→ or A/D bearing, ↑/↓ or W/S elevation,
 * Q/E power (hold Shift to go fine), 1-4 weapon, Space fire, C the camera behind your barrel,
 * V the overview, Tab/F the view while a shell flies. Drag to look around, right-drag (or
 * Shift-drag) to move, wheel to zoom.
 *
 * The guns are two Meshy models (public/models/artillery: the carriage, and the barrel on its
 * own so it can elevate), drawn as simple shapes until they've loaded or if they can't be.
 */

// Styled here rather than in style.css: style.css is loaded once when the app starts, and this can
// arrive with a server update while people still have the old one.
const CSS = `
.art-root { position: relative; flex: 1; min-width: 0; min-height: 0; overflow: hidden; background: #0d1117; user-select: none; font-family: inherit; }
.art-root canvas { display: block; width: 100%; height: 100%; outline: none; }
.art-top { position: absolute; top: 10px; left: 10px; display: flex; gap: 14px; align-items: center; padding: 6px 14px; border-radius: 8px; background: #0b0f14cc; color: #e8e2d0; font-size: 13px; white-space: nowrap; pointer-events: none; }
.art-top b { color: #ffd27a; }
.art-wind { display: inline-flex; align-items: center; gap: 6px; }
.art-wind i { display: inline-block; width: 22px; height: 22px; line-height: 22px; text-align: center; font-style: normal; font-size: 18px; color: #9fd8ff; }
.art-side { position: absolute; top: 10px; right: 10px; width: 220px; display: flex; flex-direction: column; gap: 6px; }
.art-p { padding: 6px 8px; border-radius: 7px; background: #0b0f14cc; color: #e8e2d0; font-size: 12px; border: 1px solid transparent; }
.art-p.turn { border-color: #ffd27a; box-shadow: 0 0 10px #ffd27a55; }
.art-p.dead { opacity: .45; }
.art-p-name { display: flex; align-items: center; gap: 6px; font-weight: 600; }
.art-p-name span.sw { width: 10px; height: 10px; border-radius: 3px; flex: none; }
.art-p-name em { margin-left: auto; font-style: normal; font-weight: 400; color: #a9a08a; }
.art-hp { height: 5px; margin-top: 4px; border-radius: 3px; background: #333; overflow: hidden; }
.art-hp i { display: block; height: 100%; background: linear-gradient(90deg, #e0544b, #f0c94f 50%, #6fd06a); }
.art-ammo { margin-top: 3px; color: #a9a08a; font-size: 11px; }
.art-aim { position: absolute; left: 50%; bottom: 12px; transform: translateX(-50%); display: flex; gap: 14px; align-items: flex-end; padding: 10px 14px; border-radius: 10px; background: #0b0f14dd; color: #e8e2d0; font-size: 12px; }
.art-aim.off { opacity: .55; }
.art-wps { display: flex; flex-direction: column; gap: 4px; }
.art-wp { font: inherit; font-size: 12px; text-align: left; padding: 3px 8px; border-radius: 5px; border: 1px solid #4a4436; background: #1a1712; color: #e8e2d0; cursor: pointer; min-width: 128px; }
.art-wp.on { border-color: #ffd27a; background: #3a2f17; }
.art-wp:disabled { opacity: .4; cursor: default; }
.art-wp small { color: #a9a08a; float: right; margin-left: 8px; }
.art-sl { display: grid; grid-template-columns: 68px 170px 52px; align-items: center; gap: 4px 8px; }
.art-sl label { color: #a9a08a; }
.art-sl input { width: 100%; accent-color: #ffd27a; }
.art-sl output { text-align: right; font-variant-numeric: tabular-nums; }
.art-fire { font: inherit; font-weight: 700; font-size: 15px; letter-spacing: .08em; padding: 12px 20px; border-radius: 8px; border: 0; background: #d9542e; color: #fff; cursor: pointer; }
.art-fire:disabled { background: #5a3a30; color: #bba; cursor: default; }
.art-small { font: inherit; font-size: 11px; padding: 3px 8px; border-radius: 5px; border: 1px solid #4a4436; background: #1a1712; color: #cfc6b0; cursor: pointer; }
.art-wait { padding: 8px 4px; font-size: 13px; }
.art-cams { position: absolute; left: 10px; top: 46px; display: flex; gap: 6px; }
.art-flightcam { position: absolute; left: 50%; bottom: 150px; transform: translateX(-50%); font: inherit; font-size: 13px; padding: 6px 14px; border-radius: 16px; border: 1px solid #ffd27a88; background: #0b0f14cc; color: #ffe9b0; cursor: pointer; display: none; }
.art-flightcam.on { display: block; }
.art-call { position: absolute; top: 84px; left: 10px; padding: 8px 16px; border-radius: 8px; background: #0b0f14e6; color: #ffe9b0; font-size: 15px; text-align: center; pointer-events: none; opacity: 0; transition: opacity .3s; max-width: calc(100% - 260px); }
.art-call.on { opacity: 1; }
.art-call small { display: block; color: #d9cfb8; font-size: 12px; margin-top: 3px; }
.art-panel { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; background: #05070acc; }
.art-card { width: min(460px, 92%); padding: 22px 24px; border-radius: 12px; background: #15130f; border: 1px solid #4a4436; color: #e8e2d0; }
.art-card h2 { margin: 0 0 4px; font-size: 24px; letter-spacing: .04em; color: #ffd27a; }
.art-card p { color: #b9b09a; font-size: 13px; line-height: 1.45; margin: 6px 0 12px; }
.art-roster { display: flex; flex-direction: column; gap: 4px; margin: 10px 0 14px; }
.art-roster div { display: flex; align-items: center; gap: 8px; font-size: 14px; }
.art-roster span.sw { width: 12px; height: 12px; border-radius: 3px; }
.art-btns { display: flex; gap: 8px; flex-wrap: wrap; }
.art-btn { font: inherit; font-size: 14px; padding: 8px 16px; border-radius: 7px; border: 1px solid #ffd27a; background: #3a2f17; color: #ffe9b0; cursor: pointer; }
.art-btn.alt { border-color: #4a4436; background: #1a1712; color: #cfc6b0; }
.art-btn:disabled { opacity: .45; cursor: default; }
.art-keys { margin-top: 12px; font-size: 11px; color: #8d846f; line-height: 1.5; }
.art-stats { width: 100%; border-collapse: collapse; font-size: 13px; margin: 8px 0 14px; }
.art-stats td { padding: 3px 4px; border-bottom: 1px solid #2a261e; }
.art-stats td:not(:first-child) { text-align: right; color: #cfc6b0; }
`;

const COLORS = ['#e0544b', '#4f9de0', '#6fd06a', '#f0c94f', '#c46fe0', '#47d3c8', '#f08a3c', '#e8e8e8'];
const TARGET_COLOR = '#b8a27a';
const PALETTES = {
  hills: { low: [0.27, 0.48, 0.17], high: [0.5, 0.56, 0.26], rock: [0.47, 0.42, 0.34], dirt: [0.3, 0.22, 0.14], sky: 0x9cc4e4, fog: 0xb9d3e6, plain: [0.31, 0.44, 0.21] },
  highlands: { low: [0.2, 0.4, 0.17], high: [0.46, 0.47, 0.4], rock: [0.4, 0.39, 0.38], dirt: [0.28, 0.23, 0.18], snow: [0.93, 0.94, 0.96], sky: 0x8fb3d6, fog: 0xc4d4e4, plain: [0.24, 0.36, 0.19] },
  mesas: { low: [0.78, 0.53, 0.32], high: [0.72, 0.42, 0.27], rock: [0.58, 0.3, 0.2], dirt: [0.48, 0.26, 0.15], sky: 0xe7c9a0, fog: 0xe9cfa8, plain: [0.77, 0.55, 0.34] },
  dunes: { low: [0.85, 0.72, 0.48], high: [0.9, 0.79, 0.56], rock: [0.74, 0.6, 0.38], dirt: [0.6, 0.45, 0.28], sky: 0xf0d9a8, fog: 0xf1dfb4, plain: [0.84, 0.71, 0.47] },
};
const rad = (d) => (d * Math.PI) / 180;
const deg = (r) => (r * 180) / Math.PI;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// The gun models, loaded once for the page and cloned for every gun.
let gunModels = null;
function loadGunModels() {
  if (!gunModels) {
    const loader = new GLTFLoader();
    const get = (name) => loader.loadAsync(`/models/artillery/${name}.glb`).then((g) => g.scene);
    gunModels = Promise.all([get('carriage'), get('barrel')])
      .then(([carriage, barrel]) => ({ carriage, barrel }))
      .catch((e) => { console.warn('artillery: no gun models', e); gunModels = null; return null; });
  }
  return gunModels;
}

function injectCss() {
  if (document.getElementById('art-css')) return;
  document.head.appendChild(h('style', { id: 'art-css' }, CSS));
}

export function mount(container, ctx) {
  injectCss();
  const me = ctx.me?.id;
  const root = h('div', { class: 'art-root', tabindex: '0' });
  container.appendChild(root);

  // ---------- three.js ----------
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  root.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, 1, 0.5, 9000);
  const hemi = new THREE.HemisphereLight(0xdfefff, 0x50422a, 0.75);
  const sun = new THREE.DirectionalLight(0xfff2d8, 2.3);
  sun.position.set(-600, 900, 400);
  scene.add(hemi, sun);

  const plainMat = new THREE.MeshLambertMaterial({ color: 0x506a34 });
  const plain = new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000).rotateX(-Math.PI / 2), plainMat);
  plain.position.y = -0.05;
  scene.add(plain);

  // ---------- the ground ----------
  let game = null;           // the last state from the server
  let H = null;              // heights now
  let groundKey = '';        // seed:kind of the ground drawn
  let applied = 0;           // craters drawn on it
  let range = [0, 1];
  let scorch = null, dug = null, lip = null;
  const groundGeo = new THREE.BufferGeometry();
  {
    const pos = new Float32Array(S.GRID * S.GRID * 3), uv = new Float32Array(S.GRID * S.GRID * 2);
    for (let j = 0; j < S.GRID; j++) for (let i = 0; i < S.GRID; i++) {
      const k = j * S.GRID + i;
      pos[k * 3] = -S.FIELD / 2 + i * S.CELL;
      pos[k * 3 + 2] = -S.FIELD / 2 + j * S.CELL;
      uv[k * 2] = i / (S.GRID - 1);
      uv[k * 2 + 1] = j / (S.GRID - 1);
    }
    groundGeo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    const idx = [];
    for (let j = 0; j < S.GRID - 1; j++) for (let i = 0; i < S.GRID - 1; i++) {
      const a = j * S.GRID + i, b = a + 1, c = a + S.GRID, d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
    groundGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    groundGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(S.GRID * S.GRID * 3), 3));
    groundGeo.setIndex(idx);
  }
  // Grain on the ground up close: a tiled speckle over the vertex colours.
  const grain = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const g = c.getContext('2d'), img = g.createImageData(256, 256), r = S.rng(7);
    for (let k = 0; k < 256 * 256; k++) {
      const v = 215 + (r() - 0.5) * 36 + (r() < 0.03 ? -30 : 0);
      img.data.set([v, v, v * 0.97, 255], k * 4);
    }
    g.putImageData(img, 0, 0);
    // Softer blotches on top.
    for (let q = 0; q < 90; q++) {
      g.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},${0.012 + r() * 0.025})`;
      g.beginPath(); g.arc(r() * 256, r() * 256, 4 + r() * 18, 0, Math.PI * 2); g.fill();
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(170, 170);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  })();
  const ground = new THREE.Mesh(groundGeo, new THREE.MeshLambertMaterial({ vertexColors: true, map: grain }));
  scene.add(ground);

  function paintGround() {
    const pos = groundGeo.attributes.position, col = groundGeo.attributes.color;
    for (let k = 0; k < H.length; k++) pos.setY(k, H[k]);
    pos.needsUpdate = true;
    groundGeo.computeVertexNormals();
    const nrm = groundGeo.attributes.normal;
    const P = PALETTES[game?.kind] ?? PALETTES.hills;
    const span = range[1] - range[0] || 1;
    for (let k = 0; k < H.length; k++) {
      const t = clamp((H[k] - range[0]) / span, 0, 1);
      const slope = clamp((1 - nrm.getY(k)) * 3.2, 0, 1);
      const c = [0, 1, 2].map((q) => P.low[q] + (P.high[q] - P.low[q]) * t);
      for (let q = 0; q < 3; q++) c[q] += (P.rock[q] - c[q]) * slope;
      if (P.snow && t > 0.72) { const s = clamp((t - 0.72) / 0.12, 0, 1) * (1 - slope * 0.7); for (let q = 0; q < 3; q++) c[q] += (P.snow[q] - c[q]) * s; }
      // Torn-up ground: bare soil where a crater went down, thrown earth on its lip.
      const soil = Math.min(1, dug[k] * 1.6 + lip[k] * 0.55);
      for (let q = 0; q < 3; q++) c[q] += (P.dirt[q] - c[q]) * soil;
      const dark = 1 - Math.min(0.75, scorch[k]);
      // A little grain, the same everywhere for the same ground.
      const n = 0.94 + (((k * 2654435761) >>> 0) % 1000) / 1000 * 0.12;
      col.setXYZ(k, c[0] * dark * n, c[1] * dark * n, c[2] * dark * n);
    }
    col.needsUpdate = true;
  }

  function buildGround() {
    H = S.makeGround(game.seed, game.kind);
    let lo = Infinity, hi = -Infinity;
    for (const v of H) { lo = Math.min(lo, v); hi = Math.max(hi, v); }
    range = [lo, hi];
    scorch = new Float32Array(H.length);
    dug = new Float32Array(H.length);
    lip = new Float32Array(H.length);
    applied = 0;
    groundKey = `${game.seed}:${game.kind}`;
    const P = PALETTES[game.kind] ?? PALETTES.hills;
    scene.background = new THREE.Color(P.sky);
    scene.fog = new THREE.Fog(P.fog, 900, 4200);
    plainMat.color.setRGB(...P.plain);
    for (const c of game.craters) addCrater(c, false);
    paintGround();
    buildProps();
  }

  // ---------- trees (rocks on mesas and dunes), for a sense of scale ----------
  let props = null, propSpots = [];
  const zero = new THREE.Matrix4().makeScale(0, 0, 0);
  function buildProps() {
    if (props) { scene.remove(props); props.geometry.dispose(); props.material.dispose(); props = null; }
    const conifer = game.kind === 'hills' || game.kind === 'highlands';
    const r = S.rng((game.seed ^ 0x51ab) >>> 0);
    const geo = conifer ? new THREE.ConeGeometry(1, 1, 7).translate(0, 0.5, 0) : new THREE.DodecahedronGeometry(1, 0);
    const mat = new THREE.MeshLambertMaterial({ color: conifer ? 0x2c5226 : game.kind === 'mesas' ? 0x7a4a30 : 0x9c7e52 });
    const N = conifer ? 900 : 300;
    const mesh = new THREE.InstancedMesh(geo, mat, N);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), ps = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
    // Woods: trees gather round a few dozen spots.
    const woods = Array.from({ length: conifer ? 36 : 24 }, () => [(r() - 0.5) * (S.FIELD - 120), (r() - 0.5) * (S.FIELD - 120), 25 + r() * 60]);
    propSpots = [];
    let n = 0;
    for (let tries = 0; tries < N * 8 && n < N; tries++) {
      const w = woods[Math.floor(r() * woods.length)], a = r() * Math.PI * 2, d = Math.sqrt(r()) * w[2];
      const x = w[0] + Math.cos(a) * d, z = w[1] + Math.sin(a) * d;
      if (Math.abs(x) > S.FIELD / 2 - 20 || Math.abs(z) > S.FIELD / 2 - 20) continue;
      const y = S.heightAt(H, x, z);
      const slope = Math.abs(S.heightAt(H, x + 4, z) - y) + Math.abs(S.heightAt(H, x, z + 4) - y);
      if (slope > 3.2) continue;
      if (conifer && (y - range[0]) / ((range[1] - range[0]) || 1) > 0.78) continue; // the treeline
      if ((game.players ?? []).some((p) => Math.hypot(p.x - x, p.z - z) < 16)) continue;
      if (game.craters.some((c) => Math.hypot(c[0] - x, c[1] - z) < c[2] * 1.1)) continue;
      const s = conifer ? 5 + r() * 8 : 0.8 + r() * 2.4;
      if (conifer) sc.set(s * 0.3, s, s * 0.3); else sc.set(s, s * 0.7, s * 1.2);
      q.setFromAxisAngle(up, r() * Math.PI * 2);
      ps.set(x, y - (conifer ? 0.4 : s * 0.3), z);
      m.compose(ps, q, sc);
      mesh.setMatrixAt(n, m);
      propSpots.push([x, z]);
      n++;
    }
    mesh.count = n;
    mesh.instanceMatrix.needsUpdate = true;
    props = mesh;
    scene.add(mesh);
  }

  function addCrater(c, repaint = true) {
    // Trees in the blast go.
    if (props) {
      let hit = false;
      propSpots.forEach(([x, z], i) => { if (Math.hypot(x - c[0], z - c[1]) < c[2] * 1.15) { props.setMatrixAt(i, zero); hit = true; } });
      if (hit) props.instanceMatrix.needsUpdate = true;
    }
    const cells = S.crater(H, c[0], c[1], c[2], c[3]);
    const ci = (c[0] + S.FIELD / 2) / S.CELL, cj = (c[1] + S.FIELD / 2) / S.CELL;
    cells.forEach((k, n) => {
      const i = k % S.GRID, j = Math.floor(k / S.GRID);
      const d = Math.hypot((i - ci) * S.CELL, (j - cj) * S.CELL) / (c[2] * 1.3);
      scorch[k] = Math.min(0.8, scorch[k] + Math.max(0, 0.45 * (1 - d)));
      const cut = cells.cuts[n] / (c[3] || 1);
      if (cut < 0) dug[k] = Math.min(1, dug[k] + Math.min(1, -cut * 3));
      else lip[k] = Math.min(1, lip[k] + cut * 5);
    });
    applied += 1;
    if (repaint) paintGround();
  }

  // ---------- the guns (tanks[] for short: one per player) ----------
  const tanks = [];         // per player index: { group, yaw, pitch, label, beam, ring, aim (shown), want (target aim) }
  const colorOf = (p, i) => (p.uid === 0 ? TARGET_COLOR : COLORS[i % COLORS.length]);
  const nameOf = (uid) => (uid === 0 ? 'Practice target' : ctx.user(uid)?.displayName ?? 'Someone');

  function makeTank(color) {
    const g = new THREE.Group();
    const dark = new THREE.MeshLambertMaterial({ color: 0x2a2a28 });
    const olive = new THREE.MeshLambertMaterial({ color: 0x5b5a36 });
    // The whole gun turns to the bearing (a towed gun has no turret): yaw holds the carriage,
    // pitch the barrel, recoil the barrel again so it can slide back when it fires.
    const yaw = new THREE.Group();
    yaw.position.y = S.PIVOT;
    const pitch = new THREE.Group();
    const recoil = new THREE.Group();
    pitch.add(recoil);
    yaw.add(pitch);
    g.add(yaw);
    // Simple shapes, until the models are in (and for good if they can't load).
    const simple = new THREE.Group();
    const wheelGeo = new THREE.CylinderGeometry(0.95, 0.95, 0.3, 18).rotateZ(Math.PI / 2);
    for (const x of [-1.45, 1.45]) { const w = new THREE.Mesh(wheelGeo, dark); w.position.set(x, 0.95 - S.PIVOT, 0.2); simple.add(w); }
    const axle = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.25, 0.25), olive);
    axle.position.set(0, 0.95 - S.PIVOT, 0.2);
    const shield = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.5, 0.12), olive);
    shield.position.set(0, 1.55 - S.PIVOT, -0.4);
    shield.rotation.x = -0.15;
    simple.add(axle, shield);
    for (const sx of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 3.6), olive);
      leg.position.set(sx * 0.75, 0.55 - S.PIVOT, 2.0);
      leg.rotation.set(-0.22, sx * 0.2, 0);
      simple.add(leg);
    }
    const simpleBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.26, S.MUZZLE + 1.2, 12).translate(0, (S.MUZZLE - 1.2) / 2, 0).rotateX(-Math.PI / 2), olive);
    yaw.add(simple);
    recoil.add(simpleBarrel);
    // A pennant in the player's colour on a whip aerial at the back of the shield.
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 3.2, 5).translate(0, 1.6, 0), dark);
    pole.position.set(1.15, 0.2 - S.PIVOT + 1.2, 0.6);
    const flagGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, -0.6, 0), new THREE.Vector3(0, -0.3, 1.1)]);
    flagGeo.computeVertexNormals();
    const flag = new THREE.Mesh(flagGeo, new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }));
    flag.position.y = 3.2;
    pole.add(flag);
    yaw.add(pole);
    const t = { group: g, yaw, pitch, recoil, kick: 0, flag, simple, simpleBarrel, models: null };
    loadGunModels().then((m) => { if (m) fitModels(t, m); }).catch(() => {});
    // A pale column of light above each gun, to find it from afar.
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 120, 8, 1, true).translate(0, 64, 0),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.22, depthWrite: false, fog: false }));
    g.add(beam);
    const ring = new THREE.Mesh(new THREE.RingGeometry(4.2, 5.2, 40).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0.9, depthWrite: false }));
    ring.position.y = 0.3;
    ring.visible = false;
    g.add(ring);
    const canvas = document.createElement('canvas');
    canvas.width = 256; canvas.height = 64;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    const label = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, sizeAttenuation: false, transparent: true }));
    label.scale.set(0.16, 0.04, 1);
    label.position.y = 9;
    label.renderOrder = 10;
    g.add(label);
    return Object.assign(t, { beam, ring, label, canvas, tex, aim: { bearing: 0, elevation: 30 }, want: { bearing: 0, elevation: 30 }, drawn: '' });
  }

  /**
   * Swap the simple shapes for the models. The carriage's long axis is +x in its file (wheels
   * forward, trail legs back), the barrel's too but with the muzzle at -x; both are 0.96 units
   * long. Here forward is -z, and the barrel's pivot (its trunnions) sits at the yaw group's
   * origin, S.PIVOT above the ground.
   */
  function fitModels(t, m) {
    if (!tanks.includes(t) && !t.group.parent) return;
    const CS = S.PIVOT / 0.35;           // the carriage: its ground is at y -0.22, the cradle at 0.13
    const carriage = m.carriage.clone();
    carriage.scale.setScalar(CS);
    carriage.rotation.y = Math.PI / 2;  // +x to -z
    carriage.position.set(-0.015 * CS, -0.13 * CS, 0.2 * CS);
    const BS = S.MUZZLE / 0.6;           // the barrel: muzzle at x -0.48, pivot at 0.12
    const barrel = m.barrel.clone();
    barrel.scale.setScalar(BS);
    barrel.rotation.y = -Math.PI / 2;   // -x to -z
    barrel.position.set(0, 0.005 * BS, -0.12 * BS);
    t.models = { carriage, barrel, mats: [] };
    // Each gun its own materials, to tint and to char when it's knocked out.
    for (const o of [carriage, barrel]) o.traverse((x) => { if (x.isMesh) { x.material = x.material.clone(); t.models.mats.push(x.material); } });
    t.yaw.remove(t.simple);
    t.recoil.remove(t.simpleBarrel);
    t.yaw.add(carriage);
    t.recoil.add(barrel);
    tintGun(t);
  }
  function tintGun(t) {
    if (!t.models) return;
    for (const m of t.models.mats) m.color.set(t.alive === false ? 0x3a3631 : 0xffffff);
  }

  function drawLabel(t, name, hp, color, alive) {
    const key = `${name}|${hp}|${alive}`;
    if (t.drawn === key) return;
    t.drawn = key;
    const c = t.canvas.getContext('2d');
    c.clearRect(0, 0, 256, 64);
    c.fillStyle = 'rgba(8,10,14,0.72)';
    c.beginPath(); c.roundRect(4, 4, 248, 56, 10); c.fill();
    c.fillStyle = alive ? '#f4efe0' : '#8a8577';
    c.font = '600 22px system-ui, sans-serif';
    c.textAlign = 'center';
    c.fillText(name.length > 18 ? `${name.slice(0, 17)}…` : name, 128, 28);
    c.fillStyle = '#333';
    c.fillRect(24, 38, 208, 10);
    c.fillStyle = alive ? (hp > 60 ? '#6fd06a' : hp > 30 ? '#f0c94f' : '#e0544b') : '#555';
    c.fillRect(24, 38, (208 * hp) / S.TANK_HP, 10);
    c.strokeStyle = color; c.lineWidth = 3;
    c.beginPath(); c.roundRect(4, 4, 248, 56, 10); c.stroke();
    t.tex.needsUpdate = true;
  }

  function syncTanks(fromState = true) {
    const ps = game?.players ?? [];
    const playing = game?.phase === 'play' || game?.phase === 'over';
    while (tanks.length > (playing ? ps.length : 0)) scene.remove(tanks.pop().group);
    if (!playing) return;
    ps.forEach((p, i) => {
      if (!tanks[i]) { tanks[i] = makeTank(colorOf(p, i)); scene.add(tanks[i].group); tanks[i].uid = null; }
      const t = tanks[i];
      if (t.uid !== p.uid) { t.flag.material.color.set(colorOf(p, i)); t.beam.material.color.set(colorOf(p, i)); t.uid = p.uid; t.drawn = ''; }
      t.group.position.set(p.x, p.y, p.z);
      if (fromState && p.aim && !(i === mine() && aiming)) t.want = { bearing: p.aim.bearing, elevation: p.aim.elevation };
      if (t.alive !== p.alive) { t.alive = p.alive; tintGun(t); t.simpleBarrel.material.color.set(p.alive ? 0x5b5a36 : 0x2b2724); }
      t.flag.visible = p.alive;
      t.ring.visible = p.alive && game.phase === 'play' && game.turn === i;
      drawLabel(t, nameOf(p.uid), p.hp, colorOf(p, i), p.alive);
    });
  }

  function poseTank(t, dt) {
    // Turn smoothly towards what's wanted (the shortest way round).
    let db = ((t.want.bearing - t.aim.bearing + 540) % 360) - 180;
    const k = Math.min(1, dt * 8);
    t.aim.bearing = (t.aim.bearing + db * k + 360) % 360;
    t.aim.elevation += (t.want.elevation - t.aim.elevation) * k;
    t.yaw.rotation.y = -rad(t.aim.bearing);
    t.pitch.rotation.x = rad(t.aim.elevation);
    // Recoil: the barrel slams back when it fires and runs out again.
    if (t.kick > 0) {
      t.kick = Math.max(0, t.kick - dt);
      const f = t.kick / 0.9;
      t.recoil.position.z = 1.1 * (f > 0.9 ? (1 - f) / 0.1 : (f / 0.9) ** 2);
    }
  }

  // ---------- my aim ----------
  const mine = () => game?.players?.findIndex((p) => p.uid === me) ?? -1;
  const myTurn = () => game?.phase === 'play' && game.players[game.turn]?.uid === me && !busy();
  const aim = { bearing: 0, elevation: 40, power: 60, weapon: 'shell' };
  let aiming = false;         // my turn, and I've touched the controls
  let lastAimSent = 0, aimDirty = false;
  function setAim(patch, fromKeys = false) {
    Object.assign(aim, patch);
    aim.bearing = ((aim.bearing % 360) + 360) % 360;
    aim.elevation = clamp(aim.elevation, 0, 89);
    aim.power = clamp(aim.power, 5, 100);
    aiming = true;
    aimDirty = true;
    const i = mine();
    if (tanks[i]) tanks[i].want = { bearing: aim.bearing, elevation: aim.elevation };
    if (camMode === 'aim' || fromKeys) camMode = 'aim';
    renderAimPanel();
  }

  // ---------- camera ----------
  const cam = { target: new THREE.Vector3(0, 0, 0), yaw: 0, pitch: 0.5, dist: 120 };
  const camWant = { target: new THREE.Vector3(), yaw: 0, pitch: 0.5, dist: 120 };
  let camMode = 'overview';  // aim | tank | overview | free | shot
  let shotFocus = null;      // a Vector3 the shot camera watches
  // While a shell flies: which view (Tab or F to change, remembered on this computer).
  const FLIGHT_CAMS = [
    ['follow', 'Follow'], ['chase', 'Chase'], ['nose', 'On the shell'], ['side', 'From the side'], ['impact', 'At the target'], ['gun', 'From the gun'],
  ];
  let flightCam = FLIGHT_CAMS.some(([k]) => k === localStorage.getItem('artillery:flightcam')) ? localStorage.getItem('artillery:flightcam') : 'follow';
  const shotCam = { pos: new THREE.Vector3(), look: new THREE.Vector3() };
  function cycleFlightCam(step = 1) {
    const i = FLIGHT_CAMS.findIndex(([k]) => k === flightCam);
    flightCam = FLIGHT_CAMS[(i + step + FLIGHT_CAMS.length) % FLIGHT_CAMS.length][0];
    localStorage.setItem('artillery:flightcam', flightCam);
    if (flying) camMode = 'shot';
    renderFlightCam();
  }
  const V = () => new THREE.Vector3();
  const UP = new THREE.Vector3(0, 1, 0);
  const tmpA = V(), tmpB = V(), tmpC = V();
  /** Where the flight camera wants to be, and to look, for the shell at p moving at v. */
  function flightPose(p, v, landed) {
    const f = flying;
    const dir = tmpA.copy(v);
    if (dir.lengthSq() < 1e-6) dir.set(Math.sin(rad(f.msg.aim.bearing)), 0, -Math.cos(rad(f.msg.aim.bearing)));
    dir.normalize();
    // Across the line of fire, flat: from where it was fired to where it comes down.
    const along = tmpB.set(f.end3.x - f.start3.x, 0, f.end3.z - f.start3.z);
    if (along.lengthSq() < 1) along.set(Math.sin(rad(f.msg.aim.bearing)), 0, -Math.cos(rad(f.msg.aim.bearing)));
    along.normalize();
    const across = tmpC.set(-along.z, 0, along.x);
    const pos = V(), look = V();
    const mode = landed && flightCam === 'nose' ? 'chase' : flightCam;
    switch (mode) {
      case 'chase': {
        // Behind it on the level and a little above, looking just ahead of it along its path:
        // the shell sits below the middle of the picture climbing, above it diving.
        const flat = V().set(dir.x, 0, dir.z);
        if (flat.lengthSq() < 1e-4) flat.copy(along); else flat.normalize();
        pos.copy(p).addScaledVector(flat, -26).add(V().set(0, 6, 0));
        look.copy(p).addScaledVector(dir, 12);
        if (landed) { pos.copy(p).addScaledVector(along, -45).add(V().set(0, 22, 0)); look.copy(p); }
        break;
      }
      case 'nose':
        // Riding it: just behind and above, looking down its path. Held exactly, no smoothing.
        pos.copy(p).addScaledVector(dir, -4.5).add(V().set(0, 1.4, 0));
        look.copy(p).addScaledVector(dir, 70).lerp(f.end3, 0.12);
        break;
      case 'side': {
        const range = Math.hypot(f.end3.x - f.start3.x, f.end3.z - f.start3.z);
        const mid = V().addVectors(f.start3, f.end3).multiplyScalar(0.5);
        pos.copy(mid).addScaledVector(across, clamp(range * 0.42, 60, 480));
        pos.y = Math.max(f.start3.y, f.end3.y) + clamp(f.apex * 0.45, 10, 260);
        look.copy(p);
        break;
      }
      case 'impact':
        pos.copy(f.end3).addScaledVector(along, 55).addScaledVector(across, 22);
        pos.y = f.end3.y + 18;
        look.copy(p);
        break;
      case 'gun':
        pos.copy(f.start3).addScaledVector(along, -14).add(V().set(0, 5, 0));
        look.copy(p);
        break;
      default: // follow: behind and above, along the line of fire
        pos.copy(p).addScaledVector(along, -55).add(V().set(0, 22, 0));
        look.copy(p);
    }
    // Never underground.
    if (H) pos.y = Math.max(pos.y, S.heightAt(H, pos.x, pos.z) + 2.5);
    return { pos, look, snap: mode === 'nose' };
  }
  function orbitFromCamera(target) {
    cam.target.copy(target);
    const d = V().subVectors(camera.position, target);
    cam.dist = Math.max(8, d.length());
    cam.pitch = clamp(Math.asin(clamp(d.y / cam.dist, -1, 1)), 0.05, 1.45);
    cam.yaw = Math.atan2(-d.x, d.z);
  }
  function placeCamera(dt) {
    if (camMode === 'shot' && flying && shotFocus) {
      const { pos, look, snap } = flightPose(shotFocus, flying.vel, !flying.live);
      const k = snap ? 1 : 1 - Math.exp(-dt * (flightCam === 'chase' ? 12 : 7));
      shotCam.pos.lerp(pos, k);
      shotCam.look.lerp(look, snap ? 1 : 1 - Math.exp(-dt * 14));
      camera.position.copy(shotCam.pos);
      camera.lookAt(shotCam.look);
      // Keep the orbit camera where this one is, so leaving the flight view doesn't jump.
      orbitFromCamera(shotCam.look);
      shakeCamera(dt);
      return;
    }
    const i = mine();
    const t = game?.players?.[game.turn];
    if (camMode === 'aim' && tanks[i]) {
      const p = tanks[i].group.position;
      camWant.target.set(p.x, p.y + 4, p.z);
      camWant.yaw = rad(aim.bearing);
      camWant.pitch = 0.22;
      camWant.dist = 22;
    } else if (camMode === 'tank' && t && tanks[game.turn]) {
      const p = tanks[game.turn].group.position;
      camWant.target.set(p.x, p.y + 4, p.z);
      camWant.yaw = rad(tanks[game.turn].aim.bearing);
      camWant.pitch = 0.3;
      camWant.dist = 40;
    } else if (camMode === 'overview') {
      camWant.target.set(0, 30, 0);
      camWant.pitch = 1.0;
      camWant.dist = 1250;
    } else if (camMode === 'shot' && shotFocus) {
      camWant.target.copy(shotFocus);
      camWant.dist = 70;
      camWant.pitch = 0.32;
    }
    const k = camMode === 'free' ? 1 : Math.min(1, dt * (camMode === 'shot' ? 5 : 3));
    if (camMode !== 'free') {
      cam.target.lerp(camWant.target, k);
      let dy = camWant.yaw - cam.yaw;
      dy = Math.atan2(Math.sin(dy), Math.cos(dy));
      if (camMode !== 'shot' && camMode !== 'overview') cam.yaw += dy * k;
      cam.pitch += (camWant.pitch - cam.pitch) * k;
      cam.dist += (camWant.dist - cam.dist) * k;
    }
    const cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
    camera.position.set(cam.target.x - Math.sin(cam.yaw) * cp * cam.dist, cam.target.y + sp * cam.dist, cam.target.z + Math.cos(cam.yaw) * cp * cam.dist);
    const floor = (H ? S.heightAt(H, camera.position.x, camera.position.z) : 0) + 3;
    if (camera.position.y < floor) camera.position.y = floor;
    camera.lookAt(cam.target);
    shakeCamera(dt);
  }
  // A blast shakes the view, more the closer it is; it dies away in about a second.
  let shake = 0;
  function shakeCamera(dt) {
    if (shake < 0.002) return;
    const a = shake * shake;
    camera.position.x += (Math.random() - 0.5) * a * 1.6;
    camera.position.y += (Math.random() - 0.5) * a * 1.6;
    camera.rotateZ((Math.random() - 0.5) * a * 0.03);
    shake *= Math.exp(-dt * 3.2);
  }
  const jolt = (p, size) => { shake = Math.min(1.4, Math.max(shake, (size * 2.2) / Math.max(15, camera.position.distanceTo(p)))); };
  function focusMine() {
    if (myTurn()) camMode = 'aim';
    else if (game?.phase === 'play') camMode = 'tank';
    else camMode = 'overview';
  }

  // Mouse: drag to look round, right-drag or Shift-drag to move, wheel to zoom.
  let drag = null;
  const onDown = (e) => {
    root.focus();
    drag = { x: e.clientX, y: e.clientY, pan: e.button === 2 || e.shiftKey };
    renderer.domElement.setPointerCapture?.(e.pointerId);
  };
  const onMove = (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    drag.x = e.clientX; drag.y = e.clientY;
    if (camMode !== 'free') { camMode = 'free'; }
    if (drag.pan) {
      const s = cam.dist / 600;
      cam.target.x += (-Math.cos(cam.yaw) * dx - Math.sin(cam.yaw) * dy) * s;
      cam.target.z += (-Math.sin(cam.yaw) * dx + Math.cos(cam.yaw) * dy) * s;
      cam.target.x = clamp(cam.target.x, -1200, 1200);
      cam.target.z = clamp(cam.target.z, -1200, 1200);
      if (H) cam.target.y = S.heightAt(H, cam.target.x, cam.target.z) + 4;
    } else {
      cam.yaw += dx * 0.006;
      cam.pitch = clamp(cam.pitch + dy * 0.005, 0.05, 1.45);
    }
  };
  const onUp = () => { drag = null; };
  const onWheel = (e) => {
    e.preventDefault();
    if (camMode !== 'free') camMode = 'free';
    cam.dist = clamp(cam.dist * Math.exp(e.deltaY * 0.0012), 8, 2600);
  };
  renderer.domElement.addEventListener('pointerdown', onDown);
  renderer.domElement.addEventListener('pointermove', onMove);
  renderer.domElement.addEventListener('pointerup', onUp);
  renderer.domElement.addEventListener('pointercancel', onUp);
  renderer.domElement.addEventListener('wheel', onWheel, { passive: false });
  renderer.domElement.addEventListener('contextmenu', (e) => e.preventDefault());

  // ---------- sound ----------
  let actx = null, out = null, mixGain = 1, peak = 0;
  const mix = registerChannel(`artillery:${ctx.module.id}`, {
    label: ctx.module.name || 'Artillery', icon: 'artillery', order: 40,
    apply: (v, m) => { mixGain = m ? 0 : v; if (out) out.gain.value = mixGain; },
    level: () => { const p = peak; peak *= 0.85; return p; },
    open: () => setView({ kind: 'module', id: ctx.module.id }),
  });
  function audio() {
    if (!actx) {
      try { actx = new AudioContext(); out = actx.createGain(); out.gain.value = mixGain; out.connect(actx.destination); } catch { return null; }
    }
    if (actx.state === 'suspended') actx.resume().catch(() => {});
    return actx;
  }
  /** A boom: filtered noise, `len` seconds, `vol` 0..1, lowpass at `freq`. */
  function boom(vol, len, freq) {
    const a = audio();
    if (!a || vol <= 0.01) return;
    const n = Math.floor(a.sampleRate * len);
    const buf = a.createBuffer(1, n, a.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2.2;
    const src = a.createBufferSource();
    src.buffer = buf;
    const lp = a.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = freq;
    const g = a.createGain();
    g.gain.value = vol;
    src.connect(lp).connect(g).connect(out);
    src.start();
    peak = Math.max(peak, vol);
  }
  const heard = (p) => clamp(1 - camera.position.distanceTo(p) / 1600, 0.08, 1);

  // ---------- a shot in flight ----------
  const shots = [];          // queued 'shot' messages
  let flying = null;         // { msg, t, shells, effects, done }
  const effects = [];        // explosions, smoke: { update(dt) -> keep? }
  const busy = () => !!flying || shots.length > 0;

  // The shell: a lathed body pointing along +y, turned each frame to where it's going. Drawn
  // about twice life size so it reads on screen.
  const shellGeo = new THREE.LatheGeometry([[0, -0.75], [0.17, -0.75], [0.2, -0.66], [0.2, -0.5], [0.185, -0.45], [0.185, 0.12], [0.15, 0.38], [0.09, 0.58], [0.03, 0.72], [0, 0.75]]
    .map(([r, y]) => new THREE.Vector2(r, y)), 14);
  const shellMat = new THREE.MeshLambertMaterial({ color: 0x6f6a45, emissive: 0x1a1608 });
  const bandMat = new THREE.MeshLambertMaterial({ color: 0xb07a3c, emissive: 0x2a1a08 });
  const bandGeo = new THREE.CylinderGeometry(0.205, 0.205, 0.08, 14).translate(0, -0.55, 0);
  const softTex = (size, paint) => {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    paint(c.getContext('2d'), size);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  // A soft round puff (fire, flashes), and a lumpier one for smoke and dust.
  const puffTex = softTex(64, (g) => {
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.7)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  });
  const smokeTex = softTex(128, (g) => {
    const r = S.rng(99);
    for (let q = 0; q < 26; q++) {
      const a = r() * Math.PI * 2, d = r() * 30, x = 64 + Math.cos(a) * d, y = 64 + Math.sin(a) * d, rr = 18 + r() * 22;
      const gr = g.createRadialGradient(x, y, 0, x, y, rr);
      gr.addColorStop(0, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    }
  });
  const glowMat = new THREE.SpriteMaterial({ map: puffTex, color: 0xffb050, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: false, transparent: true });

  // ---------- particles: fire, smoke, dust, sparks ----------
  const parts = [];
  const rnd = (lo, hi) => lo + Math.random() * (hi - lo);
  const randDir = (up = 0) => { const v = V().set(Math.random() - 0.5, Math.random() - 0.5 + up, Math.random() - 0.5); return v.lengthSq() < 1e-6 ? v.set(0, 1, 0) : v.normalize(); };
  /**
   * One sprite that grows from s0 to s1 metres and fades over `life` seconds, going from colour c0
   * to c1. v its velocity, slowed by drag, pulled by rise (up) and grav (down), pushed by the wind
   * times `wind`; add: glowing (fire) rather than solid (smoke).
   */
  function emit(o) {
    const mat = new THREE.SpriteMaterial({
      map: o.tex ?? puffTex, color: o.c0, transparent: true, depthWrite: false, opacity: 0,
      blending: o.add ? THREE.AdditiveBlending : THREE.NormalBlending, rotation: Math.random() * Math.PI * 2,
    });
    const sp = new THREE.Sprite(mat);
    sp.position.copy(o.p);
    sp.scale.setScalar(o.s0);
    sp.visible = !(o.delay > 0);
    scene.add(sp);
    parts.push({
      sp, v: o.v ? o.v.clone() : V(), age: -(o.delay ?? 0), life: o.life, s0: o.s0, s1: o.s1 ?? o.s0,
      c0: new THREE.Color(o.c0), c1: new THREE.Color(o.c1 ?? o.c0), op: o.op ?? 1, drag: o.drag ?? 0, rise: o.rise ?? 0,
      grav: o.grav ?? 0, wind: o.wind ?? 0, spin: (Math.random() - 0.5) * (o.spin ?? 0.8), fadeIn: o.fadeIn ?? 0.06, land: !!o.grav,
    });
  }
  function stepParts(dt) {
    const wx = game?.wind?.x ?? 0, wz = game?.wind?.z ?? 0;
    for (let i = parts.length - 1; i >= 0; i--) {
      const q = parts[i];
      q.age += dt;
      if (q.age < 0) continue;
      const f = q.age / q.life;
      if (f >= 1) { scene.remove(q.sp); q.sp.material.dispose(); parts.splice(i, 1); continue; }
      q.sp.visible = true;
      q.v.multiplyScalar(Math.exp(-q.drag * dt));
      q.v.y += (q.rise - q.grav) * dt;
      const P = q.sp.position;
      P.addScaledVector(q.v, dt);
      if (q.wind) { P.x += wx * q.wind * dt; P.z += wz * q.wind * dt; }
      if (q.land && H) { const gy = S.heightAt(H, P.x, P.z) + q.sp.scale.x * 0.3; if (P.y < gy) { P.y = gy; q.v.multiplyScalar(0.3); q.v.y = 0; } }
      q.sp.scale.setScalar(q.s0 + (q.s1 - q.s0) * (1 - (1 - f) ** 2.2));
      q.sp.material.color.copy(q.c0).lerp(q.c1, Math.min(1, f * 1.8));
      q.sp.material.opacity = q.op * Math.min(1, q.age / (q.fadeIn * q.life + 1e-3)) * (1 - f) ** 1.4;
      q.sp.material.rotation += q.spin * dt;
    }
  }

  // ---------- debris: chunks of the ground thrown out of a crater ----------
  const chunkGeo = new THREE.DodecahedronGeometry(1, 0);
  const chunkMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
  const debris = [];
  function groundColor(x, z, out) {
    const i = clamp(Math.round((x + S.FIELD / 2) / S.CELL), 0, S.GRID - 1), j = clamp(Math.round((z + S.FIELD / 2) / S.CELL), 0, S.GRID - 1);
    const col = groundGeo.attributes.color, k = j * S.GRID + i;
    return out.setRGB(col.getX(k), col.getY(k), col.getZ(k));
  }
  function throwChunks(p, R, n) {
    const mesh = new THREE.InstancedMesh(chunkGeo, chunkMat, n);
    const P = (game?.kind && PALETTES[game.kind]) || PALETTES.hills;
    const base = groundColor(p.x, p.z, new THREE.Color()), soil = new THREE.Color(...P.dirt), c = new THREE.Color();
    const list = [];
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, out = rnd(0.25, 0.9) * R, up = rnd(0.7, 1.7) * R;
      list.push({
        p: p.clone().add(V().set(Math.cos(a) * R * 0.15, 0.5, Math.sin(a) * R * 0.15)),
        v: V().set(Math.cos(a) * out, up, Math.sin(a) * out),
        size: R * rnd(0.018, 0.06) * (Math.random() < 0.15 ? 1.8 : 1),
        q: new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd(0, 6), rnd(0, 6), rnd(0, 6))),
        spin: new THREE.Quaternion().setFromAxisAngle(randDir(), rnd(4, 12) / 60),
        rest: false,
      });
      mesh.setColorAt(i, c.copy(base).lerp(soil, rnd(0.2, 0.7)).multiplyScalar(rnd(0.85, 1.15)));
    }
    mesh.instanceColor.needsUpdate = true;
    scene.add(mesh);
    debris.push({ mesh, list, age: 0 });
  }
  const tmpM = new THREE.Matrix4(), tmpS = V();
  function stepDebris(dt) {
    for (let d = debris.length - 1; d >= 0; d--) {
      const D = debris[d];
      D.age += dt;
      // They lie a few seconds, then sink away.
      const sink = D.age > 4 ? Math.max(0, 1 - (D.age - 4) / 1.5) : 1;
      D.list.forEach((c, i) => {
        if (!c.rest) {
          c.v.y -= S.G * 1.6 * dt;
          c.p.addScaledVector(c.v, dt);
          c.q.multiply(c.spin);
          const gy = H ? S.heightAt(H, c.p.x, c.p.z) : 0;
          if (c.p.y < gy + c.size * 0.5) {
            c.p.y = gy + c.size * 0.5;
            if (c.v.y < -4) { c.v.y *= -0.3; c.v.x *= 0.5; c.v.z *= 0.5; } else c.rest = true;
          }
        }
        tmpM.compose(c.p, c.q, tmpS.setScalar(c.size * sink));
        D.mesh.setMatrixAt(i, tmpM);
      });
      D.mesh.instanceMatrix.needsUpdate = true;
      if (D.age > 5.5) { scene.remove(D.mesh); D.mesh.dispose(); debris.splice(d, 1); }
    }
  }

  function startShot(msg) {
    const shooter = msg.shooter;
    const t = tanks[shooter];
    if (t) t.want = { bearing: msg.aim.bearing, elevation: msg.aim.elevation };
    const shells = msg.paths.map((path) => {
      const mesh = new THREE.Mesh(shellGeo, shellMat);
      mesh.add(new THREE.Mesh(bandGeo, bandMat));
      mesh.visible = false;
      // The tracer at its base: a fixed size on screen, so it can be followed from far away.
      const glow = new THREE.Sprite(glowMat);
      glow.scale.set(0.016, 0.016, 1);
      glow.position.y = -0.8;
      mesh.add(glow);
      const trailGeo = new THREE.BufferGeometry();
      const pts = new Float32Array((path.length / 4 + 2) * 3);
      trailGeo.setAttribute('position', new THREE.BufferAttribute(pts, 3));
      trailGeo.setDrawRange(0, 0);
      const trail = new THREE.Line(trailGeo, new THREE.LineBasicMaterial({ color: 0xfff6d0, transparent: true, opacity: 0.4 }));
      scene.add(mesh, trail);
      return { path, mesh, trail, pts, n: 0, i: 0, t0: path[0], t1: path[path.length - 4], puffAt: null };
    });
    const end = Math.max(...shells.map((s) => s.t1), 0);
    const m = msg.paths[0];
    const lastShell = shells.reduce((a, s) => (s.t1 > a.t1 ? s : a), shells[0]);
    const lp = lastShell.path, ln = lp.length - 4;
    let apex = 0;
    for (const s of shells) for (let i = 2; i < s.path.length; i += 4) apex = Math.max(apex, s.path[i] - m[2]);
    flying = {
      msg, t: -0.35, shells, end, booms: msg.impacts.map((im) => ({ ...im, done: false })), hitsShown: false,
      acc: S.shellAccel(msg.weapon, msg.wind ?? game?.wind),
      start3: new THREE.Vector3(m[1], m[2], m[3]), end3: new THREE.Vector3(lp[ln + 1], lp[ln + 2], lp[ln + 3]), apex,
      vel: new THREE.Vector3(), live: true,
    };
    if (camMode !== 'free') camMode = 'shot';
    shotFocus = new THREE.Vector3(m[1], m[2], m[3]);
    shotCam.pos.copy(camera.position);
    shotCam.look.copy(shotFocus);
    renderFlightCam();
    // The report: muzzle flash, a blast of smoke down the line of fire, dust kicked up round the
    // gun, and the barrel slamming back.
    const muzzle = new THREE.Vector3(m[1], m[2], m[3]);
    const ad = S.aimDir(msg.aim.bearing, msg.aim.elevation), d = new THREE.Vector3(ad.x, ad.y, ad.z);
    muzzleBlast(muzzle, d, t?.group.position);
    if (t) t.kick = 0.9;
    jolt(muzzle, 4);
    boom(heard(shotFocus) * 0.7, 0.45, 900);
  }

  /**
   * Where a shell is at time t, and how fast it's going, on the true arc. Between two of the
   * server's points the acceleration (gravity and wind) is constant, so the arc through them is
   * exact: p(τ) = p0 + v0·τ + ½·a·τ², with v0 from the two points. s.i remembers the segment.
   */
  function motion(s, t, acc, outP, outV) {
    const path = s.path, n = path.length / 4;
    if (n < 2 || t <= path[0]) { outP.set(path[1], path[2], path[3]); outV.set(0, 0, 0); return; }
    while (s.i < n - 2 && path[(s.i + 1) * 4] <= t) s.i++;
    while (s.i > 0 && path[s.i * 4] > t) s.i--;
    const a = s.i * 4, b = a + 4;
    const d = path[b] - path[a];
    if (d < 1e-6) { outP.set(path[b + 1], path[b + 2], path[b + 3]); return; }
    const tau = Math.min(d, Math.max(0, t - path[a]));
    const v0x = (path[b + 1] - path[a + 1]) / d - 0.5 * acc.x * d;
    const v0y = (path[b + 2] - path[a + 2]) / d - 0.5 * acc.y * d;
    const v0z = (path[b + 3] - path[a + 3]) / d - 0.5 * acc.z * d;
    outP.set(path[a + 1] + v0x * tau + 0.5 * acc.x * tau * tau, path[a + 2] + v0y * tau + 0.5 * acc.y * tau * tau, path[a + 3] + v0z * tau + 0.5 * acc.z * tau * tau);
    outV.set(v0x + acc.x * tau, v0y + acc.y * tau, v0z + acc.z * tau);
  }

  function muzzleBlast(p, d, base) {
    emit({ p, s0: 1.5, s1: 6, life: 0.14, c0: 0xfff4c8, c1: 0xffa040, add: true, op: 1 });
    for (let i = 0; i < 6; i++) {
      emit({ p: p.clone().addScaledVector(d, i * 0.5), v: d.clone().multiplyScalar(rnd(20, 55)).add(randDir().multiplyScalar(4)), drag: 9, s0: 0.8, s1: rnd(2, 3.5), life: rnd(0.18, 0.3), c0: 0xffe6a0, c1: 0xff5a1a, add: true });
    }
    for (let i = 0; i < 10; i++) {
      emit({ p: p.clone().addScaledVector(d, rnd(0, 2)), v: d.clone().multiplyScalar(rnd(6, 24)).add(randDir(0.3).multiplyScalar(3)), drag: 2.2, rise: 0.8, wind: 2.5, s0: 1.2, s1: rnd(4.5, 7.5), life: rnd(2.2, 3.6), c0: 0xd9d2c4, c1: 0xa8a296, op: 0.55, tex: smokeTex, delay: rnd(0, 0.08) });
    }
    if (base && H) {
      const P = (game?.kind && PALETTES[game.kind]) || PALETTES.hills, dust = new THREE.Color(...P.high).lerp(new THREE.Color(0xd8cdb8), 0.5);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        emit({ p: V().set(base.x + Math.cos(a) * 2.5, base.y + 0.6, base.z + Math.sin(a) * 2.5), v: V().set(Math.cos(a), 0.15, Math.sin(a)).multiplyScalar(rnd(7, 12)), drag: 2.5, wind: 2, s0: 1.2, s1: rnd(3.5, 5), life: rnd(1.4, 2.2), c0: dust, op: 0.45, tex: smokeTex });
      }
    }
  }

  /** A shell going off at p, a blast of radius R: flash, fireball, earth and smoke, chunks of ground. */
  function explode(p, R) {
    const P = (game?.kind && PALETTES[game.kind]) || PALETTES.hills;
    const earth = H ? groundColor(p.x, p.z, new THREE.Color()).lerp(new THREE.Color(...P.dirt), 0.5) : new THREE.Color(0x4a3a28);
    const earthLight = earth.clone().lerp(new THREE.Color(0xd8cdb8), 0.45);
    // The flash, and light on everything round it.
    emit({ p: p.clone().add(V().set(0, R * 0.15, 0)), s0: R * 0.6, s1: R * 2.4, life: 0.2, c0: 0xfff6d8, c1: 0xffb050, add: true, fadeIn: 0 });
    const light = new THREE.PointLight(0xffa050, 0, R * 14, 0);
    light.position.copy(p).add(V().set(0, R * 0.4, 0));
    scene.add(light);
    let la = 0;
    effects.push((dt) => {
      la += dt;
      light.intensity = Math.max(0, 6 * (1 - la / 0.45));
      if (la < 0.45) return true;
      scene.remove(light); light.dispose?.();
      return false;
    });
    // The fireball: hot puffs flung out and slowed by the air, going from yellow to red.
    const nf = Math.round(8 + R * 0.6);
    for (let i = 0; i < nf; i++) {
      emit({ p: p.clone().add(V().set(0, R * 0.1, 0)), v: randDir(0.55).multiplyScalar(R * rnd(0.6, 1.4)), drag: 3.5, rise: 3, s0: R * 0.18, s1: R * rnd(0.45, 0.75), life: rnd(0.5, 0.95), c0: 0xffe9a8, c1: 0xc2410c, add: true, op: 0.95, delay: rnd(0, 0.06) });
    }
    // Earth thrown up in a column, which falls back.
    const nd = Math.round(6 + R * 0.5);
    for (let i = 0; i < nd; i++) {
      const v = randDir(2.2).multiplyScalar(R * rnd(0.9, 1.9));
      v.x *= 0.45; v.z *= 0.45;
      emit({ p: p.clone(), v, grav: 12, drag: 0.5, s0: R * 0.12, s1: R * rnd(0.3, 0.5), life: rnd(1.2, 1.9), c0: earth, c1: earthLight, op: 0.95, tex: smokeTex, fadeIn: 0.02 });
    }
    // Dust rolling out along the ground.
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + Math.random() * 0.3;
      emit({ p: p.clone().add(V().set(0, R * 0.1, 0)), v: V().set(Math.cos(a), 0.05, Math.sin(a)).multiplyScalar(R * rnd(1.3, 2)), drag: 2.6, wind: 2, s0: R * 0.2, s1: R * rnd(0.55, 0.8), life: rnd(1.6, 2.4), c0: earthLight, op: 0.6, tex: smokeTex, delay: 0.05 });
    }
    // Smoke, rising and drifting with the wind, long after.
    const ns = Math.round(5 + R * 0.45);
    for (let i = 0; i < ns; i++) {
      emit({ p: p.clone().add(randDir(1).multiplyScalar(R * 0.3)), v: V().set((Math.random() - 0.5) * R * 0.3, R * rnd(0.2, 0.5), (Math.random() - 0.5) * R * 0.3), drag: 0.8, rise: 1.4, wind: 3, s0: R * 0.35, s1: R * rnd(1.1, 1.7), life: rnd(3.5, 5.5), c0: 0x3a332c, c1: 0x8d877e, op: 0.7, tex: smokeTex, delay: rnd(0.12, 0.4), spin: 0.3 });
    }
    // Sparks.
    for (let i = 0; i < 10; i++) {
      emit({ p: p.clone(), v: randDir(1).multiplyScalar(R * rnd(1.2, 2.4)), grav: 14, s0: R * 0.04, s1: R * 0.02, life: rnd(0.7, 1.3), c0: 0xffe0a0, c1: 0xff4a10, add: true, fadeIn: 0 });
    }
    throwChunks(p, R, Math.round(clamp(R * 1.6, 10, 50)));
    jolt(p, R);
  }

  // A knocked-out gun burns: black smoke and a little fire for a good while.
  function smoke(tankIndex) {
    const t = tanks[tankIndex];
    if (!t) return;
    let age = 0, next = 0;
    effects.push((dt) => {
      age += dt;
      if (age > 30 || !tanks.includes(t)) return false;
      if (age < next) return true;
      next = age + 0.12;
      const p = t.group.position.clone().add(V().set(rnd(-1, 1), 1.6, rnd(-1, 1)));
      emit({ p, v: V().set(0, rnd(3, 6), 0), drag: 0.4, rise: 1.2, wind: 3, s0: 1.4, s1: rnd(6, 10), life: rnd(3, 4.5), c0: 0x1e1b18, c1: 0x57524b, op: 0.65 * Math.min(1, (30 - age) / 8), tex: smokeTex });
      if (age < 12 && Math.random() < 0.6) emit({ p, v: V().set(0, rnd(2, 4), 0), s0: 0.9, s1: 0.3, life: 0.5, c0: 0xffc060, c1: 0xff4010, add: true });
      return true;
    });
  }

  function stepShot(dt) {
    const f = flying;
    f.t += dt;
    let lead = null;
    const vel = V();
    for (const s of f.shells) {
      const live = f.t >= s.t0 && f.t <= s.t1;
      s.mesh.visible = live;
      if (f.t < s.t0) continue;
      const tt = Math.min(f.t, s.t1);
      motion(s, tt, f.acc, s.mesh.position, vel);
      const { x, y, z } = s.mesh.position;
      if (live && vel.lengthSq() > 1e-4) {
        s.mesh.quaternion.setFromUnitVectors(UP, tmpA.copy(vel).normalize());
        // Its smoke trail: a puff every few metres along the way.
        const sp = vel.length(), gap = Math.max(2.2, sp * 0.03);
        if (!s.puffAt) s.puffAt = s.mesh.position.clone();
        const dist = s.puffAt.distanceTo(s.mesh.position);
        if (dist >= gap) {
          const steps = Math.min(6, Math.floor(dist / gap));
          for (let q = 1; q <= steps; q++) {
            const at = s.puffAt.clone().lerp(s.mesh.position, q / steps);
            emit({ p: at, v: randDir().multiplyScalar(0.6), drag: 1, rise: 0.4, wind: 2, s0: 0.7, s1: rnd(2.8, 4.2), life: rnd(1.8, 2.8), c0: 0xf0ece4, c1: 0xc9c4ba, op: 0.42, tex: smokeTex, fadeIn: 0.02 });
          }
          s.puffAt.copy(s.mesh.position);
        }
      }
      if (live && !lead) f.vel.copy(vel);
      // The trail: the path's points so far, then where the shell is now.
      let n = 0;
      for (let i = 0; i < s.path.length / 4 && s.path[i * 4] <= tt; i++) { s.pts.set([s.path[i * 4 + 1], s.path[i * 4 + 2], s.path[i * 4 + 3]], n * 3); n++; }
      s.pts.set([x, y, z], n * 3);
      s.trail.geometry.attributes.position.needsUpdate = true;
      s.trail.geometry.setDrawRange(0, n + 1);
      if (live && !lead) lead = s.mesh.position;
    }
    // The camera watches the shell exactly (its own smoothing is in placeCamera).
    f.live = !!lead;
    if (lead) shotFocus.copy(lead);
    for (const b of f.booms) {
      if (b.done || f.t < b.t) continue;
      b.done = true;
      const W = S.WEAPONS[f.msg.weapon] ?? S.WEAPONS.shell;
      const p = new THREE.Vector3(b.x, b.y, b.z);
      explode(p, W.radius);
      boom(heard(p), 0.9 + W.radius / 30, 260 + W.radius * 6);
      addCrater([b.x, b.z, Math.round(W.radius * 8) / 10, W.crater]);
      if (!lead) shotFocus.copy(p);
      // Settle any gun on the ground under it.
      for (const t of tanks) t.group.position.y = S.heightAt(H, t.group.position.x, t.group.position.z);
    }
    if (f.t > f.end + 0.1 && !f.hitsShown) {
      f.hitsShown = true;
      showCall(f.msg);
    }
    if (f.t > f.end + 2.4) finishShot();
  }

  function finishShot() {
    const f = flying;
    for (const s of f.shells) { scene.remove(s.mesh, s.trail); s.trail.geometry.dispose(); s.trail.material.dispose(); }
    flying = null;
    renderFlightCam();
    const before = game;
    applyState(f.msg.state, true);
    // Smoke from those it finished off.
    for (const hit of f.msg.hits) if (hit.killed && before?.players?.[hit.k]?.alive) smoke(hit.k);
    if (shots.length) startShot(shots.shift());
    else focusMine();
  }

  // ---------- the spotter's call ----------
  const callEl = h('div', { class: 'art-call' });
  let callTimer = 0;
  function showCall(msg) {
    const st = msg.state;
    const shooter = st.players[msg.shooter];
    const im = msg.impacts[0];
    const W = S.WEAPONS[msg.weapon] ?? S.WEAPONS.shell;
    let line;
    if (!im) line = 'Lost: off the map';
    else {
      // Against the nearest gun that isn't the shooter's own.
      let best = null, bd = Infinity;
      st.players.forEach((p, k) => {
        if (k === msg.shooter || !(game.players[k]?.alive)) return;
        const d = Math.hypot(p.x - im.x, p.z - im.z);
        if (d < bd) { bd = d; best = k; }
      });
      const direct = msg.impacts.some((x) => x.tank >= 0 && x.tank !== msg.shooter);
      line = best == null ? `${W.name} landed` : direct ? `Direct hit on ${nameOf(st.players[msg.impacts.find((x) => x.tank >= 0 && x.tank !== msg.shooter).tank].uid)}!`
        : `${S.spot(shooter, st.players[best], im)} of ${nameOf(st.players[best].uid)}`;
    }
    const dmg = new Map();
    for (const hit of msg.hits) dmg.set(hit.k, (dmg.get(hit.k) ?? 0) + hit.dmg);
    const kills = msg.hits.filter((x) => x.killed).map((x) => x.k);
    const detail = [...dmg].map(([k, d]) => `${nameOf(st.players[k].uid)} −${d}${kills.includes(k) ? ' (destroyed)' : ''}`).join(' · ');
    callEl.replaceChildren(`${nameOf(msg.by)}: ${line}`, ...(detail ? [h('small', null, detail)] : []));
    callEl.classList.add('on');
    clearTimeout(callTimer);
    callTimer = setTimeout(() => callEl.classList.remove('on'), 6000);
  }

  // ---------- HUD ----------
  const topEl = h('div', { class: 'art-top' });
  const sideEl = h('div', { class: 'art-side' });
  const aimEl = h('div', { class: 'art-aim' });
  const camsEl = h('div', { class: 'art-cams' },
    h('button', { class: 'art-small', title: 'Behind your barrel (C)', onclick: () => { camMode = mine() >= 0 && game?.phase === 'play' ? 'aim' : 'overview'; root.focus(); } }, 'My gun'),
    h('button', { class: 'art-small', title: 'Whoever\'s turn it is', onclick: () => { camMode = 'tank'; root.focus(); } }, 'Their gun'),
    h('button', { class: 'art-small', title: 'The whole field (V)', onclick: () => { camMode = 'overview'; root.focus(); } }, 'Overview'));
  const panelEl = h('div', { class: 'art-panel' });
  const flightCamEl = h('button', { class: 'art-flightcam', title: 'Change the view while the shell flies (Tab or F)', onclick: () => { cycleFlightCam(); root.focus(); } });
  function renderFlightCam() {
    flightCamEl.classList.toggle('on', !!flying);
    flightCamEl.textContent = `🎥 ${FLIGHT_CAMS.find(([k]) => k === flightCam)[1]} · Tab to change`;
  }
  root.append(topEl, sideEl, aimEl, camsEl, callEl, flightCamEl, panelEl);

  let turnLeftAt = 0, turnLeft = null;
  function renderTop() {
    if (game?.phase !== 'play' && game?.phase !== 'over') { topEl.style.display = 'none'; return; }
    topEl.style.display = '';
    const cur = game.players[game.turn];
    const left = turnLeft == null ? null : Math.max(0, Math.round(turnLeft - (performance.now() - turnLeftAt) / 1000));
    const ws = Math.hypot(game.wind.x, game.wind.z);
    // The arrow points where the wind blows, as seen from the camera.
    const wb = deg(Math.atan2(game.wind.x, -game.wind.z));
    const rel = wb - deg(cam.yaw);
    const who = game.phase === 'over' ? 'Game over' : flying ? `${nameOf(flying.msg.by)} fired` : cur ? (cur.uid === me ? 'Your turn' : `${nameOf(cur.uid)}'s turn`) : '';
    const key = `${who}|${left}|${ws.toFixed(1)}|${Math.round(rel / 5)}|${game.round}`;
    if (topEl.dataset.k === key) return;
    topEl.dataset.k = key;
    topEl.replaceChildren(...[
      h('span', null, S.KIND_NAMES[game.kind] ?? '', ` · round ${game.round}`),
      h('b', null, who),
      left != null && game.phase === 'play' && !flying ? h('span', null, `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`) : null,
      h('span', { class: 'art-wind', title: 'Wind: it pushes shells this way. Strength in m/s².' }, 'Wind',
        h('i', { style: { transform: `rotate(${rel}deg)` } }, ws < 0.15 ? '·' : '↑'), ws < 0.15 ? 'calm' : ws.toFixed(1))].filter(Boolean));
  }

  function renderSide() {
    if (game?.phase !== 'play' && game?.phase !== 'over') { sideEl.replaceChildren(); return; }
    sideEl.replaceChildren(...game.players.map((p, i) => h('div', { class: `art-p${game.turn === i && game.phase === 'play' ? ' turn' : ''}${p.alive ? '' : ' dead'}` },
      h('div', { class: 'art-p-name' }, h('span', { class: 'sw', style: { background: colorOf(p, i) } }), nameOf(p.uid) + (p.uid === me ? ' (you)' : ''),
        h('em', null, p.alive ? `${p.hp}` : 'destroyed')),
      h('div', { class: 'art-hp' }, h('i', { style: { width: `${(100 * p.hp) / S.TANK_HP}%` } })),
      p.uid === 0 ? null : h('div', { class: 'art-ammo' }, S.WEAPON_IDS.filter((w) => S.WEAPONS[w].ammo >= 0).map((w) => `${S.WEAPONS[w].name} ${p.ammo?.[w] ?? 0}`).join(' · '),
        p.kills ? ` · ${p.kills} kill${p.kills > 1 ? 's' : ''}` : ''))));
  }

  const sliders = {};
  function slider(key, label, min, max, step, fmt) {
    const input = h('input', { type: 'range', min, max, step, oninput: (e) => setAim({ [key]: Number(e.target.value) }) });
    const outEl = h('output');
    sliders[key] = { input, outEl, fmt };
    return [h('label', null, label), input, outEl];
  }
  const wpBtns = {};
  const fireBtn = h('button', { class: 'art-fire', onclick: () => fire() }, 'FIRE');
  const aimBox = h('div', { class: 'art-sl' },
    slider('bearing', 'Bearing', 0, 359.9, 0.1, (v) => `${v.toFixed(1)}°`),
    slider('elevation', 'Elevation', 0, 89, 0.1, (v) => `${v.toFixed(1)}°`),
    slider('power', 'Power', 5, 100, 0.5, (v) => `${v.toFixed(1)}%`));
  const wpBox = h('div', { class: 'art-wps' }, S.WEAPON_IDS.map((w) => (wpBtns[w] = h('button', { class: 'art-wp', title: S.WEAPONS[w].blurb, onclick: () => { setAim({ weapon: w }); root.focus(); } }))));
  const sideBtns = h('div', { class: 'art-wps' },
    h('button', { class: 'art-small', title: 'Pass your turn', onclick: () => send({ t: 'skip' }) }, 'Skip turn'),
    h('button', { class: 'art-small', title: 'Give up this game', onclick: () => { if (confirm('Give up this game?')) send({ t: 'concede' }); } }, 'Give up'));
  const waitEl = h('div', { class: 'art-wait' });

  function renderAimPanel() {
    if (game?.phase !== 'play' || mine() < 0 || !game.players[mine()]?.alive) {
      if (game?.phase === 'play') {
        aimEl.style.display = '';
        aimEl.className = 'art-aim off';
        const cur = game.players[game.turn];
        waitEl.replaceChildren(mine() < 0 ? 'Watching. ' : 'You\'re out. ', cur ? `${nameOf(cur.uid)} is aiming…` : '',
          h('button', { class: 'art-small', style: { marginLeft: '8px' }, title: 'If they\'ve gone, or run out of time', onclick: () => send({ t: 'skip' }) }, 'Skip them'));
        aimEl.replaceChildren(waitEl);
      } else aimEl.style.display = 'none';
      return;
    }
    aimEl.style.display = '';
    const p = game.players[mine()];
    const mineNow = myTurn();
    aimEl.className = `art-aim${mineNow ? '' : ' off'}`;
    for (const w of S.WEAPON_IDS) {
      const W = S.WEAPONS[w], left = p.ammo?.[w] ?? 0;
      if (aim.weapon === w && left === 0) aim.weapon = 'shell';
      const b = wpBtns[w];
      b.disabled = left === 0;
      b.className = `art-wp${aim.weapon === w ? ' on' : ''}`;
      b.replaceChildren(`${W.key} ${W.name}`, h('small', null, left < 0 ? '∞' : `×${left}`));
    }
    for (const [k, s] of Object.entries(sliders)) {
      if (document.activeElement !== s.input) s.input.value = String(aim[k]);
      s.outEl.textContent = s.fmt(aim[k]);
    }
    fireBtn.disabled = !mineNow;
    fireBtn.textContent = mineNow ? 'FIRE' : busy() ? '…' : 'WAIT';
    if (!aimEl.contains(aimBox)) aimEl.replaceChildren(wpBox, aimBox, fireBtn, sideBtns);
  }

  function renderPanel() {
    const ph = game?.phase ?? 'lobby';
    if (ph === 'play') { panelEl.style.display = 'none'; return; }
    if (ph === 'over' && flying) return;
    panelEl.style.display = '';
    const joined = (game?.players ?? []).filter((p) => p.uid !== 0);
    const inIt = joined.some((p) => p.uid === me);
    if (ph === 'over') {
      const w = game.winner;
      const rows = [...game.players].filter((p) => p.uid !== 0).sort((a, b) => b.kills - a.kills || b.damage - a.damage);
      panelEl.replaceChildren(h('div', { class: 'art-card' },
        h('h2', null, w == null ? 'Nobody left standing' : w === 0 ? 'The target wins' : w === me ? 'You win!' : `${nameOf(w)} wins`),
        h('table', { class: 'art-stats' }, h('tr', null, h('td', null, ''), h('td', null, 'kills'), h('td', null, 'damage dealt'), h('td', null, 'left')),
          rows.map((p) => h('tr', null, h('td', null, nameOf(p.uid)), h('td', null, String(p.kills)), h('td', null, String(p.damage)), h('td', null, p.alive ? `${p.hp} hp` : '—')))),
        h('div', { class: 'art-btns' },
          inIt ? h('button', { class: 'art-btn', onclick: () => send({ t: 'rematch' }) }, 'Rematch (new field)') : h('button', { class: 'art-btn', onclick: () => send({ t: 'join' }) }, 'Join'),
          h('button', { class: 'art-btn alt', onclick: () => send({ t: 'lobby' }) }, 'Back to the lobby'),
          h('button', { class: 'art-btn alt', onclick: () => { panelEl.style.display = 'none'; camMode = 'overview'; } }, 'Look at the field'))));
      return;
    }
    panelEl.replaceChildren(h('div', { class: 'art-card' },
      h('h2', null, 'Artillery'),
      h('p', null, 'Take turns shelling each other across a 3D field. Set the bearing, elevation and power, mind the wind, and fire; the spotter tells you how far off you were. Last gun standing wins. On your own you get a practice target.'),
      h('div', { class: 'art-roster' }, joined.length ? joined.map((p, i) => h('div', null, h('span', { class: 'sw', style: { background: COLORS[i % COLORS.length] } }), nameOf(p.uid) + (p.uid === me ? ' (you)' : '')))
        : h('div', { style: { color: '#8d846f' } }, 'Nobody has joined yet.')),
      h('div', { class: 'art-btns' },
        inIt ? h('button', { class: 'art-btn', onclick: () => send({ t: 'start' }) }, joined.length === 1 ? 'Start practice' : `Start (${joined.length} guns)`) : h('button', { class: 'art-btn', onclick: () => send({ t: 'join' }) }, 'Join'),
        inIt ? h('button', { class: 'art-btn alt', onclick: () => send({ t: 'leave' }) }, 'Leave') : null),
      h('div', { class: 'art-keys' }, 'Aim with ←/→ (bearing), ↑/↓ (elevation), Q/E (power); hold Shift for fine steps. 1–4 pick a weapon, Space fires. Drag to look around, right-drag to move, wheel to zoom; C goes behind your barrel, V to the overview.')));
  }

  function renderAll() { renderTop(); renderSide(); renderAimPanel(); renderPanel(); }

  // ---------- talking to the server ----------
  function send(op) {
    root.focus();
    return ctx.send(op).catch((e) => toast(e?.message ?? String(e), 'error'));
  }
  function fire() {
    if (!myTurn()) return;
    const p = game.players[mine()];
    if ((p.ammo?.[aim.weapon] ?? 0) === 0) aim.weapon = 'shell';
    aiming = false;
    const weapon = aim.weapon;
    // The special shells are few: after one, back to the ordinary round.
    if (S.WEAPONS[weapon].ammo >= 0) aim.weapon = 'shell';
    send({ t: 'fire', weapon, bearing: aim.bearing, elevation: aim.elevation, power: aim.power });
  }

  function applyState(st, afterShot = false) {
    const prev = game;
    const wasMyTurn = prev && prev.phase === 'play' && prev.players[prev.turn]?.uid === me;
    game = st;
    turnLeft = st.turnLeft;
    turnLeftAt = performance.now();
    if (`${st.seed}:${st.kind}` !== groundKey || (prev && prev.craters.length > st.craters.length)) {
      buildGround();
      for (const t of tanks.splice(0)) scene.remove(t.group);
    } else {
      while (applied < st.craters.length) addCrater(st.craters[applied], false);
      if (afterShot || applied) paintGround();
    }
    syncTanks(true);
    const i = mine();
    const nowMine = st.phase === 'play' && st.players[st.turn]?.uid === me;
    if (nowMine && !wasMyTurn && st.players[i]?.aim) {
      // My turn: start from where I left the gun.
      Object.assign(aim, st.players[i].aim);
      aiming = false;
      if (!flying) camMode = 'aim';
      boom(0.15, 0.08, 2400);
    }
    if (!prev || prev.phase !== st.phase) focusMine();
    renderAll();
  }

  ctx.onOp((op) => {
    if (!op) return;
    if (op.t === 'state') {
      // During a shot, hold the state until it lands (it arrives with the shot anyway).
      if (busy()) { if (flying) flying.msg.state = op; else shots.at(-1).state = op; return; }
      applyState(op);
    } else if (op.t === 'shot') {
      if (flying) shots.push(op); else startShot(op);
      renderAll();
    }
  });
  ctx.onEphemeral((data, from) => {
    if (data?.t !== 'aim' || !game || from === me) return;
    const i = game.players.findIndex((p) => p.uid === from);
    if (i < 0 || !tanks[i] || game.turn !== i || flying) return;
    const b = Number(data.b), e = Number(data.e);
    if (Number.isFinite(b) && Number.isFinite(e)) tanks[i].want = { bearing: b, elevation: clamp(e, 0, 89) };
  });

  // ---------- keys ----------
  const held = new Set();
  const typing = (e) => /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName) && e.target.type !== 'range' || e.target?.isContentEditable;
  const visible = () => root.isConnected && root.offsetParent !== null && !document.hidden;
  const onKey = (e) => {
    if (!visible() || typing(e) || e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    const aimKeys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'a', 'd', 'w', 's', 'q', 'e'];
    if (aimKeys.includes(k)) {
      // Only take the keys when the activity has the focus, so the rest of the app keeps them.
      if (!root.contains(document.activeElement) && document.activeElement !== document.body) return;
      e.preventDefault();
      held.add(k);
      return;
    }
    if (!root.contains(document.activeElement)) return;
    if (k === ' ') { e.preventDefault(); fire(); }
    else if (k === 'Tab' || k === 'f') { e.preventDefault(); cycleFlightCam(e.shiftKey ? -1 : 1); }
    else if (k === 'c') camMode = mine() >= 0 && game?.phase === 'play' ? 'aim' : 'overview';
    else if (k === 'v') camMode = 'overview';
    else {
      const w = S.WEAPON_IDS.find((x) => S.WEAPONS[x].key === k);
      if (w && myTurn() && (game.players[mine()].ammo?.[w] ?? 0) !== 0) setAim({ weapon: w });
    }
  };
  const onKeyUp = (e) => { held.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key); };
  window.addEventListener('keydown', onKey);
  window.addEventListener('keyup', onKeyUp);
  const onBlur = () => held.clear();
  window.addEventListener('blur', onBlur);

  function keysAim(dt, fine) {
    if (!held.size || !myTurn()) return;
    const f = fine ? 0.12 : 1;
    const has = (...ks) => ks.some((x) => held.has(x));
    const patch = {};
    if (has('ArrowLeft', 'a')) patch.bearing = aim.bearing - 30 * f * dt;
    if (has('ArrowRight', 'd')) patch.bearing = aim.bearing + 30 * f * dt;
    if (has('ArrowUp', 'w')) patch.elevation = aim.elevation + 15 * f * dt;
    if (has('ArrowDown', 's')) patch.elevation = aim.elevation - 15 * f * dt;
    if (has('e')) patch.power = aim.power + 18 * f * dt;
    if (has('q')) patch.power = aim.power - 18 * f * dt;
    if (Object.keys(patch).length) setAim(patch, true);
  }
  let shift = false;
  const onShift = (e) => { shift = e.shiftKey; };
  window.addEventListener('keydown', onShift);
  window.addEventListener('keyup', onShift);

  // ---------- the loop ----------
  const ro = new ResizeObserver(() => {
    const w = root.clientWidth || 1, hh = root.clientHeight || 1;
    renderer.setSize(w, hh, false);
    camera.aspect = w / hh;
    camera.updateProjectionMatrix();
  });
  ro.observe(root);

  let raf = 0, last = performance.now(), hudAt = 0;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!visible()) return;
    keysAim(dt, shift);
    if (flying) stepShot(dt);
    for (let i = effects.length - 1; i >= 0; i--) if (!effects[i](dt)) effects.splice(i, 1);
    stepParts(dt);
    stepDebris(dt);
    tanks.forEach((t) => poseTank(t, dt));
    for (const t of tanks) {
      if (t.ring.visible) t.ring.material.opacity = 0.55 + 0.4 * Math.sin(now / 250);
      // Up close (behind your own barrel) its column and name only get in the way.
      const near = camera.position.distanceTo(t.group.position) < 45;
      t.beam.visible = !near && t.alive;
      t.label.visible = !near;
    }
    placeCamera(dt);
    // Share my aim with the others, ten times a second at most.
    if (aimDirty && myTurn() && now - lastAimSent > 100) {
      aimDirty = false;
      lastAimSent = now;
      ctx.ephemeral({ t: 'aim', b: Math.round(aim.bearing * 10) / 10, e: Math.round(aim.elevation * 10) / 10 });
    }
    if (now - hudAt > 250) { hudAt = now; renderTop(); }
    renderer.render(scene, camera);
  }

  applyState(ctx.snapshot ?? { phase: 'lobby', players: [], craters: [], seed: 1, kind: 'hills', wind: { x: 0, z: 0 }, turn: 0, round: 0 });
  placeCamera(1);
  raf = requestAnimationFrame(frame);
  setTimeout(() => root.focus(), 50);

  return {
    destroy() {
      cancelAnimationFrame(raf);
      clearTimeout(callTimer);
      ro.disconnect();
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('keydown', onShift);
      window.removeEventListener('keyup', onShift);
      window.removeEventListener('blur', onBlur);
      mix.remove();
      actx?.close().catch(() => {});
      scene.traverse((o) => { o.geometry?.dispose?.(); if (o.material) [].concat(o.material).forEach((m) => { m.map?.dispose?.(); m.dispose?.(); }); });
      renderer.dispose();
      root.remove();
    },
  };
}
