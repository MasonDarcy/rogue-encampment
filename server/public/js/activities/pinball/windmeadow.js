import { standardFrame, topLanes } from '../pinballEngine.js';

/**
 * WINDMEADOW: a hand-painted summer meadow under big clouds (an original pastoral fantasy).
 * Layout: the Airship ramp, the longest on any table, sweeps from the right all the way round
 * the top and down to the left inlane; the Breeze orbit runs round the left past the Windmill
 * (a spinner whose sails turn as the ball goes through); the forest Shrine scoop sits up the
 * left; a wind spirit (a soft, drifting bumper) wanders the middle; three mushroom bumpers on the
 * right; five acorn standups (three left, two right); S-K-Y top lanes.
 * Gimmicks: Ride the Wind (gusts push the ball sideways), Summer Rain (rain on the table, the
 * ball rolls slower in the wet), flowers that bloom in the meadow as you finish things, and the
 * Windmill: thirty turns of its sails light the lock.
 */

const BLOOMS = [[150, 640], [196, 676], [330, 650], [290, 690], [120, 690], [380, 690], [228, 640], [352, 615], [170, 600], [320, 600], [250, 690], [96, 640]];

export default {
  id: 'windmeadow',
  name: 'Windmeadow',
  blurb: 'A painted summer meadow under big clouds: ride the Airship ramp over everything, turn the Windmill, chase the wind spirit, and play through gusts of wind and summer rain while flowers bloom.',
  howTo: 'Roll S-K-Y or collect all five acorns to light the Shrine, then shoot it to start a mode. Turn the Windmill thirty times to light the lock on the Airship ramp.',
  ready: 'A FINE DAY',
  dmd: '#9fe3ff',
  voice: { wave: 'triangle', pitch: 1.25 },
  pal: {
    apron: '#3d6b3a',
    font: 'Georgia, serif',
    wall: '#fff7e6', wallGlow: 'rgba(255,255,255,0.18)', sling: ['rgba(255,170,120,0.35)', '#ff8a5c'], post: '#ffd166',
    divider: '#fff7e6', bumper: ['#ffffff', '#e63946', '#7a1220'], scoop: '#6b4f2a',
    drop: '#c08a4a', standup: '#b5651d', lane: '#ffd166', mode: '#ff8a5c', ramp: 'rgba(255,255,255,0.28)', rampRail: 'rgba(120,80,40,0.85)',
    orbit: 'rgba(255,255,255,0.35)', flipper: ['#fffaf0', '#2a9d8f', '#ffffff'], spinner: '#fff7e6', save: '#2a9d8f', kick: '#ffd166',
    ball: ['#f4f4f4', '#7d8b99'], ballGlow: 'rgba(255,255,255,0.7)', multLit: '#ff8a5c',
  },
  arrows: [
    { key: 'orbit:breeze', x: 60, y: 600 },
    { key: 'group:acorns', x: 128, y: 400, a: Math.PI },
    { key: 'scoop:shrine', x: 168, y: 288, a: -1.95 },
    { key: 'mover:sprite', x: 210, y: 420 },
    { key: 'ramp:airship', x: 332, y: 480, a: -1.47 },
  ],
  build(B) {
    standardFrame(B);
    topLanes(B, 'sky', [175, 225, 275, 325]);
    B.spinner('windmill', 37, 553, 90, 553);
    B.rail('breeze', 'orbit', [[56, 540], [54, 300], [70, 170], [130, 80], [200, 45], [267, 38], [340, 48], [400, 90], [436, 160], [446, 260], [440, 330]]);
    B.rail('airship', 'ramp', [[330, 440], [340, 360], [360, 290], [400, 230], [430, 160], [400, 90], [330, 55], [250, 50], [170, 65], [110, 110], [80, 180], [70, 300], [72, 450], [80, 560], [92, 640], [100, 690]], { color: 'rgba(255,255,255,0.3)' });
    B.scoop('shrine', 150, 240, [200, 260], { jitter: 120 });
    B.bumper(0, 328, 198, 23); B.bumper(1, 394, 240, 23); B.bumper(2, 344, 284, 23);
    B.mover('sprite', { cx: 205, cy: 345, rx: 55, ry: 20, period: 8, r: 15, kind: 'bumper', kick: 300 });
    for (const [y0, y1] of [[360, 382], [388, 410], [416, 438]]) B.standup('acorns', 96, y0, 96, y1);
    for (const [y0, y1] of [[400, 422], [428, 450]]) B.standup('acorns', 404, y0, 404, y1);
    B.label('SHRINE', 150, 272, { color: '#6b4f2a' });
  },
  rules: {
    ranks: ['Traveler', 'Shepherd', 'Kite Flyer', 'Weathervane Keeper', 'Sky Pilot', 'Wind Rider', 'Meadow Guardian', 'Friend of the Wind'],
    modeWord: 'ADVENTURE', modeScoop: 'scoop:shrine', modeScoopName: 'Shrine',
    lightModeOn: ['lanesdone:sky', 'groupdone:acorns'], lightModeHow: 'Roll S-K-Y or collect all five acorns to light the Shrine.',
    lockShot: 'ramp:airship', lockName: 'Airship', lightLockOn: ['windmill30'], lockHow: 'fly the Airship ramp.', lightLockHow: 'Turn the Windmill thirty times to light the lock.',
    multiball: 'Cloud Voyage', jackpotShots: ['ramp:airship', 'orbit:breeze', 'scoop:shrine', 'mover:sprite'],
    skillLanes: 'sky', kickback: ['L'], kickOn: ['groupdone:acorns'], kickName: 'Updraft', saveName: 'Second wind',
    wizard: { name: 'Festival of Lanterns', intro: 'THE WHOLE VALLEY LIGHTS UP' },
    modes: [
      { id: 'acorns', name: 'Acorn Hunt', goal: 'hit the acorns', shots: ['group:acorns'], need: 8, time: 45, intro: 'FILL YOUR POCKETS' },
      { id: 'wind', name: 'Ride the Wind', goal: 'fly the Airship or the Breeze through the gusts', shots: ['ramp:airship', 'orbit:breeze'], need: 4, time: 45, gim: 'wind', intro: 'HOLD ON TO YOUR HAT' },
      { id: 'rain', name: 'Summer Rain', goal: 'the Shrine and the mushrooms in the rain', shots: ['scoop:shrine', 'bumpers'], need: 15, time: 45, gim: 'rain', value: 6000, intro: 'SHELTER UNDER THE TREES' },
      { id: 'windmill', name: 'The Windmill', goal: 'spin the Windmill', shots: ['spinner:windmill'], need: 5, time: 40, intro: 'TURN THE SAILS' },
      { id: 'spirit', name: 'Spirit Chase', goal: 'catch the wind spirit', shots: ['mover:sprite'], need: 5, time: 45, intro: 'AFTER IT!' },
    ],
  },
  hooks: {
    init(api) { Object.assign(api.G.gim, { turns: 0, bloom: 0 }); },
    hit(api, kind, id, ball, n) {
      const gm = api.G.gim;
      if (kind === 'spin') {
        gm.turns += n;
        if (gm.turns >= 30) { gm.turns = 0; api.event('windmill30'); }
      }
    },
    event(api, name) { if (name === 'groupdone:acorns' || name === 'lanesdone:sky') api.G.gim.bloom = Math.min(BLOOMS.length, api.G.gim.bloom + 1); },
    modeEnd(api, m, won) { if (won) api.G.gim.bloom = Math.min(BLOOMS.length, api.G.gim.bloom + 2); },
    view(api) { return { bl: api.G.gim.bloom }; },
    status(api) { return `Windmill ${api.G.gim.turns} / 30. Flowers in bloom: ${api.G.gim.bloom}.`; },
    statusKey(api) { return `${api.G.gim.turns}|${api.G.gim.bloom}`; },
  },
  art(a) {
    // Big summer sky.
    const sky = a.createLinearGradient(0, 0, 0, 600);
    sky.addColorStop(0, '#4fa6e3'); sky.addColorStop(0.6, '#a9dcf5'); sky.addColorStop(1, '#fff1d6');
    a.fillStyle = sky; a.fillRect(0, 0, 520, 600);
    const sun = a.createRadialGradient(430, 90, 10, 430, 90, 160); sun.addColorStop(0, 'rgba(255,250,220,0.95)'); sun.addColorStop(0.2, 'rgba(255,240,190,0.5)'); sun.addColorStop(1, 'rgba(255,240,190,0)');
    a.fillStyle = sun; a.fillRect(250, 0, 270, 300);
    const cloud = (x, y, s) => {
      a.save(); a.translate(x, y); a.scale(s, s);
      a.fillStyle = 'rgba(160,190,225,0.45)';
      for (const [cx, cy, r] of [[0, 8, 40], [38, -10, 46], [80, 4, 38], [110, 20, 28], [-34, 20, 28], [40, 26, 40]]) { a.beginPath(); a.arc(cx, cy, r, 0, Math.PI * 2); a.fill(); }
      a.fillStyle = 'rgba(255,255,255,0.96)';
      for (const [cx, cy, r] of [[0, 0, 40], [38, -18, 46], [80, -4, 38], [110, 14, 28], [-34, 14, 28], [40, 18, 38]]) { a.beginPath(); a.arc(cx, cy, r, 0, Math.PI * 2); a.fill(); }
      a.restore();
    };
    cloud(120, 130, 1.2); cloud(380, 380, 0.8); cloud(70, 400, 0.55);
    // Painted wind: long curls blowing across the sky.
    a.strokeStyle = 'rgba(255,255,255,0.7)'; a.lineWidth = 2.5; a.lineCap = 'round';
    for (const [x, y, s] of [[60, 250, 1], [200, 440, 0.8], [300, 170, 0.7]]) {
      a.save(); a.translate(x, y); a.scale(s, s);
      a.beginPath(); a.moveTo(0, 0); a.bezierCurveTo(60, -20, 120, 20, 170, -4); a.bezierCurveTo(200, -18, 196, -44, 176, -44); a.bezierCurveTo(160, -44, 156, -26, 170, -22); a.stroke();
      a.beginPath(); a.moveTo(20, 16); a.bezierCurveTo(70, 4, 110, 26, 140, 14); a.stroke();
      a.restore();
    }
    // Hills and patchwork fields down to the flippers.
    const hill = (y, c, amp, ph) => {
      a.fillStyle = c; a.beginPath(); a.moveTo(0, 960);
      for (let x = 0; x <= 520; x += 10) a.lineTo(x, y + Math.sin(x / 90 + ph) * amp);
      a.lineTo(520, 960); a.fill();
    };
    hill(520, '#9bd68a', 18, 0); hill(570, '#79c66b', 24, 2);
    const fields = ['#6fbf63', '#8fcf6e', '#a7d36a', '#5daf58', '#c9dc7c'];
    a.save();
    a.beginPath(); a.moveTo(0, 960); for (let x = 0; x <= 520; x += 10) a.lineTo(x, 620 + Math.sin(x / 90 + 4) * 16); a.lineTo(520, 960); a.closePath(); a.clip();
    for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) {
      a.fillStyle = fields[(r * 2 + c * 3) % fields.length];
      a.beginPath();
      const y0 = 600 + r * 62, x0 = -40 + c * 100 + r * 12;
      a.moveTo(x0, y0); a.lineTo(x0 + 100, y0 + 8); a.lineTo(x0 + 112, y0 + 70); a.lineTo(x0 + 10, y0 + 62); a.closePath(); a.fill();
      a.strokeStyle = 'rgba(40,90,40,0.55)'; a.lineWidth = 3; a.stroke();
    }
    a.restore();
    // A cottage and the path to it.
    a.save(); a.translate(370, 560);
    a.fillStyle = 'rgba(0,0,0,0.15)'; a.beginPath(); a.ellipse(4, 10, 40, 6, 0, 0, Math.PI * 2); a.fill();
    a.fillStyle = '#fff3dc'; a.fillRect(-28, -26, 56, 34);
    a.fillStyle = '#c8553d'; a.beginPath(); a.moveTo(-36, -24); a.lineTo(0, -50); a.lineTo(36, -24); a.fill();
    a.fillStyle = '#6b4f2a'; a.fillRect(-6, -10, 12, 18);
    a.fillStyle = '#9fe3ff'; a.fillRect(12, -18, 10, 9); a.fillRect(-22, -18, 10, 9);
    a.fillStyle = '#8a8a8a'; a.fillRect(16, -48, 7, 16);
    a.restore();
    a.strokeStyle = 'rgba(240,220,170,0.85)'; a.lineWidth = 12; a.lineCap = 'round';
    a.beginPath(); a.moveTo(370, 572); a.quadraticCurveTo(300, 640, 250, 700); a.stroke();
    // Wildflowers and grass.
    let seed = 5; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 160; i++) {
      const x = 40 + rnd() * 420, y = 560 + rnd() * 380;
      a.strokeStyle = 'rgba(40,100,40,0.5)'; a.lineWidth = 1; a.beginPath(); a.moveTo(x, y); a.lineTo(x + (rnd() - 0.5) * 6, y - 8); a.stroke();
      if (rnd() < 0.25) { a.fillStyle = ['#fff', '#ffd166', '#ff8fab', '#cdb4ff'][Math.floor(rnd() * 4)]; a.beginPath(); a.arc(x, y - 8, 2, 0, Math.PI * 2); a.fill(); }
    }
    // The fairy ring the mushrooms grow in.
    a.save(); a.translate(356, 241);
    const moss = a.createRadialGradient(0, 0, 20, 0, 0, 86); moss.addColorStop(0, 'rgba(120,190,90,0.85)'); moss.addColorStop(1, 'rgba(70,140,60,0.0)');
    a.fillStyle = moss; a.beginPath(); a.ellipse(0, 0, 90, 82, 0, 0, Math.PI * 2); a.fill();
    for (let k = 0; k < 18; k++) {
      const ang = k * Math.PI / 9, x = Math.cos(ang) * 72, y = Math.sin(ang) * 66;
      a.fillStyle = '#fff3dc'; a.fillRect(x - 1.5, y, 3, 6);
      a.fillStyle = k % 3 ? '#e9c46a' : '#e63946'; a.beginPath(); a.arc(x, y + 1, 5, Math.PI, 0); a.fill();
    }
    a.restore();
    // A little wooden shrine under the trees.
    for (const [x, y, r] of [[106, 222, 28], [196, 212, 26], [150, 190, 30], [92, 272, 22], [204, 262, 18]]) {
      a.fillStyle = 'rgba(30,90,50,0.85)'; a.beginPath(); a.arc(x, y, r, 0, Math.PI * 2); a.fill();
      a.fillStyle = 'rgba(90,170,90,0.5)'; a.beginPath(); a.arc(x - r * 0.3, y - r * 0.3, r * 0.55, 0, Math.PI * 2); a.fill();
    }
    a.fillStyle = '#7a5a34'; a.fillRect(122, 214, 56, 6);
    a.fillStyle = '#5a3f22'; a.beginPath(); a.moveTo(116, 216); a.lineTo(150, 198); a.lineTo(184, 216); a.closePath(); a.fill();
    a.fillStyle = '#7a5a34'; a.fillRect(126, 220, 4, 42); a.fillRect(170, 220, 4, 42);
    // An airship drifting by its ramp.
    a.save(); a.translate(282, 400); a.rotate(-0.08);
    a.fillStyle = 'rgba(60,80,110,0.2)'; a.beginPath(); a.ellipse(10, 40, 46, 8, 0, 0, Math.PI * 2); a.fill();
    const env = a.createLinearGradient(0, -16, 0, 16); env.addColorStop(0, '#fff7e6'); env.addColorStop(1, '#e0c9a0');
    a.fillStyle = env; a.beginPath(); a.ellipse(0, 0, 44, 15, 0, 0, Math.PI * 2); a.fill();
    a.strokeStyle = '#8a6a40'; a.lineWidth = 1.2; a.stroke();
    for (const x of [-22, 0, 22]) { a.beginPath(); a.moveTo(x, -14); a.quadraticCurveTo(x + 3, 0, x, 14); a.stroke(); }
    a.fillStyle = '#c8553d'; a.beginPath(); a.moveTo(-40, -2); a.lineTo(-56, -12); a.lineTo(-56, 10); a.closePath(); a.fill();
    a.fillStyle = '#6b4f2a'; a.fillRect(-12, 16, 24, 8);
    a.beginPath(); a.moveTo(-10, 14); a.lineTo(-12, 16); a.moveTo(10, 14); a.lineTo(12, 16); a.stroke();
    a.restore();
    a.save(); a.textAlign = 'center';
    a.font = 'italic bold 28px Georgia, serif'; a.fillStyle = '#ffffff'; a.shadowColor = 'rgba(40,80,40,0.8)'; a.shadowBlur = 8;
    a.fillText('Windmeadow', 250, 772);
    a.shadowBlur = 0; a.font = 'italic 12px Georgia, serif'; a.fillStyle = '#fff1d6'; a.fillText('where the summer wind lives', 250, 790);
    a.restore();
  },
  drawBumper(g, b, f) {
    // A red-capped mushroom, seen from above.
    const r = b.r;
    g.save(); g.translate(b.x, b.y);
    g.shadowColor = '#ffffff'; g.shadowBlur = 4 + f * 24;
    const cap = g.createRadialGradient(-r * 0.3, -r * 0.35, 2, 0, 0, r);
    cap.addColorStop(0, f > 0 ? '#ffffff' : '#ff6b6b'); cap.addColorStop(0.7, '#e63946'); cap.addColorStop(1, '#8a1622');
    g.fillStyle = cap; g.beginPath(); g.arc(0, 0, r * 0.95, 0, Math.PI * 2); g.fill();
    g.shadowBlur = 0; g.fillStyle = '#fff8ec';
    for (const [x, y, rr] of [[-0.4, -0.35, 0.18], [0.15, -0.55, 0.14], [0.5, -0.1, 0.13], [-0.05, 0.05, 0.12], [-0.5, 0.25, 0.11], [0.3, 0.45, 0.12]]) { g.beginPath(); g.arc(x * r, y * r, rr * r, 0, Math.PI * 2); g.fill(); }
    g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 1.5; g.beginPath(); g.arc(0, 0, r * 0.95, Math.PI * 1.1, Math.PI * 1.6); g.stroke();
    g.restore();
  },
  drawMover(g, m, x, y, hit, t) {
    // The wind spirit: a dandelion puff with a face.
    g.save(); g.translate(x, y);
    g.strokeStyle = `rgba(255,255,255,${0.7 + hit * 0.3})`; g.lineWidth = 1.2;
    for (let k = 0; k < 18; k++) {
      const a = k / 18 * Math.PI * 2 + Math.sin(t * 2) * 0.1, r = 15 + Math.sin(t * 5 + k) * 2;
      g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.arc(Math.cos(a) * r, Math.sin(a) * r, 2, 0, Math.PI * 2); g.fill();
    }
    g.fillStyle = '#fffaf0'; g.shadowColor = '#ffffff'; g.shadowBlur = 10 + hit * 20;
    g.beginPath(); g.arc(0, 0, 8, 0, Math.PI * 2); g.fill(); g.shadowBlur = 0;
    g.fillStyle = '#334'; g.beginPath(); g.arc(-3, -1, 1.4, 0, Math.PI * 2); g.arc(3, -1, 1.4, 0, Math.PI * 2); g.fill();
    g.restore();
  },
  drawSpinner(g, s, a) {
    // The windmill beside its spinner: sails turn with it.
    g.save(); g.translate(70, 505);
    g.fillStyle = '#fff3dc'; g.beginPath(); g.moveTo(-9, 40); g.lineTo(-6, 0); g.lineTo(6, 0); g.lineTo(9, 40); g.fill();
    g.fillStyle = '#c8553d'; g.beginPath(); g.moveTo(-8, 1); g.lineTo(0, -8); g.lineTo(8, 1); g.fill();
    g.rotate(a);
    g.fillStyle = 'rgba(255,255,255,0.9)'; g.strokeStyle = '#6b4f2a'; g.lineWidth = 1;
    for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 2); g.fillRect(2, -3, 22, 6); g.strokeRect(2, -3, 22, 6); }
    g.fillStyle = '#6b4f2a'; g.beginPath(); g.arc(0, 0, 3, 0, Math.PI * 2); g.fill();
    g.restore();
  },
  drawUnderBalls(g, v, t) {
    const n = v.ex?.bl ?? 0;
    BLOOMS.forEach(([x, y], i) => {
      if (i >= n) { g.fillStyle = 'rgba(40,100,40,0.5)'; g.beginPath(); g.arc(x, y, 2.5, 0, Math.PI * 2); g.fill(); return; }
      const col = ['#ff8fab', '#ffd166', '#cdb4ff', '#ffffff'][i % 4];
      g.save(); g.translate(x, y); g.rotate(Math.sin(t + i) * 0.2);
      g.fillStyle = col; for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(Math.cos(k * 1.256) * 5, Math.sin(k * 1.256) * 5, 4, 2.6, k * 1.256, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = '#ffb703'; g.beginPath(); g.arc(0, 0, 2.5, 0, Math.PI * 2); g.fill();
      g.restore();
    });
  },
  drawTop(g, v, t) {
    const wind = v.ex?.wind ?? 0;
    if (wind) {
      g.save(); g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 1.5;
      for (let i = 0; i < 14; i++) {
        const y = (i * 71) % 900 + 30, x = ((t * wind * 0.6 + i * 137) % 600 + 600) % 600 - 40;
        g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.sign(wind) * 20, y - 6, x + Math.sign(wind) * 44, y); g.stroke();
        g.fillStyle = '#8fcf7a'; g.beginPath(); g.ellipse(x + Math.sign(wind) * 50, y + 2, 4, 2, t * 4 + i, 0, Math.PI * 2); g.fill();
      }
      g.restore();
    }
    if (v.ex?.rain) {
      g.save(); g.fillStyle = 'rgba(80,110,140,0.18)'; g.fillRect(0, 0, 520, 960);
      g.strokeStyle = 'rgba(220,235,255,0.55)'; g.lineWidth = 1;
      for (let i = 0; i < 90; i++) {
        const x = (i * 53 + t * 120) % 540 - 10, y = (i * 97 + t * 900) % 980 - 20;
        g.beginPath(); g.moveTo(x, y); g.lineTo(x - 4, y + 14); g.stroke();
      }
      g.restore();
    }
  },
};
