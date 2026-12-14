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
    B.bumper(0, 185, 255); B.bumper(1, 315, 255); B.bumper(2, 250, 335);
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
    bg.addColorStop(0, '#0a0620'); bg.addColorStop(0.5, '#0b1030'); bg.addColorStop(1, '#05040f');
    a.fillStyle = bg; a.fillRect(0, 0, 520, 960);
    const neb = (x, y, r, c) => { const g = a.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, c); g.addColorStop(1, 'rgba(0,0,0,0)'); a.fillStyle = g; a.fillRect(0, 0, 520, 960); };
    neb(120, 300, 260, 'rgba(120,40,170,0.28)'); neb(400, 650, 280, 'rgba(20,90,170,0.25)'); neb(260, 880, 200, 'rgba(200,60,90,0.15)');
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 260; i++) { const x = rnd() * 520, y = rnd() * 960, s = rnd(); a.fillStyle = `rgba(255,255,255,${0.2 + s * 0.7})`; a.fillRect(x, y, s > 0.93 ? 2 : 1, s > 0.93 ? 2 : 1); }
    a.save(); a.translate(250, 630); a.globalAlpha = 0.55;
    const pg = a.createRadialGradient(-20, -25, 10, 0, 0, 70);
    pg.addColorStop(0, '#5e7bd6'); pg.addColorStop(0.7, '#283a85'); pg.addColorStop(1, '#141b45');
    a.beginPath(); a.arc(0, 0, 60, 0, Math.PI * 2); a.fillStyle = pg; a.fill();
    a.strokeStyle = 'rgba(150,200,255,0.55)'; a.lineWidth = 5; a.beginPath(); a.ellipse(0, 0, 108, 20, -0.25, 0, Math.PI * 2); a.stroke();
    a.restore();
    a.save(); a.font = 'bold 30px "Trebuchet MS", sans-serif'; a.textAlign = 'center';
    a.shadowColor = '#ff4fd8'; a.shadowBlur = 14; a.fillStyle = '#ffd6f6'; a.fillText('STARLANE', 250, 735);
    a.font = '11px "Trebuchet MS", sans-serif'; a.shadowBlur = 6; a.fillStyle = '#9fe8ff'; a.fillText('DEEP SPACE PINBALL', 250, 752);
    a.restore();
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
