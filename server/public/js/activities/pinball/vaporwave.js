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
    B.bumper(0, 108, 178, 24); B.bumper(1, 176, 146, 24); B.bumper(2, 166, 228, 24);
    B.dropBank('sale', [196, 405], [304, 405], 4);
    B.mover('bust', { a: [205, 300], b: [295, 300], period: 5, r: 20, kind: 'target' });
    B.scoop('vending', 440, 330, [-520, 140], { jitter: 120 });
    B.standup('palm', 96, 500, 96, 526); B.standup('palm', 96, 532, 96, 558);
    B.spinner('dolphin', 37, 553, 90, 553);
    B.rail('L', 'orbit', [[56, 540], [54, 300], [70, 170], [130, 80], [200, 45], [267, 38], [340, 48], [400, 90], [436, 160], [446, 260], [440, 330]]);
    B.rail('escalator', 'ramp', [[150, 470], [138, 400], [128, 330], [120, 284], [100, 268], [80, 282], [72, 340], [68, 450], [75, 560], [90, 640], [100, 690]], { color: 'rgba(255,113,206,0.28)' });
    B.rail('highway', 'ramp', [[350, 470], [360, 400], [366, 330], [372, 290], [388, 274], [402, 290], [404, 360], [404, 450], [406, 560], [404, 640], [400, 690]], { color: 'rgba(1,205,254,0.25)' });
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
    const PINK = '#ff71ce', CYAN = '#01cdfe', MINT = '#05ffa1', LIL = '#b967ff', LEMON = '#fffb96';
    // Sunset sky down to a neon grid floor.
    const sky = a.createLinearGradient(0, 0, 0, 540);
    sky.addColorStop(0, '#1a0033'); sky.addColorStop(0.4, '#5d1a8f'); sky.addColorStop(0.72, '#ff6fb5'); sky.addColorStop(1, '#ffb36b');
    a.fillStyle = sky; a.fillRect(0, 0, 520, 540);
    let seed = 5; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 90; i++) { a.fillStyle = `rgba(255,255,255,${0.2 + rnd() * 0.6})`; a.fillRect(rnd() * 520, rnd() * 260, 1.4, 1.4); }
    // The great striped sun behind the bust and the SALE bank.
    a.save();
    const halo = a.createRadialGradient(250, 420, 100, 250, 420, 260); halo.addColorStop(0, 'rgba(255,190,120,0.45)'); halo.addColorStop(1, 'rgba(255,113,206,0)');
    a.fillStyle = halo; a.fillRect(0, 160, 520, 380);
    a.beginPath(); a.arc(250, 470, 170, Math.PI, 0); a.closePath(); a.clip();
    const sun = a.createLinearGradient(0, 300, 0, 470); sun.addColorStop(0, LEMON); sun.addColorStop(0.55, '#ffb36b'); sun.addColorStop(1, '#ff4f9a');
    a.fillStyle = sun; a.fillRect(80, 290, 340, 190);
    for (let i = 0; i < 9; i++) { const y = 372 + i * 11.5; a.clearRect(0, 0, 0, 0); a.fillStyle = 'rgba(93,26,143,0.92)'; a.fillRect(80, y, 340, 1.5 + i * 1.1); }
    a.restore();
    // The floor: a neon grid running to the horizon.
    const floor = a.createLinearGradient(0, 520, 0, 960); floor.addColorStop(0, '#2a0050'); floor.addColorStop(1, '#0d001c');
    a.fillStyle = floor; a.fillRect(0, 520, 520, 440);
    a.strokeStyle = 'rgba(255,113,206,0.55)'; a.lineWidth = 1.2;
    for (let i = 0; i < 16; i++) { const y = 522 + Math.pow(i / 15, 2) * 440; a.beginPath(); a.moveTo(0, y); a.lineTo(520, y); a.stroke(); }
    for (let i = -14; i <= 14; i++) { a.beginPath(); a.moveTo(250 + i * 9, 522); a.lineTo(250 + i * 72, 960); a.stroke(); }
    const hz = a.createLinearGradient(0, 510, 0, 532); hz.addColorStop(0, 'rgba(1,205,254,0)'); hz.addColorStop(0.5, 'rgba(1,205,254,0.9)'); hz.addColorStop(1, 'rgba(1,205,254,0)');
    a.fillStyle = hz; a.fillRect(0, 510, 520, 22);
    // Marble columns flanking the sun.
    const column = (x, top, bot, w) => {
      const m = a.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
      m.addColorStop(0, '#b7aac9'); m.addColorStop(0.35, '#fbf7ff'); m.addColorStop(0.7, '#d9cfe6'); m.addColorStop(1, '#8f7fa6');
      a.fillStyle = m; a.fillRect(x - w / 2, top + 10, w, bot - top - 20);
      a.strokeStyle = 'rgba(120,100,150,0.45)'; a.lineWidth = 1;
      for (let k = 1; k < 4; k++) { const fx = x - w / 2 + k * w / 4; a.beginPath(); a.moveTo(fx, top + 12); a.lineTo(fx, bot - 12); a.stroke(); }
      a.fillStyle = '#f2ecfa'; a.fillRect(x - w / 2 - 6, top, w + 12, 10); a.fillRect(x - w / 2 - 6, bot - 10, w + 12, 10);
    };
    column(150, 300, 520, 22); column(350, 300, 520, 22);
    a.fillStyle = '#f2ecfa'; a.beginPath(); a.moveTo(128, 300); a.lineTo(250, 262); a.lineTo(372, 300); a.closePath(); a.globalAlpha = 0.25; a.fill(); a.globalAlpha = 1;
    // A marble fountain for the bumpers to sit in.
    a.save(); a.translate(146, 182);
    a.fillStyle = 'rgba(30,0,60,0.55)'; a.beginPath(); a.ellipse(4, 8, 92, 82, -0.3, 0, Math.PI * 2); a.fill();
    const pool = a.createRadialGradient(-10, -10, 10, 0, 0, 86); pool.addColorStop(0, 'rgba(120,250,255,0.75)'); pool.addColorStop(1, 'rgba(1,150,210,0.75)');
    a.fillStyle = pool; a.beginPath(); a.ellipse(0, 0, 84, 74, -0.3, 0, Math.PI * 2); a.fill();
    a.strokeStyle = '#f7f1ff'; a.lineWidth = 7; a.stroke();
    a.strokeStyle = 'rgba(255,255,255,0.4)'; a.lineWidth = 1.2;
    for (const r of [28, 46, 62]) { a.beginPath(); a.ellipse(0, 0, r, r * 0.85, -0.3, 0.3, 2.6); a.stroke(); a.beginPath(); a.ellipse(0, 0, r, r * 0.85, -0.3, 3.5, 5.6); a.stroke(); }
    a.restore();
    // Neon storefront over the A-E-S lanes.
    a.save();
    a.strokeStyle = MINT; a.shadowColor = MINT; a.shadowBlur = 10; a.lineWidth = 2.5;
    a.strokeRect(246, 92, 188, 96);
    a.strokeStyle = PINK; a.shadowColor = PINK; a.beginPath(); a.moveTo(246, 92); a.lineTo(268, 72); a.lineTo(412, 72); a.lineTo(434, 92); a.stroke();
    a.font = 'bold 13px "Trebuchet MS", sans-serif'; a.textAlign = 'center'; a.fillStyle = LEMON; a.shadowColor = LEMON;
    a.fillText('ＰＬＡＺＡ', 340, 88);
    a.restore();
    // The vending machine behind its scoop.
    a.save(); a.translate(440, 330);
    a.fillStyle = 'rgba(10,0,25,0.8)'; a.beginPath(); a.roundRect(-24, -52, 48, 100, 6); a.fill();
    a.strokeStyle = MINT; a.shadowColor = MINT; a.shadowBlur = 8; a.lineWidth = 2; a.stroke(); a.shadowBlur = 0;
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { a.fillStyle = [PINK, CYAN, LEMON][(r + c) % 3]; a.globalAlpha = 0.7; a.fillRect(-18 + c * 12, -46 + r * 11, 8, 7); }
    a.globalAlpha = 1;
    a.restore();
    // Palms on the horizon, and a dolphin leaping by its spinner.
    const palm = (x, y, s, flip) => {
      a.save(); a.translate(x, y); a.scale(flip ? -s : s, s);
      a.fillStyle = '#14002a';
      a.beginPath(); a.moveTo(-4, 0); a.quadraticCurveTo(6, -80, 18, -150); a.lineTo(24, -150); a.quadraticCurveTo(12, -80, 4, 0); a.fill();
      for (let i = 0; i < 7; i++) {
        a.save(); a.translate(21, -150); a.rotate(-2.7 + i * 0.8);
        a.beginPath(); a.moveTo(0, 0); a.quadraticCurveTo(30, -18, 62, 6); a.quadraticCurveTo(30, -6, 0, 4); a.fill();
        a.restore();
      }
      a.restore();
    };
    palm(64, 570, 0.95, false); palm(456, 560, 1.05, true);
    a.save(); a.translate(70, 620); a.rotate(-0.5);
    a.fillStyle = 'rgba(1,205,254,0.85)';
    a.beginPath(); a.moveTo(-22, 6); a.quadraticCurveTo(-4, -16, 22, -4); a.lineTo(30, -6); a.lineTo(24, 0); a.quadraticCurveTo(2, 8, -22, 6); a.fill();
    a.beginPath(); a.moveTo(-2, -9); a.lineTo(4, -18); a.lineTo(8, -7); a.fill();
    a.beginPath(); a.moveTo(-22, 6); a.lineTo(-32, 0); a.lineTo(-30, 12); a.fill();
    a.restore();
    // Checkerboard foyer between the flippers.
    a.save();
    a.beginPath(); a.moveTo(120, 830); a.lineTo(380, 830); a.lineTo(420, 960); a.lineTo(80, 960); a.closePath(); a.clip();
    for (let y = 0; y < 8; y++) for (let x = 0; x < 16; x++) { a.fillStyle = (x + y) % 2 ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.3)'; a.fillRect(80 + x * 22, 830 + y * 18, 22, 18); }
    a.restore();
    // Logo.
    a.save(); a.textAlign = 'center';
    a.font = 'italic bold 30px "Trebuchet MS", sans-serif';
    const chrome = a.createLinearGradient(0, 748, 0, 776); chrome.addColorStop(0, '#ffffff'); chrome.addColorStop(0.5, CYAN); chrome.addColorStop(0.55, LIL); chrome.addColorStop(1, PINK);
    a.shadowColor = PINK; a.shadowBlur = 16; a.fillStyle = chrome; a.fillText('VAPOR PLAZA', 250, 772);
    a.shadowBlur = 0; a.font = '12px sans-serif'; a.fillStyle = LEMON; a.fillText('ヴェイパー・プラザ　1995', 250, 790);
    a.restore();
  },
  drawBumper(g, b, f) {
    // Glossy pastel spheres in the fountain.
    const [c0, c1, c2] = [['#fff6c4', '#fffb96', '#c99a2e'], ['#ffd6f1', '#ff71ce', '#7a1f6e'], ['#d4fbff', '#01cdfe', '#0f4a7a']][b.id % 3];
    const r = b.r * 0.92;
    g.save(); g.translate(b.x, b.y - 1);
    g.shadowColor = c1; g.shadowBlur = 6 + f * 28;
    const sg = g.createRadialGradient(-r * 0.35, -r * 0.4, 1, 0, 0, r);
    sg.addColorStop(0, '#ffffff'); sg.addColorStop(0.3, f > 0 ? '#ffffff' : c0); sg.addColorStop(0.75, c1); sg.addColorStop(1, c2);
    g.fillStyle = sg; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill();
    g.shadowBlur = 0;
    g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 1; g.beginPath(); g.ellipse(0, 0, r, r * 0.3, 0, 0, Math.PI * 2); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.85)'; g.beginPath(); g.ellipse(-r * 0.38, -r * 0.45, r * 0.26, r * 0.14, -0.6, 0, Math.PI * 2); g.fill();
    g.restore();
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
