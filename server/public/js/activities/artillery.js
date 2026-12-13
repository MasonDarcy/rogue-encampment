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
 * Aiming is three thumbwheels with detents (0.2° of bearing, 0.1° of elevation, 0.2% of power a
 * click): drag or flick them, scroll them, or the buttons beside them. Keys (with the activity
 * in view, not typing) turn them too: ←/→ or A/D bearing, ↑/↓ or W/S elevation, Q/E power, a
 * detent a press and faster held (Shift: ten at a time). 1-4 weapon, Space fire, R relocate
 * (pick a spot within S.MOVE_RANGE; Esc to cancel), C the camera behind your barrel, V the
 * overview, Tab/F the view while a shell flies. Drag to look around, right-drag (or Shift-drag)
 * to move, wheel to zoom. While you aim, a faint guide shows the first S.GUIDE metres of the
 * shell's path (only the start: judging the rest is the game).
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
.art-right { position: absolute; top: 10px; right: 10px; width: 220px; display: flex; flex-direction: column; gap: 6px; max-height: calc(100% - 20px); overflow: hidden; }
.art-side { display: flex; flex-direction: column; gap: 6px; }
.art-fogline { margin-top: 2px; color: #9fd8ff; font-size: 11px; }
.art-fogline.warn { color: #ffb08a; }
.art-map { position: relative; flex: none; border-radius: 8px; overflow: hidden; background: #071014; border: 1px solid #24414a; }
.art-map canvas { display: block; width: 220px; height: 220px; cursor: crosshair; }
.art-map-h { position: absolute; top: 4px; left: 7px; font-size: 10px; font-weight: 700; letter-spacing: .14em; color: #7fd3e6; text-transform: uppercase; pointer-events: none; text-shadow: 0 1px 2px #000; }
.art-met { flex: none; padding: 7px 9px; border-radius: 8px; background: #0b0f14d8; color: #d8e6ea; font-size: 11.5px; border: 1px solid #24414a; }
.art-met h4 { margin: 0 0 3px; font-size: 10px; letter-spacing: .14em; color: #7fd3e6; text-transform: uppercase; font-weight: 700; display: flex; justify-content: space-between; gap: 6px; }
.art-met h4 em { font-style: normal; letter-spacing: .04em; text-transform: none; font-weight: 600; }
.art-met .row { display: flex; align-items: center; gap: 6px; line-height: 1.6; }
.art-met .row span.k { color: #8fa7ad; flex: 1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.art-met .row b { font-weight: 600; color: #f0e6c8; }
.art-met i.ar { display: inline-block; width: 14px; text-align: center; font-style: normal; color: #9fd8ff; }
.art-met .fc { color: #e8c070; } .art-met .ex { color: #7ee08a; } .art-met .old { opacity: .55; }
.art-drone { position: absolute; left: 50%; bottom: 168px; transform: translateX(-50%); padding: 7px 14px; border-radius: 16px; border: 1px solid #6ad8ff88; background: #0b0f14dd; color: #d6f4ff; font-size: 13px; display: none; white-space: nowrap; }
.art-drone.on { display: flex; gap: 10px; align-items: center; }
.art-drone .bat { width: 90px; height: 8px; border-radius: 4px; background: #233; overflow: hidden; }
.art-drone .bat i { display: block; height: 100%; background: linear-gradient(90deg, #e0544b, #f0c94f 35%, #6ad8ff); }
.art-drone kbd { font: inherit; font-size: 11px; padding: 0 4px; border-radius: 3px; border: 1px solid #4a6a74; color: #9fd8ff; }
.art-fog { display: flex; gap: 8px; align-items: flex-start; margin: 4px 0 12px; font-size: 13px; color: #cfc6b0; cursor: pointer; line-height: 1.4; }
.art-fog input { margin-top: 3px; accent-color: #ffd27a; }
.art-fog small { display: block; color: #8d846f; font-size: 11.5px; }
.art-p { padding: 6px 8px; border-radius: 7px; background: #0b0f14cc; color: #e8e2d0; font-size: 12px; border: 1px solid transparent; }
.art-p.turn { border-color: #ffd27a; box-shadow: 0 0 10px #ffd27a55; }
.art-p.dead { opacity: .45; }
.art-p-name { display: flex; align-items: center; gap: 6px; font-weight: 600; }
.art-p-name span.sw { width: 10px; height: 10px; border-radius: 3px; flex: none; }
.art-p-name em { margin-left: auto; font-style: normal; font-weight: 400; color: #a9a08a; }
.art-hp { height: 5px; margin-top: 4px; border-radius: 3px; background: #333; overflow: hidden; }
.art-hp i { display: block; height: 100%; background: linear-gradient(90deg, #e0544b, #f0c94f 50%, #6fd06a); }
.art-ammo { margin-top: 3px; color: #a9a08a; font-size: 11px; }
.art-aim { position: absolute; left: 50%; bottom: 12px; transform: translateX(-50%); display: flex; gap: 14px; align-items: center; padding: 12px 16px; border-radius: 10px; color: #e8e2d0; font-size: 12px;
  background: linear-gradient(#34322a, #1b1a14); border: 1px solid #555040; box-shadow: inset 0 1px 0 #6a6450, inset 0 -2px 0 #0008, 0 6px 22px #000a; }
.art-aim::before, .art-aim::after { content: ''; position: absolute; top: 6px; width: 6px; height: 6px; border-radius: 50%; background: radial-gradient(circle at 35% 35%, #a49d84, #3a372c 70%); box-shadow: 0 1px 1px #000; }
.art-aim::before { left: 6px; } .art-aim::after { right: 6px; }
.art-aim.off .art-dials, .art-aim.off .art-wps { opacity: .5; }
.art-dials { display: flex; flex-direction: column; gap: 5px; }
.art-dialrow { display: flex; align-items: center; gap: 4px; }
.art-dialrow label { width: 66px; color: #cbbb8f; font-size: 10px; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; text-shadow: 0 1px 0 #000, 0 -1px 0 #ffffff14; }
.art-dial { display: block; cursor: ew-resize; touch-action: none; border-radius: 6px; box-shadow: inset 0 1px 3px #000, 0 1px 0 #ffffff12; }
.art-knob { font: 700 15px/1 system-ui, sans-serif; width: 22px; height: 32px; padding: 0; border-radius: 5px; border: 1px solid #0a0a08; color: #efe3c4; cursor: pointer; touch-action: none;
  background: linear-gradient(#6a6552, #2c2a22); box-shadow: inset 0 1px 0 #a59e84, 0 2px 0 #0a0a08, 0 3px 4px #0008; }
.art-knob:active { transform: translateY(2px); background: linear-gradient(#2c2a22, #575240); box-shadow: inset 0 1px 3px #000, 0 0 0 #000; }
.art-wps { display: flex; flex-direction: column; gap: 4px; }
.art-wps.grid { display: grid; grid-template-columns: repeat(2, auto); gap: 4px; }
.art-wp.new { animation: art-new 1.2s ease-in-out 3; }
@keyframes art-new { 50% { border-color: #7ee08a; box-shadow: 0 0 10px #7ee08a88; } }
.art-wp { font: inherit; font-size: 12px; text-align: left; padding: 3px 8px; border-radius: 5px; border: 1px solid #4a4436; background: #1a1712; color: #e8e2d0; cursor: pointer; min-width: 128px; }
.art-wp.on { border-color: #ffd27a; background: #3a2f17; }
.art-wp:disabled { opacity: .4; cursor: default; }
.art-wp small { color: #a9a08a; float: right; margin-left: 8px; }
.art-wp { border-left-width: 4px; }
.art-wcard { position: absolute; width: 300px; padding: 10px 12px 11px; border-radius: 8px; background: #0b0f14f4; border: 1px solid #4a4436; color: #e8e2d0; font-size: 12px; line-height: 1.4; pointer-events: none; display: none; z-index: 6; box-shadow: 0 6px 18px #000a; }
.art-wcard.on { display: block; }
.art-wcard .tier { font-size: 10px; font-weight: 700; letter-spacing: .16em; text-transform: uppercase; }
.art-wcard b { display: block; font-size: 15px; margin: 1px 0 4px; }
.art-wcard p { margin: 0 0 8px; color: #cfc6b0; }
.art-wcard .st { display: grid; grid-template-columns: 54px 1fr 92px; gap: 3px 8px; align-items: center; font-size: 11px; color: #a9a08a; }
.art-wcard .bar { height: 6px; border-radius: 3px; background: #2a2720; overflow: hidden; }
.art-wcard .bar i { display: block; height: 100%; border-radius: 3px; }
.art-wcard .st span:nth-child(3n) { color: #e8e2d0; text-align: right; }
.art-wcard .tags { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 8px; }
.art-wcard .tags span { padding: 1px 7px; border-radius: 9px; background: #2a2720; color: #ffe9b0; font-size: 11px; }
.art-flash { position: absolute; inset: 0; background: #fffbe8; pointer-events: none; opacity: 0; z-index: 7; }
.art-fire { font: inherit; font-weight: 800; font-size: 15px; letter-spacing: .1em; width: 84px; height: 84px; border-radius: 50%; border: 3px solid #1a1712; color: #fff3e6; cursor: pointer; text-shadow: 0 1px 2px #5a1408;
  background: radial-gradient(circle at 38% 32%, #ff8a5a, #d23f1e 55%, #8c2410); box-shadow: 0 0 0 4px #3e3a2e, 0 0 0 5px #0a0a08, 0 5px 0 5px #0a0a08, 0 8px 18px 5px #000a, inset 0 2px 2px #ffb08a; transition: transform .05s; }
.art-fire:active:not(:disabled) { transform: translateY(3px); box-shadow: 0 0 0 4px #3e3a2e, 0 0 0 5px #0a0a08, 0 2px 0 5px #0a0a08, 0 4px 10px 5px #000a, inset 0 2px 6px #6a1a08; }
.art-fire:disabled { background: radial-gradient(circle at 38% 32%, #7a5a4c, #4a3028 60%, #2c1c16); color: #b8a89a; cursor: default; text-shadow: none; }
.art-small { white-space: nowrap; font: inherit; font-size: 11px; padding: 3px 8px; border-radius: 5px; border: 1px solid #4a4436; background: #1a1712; color: #cfc6b0; cursor: pointer; }
.art-wait { padding: 8px 4px; font-size: 13px; }
.art-cams { position: absolute; left: 10px; top: 46px; display: flex; gap: 6px; }
.art-flightcam { position: absolute; left: 50%; bottom: 168px; transform: translateX(-50%); font: inherit; font-size: 13px; padding: 6px 14px; border-radius: 16px; border: 1px solid #ffd27a88; background: #0b0f14cc; color: #ffe9b0; cursor: pointer; display: none; }
.art-flightcam.on { display: block; }
.art-flightcam.bad { border-color: #e0544b; color: #ffb0a0; }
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
  // Fog of war: what's drawn is the fire-control computer's model of the ground. Where it's been
  // surveyed that's the real ground (H); elsewhere a coarse estimate (est), drawn as a gridded,
  // contoured model. maskT is how surveyed each grid point is (0..1), maskS what's shown, easing
  // towards it so ground resolves as a drone passes; Hd the heights drawn.
  let Hd = null, est = null, maskT = null, maskS = null;
  let fogOn = false;         // this view has fog (my game, my gun still in it)
  let scanDone = 0;          // the server's survey circles applied
  let dirtyList = [];        // grid points whose shown survey is still easing
  let dirtyFlag = null;
  let surveyChanged = 0;     // when the shown survey last changed (for the map and the trees)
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
    groundGeo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(S.GRID * S.GRID * 3), 3));
    groundGeo.setAttribute('survey', new THREE.BufferAttribute(new Float32Array(S.GRID * S.GRID).fill(1), 1));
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
  const groundMat = new THREE.MeshLambertMaterial({ vertexColors: true, map: grain });
  // Unsurveyed ground: the computer's model, a dim blue-green relief with a 50 m grid and 10 m
  // contours, and a bright seam where the survey ends.
  groundMat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float survey;\nvarying float vSurvey;\nvarying vec3 vWp;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvSurvey = survey;\nvWp = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vSurvey;\nvarying vec3 vWp;')
      .replace('#include <tonemapping_fragment>', `
        float un = 1.0 - smoothstep(0.05, 0.95, vSurvey);
        if (un > 0.001) {
          float lum = dot(gl_FragColor.rgb, vec3(0.3, 0.55, 0.15));
          vec3 model = vec3(0.012, 0.03, 0.04) + lum * vec3(0.16, 0.3, 0.34);
          vec2 gq = vWp.xz / 50.0;
          vec2 gl = abs(fract(gq - 0.5) - 0.5) / max(fwidth(gq), vec2(1e-4));
          float grid = 1.0 - min(min(gl.x, gl.y), 1.0);
          float ch = vWp.y / 10.0;
          float cl = abs(fract(ch - 0.5) - 0.5) / max(fwidth(ch), 1e-4);
          float contour = 1.0 - min(cl, 1.0);
          model += vec3(0.05, 0.22, 0.28) * grid * 0.6 + vec3(0.1, 0.42, 0.48) * contour * 0.55;
          gl_FragColor.rgb = mix(gl_FragColor.rgb, model, un);
        }
        float seam = smoothstep(0.02, 0.4, vSurvey) * (1.0 - smoothstep(0.4, 0.85, vSurvey));
        gl_FragColor.rgb += vec3(0.25, 0.75, 0.9) * seam * 0.35;
        #include <tonemapping_fragment>`);
  };
  const ground = new THREE.Mesh(groundGeo, groundMat);
  scene.add(ground);

  /** The shown height of grid point k: the estimate, the real ground, or between, by its survey. */
  const shownAt = (k) => { const m = maskS[k]; return m >= 1 ? H[k] : est[k] + (H[k] - est[k]) * (m * m * (3 - 2 * m)); };
  /** Normals for grid points from the shown heights (up-facing, from the slope either side). */
  function normalsAt(list) {
    const nrm = groundGeo.attributes.normal.array, G = S.GRID, c2 = 2 * S.CELL;
    for (const k of list) {
      const i = k % G, j = (k - i) / G;
      const hl = Hd[j * G + Math.max(0, i - 1)], hr = Hd[j * G + Math.min(G - 1, i + 1)];
      const hu = Hd[Math.max(0, j - 1) * G + i], hd = Hd[Math.min(G - 1, j + 1) * G + i];
      const x = hl - hr, z = hu - hd, l = Math.hypot(x, c2, z);
      nrm[k * 3] = x / l; nrm[k * 3 + 1] = c2 / l; nrm[k * 3 + 2] = z / l;
    }
  }

  function paintGround() {
    const pos = groundGeo.attributes.position, col = groundGeo.attributes.color, sv = groundGeo.attributes.survey;
    for (let k = 0; k < H.length; k++) { Hd[k] = shownAt(k); pos.setY(k, Hd[k]); sv.setX(k, maskS[k]); }
    pos.needsUpdate = sv.needsUpdate = true;
    const all = new Uint32Array(H.length).map((_, k) => k);
    normalsAt(all);
    groundGeo.attributes.normal.needsUpdate = true;
    groundGeo.computeBoundingSphere();
    const P = PALETTES[game?.kind] ?? PALETTES.hills;
    const span = range[1] - range[0] || 1, G = S.GRID;
    for (let k = 0; k < H.length; k++) {
      const t = clamp((H[k] - range[0]) / span, 0, 1);
      // Colours go by the real ground's slope, whatever's shown, so they're right once surveyed.
      const i = k % G, j = (k - i) / G;
      const gx = H[j * G + Math.max(0, i - 1)] - H[j * G + Math.min(G - 1, i + 1)], gz = H[Math.max(0, j - 1) * G + i] - H[Math.min(G - 1, j + 1) * G + i];
      const ny = (2 * S.CELL) / Math.hypot(gx, 2 * S.CELL, gz);
      const slope = clamp((1 - ny) * 3.2, 0, 1);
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
    est = S.estimateGround(H);
    Hd = new Float32Array(H.length);
    maskT = new Float32Array(H.length);
    maskS = new Float32Array(H.length);
    dirtyFlag = new Uint8Array(H.length);
    dirtyList = [];
    scanDone = 0;
    fogOn = !!game.scan;
    if (!fogOn) { maskT.fill(1); maskS.fill(1); }
    for (const c of game.scan ?? []) scanCircle(c[0], c[1], c[2], true);
    scanDone = game.scan?.length ?? 0;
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
  let props = null, propSpots = [], propMats = [], propGone = [], propsShown = '';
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
    propMats = [];
    propGone = [];
    propsShown = '';
    let n = 0;
    for (let tries = 0; tries < N * 8 && n < N; tries++) {
      const w = woods[Math.floor(r() * woods.length)], a = r() * Math.PI * 2, d = Math.sqrt(r()) * w[2];
      const x = w[0] + Math.cos(a) * d, z = w[1] + Math.sin(a) * d;
      if (Math.abs(x) > S.FIELD / 2 - 20 || Math.abs(z) > S.FIELD / 2 - 20) continue;
      const y = S.heightAt(H, x, z);
      const slope = Math.abs(S.heightAt(H, x + 4, z) - y) + Math.abs(S.heightAt(H, x, z + 4) - y);
      if (slope > 3.2) continue;
      if (conifer && (y - range[0]) / ((range[1] - range[0]) || 1) > 0.78) continue; // the treeline
      if ((game.players ?? []).some((p) => Math.hypot(p.x - x, p.z - z) < 16 || Math.hypot(p.x + LAB_AT.x - x, p.z + LAB_AT.z - z) < 17)) continue;
      if (game.craters.some((c) => Math.hypot(c[0] - x, c[1] - z) < c[2] * 1.1)) continue;
      const s = conifer ? 5 + r() * 8 : 0.8 + r() * 2.4;
      if (conifer) sc.set(s * 0.3, s, s * 0.3); else sc.set(s, s * 0.7, s * 1.2);
      q.setFromAxisAngle(up, r() * Math.PI * 2);
      ps.set(x, y - (conifer ? 0.4 : s * 0.3), z);
      m.compose(ps, q, sc);
      mesh.setMatrixAt(n, m);
      propMats.push(m.clone());
      propGone.push(false);
      propSpots.push([x, z]);
      n++;
    }
    mesh.count = n;
    mesh.instanceMatrix.needsUpdate = true;
    props = mesh;
    scene.add(mesh);
    showProps();
  }
  /** Trees stand only where the ground's been surveyed (the model doesn't know them). */
  function showProps() {
    if (!props) return;
    let key = '';
    for (let i = 0; i < propSpots.length; i++) key += !propGone[i] && surveyedAt(propSpots[i][0], propSpots[i][1]) > 0.7 ? '1' : '0';
    if (key === propsShown) return;
    propsShown = key;
    for (let i = 0; i < propSpots.length; i++) props.setMatrixAt(i, key[i] === '1' ? propMats[i] : zero);
    props.instanceMatrix.needsUpdate = true;
  }

  function addCrater(c, repaint = true) {
    // Trees in the blast go.
    if (props) {
      let hit = false;
      propSpots.forEach(([x, z], i) => { if (Math.hypot(x - c[0], z - c[1]) < c[2] * 1.15) { propGone[i] = true; props.setMatrixAt(i, zero); hit = true; } });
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

  // ---------- the survey ----------
  /** Survey a circle: grid points inside it (soft at the edge) become the real ground. now: at once, without easing. */
  function scanCircle(x, z, r, now = false) {
    if (!maskT) return;
    const G = S.GRID, ci = (x + S.FIELD / 2) / S.CELL, cj = (z + S.FIELD / 2) / S.CELL, rc = r / S.CELL + 1;
    for (let j = Math.max(0, Math.floor(cj - rc)); j <= Math.min(G - 1, Math.ceil(cj + rc)); j++) {
      for (let i = Math.max(0, Math.floor(ci - rc)); i <= Math.min(G - 1, Math.ceil(ci + rc)); i++) {
        const v = clamp((r - Math.hypot((i - ci) * S.CELL, (j - cj) * S.CELL)) / 18, 0, 1);
        const k = j * G + i;
        if (v <= maskT[k]) continue;
        maskT[k] = v;
        if (now) maskS[k] = v;
        else if (!dirtyFlag[k]) { dirtyFlag[k] = 1; dirtyList.push(k); }
      }
    }
  }
  /** Everything surveyed: the end of a game, or no fog. */
  function scanAll(now = false) {
    if (!maskT) return;
    for (let k = 0; k < maskT.length; k++) {
      if (maskT[k] >= 1) continue;
      maskT[k] = 1;
      if (now) maskS[k] = 1; else if (!dirtyFlag[k]) { dirtyFlag[k] = 1; dirtyList.push(k); }
    }
  }
  /** Ease the shown survey towards what's known, a little each frame, and redraw what moved. */
  const stamp = { n: 0, of: null };
  function stepSurvey(dt) {
    if (!dirtyList.length || !H) return;
    const pos = groundGeo.attributes.position, sv = groundGeo.attributes.survey, G = S.GRID;
    const rate = dt * 1.6, keep = [], touched = [];
    if (!stamp.of || stamp.of.length !== H.length) stamp.of = new Uint32Array(H.length);
    stamp.n += 1;
    const touch = (k) => { if (stamp.of[k] !== stamp.n) { stamp.of[k] = stamp.n; touched.push(k); } };
    for (const k of dirtyList) {
      const d = maskT[k] - maskS[k];
      maskS[k] = Math.abs(d) <= rate ? maskT[k] : maskS[k] + Math.sign(d) * rate;
      if (maskS[k] !== maskT[k]) keep.push(k); else dirtyFlag[k] = 0;
      Hd[k] = shownAt(k);
      pos.setY(k, Hd[k]);
      sv.setX(k, maskS[k]);
      const i = k % G;
      touch(k);
      if (i > 0) touch(k - 1);
      if (i < G - 1) touch(k + 1);
      if (k >= G) touch(k - G);
      if (k + G < H.length) touch(k + G);
    }
    dirtyList = keep;
    normalsAt(touched);
    pos.needsUpdate = sv.needsUpdate = groundGeo.attributes.normal.needsUpdate = true;
    surveyChanged = performance.now();
  }
  /** Survey at grid point nearest x, z (0..1). */
  const surveyedAt = (x, z) => {
    if (!maskS) return 1;
    const i = clamp(Math.round((x + S.FIELD / 2) / S.CELL), 0, S.GRID - 1), j = clamp(Math.round((z + S.FIELD / 2) / S.CELL), 0, S.GRID - 1);
    return maskS[j * S.GRID + i];
  };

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
    // A gun last seen somewhere it may have left: a ghost of it.
    const ghost = !!t.ghost;
    t.beam.material.opacity = ghost ? 0.08 : 0.22;
    for (const m of [t.simpleBarrel.material, ...(t.models?.mats ?? [])]) { m.transparent = ghost; m.opacity = ghost ? 0.35 : 1; m.depthWrite = !ghost; }
    if (!t.models) return;
    for (const m of t.models.mats) m.color.set(t.alive === false ? 0x3a3631 : 0xffffff);
  }

  function drawLabel(t, name, hp, color, alive, note = '') {
    const key = `${name}|${hp}|${alive}|${note}`;
    if (t.drawn === key) return;
    t.drawn = key;
    const c = t.canvas.getContext('2d');
    c.clearRect(0, 0, 256, 64);
    c.fillStyle = 'rgba(8,10,14,0.72)';
    c.beginPath(); c.roundRect(4, 4, 248, 56, 10); c.fill();
    c.fillStyle = alive ? '#f4efe0' : '#8a8577';
    c.font = '600 22px system-ui, sans-serif';
    c.textAlign = 'center';
    c.fillText(name.length > 18 ? `${name.slice(0, 17)}…` : name, 128, note ? 24 : 28);
    if (note) {
      c.font = '500 14px system-ui, sans-serif';
      c.fillStyle = '#9fd8ff';
      c.fillText(note, 128, 50);
      c.strokeStyle = color; c.lineWidth = 3;
      c.beginPath(); c.roundRect(4, 4, 248, 56, 10); c.stroke();
      t.tex.needsUpdate = true;
      return;
    }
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
      // Fog: a gun not found isn't drawn; one seen before it moved is a ghost where it was.
      t.group.visible = !p.hidden;
      if (p.hidden) { syncFlash(p, i); return; }
      t.group.position.set(p.x, p.y, p.z);
      syncLab(t, p, i);
      if (fromState && p.aim && !(i === mine() && aiming)) t.want = { bearing: p.aim.bearing, elevation: p.aim.elevation };
      const ghost = !!p.stale;
      if (t.alive !== p.alive || t.ghost !== ghost) { t.alive = p.alive; t.ghost = ghost; tintGun(t); t.simpleBarrel.material.color.set(p.alive ? 0x5b5a36 : 0x2b2724); }
      t.flag.visible = p.alive;
      t.ring.visible = p.alive && !ghost && game.phase === 'play' && game.turn === i;
      const note = p.stale ? `last seen round ${p.seen} · moved since` : p.seen != null && p.seen < game.round ? `seen round ${p.seen}` : '';
      drawLabel(t, nameOf(p.uid), p.hp, colorOf(p, i), p.alive, note);
      syncFlash(p, i);
    });
    for (const [i, f] of flashMarks) if (!ps[i]?.flash) { scene.remove(f.group); flashMarks.delete(i); }
  }
  /** Where a gun was can be told roughly from its muzzle flash: a ring round the fix. */
  const flashMarks = new Map();   // player index -> { group, key }
  function syncFlash(p, i) {
    const f = p.flash;
    if (!f || !Hd) { const m = flashMarks.get(i); if (m) { scene.remove(m.group); flashMarks.delete(i); } return; }
    const key = `${f.x}|${f.z}|${f.r}|${f.stale}|${f.round}`;
    if (flashMarks.get(i)?.key === key) return;
    if (flashMarks.has(i)) scene.remove(flashMarks.get(i).group);
    const color = new THREE.Color(colorOf(p, i)), g = new THREE.Group(), pts = [];
    for (let q = 0; q <= 96; q++) {
      const a = (q / 96) * Math.PI * 2, x = f.x + Math.cos(a) * f.r, z = f.z + Math.sin(a) * f.r;
      pts.push(new THREE.Vector3(x, S.heightAt(Hd, x, z) + 2, z));
    }
    const ring = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineDashedMaterial({ color, dashSize: 6, gapSize: 4, transparent: true, opacity: f.stale ? 0.35 : 0.85, depthWrite: false }));
    ring.computeLineDistances();
    const y = S.heightAt(Hd, f.x, f.z);
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(f.r * 0.08, f.r * 0.08, 90, 10, 1, true).translate(0, 45, 0),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: f.stale ? 0.05 : 0.12, depthWrite: false, fog: false, side: THREE.DoubleSide }));
    beam.position.set(f.x, y, f.z);
    const canvas = document.createElement('canvas');
    canvas.width = 256; canvas.height = 64;
    const c = canvas.getContext('2d');
    c.fillStyle = 'rgba(8,10,14,0.72)'; c.beginPath(); c.roundRect(4, 8, 248, 48, 10); c.fill();
    c.strokeStyle = `#${color.getHexString()}`; c.lineWidth = 3; c.setLineDash([8, 5]); c.stroke();
    c.fillStyle = '#ffd9c0'; c.font = '600 19px system-ui, sans-serif'; c.textAlign = 'center';
    c.fillText(`${nameOf(p.uid)}? ±${f.r} m${f.stale ? ' (moved)' : ''}`, 128, 39);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    const label = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, sizeAttenuation: false, transparent: true }));
    label.scale.set(0.16, 0.04, 1);
    label.position.set(f.x, y + 30, f.z);
    label.renderOrder = 10;
    g.add(ring, beam, label);
    scene.add(g);
    flashMarks.set(i, { group: g, key });
  }

  function poseTank(t, dt) {
    // Turn smoothly towards what's wanted (the shortest way round).
    let db = ((t.want.bearing - t.aim.bearing + 540) % 360) - 180;
    const k = Math.min(1, dt * 8);
    t.aim.bearing = (t.aim.bearing + db * k + 360) % 360;
    t.aim.elevation += (t.want.elevation - t.aim.elevation) * k;
    t.yaw.rotation.y = -rad(t.aim.bearing);
    // Arriving after a relocation: the gun draws itself up out of the ground.
    if (t.appear != null && t.appear < 1) {
      t.appear = Math.min(1, t.appear + dt * 1.8);
      const e = t.appear <= 0 ? 0.01 : 1 - (1 - t.appear) ** 3;
      t.yaw.scale.set(1, Math.max(0.01, e), 1);
    }
    t.pitch.rotation.x = rad(t.aim.elevation);
    // Recoil: the barrel slams back when it fires and runs out again.
    if (t.kick > 0) {
      t.kick = Math.max(0, t.kick - dt);
      const f = t.kick / 0.9;
      t.recoil.position.z = 1.1 * (f > 0.9 ? (1 - f) / 0.1 : (f / 0.9) ** 2);
    }
  }


  // ---------- the lab: a tent that grows into a works with every weapon found ----------
  const LAB_NAMES = ['tent', 'field tent', 'workshop', 'brick works', 'factory', 'arms plant'];
  const LAB_AT = { x: 15, z: 13 };     // from the gun
  const labMats = {
    canvas: new THREE.MeshLambertMaterial({ color: 0xc2b28a }), canvasDark: new THREE.MeshLambertMaterial({ color: 0x8f8160 }),
    wood: new THREE.MeshLambertMaterial({ color: 0x7a5636 }), plank: new THREE.MeshLambertMaterial({ color: 0x5c3f26 }),
    brick: new THREE.MeshLambertMaterial({ color: 0x8a4a36 }), concrete: new THREE.MeshLambertMaterial({ color: 0xb8b2a4 }),
    steel: new THREE.MeshLambertMaterial({ color: 0x5d6168 }), roof: new THREE.MeshLambertMaterial({ color: 0x3e4247 }),
    crate: new THREE.MeshLambertMaterial({ color: 0x9a7a44 }), red: new THREE.MeshLambertMaterial({ color: 0xa8382c }),
    glow: new THREE.MeshBasicMaterial({ color: 0xffd98a }), white: new THREE.MeshLambertMaterial({ color: 0xd8d6cf }),
  };
  /** A triangular prism (a tent, a gable roof): w across, h high, l long, its base on y = 0. */
  function prism(w, hh, l, mat) {
    const sh = new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(0, hh)]);
    const g = new THREE.ExtrudeGeometry(sh, { depth: l, bevelEnabled: false }).translate(0, 0, -l / 2);
    return new THREE.Mesh(g, mat);
  }
  const box = (w, hh, l, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, hh, l).translate(0, hh / 2, 0), mat); m.position.set(x, y, z); return m; };
  const cyl = (r, hh, mat, x = 0, y = 0, z = 0, seg = 12) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.08, hh, seg).translate(0, hh / 2, 0), mat); m.position.set(x, y, z); return m; };
  /** The lab at a stage (0: tent ... 5+: arms plant). Returns { group, stacks: [Vector3 tops, local], dish }. */
  function labModel(stage, color) {
    const g = new THREE.Group(), stacks = [];
    let dish = null;
    const M = labMats;
    const flag = (x, y, z) => {
      g.add(cyl(0.05, 4, M.plank, x, y, z, 5));
      const f = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.7), new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }));
      f.position.set(x + 0.6, y + 3.6, z);
      g.add(f);
    };
    const crates = (n, x, z) => { for (let i = 0; i < n; i++) { const c = box(0.9, 0.9, 0.9, M.crate, x + (i % 3) * 1.05, Math.floor(i / 3) * 0.9, z + (i % 2) * 0.3); c.rotation.y = i * 0.4; g.add(c); } };
    if (stage <= 1) {
      // A ridge tent, guy ropes and a pole, then (1) a workbench and crates.
      g.add(prism(4.2, 2.8, 5.5, M.canvas));
      const door = prism(1.4, 1.6, 0.05, M.canvasDark);
      door.position.z = 2.76;
      g.add(door);
      flag(0, 2.8, -2.6);
      if (stage === 1) {
        g.add(box(2.4, 0.9, 1, M.wood, 3.6, 0, 2.5));
        crates(4, -4.2, 1.5);
        g.add(prism(3, 2.2, 3.6, M.canvasDark).translateX(-4.5).translateZ(-2));
      }
    } else if (stage === 2) {
      // A plank shed under a gable roof, a radio mast, crates.
      g.add(box(6, 3, 5, M.wood));
      const roof = prism(7, 1.8, 5.6, M.roof);
      roof.position.y = 3;
      roof.rotation.y = Math.PI / 2;
      g.add(roof);
      g.add(box(1.3, 2.1, 0.1, M.plank, 0, 0, 2.52));
      g.add(box(1.1, 0.7, 0.08, M.glow, 2, 1.3, 2.52));
      g.add(cyl(0.08, 9, M.steel, -2.6, 3, -2, 5));
      crates(5, 3.6, 2);
      flag(-3.4, 0, 2.6);
    } else if (stage === 3) {
      // Brick works: a long brick building, a chimney, a tent annex, a yard of crates.
      g.add(box(9, 4, 6, M.brick));
      g.add(box(9.4, 0.4, 6.4, M.concrete, 0, 4, 0));
      for (let i = -3; i <= 3; i += 2) g.add(box(1.2, 1.1, 0.08, M.glow, i, 1.8, 3.02));
      g.add(box(2, 2.8, 0.1, M.steel, 3.2, 0, 3.02));
      g.add(cyl(0.6, 8, M.brick, -3.2, 4, -1.8));
      stacks.push(new THREE.Vector3(-3.2, 12, -1.8));
      g.add(prism(3.4, 2.5, 4, M.canvas).translateX(-6.6).translateZ(1));
      crates(6, 5.4, 3.2);
      flag(4.6, 4.4, -2.8);
    } else {
      // A factory hall with a sawtooth roof and smokestacks, a water tower; (5+) a radar dish and a second hall.
      g.add(box(14, 6, 9, M.concrete));
      for (let i = 0; i < 4; i++) {
        const t = prism(3.5, 2.2, 9, M.roof);
        t.position.set(-5.25 + i * 3.5, 6, 0);
        g.add(t);
        g.add(box(3.2, 1.6, 0.1, M.glow, -5.25 + i * 3.5, 6.1, 4.0).rotateX(-0.3));
      }
      for (let i = -5; i <= 5; i += 2.5) g.add(box(1.6, 1.2, 0.08, M.glow, i, 2.4, 4.52));
      g.add(box(4, 4.2, 0.12, M.steel, 0, 0, 4.53));
      for (const [x, z] of [[-5, -3], [-2.4, -3.2]]) {
        g.add(cyl(0.9, 14, M.brick, x, 0, z));
        g.add(cyl(0.95, 0.8, M.red, x, 11.5, z));
        stacks.push(new THREE.Vector3(x, 14.2, z));
      }
      // The water tower.
      for (const [x, z] of [[8.5, -3.5], [10.5, -3.5], [8.5, -1.5], [10.5, -1.5]]) g.add(cyl(0.12, 6, M.steel, x, 0, z, 5));
      g.add(cyl(1.6, 2.4, M.steel, 9.5, 6, -2.5));
      crates(6, 8, 3);
      flag(6.6, 6, 4);
      if (stage >= 5) {
        g.add(box(8, 4.5, 6, M.concrete, -2, 0, -9.5));
        g.add(box(8.2, 0.4, 6.2, M.roof, -2, 4.5, -9.5));
        g.add(cyl(0.9, 16, M.brick, 1.2, 0, -10.6));
        g.add(cyl(0.95, 0.8, M.red, 1.2, 13.5, -10.6));
        stacks.push(new THREE.Vector3(1.2, 16.2, -10.6));
        g.add(cyl(0.25, 5, M.steel, -4.5, 4.5, -9.5, 6));
        dish = new THREE.Group();
        const bowl = new THREE.Mesh(new THREE.SphereGeometry(2, 16, 8, 0, Math.PI * 2, 0, 0.9), new THREE.MeshLambertMaterial({ color: 0xd8d6cf, side: THREE.DoubleSide }));
        bowl.rotation.x = -Math.PI / 2 - 0.5;
        dish.add(bowl);
        dish.position.set(-4.5, 10, -9.5);
        g.add(dish);
      }
    }
    return { group: g, stacks, dish };
  }
  // The Meshy models of the stages (public/models/artillery/lab0-5.glb), loaded as they're
  // needed; the shapes above stand in until one's in (and for good if it can't load). Each is
  // scaled to a footprint, stood on the ground, and its tallest points found for the smoke.
  const LAB_SIZE = [7, 12, 11, 15, 19, 25];
  const labFiles = [];
  function loadLab(stage) {
    labFiles[stage] ??= new GLTFLoader().loadAsync(`/models/artillery/lab${stage}.glb`)
      .then((g) => fitLab(g.scene, stage))
      .catch((e) => { console.warn('artillery: no lab model', stage, e); return null; });
    return labFiles[stage];
  }
  function fitLab(obj, stage) {
    const bb = new THREE.Box3().setFromObject(obj), size = bb.getSize(V());
    const k = LAB_SIZE[stage] / Math.max(size.x, size.z, 1e-3);
    obj.scale.setScalar(k);
    obj.position.set(-((bb.min.x + bb.max.x) / 2) * k, -bb.min.y * k, -((bb.min.z + bb.max.z) / 2) * k);
    const holder = new THREE.Group();
    holder.add(obj);
    holder.updateMatrixWorld(true);
    // Chimneys: clusters of the highest points (the factory and the plant, whose stacks stand tallest).
    const stacks = [];
    if (stage >= 4) {
      const top = size.y * k, cells = new Map(), v = V();
      obj.traverse((o) => {
        if (!o.isMesh) return;
        const pos = o.geometry.attributes.position;
        for (let n = 0; n < pos.count; n += 3) {
          v.fromBufferAttribute(pos, n).applyMatrix4(o.matrixWorld);
          if (v.y < top * 0.78) continue;
          const key = `${Math.round(v.x / 2.5)},${Math.round(v.z / 2.5)}`;
          const c = cells.get(key);
          if (!c || v.y > c.y) cells.set(key, v.clone());
        }
      });
      const all = [...cells.values()].sort((a, b) => b.y - a.y);
      for (const c of all) if (stacks.length < 3 && stacks.every((q) => Math.hypot(q.x - c.x, q.z - c.z) > 3)) stacks.push(c.clone().add(V().set(0, 0.5, 0)));
    }
    return { holder, stacks };
  }
  /** Keep a gun's lab at its stage, on the ground beside it. */
  function syncLab(t, p, i) {
    const stage = p.uid === 0 ? -1 : Math.min(5, p.lab ?? 0);
    if (t.labStage !== stage) {
      if (t.lab) { t.group.remove(t.lab.group); if (!t.lab.model) t.lab.group.traverse((o) => o.geometry?.dispose?.()); }
      t.lab = stage >= 0 ? labModel(stage, colorOf(p, i)) : null;
      t.labStage = stage;
      if (t.lab) { t.lab.group.position.set(LAB_AT.x, 0, LAB_AT.z); t.lab.group.rotation.y = 0.5; t.group.add(t.lab.group); }
      if (stage >= 0) {
        loadLab(stage).then((m) => {
          if (!m || t.labStage !== stage || !t.lab || t.lab.model) return;
          const g = t.lab.group;
          g.traverse((o) => o.geometry?.dispose?.());
          g.clear();
          g.add(m.holder.clone());
          // My colours on a pole at its corner.
          const r = LAB_SIZE[stage] * 0.42;
          g.add(cyl(0.06, 5, labMats.plank, r, 0, r, 5));
          const f = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.8), new THREE.MeshBasicMaterial({ color: colorOf(p, i), side: THREE.DoubleSide }));
          f.position.set(r + 0.7, 4.5, r);
          g.add(f);
          t.lab.stacks = m.stacks.map((q) => q.clone());
          t.lab.dish = null;
          t.lab.model = true;
        });
      }
    }
    if (t.lab && H) t.lab.group.position.y = S.heightAt(H, p.x + LAB_AT.x, p.z + LAB_AT.z) - p.y - 0.3;
    if (t.lab) t.lab.group.visible = !p.stale;
  }
  /** The lab coming up a stage: it shoots up out of the ground in a shower of sparks. */
  function labBurst(t) {
    if (!t.lab) return;
    const L = t.lab.group, at = V();
    L.getWorldPosition(at);
    let age = 0;
    effects.push((dt) => {
      age += dt;
      const f = Math.min(1, age / 0.7);
      L.scale.set(1, Math.max(0.02, 1 - (1 - f) ** 3 + Math.sin(f * Math.PI) * 0.12), 1);
      if (age < 0.9) return true;
      L.scale.set(1, 1, 1);
      return false;
    });
    for (let i = 0; i < 40; i++) emit({ p: at.clone().add(V().set(rnd(-6, 6), rnd(0, 6), rnd(-5, 5))), v: randDir(1.2).multiplyScalar(rnd(4, 14)), grav: 9, s0: 0.5, s1: 0.15, life: rnd(0.6, 1.3), c0: 0xfff2b0, c1: 0xff8a20, add: true, fadeIn: 0 });
    emit({ p: at.clone().add(V().set(0, 4, 0)), s0: 6, s1: 22, life: 0.5, c0: 0xfff6d8, c1: 0x7ee08a, add: true, fadeIn: 0 });
  }
  /** Smoke from the labs' stacks, and the dish turning. */
  function stepLabs(dt, now) {
    for (const t of tanks) {
      if (!t.lab || !t.group.visible || !t.alive) continue;
      if (t.lab.dish) t.lab.dish.rotation.y += dt * 0.8;
      if (!t.lab.stacks.length || camera.position.distanceTo(t.group.position) > 1100) continue;
      t.smokeAt = (t.smokeAt ?? 0) - dt;
      if (t.smokeAt > 0) continue;
      t.smokeAt = 0.35;
      for (const s0 of t.lab.stacks) {
        const p = t.lab.group.localToWorld(s0.clone());
        emit({ p, v: V().set(rnd(-0.3, 0.3), rnd(2, 3.5), rnd(-0.3, 0.3)), drag: 0.3, rise: 0.6, wind: 3, s0: 1.4, s1: rnd(5, 8), life: rnd(4, 6), c0: 0x55524c, c1: 0x9c968c, op: 0.45, tex: smokeTex });
      }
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
    const b0 = rad(f.bearing);
    if (dir.lengthSq() < 1e-6) dir.set(Math.sin(b0), 0, -Math.cos(b0));
    dir.normalize();
    // Across the line of fire, flat: from where it was fired to where it comes down.
    const along = tmpB.set(f.end3.x - f.start3.x, 0, f.end3.z - f.start3.z);
    if (along.lengthSq() < 1) along.set(Math.sin(b0), 0, -Math.cos(b0));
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
    // A big blast: stand well back, and look up into it.
    const big = landed ? f.blastR ?? 0 : 0;
    if (big > 25 && mode !== 'gun') {
      pos.copy(p).addScaledVector(along, -Math.max(55, big * 3.2)).addScaledVector(across, big * 0.5).add(V().set(0, Math.max(22, big * 0.9), 0));
      look.copy(p).add(V().set(0, big * 0.75, 0));
    }
    // Never underground.
    if (H) pos.y = Math.max(pos.y, S.heightAt(Hd, pos.x, pos.z) + 2.5);
    return { pos, look, snap: mode === 'nose' && !big };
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
    } else if (camMode === 'drone' && drone) {
      camWant.target.copy(drone.pos);
      camWant.yaw = rad(drone.heading);
      camWant.pitch = 0.6;
      camWant.dist = 150;
    } else if (camMode === 'tank' && t && tanks[game.turn] && !t.hidden) {
      const p = tanks[game.turn].group.position;
      camWant.target.set(p.x, p.y + 4, p.z);
      camWant.yaw = rad(tanks[game.turn].aim.bearing);
      camWant.pitch = 0.3;
      camWant.dist = 40;
    } else if (camMode === 'pick' && tanks[i]) {
      const p = tanks[i].group.position;
      camWant.target.set(p.x, p.y, p.z);
      camWant.pitch = 1.08;
      camWant.dist = 470;
    } else if (camMode === 'overview') {
      camWant.target.set(0, 30, 0);
      camWant.pitch = 1.0;
      camWant.dist = 1250;
    } else if (camMode === 'shot' && shotFocus) {
      camWant.target.copy(shotFocus);
      camWant.dist = 70;
      camWant.pitch = 0.32;
    }
    const k = camMode === 'free' ? 1 : Math.min(1, dt * (camMode === 'shot' ? 5 : camMode === 'drone' ? 6 : 3));
    if (camMode !== 'free') {
      cam.target.lerp(camWant.target, k);
      let dy = camWant.yaw - cam.yaw;
      dy = Math.atan2(Math.sin(dy), Math.cos(dy));
      if (camMode !== 'shot' && camMode !== 'overview' && camMode !== 'pick') cam.yaw += dy * k;
      cam.pitch += (camWant.pitch - cam.pitch) * k;
      cam.dist += (camWant.dist - cam.dist) * k;
    }
    const cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
    camera.position.set(cam.target.x - Math.sin(cam.yaw) * cp * cam.dist, cam.target.y + sp * cam.dist, cam.target.z + Math.cos(cam.yaw) * cp * cam.dist);
    const floor = (H ? S.heightAt(Hd, camera.position.x, camera.position.z) : 0) + 3;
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
    if (myTurn()) camMode = drone && !drone.ended ? 'drone' : 'aim';
    else if (game?.phase === 'play') camMode = game.players[game.turn]?.hidden || game.players[game.turn]?.stale ? (mine() >= 0 && game.players[mine()]?.alive ? 'aim' : 'overview') : 'tank';
    else camMode = 'overview';
  }

  // Mouse: drag to look round, right-drag or Shift-drag to move, wheel to zoom.
  let drag = null;
  const onDown = (e) => {
    root.focus();
    drag = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, pan: e.button === 2 || e.shiftKey };
    renderer.domElement.setPointerCapture?.(e.pointerId);
  };
  const onMove = (e) => {
    if (picking) hoverPick(e);
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    drag.x = e.clientX; drag.y = e.clientY;
    if (camMode !== 'free' && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) >= 6) { camMode = 'free'; }
    if (camMode !== 'free') return;
    if (drag.pan) {
      const s = cam.dist / 600;
      cam.target.x += (-Math.cos(cam.yaw) * dx - Math.sin(cam.yaw) * dy) * s;
      cam.target.z += (-Math.sin(cam.yaw) * dx + Math.cos(cam.yaw) * dy) * s;
      cam.target.x = clamp(cam.target.x, -1200, 1200);
      cam.target.z = clamp(cam.target.z, -1200, 1200);
      if (H) cam.target.y = S.heightAt(Hd, cam.target.x, cam.target.z) + 4;
    } else {
      cam.yaw += dx * 0.006;
      cam.pitch = clamp(cam.pitch + dy * 0.005, 0.05, 1.45);
    }
  };
  const onUp = (e) => {
    // In pick mode a click (not a drag) chooses where the gun goes.
    if (picking && drag && e.button === 0 && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 6) placePick(e);
    // Flying a drone, a click sends it there.
    else if (drone && !drone.ended && drag && e.button === 0 && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 6) {
      const p = groundHit(e);
      if (p) { drone.wp = p; if (camMode === 'free') camMode = 'drone'; }
    }
    drag = null;
  };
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
  const heard = (p) => clamp(1 - camera.position.distanceTo(p) / 1600, 0.08, 1);
  let verb = null, noiseBuf = null, windGain = null;
  function audio() {
    if (!actx) {
      try {
        actx = new AudioContext();
        out = actx.createGain();
        out.gain.value = mixGain;
        out.connect(actx.destination);
        // The room: a made-up impulse, two and a half seconds of thinning noise, so booms roll
        // away over the hills instead of stopping dead.
        const len = Math.floor(actx.sampleRate * 2.5), ir = actx.createBuffer(2, len, actx.sampleRate);
        for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3.5; }
        verb = actx.createConvolver();
        verb.buffer = ir;
        const wet = actx.createGain();
        wet.gain.value = 0.4;
        verb.connect(wet).connect(out);
        noiseBuf = actx.createBuffer(1, actx.sampleRate * 2, actx.sampleRate);
        const d = noiseBuf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        startWind();
      } catch { actx = null; return null; }
    }
    if (actx.state === 'suspended') actx.resume().catch(() => {});
    return actx;
  }
  const send2 = (a, g, room) => { g.connect(out); if (room) { const r = a.createGain(); r.gain.value = room; g.connect(r).connect(verb); } };
  /** Filtered noise: `dur` seconds from `at`, swept from freq to freqEnd, fading by `decay` e-folds. */
  function noise({ at = 0, dur, vol, type = 'lowpass', freq, freqEnd, q = 0.7, attack = 0.002, decay = 4, room = 0.25 }) {
    const a = audio();
    if (!a || vol < 0.003) return;
    const t0 = a.currentTime + at;
    const src = a.createBufferSource();
    src.buffer = noiseBuf;
    src.loop = true;
    const f = a.createBiquadFilter();
    f.type = type;
    f.Q.value = q;
    f.frequency.setValueAtTime(freq, t0);
    if (freqEnd) f.frequency.exponentialRampToValueAtTime(freqEnd, t0 + dur);
    const g = a.createGain();
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + attack);
    g.gain.setTargetAtTime(0, t0 + attack, dur / decay);
    src.connect(f).connect(g);
    send2(a, g, room);
    src.start(t0, Math.random() * 1.5);
    src.stop(t0 + dur + 0.2);
    peak = Math.max(peak, Math.min(1, vol));
  }
  /** A pitched blip or sweep. */
  function tone({ at = 0, dur, vol, freq, freqEnd, type = 'sine', attack = 0.003, room = 0.15 }) {
    const a = audio();
    if (!a || vol < 0.003) return;
    const t0 = a.currentTime + at;
    const o = a.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(freq, t0);
    if (freqEnd) o.frequency.exponentialRampToValueAtTime(freqEnd, t0 + dur);
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g);
    send2(a, g, room);
    o.start(t0);
    o.stop(t0 + dur + 0.05);
    peak = Math.max(peak, Math.min(1, vol));
  }
  const dist = (p) => camera.position.distanceTo(p);
  // Sound takes its time over a field: a far boom comes late, and dull.
  const late = (p) => Math.min(1.2, dist(p) / 343);
  const dull = (p) => clamp(1 - dist(p) / 1500, 0.12, 1);
  const rr = (lo, hi) => lo + Math.random() * (hi - lo);
  const sfx = {
    fire(p) {
      const v = heard(p), at = late(p), m = dull(p);
      noise({ at, dur: 0.12, vol: 0.55 * v * m, type: 'highpass', freq: 1400, room: 0.3 });
      noise({ at, dur: 0.9, vol: 0.85 * v, freq: 2200 * m, freqEnd: 180, room: 0.45 });
      tone({ at, dur: 0.5, vol: 0.9 * v, freq: 120, freqEnd: 36, room: 0.3 });
      noise({ at: at + 0.02, dur: 2, vol: 0.4 * v, freq: 190, attack: 0.04, decay: 3, room: 0.7 });
    },
    blast(p, R) {
      const v = heard(p), at = late(p), m = dull(p), big = R / 15;
      noise({ at, dur: 0.07, vol: 0.5 * v * m, type: 'bandpass', freq: 2600, q: 0.6, room: 0.2 });
      tone({ at, dur: 0.6 + big * 0.25, vol: Math.min(1, 0.85 * v * (0.7 + big * 0.3)), freq: 85, freqEnd: 26, room: 0.4 });
      noise({ at, dur: 1.1 + big * 0.4, vol: 0.9 * v, freq: (700 + R * 25) * m, freqEnd: 110, room: 0.55 });
      noise({ at: at + 0.05, dur: 2.6 + big * 0.6, vol: 0.45 * v, freq: 120, attack: 0.08, decay: 3, room: 0.8 });
      // Then stones and clods coming down.
      const n = Math.round(8 + R * 0.6);
      for (let i = 0; i < n; i++) noise({ at: at + rr(0.45, 2.1), dur: 0.025, vol: rr(0.03, 0.09) * v * m, type: 'bandpass', freq: rr(1800, 4800), q: 2, room: 0.1 });
    },
    /** The nuke: on top of the blast, a crack, a roar and a rumble that goes on and on. */
    nuke(p) {
      const v = Math.max(0.5, heard(p)), at = late(p);
      noise({ at, dur: 0.25, vol: 0.8 * v, type: 'highpass', freq: 900, room: 0.6 });
      tone({ at, dur: 5, vol: 1, freq: 55, freqEnd: 18, room: 0.6 });
      tone({ at: at + 0.1, dur: 6, vol: 0.7, freq: 38, freqEnd: 14, room: 0.8 });
      noise({ at, dur: 7, vol: 0.95 * v, freq: 900, freqEnd: 70, room: 0.9, decay: 5 });
      noise({ at: at + 0.6, dur: 9, vol: 0.6, freq: 140, attack: 1.2, decay: 6, room: 0.9 });
    },
    /** A shell coming down near you: a falling whistle, `dur` seconds to the bang. */
    whistle(p, dur) {
      const v = clamp(1 - dist(p) / 650, 0, 1) * 0.16;
      const a = v >= 0.01 && audio();
      if (!a) return;
      const t0 = a.currentTime;
      for (const [f0, f1, k] of [[1500, 520, 1], [1510, 530, 0.6]]) {
        const o = a.createOscillator();
        o.frequency.setValueAtTime(f0, t0);
        o.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
        const g = a.createGain();
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(v * k, t0 + dur * 0.85);
        g.gain.linearRampToValueAtTime(0, t0 + dur);
        o.connect(g);
        send2(a, g, 0.2);
        o.start(t0);
        o.stop(t0 + dur + 0.05);
      }
      noise({ dur, vol: v * 0.5, type: 'bandpass', freq: 2400, freqEnd: 900, q: 3, attack: dur * 0.8, decay: 1, room: 0.1 });
    },
    /** A detent on one of the aiming wheels: each wheel its own pitch, every tenth heavier. */
    tick(key, major) {
      const f = { bearing: 3000, elevation: 3600, power: 4300 }[key] ?? 3500;
      noise({ dur: 0.02, vol: 0.2, type: 'bandpass', freq: f * rr(0.95, 1.05), q: 4, room: 0.04 });
      tone({ dur: 0.03, vol: 0.05, freq: f * 0.55, type: 'triangle', room: 0.02 });
      if (major) { tone({ dur: 0.07, vol: 0.13, freq: 480, freqEnd: 300, room: 0.05 }); noise({ dur: 0.045, vol: 0.16, freq: 900, room: 0.05 }); }
    },
    /** A wheel hitting the end of its travel. */
    stop() { noise({ dur: 0.09, vol: 0.3, freq: 520, room: 0.05 }); tone({ dur: 0.12, vol: 0.22, freq: 150, freqEnd: 85, room: 0.05 }); },
    latch() { noise({ dur: 0.03, vol: 0.25, type: 'bandpass', freq: 2100, q: 2 }); noise({ at: 0.04, dur: 0.04, vol: 0.22, type: 'bandpass', freq: 1300, q: 2 }); tone({ at: 0.04, dur: 0.06, vol: 0.08, freq: 330 }); },
    chime() { tone({ dur: 0.7, vol: 0.12, freq: 880, room: 0.5 }); tone({ at: 0.13, dur: 0.9, vol: 0.1, freq: 1320, room: 0.5 }); },
    warpOut(p) { const v = heard(p); tone({ dur: 0.5, vol: 0.14 * v, freq: 260, freqEnd: 1900, room: 0.4 }); noise({ dur: 0.5, vol: 0.18 * v, type: 'bandpass', freq: 700, freqEnd: 6500, q: 1.5, attack: 0.2, decay: 2, room: 0.4 }); },
    /** A contact: two bright pips. */
    ping() { tone({ dur: 0.16, vol: 0.13, freq: 1760, type: 'triangle', room: 0.3 }); tone({ at: 0.19, dur: 0.3, vol: 0.11, freq: 2350, type: 'triangle', room: 0.4 }); },
    /** Something overhead: a falling two-tone. */
    alarm() { for (let i = 0; i < 3; i++) { tone({ at: i * 0.26, dur: 0.12, vol: 0.09, freq: 990, type: 'square', room: 0.1 }); tone({ at: i * 0.26 + 0.13, dur: 0.12, vol: 0.08, freq: 740, type: 'square', room: 0.1 }); } },
    /** A find in the lab: a rising arpeggio (longer for a rare one). */
    research(rare) {
      const notes = rare ? [523, 659, 784, 1047, 1319, 1568] : [523, 659, 784, 1047];
      notes.forEach((f, i) => tone({ at: i * 0.09, dur: 0.5, vol: 0.09, freq: f, type: 'triangle', room: 0.5 }));
    },
    whoosh() { noise({ dur: 1.6, vol: 0.2, type: 'bandpass', freq: 500, freqEnd: 4000, q: 1.2, attack: 0.5, decay: 2, room: 0.5 }); },
    warpIn(p) { const v = heard(p); tone({ dur: 0.45, vol: 0.14 * v, freq: 1900, freqEnd: 380, room: 0.4 }); tone({ at: 0.3, dur: 0.35, vol: 0.4 * v, freq: 95, freqEnd: 45, room: 0.3 }); noise({ at: 0.3, dur: 0.6, vol: 0.25 * v, freq: 600, freqEnd: 150, room: 0.4 }); },
  };
  // Drone rotors: two buzzing saws, chopped by the blades. Mine (rotorSound) and others' (rotorBuzz, by distance).
  const rotors = { mine: null, theirs: null };
  function rotorVoice() {
    const a = audio();
    if (!a) return null;
    const g = a.createGain();
    g.gain.value = 0;
    const f = a.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 1300;
    const o1 = a.createOscillator(), o2 = a.createOscillator();
    o1.type = o2.type = 'sawtooth';
    o1.frequency.value = 150; o2.frequency.value = 157;
    const chop = a.createOscillator(), depth = a.createGain();
    chop.frequency.value = 38; depth.gain.value = 0.4;
    const amp = a.createGain();
    amp.gain.value = 0.6;
    chop.connect(depth).connect(amp.gain);
    o1.connect(f); o2.connect(f);
    f.connect(amp).connect(g).connect(out);
    for (const o of [o1, o2, chop]) o.start();
    return { g, o1, o2, chop, stop() { g.gain.setTargetAtTime(0, a.currentTime, 0.15); setTimeout(() => { for (const o of [o1, o2, chop]) o.stop(); g.disconnect(); }, 900); } };
  }
  function rotorSound(on) {
    if (on && !rotors.mine) { rotors.mine = rotorVoice(); rotors.mine?.g.gain.setTargetAtTime(0.03, actx.currentTime, 0.3); }
    if (!on && rotors.mine) { rotors.mine.stop(); rotors.mine = null; }
  }
  function rotorPitch(k) {
    const r = rotors.mine;
    if (!r) return;
    r.o1.frequency.setTargetAtTime(150 * k, actx.currentTime, 0.2);
    r.o2.frequency.setTargetAtTime(157 * k, actx.currentTime, 0.2);
    r.chop.frequency.setTargetAtTime(38 * k, actx.currentTime, 0.2);
  }
  function rotorBuzz(p) {
    if (!p) { rotors.theirs?.stop(); rotors.theirs = null; return; }
    if (!rotors.theirs) rotors.theirs = rotorVoice();
    rotors.theirs?.g.gain.setTargetAtTime(0.035 * clamp(1 - dist(p) / 500, 0, 1), actx.currentTime, 0.2);
  }

  // Wind over the field, louder the harder it blows.
  function startWind() {
    const a = actx;
    const src = a.createBufferSource();
    src.buffer = noiseBuf;
    src.loop = true;
    const f = a.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 380;
    windGain = a.createGain();
    windGain.gain.value = 0;
    // Gusts: a slow wobble on the level.
    const lfo = a.createOscillator(), depth = a.createGain();
    lfo.frequency.value = 0.13;
    depth.gain.value = 0.012;
    lfo.connect(depth).connect(windGain.gain);
    src.connect(f).connect(windGain).connect(out);
    src.start();
    lfo.start();
    setWind();
  }
  function setWind() {
    if (!windGain || !game?.wind) return;
    const w = Math.hypot(game.wind.x, game.wind.z) / S.MAX_WIND;
    windGain.gain.setTargetAtTime(game.phase === 'play' ? 0.015 + w * 0.05 : 0.01, actx.currentTime, 1.5);
  }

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
  // A rarer weapon's tracer burns in its tier's colour, and bigger.
  const tierGlow = S.TIERS.map((T, i) => (i ? new THREE.SpriteMaterial({ map: puffTex, color: new THREE.Color(T.color), blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: false, transparent: true }) : glowMat));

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
    const lw = game?.met?.surface ?? S.windAt(game?.wind, 60);
    const wx = lw.x ?? 0, wz = lw.z ?? 0;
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
      if (q.land && H) { const gy = S.heightAt(Hd, P.x, P.z) + q.sp.scale.x * 0.3; if (P.y < gy) { P.y = gy; q.v.multiplyScalar(0.3); q.v.y = 0; } }
      q.sp.scale.setScalar(q.s0 + (q.s1 - q.s0) * (1 - (1 - f) ** 2.2));
      q.sp.material.color.copy(q.c0).lerp(q.c1, Math.min(1, f * 1.8));
      q.sp.material.opacity = q.op * Math.min(1, q.age / (q.fadeIn * q.life + 1e-3)) * (1 - f) ** 1.4;
      q.sp.material.rotation += q.spin * dt;
    }
  }

  // ---------- relocating: pick a spot, the gun goes there ----------
  let picking = false;
  const canMove = () => myTurn() && !game.moved && (game.players[mine()]?.moves ?? S.MOVES) > 0;
  const pickRing = new THREE.LineLoop(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0x8fe3ff, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false }));
  const pickMark = new THREE.Group();
  const pickMat = new THREE.MeshBasicMaterial({ color: 0x8fe3ff, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  pickMark.add(new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 70, 10, 1, true).translate(0, 35, 0), pickMat));
  pickMark.add(new THREE.Mesh(new THREE.RingGeometry(5.5, 7.5, 40).rotateX(-Math.PI / 2).translate(0, 0.6, 0), pickMat));
  pickRing.visible = pickMark.visible = false;
  scene.add(pickRing, pickMark);
  const raycaster = new THREE.Raycaster();
  /** Where the pointer meets the ground: march along the ray over the heightmap, then home in. */
  function groundHit(e) {
    if (!H) return null;
    const r = renderer.domElement.getBoundingClientRect();
    raycaster.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera);
    const o = raycaster.ray.origin, d = raycaster.ray.direction;
    const below = (t) => o.y + d.y * t <= S.heightAt(Hd, o.x + d.x * t, o.z + d.z * t);
    for (let t = 0, prev = 0; t < 5000; prev = t, t += 3) {
      if (!below(t)) continue;
      let a = prev, b = t;
      for (let k = 0; k < 14; k++) { const m = (a + b) / 2; if (below(m)) b = m; else a = m; }
      return V().set(o.x + d.x * b, 0, o.z + d.z * b);
    }
    return null;
  }
  function togglePick() { if (picking) endPick(); else startPick(); }
  function startPick() {
    if (!canMove() || !tanks[mine()] || drone) return;
    picking = true;
    const c = tanks[mine()].group.position, pts = [];
    for (let k = 0; k < 160; k++) {
      const a = (k / 160) * Math.PI * 2, x = c.x + Math.cos(a) * S.MOVE_RANGE, z = c.z + Math.sin(a) * S.MOVE_RANGE;
      pts.push(new THREE.Vector3(x, S.heightAt(Hd, x, z) + 1.5, z));
    }
    pickRing.geometry.dispose();
    pickRing.geometry = new THREE.BufferGeometry().setFromPoints(pts);
    pickRing.visible = true;
    camMode = 'pick';
    sfx.latch();
    pickEl.classList.add('on');
    pickEl.classList.remove('bad');
    pickEl.textContent = `📍 Click where to move it (${S.MOVE_RANGE} m at most) · Esc to cancel`;
    renderAimPanel();
  }
  function endPick() {
    picking = false;
    pickRing.visible = pickMark.visible = false;
    pickEl.classList.remove('on');
    if (camMode === 'pick' || camMode === 'free') camMode = 'aim';
    renderAimPanel();
  }
  function hoverPick(e) {
    const p = groundHit(e);
    pickMark.visible = !!p;
    if (!p) return;
    const why = S.moveProblem(game.players, mine(), p.x, p.z);
    pickMark.position.set(p.x, S.heightAt(Hd, p.x, p.z), p.z);
    pickMat.color.set(why ? 0xff6a50 : 0x8fe3ff);
    pickEl.classList.toggle('bad', !!why);
    pickEl.textContent = why ? `📍 ${why}` : `📍 Move here (${Math.round(Math.hypot(p.x - tanks[mine()].group.position.x, p.z - tanks[mine()].group.position.z))} m) · Esc to cancel`;
  }
  function placePick(e) {
    const p = groundHit(e);
    if (!p || !canMove()) return;
    const why = S.moveProblem(game.players, mine(), p.x, p.z);
    if (why) { sfx.stop(); hoverPick(e); return; }
    send({ t: 'move', x: Math.round(p.x * 10) / 10, z: Math.round(p.z * 10) / 10 });
    endPick();
  }
  /** The gun vanishing in a column of light where it was, and drawing itself up where it went. */
  function warp(k, from, to) {
    const a = V().set(from.x, from.y, from.z), b = V().set(to.x, to.y, to.z);
    const burst = (p, up) => {
      emit({ p: p.clone().add(V().set(0, 2, 0)), s0: 4, s1: 16, life: 0.35, c0: 0xe8fbff, c1: 0x5ac8ff, add: true, fadeIn: 0 });
      for (let i = 0; i < 26; i++) {
        const ang = Math.random() * Math.PI * 2, r = rnd(0.5, 3.5);
        emit({ p: p.clone().add(V().set(Math.cos(ang) * r, rnd(0, 3), Math.sin(ang) * r)), v: V().set(Math.cos(ang) * (up ? 1.5 : -2), up ? rnd(8, 22) : rnd(2, 8), Math.sin(ang) * (up ? 1.5 : -2)), drag: 1.2, s0: rnd(0.6, 1.4), s1: 0.2, life: rnd(0.7, 1.3), c0: 0xd8f6ff, c1: 0x3aa0ff, add: true, delay: up ? 0 : 0.3 });
      }
    };
    burst(a, true);
    sfx.warpOut(a);
    burst(b, false);
    setTimeout(() => sfx.warpIn(b), 300);
    if (k === mine()) jolt(b, 3);
  }


  // ---------- drones ----------
  // A scout drone (G): flown live on your turn, it surveys the ground under it and finds guns;
  // the server is told where it's been a few times a second (and decides what it found). A
  // weather drone (B) just goes up, and the wind aloft is exact for a few of your turns.
  const canDrone = () => myTurn() && !!game.fogGame && !game.droned && !drone && !picking;
  function droneModel(color, scale = 2.2) {
    const g = new THREE.Group();
    const dark = new THREE.MeshLambertMaterial({ color: 0x2b2e33 });
    g.add(new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.45, 1.4), dark));
    const rotorMat = new THREE.MeshBasicMaterial({ color: 0xcfd8e0, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false });
    const rotors = [];
    for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 1.7), dark);
      arm.position.set(x * 0.6, 0.1, z * 0.6);
      arm.rotation.y = Math.atan2(x, z);
      const r = new THREE.Mesh(new THREE.CircleGeometry(0.75, 16).rotateX(-Math.PI / 2), rotorMat);
      r.position.set(x * 1.2, 0.3, z * 1.2);
      g.add(arm, r);
      rotors.push(r);
    }
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), new THREE.MeshBasicMaterial({ color }));
    lamp.position.set(0, -0.3, -0.75);
    g.add(lamp);
    // A glow so it can be seen from far off.
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: false, transparent: true }));
    glow.scale.set(0.02, 0.02, 1);
    g.add(glow);
    g.scale.setScalar(scale);
    return { group: g, rotors, lamp, glow };
  }
  const scanConeMat = new THREE.MeshBasicMaterial({ color: 0x6ad8ff, transparent: true, opacity: 0.06, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
  let drone = null;          // mine, in flight
  function launchDrone() {
    if (!canDrone()) return;
    send({ t: 'drone' }).then((r) => { if (r && !drone) startDroneFlight(); });
  }
  function startDroneFlight() {
    const t = tanks[mine()];
    if (!t) return;
    const p = t.group.position;
    const m = droneModel(0x6ad8ff);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(S.FOG.DRONE_SCAN, S.FOG.DRONE_ALT, 40, 1, true).translate(0, -S.FOG.DRONE_ALT / 2, 0), scanConeMat);
    const root = new THREE.Group();
    root.add(m.group, cone);
    root.position.set(p.x, p.y + 3, p.z);
    scene.add(root);
    drone = {
      root, model: m, cone, pos: root.position, heading: aim.bearing, battery: S.FOG.DRONE_BATTERY, age: 0, wp: null,
      buf: [], sendAt: 0, sampleAt: 0, lx: p.x, lz: p.z, path: [p.x, p.z], ended: false, fade: 0, found: 0,
    };
    camMode = 'drone';
    sfx.latch();
    rotorSound(true);
    renderDroneHud();
    renderAimPanel();
  }
  /** One point of the flight: for the server, and the same survey here at once (the same rule as the server's). */
  function droneSample(x, z) {
    const D = drone;
    x = Math.round(x * 10) / 10; z = Math.round(z * 10) / 10;
    D.buf.push(x, z);
    D.path.push(x, z);
    if (Math.hypot(x - D.lx, z - D.lz) >= S.FOG.DRONE_STEP) { scanCircle(x, z, S.FOG.DRONE_SCAN); D.lx = x; D.lz = z; }
  }
  function droneFlush() {
    if (!drone?.buf.length) return;
    ctx.send({ t: 'dronePts', pts: drone.buf }).catch(() => {});
    drone.buf = [];
  }
  function endDroneFlight(tell = true) {
    const D = drone;
    if (!D || D.ended) return;
    droneFlush();
    if (tell) ctx.send({ t: 'droneEnd' }).catch(() => {});
    D.ended = true;
    D.cone.visible = false;
    rotorSound(false);
    if (camMode === 'drone') camMode = myTurn() ? 'aim' : 'overview';
    renderDroneHud();
    renderAimPanel();
  }
  function stepDrone(dt, now) {
    const D = drone;
    if (!D) return;
    D.age += dt;
    for (const r of D.model.rotors) r.rotation.y += dt * 40;
    D.model.lamp.visible = Math.sin(now / 160) > 0;
    if (D.ended) {
      // It switches off and is gone.
      D.fade += dt;
      D.root.position.y += dt * 25;
      D.model.group.scale.setScalar(2.2 * Math.max(0.01, 1 - D.fade / 0.8));
      if (D.fade > 0.8) { scene.remove(D.root); drone = null; }
      return;
    }
    if (game?.phase !== 'play' || game.players[game.turn]?.uid !== me) { endDroneFlight(false); return; }
    // Steering: A/D or ←/→, or towards where you clicked.
    const left = held.has('a') || held.has('ArrowLeft'), right = held.has('d') || held.has('ArrowRight');
    if (left || right) D.wp = null;
    let turn = (right ? 1 : 0) - (left ? 1 : 0);
    if (D.wp) {
      const want = deg(Math.atan2(D.wp.x - D.pos.x, -(D.wp.z - D.pos.z)));
      turn = clamp((mod(want - D.heading + 180, 360) - 180) / 18, -1, 1);
      if (Math.hypot(D.wp.x - D.pos.x, D.wp.z - D.pos.z) < 18) D.wp = null;
    }
    D.heading = mod(D.heading + turn * 80 * dt, 360);
    const boost = shift && D.battery > 0.3;
    D.battery -= dt * (boost ? 2 : 1);
    const climb = clamp(D.age / 1.8, 0, 1);
    const sp = (boost ? S.FOG.DRONE_BOOST : S.FOG.DRONE_SPEED) * (0.3 + 0.7 * climb);
    const lim = S.FIELD / 2 + 120;
    D.pos.x = clamp(D.pos.x + Math.sin(rad(D.heading)) * sp * dt, -lim, lim);
    D.pos.z = clamp(D.pos.z - Math.cos(rad(D.heading)) * sp * dt, -lim, lim);
    const gy = S.heightAt(Hd, D.pos.x, D.pos.z) + S.FOG.DRONE_ALT * (0.15 + 0.85 * climb);
    D.pos.y += (gy - D.pos.y) * Math.min(1, dt * 2.5);
    D.root.rotation.y = -rad(D.heading);
    D.model.group.rotation.z = -turn * 0.35;
    D.model.group.rotation.x = -0.12 - (boost ? 0.12 : 0);
    // The scan cone reaches the ground under it.
    D.cone.scale.y = Math.max(0.05, (D.pos.y - S.heightAt(Hd, D.pos.x, D.pos.z)) / S.FOG.DRONE_ALT);
    rotorPitch(boost ? 1.5 : 1 + Math.abs(turn) * 0.15);
    D.sampleAt += dt;
    if (D.sampleAt >= 0.1) { D.sampleAt = 0; droneSample(D.pos.x, D.pos.z); }
    D.sendAt += dt;
    if (D.sendAt >= 0.25) { D.sendAt = 0; droneFlush(); }
    if (D.battery <= 0) endDroneFlight(true);
    if (now - (D.hudAt ?? 0) > 200) { D.hudAt = now; renderDroneHud(); }
  }

  // Someone else's drone, heard and seen as it passes near my gun.
  let ghost = null;          // { root, model, pts: [[x, z]], last }
  let buzzNoteAt = 0;
  function onBuzz(op) {
    if (!ghost) {
      const m = droneModel(0xff5a4a, 2.6);
      const root = new THREE.Group();
      root.add(m.group);
      const [x, z] = [op.pts[0], op.pts[1]];
      root.position.set(x, S.heightAt(Hd, x, z) + S.FOG.DRONE_ALT, z);
      scene.add(root);
      ghost = { root, model: m, pts: [], last: 0 };
    }
    for (let i = 0; i + 1 < op.pts.length; i += 2) ghost.pts.push([op.pts[i], op.pts[i + 1]]);
    ghost.last = performance.now();
    const now = Date.now();
    if (now - buzzNoteAt > 9000 || (op.spotted && !ghost.toldSpotted)) {
      buzzNoteAt = now;
      if (op.spotted) ghost.toldSpotted = true;
      note(`⚠ ${nameOf(op.by)}'s drone is overhead`, op.spotted ? 'It has seen your gun: think about relocating (R).' : 'It hasn\'t found you (yet).');
      sfx.alarm();
    }
  }
  function stepGhost(dt, now) {
    if (!ghost) return;
    for (const r of ghost.model.rotors) r.rotation.y += dt * 40;
    const P = ghost.root.position;
    // Fly along what's been heard, at about a drone's speed (faster if it's falling behind).
    let go = S.FOG.DRONE_SPEED * (1 + ghost.pts.length / 8) * dt;
    while (go > 0 && ghost.pts.length) {
      const [x, z] = ghost.pts[0], dx = x - P.x, dz = z - P.z, d = Math.hypot(dx, dz);
      if (d <= go) { P.x = x; P.z = z; go -= d; ghost.pts.shift(); continue; }
      P.x += (dx / d) * go; P.z += (dz / d) * go;
      ghost.root.rotation.y = -Math.atan2(dx, -dz);
      go = 0;
    }
    P.y += (S.heightAt(Hd, P.x, P.z) + S.FOG.DRONE_ALT - P.y) * Math.min(1, dt * 2);
    rotorBuzz(P);
    if (now - ghost.last > 1800 && !ghost.pts.length) { scene.remove(ghost.root); ghost = null; rotorBuzz(null); }
  }

  function launchWeather() {
    if (!canDrone()) return;
    send({ t: 'weather' }).then((r) => {
      if (!r || !tanks[mine()]) return;
      // Up it goes, a long way, and is lost to sight.
      const m = droneModel(0xfff0a0, 2.4), p = tanks[mine()].group.position.clone();
      m.group.position.set(p.x, p.y + 3, p.z);
      scene.add(m.group);
      sfx.whoosh();
      let age = 0;
      effects.push((dt) => {
        age += dt;
        for (const r of m.rotors) r.rotation.y += dt * 45;
        m.group.position.y = p.y + 3 + age * age * 22;
        m.group.rotation.y += dt * 0.8;
        m.glow.scale.setScalar(0.02 + age * 0.004);
        if (age < 5) return true;
        scene.remove(m.group);
        return false;
      });
      note('Weather drone up', `The winds aloft are exact for ${S.FOG.WEATHER_TURNS} of your turns: see the met panel.`);
    });
  }

  /** A gun found: a ring that rings out from it, and a ping. */
  function contactPing(p, k) {
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 48).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(colorOf(p, k)), transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    ring.position.set(p.x, p.y + 1, p.z);
    scene.add(ring);
    let age = 0;
    effects.push((dt) => {
      age += dt;
      const f = (age % 1.2) / 1.2;
      ring.scale.setScalar(4 + f * 60);
      ring.material.opacity = (1 - f) * 0.9 * Math.max(0, 1 - age / 4);
      if (age < 4) return true;
      scene.remove(ring); ring.geometry.dispose(); ring.material.dispose();
      return false;
    });
    sfx.ping();
  }

  // ---------- the guide: the first few metres of the shell's path, while you aim ----------
  const GN = 40, BEADS = 10;
  const guideGeo = new THREE.BufferGeometry();
  guideGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(GN * 3), 3));
  guideGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(GN * 3), 3));
  guideGeo.setAttribute('lineDistance', new THREE.BufferAttribute(new Float32Array(GN), 1));
  const guide = new THREE.Line(guideGeo, new THREE.LineDashedMaterial({ vertexColors: true, dashSize: 1.3, gapSize: 0.9, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  const beadGeo = new THREE.BufferGeometry();
  beadGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(BEADS * 3), 3));
  beadGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(BEADS * 3), 3));
  const beads = new THREE.Points(beadGeo, new THREE.PointsMaterial({ size: 1.1, map: puffTex, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  guide.frustumCulled = beads.frustumCulled = false;
  guide.visible = beads.visible = false;
  scene.add(guide, beads);
  function stepGuide(now) {
    const i = mine(), t = tanks[i];
    const show = !!t && myTurn() && !picking && game.players[i]?.alive;
    guide.visible = beads.visible = show;
    if (!show) return;
    // From the muzzle as the barrel stands now, at the power and shell chosen, in this wind.
    const g = t.group.position, b = t.aim.bearing, e = t.aim.elevation;
    const m = S.muzzleOf({ x: g.x, y: g.y, z: g.z }, b, e), dir = S.aimDir(b, e);
    const W = S.WEAPONS[aim.weapon] ?? S.WEAPONS.shell;
    // The wind at the gun: measured there (fog), or from the forecast.
    const sw = game.met?.surface ?? S.windAt(game.wind, m.y), wk = W.windK ?? 1;
    const sp = S.MAX_SPEED * (aim.power / 100) * (W.speed ?? 1), acc = { x: sw.x * wk, y: -S.G, z: sw.z * wk };
    const T = S.GUIDE / sp;
    const at = (u, arr, k) => {
      const tt = u * T;
      arr[k * 3] = m.x + dir.x * sp * tt + 0.5 * acc.x * tt * tt;
      arr[k * 3 + 1] = m.y + dir.y * sp * tt + 0.5 * acc.y * tt * tt;
      arr[k * 3 + 2] = m.z + dir.z * sp * tt + 0.5 * acc.z * tt * tt;
    };
    const pulse = 0.75 + 0.25 * Math.sin(now / 260);
    const P = guideGeo.attributes.position.array, C = guideGeo.attributes.color.array, L = guideGeo.attributes.lineDistance.array;
    for (let k = 0; k < GN; k++) {
      const u = k / (GN - 1), f = (1 - u) ** 1.6 * pulse;
      at(u, P, k);
      C.set([0.55 * f, 0.9 * f, 1.0 * f], k * 3);
      L[k] = u * S.GUIDE - now / 1000 * 7;   // the dashes flow outward
    }
    guideGeo.attributes.position.needsUpdate = guideGeo.attributes.color.needsUpdate = guideGeo.attributes.lineDistance.needsUpdate = true;
    const BP = beadGeo.attributes.position.array, BC = beadGeo.attributes.color.array, ph = (now / 1000) * 0.8;
    for (let k = 0; k < BEADS; k++) {
      const u = mod((k + ph) / BEADS, 1), f = (1 - u) ** 1.4 * Math.min(1, u * 8);
      at(u, BP, k);
      BC.set([0.6 * f, 0.95 * f, 1.0 * f], k * 3);
    }
    beadGeo.attributes.position.needsUpdate = beadGeo.attributes.color.needsUpdate = true;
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
          const gy = H ? S.heightAt(Hd, c.p.x, c.p.z) : 0;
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
    // From a gun I haven't found: no gun to turn, and the shell only from the top of its arc.
    const t = msg.hidden ? null : tanks[shooter];
    if (t && msg.aim) t.want = { bearing: msg.aim.bearing, elevation: msg.aim.elevation };
    const W = S.WEAPONS[msg.weapon] ?? S.WEAPONS.shell, tier = W.tier ?? 0;
    const shells = msg.paths.map((path) => {
      const mesh = new THREE.Mesh(shellGeo, shellMat);
      mesh.add(new THREE.Mesh(bandGeo, bandMat));
      mesh.visible = false;
      mesh.scale.setScalar(clamp(0.7 + W.radius / 40, 0.8, 3));
      // The tracer at its base: a fixed size on screen, so it can be followed from far away.
      const glow = new THREE.Sprite(tierGlow[tier] ?? glowMat);
      glow.scale.set(0.016 * (1 + tier * 0.3), 0.016 * (1 + tier * 0.3), 1);
      glow.position.y = -0.8;
      mesh.add(glow);
      const trailGeo = new THREE.BufferGeometry();
      const pts = new Float32Array((path.length / 4 + 2) * 3);
      trailGeo.setAttribute('position', new THREE.BufferAttribute(pts, 3));
      trailGeo.setDrawRange(0, 0);
      const trail = new THREE.Line(trailGeo, new THREE.LineBasicMaterial({ color: tier ? new THREE.Color(S.TIERS[tier].color) : 0xfff6d0, transparent: true, opacity: tier ? 0.6 : 0.4 }));
      scene.add(mesh, trail);
      return { path, mesh, trail, pts, n: 0, i: 0, t0: path[0], t1: path[path.length - 4], puffAt: null };
    });
    const end = Math.max(...shells.map((s) => s.t1), 0);
    const m = msg.paths[0];
    const lastShell = shells.reduce((a, s) => (s.t1 > a.t1 ? s : a), shells[0]);
    const lp = lastShell.path, ln = lp.length - 4;
    let apex = 0;
    for (const s of shells) for (let i = 2; i < s.path.length; i += 4) apex = Math.max(apex, s.path[i] - m[2]);
    const lp0 = msg.paths[0];
    flying = {
      msg, t: Math.min(...shells.map((q) => q.t0)) - 0.35, shells, end, booms: msg.impacts.map((im) => ({ ...im, done: false })), hitsShown: false,
      wind: msg.wind ?? game?.wind ?? { x: 0, z: 0 },
      bearing: msg.aim?.bearing ?? deg(Math.atan2(lp[ln + 1] - lp0[1], -(lp[ln + 3] - lp0[3]))),
      survey: (msg.survey ?? []).slice(), surveyed: 0,
      start3: new THREE.Vector3(m[1], m[2], m[3]), end3: new THREE.Vector3(lp[ln + 1], lp[ln + 2], lp[ln + 3]), apex,
      vel: new THREE.Vector3(), live: true,
    };
    if (camMode !== 'free') camMode = 'shot';
    shotFocus = new THREE.Vector3(m[1], m[2], m[3]);
    shotCam.pos.copy(camera.position);
    shotCam.look.copy(shotFocus);
    renderFlightCam();
    if (msg.hidden) {
      // Only the boom, from somewhere near the flash.
      const f = msg.state?.players?.[shooter]?.flash;
      sfx.fire(f ? V().set(f.x, Hd ? S.heightAt(Hd, f.x, f.z) : 0, f.z) : V().set(m[1], m[2], m[3]));
      return;
    }
    // The report: muzzle flash, a blast of smoke down the line of fire, dust kicked up round the
    // gun, and the barrel slamming back.
    const muzzle = new THREE.Vector3(m[1], m[2], m[3]);
    const ad = S.aimDir(msg.aim.bearing, msg.aim.elevation), d = new THREE.Vector3(ad.x, ad.y, ad.z);
    muzzleBlast(muzzle, d, t?.group.position);
    if (t) t.kick = 0.9;
    jolt(muzzle, 4);
    sfx.fire(muzzle);
  }

  /**
   * Where a shell is at time t, and how fast it's going, on the true arc. Between two of the
   * server's points the acceleration (gravity and wind) is constant, so the arc through them is
   * exact: p(τ) = p0 + v0·τ + ½·a·τ², with v0 from the two points. s.i remembers the segment.
   * (The wind changes with height, so it's taken at the segment's middle: near enough.)
   */
  function motion(s, t, f, outP, outV) {
    const path = s.path, n = path.length / 4;
    if (n < 2 || t <= path[0]) { outP.set(path[1], path[2], path[3]); outV.set(0, 0, 0); return; }
    while (s.i < n - 2 && path[(s.i + 1) * 4] <= t) s.i++;
    while (s.i > 0 && path[s.i * 4] > t) s.i--;
    const a = s.i * 4, b = a + 4;
    const d = path[b] - path[a];
    if (d < 1e-6) { outP.set(path[b + 1], path[b + 2], path[b + 3]); return; }
    const tau = Math.min(d, Math.max(0, t - path[a]));
    const acc = S.shellAccel(f.msg.weapon, f.wind, (path[a + 2] + path[b + 2]) / 2);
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

  /**
   * A shell going off at p, a blast of radius R: flash, fireball, earth and smoke, chunks of ground.
   * Drawn half again as big as the blast that does damage, and bigger still for a rarer weapon.
   */
  function explode(p, Rd, W = S.WEAPONS.shell) {
    // (The nuke draws its own fireball: this is only the earth and smoke under it.)
    const R = W.nuke ? Rd * 0.9 : Rd * (1.35 + (W.tier ?? 0) * 0.1);
    if (R >= 22) shockRing(p, R * 2.3, R >= 60 ? 1.1 : 0.6, W.nuke ? 0xfff1c8 : 0xffe2b0);
    if (W.nuke) nukeBlast(p, Rd);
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

  /** A ring of shocked air running out along the ground from p to radius `to` over `dur` seconds. */
  function shockRing(p, to, dur, color) {
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 64).rotateX(-Math.PI / 2), mat);
    ring.position.copy(p).add(V().set(0, 1.5, 0));
    scene.add(ring);
    let t = 0;
    effects.push((dt) => {
      t += dt;
      const f = Math.min(1, t / dur), r = 2 + (to - 2) * (1 - (1 - f) ** 2.4);
      ring.scale.set(r, 1, r);
      mat.opacity = 0.8 * (1 - f) ** 1.5;
      if (f < 1) return true;
      scene.remove(ring); ring.geometry.dispose(); mat.dispose();
      return false;
    });
  }

  /** The nuke: a white-out, a fireball that hangs, a column of smoke and a mushroom cap, and a long rumble. */
  function nukeBlast(p, R) {
    // The whole screen goes white, then fades.
    const flash = h('div', { class: 'art-flash' });
    root.append(flash);
    let ft = 0;
    effects.push((dt) => {
      ft += dt;
      flash.style.opacity = String(ft < 0.08 ? 1 : Math.max(0, 0.95 * (1 - (ft - 0.08) / 1.6) ** 2));
      if (ft < 1.7) return true;
      flash.remove();
      return false;
    });
    // A sun on the ground, lighting everything for seconds.
    const light = new THREE.PointLight(0xfff0d0, 0, R * 30, 0);
    light.position.copy(p).add(V().set(0, R * 0.5, 0));
    scene.add(light);
    let lt = 0;
    effects.push((dt) => {
      lt += dt;
      light.intensity = 40 * Math.max(0, 1 - lt / 3) ** 2;
      if (lt < 3) return true;
      scene.remove(light); light.dispose?.();
      return false;
    });
    // The fireball: white at the heart, burning down to orange, and rising.
    for (let i = 0; i < 26; i++) {
      emit({ p: p.clone().add(randDir(0.3).multiplyScalar(R * 0.15)), v: randDir(0.6).multiplyScalar(R * rnd(0.15, 0.35)).add(V().set(0, R * 0.12, 0)), drag: 1.2, rise: 4,
        s0: R * 0.3, s1: R * rnd(0.6, 0.9), life: rnd(2.2, 3.4), c0: 0xffffff, c1: 0xff5a14, add: true, op: 1, fadeIn: 0 });
    }
    // A second shock, a dome of hot air, and dust thrown out across the whole field.
    shockRing(p, R * 4.5, 2.4, 0xd8c8a8);
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * Math.PI * 2 + Math.random() * 0.15;
      emit({ p: p.clone().add(V().set(0, 3, 0)), v: V().set(Math.cos(a), 0.02, Math.sin(a)).multiplyScalar(R * rnd(2.6, 3.4)), drag: 1.1, wind: 1, s0: R * 0.15, s1: R * rnd(0.5, 0.7),
        life: rnd(4, 6), c0: 0xcbb89a, c1: 0x9a8f80, op: 0.55, tex: smokeTex, delay: rnd(0.05, 0.25) });
    }
    // The column and the cap. With drag d and no rise, a puff thrown up at v stops v/d up: so each
    // puff is thrown to where it should hang, and the cap rolls out at the top.
    const top = R * 1.2, drag = 0.55;
    for (let i = 0; i < 34; i++) {
      const hgt = top * (i / 34) ** 0.9;
      emit({ p: p.clone().add(V().set(rnd(-1, 1) * R * 0.08, R * 0.1, rnd(-1, 1) * R * 0.08)), v: V().set(0, hgt * drag, 0), drag, wind: 0.6, spin: 0.2,
        s0: R * 0.15, s1: R * rnd(0.32, 0.42) * (1 - 0.3 * (i / 34)), life: rnd(9, 12), c0: i < 12 ? 0xff9a50 : 0x6b5a4a, c1: 0x7d7670, op: 0.9, tex: smokeTex, delay: 0.15 + i * 0.05, fadeIn: 0.04 });
    }
    for (let i = 0; i < 30; i++) {
      const a = (i / 30) * Math.PI * 2, out = R * rnd(0.35, 0.7);
      emit({ p: p.clone().add(V().set(0, R * 0.2, 0)), v: V().set(Math.cos(a) * out * drag, top * drag * rnd(0.95, 1.1), Math.sin(a) * out * drag), drag, wind: 0.6, spin: 0.25,
        s0: R * 0.25, s1: R * rnd(0.55, 0.75), life: rnd(10, 13), c0: 0xffb060, c1: 0x857c74, op: 0.92, tex: smokeTex, delay: rnd(0.3, 0.7), fadeIn: 0.03 });
    }
    // Fire still glowing inside the cap for a while.
    for (let i = 0; i < 14; i++) {
      emit({ p: p.clone().add(V().set(0, R * 0.2, 0)), v: V().set(rnd(-1, 1) * R * 0.25 * drag, top * 0.95 * drag, rnd(-1, 1) * R * 0.25 * drag), drag,
        s0: R * 0.2, s1: R * 0.45, life: rnd(3.5, 5), c0: 0xffd080, c1: 0xc2410c, add: true, op: 0.8, delay: rnd(0.2, 0.5) });
    }
    // The ground keeps shaking.
    let st = 0;
    effects.push((dt) => {
      st += dt;
      shake = Math.max(shake, 1.4 * Math.max(0, 1 - st / 3.5));
      return st < 3.5;
    });
  }

  /** A star shell: a white star that hangs over where it landed and sinks, lighting the ground for `R` metres. */
  function starShell(p, R) {
    const star = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: 0xf4fbff, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: false, transparent: true, fog: false }));
    star.scale.set(0.05, 0.05, 1);
    const light = new THREE.PointLight(0xdff2ff, 0, R * 2.2, 0);
    const at = p.clone().add(V().set(0, 90, 0));
    star.position.copy(at); light.position.copy(at);
    scene.add(star, light);
    let age = 0;
    effects.push((dt) => {
      age += dt;
      at.y -= dt * 8;
      star.position.copy(at); light.position.copy(at);
      const f = Math.min(1, age / 0.3) * Math.max(0, 1 - Math.max(0, age - 4) / 2) * (0.9 + Math.random() * 0.1);
      light.intensity = 5 * f;
      star.material.opacity = f;
      if (age < 6) return true;
      scene.remove(star, light); star.material.dispose(); light.dispose?.();
      return false;
    });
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
      motion(s, tt, f, s.mesh.position, vel);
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
      // The whistle of a shell coming down, heard near where it lands.
      if (live && !s.whistled && vel.y < 0 && s.t1 - f.t < 1.6) {
        s.whistled = true;
        const n = s.path.length - 4;
        if (!f.whistles) { f.whistles = 1; sfx.whistle(new THREE.Vector3(s.path[n + 1], s.path[n + 2], s.path[n + 3]), s.t1 - f.t); }
      }
      // The trail: the path's points so far, then where the shell is now.
      let n = 0;
      for (let i = 0; i < s.path.length / 4 && s.path[i * 4] <= tt; i++) { s.pts.set([s.path[i * 4 + 1], s.path[i * 4 + 2], s.path[i * 4 + 3]], n * 3); n++; }
      s.pts.set([x, y, z], n * 3);
      s.trail.geometry.attributes.position.needsUpdate = true;
      s.trail.geometry.setDrawRange(0, n + 1);
      if (live && !lead) lead = s.mesh.position;
    }
    // My shell's telemetry: the ground under it comes into the model as it goes.
    while (f.surveyed < f.survey.length && f.survey[f.surveyed][3] <= f.t) { const c = f.survey[f.surveyed++]; scanCircle(c[0], c[1], c[2]); }
    // The camera watches the shell exactly (its own smoothing is in placeCamera).
    f.live = !!lead;
    if (lead) shotFocus.copy(lead);
    for (const b of f.booms) {
      if (b.done || f.t < b.t) continue;
      b.done = true;
      const W = S.WEAPONS[f.msg.weapon] ?? S.WEAPONS.shell;
      const p = new THREE.Vector3(b.x, b.y, b.z);
      explode(p, W.radius, W);
      f.blastR = Math.max(f.blastR ?? 0, W.nuke ? W.radius : W.radius * 1.4);
      sfx.blast(p, W.radius);
      if (W.nuke) sfx.nuke(p);
      if (W.flare) starShell(p, W.flare);
      addCrater([b.x, b.z, Math.round(W.radius * 8) / 10, W.crater]);
      if (!lead) shotFocus.copy(p);
      // Settle any gun on the ground under it.
      for (const t of tanks) t.group.position.y = S.heightAt(H, t.group.position.x, t.group.position.z);
    }
    if (f.t > f.end + 0.1 && !f.hitsShown) {
      f.hitsShown = true;
      showCall(f.msg);
    }
    // Long enough to watch it go off (a big one longer, the nuke's cloud longest).
    const Wf = S.WEAPONS[f.msg.weapon] ?? S.WEAPONS.shell;
    if (f.t > f.end + (Wf.nuke ? 8 : Wf.radius >= 40 ? 3.5 : 2.4)) finishShot();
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
    for (const k of f.msg.contacts ?? []) { const p = game.players[k]; if (p?.x != null) contactPing(p, k); }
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
      // Against the nearest gun that isn't the shooter's own, of those this page knows where they are.
      let best = null, bd = Infinity;
      st.players.forEach((p, k) => {
        if (k === msg.shooter || !(game.players[k]?.alive) || p.x == null || p.stale) return;
        const d = Math.hypot(p.x - im.x, p.z - im.z);
        if (d < bd) { bd = d; best = k; }
      });
      const direct = msg.impacts.find((x) => x.tank >= 0 && x.tank !== msg.shooter);
      line = direct ? `Direct hit on ${nameOf(st.players[direct.tank].uid)}!`
        : best == null ? (shooter?.x != null ? `${W.name} landed ${Math.round(Math.hypot(im.x - shooter.x, im.z - shooter.z))} m out, no gun in sight` : `${W.name} landed`)
          : shooter?.x != null && !shooter.stale ? `${S.spot(shooter, st.players[best], im)} of ${nameOf(st.players[best].uid)}`
            : `${Math.round(bd)} m from ${nameOf(st.players[best].uid)}`;
    }
    const dmg = new Map();
    for (const hit of msg.hits) dmg.set(hit.k, (dmg.get(hit.k) ?? 0) + hit.dmg);
    const kills = msg.hits.filter((x) => x.killed).map((x) => x.k);
    const extra = [...dmg].map(([k, d]) => `${nameOf(st.players[k].uid)} −${d}${kills.includes(k) ? ' (destroyed)' : ''}`);
    // My own shell's telemetry.
    if (msg.contacts?.length) extra.unshift(`Contact: ${msg.contacts.map((k) => nameOf(st.players[k].uid)).join(', ')} spotted near the impact`);
    if (msg.tele) extra.push(`Telemetry: wind at ${msg.tele.y} m ${windWords(msg.tele)}`);
    if (msg.hidden) extra.push(`Fired from out of sight: muzzle flash fixed to ±${S.FOG.FLASH_ERR} m`);
    callEl.replaceChildren(`${nameOf(msg.by)}: ${line}`, ...extra.map((x) => h('small', null, x)));
    callEl.classList.add('on');
    clearTimeout(callTimer);
    callTimer = setTimeout(() => callEl.classList.remove('on'), 7000);
  }
  /** "1.4 m/s² from the SW" for a wind {x, z} (which way it blows). */
  const COMPASS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  function windWords(w) {
    const sp = Math.hypot(w.x, w.z);
    if (sp < 0.1) return 'calm';
    const from = mod(deg(Math.atan2(w.x, -w.z)) + 180, 360);
    return `${sp.toFixed(1)} m/s² from the ${COMPASS[Math.round(from / 45) % 8]} (${Math.round(from)}°)`;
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
  const metEl = h('div', { class: 'art-met' });
  const mapCv = h('canvas', { title: 'The plot: what your computer knows. Click to look there (or, flying a drone, to send it there).' });
  const mapEl = h('div', { class: 'art-map' }, mapCv, h('div', { class: 'art-map-h' }, 'Plot'));
  const rightEl = h('div', { class: 'art-right' }, sideEl, mapEl, metEl);
  const droneEl = h('div', { class: 'art-drone' });
  const flightCamEl = h('button', { class: 'art-flightcam', title: 'Change the view while the shell flies (Tab or F)', onclick: () => { cycleFlightCam(); root.focus(); } });
  function renderFlightCam() {
    flightCamEl.classList.toggle('on', !!flying);
    flightCamEl.textContent = `🎥 ${FLIGHT_CAMS.find(([k]) => k === flightCam)[1]} · Tab to change`;
  }
  const pickEl = h('button', { class: 'art-flightcam', onclick: () => { endPick(); root.focus(); } });
  root.append(topEl, rightEl, aimEl, camsEl, callEl, flightCamEl, pickEl, droneEl, panelEl);

  /** A line in the call box that isn't about a shot. */
  function note(main, sub) {
    callEl.replaceChildren(main, ...(sub ? [h('small', null, sub)] : []));
    callEl.classList.add('on');
    clearTimeout(callTimer);
    callTimer = setTimeout(() => callEl.classList.remove('on'), 6000);
  }

  function renderDroneHud() {
    const D = drone;
    droneEl.classList.toggle('on', !!D && !D.ended);
    if (!D || D.ended) return;
    const left = Math.max(0, D.battery);
    droneEl.replaceChildren(h('b', null, '🛸 Drone'), h('span', { class: 'bat' }, h('i', { style: { width: `${(100 * left) / S.FOG.DRONE_BATTERY}%` } })), `${left.toFixed(0)} s`,
      h('span', null, h('kbd', null, 'A'), '/', h('kbd', null, 'D'), ' steer · click to send it · ', h('kbd', null, 'Shift'), ' boost · ', h('kbd', null, 'Space'), ' land'));
  }

  /** The wind as you know it: at your gun, aloft (forecast or exact), and what your shells found. */
  function renderMet() {
    if (game?.phase !== 'play' && game?.phase !== 'over') { metEl.style.display = 'none'; return; }
    metEl.style.display = '';
    const M = game.met ?? { exact: true };
    const yaw = deg(cam.yaw);
    const key = JSON.stringify([M, game.wind, Math.round(yaw / 4), game.round]);
    if (metEl.dataset.k === key) return;
    metEl.dataset.k = key;
    const arrow = (w) => (Math.hypot(w.x, w.z) < 0.1 ? h('i', { class: 'ar' }, '·') : h('i', { class: 'ar', style: { transform: `rotate(${deg(Math.atan2(w.x, -w.z)) - yaw}deg)` } }, '↑'));
    const row = (label, w, extra, cls = '') => h('div', { class: `row ${cls}`, title: windWords(w) }, h('span', { class: 'k' }, label), arrow(w), h('b', null, Math.hypot(w.x, w.z) < 0.1 ? 'calm' : Math.hypot(w.x, w.z).toFixed(1)), extra ?? null);
    const rows = [];
    if (M.surface) rows.push(row('At your gun', M.surface, h('span', { class: 'ex' }, '✓')));
    if (M.exact) {
      for (const y of [50, 150, 250, 350]) rows.push(row(`${y} m`, S.windAt(game.wind, y)));
    } else {
      rows.push(row(`Aloft (${S.WIND_REF} m)`, game.wind, h('span', { class: 'fc' }, `±${S.FOG.FORECAST_SPD} ±${S.FOG.FORECAST_ANG}°`)));
    }
    for (const t of M.tele ?? []) rows.push(row(`Shell, rd ${t.round}, ${t.y} m`, t, null, t.round < game.round - 1 ? 'old' : ''));
    const state = !game.fogGame || !M.surface ? h('em', { class: 'ex' }, 'exact') : M.exact ? h('em', { class: 'ex' }, `weather drone · ${M.left} turn${M.left === 1 ? '' : 's'}`) : h('em', { class: 'fc' }, 'forecast');
    metEl.replaceChildren(h('h4', { title: 'The wind is under half as strong near the ground, and turned; it strengthens and veers with height. Heights above the lowest ground on the field.' }, 'Winds', state), ...rows);
  }

  // ---------- the plot: a map of what the computer knows ----------
  const MAPW = 220, MAPN = 110;
  const mapBg = document.createElement('canvas');
  mapBg.width = mapBg.height = MAPN;
  let mapBgAt = -1, mapBgKey = '';
  const toMap = (x) => (x / S.FIELD + 0.5) * MAPW;
  function drawMapBg() {
    const g = mapBg.getContext('2d'), img = g.createImageData(MAPN, MAPN), col = groundGeo.attributes.color.array, G = S.GRID;
    const cell = (px, py) => Math.round((Math.min(MAPN - 1, py) / (MAPN - 1)) * (G - 1)) * G + Math.round((Math.min(MAPN - 1, px) / (MAPN - 1)) * (G - 1));
    // Contours every 15 m on the model, where a pixel's band differs from the next one's.
    const band = (px, py) => Math.floor(Hd[cell(px, py)] / 15);
    for (let py = 0; py < MAPN; py++) for (let px = 0; px < MAPN; px++) {
      const k = cell(px, py), i = k % G, j = (k - i) / G;
      const dx = Hd[j * G + Math.max(0, i - 1)] - Hd[j * G + Math.min(G - 1, i + 1)], dz = Hd[Math.max(0, j - 1) * G + i] - Hd[Math.min(G - 1, j + 1) * G + i];
      const shade = clamp(0.85 + (dx + dz) * 0.06, 0.35, 1.4), m = maskS[k];
      const line = band(px, py) !== band(px + 1, py) || band(px, py) !== band(px, py + 1) ? 1 : 0;
      const real = [0, 1, 2].map((q) => 255 * Math.min(1, col[k * 3 + q] ** (1 / 2.2) * shade));
      const model = [16 * shade + line * 30, 42 * shade + line * 60, 52 * shade + line * 66];
      img.data.set([0, 1, 2].map((q) => model[q] + (real[q] - model[q]) * m).concat(255), (py * MAPN + px) * 4);
    }
    g.putImageData(img, 0, 0);
  }
  function drawMap(now) {
    if (!H || (game?.phase !== 'play' && game?.phase !== 'over')) { mapEl.style.display = 'none'; return; }
    mapEl.style.display = '';
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (mapCv.width !== MAPW * dpr) { mapCv.width = mapCv.height = MAPW * dpr; }
    const key = `${groundKey}|${applied}`;
    if (key !== mapBgKey || (surveyChanged > mapBgAt && now - mapBgAt > 400)) { mapBgKey = key; mapBgAt = now; drawMapBg(); }
    const g = mapCv.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.imageSmoothingEnabled = true;
    g.drawImage(mapBg, 0, 0, MAPW, MAPW);
    // Range rings round my gun, every 250 m.
    const mi = mine(), my = game.players[mi];
    if (my?.x != null && my.alive) {
      g.strokeStyle = 'rgba(255,230,170,0.18)'; g.lineWidth = 1;
      for (let r = 250; r <= 1250; r += 250) { g.beginPath(); g.arc(toMap(my.x), toMap(my.z), (r / S.FIELD) * MAPW, 0, Math.PI * 2); g.stroke(); }
    }
    // Rough fixes from muzzle flashes.
    game.players.forEach((p, i) => {
      if (!p.flash) return;
      g.save();
      g.setLineDash([4, 3]);
      g.strokeStyle = colorOf(p, i); g.globalAlpha = p.flash.stale ? 0.35 : 0.9; g.lineWidth = 1.5;
      g.beginPath(); g.arc(toMap(p.flash.x), toMap(p.flash.z), (p.flash.r / S.FIELD) * MAPW, 0, Math.PI * 2); g.stroke();
      g.restore();
    });
    // The guns I know of.
    game.players.forEach((p, i) => {
      if (p.x == null || p.hidden) return;
      const x = toMap(p.x), z = toMap(p.z);
      g.globalAlpha = p.stale ? 0.5 : 1;
      g.fillStyle = colorOf(p, i);
      g.strokeStyle = i === mi ? '#fff' : '#000';
      g.lineWidth = i === mi ? 2 : 1;
      g.beginPath(); g.arc(x, z, i === mi ? 5 : 4, 0, Math.PI * 2);
      if (p.stale) g.stroke(); else { g.fill(); g.stroke(); }
      if (!p.alive) { g.strokeStyle = '#000'; g.beginPath(); g.moveTo(x - 4, z - 4); g.lineTo(x + 4, z + 4); g.moveTo(x + 4, z - 4); g.lineTo(x - 4, z + 4); g.stroke(); }
      if (game.phase === 'play' && game.turn === i && p.alive && !p.stale) { g.strokeStyle = `rgba(255,210,122,${0.5 + 0.4 * Math.sin(now / 250)})`; g.lineWidth = 1.5; g.beginPath(); g.arc(x, z, 8, 0, Math.PI * 2); g.stroke(); }
      g.globalAlpha = 1;
    });
    // My drone and where it's been; theirs if it's about.
    if (drone) {
      const P = drone.path;
      g.strokeStyle = 'rgba(106,216,255,0.8)'; g.lineWidth = 1.5;
      g.beginPath();
      for (let i = 0; i + 1 < P.length; i += 2) (i ? g.lineTo : g.moveTo).call(g, toMap(P[i]), toMap(P[i + 1]));
      g.lineTo(toMap(drone.pos.x), toMap(drone.pos.z));
      g.stroke();
      if (drone.wp) { g.strokeStyle = '#6ad8ff'; g.beginPath(); g.arc(toMap(drone.wp.x), toMap(drone.wp.z), 4, 0, Math.PI * 2); g.stroke(); }
      mapArrow(g, drone.pos.x, drone.pos.z, drone.heading, '#6ad8ff');
    }
    if (ghost) mapArrow(g, ghost.root.position.x, ghost.root.position.z, -deg(ghost.root.rotation.y), '#ff5a4a');
    // Where the camera is, and which way it looks.
    const cx = toMap(camera.position.x), cz = toMap(camera.position.z), yaw = cam.yaw;
    g.fillStyle = 'rgba(255,255,255,0.18)';
    g.beginPath(); g.moveTo(cx, cz);
    g.arc(cx, cz, 26, yaw - Math.PI / 2 - 0.45, yaw - Math.PI / 2 + 0.45);
    g.closePath(); g.fill();
    g.fillStyle = '#cfe9ef'; g.font = '700 10px system-ui, sans-serif'; g.textAlign = 'right';
    g.fillText('N ↑', MAPW - 6, 13);
  }
  function mapArrow(g, x, z, heading, color) {
    g.save();
    g.translate(toMap(x), toMap(z));
    g.rotate(rad(heading));
    g.fillStyle = color; g.strokeStyle = '#000'; g.lineWidth = 1;
    g.beginPath(); g.moveTo(0, -6); g.lineTo(4, 4); g.lineTo(0, 2); g.lineTo(-4, 4); g.closePath(); g.fill(); g.stroke();
    g.restore();
  }
  mapCv.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    root.focus();
    const r = mapCv.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width - 0.5) * S.FIELD, z = ((e.clientY - r.top) / r.height - 0.5) * S.FIELD;
    if (drone && !drone.ended) { drone.wp = V().set(x, 0, z); return; }
    camMode = 'free';
    cam.target.set(x, Hd ? S.heightAt(Hd, x, z) + 4 : 0, z);
    cam.dist = Math.min(cam.dist, 320);
  });

  let turnLeftAt = 0, turnLeft = null;
  function renderTop() {
    if (game?.phase !== 'play' && game?.phase !== 'over') { topEl.style.display = 'none'; return; }
    topEl.style.display = '';
    const cur = game.players[game.turn];
    const left = turnLeft == null ? null : Math.max(0, Math.round(turnLeft - (performance.now() - turnLeftAt) / 1000));
    // The wind at the gun (mine, measured there; otherwise at about gun height).
    const my = game.players[mine()];
    const gw = game.met?.surface ?? S.windAt(game.wind, (my?.y ?? 40) + S.PIVOT);
    const ws = Math.hypot(gw.x, gw.z);
    // The arrow points where the wind blows, as seen from the camera.
    const wb = deg(Math.atan2(gw.x, -gw.z));
    const rel = wb - deg(cam.yaw);
    const who = game.phase === 'over' ? 'Game over' : flying ? `${nameOf(flying.msg.by)} fired` : cur ? (cur.uid === me ? 'Your turn' : `${nameOf(cur.uid)}'s turn${game.droneUp === 'scout' ? ' · drone up' : ''}`) : '';
    const key = `${who}|${left}|${ws.toFixed(1)}|${Math.round(rel / 5)}|${game.round}`;
    if (topEl.dataset.k === key) return;
    topEl.dataset.k = key;
    topEl.replaceChildren(...[
      h('span', null, S.KIND_NAMES[game.kind] ?? '', ` · round ${game.round}`),
      h('b', null, who),
      left != null && game.phase === 'play' && !flying ? h('span', null, `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`) : null,
      game.fogGame ? h('span', { title: 'Fog of war: find them before you can shell them' }, '🌫 fog') : null,
      h('span', { class: 'art-wind', title: 'Wind at the gun: it pushes shells this way (m/s²). It\'s stronger, and turned, higher up: see Winds.' }, 'Wind',
        h('i', { style: { transform: `rotate(${rel}deg)` } }, ws < 0.15 ? '·' : '↑'), ws < 0.15 ? 'calm' : ws.toFixed(1))].filter(Boolean));
  }

  function renderSide() {
    if (game?.phase !== 'play' && game?.phase !== 'over') { sideEl.replaceChildren(); return; }
    sideEl.replaceChildren(...game.players.map((p, i) => h('div', { class: `art-p${game.turn === i && game.phase === 'play' ? ' turn' : ''}${p.alive ? '' : ' dead'}` },
      h('div', { class: 'art-p-name' }, h('span', { class: 'sw', style: { background: colorOf(p, i) } }), nameOf(p.uid) + (p.uid === me ? ' (you)' : ''),
        h('em', null, p.alive ? `${p.hp}` : 'destroyed')),
      h('div', { class: 'art-hp' }, h('i', { style: { width: `${(100 * p.hp) / S.TANK_HP}%` } })),
      p.uid === 0 ? null : h('div', { class: 'art-ammo', title: S.arsenalOf(p).map((w) => S.WEAPONS[w].name).join(', ') },
        `${S.arsenalOf(p).length} weapon${S.arsenalOf(p).length === 1 ? '' : 's'}${p.lab ? ` · lab: ${LAB_NAMES[Math.min(p.lab, LAB_NAMES.length - 1)]}` : ''}`,
        p.kills ? ` · ${p.kills} kill${p.kills > 1 ? 's' : ''}` : '', game.fogGame && p.uid === me ? ` · drones ${p.drones ?? 0}, weather ${p.weather ?? 0}` : ''),
      fogLine(p))));
  }
  /** What I know of where someone is. */
  function fogLine(p) {
    if (!game.fogGame || p.uid === me || !p.alive || game.phase !== 'play') return null;
    if (p.hidden) return h('div', { class: 'art-fogline warn' }, p.flash ? `Muzzle flash: ±${p.flash.r} m${p.flash.stale ? ', moved since' : ''}` : 'Position unknown');
    if (p.stale) return h('div', { class: 'art-fogline warn' }, `Last seen round ${p.seen}, moved since`);
    if (p.seen != null && p.seen < game.round) return h('div', { class: 'art-fogline' }, `Seen round ${p.seen}`);
    return h('div', { class: 'art-fogline' }, 'In sight');
  }

  // ---------- the aiming wheels ----------
  // Each setting is a knurled thumbwheel with detents. Drag it (the surface follows your hand,
  // and a flick spins on), scroll it, or press the buttons either side (Shift: ten at a time); the
  // keys work it too. Every detent clicks.
  const DIALS = {
    bearing: { label: 'Bearing', tick: 0.2, lo: 0, hi: 360, wrap: true, int: 3, dec: 1, unit: '°' },
    elevation: { label: 'Elevation', tick: 0.1, lo: 0, hi: 89, int: 2, dec: 1, unit: '°' },
    power: { label: 'Power', tick: 0.2, lo: 5, hi: 100, int: 3, dec: 1, unit: '%' },
  };
  const PX_PER_TICK = 7;
  const dials = {};
  const mod = (a, n) => ((a % n) + n) % n;
  /** Turn a wheel n detents (negative: down). */
  function turnDial(key, n, fromKeys = false) {
    if (!n || !myTurn()) return;
    const D = DIALS[key], d = dials[key];
    const from = Math.round(aim[key] / D.tick);
    let to = from + n, end = false;
    if (!D.wrap) {
      const lo = Math.round(D.lo / D.tick), hi = Math.round(D.hi / D.tick);
      if (to < lo) { to = lo; end = true; }
      if (to > hi) { to = hi; end = true; }
    }
    if (to !== from) {
      setAim({ [key]: Math.round(to * D.tick * 1000) / 1000 }, fromKeys);
      // A click a detent, but no faster than the ear can take them; every tenth is heavier.
      const now = performance.now();
      let major = false;
      for (let k = Math.min(from, to) + 1; k <= Math.max(from, to); k++) if (mod(k, 10) === 0) { major = true; break; }
      if (now - d.clicked > 22 || major) { d.clicked = now; sfx.tick(key, major); }
    }
    if (end) { if (!d.atEnd) sfx.stop(); d.atEnd = true; d.spin = 0; } else d.atEnd = false;
  }
  /** Press and hold: once, then again and again, faster. */
  function holdRepeat(btn, fn) {
    let timer = 0;
    const stop = () => { clearTimeout(timer); timer = 0; };
    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      root.focus();
      const big = e.shiftKey;
      fn(big);
      let k = 0;
      const again = () => { fn(big); k++; timer = setTimeout(again, Math.max(22, 110 * 0.9 ** k)); };
      timer = setTimeout(again, 340);
    });
    for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) btn.addEventListener(ev, stop);
  }
  function makeDial(key) {
    const D = DIALS[key];
    const cv = h('canvas', { class: 'art-dial', title: `${D.label}: drag, scroll or flick it` });
    const d = dials[key] = { cv, shown: aim[key], spin: 0, acc: 0, vel: 0, drag: null, clicked: 0, atEnd: false, drawn: '' };
    cv.addEventListener('pointerdown', (e) => {
      if (!myTurn()) return;
      e.preventDefault();
      root.focus();
      cv.setPointerCapture(e.pointerId);
      d.drag = { x: e.clientX, t: performance.now() };
      d.spin = 0; d.acc = 0; d.vel = 0;
    });
    cv.addEventListener('pointermove', (e) => {
      if (!d.drag) return;
      const now = performance.now(), dx = e.clientX - d.drag.x, dt = Math.max(1, now - d.drag.t) / 1000;
      d.drag.x = e.clientX; d.drag.t = now;
      // Drag left brings the higher numbers under the mark: the wheel follows the hand.
      const ticks = -dx / PX_PER_TICK;
      d.vel = d.vel * 0.6 + (ticks / dt) * 0.4;
      d.acc += ticks;
      const n = Math.trunc(d.acc);
      if (n) { d.acc -= n; turnDial(key, n); }
    });
    const up = () => {
      if (!d.drag) return;
      // A flick spins on, slowing down, clicking as it goes.
      if (Math.abs(d.vel) > 14 && performance.now() - d.drag.t < 70) d.spin = clamp(d.vel, -500, 500);
      d.drag = null;
    };
    cv.addEventListener('pointerup', up);
    cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', (e) => {
      e.preventDefault();
      const dy = e.deltaY || e.deltaX;
      if (dy) turnDial(key, (dy < 0 ? 1 : -1) * (e.shiftKey ? 10 : 1));
    }, { passive: false });
    const btn = (dir, txt) => { const b = h('button', { class: 'art-knob', title: `${dir < 0 ? 'Down' : 'Up'} a notch (Shift: ten)` }, txt); holdRepeat(b, (big) => turnDial(key, dir * (big ? 10 : 1))); return b; };
    return h('div', { class: 'art-dialrow' }, h('label', null, D.label), btn(-1, '‹'), cv, btn(1, '›'));
  }
  function stepDials(dt) {
    for (const [key, d] of Object.entries(dials)) {
      if (d.spin) {
        d.spin *= Math.exp(-dt * 2.6);
        d.acc += d.spin * dt;
        const n = Math.trunc(d.acc);
        if (n) { d.acc -= n; turnDial(key, n); }
        if (Math.abs(d.spin) < 3) d.spin = 0;
      }
      // The drum and the counter run to the value, quick but not instant.
      const D = DIALS[key];
      let diff = aim[key] - d.shown;
      if (D.wrap) diff = mod(diff + 180, 360) - 180;
      d.shown = Math.abs(diff) < 1e-4 ? aim[key] : d.shown + diff * (1 - Math.exp(-dt * 24));
      if (D.wrap) d.shown = mod(d.shown, 360);
      const key2 = `${d.shown.toFixed(4)}|${myTurn()}`;
      if (key2 !== d.drawn && root.offsetParent !== null) { d.drawn = key2; drawDial(key); }
    }
  }
  const DW = 236, DH = 40, DRUM = 156;
  function drawDial(key) {
    const D = DIALS[key], d = dials[key], cv = d.cv;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (cv.width !== DW * dpr) { cv.width = DW * dpr; cv.height = DH * dpr; cv.style.width = `${DW}px`; cv.style.height = `${DH}px`; }
    const g = cv.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, DW, DH);
    const on = myTurn();
    // The housing, and the drum showing through its window.
    g.fillStyle = '#0c0b09';
    g.beginPath(); g.roundRect(0, 0, DRUM, DH, 6); g.fill();
    const x0 = 3, x1 = DRUM - 3, y0 = 3, y1 = DH - 3, cx = (x0 + x1) / 2, cy = DH / 2, R = (x1 - x0) / 2;
    g.save();
    g.beginPath(); g.roundRect(x0, y0, x1 - x0, y1 - y0, 4); g.clip();
    const metal = g.createLinearGradient(0, y0, 0, y1);
    metal.addColorStop(0, on ? '#6d6853' : '#4a473b'); metal.addColorStop(0.45, on ? '#b8b096' : '#77725f'); metal.addColorStop(1, on ? '#4b4738' : '#34322a');
    g.fillStyle = metal;
    g.fillRect(x0, y0, x1 - x0, y1 - y0);
    // Ribs and figures, on a cylinder: bunched up and dimmer towards the edges.
    const A = 0.085, u = d.shown / D.tick;
    const lo = Math.round(D.lo / D.tick), hi = Math.round(D.hi / D.tick);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    for (let n = Math.ceil(u - Math.PI / 2 / A); n <= Math.floor(u + Math.PI / 2 / A); n++) {
      const th = (n - u) * A, c = Math.cos(th), x = cx + R * Math.sin(th);
      const out = !D.wrap && (n < lo || n > hi);
      const major = mod(n, 10) === 0, mid = mod(n, 5) === 0;
      const len = major ? 9 : mid ? 7 : 4.5;
      for (const [dx, col, w] of [[0, `rgba(10,8,4,${0.85 * c})`, Math.max(0.6, 1.7 * c)], [1.1 * c, `rgba(255,246,220,${0.35 * c})`, Math.max(0.4, 0.9 * c)]]) {
        g.strokeStyle = col; g.lineWidth = w;
        g.beginPath();
        g.moveTo(x + dx, y0); g.lineTo(x + dx, y0 + len);
        g.moveTo(x + dx, y1 - len); g.lineTo(x + dx, y1);
        g.stroke();
      }
      if (major && c > 0.3 && !out) {
        const v = D.wrap ? mod(n * D.tick, 360) : n * D.tick;
        g.save();
        g.translate(x, cy + 0.5);
        g.scale(c, 1);
        g.font = '700 11px ui-monospace, Consolas, monospace';
        g.fillStyle = `rgba(255,248,228,${0.35 * c})`;
        g.fillText(String(Math.round(v)), 0.8, 0.8);
        g.fillStyle = `rgba(18,14,6,${0.92 * c})`;
        g.fillText(String(Math.round(v)), 0, 0);
        g.restore();
      }
    }
    // Past the ends of its travel: a dark stop.
    if (!D.wrap) {
      for (const [lim, side] of [[lo - 0.5, -1], [hi + 0.5, 1]]) {
        const th = (lim - u) * A;
        if (Math.abs(th) >= Math.PI / 2) { if (Math.sign(th) !== side) continue; }
        const x = Math.abs(th) >= Math.PI / 2 ? (side < 0 ? x0 : x1) : cx + R * Math.sin(th);
        g.fillStyle = 'rgba(0,0,0,0.55)';
        if (side < 0) g.fillRect(x0, y0, x - x0, y1 - y0); else g.fillRect(x, y0, x1 - x, y1 - y0);
      }
    }
    // Shade it round, and a glint along the top.
    const round = g.createLinearGradient(x0, 0, x1, 0);
    round.addColorStop(0, 'rgba(0,0,0,0.85)'); round.addColorStop(0.22, 'rgba(0,0,0,0.05)'); round.addColorStop(0.5, 'rgba(255,255,255,0.06)'); round.addColorStop(0.78, 'rgba(0,0,0,0.05)'); round.addColorStop(1, 'rgba(0,0,0,0.85)');
    g.fillStyle = round;
    g.fillRect(x0, y0, x1 - x0, y1 - y0);
    g.restore();
    // The index mark.
    g.fillStyle = on ? '#ffb43c' : '#7a6a4a';
    g.beginPath(); g.moveTo(cx - 5, 0); g.lineTo(cx + 5, 0); g.lineTo(cx, 7); g.fill();
    g.beginPath(); g.moveTo(cx - 5, DH); g.lineTo(cx + 5, DH); g.lineTo(cx, DH - 7); g.fill();
    g.fillStyle = on ? 'rgba(255,170,50,0.75)' : 'rgba(120,100,70,0.5)';
    g.fillRect(cx - 0.5, 6, 1, DH - 12);
    drawCounter(g, DRUM + 7, D, d.shown, on);
  }
  /** An odometer: a drum per digit, the last one rolling, each rolling over when the next one down does. */
  function drawCounter(g, x, D, value, on) {
    const cw = 12, ch = 24, top = (DH - ch) / 2, places = D.int + D.dec;
    let u = Math.max(0, value) * 10 ** D.dec;
    if (D.wrap) u = mod(u, 360 * 10 ** D.dec);
    g.font = '700 16px ui-monospace, Consolas, monospace';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    let cx = x;
    for (let i = places - 1; i >= 0; i--) {
      const P = 10 ** i, lower = mod(u, P), f = lower > P - 1 ? lower - (P - 1) : 0;
      const dig = Math.floor(u / P + 1e-6) % 10;
      g.save();
      g.beginPath(); g.roundRect(cx, top, cw, ch, 2); g.clip();
      const bg = g.createLinearGradient(0, top, 0, top + ch);
      bg.addColorStop(0, '#000'); bg.addColorStop(0.5, '#23211c'); bg.addColorStop(1, '#000');
      g.fillStyle = bg;
      g.fillRect(cx, top, cw, ch);
      g.fillStyle = on ? '#f4ead0' : '#a39a86';
      g.fillText(String(dig), cx + cw / 2, top + ch / 2 + 1 - f * ch);
      g.fillText(String((dig + 1) % 10), cx + cw / 2, top + ch / 2 + 1 + (1 - f) * ch);
      g.restore();
      cx += cw + 1;
      if (i === D.dec && D.dec) { g.fillStyle = on ? '#ffb43c' : '#7a6a4a'; g.fillRect(cx, top + ch - 5, 2.5, 2.5); cx += 4; }
    }
    g.fillStyle = on ? '#cbbb8f' : '#7a7260';
    g.font = '700 13px system-ui, sans-serif';
    g.textAlign = 'left';
    g.fillText(D.unit, cx + 2, top + ch / 2);
  }
  const wpBtns = {};
  const fireBtn = h('button', { class: 'art-fire', onclick: () => fire() }, 'FIRE');
  const aimBox = h('div', { class: 'art-dials' }, makeDial('bearing'), makeDial('elevation'), makeDial('power'));
  const wpBox = h('div', { class: 'art-wps' });
  let wpKey = '', newWeapon = null;
  const pickWeapon = (w) => { if (aim.weapon !== w) sfx.latch(); setAim({ weapon: w }); root.focus(); };
  // The weapon card: what a weapon does, its tier, and how it measures up, over its button.
  const cardEl = h('div', { class: 'art-wcard' });
  let cardTimer = 0;
  const TOP = { radius: 115, damage: 100, crater: 34 };
  function weaponCard(w) {
    const W = S.WEAPONS[w], T = S.TIERS[W.tier ?? 0];
    const bar = (label, f, val) => [h('span', null, label), h('span', { class: 'bar' }, h('i', { style: { width: `${Math.round(clamp(f, 0.03, 1) * 100)}%`, background: T.color } })), h('span', null, val)];
    const n = W.split ?? 1;
    const tags = [
      W.split && `Splits into ${W.split}`, W.fuse && 'Proximity fuse', W.bounce && 'Bounces once', W.seek && `Homes in (${W.seek} m)`,
      W.flare && `Lights ${W.flare} m round`, W.core && `Lethal within ${W.core} m`, W.nuke && 'Nuclear', (W.windK ?? 1) < 1 && `Wind ×${W.windK}`,
    ].filter(Boolean);
    cardEl.style.borderColor = T.color;
    cardEl.replaceChildren(
      h('div', { class: 'tier', style: { color: T.color } }, T.name),
      h('b', null, W.name),
      h('p', null, W.blurb),
      h('div', { class: 'st' },
        ...bar('Blast', Math.sqrt(W.radius / TOP.radius), `${W.radius} m${n > 1 ? ` ×${n}` : ''}`),
        ...bar('Damage', W.damage / TOP.damage, `${W.damage}${n > 1 ? ` ×${n}` : ''}`),
        ...bar('Crater', Math.sqrt(W.crater / TOP.crater), `${W.crater} m deep`),
        ...bar('Speed', (W.speed ?? 1) / 1.6, `×${W.speed ?? 1}`)),
      tags.length ? h('div', { class: 'tags' }, ...tags.map((t) => h('span', null, t))) : null);
  }
  function showCard(w, btn, ms = 0) {
    weaponCard(w);
    clearTimeout(cardTimer);
    const r = root.getBoundingClientRect(), b = btn.getBoundingClientRect();
    cardEl.style.left = `${clamp(b.left - r.left, 8, r.width - 308)}px`;
    cardEl.style.bottom = `${r.bottom - b.top + 10}px`;
    cardEl.classList.add('on');
    if (ms) cardTimer = setTimeout(hideCard, ms);
  }
  function hideCard() { clearTimeout(cardTimer); cardEl.classList.remove('on'); }
  root.append(cardEl);
  const moveBtn = h('button', { class: 'art-small', title: `Move your gun up to ${S.MOVE_RANGE} m, then fire (R). ${S.MOVES} a game, once a turn.`, onclick: () => togglePick() });
  const droneBtn = h('button', { class: 'art-small', title: `Fly a scout drone (G): it maps the ground under it and finds guns. ${S.FOG.DRONES} a game; one drone a turn, and you still fire.`, onclick: () => (drone && !drone.ended ? endDroneFlight(true) : launchDrone()) });
  const wxBtn = h('button', { class: 'art-small', title: `Send up a weather drone (B): the exact winds aloft for ${S.FOG.WEATHER_TURNS} of your turns. ${S.FOG.WEATHER} a game; one drone a turn.`, onclick: () => launchWeather() });
  const researchBtn = h('button', { class: 'art-small', title: 'Spend this turn in the lab instead of firing: you find a random weapon you haven\'t got (some are much better than others). Your lab grows with each one.', onclick: () => doResearch() });
  const flyingMineNow = () => !!drone && !drone.ended;
  const sideBtns = h('div', { class: 'art-wps' },
    researchBtn, moveBtn, droneBtn, wxBtn,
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
    // The weapons I've got (keys 1-9, 0), in the order found.
    const arsenal = S.arsenalOf(p);
    if (!arsenal.includes(aim.weapon)) aim.weapon = 'shell';
    const key = arsenal.join();
    if (key !== wpKey) {
      wpKey = key;
      for (const k of Object.keys(wpBtns)) delete wpBtns[k];
      wpBox.replaceChildren(...arsenal.map((w, i) => (wpBtns[w] = h('button', {
        class: `art-wp${w === newWeapon ? ' new' : ''}`, style: { borderLeftColor: S.TIERS[S.WEAPONS[w].tier ?? 0].color }, onclick: () => pickWeapon(w),
        onmouseenter: (e) => showCard(w, e.currentTarget), onmouseleave: () => hideCard(),
      }, `${i < 10 ? `${(i + 1) % 10} ` : ''}${S.WEAPONS[w].name}`))));
      wpBox.classList.toggle('grid', arsenal.length > 5);
    }
    for (const w of arsenal) wpBtns[w].classList.toggle('on', aim.weapon === w);
    researchBtn.disabled = !mineNow || flyingMineNow() || arsenal.length >= S.WEAPON_IDS.length;
    researchBtn.textContent = arsenal.length >= S.WEAPON_IDS.length ? 'Research: all found' : 'Research (T)';
    for (const d of Object.values(dials)) d.drawn = '';
    const left = p.moves ?? S.MOVES;
    moveBtn.disabled = !canMove() || !!drone;
    moveBtn.textContent = picking ? 'Cancel move' : `Relocate (${left})`;
    droneBtn.style.display = wxBtn.style.display = game.fogGame ? '' : 'none';
    const flyingMine = !!drone && !drone.ended;
    droneBtn.disabled = !flyingMine && (!canDrone() || !(p.drones > 0));
    droneBtn.textContent = flyingMine ? 'Land drone' : `Scout drone (${p.drones ?? 0})`;
    wxBtn.disabled = !canDrone() || !(p.weather > 0);
    wxBtn.textContent = `Weather drone (${p.weather ?? 0})`;
    fireBtn.disabled = !mineNow || flyingMine;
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
      fogToggle(inIt),
      h('div', { class: 'art-btns' },
        inIt ? h('button', { class: 'art-btn', onclick: () => send({ t: 'start' }) }, joined.length === 1 ? 'Start practice' : `Start (${joined.length} guns)`) : h('button', { class: 'art-btn', onclick: () => send({ t: 'join' }) }, 'Join'),
        inIt ? h('button', { class: 'art-btn alt', onclick: () => send({ t: 'leave' }) }, 'Leave') : null),
      h('div', { class: 'art-keys' }, 'Aim with ←/→ (bearing), ↑/↓ (elevation), Q/E (power); hold Shift for ten at a time. 1–4 pick a weapon, Space fires, R relocates. With fog: G flies a scout drone (A/D steer, click to send it, Shift boost, Space lands), B sends up a weather drone. Drag to look around, right-drag to move, wheel to zoom; C goes behind your barrel, V to the overview; click the plot to look somewhere.')));
  }

  function fogToggle(inIt) {
    const box = h('input', { type: 'checkbox' });
    box.checked = game?.fog !== false;
    box.disabled = !inIt;
    box.addEventListener('change', () => send({ t: 'fog', on: box.checked }));
    return h('label', { class: 'art-fog' }, box, h('span', null, 'Fog of war',
      h('small', null, 'You don\'t know where they are. Your computer has only a rough model of the ground: fly scout drones to map it and find guns, read your shells\' telemetry, watch for muzzle flashes, and send up a weather drone for the winds aloft.')));
  }

  function renderAll() { renderTop(); renderSide(); renderAimPanel(); renderPanel(); renderMet(); }

  // ---------- talking to the server ----------
  function send(op) {
    root.focus();
    return ctx.send(op).catch((e) => toast(e?.message ?? String(e), 'error'));
  }
  function fire() {
    if (!myTurn() || (drone && !drone.ended)) return;
    if (picking) endPick();
    const p = game.players[mine()];
    if (!S.arsenalOf(p).includes(aim.weapon)) aim.weapon = 'shell';
    aiming = false;
    send({ t: 'fire', weapon: aim.weapon, bearing: aim.bearing, elevation: aim.elevation, power: aim.power });
  }
  function doResearch() {
    if (!myTurn() || flyingMineNow()) return;
    if (picking) endPick();
    send({ t: 'research' });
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
      // The survey: new circles from the server (mine, drawn already, change nothing); at the
      // end of a game, or once I'm out, the whole field comes into view.
      if (fogOn && !st.scan) { fogOn = false; scanAll(); }
      else if (st.scan && (!fogOn || st.scan.length < scanDone)) { fogOn = true; scanDone = 0; maskT.fill(0); maskS.fill(0); for (const c of st.scan) scanCircle(c[0], c[1], c[2], true); scanDone = st.scan.length; paintGround(); }
      else if (st.scan) { for (const c of st.scan.slice(scanDone)) scanCircle(c[0], c[1], c[2]); scanDone = st.scan.length; }
    }
    syncTanks(true);
    setWind();
    const i = mine();
    const nowMine = st.phase === 'play' && st.players[st.turn]?.uid === me;
    if (nowMine && !wasMyTurn && st.players[i]?.aim) {
      // My turn: start from where I left the gun.
      Object.assign(aim, st.players[i].aim);
      aiming = false;
      if (!flying) camMode = 'aim';
      sfx.chime();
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
    } else if (op.t === 'moved') {
      if (op.hidden) note(`${nameOf(op.state.players[op.k]?.uid)} has relocated`, 'Where you last had them is out of date.');
      else warp(op.k, op.from, op.to);
      if (busy()) { if (flying) flying.msg.state = op.state; else shots.at(-1).state = op.state; } else applyState(op.state);
      if (tanks[op.k] && !op.hidden) tanks[op.k].appear = -0.35;
      if (op.k === mine()) { camMode = 'aim'; }
    } else if (op.t === 'contact') {
      // My drone's found a gun.
      const p = game?.players?.[op.k];
      if (!p) return;
      Object.assign(p, { x: op.x, y: op.y, z: op.z, hidden: false, stale: false, seen: game.round });
      delete p.flash;
      syncTanks(false);
      contactPing(p, op.k);
      if (drone) drone.found += 1;
      note(`Contact: ${nameOf(p.uid)}'s gun`, `${Math.round(Math.hypot(op.x - (game.players[mine()]?.x ?? 0), op.z - (game.players[mine()]?.z ?? 0)))} m from yours`);
      renderSide();
    } else if (op.t === 'buzz') {
      onBuzz(op);
    } else if (op.t === 'researched') {
      const who = op.state.players[op.k], W = S.WEAPONS[op.weapon];
      if (who?.uid === me) { newWeapon = op.weapon; aim.weapon = op.weapon; }
      const T = S.TIERS[W.tier ?? 0];
      note(h('span', null, who?.uid === me ? 'Research: ' : `${nameOf(who?.uid)} researched: `, h('span', { style: { color: T.color, fontWeight: 700 } }, `${W.name} (${T.name})`), (W.tier ?? 0) >= 3 ? '!' : ''), W.blurb);
      if (busy()) { if (flying) flying.msg.state = op.state; else shots.at(-1).state = op.state; } else applyState(op.state);
      if (tanks[op.k]?.group.visible) labBurst(tanks[op.k]);
      sfx.research((W.tier ?? 0) >= 3);
    }
  });
  ctx.onEphemeral((data, from) => {
    if (data?.t !== 'aim' || !game || from === me) return;
    const i = game.players.findIndex((p) => p.uid === from);
    if (i < 0 || !tanks[i] || game.turn !== i || flying || game.players[i].hidden || game.players[i].stale) return;
    const b = Number(data.b), e = Number(data.e);
    if (Number.isFinite(b) && Number.isFinite(e)) tanks[i].want = { bearing: b, elevation: clamp(e, 0, 89) };
  });

  // ---------- keys ----------
  const held = new Map();     // key -> how long it's been held, and part-detents owed
  const KEY_DIAL = { ArrowLeft: ['bearing', -1], a: ['bearing', -1], ArrowRight: ['bearing', 1], d: ['bearing', 1], ArrowUp: ['elevation', 1], w: ['elevation', 1], ArrowDown: ['elevation', -1], s: ['elevation', -1], e: ['power', 1], q: ['power', -1] };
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
      if (!held.has(k)) {
        held.set(k, { t: 0, acc: 0 });
        const [key, dir] = KEY_DIAL[k];
        if (!drone) turnDial(key, dir * (e.shiftKey ? 10 : 1), true);
      }
      return;
    }
    if (!root.contains(document.activeElement)) return;
    if (drone && !drone.ended && (k === ' ' || k === 'Escape' || k === 'g')) { e.preventDefault(); endDroneFlight(true); }
    else if (k === ' ') { e.preventDefault(); fire(); }
    else if (k === 'Escape' && picking) { e.preventDefault(); endPick(); }
    else if (k === 'g') launchDrone();
    else if (k === 'b') launchWeather();
    else if (k === 't') doResearch();
    else if (k === 'r') togglePick();
    else if (k === 'Tab' || k === 'f') { e.preventDefault(); cycleFlightCam(e.shiftKey ? -1 : 1); }
    else if (k === 'c') camMode = mine() >= 0 && game?.phase === 'play' ? 'aim' : 'overview';
    else if (k === 'v') camMode = 'overview';
    else {
      const n = '1234567890'.indexOf(k);
      const w = n >= 0 && mine() >= 0 ? S.arsenalOf(game.players[mine()])[n] : null;
      if (w && myTurn()) { pickWeapon(w); if (wpBtns[w]) showCard(w, wpBtns[w], 3000); }
    }
  };
  const onKeyUp = (e) => { held.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key); };
  window.addEventListener('keydown', onKey);
  window.addEventListener('keyup', onKeyUp);
  const onBlur = () => held.clear();
  window.addEventListener('blur', onBlur);

  // Held keys: one detent, a pause, then faster and faster (Shift: ten at a time).
  function keysAim(dt, big) {
    if (!held.size || !myTurn() || drone) return;
    for (const [k, st] of held) {
      st.t += dt;
      if (st.t < 0.3) continue;
      st.acc += (10 + 70 * Math.min(1, (st.t - 0.3) / 1.6)) * dt;
      const n = Math.floor(st.acc);
      if (!n) continue;
      st.acc -= n;
      const [key, dir] = KEY_DIAL[k];
      turnDial(key, dir * n * (big ? 10 : 1), true);
    }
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
    stepDials(dt);
    stepGuide(now);
    stepSurvey(dt);
    stepLabs(dt, now);
    stepDrone(dt, now);
    stepGhost(dt, now);
    if (surveyChanged && now - (frame.propsAt ?? 0) > 500) { frame.propsAt = now; showProps(); }
    if (now - (frame.mapAt ?? 0) > 100) { frame.mapAt = now; drawMap(now); }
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
    if (now - hudAt > 250) { hudAt = now; renderTop(); renderMet(); }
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
      if (drone && !drone.ended) endDroneFlight(true);
      rotorSound(false);
      rotorBuzz(null);
      actx?.close().catch(() => {});
      scene.traverse((o) => { o.geometry?.dispose?.(); if (o.material) [].concat(o.material).forEach((m) => { m.map?.dispose?.(); m.dispose?.(); }); });
      renderer.dispose();
      root.remove();
    },
  };
}
