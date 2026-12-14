import { standardFrame, topLanes } from '../pinballEngine.js';

/**
 * STARLANE: deep space. Fly voyages planet to planet through the Wormhole.
 * Layout: three top lanes, three Pulsar bumpers, Comet drop targets (left), Beacon standups
 * (right), the Wormhole scoop in the middle, Hyperspace loops round both sides (the left one
 * past the Comet-tail spinner) and the Launch ramp on the right that brings the ball round to the
 * left inlane.
 */

export default {
  id: 'starlane',
  name: 'Starlane',
  blurb: 'Deep space: fly voyages from planet to planet through the Wormhole. Hyperspace loops, the Launch ramp, Asteroid Storm multiball.',
  howTo: 'Clear the Comets or roll the three top lanes to light the Wormhole, then sink it to fly a voyage. Light the lock with the Beacons and lock three on the Launch ramp for Asteroid Storm.',
  ready: 'READY FOR LAUNCH',
  dmd: '#ff9a2e',
  voice: { wave: 'square', pitch: 1 },
  pal: {
    apron: '#141a3a',
    wall: '#7fe6ff', wallGlow: 'rgba(80,220,255,0.25)', sling: ['rgba(255,80,180,0.18)', '#ff9be0'], post: '#ff7ad9',
    divider: '#c9b8ff', bumper: ['#ffd0ff', '#b23dd6', '#3a0f5c'], bumperRing: '#ffe1ff', scoop: '#6b4cff',
    drop: '#ff8c3c', standup: '#6dff8a', lane: '#5affd2', mode: '#ff4fd8', ramp: 'rgba(120,180,255,0.22)', rampRail: 'rgba(190,230,255,0.85)',
    orbit: 'rgba(120,200,255,0.25)', flipper: ['#f2f4ff', '#ff4f9a', '#7fe6ff'],
  },
  arrows: [
    { key: 'orbit:L', x: 60, y: 600 },
    { key: 'bank:comets', x: 128, y: 470, a: Math.PI },
    { key: 'scoop:worm', x: 250, y: 548 },
    { key: 'ramp:launch', x: 338, y: 478, a: -1.45 },
    { key: 'group:beacons', x: 372, y: 470, a: 0 },
    { key: 'orbit:R', x: 442, y: 600 },
  ],
  build(B) {
    standardFrame(B);
    topLanes(B, 'top', [175, 225, 275, 325]);
    B.bumper(0, 182, 252, 27); B.bumper(1, 318, 252, 27); B.bumper(2, 250, 340, 27);
    for (const [y0, y1] of [[420, 446], [452, 478], [484, 510]]) B.drop('comets', 100, y0, 100, y1);
    for (const [y0, y1] of [[420, 446], [452, 478], [484, 510]]) B.standup('beacons', 400, y0, 400, y1);
    B.scoop('worm', 250, 505, [0, 280], { jitter: 500 });
    B.spinner('tail', 37, 553, 90, 553);
    B.rail('L', 'orbit', [[56, 540], [54, 300], [70, 170], [130, 80], [200, 45], [267, 38], [340, 48], [400, 90], [436, 160], [446, 260], [440, 330]]);
    B.rail('R', 'orbit', [[444, 540], [446, 300], [430, 170], [370, 80], [300, 45], [230, 40], [160, 52], [100, 95], [64, 170], [54, 260], [60, 330]]);
    B.rail('launch', 'ramp', [[345, 440], [360, 340], [395, 250], [420, 180], [400, 110], [340, 80], [260, 90], [180, 120], [120, 170], [85, 250], [75, 380], [80, 520], [92, 620], [100, 690]]);
    B.label('COMETS', 141, 465, { rot: -Math.PI / 2 });
    B.label('BEACONS', 359, 465, { rot: Math.PI / 2 });
    B.label('WORMHOLE', 250, 541);
  },
  rules: {
    ranks: ['Deckhand', 'Pilot', 'Navigator', 'Lieutenant', 'Commander', 'Captain', 'Commodore', 'Admiral', 'Fleet Admiral', 'Star Marshal'],
    modeWord: 'VOYAGE', modeScoop: 'scoop:worm', modeScoopName: 'Wormhole',
    lightModeOn: ['bankdone:comets', 'lanesdone:top'], lightModeHow: 'Clear the Comets or roll the top lanes to light the Wormhole.',
    lockShot: 'ramp:launch', lockName: 'Launch bay', lightLockOn: ['groupdone:beacons'], lockHow: 'shoot the Launch ramp.', lightLockHow: 'Hit all three Beacons to light the lock.',
    multiball: 'Asteroid Storm', jackpotShots: ['ramp:launch', 'orbit:L', 'orbit:R', 'scoop:worm'],
    skillLanes: 'top', kickback: null, saveName: 'Shield',
    wizard: { name: 'Supernova', intro: 'EVERY SHOT IS LIT' },
    modes: [
      { id: 'mercury', name: 'Mercury', goal: 'hit the Pulsars', shots: ['bumpers'], need: 12, time: 40, value: 5000, intro: 'HIT THE PULSARS' },
      { id: 'venus', name: 'Venus', goal: 'shoot the Hyperspace loops', shots: ['orbit:L', 'orbit:R'], need: 3, time: 45, intro: 'SHOOT THE LOOPS' },
      { id: 'mars', name: 'Mars', goal: 'knock down Comets', shots: ['bank:comets'], need: 6, time: 45, value: 10000, intro: 'KNOCK DOWN COMETS' },
      { id: 'jupiter', name: 'Jupiter', goal: 'shoot the Launch ramp', shots: ['ramp:launch'], need: 3, time: 45, intro: 'SHOOT THE RAMP' },
      { id: 'saturn', name: 'Saturn', goal: 'spin the Comet tail', shots: ['spinner:tail'], need: 4, time: 40, intro: 'SPIN THE TAIL' },
      { id: 'neptune', name: 'Neptune', goal: 'hit the Beacons', shots: ['group:beacons'], need: 6, time: 45, intro: 'HIT THE BEACONS' },
      { id: 'pluto', name: 'Pluto', goal: 'any loop, the ramp or the Wormhole', shots: ['ramp:launch', 'orbit:L', 'orbit:R', 'scoop:worm'], need: 5, time: 50, intro: 'EVERY BIG SHOT' },
    ],
  },
  hooks: {},
  art(a) {
    const bg = a.createLinearGradient(0, 0, 0, 960);
    bg.addColorStop(0, '#07051a'); bg.addColorStop(0.5, '#0a0f2e'); bg.addColorStop(1, '#04030c');
    a.fillStyle = bg; a.fillRect(0, 0, 520, 960);
    const glow = (x, y, r, c) => { const g = a.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, c); g.addColorStop(1, 'rgba(0,0,0,0)'); a.fillStyle = g; a.beginPath(); a.arc(x, y, r, 0, Math.PI * 2); a.fill(); };
    glow(110, 260, 260, 'rgba(120,40,170,0.30)'); glow(420, 420, 240, 'rgba(20,110,190,0.22)'); glow(250, 520, 300, 'rgba(160,60,200,0.18)');
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 320; i++) { const x = rnd() * 520, y = rnd() * 960, s = rnd(); a.fillStyle = `rgba(${200 + s * 55},${210 + s * 45},255,${0.15 + s * 0.7})`; a.fillRect(x, y, s > 0.94 ? 2 : 1, s > 0.94 ? 2 : 1); }
    // The galaxy: spiral arms wound round the Wormhole.
    a.save(); a.translate(250, 505); a.scale(1, 0.72);
    for (let arm = 0; arm < 3; arm++) {
      for (let i = 0; i < 260; i++) {
        const t = i / 260, ang = arm * Math.PI * 2 / 3 + t * 5.2, r = 26 + t * 250;
        const jit = (rnd() - 0.5) * (8 + t * 46);
        const x = Math.cos(ang) * r + Math.cos(ang + 1.57) * jit, y = Math.sin(ang) * r + Math.sin(ang + 1.57) * jit;
        const s = rnd();
        a.fillStyle = s < 0.15 ? `rgba(255,170,230,${0.5 - t * 0.35})` : `rgba(170,190,255,${0.45 - t * 0.33})`;
        a.beginPath(); a.arc(x, y, 0.6 + s * 1.8 * (1 - t * 0.5), 0, Math.PI * 2); a.fill();
      }
      a.strokeStyle = 'rgba(150,120,255,0.07)'; a.lineWidth = 26;
      a.beginPath();
      for (let t = 0; t <= 1; t += 0.02) { const ang = arm * Math.PI * 2 / 3 + t * 5.2, r = 26 + t * 250; a.lineTo(Math.cos(ang) * r, Math.sin(ang) * r); }
      a.stroke();
    }
    a.restore();
    // Accretion disc round the Wormhole.
    a.save(); a.translate(250, 505); a.rotate(-0.2);
    for (let i = 5; i >= 0; i--) {
      a.strokeStyle = `rgba(${255 - i * 20},${150 + i * 10},${90 + i * 30},${0.12 + (5 - i) * 0.08})`;
      a.lineWidth = 3 + i * 1.5; a.beginPath(); a.ellipse(0, 0, 34 + i * 7, 12 + i * 2.6, 0, 0, Math.PI * 2); a.stroke();
    }
    a.restore();
    glow(250, 505, 60, 'rgba(255,150,90,0.25)');
    // The sun the planets circle, with their orbits.
    glow(250, 282, 70, 'rgba(255,210,120,0.55)');
    glow(250, 282, 26, 'rgba(255,245,210,0.95)');
    a.strokeStyle = 'rgba(170,210,255,0.28)'; a.lineWidth = 1.2; a.setLineDash([3, 5]);
    for (const [rx, ry] of [[72, 60], [96, 80], [128, 104]]) { a.beginPath(); a.ellipse(250, 282, rx, ry, 0, 0, Math.PI * 2); a.stroke(); }
    a.setLineDash([]);
    // Comets diving into the Comet targets.
    for (const y of [433, 465, 497]) {
      const tail = a.createLinearGradient(30, y - 70, 96, y);
      tail.addColorStop(0, 'rgba(255,140,60,0)'); tail.addColorStop(1, 'rgba(255,190,110,0.55)');
      a.strokeStyle = tail; a.lineWidth = 6; a.lineCap = 'round';
      a.beginPath(); a.moveTo(40, y - 60); a.quadraticCurveTo(70, y - 20, 94, y); a.stroke();
    }
    // The beacon mast: a truss with lights by each Beacon.
    a.strokeStyle = 'rgba(160,190,230,0.55)'; a.lineWidth = 1.5;
    a.beginPath(); a.moveTo(414, 395); a.lineTo(414, 535); a.moveTo(428, 395); a.lineTo(428, 535); a.stroke();
    for (let y = 395; y < 535; y += 14) { a.beginPath(); a.moveTo(414, y); a.lineTo(428, y + 14); a.moveTo(428, y); a.lineTo(414, y + 14); a.stroke(); }
    a.fillStyle = 'rgba(160,190,230,0.6)'; a.fillRect(404, 388, 34, 6); a.fillRect(404, 535, 34, 6);
    // A planet's horizon behind the flippers.
    a.save();
    a.beginPath(); a.arc(250, 1500, 700, 0, Math.PI * 2);
    const hz = a.createLinearGradient(0, 800, 0, 960);
    hz.addColorStop(0, '#2b3f8f'); hz.addColorStop(0.25, '#16205a'); hz.addColorStop(1, '#070a22');
    a.fillStyle = hz; a.fill();
    a.strokeStyle = 'rgba(140,200,255,0.7)'; a.lineWidth = 2; a.stroke();
    a.restore();
    glow(250, 800, 160, 'rgba(110,170,255,0.12)');
    // A small starship heading for the galaxy.
    a.save(); a.translate(250, 655); a.scale(0.9, 0.9);
    a.fillStyle = 'rgba(210,225,255,0.85)';
    a.beginPath(); a.moveTo(0, -26); a.lineTo(9, 4); a.lineTo(30, 18); a.lineTo(8, 16); a.lineTo(5, 24); a.lineTo(-5, 24); a.lineTo(-8, 16); a.lineTo(-30, 18); a.lineTo(-9, 4); a.closePath(); a.fill();
    a.fillStyle = '#7fe6ff'; a.beginPath(); a.ellipse(0, -6, 3, 7, 0, 0, Math.PI * 2); a.fill();
    const flame = a.createLinearGradient(0, 24, 0, 50); flame.addColorStop(0, 'rgba(255,170,90,0.9)'); flame.addColorStop(1, 'rgba(255,80,160,0)');
    a.fillStyle = flame; a.beginPath(); a.moveTo(-5, 24); a.lineTo(0, 52); a.lineTo(5, 24); a.fill();
    a.restore();
    a.save(); a.font = 'bold 30px "Trebuchet MS", sans-serif'; a.textAlign = 'center';
    a.shadowColor = '#ff4fd8'; a.shadowBlur = 14; a.fillStyle = '#ffd6f6'; a.fillText('STARLANE', 250, 772);
    a.font = '11px "Trebuchet MS", sans-serif'; a.shadowBlur = 6; a.fillStyle = '#9fe8ff'; a.fillText('DEEP SPACE PINBALL', 250, 789);
    a.restore();
  },
  drawBumper(g, b, f) {
    // Planets: a ringed giant, an ice world and a red one.
    const [c0, c1, c2] = [['#ffd9a8', '#d98a3c', '#5a2a0f'], ['#d8f4ff', '#4fa8e8', '#123a6a'], ['#ffc4c4', '#d6455a', '#4a0f1f']][b.id % 3];
    const r = b.r * 0.86;
    g.save(); g.translate(b.x, b.y - 1);
    if (b.id % 3 === 0) { g.strokeStyle = 'rgba(255,220,170,0.75)'; g.lineWidth = 3; g.beginPath(); g.ellipse(0, 0, r * 1.45, r * 0.42, -0.35, Math.PI, Math.PI * 2); g.stroke(); }
    g.shadowColor = c1; g.shadowBlur = 4 + f * 28;
    const pg = g.createRadialGradient(-r * 0.35, -r * 0.4, 1, 0, 0, r);
    pg.addColorStop(0, f > 0 ? '#ffffff' : c0); pg.addColorStop(0.6, c1); pg.addColorStop(1, c2);
    g.fillStyle = pg; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill();
    g.shadowBlur = 0;
    g.save(); g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.clip();
    g.strokeStyle = 'rgba(255,255,255,0.18)'; g.lineWidth = 2.5;
    for (const y of [-r * 0.45, -r * 0.1, r * 0.3]) { g.beginPath(); g.moveTo(-r, y); g.quadraticCurveTo(0, y + 4, r, y - 2); g.stroke(); }
    g.restore();
    if (b.id % 3 === 0) { g.strokeStyle = 'rgba(255,220,170,0.9)'; g.lineWidth = 3; g.beginPath(); g.ellipse(0, 0, r * 1.45, r * 0.42, -0.35, 0, Math.PI); g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,0.5)'; g.beginPath(); g.ellipse(-r * 0.4, -r * 0.45, r * 0.25, r * 0.13, -0.6, 0, Math.PI * 2); g.fill();
    g.restore();
  },
  drawUnderBalls(g, v, t) {
    // The Wormhole swirl.
    const lit = v.ar?.[2] && v.ar[2] !== '0';
    g.save(); g.translate(250, 505);
    for (let i = 0; i < 3; i++) {
      g.rotate(t * 3 + i * 2.1);
      g.beginPath();
      for (let a = 0; a < 5; a += 0.2) { const r = 3 + a * 3.2; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
      g.strokeStyle = lit ? `rgba(190,140,255,${0.6 + 0.4 * Math.sin(t * 6)})` : 'rgba(110,80,190,0.5)'; g.lineWidth = 2; g.stroke();
    }
    g.restore();
  },
};
