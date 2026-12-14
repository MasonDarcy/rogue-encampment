import { state, call, on, user } from './state.js';
import { h, add, iconBtn, avatar, toast } from './util.js';
import { icon } from './icons.js';
import { openModal, confirmDialog, promptDialog } from './ui.js';
import { tuneMusic } from './audioHub.js';

/**
 * Activities: shared interactive things that live in the sidebar (a whiteboard, the Game of Life…).
 *
 * This file is the frame every activity sits in: the header, who's here, joining and leaving,
 * and the live connection. An activity module only exports `mount(container, ctx)` and gets:
 *   ctx.snapshot        the state when it opened
 *   ctx.send(op)        an operation for the server (persisted + broadcast); returns a promise
 *   ctx.ephemeral(data) a throwaway live message to everyone else here (cursors, previews)
 *   ctx.onOp(fn)        operations from others (or from the server, e.g. a simulation tick)
 *   ctx.onEphemeral(fn) ephemeral messages: fn(data, fromUserId)
 *   ctx.module, ctx.me, ctx.user(id)
 * and returns { destroy() }.
 *
 * To add an activity: write activities/<name>.js and add an entry below (plus a server type in
 * server/src/modules/ if it needs to store or simulate anything).
 */

export const ACTIVITY_TYPES = {
  whiteboard: {
    label: 'Whiteboard',
    icon: 'wbPen',
    blurb: 'Draw, sketch and paste screenshots together, live. Smart pen snaps rough shapes into neat ones.',
    load: () => import('./activities/whiteboard.js'),
  },
  life: {
    label: 'Game of Life',
    icon: 'grid',
    blurb: 'Conway\'s cellular automaton. Draw cells or drop in famous patterns and watch them evolve together.',
    load: () => import('./activities/life.js'),
  },
  scrabble: {
    label: 'Scrabble',
    icon: 'tile',
    blurb: 'Friends Scrabble on the Warcraft II field: pick a hero, spend war powers and charms. Each Scrabble activity is its own game.',
    load: () => import('./activities/scrabble.js'),
  },
  arcade: {
    label: 'Arcade',
    icon: 'gamepad',
    blurb: 'Play SNES games together: one person hosts and streams, friends grab a controller seat. Load your own games, add ROM-hack mods.',
    load: () => import('./activities/arcade.js'),
  },
  wiki: {
    label: 'WIKI//TERM',
    icon: 'terminal',
    blurb: 'Browse Wikipedia together on a phosphor terminal. Anyone can jump to an article or scroll, and everyone follows (or reads on their own).',
    load: () => import('./activities/wiki.js'),
  },
  steam: {
    label: 'STEAM//NET',
    icon: 'signal',
    blurb: 'Live Steam telemetry on a cyberpunk console: most-played charts, player signals, store feeds and game dossiers. Anyone can jack into a game and everyone follows.',
    load: () => import('./activities/steam.js'),
  },
  patchnotes: {
    label: 'PATCH//NOTES',
    icon: 'terminal',
    blurb: 'Every change to Campfire and to our two WoW servers (Runeword and BG3), straight from the code history, on a phosphor terminal: what changed, when, and where in the code. A tab per project. Pick a build and everyone follows (or reads on their own).',
    load: () => import('./activities/patchnotes.js'),
  },
  netwatch: {
    label: 'NET//WATCH',
    icon: 'signal',
    blurb: 'A live map of every device on the network and what Campfire is sending between them (never what\'s inside), with a log that explains each thing as it happens.',
    load: () => import('./activities/netwatch.js'),
  },
  diablo: {
    label: 'Diablo',
    icon: 'flame',
    blurb: 'The 1996 original, right in the app. Point it at your own DIABDAT.MPQ once; your heroes are saved on your computer. Whoever plays streams it to everyone here, and can hand a friend the mouse and keyboard.',
    load: () => import('./activities/diablo.js'),
  },
  wow: {
    label: 'World of Warcraft',
    icon: 'sword',
    blurb: "A level 19 free-for-all arena in vanilla WoW, in the browser: everyone starts in the Gurubashi pit with a twink kit, kills are scored. On a realm on Mason's PC; no install or copy of the game needed.",
    load: () => import('./activities/wow.js'),
  },
  guitarhub: {
    label: 'Guitar Hub',
    icon: 'feedGuitar',
    blurb: 'Guitar practice that listens to you play: a tuner, lessons, exercises, Chord Check, and play-along with your own TAB files (Guitar Pro, PDF or text). Plug in an audio interface or use a mic. Your songs and progress stay on your computer.',
    load: () => import('./activities/guitarhub.js'),
  },
  ttc: {
    label: 'Toronto',
    icon: 'train',
    blurb: "Three views of the city: the whole TTC subway and LRT network as a little model railway with live alerts, the season wheel (what's in season in Ontario, this week's flyer prices), and today's weather as a street through the day, with the city's news. Looked at together: anyone can switch tabs, turn the wheel or move the map, and everyone follows (or looks on their own).",
    load: () => import('./activities/ttc.js'),
  },
  // In Season and Toronto Weather are tabs of Toronto now; these open older ones on their tab.
  season: {
    label: 'In Season',
    icon: 'leaf',
    hidden: true,
    blurb: "The season wheel: what's in season in Ontario month by month, what's imported and from where, and this week's flyer prices at the stores. Turn it to any month.",
    load: () => import('./activities/season.js'),
  },
  weather: {
    label: 'Toronto Weather',
    icon: 'cloud',
    hidden: true,
    blurb: "Today in Toronto as a street through the day, midnight to midnight: each stretch has its hour's weather and light, rain and snow fall when they're forecast, and the UV and air quality run underneath. Point at any hour.",
    load: () => import('./activities/weather.js'),
  },
  hyrule: {
    label: 'Hyrule Tracker',
    icon: 'shield',
    blurb: "Ship of Harkinian co-op, live: who's where in Hyrule, the team's inventory, randomizer checks by area, and what everyone finds.",
    load: () => import('./activities/hyrule.js'),
  },
  dos: {
    label: 'DOS Games',
    icon: 'floppy',
    blurb: 'DOS games right in the app, from Shared Files or your own computer. Whoever plays streams it to everyone here and can hand over the controls; or host a LAN game and everyone joins, like a 90s LAN party.',
    load: () => import('./activities/dos.js'),
  },
  loot: {
    label: 'Loot Forge',
    icon: 'sword',
    blurb: 'Roll classic-ARPG loot on the real item tables: rares, uniques, sets and every affix they can carry. Turn the knobs, learn the odds, keep the best in your stash.',
    load: () => import('./activities/loot.js'),
  },
  showdown: {
    label: 'Pokémon Showdown',
    icon: 'pokeball',
    blurb: 'Pokémon battles on your own private Showdown server: random battles, every format, the teambuilder. You are signed in as your Campfire name.',
    load: () => import('./activities/showdown.js'),
  },
  camp: {
    label: 'The Campsite',
    icon: 'campfire',
    blurb: 'A little diorama: everyone online hangs around the fire. Click to walk your guy around.',
    load: () => import('./activities/camp.js'),
  },
  gems: {
    label: 'Gems',
    icon: 'gem',
    blurb: 'The Reliquary: a candlelit cluster of glass crystals you play together. Strike, sing and retune them; six sealed geodes hide new glass.',
    load: () => import('./activities/gems.js'),
  },
  artillery: {
    label: 'Artillery',
    icon: 'artillery',
    blurb: 'Field guns on a 3D field take turns shelling each other: set bearing, elevation and power, mind the wind, read the spotter\'s call. Four kinds of shell. Last gun standing wins; on your own, a practice target.',
    load: () => import('./activities/artillery.js'),
  },
  pinball: {
    label: 'Pinball',
    icon: 'rocket',
    blurb: 'Six pinball tables, each with its own layout and gimmicks: deep space, a vaporwave mall, Día de Muertos, a cursed cathedral, a haunted house and a windy summer meadow. Ramps, orbits, modes, multiball and a wizard mode; a high-score board per table; watch a friend\'s game live.',
    load: () => import('./activities/pinball.js'),
  },
  w40k: {
    label: '40,000',
    icon: 'skull',
    blurb: 'Warhammer 40,000 (11th, 10th, 9th and 8th edition) and Age of Sigmar rules for every faction, the core rules, and an army builder that checks your list. See what everyone else here is looking at, follow them around, and share lists.',
    load: () => import('./activities/w40k.js'),
  },
  music: {
    label: 'Music',
    icon: 'music',
    blurb: 'Listen together in sync. Shared visualiser and an effects rack: speed, pitch, filters, echo, reverb. Anyone can twist the knobs.',
    load: () => import('./activities/music.js'),
  },
};

export function mountActivity(container, id) {
  const m = state.modules.get(id);
  const type = ACTIVITY_TYPES[m?.type];
  const header = h('div', { class: 'main-header' });
  const body = h('div', { class: 'activity-body' }, h('div', { class: 'stage-empty' }, 'Loading…'));
  add(container, header, body);

  const opHandlers = new Set();
  const ephHandlers = new Set();
  let inner = null;
  let destroyed = false;

  function renderHeader() {
    const mod = state.modules.get(id);
    if (!mod) return;
    header.innerHTML = '';
    const here = state.modulePresence.get(id) ?? [];
    const canDelete = mod.createdBy === state.me.id || state.me.isAdmin;
    add(header,
      h('span', { class: 'ch-icon' }, icon(type?.icon ?? 'activity', 22)),
      h('span', { class: 'title' }, mod.name),
      h('span', { class: 'topic' }, type?.label ?? mod.type),
      h('div', { class: 'presence-stack', title: here.map((u) => user(u)?.displayName).join(', ') }, here.slice(0, 6).map((u) => avatar(user(u), 24))),
      iconBtn('edit', 'Rename', renameDialog),
      canDelete ? iconBtn('trash', 'Delete activity', deleteDialog, 'danger') : null);
  }

  async function renameDialog() {
    const mod = state.modules.get(id);
    const name = await promptDialog({ title: 'Rename', label: 'Name', value: mod.name, confirmLabel: 'Rename' });
    if (name && name !== mod.name) call('mod:rename', { id, name }).catch((e) => toast(e.message, 'error'));
  }

  async function deleteDialog() {
    const mod = state.modules.get(id);
    if (await confirmDialog({ title: 'Delete activity', message: `Delete "${mod.name}" for everyone? Its contents are gone for good.`, confirmLabel: 'Delete' })) {
      call('mod:delete', { id }).catch((e) => toast(e.message, 'error'));
    }
  }

  const onOp = ({ id: mid, from, op }) => { if (mid === id) for (const fn of opHandlers) fn(op, from); };
  const onEph = ({ id: mid, from, data }) => { if (mid === id) for (const fn of ephHandlers) fn(data, from); };
  state.socket.on('mod:op', onOp);
  state.socket.on('mod:ephemeral', onEph);
  const offs = [on('modules', renderHeader), on('users', renderHeader)];
  renderHeader();

  // Music lives in the audio hub so it keeps playing when you look elsewhere; this is just its console.
  async function openMusic() {
    body.innerHTML = '';
    body.appendChild(h('div', { class: 'stage-empty' }, 'Tuning in…'));
    try {
      const [sess, impl] = await Promise.all([tuneMusic(id), type.load()]);
      if (destroyed) return;
      body.innerHTML = '';
      inner = impl.mount(body, sess.engine, {
        user,
        onTuneOut: () => {
          inner?.destroy();
          inner = null;
          sess.stop();
          body.innerHTML = '';
          body.appendChild(h('div', { class: 'stage-empty' }, h('h2', null, 'Tuned out'), h('p', null, 'The music carries on for anyone still listening.'),
            h('button', { class: 'btn btn-primary', onclick: openMusic }, 'Tune back in')));
        },
      });
    } catch (e) {
      body.innerHTML = '';
      body.appendChild(h('div', { class: 'stage-empty' }, `Couldn't open this activity: ${e.message}`));
    }
  }

  (async () => {
    if (m?.type === 'music') { await openMusic(); return; }
    if (!type) { body.innerHTML = ''; body.appendChild(h('div', { class: 'stage-empty' }, 'This activity type isn\'t available in this version.')); return; }
    try {
      const [{ module, snapshot }, impl] = await Promise.all([call('mod:join', { id }), type.load()]);
      if (destroyed) { call('mod:leave', { id }).catch(() => {}); return; }
      body.innerHTML = '';
      inner = impl.mount(body, {
        module,
        snapshot,
        me: state.me,
        user,
        send: (op) => call('mod:op', { id, op }),
        ephemeral: (data) => state.socket.volatile.emit('mod:ephemeral', { id, data }),
        onOp: (fn) => opHandlers.add(fn),
        onEphemeral: (fn) => ephHandlers.add(fn),
      });
    } catch (e) {
      body.innerHTML = '';
      body.appendChild(h('div', { class: 'stage-empty' }, `Couldn't open this activity: ${e.message}`));
    }
  })();

  return {
    refreshHeader: renderHeader,
    destroy() {
      destroyed = true;
      // An activity can stay joined while you look elsewhere (the arcade's paused game).
      const kept = inner?.destroy?.();
      offs.forEach((f) => f());
      state.socket.off('mod:op', onOp);
      state.socket.off('mod:ephemeral', onEph);
      if (m?.type !== 'music' && !kept?.keepJoined && state.socket.connected) call('mod:leave', { id }).catch(() => {});
    },
  };
}

export function createActivityDialog(onCreated, initial = 'whiteboard') {
  let selected = initial;
  const name = h('input', { class: 'input', placeholder: ACTIVITY_TYPES[initial]?.label ?? 'Whiteboard', maxLength: 50 });
  // A grid of small cards, since there are a lot of activities now; the chosen one's whole
  // description shows under the grid.
  const cards = h('div', { class: 'act-grid', role: 'radiogroup', 'aria-label': 'Activity type' });
  const about = h('div', { class: 'act-about' });
  const renderCards = () => {
    cards.innerHTML = '';
    for (const [key, t] of Object.entries(ACTIVITY_TYPES)) {
      if (t.hidden) continue;
      const radio = h('input', { type: 'radio', name: 'acttype', checked: key === selected, class: 'act-radio' });
      radio.addEventListener('change', () => { selected = key; name.placeholder = t.label; renderCards(); });
      cards.appendChild(h('label', { class: `act-card ${key === selected ? 'selected' : ''}`, title: t.blurb }, radio, icon(t.icon, 22),
        h('div', { class: 'act-card-title' }, t.label), h('div', { class: 'act-card-sub' }, t.blurb)));
    }
    about.textContent = ACTIVITY_TYPES[selected]?.blurb ?? '';
  };
  renderCards();
  const err = h('div', { class: 'error-text', hidden: true });
  const submit = async () => {
    try {
      const { module } = await call('mod:create', { type: selected, name: name.value.trim() || ACTIVITY_TYPES[selected].label });
      onCreated?.(module);
    } catch (e) { err.textContent = e.message; err.hidden = false; return false; }
  };
  const m = openModal({
    title: 'Start an Activity',
    body: h('div', null,
      h('div', { class: 'field' }, h('label', null, 'Type'), cards, about),
      h('div', { class: 'field' }, h('label', null, 'Name'), name, err)),
    wide: true,
    actions: [{ label: 'Cancel', kind: 'link' }, { label: 'Create', kind: 'primary', onClick: submit }],
  });
  name.addEventListener('keydown', async (e) => { if (e.key === 'Enter' && (await submit()) !== false) m.close(); });
}
