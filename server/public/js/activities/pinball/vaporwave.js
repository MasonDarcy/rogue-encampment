import { standardFrame, topLanes } from '../pinballEngine.js';

/**
 * VAPOR PLAZA: an empty 1990s shopping mall at an endless sunset.
 * Layout: the Escalator (left) and Highway (right) ramps cross over the top of the table in an X,
 * each feeding the opposite inlane. A marble bust slides back and forth behind the SALE drop bank;
 * the Vending Machine scoop sits up the right side; the Dolphin loop with its spinner runs round
 * the left; three A-E-S top lanes sit to the right of a cluster of three bumpers.
 * Gimmick: SLOWED + REVERB, a mode where the whole table runs at 60% speed for double scoring
 * (with VHS tracking lines over everything).
 */

export default {
  id: 'vaporwave',
  name: 'Vapor Plaza',
  blurb: 'An empty 90s mall at an endless sunset. Crossing Escalator and Highway ramps, a sliding marble bust, the SALE bank, and Slowed + Reverb, where the whole table slows down.',
  howTo: 'Clear the SALE bank or roll A-E-S to light the Vending Machine, then shoot it to start a mode. Both palm targets light the Parking Lot lock on the Highway ramp.',
  ready: 'ＷＥＬＣＯＭＥ',
  dmd: '#ff71ce',
  voice: { wave: 'triangle', pitch: 0.8, detune: true },
  pal: {
    apron: '#2a0f45',
    font: '"Trebuchet MS", sans-serif',
    wall: '#01cdfe', wallGlow: 'rgba(1,205,254,0.25)', sling: ['rgba(255,113,206,0.25)', '#ff71ce'], post: '#fffb96',
    divider: '#b967ff', bumper: ['#fffb96', '#ff71ce', '#5b1f6e'], bumperRing: '#01cdfe', bumperCap: '#05ffa1', scoop: '#05ffa1',
    drop: '#ff71ce', standup: '#05ffa1', lane: '#fffb96', mode: '#05ffa1', ramp: 'rgba(185,103,255,0.25)', rampRail: 'rgba(255,251,150,0.85)',
    orbit: 'rgba(1,205,254,0.3)', flipper: ['#fdf6ff', '#b967ff', '#01cdfe'], spinner: '#01cdfe', save: '#01cdfe', kick: '#fffb96',
    ball: ['#e9f7ff', '#6a7fa0'], ballGlow: 'rgba(255,113,206,0.8)',
  },
  arrows: [
    { key: 'orbit:L', x: 60, y: 600 },
    { key: 'ramp:escalator', x: 154, y: 508, a: -1.82 },
    { key: 'bank:sale', x: 222, y: 440 },
    { key: 'mover:bust', x: 278, y: 440 },
    { key: 'ramp:highway', x: 346, y: 508, a: -1.32 },
    { key: 'scoop:vending', x: 425, y: 385, a: -1.2 },
  ],
  build(B) {
    standardFrame(B);
    topLanes(B, 'aes', [265, 315, 365, 415], 105, 170);
    B.bumper(0, 110, 175, 22); B.bumper(1, 175, 145, 22); B.bumper(2, 165, 222, 22);
    B.dropBank('sale', [196, 405], [304, 405], 4);
    B.mover('bust', { a: [205, 300], b: [295, 300], period: 5, r: 20, kind: 'target' });
    B.scoop('vending', 440, 330, [-520, 140], { jitter: 120 });
    B.standup('palm', 96, 500, 96, 526); B.standup('palm', 96, 532, 96, 558);
    B.spinner('dolphin', 37, 553, 90, 553);
    B.rail('L', 'orbit', [[56, 540], [54, 300], [70, 170], [130, 80], [200, 45], [267, 38], [340, 48], [400, 90], [436, 160], [446, 260], [440, 330]]);
    B.rail('escalator', 'ramp', [[150, 470], [135, 390], [120, 300], [140, 230], [200, 190], [270, 175], [340, 190], [400, 240], [430, 330], [432, 450], [425, 560], [410, 640], [400, 690]], { color: 'rgba(255,113,206,0.28)' });
    B.rail('highway', 'ramp', [[350, 470], [365, 390], [380, 300], [360, 230], [300, 190], [230, 175], [160, 190], [100, 240], [70, 330], [68, 450], [75, 560], [90, 640], [100, 690]], { color: 'rgba(1,205,254,0.25)' });
    B.label('ＳＡＬＥ', 250, 425, { color: '#ff71ce', size: 10 });
    B.label('VENDING', 440, 360, { color: '#05ffa1', size: 8 });
    B.label('PALMS', 120, 530, { rot: -Math.PI / 2, color: '#05ffa1' });
  },
  rules: {
    ranks: ['Window Shopper', 'Food Court Regular', 'Mall Walker', 'Store Clerk', 'Night Manager', 'Mall Rat', 'Aesthetic', 'ＶＡＰＯＲ', 'Endless Summer'],
    modeWord: 'SPECIAL', modeScoop: 'scoop:vending', modeScoopName: 'Vending Machine',
    lightModeOn: ['bankdone:sale', 'lanesdone:aes'], lightModeHow: 'Clear the SALE bank or roll A-E-S to light the Vending Machine.',
    lockShot: 'ramp:highway', lockName: 'Parking lot', lightLockOn: ['groupdone:palm'], lockHow: 'shoot the Highway ramp.', lightLockHow: 'Hit both palm targets to light the Parking Lot lock.',
    multiball: 'Hyper Mall', jackpotShots: ['ramp:escalator', 'ramp:highway', 'orbit:L', 'scoop:vending'],
    skillLanes: 'aes', kickback: ['L'], kickOn: ['bankdone:sale'], kickName: 'Rewind', saveName: 'Rewind',
    wizard: { name: 'Endless Summer', intro: 'THE SUN NEVER SETS' },
    modes: [
      { id: 'mallwalk', name: 'Mall Walk', goal: 'ride the Escalator and the Highway', shots: ['ramp:escalator', 'ramp:highway'], need: 4, time: 45, intro: 'RIDE BOTH RAMPS' },
      { id: 'slowed', name: 'Slowed + Reverb', goal: 'any ramp, the loop or the Vending Machine, in slow motion for double points', shots: ['ramp:escalator', 'ramp:highway', 'orbit:L', 'scoop:vending'], need: 5, time: 30, gim: 'slow', x: 2, intro: 'ｓｌｏｗｅｄ　＋　ｒｅｖｅｒｂ' },
      { id: 'dolphin', name: 'Dolphin Dive', goal: 'spin the Dolphin and shoot the loop', shots: ['spinner:dolphin', 'orbit:L'], need: 4, time: 40, intro: 'DIVE DIVE DIVE' },
      { id: 'sale', name: 'Clearance Sale', goal: 'knock down SALE targets', shots: ['bank:sale'], need: 8, time: 45, value: 12000, intro: 'EVERYTHING MUST GO' },
      { id: 'bust', name: 'Marble Bust', goal: 'hit the marble bust', shots: ['mover:bust'], need: 5, time: 45, intro: 'HIT THE STATUE' },
      { id: 'dialup', name: 'Dial-Up', goal: 'roll through the A-E-S lanes', shots: ['lanes:aes'], need: 6, time: 40, value: 15000, intro: 'CONNECTING...' },
    ],
  },
  hooks: {},
  art(a) {
    // Sunset sky down to a neon grid floor.
    const sky = a.createLinearGradient(0, 0, 0, 520);
    sky.addColorStop(0, '#20003b'); sky.addColorStop(0.45, '#7b1fa2'); sky.addColorStop(0.75, '#ff6fb5'); sky.addColorStop(1, '#ffb36b');
    a.fillStyle = sky; a.fillRect(0, 0, 520, 520);
    a.fillStyle = '#16002a'; a.fillRect(0, 520, 520, 440);
    // Striped sun.
    a.save();
    a.beginPath(); a.arc(250, 470, 120, Math.PI, 0); a.closePath(); a.clip();
    const sun = a.createLinearGradient(0, 350, 0, 470); sun.addColorStop(0, '#fffb96'); sun.addColorStop(1, '#ff4f9a');
    a.fillStyle = sun; a.fillRect(120, 340, 260, 140);
    a.fillStyle = '#7b1fa2';
    for (let i = 0; i < 7; i++) { const y = 400 + i * 11; a.fillRect(120, y, 260, 2 + i * 1.2); }
    a.restore();
    // Perspective grid.
    a.save();
    a.strokeStyle = 'rgba(255,113,206,0.55)'; a.lineWidth = 1.2;
    for (let i = 0; i < 16; i++) { const y = 520 + Math.pow(i / 15, 2) * 440; a.beginPath(); a.moveTo(0, y); a.lineTo(520, y); a.stroke(); }
    for (let i = -12; i <= 12; i++) { a.beginPath(); a.moveTo(250 + i * 8, 520); a.lineTo(250 + i * 70, 960); a.stroke(); }
    a.restore();
    // Palm silhouettes.
    const palm = (x, y, s, flip) => {
      a.save(); a.translate(x, y); a.scale(flip ? -s : s, s);
      a.fillStyle = '#12001f';
      a.beginPath(); a.moveTo(-4, 0); a.quadraticCurveTo(6, -80, 18, -150); a.lineTo(24, -150); a.quadraticCurveTo(12, -80, 4, 0); a.fill();
      for (let i = 0; i < 6; i++) {
        a.save(); a.translate(21, -150); a.rotate(-2.6 + i * 0.9);
        a.beginPath(); a.moveTo(0, 0); a.quadraticCurveTo(30, -18, 62, 6); a.quadraticCurveTo(30, -6, 0, 4); a.fill();
        a.restore();
      }
      a.restore();
    };
    palm(70, 560, 0.9, false); palm(450, 560, 1, true);
    // Checkerboard foyer between the flippers.
    a.save();
    a.beginPath(); a.moveTo(120, 820); a.lineTo(380, 820); a.lineTo(420, 960); a.lineTo(80, 960); a.closePath(); a.clip();
    for (let y = 0; y < 8; y++) for (let x = 0; x < 16; x++) { a.fillStyle = (x + y) % 2 ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.25)'; a.fillRect(80 + x * 22, 820 + y * 18, 22, 18); }
    a.restore();
    // Logo.
    a.save(); a.textAlign = 'center';
    a.font = 'italic bold 34px "Trebuchet MS", sans-serif';
    const chrome = a.createLinearGradient(0, 700, 0, 740); chrome.addColorStop(0, '#ffffff'); chrome.addColorStop(0.5, '#01cdfe'); chrome.addColorStop(0.55, '#b967ff'); chrome.addColorStop(1, '#ff71ce');
    a.shadowColor = '#ff71ce'; a.shadowBlur = 16; a.fillStyle = chrome; a.fillText('VAPOR PLAZA', 250, 735);
    a.shadowBlur = 0; a.font = '13px sans-serif'; a.fillStyle = '#fffb96'; a.fillText('ヴェイパー・プラザ　1995', 250, 754);
    a.restore();
  },
  drawMover(g, m, x, y, hit) {
    // A marble bust on a plinth.
    g.save(); g.translate(x, y);
    g.fillStyle = hit > 0 ? '#ffffff' : '#e9e4f0';
    g.shadowColor = '#01cdfe'; g.shadowBlur = 8 + hit * 20;
    g.fillRect(-14, 8, 28, 10);
    g.beginPath(); g.moveTo(-13, 8); g.quadraticCurveTo(-14, -2, -6, -4); g.lineTo(6, -4); g.quadraticCurveTo(14, -2, 13, 8); g.fill();
    g.beginPath(); g.ellipse(0, -11, 7, 9, 0, 0, Math.PI * 2); g.fill();
    g.shadowBlur = 0;
    g.fillStyle = '#b9b2c6'; g.beginPath(); g.ellipse(-1, -18, 7, 4, 0, Math.PI, 0); g.fill();
    g.strokeStyle = '#ff71ce'; g.lineWidth = 1; g.strokeRect(-14, 8, 28, 10);
    g.restore();
  },
  drawTop(g, v, t) {
    if (!v.ex?.slow) return;
    // VHS tracking lines and a play indicator.
    g.save();
    for (let i = 0; i < 4; i++) {
      const y = ((t * 90 + i * 260) % 1000) - 20;
      g.fillStyle = 'rgba(255,255,255,0.07)'; g.fillRect(0, y, 520, 6 + i * 2);
    }
    g.fillStyle = 'rgba(255,113,206,0.06)'; g.fillRect(0, 0, 520, 960);
    g.font = 'bold 16px monospace'; g.fillStyle = '#ffffff'; g.textAlign = 'left';
    g.fillText('▶ PLAY  SP', 50, 290);
    g.fillText(`0:${String(Math.floor(t) % 60).padStart(2, '0')}`, 50, 310);
    g.restore();
  },
};
