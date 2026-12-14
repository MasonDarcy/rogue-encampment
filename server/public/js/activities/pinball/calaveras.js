import { standardFrame, topLanes } from '../pinballEngine.js';

/**
 * CALAVERAS: Día de Muertos.
 * The whole playfield is one sugar skull. Its eyes are two flower pop bumpers and a heart bumper
 * sits on the brow; the Lotería wheel (a spinning disc that bends the ball's path) is the rosette
 * on the forehead under a crown of marigolds and the D-I-A top lanes; the Altar scoop is the nose;
 * six Calavera drop targets are the teeth, split by a gap you can shoot through to the nose; four
 * Ofrenda standups line the left temple; the Camino de Flores orbit runs round the left and
 * El Puente ramp rises from the right cheek round to the left inlane.
 * Gimmicks: every visit to the Altar draws a Lotería card with its own award; the Ofrenda lights
 * the lock; ten petals on the path pay out the Camino.
 */

const CARDS = [
  { n: 'EL GALLO', what: '50,000', fx: (api) => api.add(50_000) },
  { n: 'LA LUNA', what: 'LOCK IS LIT', fx: (api) => api.lightLock() },
  { n: 'EL SOL', what: 'BALL SAVE 20s', fx: (api) => api.save(20) },
  { n: 'LA SIRENA', what: 'BOTH KICKBACKS LIT', fx: (api) => api.lightKick() },
  { n: 'EL CORAZON', what: 'BONUS +2X', fx: (api) => { api.G.mult = Math.min(5, api.G.mult + 2); } },
  { n: 'LA CALAVERA', what: '100,000', fx: (api) => api.add(100_000) },
  { n: 'LA ESTRELLA', what: 'MODE IS LIT', fx: (api) => api.lightMode() },
  { n: 'EL DIABLITO', what: 'THE WHEEL GOES WILD', fx: (api) => { api.G.gim.wild = api.G.now + 15; api.G.discBoost = 4; } },
  { n: 'LA ROSA', what: 'OFRENDA +1', fx: (api) => { const u = api.G.ups.ofrenda; const i = u.indexOf(0); if (i >= 0) { u[i] = 1; if (u.every(Boolean)) { u.fill(0); api.event('groupdone:ofrenda'); } } } },
  { n: 'EL MUNDO', what: 'EXTRA BALL', fx: (api) => api.giveExtra(), rare: true },
];
const OFRENDA = ['CEMPASUCHIL', 'VELA', 'PAN DE MUERTO', 'FOTO'];
const PETALS = 10;

export default {
  id: 'calaveras',
  name: 'Calaveras',
  blurb: 'Día de Muertos on one great sugar skull: flower bumpers for eyes, the Lotería wheel on its brow, the Altar for a nose and Calavera teeth to knock out. Fill the Ofrenda, light the marigold path, draw a Lotería card at every Altar.',
  howTo: 'Clear the Calaveras or roll D-I-A to light the Altar, then shoot it to start a mode (and draw a Lotería card). Fill the Ofrenda to light the lock on El Puente ramp.',
  ready: 'BIENVENIDOS',
  dmd: '#ffa23a',
  voice: { wave: 'sawtooth', pitch: 1.1 },
  pal: {
    apron: '#2a0f4a',
    wall: '#ffb347', wallGlow: 'rgba(255,140,40,0.22)', sling: ['rgba(230,57,140,0.28)', '#ff5fa2'], post: '#5ee0c8',
    divider: '#ffd36e', bumper: ['#ffffff', '#f3e9d8', '#b9a888'], bumperRing: '#ff5fa2', scoop: '#ffd36e',
    drop: '#f6efe2', standup: '#ff9f1c', lane: '#ffd36e', mode: '#ff5fa2', ramp: 'rgba(94,224,200,0.25)', rampRail: 'rgba(255,211,110,0.9)',
    orbit: 'rgba(255,159,28,0.35)', flipper: ['#fff6e6', '#e6398c', '#ffb347'], save: '#5ee0c8', kick: '#ffd36e',
    ball: ['#fff0d0', '#8a6a40'], ballGlow: 'rgba(255,170,60,0.8)',
  },
  arrows: [
    { key: 'orbit:petals', x: 60, y: 600 },
    { key: 'group:ofrenda', x: 126, y: 358, a: Math.PI },
    { key: 'scoop:altar', x: 250, y: 510 },
    { key: 'bank:calavera', x: 188, y: 612 },
    { key: 'ramp:puente', x: 382, y: 508, a: -1.45 },
  ],
  modeRing: { x: 250, y: 560, r: 150, a0: Math.PI * 0.8, a1: Math.PI * 0.2 },
  build(B) {
    standardFrame(B);
    topLanes(B, 'dia', [175, 225, 275, 325]);
    B.disc('rueda', 250, 212, 40, 1);
    // The eyes, and a heart on the brow.
    B.bumper(0, 163, 352, 27); B.bumper(1, 337, 352, 27); B.bumper(2, 250, 298, 19);
    for (const [y0, y1] of [[300, 326], [330, 356], [360, 386], [390, 416]]) B.standup('ofrenda', 96, y0, 96, y1);
    // The nose.
    B.scoop('altar', 250, 440, [-60, 220], { jitter: 50 });
    // The teeth, with a gap in the middle.
    B.dropBank('calavera', [172, 578], [230, 586], 3);
    B.dropBank('calavera', [270, 586], [328, 578], 3);
    B.rail('petals', 'orbit', [[56, 540], [54, 300], [70, 170], [130, 80], [200, 45], [267, 38], [340, 48], [400, 90], [436, 160], [446, 260], [440, 330]]);
    B.rail('puente', 'ramp', [[380, 470], [392, 400], [420, 320], [440, 250], [430, 160], [380, 100], [300, 70], [220, 75], [150, 110], [100, 170], [70, 260], [66, 400], [75, 540], [90, 640], [100, 690]]);
    B.label('OFRENDA', 118, 358, { rot: -Math.PI / 2, color: '#7a2a8c' });
    B.label('ALTAR', 250, 478, { color: '#7a2a8c', size: 8 });
  },
  rules: {
    ranks: ['Visitante', 'Vecino', 'Músico', 'Mariachi', 'Catrín', 'Catrina', 'Alma Dichosa', 'Rey de los Muertos', 'Leyenda'],
    modeWord: 'FIESTA', modeScoop: 'scoop:altar', modeScoopName: 'Altar',
    lightModeOn: ['bankdone:calavera', 'lanesdone:dia'], lightModeHow: 'Clear the Calaveras or roll D-I-A to light the Altar.',
    lockShot: 'ramp:puente', lockName: 'El Puente', lightLockOn: ['groupdone:ofrenda'], lockHow: 'shoot El Puente ramp.', lightLockHow: 'Fill the Ofrenda (all four targets) to light the lock.',
    multiball: 'Desfile de Calaveras', jackpotShots: ['ramp:puente', 'orbit:petals', 'scoop:altar', 'bank:calavera'],
    skillLanes: 'dia', kickback: ['L', 'R'], kickName: 'Sirena', saveName: 'Ángel',
    wizard: { name: 'Noche de Muertos', intro: 'THE ANCESTORS COME HOME' },
    modes: [
      { id: 'ofrenda', name: 'La Ofrenda', goal: 'hit the Ofrenda targets', shots: ['group:ofrenda'], need: 6, time: 45, intro: 'BUILD THE ALTAR' },
      { id: 'camino', name: 'Camino de Flores', goal: 'shoot the marigold orbit', shots: ['orbit:petals'], need: 3, time: 45, intro: 'LIGHT THE WAY HOME' },
      { id: 'mariachi', name: 'Mariachi', goal: 'hit the Mariachi bumpers', shots: ['bumpers'], need: 25, time: 40, value: 4000, intro: '¡AY AY AY!' },
      { id: 'loteria', name: 'La Lotería', goal: 'the Altar or the Calaveras while the wheel spins wild', shots: ['scoop:altar', 'bank:calavera'], need: 4, time: 50, gim: 'disc', intro: '¡LOTERIA!' },
      { id: 'puente', name: 'El Puente', goal: 'cross El Puente ramp', shots: ['ramp:puente'], need: 4, time: 45, intro: 'CROSS THE BRIDGE' },
    ],
  },
  hooks: {
    init(api) { api.G.gim.petals = 0; api.G.gim.card = null; },
    scoop(api, id) {
      if (id !== 'altar' || api.G.mode !== 'play' || api.G.tilted) return 0;
      let deck = CARDS.filter((c) => !c.rare || Math.random() < 0.12);
      const c = deck[Math.floor(Math.random() * deck.length)];
      api.G.gim.card = { n: c.n, until: api.G.now + 3 };
      c.fx(api);
      setTimeout(() => api.say(c.n, c.what, 2200), api.G.run?.have === 0 ? 3000 : 50);
      return 1.6;
    },
    shot(api, key) {
      if (key !== 'orbit:petals' || api.G.mode !== 'play') return;
      api.G.gim.petals = Math.min(PETALS, api.G.gim.petals + 2);
      if (api.G.gim.petals >= PETALS) { api.G.gim.petals = 0; api.add(100_000); api.say('CAMINO COMPLETE', '100,000'); api.sound('big'); }
    },
    tick(api) { const G = api.G; if (G.gim.wild && G.now > G.gim.wild) { G.gim.wild = 0; if (!G.run || G.run.def.gim !== 'disc') G.discBoost = 1; } },
    view(api) { return { pe: api.G.gim.petals, cd: api.G.gim.card && api.G.now < api.G.gim.card.until ? api.G.gim.card.n : '' }; },
    status(api) { return `Ofrenda: ${api.G.ups.ofrenda.map((v, i) => (v ? OFRENDA[i] : '·')).join(', ')}. Marigold path ${api.G.gim.petals} / ${PETALS}.`; },
    statusKey(api) { return api.G.ups.ofrenda.join('') + api.G.gim.petals; },
  },
  art(a) {
    const PLUM = '#2a0f4a', PINK = '#ff4f9a', TEAL = '#1fc7b0', GOLD = '#ffb21f', MARI = '#ff8a1c';
    // Night sky behind the skull.
    const bg = a.createLinearGradient(0, 0, 0, 960);
    bg.addColorStop(0, '#1b0b3a'); bg.addColorStop(0.55, '#2c0f4c'); bg.addColorStop(1, '#12061f');
    a.fillStyle = bg; a.fillRect(0, 0, 520, 960);
    let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const flower = (x, y, r, petals, c1, c2, rot = 0) => {
      a.save(); a.translate(x, y); a.rotate(rot);
      a.fillStyle = c1;
      for (let k = 0; k < petals; k++) { const ang = k * Math.PI * 2 / petals; a.beginPath(); a.ellipse(Math.cos(ang) * r * 0.55, Math.sin(ang) * r * 0.55, r * 0.5, r * 0.26, ang, 0, Math.PI * 2); a.fill(); }
      a.fillStyle = c2; a.beginPath(); a.arc(0, 0, r * 0.32, 0, Math.PI * 2); a.fill();
      a.restore();
    };
    const marigold = (x, y, r) => {
      for (let ring = 0; ring < 3; ring++) flower(x, y, r * (1 - ring * 0.28), 12, ring % 2 ? GOLD : MARI, ring === 2 ? '#c2410c' : 'rgba(0,0,0,0)', ring * 0.26);
    };
    // The skull: cranium, cheekbones, jaw.
    const skull = () => {
      a.beginPath();
      a.moveTo(70, 450);
      a.bezierCurveTo(28, 330, 40, 150, 150, 86);
      a.bezierCurveTo(210, 50, 290, 50, 350, 86);
      a.bezierCurveTo(460, 150, 472, 330, 430, 450);
      a.bezierCurveTo(415, 500, 380, 520, 372, 560);
      a.bezierCurveTo(366, 610, 330, 650, 250, 652);
      a.bezierCurveTo(170, 650, 134, 610, 128, 560);
      a.bezierCurveTo(120, 520, 85, 500, 70, 450);
      a.closePath();
    };
    a.save();
    a.shadowColor = 'rgba(255,140,60,0.45)'; a.shadowBlur = 30;
    skull();
    const bone = a.createRadialGradient(250, 300, 40, 250, 330, 330);
    bone.addColorStop(0, '#fbf4e6'); bone.addColorStop(0.7, '#efe2c8'); bone.addColorStop(1, '#d8c29c');
    a.fillStyle = bone; a.fill();
    a.restore();
    skull(); a.strokeStyle = PLUM; a.lineWidth = 4; a.stroke();
    skull(); a.save(); a.clip();
    // Fine scallops inside the outline.
    a.setLineDash([2, 7]); a.lineWidth = 3; a.strokeStyle = 'rgba(255,79,154,0.55)';
    a.save(); a.translate(250, 352); a.scale(0.94, 0.95); a.translate(-250, -352); skull(); a.stroke(); a.restore();
    a.setLineDash([]);
    // Crown of marigolds across the top of the head.
    for (let i = 0; i <= 12; i++) {
      const t = i / 12, ang = Math.PI * (1.08 + 0.84 * t);
      marigold(250 + Math.cos(ang) * 205, 300 + Math.sin(ang) * 220 + 10, i % 2 ? 15 : 19);
    }
    // Forehead rosette behind the Lotería wheel.
    a.save(); a.translate(250, 212);
    for (let k = 0; k < 16; k++) { const ang = k * Math.PI / 8; a.fillStyle = k % 2 ? PINK : TEAL; a.beginPath(); a.ellipse(Math.cos(ang) * 54, Math.sin(ang) * 54, 13, 6, ang, 0, Math.PI * 2); a.fill(); }
    a.strokeStyle = PLUM; a.lineWidth = 2; a.beginPath(); a.arc(0, 0, 46, 0, Math.PI * 2); a.stroke();
    for (let k = 0; k < 24; k++) { const ang = k * Math.PI / 12; a.fillStyle = GOLD; a.beginPath(); a.arc(Math.cos(ang) * 68, Math.sin(ang) * 68, 2.6, 0, Math.PI * 2); a.fill(); }
    a.restore();
    // Vines curling out from the brow heart.
    a.strokeStyle = TEAL; a.lineWidth = 3; a.lineCap = 'round';
    for (const sx of [-1, 1]) {
      a.beginPath(); a.moveTo(250 + sx * 20, 300); a.bezierCurveTo(250 + sx * 50, 280, 250 + sx * 70, 300, 250 + sx * 60, 262);
      a.stroke();
      for (const [lx, ly] of [[250 + sx * 44, 286], [250 + sx * 64, 272]]) { a.fillStyle = TEAL; a.beginPath(); a.ellipse(lx, ly, 6, 3, sx * 0.8, 0, Math.PI * 2); a.fill(); }
    }
    // The eyes: dark sockets ringed with petals; the bumpers are the flowers' hearts.
    for (const [x, c1, c2] of [[163, PINK, '#ffd1e6'], [337, TEAL, '#c8fff6']]) {
      a.save(); a.translate(x, 352);
      for (let k = 0; k < 12; k++) {
        const ang = k * Math.PI / 6;
        a.fillStyle = k % 2 ? c1 : GOLD;
        a.beginPath(); a.ellipse(Math.cos(ang) * 64, Math.sin(ang) * 58, 15, 8, ang, 0, Math.PI * 2); a.fill();
      }
      a.fillStyle = PLUM; a.beginPath(); a.ellipse(0, 0, 58, 52, 0, 0, Math.PI * 2); a.fill();
      for (let k = 0; k < 10; k++) {
        const ang = k * Math.PI / 5 + 0.3;
        a.fillStyle = c1; a.globalAlpha = 0.85;
        a.beginPath(); a.ellipse(Math.cos(ang) * 38, Math.sin(ang) * 34, 14, 7, ang, 0, Math.PI * 2); a.fill();
        a.globalAlpha = 1; a.fillStyle = c2; a.beginPath(); a.arc(Math.cos(ang) * 50, Math.sin(ang) * 45, 2, 0, Math.PI * 2); a.fill();
      }
      a.restore();
    }
    // The nose: an upside-down heart around the Altar.
    a.save(); a.translate(250, 444);
    a.fillStyle = PLUM;
    a.beginPath(); a.moveTo(0, -30); a.bezierCurveTo(-18, -50, -48, -32, -32, -6); a.lineTo(0, 30); a.lineTo(32, -6); a.bezierCurveTo(48, -32, 18, -50, 0, -30); a.fill();
    a.restore();
    // Cheek swirls.
    a.strokeStyle = PINK; a.lineWidth = 3;
    for (const [cx, dir] of [[112, 1], [388, -1]]) {
      a.beginPath();
      for (let k = 0; k < 60; k++) { const ang = k * 0.2, rr = 2 + k * 0.42; const x = cx + Math.cos(ang * dir) * rr, y = 470 + Math.sin(ang * dir) * rr; k ? a.lineTo(x, y) : a.moveTo(x, y); }
      a.stroke();
    }
    for (const [cx, cy] of [[96, 520], [404, 520], [140, 430], [360, 430]]) { a.fillStyle = TEAL; a.beginPath(); a.arc(cx, cy, 4, 0, Math.PI * 2); a.fill(); }
    // The mouth: a stitched smile behind the teeth.
    a.fillStyle = PLUM;
    a.beginPath(); a.moveTo(140, 570); a.quadraticCurveTo(250, 612, 360, 570); a.quadraticCurveTo(250, 596, 140, 570); a.fill();
    a.strokeStyle = PLUM; a.lineWidth = 2.5;
    a.beginPath(); a.moveTo(132, 566); a.quadraticCurveTo(250, 616, 368, 566); a.stroke();
    for (let i = 0; i <= 12; i++) { const t = i / 12, x = 140 + 220 * t, y = 570 + 42 * t * (1 - t) * 1.05; a.beginPath(); a.moveTo(x, y - 9); a.lineTo(x, y + 9); a.stroke(); }
    // A marigold on the chin.
    marigold(250, 628, 13);
    a.restore();
    // Marigold petals scattered on the ground and candles by the drain.
    for (let i = 0; i < 90; i++) {
      const x = 40 + rnd() * 420, y = 660 + rnd() * 290;
      a.fillStyle = rnd() < 0.5 ? 'rgba(255,159,28,0.55)' : 'rgba(255,200,60,0.5)';
      a.beginPath(); a.ellipse(x, y, 2 + rnd() * 3, 1.5 + rnd() * 2, rnd() * 3, 0, Math.PI * 2); a.fill();
    }
    for (const [x, h] of [[70, 24], [92, 16], [408, 18], [430, 26]]) {
      a.fillStyle = '#f6efe2'; a.fillRect(x - 4, 650 - h, 8, h);
      const fl = a.createRadialGradient(x, 646 - h, 0, x, 646 - h, 18); fl.addColorStop(0, 'rgba(255,220,120,0.9)'); fl.addColorStop(1, 'rgba(255,140,40,0)');
      a.fillStyle = fl; a.beginPath(); a.arc(x, 646 - h, 18, 0, Math.PI * 2); a.fill();
    }
    // Papel picado over the drain.
    const cols = [PINK, GOLD, TEAL, MARI, '#b46bff'];
    a.strokeStyle = 'rgba(255,255,255,0.35)'; a.lineWidth = 1;
    a.beginPath(); a.moveTo(120, 846); a.quadraticCurveTo(250, 870, 380, 846); a.stroke();
    for (let i = 0; i < 7; i++) {
      const t = (i + 0.5) / 7, x = 120 + 260 * t, y = 846 + 48 * t * (1 - t);
      a.save(); a.translate(x, y); a.globalAlpha = 0.5; a.fillStyle = cols[i % cols.length];
      a.beginPath(); a.moveTo(-11, 0); a.lineTo(11, 0); a.lineTo(11, 18); for (let k = 0; k < 4; k++) { a.lineTo(11 - 2.75 - k * 5.5, 21); a.lineTo(11 - 5.5 - k * 5.5, 18); } a.closePath(); a.fill();
      a.restore();
    }
    a.save(); a.textAlign = 'center';
    a.font = 'bold 27px Georgia, serif'; a.shadowColor = MARI; a.shadowBlur = 14; a.fillStyle = '#ffe6b0';
    a.fillText('CALAVERAS', 250, 772);
    a.shadowBlur = 0; a.font = 'italic 12px Georgia, serif'; a.fillStyle = TEAL; a.fillText('Día de Muertos', 250, 790);
    a.restore();
  },
  drawBumper(g, b, f) {
    g.save(); g.translate(b.x, b.y);
    const r = b.r;
    if (b.id === 2) {
      // The heart on the brow.
      g.shadowColor = '#ff2d6f'; g.shadowBlur = 4 + f * 24;
      const hg = g.createRadialGradient(-5, -6, 1, 0, 0, r);
      hg.addColorStop(0, f > 0 ? '#ffffff' : '#ff8fb5'); hg.addColorStop(0.6, '#e6194f'); hg.addColorStop(1, '#7a0a2a');
      g.fillStyle = hg;
      g.beginPath(); g.moveTo(0, r * 0.85); g.bezierCurveTo(-r * 1.3, -r * 0.1, -r * 0.55, -r * 1.05, 0, -r * 0.35); g.bezierCurveTo(r * 0.55, -r * 1.05, r * 1.3, -r * 0.1, 0, r * 0.85); g.fill();
      g.shadowBlur = 0;
      g.fillStyle = '#ffd36e'; g.beginPath(); g.arc(0, -r * 0.1, 3, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.55)'; g.beginPath(); g.ellipse(-r * 0.42, -r * 0.42, r * 0.2, r * 0.11, -0.7, 0, Math.PI * 2); g.fill();
      g.restore(); return;
    }
    // An eye: a flower with a glowing heart.
    const [c1, c2] = b.id === 0 ? ['#ff4f9a', '#ffb3d1'] : ['#1fc7b0', '#a8fff1'];
    g.shadowColor = c1; g.shadowBlur = 4 + f * 26;
    for (let k = 0; k < 8; k++) {
      const ang = k * Math.PI / 4;
      const pg = g.createRadialGradient(0, 0, 2, 0, 0, r);
      pg.addColorStop(0, f > 0 ? '#ffffff' : c2); pg.addColorStop(1, c1);
      g.fillStyle = pg;
      g.beginPath(); g.ellipse(Math.cos(ang) * r * 0.48, Math.sin(ang) * r * 0.48, r * 0.5, r * 0.3, ang, 0, Math.PI * 2); g.fill();
    }
    g.shadowBlur = 0;
    g.fillStyle = '#2a0f4a'; g.beginPath(); g.arc(0, 0, r * 0.36, 0, Math.PI * 2); g.fill();
    g.fillStyle = f > 0 ? '#ffffff' : '#ffb21f'; g.beginPath(); g.arc(0, 0, r * 0.2, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.75)'; g.beginPath(); g.arc(-r * 0.12, -r * 0.13, r * 0.07, 0, Math.PI * 2); g.fill();
    g.restore();
  },
  drawDisc(g, d, rot, t, v) {
    // The Lotería wheel.
    g.save(); g.translate(d.x, d.y); g.rotate(rot * 1.5);
    const cols = ['#ff5fa2', '#ffd36e', '#5ee0c8', '#ff9f1c', '#b46bff', '#ff5f5f', '#7bdc65', '#4fa8ff'];
    for (let i = 0; i < 8; i++) {
      g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, d.r, i * Math.PI / 4, (i + 1) * Math.PI / 4); g.closePath();
      g.fillStyle = cols[i]; g.globalAlpha = (v.ex?.disc ?? 1) > 1 ? 0.75 : 0.5; g.fill();
    }
    g.globalAlpha = 1;
    g.strokeStyle = '#ffe6b0'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, d.r, 0, Math.PI * 2); g.stroke();
    g.fillStyle = '#1b0b3a'; g.beginPath(); g.arc(0, 0, 14, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#f6efe2'; g.beginPath(); g.arc(0, -1, 8, 0, Math.PI * 2); g.fill();
    g.restore();
  },
  drawUnderBalls(g, v, t, T) {
    // Ofrenda items on the altar, lit as they're collected.
    const up = (v.up ?? '').split('|')[0] ?? '';
    const items = [
      (x, y) => { for (let k = 0; k < 8; k++) { g.beginPath(); g.ellipse(x + Math.cos(k * 0.785) * 4, y + Math.sin(k * 0.785) * 4, 4, 2.4, k * 0.785, 0, Math.PI * 2); g.fill(); } },
      (x, y) => { g.fillRect(x - 3, y - 4, 6, 12); g.beginPath(); g.ellipse(x, y - 8, 2.5, 4, 0, 0, Math.PI * 2); g.fill(); },
      (x, y) => { g.beginPath(); g.arc(x, y + 2, 7, Math.PI, 0); g.fill(); g.fillRect(x - 7, y + 2, 14, 4); },
      (x, y) => { g.fillRect(x - 6, y - 7, 12, 14); g.clearRect?.(0, 0, 0, 0); },
    ];
    items.forEach((fn, i) => {
      const on = up[i] === '1';
      g.fillStyle = on ? ['#ff9f1c', '#ffb347', '#c97a2e', '#1fb5a0'][i] : 'rgba(42,15,74,0.22)';
      if (on) { g.shadowColor = g.fillStyle; g.shadowBlur = 10; }
      fn(70, 313 + i * 30);
      g.shadowBlur = 0;
    });
    // Marigold petals along the orbit.
    const pe = v.ex?.pe ?? 0;
    const pts = T.rails.find((r) => r.id === 'petals').pts;
    for (let i = 0; i < PETALS; i++) {
      const p = pts[1 + Math.floor(i * (pts.length - 2) / PETALS)];
      g.fillStyle = i < pe ? '#ff9f1c' : 'rgba(255,159,28,0.15)';
      if (i < pe) { g.shadowColor = '#ff9f1c'; g.shadowBlur = 10; }
      g.beginPath(); g.arc(p[0], p[1] + 8, 4, 0, Math.PI * 2); g.fill(); g.shadowBlur = 0;
    }
  },
  drawTop(g, v) {
    if (!v.ex?.cd) return;
    // The drawn Lotería card.
    g.save(); g.translate(250, 330);
    g.fillStyle = '#fff6e6'; g.strokeStyle = '#e6398c'; g.lineWidth = 3;
    g.fillRect(-46, -62, 92, 124); g.strokeRect(-46, -62, 92, 124);
    g.fillStyle = '#2a0f4a'; g.font = 'bold 11px Georgia, serif'; g.textAlign = 'center';
    g.fillText(v.ex.cd, 0, 52);
    g.font = '40px serif'; g.fillStyle = '#e6398c'; g.fillText('✦', 0, 14);
    g.restore();
  },
};
