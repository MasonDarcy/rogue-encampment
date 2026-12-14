import { standardFrame, topLanes } from '../pinballEngine.js';

/**
 * CALAVERAS: Día de Muertos.
 * Layout: the Lotería wheel (a spinning disc that bends the ball's path) in the middle of the
 * table, three Mariachi sugar-skull bumpers up the right, four Ofrenda standups on the left (a
 * marigold, a candle, pan de muerto and a photo, drawn on the altar as you collect them), the
 * Altar scoop up the top left, the Camino de Flores orbit round the left whose marigold path
 * lights petal by petal, El Puente ramp from the right round to the left inlane, three Calavera
 * drop targets under the wheel, and D-I-A top lanes.
 * Gimmicks: every visit to the Altar draws a Lotería card with its own award; the Ofrenda lights
 * the lock; ten petals on the path pay out the Camino.
 */

const CARDS = [
  { n: 'EL GALLO', what: '50,000', fx: (api) => api.add(50_000) },
  { n: 'LA LUNA', what: 'LOCK IS LIT', fx: (api) => api.lightLock() },
  { n: 'EL SOL', what: 'BALL SAVE 20s', fx: (api) => api.save(20) },
  { n: 'LA SIRENA', what: 'KICKBACK LIT', fx: (api) => api.lightKick('L') },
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
  blurb: 'Día de Muertos: a spinning Lotería wheel, Mariachi sugar-skull bumpers, the Ofrenda to fill, a marigold path to light, and a Lotería card every time you reach the Altar.',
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
    { key: 'group:ofrenda', x: 128, y: 358, a: Math.PI },
    { key: 'scoop:altar', x: 128, y: 252, a: -2.13 },
    { key: 'bank:calavera', x: 250, y: 505 },
    { key: 'ramp:puente', x: 382, y: 508, a: -1.45 },
  ],
  build(B) {
    standardFrame(B);
    topLanes(B, 'dia', [175, 225, 275, 325]);
    B.disc('rueda', 250, 330, 58, 1);
    B.bumper(0, 345, 205, 22); B.bumper(1, 405, 190, 22); B.bumper(2, 378, 258, 22);
    for (const [y0, y1] of [[300, 326], [330, 356], [360, 386], [390, 416]]) B.standup('ofrenda', 96, y0, 96, y1);
    B.scoop('altar', 100, 210, [260, 240], { jitter: 120 });
    B.dropBank('calavera', [208, 470], [292, 470], 3);
    B.rail('petals', 'orbit', [[56, 540], [54, 300], [70, 170], [130, 80], [200, 45], [267, 38], [340, 48], [400, 90], [436, 160], [446, 260], [440, 330]]);
    B.rail('puente', 'ramp', [[380, 470], [392, 400], [420, 320], [440, 250], [430, 160], [380, 100], [300, 70], [220, 75], [150, 110], [100, 170], [70, 260], [66, 400], [75, 540], [90, 640], [100, 690]]);
    B.label('OFRENDA', 120, 358, { rot: -Math.PI / 2, color: '#ff9f1c' });
    B.label('ALTAR', 100, 240, { color: '#ffd36e' });
  },
  rules: {
    ranks: ['Visitante', 'Vecino', 'Músico', 'Mariachi', 'Catrín', 'Catrina', 'Alma Dichosa', 'Rey de los Muertos', 'Leyenda'],
    modeWord: 'FIESTA', modeScoop: 'scoop:altar', modeScoopName: 'Altar',
    lightModeOn: ['bankdone:calavera', 'lanesdone:dia'], lightModeHow: 'Clear the Calaveras or roll D-I-A to light the Altar.',
    lockShot: 'ramp:puente', lockName: 'El Puente', lightLockOn: ['groupdone:ofrenda'], lockHow: 'shoot El Puente ramp.', lightLockHow: 'Fill the Ofrenda (all four targets) to light the lock.',
    multiball: 'Desfile de Calaveras', jackpotShots: ['ramp:puente', 'orbit:petals', 'scoop:altar', 'bank:calavera'],
    skillLanes: 'dia', kickback: ['L'], kickName: 'Sirena', saveName: 'Ángel',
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
    const bg = a.createLinearGradient(0, 0, 0, 960);
    bg.addColorStop(0, '#1b0b3a'); bg.addColorStop(0.6, '#2a0f4a'); bg.addColorStop(1, '#12061f');
    a.fillStyle = bg; a.fillRect(0, 0, 520, 960);
    // Papel picado strings across the top.
    const cols = ['#ff5fa2', '#ffd36e', '#5ee0c8', '#ff9f1c', '#b46bff', '#ff5f5f'];
    for (const [y, x0] of [[175, 40]]) {
      a.strokeStyle = 'rgba(255,255,255,0.4)'; a.lineWidth = 1;
      a.beginPath(); a.moveTo(x0, y); a.quadraticCurveTo(250, y + 30, 520 - x0, y); a.stroke();
      for (let i = 0; i < 9; i++) {
        const t = (i + 0.5) / 9, x = x0 + (520 - 2 * x0) * t, yy = y + 30 * 4 * t * (1 - t) / 2;
        a.save(); a.translate(x, yy); a.globalAlpha = 0.45;
        a.fillStyle = cols[i % cols.length];
        a.beginPath(); a.moveTo(-14, 0); a.lineTo(14, 0); a.lineTo(14, 26); for (let k = 0; k < 4; k++) { a.lineTo(14 - 3.5 - k * 7, 30); a.lineTo(14 - 7 - k * 7, 26); } a.lineTo(-14, 0); a.fill();
        a.globalAlpha = 0.8; a.fillStyle = '#1b0b3a';
        a.beginPath(); a.arc(0, 10, 4, 0, Math.PI * 2); a.fill();
        a.fillRect(-9, 17, 4, 4); a.fillRect(5, 17, 4, 4);
        a.restore();
      }
    }
    // A big sugar skull under the playfield.
    a.save(); a.translate(250, 615); a.globalAlpha = 0.33;
    a.fillStyle = '#f6efe2';
    a.beginPath(); a.ellipse(0, -10, 72, 66, 0, 0, Math.PI * 2); a.fill();
    a.fillRect(-36, 40, 72, 30);
    a.globalAlpha = 0.5;
    a.fillStyle = '#1b0b3a';
    for (const s of [-1, 1]) {
      a.beginPath(); a.ellipse(s * 27, -12, 19, 21, 0, 0, Math.PI * 2); a.fill();
      a.fillStyle = s < 0 ? '#ff5fa2' : '#5ee0c8';
      for (let k = 0; k < 8; k++) { a.beginPath(); a.ellipse(s * 27 + Math.cos(k * 0.785) * 12, -12 + Math.sin(k * 0.785) * 12, 5, 3, k * 0.785, 0, Math.PI * 2); a.fill(); }
      a.fillStyle = '#1b0b3a';
    }
    a.beginPath(); a.moveTo(0, 14); a.lineTo(-7, 28); a.lineTo(7, 28); a.fill();
    for (let k = -3; k <= 3; k++) a.fillRect(k * 9 - 3, 44, 6, 20);
    a.fillStyle = '#ffd36e'; a.beginPath(); a.arc(0, -52, 8, 0, Math.PI * 2); a.fill();
    a.restore();
    // Marigolds scattered.
    let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 70; i++) {
      const x = 40 + rnd() * 420, y = 540 + rnd() * 400;
      a.fillStyle = rnd() < 0.5 ? 'rgba(255,159,28,0.55)' : 'rgba(255,200,60,0.5)';
      a.beginPath(); a.arc(x, y, 2 + rnd() * 3, 0, Math.PI * 2); a.fill();
    }
    // Candles by the drain.
    for (const x of [150, 175, 325, 350]) {
      a.fillStyle = '#f6efe2'; a.fillRect(x - 4, 905, 8, 20);
      const fl = a.createRadialGradient(x, 900, 0, x, 900, 16); fl.addColorStop(0, 'rgba(255,220,120,0.9)'); fl.addColorStop(1, 'rgba(255,140,40,0)');
      a.fillStyle = fl; a.beginPath(); a.arc(x, 900, 16, 0, Math.PI * 2); a.fill();
    }
    a.save(); a.textAlign = 'center';
    a.font = 'bold 32px Georgia, serif'; a.shadowColor = '#ff9f1c'; a.shadowBlur = 14; a.fillStyle = '#ffe6b0';
    a.fillText('CALAVERAS', 250, 735);
    a.shadowBlur = 0; a.font = 'italic 13px Georgia, serif'; a.fillStyle = '#5ee0c8'; a.fillText('Día de Muertos', 250, 754);
    a.restore();
  },
  drawBumper(g, b, f) {
    // A sugar skull.
    g.save(); g.translate(b.x, b.y);
    g.shadowColor = '#ff5fa2'; g.shadowBlur = 6 + f * 26;
    g.fillStyle = f > 0 ? '#ffffff' : '#f6efe2';
    g.beginPath(); g.ellipse(0, -2, b.r, b.r * 0.92, 0, 0, Math.PI * 2); g.fill();
    g.fillRect(-b.r * 0.5, b.r * 0.55, b.r, b.r * 0.4);
    g.shadowBlur = 0;
    for (const s of [-1, 1]) {
      g.fillStyle = f > 0 ? '#ff5fa2' : '#2a0f4a';
      g.beginPath(); g.ellipse(s * 8, -3, 6, 7, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = s < 0 ? '#ff9f1c' : '#5ee0c8';
      g.beginPath(); g.arc(s * 8, -3, 2.4, 0, Math.PI * 2); g.fill();
    }
    g.fillStyle = '#2a0f4a'; g.beginPath(); g.moveTo(0, 5); g.lineTo(-3, 10); g.lineTo(3, 10); g.fill();
    g.strokeStyle = '#2a0f4a'; g.lineWidth = 1;
    for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(k * 4, 14); g.lineTo(k * 4, 20); g.stroke(); }
    g.fillStyle = '#ff5fa2'; g.beginPath(); g.arc(0, -15, 3, 0, Math.PI * 2); g.fill();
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
      g.fillStyle = on ? ['#ff9f1c', '#ffe6b0', '#e0a060', '#5ee0c8'][i] : 'rgba(255,255,255,0.12)';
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
