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
    bg.addColorStop(0, '#0b1413'); bg.addColorStop(0.5, '#101d1a'); bg.addColorStop(1, '#070b0a');
    a.fillStyle = bg; a.fillRect(0, 0, 520, 960);
    // Moon and clouds.
    const moon = a.createRadialGradient(140, 150, 5, 140, 150, 90); moon.addColorStop(0, 'rgba(230,240,220,0.5)'); moon.addColorStop(0.3, 'rgba(200,220,200,0.15)'); moon.addColorStop(1, 'rgba(0,0,0,0)');
    a.fillStyle = moon; a.fillRect(0, 0, 520, 400);
    a.fillStyle = 'rgba(225,235,215,0.55)'; a.beginPath(); a.arc(140, 150, 26, 0, Math.PI * 2); a.fill();
    // The house.
    a.save(); a.fillStyle = 'rgba(3,6,5,0.9)';
    a.beginPath();
    a.moveTo(150, 690); a.lineTo(150, 600); a.lineTo(185, 565); a.lineTo(185, 530); a.lineTo(200, 530); a.lineTo(200, 552); a.lineTo(250, 505); a.lineTo(300, 552); a.lineTo(300, 520); a.lineTo(330, 490); a.lineTo(360, 520); a.lineTo(360, 690);
    a.fill();
    a.fillStyle = 'rgba(200,255,150,0.35)';
    for (const [x, y] of [[180, 620], [215, 620], [285, 620], [320, 600], [330, 640]]) a.fillRect(x, y, 12, 16);
    a.restore();
    // Dead trees.
    const tree = (x, y, s) => {
      a.save(); a.translate(x, y); a.scale(s, s); a.strokeStyle = 'rgba(5,8,7,0.9)'; a.lineCap = 'round';
      const br = (len, ang, w) => { if (len < 6) return; a.lineWidth = w; a.beginPath(); a.moveTo(0, 0); a.lineTo(0, -len); a.stroke(); a.save(); a.translate(0, -len); for (const d of [-0.5, 0.45]) { a.save(); a.rotate(d + ang * 0.1); br(len * 0.68, ang, w * 0.65); a.restore(); } a.restore(); };
      br(60, 0, 6); a.restore();
    };
    tree(80, 700, 1); tree(430, 690, 0.9);
    // Floorboards near the drain.
    a.strokeStyle = 'rgba(80,60,40,0.4)'; a.lineWidth = 1;
    for (let y = 820; y < 960; y += 14) { a.beginPath(); a.moveTo(60, y); a.lineTo(440, y); a.stroke(); }
    a.save(); a.textAlign = 'center';
    a.font = 'bold 20px Georgia, serif'; a.shadowColor = '#b3261e'; a.shadowBlur = 14; a.fillStyle = '#d9d2bd';
    a.fillText('HOLLOW HOUSE', 250, 742);
    a.font = 'bold 11px Georgia, serif'; a.fillText('THE', 250, 718);
    a.shadowBlur = 0; a.font = 'italic 12px Georgia, serif'; a.fillStyle = '#9be37a'; a.fillText('nobody leaves before dawn', 250, 760);
    a.restore();
  },
  drawBumper(g, b, f) {
    // A fat candle.
    g.save(); g.translate(b.x, b.y);
    g.fillStyle = '#2a2418'; g.beginPath(); g.arc(0, 0, b.r, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#c9c3a8'; g.lineWidth = 2; g.stroke();
    g.fillStyle = f > 0 ? '#ffffff' : '#e9e2c6'; g.beginPath(); g.arc(0, 0, b.r * 0.6, 0, Math.PI * 2); g.fill();
    const fl = g.createRadialGradient(0, -2, 0, 0, -2, b.r * (1 + f));
    fl.addColorStop(0, 'rgba(255,240,180,0.9)'); fl.addColorStop(1, 'rgba(255,160,40,0)');
    g.fillStyle = fl; g.beginPath(); g.arc(0, -2, b.r * (1 + f), 0, Math.PI * 2); g.fill();
    g.fillStyle = '#ffcc55'; g.beginPath(); g.ellipse(0, -3, 3, 6, 0, 0, Math.PI * 2); g.fill();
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
    g.fillStyle = 'rgba(200,180,140,0.35)';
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
