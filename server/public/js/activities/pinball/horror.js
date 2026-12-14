import { standardFrame } from '../pinballEngine.js';

/**
 * THE HOLLOW HOUSE: a haunted house on a stormy night.
 * Layout: the Cellar trapdoor in the middle (a scoop that only opens when it's lit: otherwise the
 * ball rolls over its hatch), the Planchette (a magnet) above it, a ghost drifting in a figure of
 * eight round the upper playfield (it's not solid: pass through it), five Coffin drop targets on a
 * diagonal on the left, the Attic ramp from the upper left round to the right inlane, the Hallway
 * orbit round the left (past the Creak spinner) that drops onto a third flipper on the right wall,
 * three Seal standups, and three candle bumpers.
 * Gimmicks: Lights Out (the table goes black but for a torch round each ball), Possession (the
 * Planchette grabs the ball, shakes it and throws it somewhere), lightning that lights the room,
 * the trapdoor.
 */

const cellarOpen = (G) => (G.modeLit && !G.run) || G.wizardLit || G.superLit || G.multiball || !!G.run?.def.shots.includes('scoop:cellar');

export default {
  id: 'horror',
  name: 'The Hollow House',
  blurb: 'A haunted house on a stormy night: a trapdoor cellar, a possessed planchette that grabs the ball, a ghost to chase, five coffins, and Lights Out, where you only see what your torch shows.',
  howTo: 'Clear the Coffins or the three Seals to open the Cellar trapdoor, then sink the ball in it to start a mode. Pass through the ghost three times to light the lock on the Attic ramp.',
  ready: 'DO NOT GO IN',
  dmd: '#7dff7a',
  voice: { wave: 'sawtooth', pitch: 0.55 },
  pal: {
    apron: '#141c1a',
    font: 'Georgia, serif',
    wall: '#8fa39a', wallGlow: 'rgba(120,255,160,0.12)', sling: ['rgba(120,0,0,0.35)', '#b3261e'], post: '#c9c3a8',
    bumper: ['#fff3c4', '#e8d9a8', '#5a4a30'], scoop: '#5a4a30',
    drop: '#6b4a2b', standup: '#9be37a', lane: '#9be37a', mode: '#b3261e', ramp: 'rgba(90,110,100,0.35)', rampRail: 'rgba(200,210,190,0.8)',
    orbit: 'rgba(140,160,150,0.28)', flipper: ['#e9e6da', '#5c0d0d', '#9be37a'], spinner: '#c9c3a8', save: '#9be37a', kick: '#bfe6ff',
    magnet: '#5c0d0d', magnetOn: '#ff2a2a', ball: ['#e6e6e6', '#3d4440'], ballGlow: 'rgba(160,255,170,0.5)',
  },
  arrows: [
    { key: 'orbit:hall', x: 60, y: 600 },
    { key: 'bank:coffins', x: 152, y: 492, a: -2.7 },
    { key: 'ramp:attic', x: 152, y: 345, a: -1.85 },
    { key: 'mover:ghost', x: 250, y: 318 },
    { key: 'scoop:cellar', x: 250, y: 562 },
    { key: 'group:seals', x: 372, y: 530, a: 0 },
  ],
  build(B) {
    standardFrame(B);
    B.flipper(448, 420, -1, { len: 60, r0: 10, r1: 5, rest: 0.55, up: -0.35 });
    B.wall([[466, 390], [442, 412]], { e: 0.3 }); // keeps the ball off the pivot
    B.magnet('planchette', 250, 400, 26);
    B.mover('ghost', { cx: 250, cy: 235, rx: 110, ry: 42, period: 9, fig: true, r: 18, kind: 'ghost' });
    B.scoop('cellar', 250, 520, [0, 300], { jitter: 480, open: cellarOpen });
    B.rail('attic', 'ramp', [[130, 300], [110, 230], [105, 160], [140, 100], [210, 70], [290, 70], [360, 95], [410, 140], [440, 220], [444, 330], [440, 460], [434, 560], [420, 640], [400, 690]], { r: 26 });
    B.dropBank('coffins', [88, 400], [132, 520], 5);
    B.bumper(0, 300, 140, 20); B.bumper(1, 370, 135, 20); B.bumper(2, 340, 198, 20);
    for (const [y0, y1] of [[488, 512], [516, 540], [544, 568]]) B.standup('seals', 404, y0, 404, y1);
    B.spinner('creak', 37, 553, 90, 553);
    B.rail('hall', 'orbit', [[56, 540], [54, 300], [70, 170], [130, 80], [200, 45], [267, 38], [340, 48], [400, 90], [436, 160], [446, 260], [440, 330]]);
    B.label('COFFINS', 85, 470, { rot: 1.2, color: '#8c6a45' });
    B.label('SEALS', 383, 528, { rot: Math.PI / 2, color: '#9be37a' });
    B.label('CELLAR', 250, 552, { color: '#8c6a45' });
  },
  rules: {
    ranks: ['Trespasser', 'Skeptic', 'Night Watch', 'Medium', 'Ghost Hunter', 'Exorcist', 'Survivor', 'Final Girl'],
    modeWord: 'NIGHTMARE', modeScoop: 'scoop:cellar', modeScoopName: 'Cellar trapdoor',
    lightModeOn: ['bankdone:coffins', 'groupdone:seals'], lightModeHow: 'Clear the Coffins or the three Seals to open the Cellar trapdoor.',
    lockShot: 'ramp:attic', lockName: 'Attic', lightLockOn: ['ghost3'], lockHow: 'shoot the Attic ramp.', lightLockHow: 'Pass through the ghost three times to light the lock.',
    multiball: 'Night of Screams', jackpotShots: ['ramp:attic', 'orbit:hall', 'scoop:cellar', 'mover:ghost'],
    skillLanes: null, kickback: ['L'], kickOn: ['bankdone:coffins'], kickName: 'Holy water', saveName: 'Not yet',
    wizard: { name: 'Until Dawn', intro: 'SURVIVE THE NIGHT' },
    modes: [
      { id: 'seance', name: 'Séance', goal: 'pass through the ghost', shots: ['mover:ghost'], need: 4, time: 50, intro: 'IS ANYONE THERE?' },
      { id: 'lightsout', name: 'Lights Out', goal: 'the Attic, the Hallway or the Cellar, in the dark (double points)', shots: ['ramp:attic', 'orbit:hall', 'scoop:cellar'], need: 4, time: 40, gim: 'dark', x: 2, intro: 'WHO TURNED OFF THE LIGHTS' },
      { id: 'cellar', name: 'The Cellar', goal: 'sink the ball through the trapdoor', shots: ['scoop:cellar'], need: 3, time: 50, intro: 'SOMETHING DOWN THERE' },
      { id: 'possession', name: 'Possession', goal: 'shoot the Attic and the Hallway while the Planchette grabs the ball', shots: ['ramp:attic', 'orbit:hall'], need: 4, time: 45, gim: 'magnet', intro: 'IT HAS YOU' },
      { id: 'coffins', name: 'Coffin Nails', goal: 'knock down Coffins', shots: ['bank:coffins'], need: 10, time: 45, value: 9000, intro: 'NAIL THEM SHUT' },
    ],
  },
  hooks: {
    init(api) { Object.assign(api.G.gim, { ghosts: 0, bolt: -10, nextBolt: 6 + Math.random() * 8 }); },
    hit(api, kind, id) {
      const G = api.G;
      if (kind === 'mover' && id === 'ghost') {
        G.gim.ghosts++;
        if (G.gim.ghosts % 3 === 0) api.event('ghost3');
        else if (!G.run) api.say('BOO', `${3 - (G.gim.ghosts % 3)} MORE`, 900);
      } else if (kind === 'magnet') api.say('POSSESSED', '', 1000);
    },
    tick(api) {
      const G = api.G;
      if (G.now > G.gim.nextBolt) { G.gim.bolt = G.now; G.gim.nextBolt = G.now + 7 + Math.random() * 14; api.sound('thunder'); }
    },
    view(api) { const G = api.G; return { bolt: Math.max(0, Math.round((1 - (G.now - G.gim.bolt) * 2.5) * 10)), cel: cellarOpen(G) ? 1 : 0 }; },
    status(api) { return `Ghost sightings: ${api.G.gim.ghosts}. The Cellar trapdoor is ${cellarOpen(api.G) ? 'open' : 'shut'}.`; },
    statusKey(api) { return `${api.G.gim.ghosts}|${cellarOpen(api.G)}`; },
  },
  art(a) {
    const bg = a.createLinearGradient(0, 0, 0, 960);
    bg.addColorStop(0, '#0a1616'); bg.addColorStop(0.45, '#12201d'); bg.addColorStop(1, '#060a09');
    a.fillStyle = bg; a.fillRect(0, 0, 520, 960);
    let seed = 9; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    // Moon behind torn clouds.
    const moon = a.createRadialGradient(118, 130, 5, 118, 130, 120); moon.addColorStop(0, 'rgba(230,240,220,0.5)'); moon.addColorStop(0.3, 'rgba(200,220,200,0.14)'); moon.addColorStop(1, 'rgba(0,0,0,0)');
    a.fillStyle = moon; a.fillRect(0, 0, 520, 400);
    a.fillStyle = 'rgba(228,238,218,0.7)'; a.beginPath(); a.arc(118, 130, 28, 0, Math.PI * 2); a.fill();
    a.fillStyle = 'rgba(20,32,30,0.85)';
    for (const [x, y, w] of [[60, 150, 90], [150, 112, 70], [210, 70, 120]]) { a.beginPath(); a.ellipse(x, y, w * 0.6, 10, -0.05, 0, Math.PI * 2); a.fill(); }
    // The house: a turret on the right, the main block, the porch.
    const WALL = '#1b2723', TRIM = '#3e5249';
    const siding = (x, y, w, h) => {
      a.fillStyle = WALL; a.fillRect(x, y, w, h);
      a.strokeStyle = 'rgba(0,0,0,0.35)'; a.lineWidth = 1;
      for (let yy = y + 8; yy < y + h; yy += 8) { a.beginPath(); a.moveTo(x, yy); a.lineTo(x + w, yy); a.stroke(); }
      a.strokeStyle = TRIM; a.lineWidth = 3; a.strokeRect(x, y, w, h);
    };
    // Main block and its gable.
    siding(70, 262, 360, 330);
    a.fillStyle = '#0d1412'; a.beginPath(); a.moveTo(50, 270); a.lineTo(200, 160); a.lineTo(300, 160); a.lineTo(450, 270); a.closePath(); a.fill();
    a.strokeStyle = TRIM; a.lineWidth = 3; a.stroke();
    a.strokeStyle = 'rgba(0,0,0,0.5)'; a.lineWidth = 1;
    for (let k = 0; k < 12; k++) { const y = 170 + k * 9; a.beginPath(); a.moveTo(200 - (y - 160) * 1.36, y); a.lineTo(300 + (y - 160) * 1.36, y); a.stroke(); }
    // The turret, its window lit by the candles inside.
    siding(272, 96, 140, 170);
    a.fillStyle = '#0d1412'; a.beginPath(); a.moveTo(262, 100); a.lineTo(342, 26); a.lineTo(422, 100); a.closePath(); a.fill();
    a.strokeStyle = TRIM; a.lineWidth = 3; a.stroke();
    a.save();
    a.beginPath(); a.moveTo(284, 236); a.lineTo(284, 140); a.quadraticCurveTo(342, 92, 400, 140); a.lineTo(400, 236); a.closePath();
    const lit = a.createRadialGradient(340, 168, 10, 340, 168, 90); lit.addColorStop(0, 'rgba(255,214,130,0.75)'); lit.addColorStop(1, 'rgba(120,70,20,0.55)');
    a.fillStyle = lit; a.fill();
    a.strokeStyle = '#2a1c10'; a.lineWidth = 3; a.stroke();
    a.restore();
    // A candelabra's iron arms joining the three candles.
    a.strokeStyle = 'rgba(40,28,16,0.9)'; a.lineWidth = 3;
    a.beginPath(); a.moveTo(340, 226); a.lineTo(340, 198); a.moveTo(300, 140); a.quadraticCurveTo(310, 176, 340, 180); a.quadraticCurveTo(360, 176, 370, 135); a.stroke();
    // Upstairs hall where the ghost walks: a row of dark windows.
    for (const x of [92, 138, 184]) {
      a.fillStyle = 'rgba(160,220,150,0.16)'; a.fillRect(x, 200, 26, 36);
      a.strokeStyle = TRIM; a.lineWidth = 2; a.strokeRect(x, 200, 26, 36);
      a.beginPath(); a.moveTo(x + 13, 200); a.lineTo(x + 13, 236); a.moveTo(x, 218); a.lineTo(x + 26, 218); a.stroke();
    }
    // The parlour window: the spirit board on its table, lit green.
    a.save();
    a.beginPath(); a.roundRect(170, 330, 160, 120, 6);
    const parlour = a.createRadialGradient(250, 395, 10, 250, 395, 110); parlour.addColorStop(0, 'rgba(150,230,140,0.45)'); parlour.addColorStop(1, 'rgba(30,60,40,0.7)');
    a.fillStyle = parlour; a.fill();
    a.strokeStyle = TRIM; a.lineWidth = 4; a.stroke();
    a.fillStyle = '#5a4630'; a.beginPath(); a.roundRect(196, 362, 108, 74, 10); a.fill();
    a.strokeStyle = '#2a1c10'; a.lineWidth = 2; a.stroke();
    a.fillStyle = '#2a1c10'; a.font = 'bold 9px Georgia, serif'; a.textAlign = 'center';
    const letters = 'ABCDEFGHIJKLM';
    for (let i = 0; i < letters.length; i++) { const ang = Math.PI * (1.12 + 0.76 * i / (letters.length - 1)); a.fillText(letters[i], 250 + Math.cos(ang) * 44, 412 + Math.sin(ang) * 36); }
    a.beginPath(); a.arc(212, 376, 6, 0, Math.PI * 2); a.stroke();
    a.beginPath(); a.arc(288, 376, 6, -1.2, 1.9); a.stroke();
    a.fillText('GOODBYE', 250, 430);
    a.restore();
    // The front door frame round the trapdoor, and the porch.
    a.fillStyle = '#0a0f0d'; a.beginPath(); a.moveTo(218, 566); a.lineTo(218, 488); a.quadraticCurveTo(250, 456, 282, 488); a.lineTo(282, 566); a.closePath(); a.fill();
    a.strokeStyle = '#5a4630'; a.lineWidth = 4; a.stroke();
    a.fillStyle = '#2a1f16'; a.fillRect(60, 586, 380, 14);
    for (const x of [80, 150, 350, 420]) { a.fillStyle = '#3e5249'; a.fillRect(x - 4, 540, 8, 48); }
    a.fillStyle = 'rgba(0,0,0,0.5)'; a.fillRect(60, 598, 380, 3);
    // Coffins stacked by the left wall, behind the drop targets.
    for (let i = 0; i < 5; i++) {
      const t = (i + 0.5) / 5, x = 88 + 44 * t - 16, y = 400 + 120 * t;
      a.save(); a.translate(x, y); a.rotate(-0.35);
      a.fillStyle = '#3a2618'; a.beginPath(); a.moveTo(-6, -12); a.lineTo(6, -12); a.lineTo(9, -4); a.lineTo(5, 12); a.lineTo(-5, 12); a.lineTo(-9, -4); a.closePath(); a.fill();
      a.strokeStyle = '#8c6a45'; a.lineWidth = 1; a.stroke();
      a.restore();
    }
    // Wax seals on the right.
    for (const y of [500, 528, 556]) { a.fillStyle = 'rgba(155,227,122,0.25)'; a.beginPath(); a.arc(428, y, 9, 0, Math.PI * 2); a.fill(); a.strokeStyle = 'rgba(155,227,122,0.6)'; a.lineWidth = 1.2; a.stroke(); }
    // Lawn: graves, dead trees, the path to the door.
    a.fillStyle = '#0c1411'; a.fillRect(40, 600, 440, 360);
    a.fillStyle = 'rgba(90,75,55,0.35)'; a.beginPath(); a.moveTo(232, 600); a.lineTo(268, 600); a.lineTo(300, 900); a.lineTo(200, 900); a.closePath(); a.fill();
    for (const [x, y, s] of [[110, 660, 0.9], [150, 700, 0.7], [380, 650, 0.85], [350, 700, 0.7]]) {
      a.save(); a.translate(x, y); a.scale(s, s); a.fillStyle = 'rgba(110,120,112,0.5)';
      a.beginPath(); a.moveTo(-12, 18); a.lineTo(-12, -4); a.arc(0, -4, 12, Math.PI, 0); a.lineTo(12, 18); a.fill();
      a.fillStyle = 'rgba(0,0,0,0.45)'; a.fillRect(-6, -2, 12, 2); a.fillRect(-6, 4, 12, 2);
      a.restore();
    }
    const tree = (x, y, s) => {
      a.save(); a.translate(x, y); a.scale(s, s); a.strokeStyle = 'rgba(4,7,6,0.95)'; a.lineCap = 'round';
      const br = (len, w) => { if (len < 6) return; a.lineWidth = w; a.beginPath(); a.moveTo(0, 0); a.lineTo(0, -len); a.stroke(); a.save(); a.translate(0, -len); for (const d of [-0.5, 0.45]) { a.save(); a.rotate(d); br(len * 0.68, w * 0.65); a.restore(); } a.restore(); };
      br(60, 6); a.restore();
    };
    tree(70, 720, 1); tree(436, 700, 0.9);
    for (let i = 0; i < 40; i++) { a.fillStyle = `rgba(160,220,150,${0.05 + rnd() * 0.1})`; a.fillRect(40 + rnd() * 440, 610 + rnd() * 300, 1.5, 4); }
    a.save(); a.textAlign = 'center';
    a.font = 'bold 20px Georgia, serif'; a.shadowColor = '#b3261e'; a.shadowBlur = 14; a.fillStyle = '#d9d2bd';
    a.fillText('HOLLOW HOUSE', 250, 772);
    a.font = 'bold 11px Georgia, serif'; a.fillText('THE', 250, 750);
    a.shadowBlur = 0; a.font = 'italic 12px Georgia, serif'; a.fillStyle = '#9be37a'; a.fillText('nobody leaves before dawn', 250, 790);
    a.restore();
  },
  drawBumper(g, b, f, t) {
    // A fat church candle in its iron cup.
    const r = b.r;
    g.save(); g.translate(b.x, b.y);
    g.fillStyle = '#2a2418'; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#8c8470'; g.lineWidth = 2; g.stroke();
    const wax = g.createRadialGradient(-r * 0.2, -r * 0.2, 1, 0, 0, r * 0.72);
    wax.addColorStop(0, f > 0 ? '#ffffff' : '#fff6dc'); wax.addColorStop(1, '#cfc29a');
    g.fillStyle = wax; g.beginPath(); g.arc(0, 0, r * 0.7, 0, Math.PI * 2); g.fill();
    for (let k = 0; k < 5; k++) { const ang = k * 1.3 + 0.4; g.fillStyle = '#efe4c0'; g.beginPath(); g.ellipse(Math.cos(ang) * r * 0.66, Math.sin(ang) * r * 0.66, 3, 5, ang, 0, Math.PI * 2); g.fill(); }
    const fr = r * (0.95 + f * 0.8);
    const fl = g.createRadialGradient(0, -2, 0, 0, -2, fr);
    fl.addColorStop(0, 'rgba(255,240,180,0.9)'); fl.addColorStop(1, 'rgba(255,160,40,0)');
    g.fillStyle = fl; g.beginPath(); g.arc(0, -2, fr, 0, Math.PI * 2); g.fill();
    const sway = Math.sin((t ?? 0) * 7 + b.x) * 1.5;
    g.fillStyle = '#ffcc55'; g.beginPath(); g.moveTo(-3.5, 0); g.quadraticCurveTo(-3 + sway, -9, sway, -12); g.quadraticCurveTo(3 + sway, -9, 3.5, 0); g.closePath(); g.fill();
    g.fillStyle = '#fff6d0'; g.beginPath(); g.ellipse(0, -3, 1.6, 3.4, 0, 0, Math.PI * 2); g.fill();
    g.restore();
  },
  drawMover(g, m, x, y, hit, t) {
    // A sheet ghost, see-through.
    g.save(); g.translate(x, y); g.globalAlpha = 0.45 + 0.25 * Math.sin(t * 3) + hit * 0.4;
    g.fillStyle = '#e6fff0'; g.shadowColor = '#9be37a'; g.shadowBlur = 18;
    g.beginPath(); g.moveTo(-16, 16); g.lineTo(-16, -2); g.arc(0, -2, 16, Math.PI, 0); g.lineTo(16, 16);
    for (let k = 0; k < 4; k++) g.quadraticCurveTo(12 - k * 8, 22 + Math.sin(t * 6 + k) * 3, 8 - k * 8, 16);
    g.fill(); g.shadowBlur = 0;
    g.fillStyle = '#0b1413'; g.beginPath(); g.ellipse(-6, -4, 3, 5, 0, 0, Math.PI * 2); g.ellipse(6, -4, 3, 5, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(0, 6, 3, 4, 0, 0, Math.PI * 2); g.fill();
    g.restore();
  },
  drawUnderBalls(g, v, t) {
    // The planchette, and the trapdoor's hatch when shut.
    g.save(); g.translate(250, 400);
    g.fillStyle = 'rgba(232,214,170,0.75)';
    g.beginPath(); g.moveTo(0, -24); g.quadraticCurveTo(24, -6, 14, 20); g.lineTo(-14, 20); g.quadraticCurveTo(-24, -6, 0, -24); g.fill();
    g.strokeStyle = 'rgba(30,20,10,0.6)'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 6, 0, Math.PI * 2); g.stroke();
    g.restore();
    if (!v.ex?.cel) {
      g.save(); g.translate(250, 520);
      g.fillStyle = '#4a3420'; g.fillRect(-21, -21, 42, 42);
      g.strokeStyle = '#2a1c10'; g.lineWidth = 2;
      for (let k = -14; k <= 14; k += 14) { g.beginPath(); g.moveTo(k, -21); g.lineTo(k, 21); g.stroke(); }
      g.fillStyle = '#8c8c8c'; g.fillRect(-4, -3, 8, 6);
      g.restore();
    } else {
      g.save(); g.strokeStyle = `rgba(155,227,122,${0.5 + 0.4 * Math.sin(t * 7)})`; g.lineWidth = 3;
      g.beginPath(); g.arc(250, 520, 24, 0, Math.PI * 2); g.stroke(); g.restore();
    }
  },
  drawTop(g, v, t) {
    // Fog, and lightning.
    g.save();
    for (let i = 0; i < 3; i++) {
      const x = ((t * (12 + i * 7) + i * 200) % 760) - 240;
      const fog = g.createRadialGradient(x + 120, 620 + i * 90, 10, x + 120, 620 + i * 90, 160);
      fog.addColorStop(0, 'rgba(190,220,200,0.10)'); fog.addColorStop(1, 'rgba(190,220,200,0)');
      g.fillStyle = fog; g.fillRect(0, 0, 520, 960);
    }
    const b = (v.ex?.bolt ?? 0) / 10;
    if (b > 0) { g.fillStyle = `rgba(230,240,255,${b * 0.55})`; g.fillRect(0, 0, 520, 960); }
    g.restore();
  },
};
