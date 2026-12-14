import { standardFrame, topLanes } from '../pinballEngine.js';

/**
 * TRISTRAM: a cursed village above a cathedral that goes down a long way.
 * Layout: the Cathedral door (a scoop) at the top centre with a demon patrolling in front of it,
 * a third flipper on the left wall, the Graveyard ramp from the left round to the right inlane,
 * the Well orbit up the right (past the Scroll spinner) that comes round and drops onto the upper
 * flipper, three brazier bumpers, three tomb drop targets, a red and a blue potion target, and
 * R-U-N rune lanes.
 * Gimmicks: every big shot takes you a level deeper (Cathedral, Catacombs, Caverns, the Abyss,
 * sixteen levels), with a boss every fourth level; the demon takes several hits and drops loot
 * (normal, magic, rare, set, unique). Spinning the Scroll charges the Waystones: outlane saves on
 * both sides. The red potion is a ball save, the blue one lights the Waystones.
 */

const AREAS = ['Cathedral', 'Catacombs', 'Caverns', 'Abyss'];
const BOSSES = ['The Bone Abbot', 'The Flesh Warden', 'The Cave Wyrm', 'The Dread Sovereign'];
const RARITY = [
  { q: 'normal', p: 0.45, c: '#e8e8e8', v: 5000 },
  { q: 'magic', p: 0.30, c: '#6f8cff', v: 15000 },
  { q: 'rare', p: 0.15, c: '#ffe066', v: 40000 },
  { q: 'set', p: 0.06, c: '#3ddc5a', v: 80000 },
  { q: 'unique', p: 0.04, c: '#c8a25a', v: 150000 },
];
const PRE = ['Grim', 'Hallowed', 'Rusted', 'Gilded', 'Blighted', 'Runed', 'Ashen', 'Bone', 'Cursed', 'Vigilant'];
const BASE = ['Blade', 'Maul', 'Shield', 'Helm', 'Ring', 'Amulet', 'Bow', 'Grimoire', 'Gauntlets', 'Scythe'];
const SUF = ['of Embers', 'of the Crypt', 'of Ruin', 'of Dawn', 'of Whispers', 'of the Moth', 'of Thorns'];
const UNIQUES = ["Gravewarden's Lantern", 'The Ninth Bell', "Ashmother's Embrace", "Saint Orrin's Tithe", 'Mourncrown', 'The Pale Ledger'];
const SETS = ["Vigil's Watch", "Penitent's Chain", "Lamplighter's Coat"];
const pick = (a) => a[Math.floor(Math.random() * a.length)];

function rollLoot(boss) {
  // Bosses never drop plain items.
  let acc = 0, tier = RARITY[0];
  const x = boss ? 0.45 + Math.random() * 0.55 : Math.random();
  for (const t of RARITY) { acc += t.p; if (x <= acc) { tier = t; break; } }
  const name = tier.q === 'unique' ? pick(UNIQUES) : tier.q === 'set' ? pick(SETS) : tier.q === 'normal' ? pick(BASE) : tier.q === 'magic' ? `${pick(PRE)} ${pick(BASE)}` : `${pick(PRE)} ${pick(BASE)} ${pick(SUF)}`;
  return { name, ...tier };
}

export default {
  id: 'tristram',
  name: 'Tristram',
  blurb: 'A cursed village above a cathedral that goes down a long way. Beat the demon at the door for loot, descend sixteen levels past four bosses, charge the Waystones, drink the potions.',
  howTo: 'Every ramp, the Well orbit and the Cathedral door take you a level deeper. Slay the demon or roll R-U-N to light the Cathedral for a quest. Clear the tombs to light the lock on the Graveyard ramp.',
  ready: 'THE BELLS TOLL',
  dmd: '#ff4433',
  voice: { wave: 'square', pitch: 0.7 },
  pal: {
    apron: '#1c1410',
    font: 'Georgia, serif',
    wall: '#b08a5a', wallGlow: 'rgba(200,60,30,0.18)', wallWidth: 4, sling: ['rgba(120,20,20,0.35)', '#c0392b'], post: '#d4a24c',
    divider: '#8c6d46', bumper: ['#ffcc66', '#ff5a1f', '#3a0d05'], bumperRing: '#d4a24c', bumperCap: '#ffdd88', scoop: '#d4a24c',
    drop: '#9aa0a6', standup: '#c0392b', lane: '#ff8844', mode: '#ff3b2f', ramp: 'rgba(120,110,95,0.35)', rampRail: 'rgba(200,170,120,0.85)',
    orbit: 'rgba(160,120,80,0.3)', flipper: ['#e8dcc4', '#8b1a1a', '#ff5a1f'], spinner: '#d4a24c', save: '#ff4433', kick: '#7f6bff',
    ball: ['#dcdcdc', '#4a4a4a'], ballGlow: 'rgba(255,90,30,0.6)',
  },
  arrows: [
    { key: 'ramp:graveyard', x: 150, y: 518, a: -1.75 },
    { key: 'group:potions', x: 250, y: 600 },
    { key: 'mover:demon', x: 250, y: 318 },
    { key: 'scoop:cathedral', x: 250, y: 218 },
    { key: 'bank:tombs', x: 372, y: 473, a: 0 },
    { key: 'orbit:well', x: 442, y: 600 },
  ],
  modeRing: { y: 700, r: 112, a0: Math.PI * 1.15, a1: Math.PI * 1.85 },
  build(B) {
    standardFrame(B);
    topLanes(B, 'runes', [278, 322, 368, 412], 110, 170);
    B.flipper(52, 400, 1, { len: 60, r0: 10, r1: 5, rest: 0.55, up: -0.35 });
    B.wall([[34, 370], [58, 392]], { e: 0.3 }); // keeps the ball off the pivot
    B.scoop('cathedral', 250, 175, [0, 340], { jitter: 360 });
    B.mover('demon', { a: [150, 255], b: [350, 255], period: 7, r: 17, kind: 'target', hp: 3 });
    B.bumper(0, 380, 300, 22); B.bumper(1, 335, 360, 22); B.bumper(2, 415, 370, 20);
    for (const [y0, y1] of [[430, 456], [460, 486], [490, 516]]) B.drop('tombs', 404, y0, 404, y1);
    B.standup('potions', 196, 560, 220, 560, { color: '#e03131' });
    B.standup('potions', 280, 560, 304, 560, { color: '#3b5bdb' });
    B.spinner('scroll', 412, 552, 464, 552);
    B.rail('graveyard', 'ramp', [[150, 480], [145, 400], [150, 330], [175, 280], [230, 230], [300, 215], [370, 220], [425, 260], [440, 330], [436, 450], [428, 560], [412, 640], [400, 690]]);
    B.rail('well', 'orbit', [[444, 540], [446, 300], [430, 170], [370, 80], [300, 45], [230, 40], [160, 52], [100, 95], [64, 170], [54, 260], [58, 330]]);
    B.label('TOMBS', 380, 473, { rot: Math.PI / 2, color: '#9aa0a6' });
    B.label('SCROLL', 438, 572, { color: '#d4a24c', size: 8 });
  },
  rules: {
    ranks: ['Peasant', 'Militia', 'Squire', 'Crusader', 'Templar', 'Paladin of the Dawn', 'Demonbane', 'Lightbringer'],
    modeWord: 'QUEST', modeScoop: 'scoop:cathedral', modeScoopName: 'Cathedral door',
    lightModeOn: ['lanesdone:runes', 'slain'], lightModeHow: 'Slay the demon at the door or roll R-U-N to light the Cathedral door.',
    lockShot: 'ramp:graveyard', lockName: 'Graveyard', lightLockOn: ['bankdone:tombs'], lockHow: 'shoot the Graveyard ramp.', lightLockHow: 'Clear the three tombs to light the lock.',
    multiball: 'Abyssal Gate', jackpotShots: ['ramp:graveyard', 'orbit:well', 'scoop:cathedral', 'mover:demon'],
    skillLanes: 'runes', kickback: null, kickName: 'Waystone', saveName: 'Resurrect',
    wizard: { name: 'Into the Abyss', intro: 'THE BOTTOM OF THE WORLD' },
    modes: [
      { id: 'crypt', name: 'Purge the Crypt', goal: 'hit the demon', shots: ['mover:demon'], need: 4, time: 50, intro: 'STRIKE THE DEMON' },
      { id: 'shift', name: 'Graveyard Shift', goal: 'shoot the Graveyard ramp', shots: ['ramp:graveyard'], need: 4, time: 45, intro: 'THE DEAD WALK' },
      { id: 'scrolls', name: 'Lost Scrolls', goal: 'spin the Scroll and shoot the Well', shots: ['spinner:scroll', 'orbit:well'], need: 5, time: 45, intro: 'FIND THE PAGES' },
      { id: 'altar', name: 'Desecrated Altar', goal: 'the Cathedral door and the tombs', shots: ['scoop:cathedral', 'bank:tombs'], need: 5, time: 50, intro: 'CLEANSE IT' },
      { id: 'halls', name: 'The Sightless Halls', goal: 'any ramp, the Well or the door, in the dark', shots: ['ramp:graveyard', 'orbit:well', 'scoop:cathedral'], need: 4, time: 40, gim: 'dark', x: 2, intro: 'YOUR TORCH GUTTERS' },
    ],
  },
  hooks: {
    init(api) { Object.assign(api.G.gim, { level: 1, boss: null, kills: 0, loot: null, spins: 0, respawn: 0 }); },
    ball(api) { api.G.gim.spins = 0; },
    hit(api, kind, id, ball, idx) {
      const G = api.G, gm = G.gim;
      if (kind === 'mover' && id === 'demon') {
        const st = G.mv[0];
        st.hp--;
        api.sound('mover');
        if (st.hp > 0) { if (gm.boss) api.say(gm.boss.toUpperCase(), `${st.hp} TO GO`, 900); return; }
        st.on = false;
        gm.respawn = G.now + 6;
        gm.kills++;
        const boss = !!gm.boss;
        const loot = rollLoot(boss);
        gm.loot = { ...loot, until: G.now + 3.5 };
        api.add((boss ? 250_000 : 25_000) + loot.v);
        api.say(boss ? `${gm.boss.toUpperCase()} SLAIN` : 'DEMON SLAIN', `${loot.q.toUpperCase()}: ${loot.name.toUpperCase()}`, 3000);
        api.sound(boss || loot.q === 'unique' || loot.q === 'set' ? 'big' : 'award');
        if (loot.q === 'unique' && Math.random() < 0.3) api.giveExtra();
        gm.boss = null;
        api.event('slain');
      } else if (kind === 'standup' && id === 'potions') {
        if (idx === 0) { api.save(10); api.say('HEALTH POTION', 'BALL SAVE 10s', 1400); }
        else { api.lightKick('L'); api.lightKick('R'); api.say('MANA POTION', 'WAYSTONES LIT', 1400); }
      } else if (kind === 'spin') {
        gm.spins += idx;
        if (gm.spins >= 20) { gm.spins = 0; api.G.kick.L = api.G.kick.R = true; api.say('SCROLL READ', 'WAYSTONES LIT', 1400); }
      }
    },
    shot(api, key) {
      const G = api.G, gm = G.gim;
      if (!/^(ramp|orbit|scoop):/.test(key) || G.mode !== 'play' || gm.level >= 16) return;
      gm.level++;
      const area = AREAS[Math.floor((gm.level - 1) / 4)];
      if (gm.level % 4 === 0) {
        gm.boss = BOSSES[gm.level / 4 - 1];
        const st = G.mv[0];
        st.on = true; st.hp = 5 + gm.level / 2;
        api.say(gm.boss.toUpperCase(), `${area.toUpperCase()} ${gm.level}`, 2500);
        api.sound('mode');
      } else if (!G.run) api.say(`${area.toUpperCase()} ${gm.level}`, 'YOU DESCEND', 1100);
      api.add(gm.level * 5000);
    },
    tick(api) {
      const G = api.G, gm = G.gim, st = G.mv[0];
      if (!st.on && G.now > gm.respawn) { st.on = true; st.hp = 2 + Math.floor(gm.level / 4); }
    },
    view(api) {
      const gm = api.G.gim;
      const loot = gm.loot && api.G.now < gm.loot.until ? gm.loot : null;
      return { lv: gm.level, bs: gm.boss ? 1 : 0, hp: api.G.mv[0].hp, lo: loot ? [loot.name, loot.c] : 0 };
    },
    status(api) {
      const gm = api.G.gim;
      return `${AREAS[Math.floor((gm.level - 1) / 4)]} level ${gm.level} of 16. ${gm.boss ? gm.boss + ' bars the way. ' : ''}Demons slain: ${gm.kills}. Scroll ${gm.spins} / 20.`;
    },
    statusKey(api) { const gm = api.G.gim; return `${gm.level}|${gm.boss}|${gm.kills}|${gm.spins}`; },
  },
  art(a) {
    a.fillStyle = '#100a08'; a.fillRect(0, 0, 520, 960);
    // Stone flags.
    let seed = 3; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let y = 0; y < 960; y += 34) for (let x = (y / 34) % 2 ? -20 : 0; x < 520; x += 44) {
      const v = 18 + rnd() * 14;
      a.fillStyle = `rgb(${v + 6},${v},${v - 4})`; a.fillRect(x + 1, y + 1, 42, 32);
    }
    const glow = a.createRadialGradient(250, 180, 10, 250, 180, 300); glow.addColorStop(0, 'rgba(180,40,20,0.35)'); glow.addColorStop(1, 'rgba(0,0,0,0)');
    a.fillStyle = glow; a.fillRect(0, 0, 520, 960);
    // The cathedral front.
    a.save(); a.fillStyle = 'rgba(8,4,4,0.85)';
    a.beginPath(); a.moveTo(170, 240); a.lineTo(170, 120); a.lineTo(200, 70); a.lineTo(230, 120); a.lineTo(230, 90); a.lineTo(250, 40); a.lineTo(270, 90); a.lineTo(270, 120); a.lineTo(300, 70); a.lineTo(330, 120); a.lineTo(330, 240); a.closePath(); a.fill();
    const rose = a.createRadialGradient(250, 120, 2, 250, 120, 18); rose.addColorStop(0, '#ffcc66'); rose.addColorStop(1, '#8b1a1a');
    a.fillStyle = rose; a.beginPath(); a.arc(250, 120, 16, 0, Math.PI * 2); a.fill();
    a.strokeStyle = '#1a0d08'; a.lineWidth = 2;
    for (let k = 0; k < 8; k++) { a.beginPath(); a.moveTo(250, 120); a.lineTo(250 + Math.cos(k * 0.785) * 16, 120 + Math.sin(k * 0.785) * 16); a.stroke(); }
    a.restore();
    // Graveyard on the left.
    for (const [x, y, s] of [[70, 470, 1], [100, 600, 0.9], [150, 650, 0.8], [60, 650, 0.8]]) {
      a.save(); a.translate(x, y); a.scale(s, s); a.fillStyle = 'rgba(90,85,80,0.45)';
      a.beginPath(); a.moveTo(-12, 20); a.lineTo(-12, -6); a.arc(0, -6, 12, Math.PI, 0); a.lineTo(12, 20); a.fill();
      a.fillStyle = 'rgba(0,0,0,0.5)'; a.fillRect(-1.5, -12, 3, 16); a.fillRect(-6, -6, 12, 3);
      a.restore();
    }
    // Village houses at the bottom of the field.
    for (const [x, w, h] of [[300, 50, 40], [355, 40, 52], [190, 46, 36]]) {
      a.fillStyle = 'rgba(10,6,4,0.75)';
      a.beginPath(); a.moveTo(x, 690); a.lineTo(x, 690 - h); a.lineTo(x + w / 2, 690 - h - 22); a.lineTo(x + w, 690 - h); a.lineTo(x + w, 690); a.fill();
      a.fillStyle = 'rgba(255,170,60,0.6)'; a.fillRect(x + w / 2 - 5, 690 - h + 10, 10, 10);
    }
    // Embers.
    for (let i = 0; i < 90; i++) { a.fillStyle = `rgba(255,${80 + rnd() * 100},30,${0.2 + rnd() * 0.5})`; a.fillRect(rnd() * 520, rnd() * 960, 2, 2); }
    a.save(); a.textAlign = 'center';
    a.font = 'bold 34px Georgia, serif'; a.shadowColor = '#ff3b2f'; a.shadowBlur = 16; a.fillStyle = '#e8c08a';
    a.fillText('TRISTRAM', 250, 742);
    a.shadowBlur = 0; a.font = 'italic 12px Georgia, serif'; a.fillStyle = '#c0392b'; a.fillText('the cathedral goes deeper', 250, 760);
    a.restore();
  },
  drawMover(g, m, x, y, hit, t, v) {
    const boss = v.ex?.bs;
    const r = boss ? 22 : 17;
    g.save(); g.translate(x, y);
    // Horned imp (boss: larger and burning).
    g.shadowColor = boss ? '#ff8800' : '#ff2200'; g.shadowBlur = 10 + hit * 25;
    g.fillStyle = hit > 0 ? '#ffffff' : boss ? '#5a1a0a' : '#7a1010';
    g.beginPath(); g.ellipse(0, 2, r * 0.85, r, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.moveTo(-r * 0.6, -r * 0.6); g.quadraticCurveTo(-r * 1.1, -r * 1.3, -r * 0.4, -r * 1.5); g.lineTo(-r * 0.25, -r * 0.8); g.fill();
    g.beginPath(); g.moveTo(r * 0.6, -r * 0.6); g.quadraticCurveTo(r * 1.1, -r * 1.3, r * 0.4, -r * 1.5); g.lineTo(r * 0.25, -r * 0.8); g.fill();
    g.shadowBlur = 0;
    g.fillStyle = '#ffdd33';
    g.beginPath(); g.ellipse(-r * 0.3, -r * 0.15, 3, 2, 0.4, 0, Math.PI * 2); g.ellipse(r * 0.3, -r * 0.15, 3, 2, -0.4, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#1a0000'; g.fillRect(-r * 0.35, r * 0.3, r * 0.7, 3);
    // Health pips.
    const hp = v.ex?.hp ?? 0;
    for (let i = 0; i < Math.min(12, hp); i++) { g.fillStyle = '#e03131'; g.fillRect(-hp * 3 + i * 6, -r * 1.9, 4, 4); }
    g.restore();
  },
  drawUnderBalls(g, v) {
    // Depth: sixteen lamps down a stair, by area colour.
    const lv = v.ex?.lv ?? 1;
    const cols = ['#d4a24c', '#9aa0a6', '#5ea0ff', '#ff3b2f'];
    for (let i = 0; i < 16; i++) {
      const row = Math.floor(i / 4), col = i % 4;
      const x = 205 + col * 30, y = 640 + row * 15;
      g.fillStyle = i < lv ? cols[row] : 'rgba(255,255,255,0.07)';
      if (i === lv - 1) { g.shadowColor = cols[row]; g.shadowBlur = 12; }
      g.fillRect(x - 9, y - 4, 18, 8); g.shadowBlur = 0;
    }
    g.font = 'bold 9px Georgia, serif'; g.textAlign = 'center'; g.fillStyle = 'rgba(232,192,138,0.6)';
    g.fillText('DEPTH', 250, 628);
  },
  drawTop(g, v, t) {
    const lo = v.ex?.lo;
    if (!lo) return;
    // A loot beam where the demon fell.
    const x = v.mv?.[0] ?? 250;
    g.save();
    const beam = g.createLinearGradient(0, 120, 0, 280); beam.addColorStop(0, 'rgba(0,0,0,0)'); beam.addColorStop(1, lo[1]);
    g.globalAlpha = 0.5 + 0.2 * Math.sin(t * 8); g.fillStyle = beam; g.fillRect(x - 5, 120, 10, 160);
    g.globalAlpha = 1; g.font = 'bold 13px Georgia, serif'; g.textAlign = 'center';
    g.fillStyle = '#000'; g.fillText(lo[0], x + 1, 296); g.fillStyle = lo[1]; g.fillText(lo[0], x, 295);
    g.restore();
  },
};
