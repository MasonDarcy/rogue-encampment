import { h } from '../util.js';

/**
 * Hyrule Tracker: Ship of Harkinian co-op, live, from our Anchor server (server/src/modules/hyrule.js).
 *
 * For each Anchor room and team: who's playing and where, the team's inventory as of its last
 * save (SoH sends the whole save when someone saves; Autosave keeps it fresh), randomizer checks
 * done per area (live), and a feed of what everyone finds. With the seed's spoiler file in
 * Shared Files › OoT Randomizer it also shows how many checks each area has in that seed.
 * Numbers → names come from hyruleData.json, built from SoH's source (tools/build-hyrule-data.py).
 */

let DATA = null;
let dataLoad = null;
const loadData = () => (dataLoad ??= fetch('/js/activities/hyruleData.json').then((r) => r.json()).then((d) => { DATA = d; }));

const bit = (v, n) => ((v >>> n) & 1) === 1;
const field = (v, shift, bits) => (v >>> shift) & ((1 << bits) - 1);
const ago = (t) => {
  const s = Math.max(0, (Date.now() - t) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.round(s / 60)} min ago`;
  if (s < 86400) return `${Math.round(s / 3600)} h ago`;
  return `${Math.round(s / 86400)} d ago`;
};
const rgb = (c) => (c ? `rgb(${c[0]},${c[1]},${c[2]})` : '#7c7');

// The save's bit fields, as the pause menu shows them.
const EQUIP = [
  ['Swords', [['Kokiri Sword', 0], ['Master Sword', 1], ['Giant\'s Knife', 2, 'bgs']]],
  ['Shields', [['Deku Shield', 4], ['Hylian Shield', 5], ['Mirror Shield', 6]]],
  ['Tunics', [['Kokiri Tunic', 8], ['Goron Tunic', 9], ['Zora Tunic', 10]]],
  ['Boots', [['Kokiri Boots', 12], ['Iron Boots', 13], ['Hover Boots', 14]]],
];
const UPGRADES = [
  ['Quiver', 0, ['', '30', '40', '50']],
  ['Bomb Bag', 3, ['', '20', '30', '40']],
  ['Strength', 6, ['', 'Goron Bracelet', 'Silver Gauntlets', 'Golden Gauntlets']],
  ['Scale', 9, ['', 'Silver Scale', 'Golden Scale']],
  ['Wallet', 12, ['99', '200', '500', '999']],
  ['Seed Bag', 14, ['', '30', '40', '50']],
  ['Sticks', 17, ['', '10', '20', '30']],
  ['Nuts', 20, ['', '20', '30', '40']],
];
const MEDALLIONS = [['Forest', '#3c3'], ['Fire', '#e43'], ['Water', '#38e'], ['Spirit', '#e93'], ['Shadow', '#a4e'], ['Light', '#ee5']];
const SONGS = [['Minuet of Forest', '#3c3'], ['Bolero of Fire', '#e43'], ['Serenade of Water', '#38e'], ['Requiem of Spirit', '#e93'],
  ['Nocturne of Shadow', '#a4e'], ['Prelude of Light', '#ee5'], ['Zelda\'s Lullaby', '#9df'], ['Epona\'s Song', '#c96'],
  ['Saria\'s Song', '#7d7'], ['Sun\'s Song', '#fd4'], ['Song of Time', '#8af'], ['Song of Storms', '#aaa']];
const STONES = [['Kokiri\'s Emerald', '#3c6'], ['Goron\'s Ruby', '#e33'], ['Zora\'s Sapphire', '#39f']];
const DUNGEONS = [[0, 'Deku Tree'], [1, 'Dodongo\'s Cavern'], [2, 'Jabu-Jabu'], [3, 'Forest Temple'], [4, 'Fire Temple'], [5, 'Water Temple'],
  [6, 'Spirit Temple'], [7, 'Shadow Temple'], [8, 'Bottom of the Well'], [9, 'Ice Cavern'], [11, 'Gerudo Training'], [12, 'Thieves\' Hideout'], [13, 'Ganon\'s Castle'], [10, 'Ganon\'s Tower']];
const AMMO_SLOTS = new Set([0, 1, 2, 3, 6, 8, 14]);

export function mount(container, ctx) {
  let S = ctx.snapshot ?? { rooms: [], tap: {} };
  let roomId = localStorage.getItem('campfire.hyrule.room');
  let teamId = null;
  const open = new Set(); // expanded areas
  let destroyed = false;

  const top = h('div', { class: 'hy-top' });
  const body = h('div', { class: 'hy-body' }, h('div', { class: 'hy-empty' }, 'Opening the map of Hyrule…'));
  const root = h('div', { class: 'hy-root' }, top, body);
  container.appendChild(root);

  ctx.onOp((op) => { if (op?.t === 'state') { S = op; render(); } });
  const tick = setInterval(() => { if (!destroyed) renderTimes(); }, 30_000);
  loadData().then(() => { if (!destroyed) render(); });

  function pickRoom() {
    const rooms = S.rooms ?? [];
    let room = rooms.find((r) => r.id === roomId) ?? rooms[0] ?? null;
    if (room) roomId = room.id;
    let team = room?.teams.find((t) => t.id === teamId)
      ?? room?.teams.filter((t) => t.save || t.done.length || t.feed.length).sort((a, b) => (b.savedAt ?? 0) - (a.savedAt ?? 0))[0]
      ?? room?.teams[0] ?? null;
    if (team) teamId = team.id;
    return { room, team };
  }

  function render() {
    if (!DATA) return;
    const { room, team } = pickRoom();
    renderTop(room, team);
    if (!room) { body.replaceChildren(setupHelp()); return; }
    body.replaceChildren(
      players(room, team),
      h('div', { class: 'hy-cols' },
        h('div', { class: 'hy-col' }, team?.save ? inventory(team) : h('div', { class: 'hy-card hy-wait' }, 'No save yet. The inventory shows up when someone on this team saves (turn on Autosave in SoH to keep it fresh).'), team?.save ? dungeons(team.save) : null),
        h('div', { class: 'hy-col' }, checks(team), feedList(room, team))));
    // Medallion, stone and song colours (a CSS variable can't be set through a style object).
    for (const el of body.querySelectorAll('[data-c]')) el.style.setProperty('--c', el.dataset.c);
  }

  function renderTop(room, team) {
    const rooms = S.rooms ?? [];
    const status = S.tap?.connected
      ? h('span', { class: 'hy-dot on', title: 'Connected to the co-op server' }, 'LIVE')
      : h('span', { class: 'hy-dot', title: S.tap?.error ? `Can't reach the co-op server (${S.tap.error})` : 'Waiting for the co-op server' }, 'OFFLINE');
    const roomSel = rooms.length > 1 ? h('select', { class: 'hy-select', title: 'Anchor room', onchange: (e) => { roomId = e.target.value; teamId = null; localStorage.setItem('campfire.hyrule.room', roomId); render(); } },
      rooms.map((r) => h('option', { value: r.id, selected: r.id === room?.id }, `Room ${r.id}`))) : room ? h('span', { class: 'hy-room' }, `Room ${room.id}`) : null;
    const teams = room && room.teams.length > 1 ? h('div', { class: 'hy-tabs' }, room.teams.map((t) => h('button', {
      class: `hy-tab ${t.id === team?.id ? 'on' : ''}`, onclick: () => { teamId = t.id; render(); },
    }, t.id === 'default' ? 'Team' : `Team ${t.id}`))) : null;
    top.replaceChildren(...[
      h('div', { class: 'hy-logo' }, h('span', { class: 'hy-tri' }, '▲'), 'HYRULE', h('b', null, 'TRACKER')),
      roomSel, teams, h('span', { class: 'hy-spacer' }), status,
      room ? h('button', { class: 'hy-icon-btn', title: 'Forget this room (it comes back if anyone plays in it again)', onclick: () => {
        if (confirm(`Forget room ${room.id} and its history?`)) ctx.send({ t: 'forget', room: room.id }).catch(() => {});
      } }, '✕') : null].filter(Boolean)); // replaceChildren would print a null as text
  }

  function setupHelp() {
    return h('div', { class: 'hy-card hy-help' },
      h('h3', null, 'Nobody has played yet'),
      h('p', null, 'This tracker follows Ship of Harkinian co-op on our own server. To show up here:'),
      h('ol', null,
        h('li', null, 'Use SoH 9.3.2 (Arcade › Zelda: Ocarina of Time has the link).'),
        h('li', null, 'In SoH: Network › Anchor. Host ', h('code', null, '10.62.26.175'), ', port ', h('code', null, '43383'), ', your name, a Room ID your friends also use. Same Team ID to share items.'),
        h('li', null, 'Enable it at the file select screen and load a file.'),
        h('li', null, 'Randomizer: put the seed\'s spoiler .json in Shared Files › OoT Randomizer and the tracker knows every check in the seed.')),
      S.tap?.connected ? null : h('p', { class: 'hy-warn' }, 'The tracker can\'t reach the co-op server right now.'));
  }

  function players(room, team) {
    const list = room.players.filter((p) => !team || p.team === team.id).sort((a, b) => (b.online - a.online) || a.name.localeCompare(b.name));
    const versions = new Set(list.filter((p) => p.online && p.version).map((p) => p.version));
    const seeds = new Set(list.filter((p) => p.online && p.seed).map((p) => p.seed));
    return h('div', { class: 'hy-players' },
      list.map((p) => {
        const scene = p.scene != null ? DATA.scenes[p.scene] : null;
        return h('div', { class: `hy-player ${p.online ? '' : 'off'}` },
          h('span', { class: 'hy-swatch', style: { background: rgb(p.color) } }),
          h('div', { class: 'hy-pinfo' },
            h('div', { class: 'hy-pname' }, p.name, p.complete ? h('span', { class: 'hy-badge' }, '★ beat the game') : null),
            h('div', { class: 'hy-psub' }, !p.online ? `offline · ${ago(p.seen)}` : !p.saveLoaded ? 'at the file select' : scene ? `${scene[0]}${scene[1] >= 0 && !scene[0].includes(DATA.areas[scene[1]]) ? ` · ${DATA.areas[scene[1]]}` : ''}` : 'in Hyrule')));
      }),
      versions.size > 1 ? h('div', { class: 'hy-warn' }, 'Different SoH versions on this team: items won\'t sync. Everyone needs the same download.') : null,
      seeds.size > 1 ? h('div', { class: 'hy-warn' }, 'Different randomizer seeds on this team: everyone should load the same spoiler file.') : null);
  }

  function inventory(team) {
    const s = team.save;
    const slots = Array.from({ length: 24 }, (_, i) => {
      const id = s.items[i];
      const has = id != null && id !== DATA.itemNone && DATA.items[id];
      return h('div', { class: `hy-slot ${has ? 'has' : ''}`, title: has ? DATA.items[id] : '' },
        has ? DATA.items[id] : '',
        has && AMMO_SLOTS.has(i) && s.ammo[i] ? h('span', { class: 'hy-ammo' }, String(s.ammo[i])) : null);
    });
    const eq = EQUIP.map(([label, list]) => h('div', { class: 'hy-eq-row' },
      h('span', { class: 'hy-eq-label' }, label),
      list.map(([name, b, flag]) => {
        const has = bit(s.equipment, b);
        const nm = flag === 'bgs' && s.bgs ? 'Biggoron\'s Sword' : name;
        return h('span', { class: `hy-chip ${has ? 'has' : ''}` }, nm);
      })));
    const ups = UPGRADES.map(([label, shift, names]) => {
      const lv = field(s.upgrades, shift, label === 'Wallet' ? 2 : 3);
      const txt = names[lv] ?? String(lv);
      return h('span', { class: `hy-chip ${lv ? 'has' : ''}`, title: label }, txt && txt !== label && !/^\d+$/.test(txt) ? txt : `${label}${txt ? ` ${txt}` : ''}`);
    });
    const hearts = s.health / 16;
    const pieces = (s.quest >>> 28) & 0xF;
    return h('div', { class: 'hy-card hy-inv' },
      h('div', { class: 'hy-card-head' }, h('h3', null, 'Inventory'),
        h('span', { class: 'hy-muted', 'data-ago': team.savedAt }, `as of ${team.savedBy ? `${team.savedBy}'s save` : 'the last save'}, ${ago(team.savedAt)}`)),
      h('div', { class: 'hy-stats' },
        h('span', { class: 'hy-hearts', title: `${hearts} heart containers${pieces ? `, ${pieces}/4 pieces` : ''}` }, '♥ ', String(hearts), pieces ? h('small', null, ` +${pieces}/4`) : null, s.doubleDefense ? h('small', null, ' ⛨') : null),
        h('span', { title: 'Magic' }, s.magic ? (s.magic === 2 ? '✦ Double magic' : '✦ Magic') : h('span', { class: 'hy-muted' }, 'no magic')),
        h('span', { title: 'Gold Skulltula tokens' }, '☠ ', String(s.skulls)),
        s.triforce ? h('span', { title: 'Triforce pieces' }, '▲ ', String(s.triforce)) : null,
        bit(s.quest, 21) ? h('span', null, 'Stone of Agony') : null,
        bit(s.quest, 22) ? h('span', null, 'Gerudo Card') : null),
      h('div', { class: 'hy-slots' }, slots),
      h('div', { class: 'hy-eq' }, eq),
      h('div', { class: 'hy-ups' }, ups),
      h('div', { class: 'hy-quest' },
        h('div', { class: 'hy-row' }, MEDALLIONS.map(([n, c], i) => h('span', { class: `hy-medal ${bit(s.quest, i) ? 'has' : ''}`, dataset: { c }, title: `${n} Medallion` }, n))),
        h('div', { class: 'hy-row' }, STONES.map(([n, c], i) => h('span', { class: `hy-medal stone ${bit(s.quest, 18 + i) ? 'has' : ''}`, dataset: { c }, title: n }, n.replace(/'s .*/, '')))),
        h('div', { class: 'hy-songs' }, SONGS.map(([n, c], i) => h('span', { class: `hy-song ${bit(s.quest, 6 + i) ? 'has' : ''}`, dataset: { c }, title: n }, '♪ ', n)))));
  }

  function dungeons(s) {
    return h('div', { class: 'hy-card' },
      h('h3', null, 'Dungeons'),
      h('table', { class: 'hy-dun' },
        h('tr', null, h('th', null, ''), h('th', { title: 'Map' }, 'Map'), h('th', { title: 'Compass' }, 'Comp'), h('th', { title: 'Boss key' }, 'Boss'), h('th', { title: 'Small keys in hand' }, 'Keys')),
        DUNGEONS.map(([i, n]) => {
          const di = s.dungeonItems[i] ?? 0, keys = s.keys[i];
          if (!di && !(keys > 0) && i > 9) return null; // the late ones only once they matter
          return h('tr', null, h('td', null, n),
            h('td', null, bit(di, 2) ? '●' : '·'), h('td', null, bit(di, 1) ? '●' : '·'), h('td', null, bit(di, 0) ? '🗝' : '·'),
            h('td', null, keys > 0 ? String(keys) : '·'));
        })));
  }

  function checks(team) {
    if (!team) return null;
    const done = new Set(team.done);
    const inSeed = team.spoiler ? new Set(team.spoiler.checks) : null;
    const byArea = new Map();
    const add = (rc, isDone) => {
      const c = DATA.checks[rc];
      if (!c) return;
      const a = c[1] >= 0 ? c[1] : DATA.areas.length;
      if (!byArea.has(a)) byArea.set(a, { done: [], todo: [] });
      byArea.get(a)[isDone ? 'done' : 'todo'].push(rc);
    };
    if (inSeed) for (const rc of inSeed) add(rc, done.has(rc));
    else for (const rc of done) add(rc, true);
    const total = inSeed ? inSeed.size : null;
    const doneCount = inSeed ? [...inSeed].filter((rc) => done.has(rc)).length : done.size;
    const areas = [...byArea.entries()].sort((a, b) => a[0] - b[0]);
    return h('div', { class: 'hy-card hy-checks' },
      h('div', { class: 'hy-card-head' }, h('h3', null, 'Checks'),
        h('span', { class: 'hy-muted' }, total ? `${doneCount} of ${total} · seed ${team.seed}` : team.save?.rando === false ? 'not a randomizer file' : `${doneCount} done`)),
      !inSeed && team.seed ? h('p', { class: 'hy-muted small' }, 'Put this seed\'s spoiler .json in Shared Files › OoT Randomizer to see how many checks each area has.') : null,
      areas.length ? areas.map(([a, { done: d, todo }]) => {
        const name = DATA.areas[a] ?? 'Elsewhere';
        const all = d.length + todo.length;
        const isOpen = open.has(a);
        return h('div', { class: `hy-area ${inSeed && !todo.length ? 'clear' : ''}` },
          h('button', { class: 'hy-area-head', onclick: () => { isOpen ? open.delete(a) : open.add(a); render(); } },
            h('span', { class: 'hy-area-name' }, isOpen ? '▾ ' : '▸ ', name),
            inSeed ? h('span', { class: 'hy-bar' }, h('span', { style: { width: `${Math.round((100 * d.length) / all)}%` } })) : null,
            h('span', { class: 'hy-count' }, inSeed ? `${d.length}/${all}` : String(d.length))),
          isOpen ? h('ul', { class: 'hy-list' },
            [...d.map((rc) => [rc, true]), ...todo.map((rc) => [rc, false])].sort((x, y) => DATA.checks[x[0]][0].localeCompare(DATA.checks[y[0]][0]))
              .map(([rc, ok]) => h('li', { class: ok ? 'ok' : '' }, ok ? '✓ ' : '○ ', DATA.checks[rc][0]))) : null);
      }) : h('p', { class: 'hy-muted' }, 'No checks yet.'));
  }

  function feedList(room, team) {
    const items = (team?.feed ?? []).slice(-40).reverse();
    const what = (e) => {
      if (e.kind === 'item') return ['found ', h('b', null, (e.mod === 0 ? DATA.gi[e.item] : DATA.rg[e.item]) ?? `item ${e.item}`)];
      if (e.kind === 'check') return ['checked ', h('b', null, DATA.checks[e.rc]?.[4] ?? DATA.checks[e.rc]?.[0] ?? `check ${e.rc}`)];
      if (e.kind === 'complete') return [h('b', null, 'beat Ganon!')];
      return [];
    };
    return h('div', { class: 'hy-card hy-feed' },
      h('h3', null, 'What\'s been found'),
      items.length ? h('ul', null, items.map((e) => h('li', null,
        h('span', { class: 'hy-swatch sm', style: { background: rgb(e.color) } }),
        h('span', { class: 'hy-who' }, e.who), ' ', ...what(e),
        h('span', { class: 'hy-when', 'data-ago': e.at }, ago(e.at))))) : h('p', { class: 'hy-muted' }, 'Nothing yet.'));
  }

  function renderTimes() {
    for (const el of root.querySelectorAll('[data-ago]')) {
      const t = Number(el.dataset.ago);
      if (el.classList.contains('hy-when')) el.textContent = ago(t);
    }
  }

  render();
  return {
    destroy() {
      destroyed = true;
      clearInterval(tick);
      root.remove();
    },
  };
}
