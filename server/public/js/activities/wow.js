import { h, toast } from '../util.js';
import { api } from '../api.js';
import { registerChannel } from '../audioHub.js';
import { setView } from '../app.js';
import { state, on } from '../state.js';

/**
 * World of Warcraft: vanilla WoW (1.12) on a realm that runs on Mason's PC, played in the browser
 * with VanillaGL. The game page comes from the WoW gate (https://wow.m450n.lol:9447, ZeroTier
 * only); Campfire's server passes status and account requests to it (src/wow.js).
 *
 * Before playing: who's in the realm, and your game account (one per member). Play opens the
 * game in a page-level dock laid over the activity, like Diablo (moving an iframe reloads it), so
 * looking at another channel keeps you in the world. Close game ends it.
 */

const CLASS_COLORS = { Warrior: '#c79c6e', Paladin: '#f58cba', Hunter: '#abd473', Rogue: '#fff569', Priest: '#ffffff', Shaman: '#0070de', Mage: '#69ccf0', Warlock: '#9482c9', Druid: '#ff7d0a' };
const GATE_ORIGIN = 'https://wow.m450n.lol:9447';

let dock = null; // { el, frame, stage, raf, moduleId, vol: { v, m }, mix, offModules, onMsg }

// The game's volume: the mixer strip's, and silent while you're looking at another channel (you
// stay in the world). The game page applies it to all its sounds (VanillaGL campfire-embed.ts).
function sendVolume() {
  if (!dock) return;
  const silent = !dock.stage || dock.vol.m;
  dock.frame.contentWindow?.postMessage({ campfire: 'wow-volume', volume: silent ? 0 : dock.vol.v, muted: silent }, GATE_ORIGIN);
}

function openDock(url, moduleId) {
  if (dock) return dock;
  const frame = h('iframe', { class: 'wow-frame', src: url, allow: 'autoplay; fullscreen; clipboard-write' });
  const el = h('div', { class: 'wow-dock parked' }, frame);
  document.body.appendChild(el);
  dock = { el, frame, stage: null, raf: 0, moduleId, vol: { v: 1, m: false } };
  const d = dock;
  d.mix = registerChannel('wow', {
    label: 'World of Warcraft', icon: 'sword', order: 41,
    apply: (v, m) => { d.vol = { v, m }; if (dock === d) sendVolume(); },
    open: () => setView({ kind: 'module', id: d.moduleId }),
  });
  frame.addEventListener('load', sendVolume);
  d.onMsg = (e) => { if (e.origin === GATE_ORIGIN && e.source === frame.contentWindow && e.data?.campfire === 'wow-ready') sendVolume(); };
  window.addEventListener('message', d.onMsg);
  // The activity was deleted: the game goes with it.
  d.offModules = on('modules', () => { if (dock === d && !state.modules.has(d.moduleId)) closeDock(); });
  return dock;
}
function closeDock() {
  if (!dock) return;
  cancelAnimationFrame(dock.raf);
  dock.mix.remove();
  dock.offModules();
  window.removeEventListener('message', dock.onMsg);
  dock.el.remove();
  dock = null;
}

export function mount(container, ctx) {
  let status = null;
  let timer = 0;
  let gone = false;

  const dot = h('span', { class: 'wow-dot' });
  const summary = h('span', { class: 'wow-summary' }, 'Checking the realm…');
  const playBtn = h('button', { class: 'wow-btn wow-play', onclick: () => play() }, 'Play');
  const closeBtn = h('button', { class: 'wow-btn', onclick: () => { closeDock(); render(); } }, 'Close game');
  const bar = h('div', { class: 'wow-bar' }, h('span', { class: 'wow-logo' }, 'World of Warcraft'), dot, summary, h('span', { class: 'wow-gap' }), playBtn, closeBtn);
  const lobby = h('div', { class: 'wow-lobby' });
  const stage = h('div', { class: 'wow-stage' });
  const root = h('div', { class: 'wow-root' }, bar, lobby, stage);
  container.appendChild(root);

  function follow() {
    if (!dock || dock.stage !== stage) return;
    const r = stage.getBoundingClientRect();
    Object.assign(dock.el.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
    dock.raf = requestAnimationFrame(follow);
  }

  function play() {
    if (!status?.up) return toast('The realm is offline right now');
    if (!status.mine) return toast('Make your game account first (below)');
    const url = status.url?.startsWith(GATE_ORIGIN) ? status.url : `${GATE_ORIGIN}/`;
    openDock(url, ctx.module.id);
    render();
    setTimeout(() => dock?.frame.focus(), 50);
  }

  function attach() {
    if (!dock) return;
    dock.stage = stage;
    dock.moduleId = ctx.module.id;
    dock.el.classList.remove('parked');
    cancelAnimationFrame(dock.raf);
    follow();
    sendVolume();
  }

  function playerRow(p) {
    return h('div', { class: `wow-player ${p.faction}` },
      h('span', { class: 'wow-lvl' }, String(p.level)),
      h('span', { class: 'wow-name', style: { color: CLASS_COLORS[p.class] ?? '' } }, p.name),
      h('span', { class: 'wow-what' }, `${p.race} ${p.class}`),
      h('span', { class: 'wow-zone' }, p.zone));
  }

  function arenaCard(a) {
    const board = a?.board ?? [];
    const feed = a?.feed ?? [];
    return h('div', { class: 'wow-card' },
      h('h3', null, 'Scoreboard'),
      board.length
        ? h('table', { class: 'wow-board' },
          h('tr', null, h('th', null, ''), h('th', null, 'Kills'), h('th', null, 'Deaths'), h('th', null, 'Best streak')),
          board.map((p, i) => h('tr', null,
            h('td', { class: 'wow-name' }, `${i + 1}. ${p.name}`), h('td', null, String(p.kills)), h('td', null, String(p.deaths)), h('td', null, String(p.best)))))
        : h('p', { class: 'wow-mut' }, 'No kills yet.'),
      feed.length
        ? h('div', { class: 'wow-feed' }, feed.map((f) => h('div', null,
          f.killer ? [h('b', null, f.killer), ' killed ', h('b', null, f.victim), f.streak >= 3 ? ` (${f.streak} in a row)` : ''] : [h('b', null, f.victim), ' died'])))
        : null);
  }

  function accountCard() {
    const mine = status?.mine;
    const nameIn = h('input', { class: 'wow-in', maxLength: 16, placeholder: 'Account name', autocomplete: 'off',
      value: (ctx.me?.username ?? '').replace(/[^A-Za-z0-9]/g, '').slice(0, 16) });
    const passIn = h('input', { class: 'wow-in', type: 'password', maxLength: 16, placeholder: 'Password', autocomplete: 'new-password' });
    const pass2In = h('input', { class: 'wow-in', type: 'password', maxLength: 16, placeholder: 'Password again', autocomplete: 'new-password' });
    const msg = h('div', { class: 'wow-msg' });
    const submit = h('button', { class: 'wow-btn wow-play', type: 'submit' }, mine ? 'Change password' : 'Make my account');
    const form = h('form', {
      class: 'wow-form',
      onsubmit: async (e) => {
        e.preventDefault();
        msg.textContent = '';
        if (passIn.value !== pass2In.value) { msg.textContent = 'The passwords don\'t match'; return; }
        submit.disabled = true;
        try {
          const r = await api.post('/api/wow/account', { name: nameIn.value.trim(), password: passIn.value });
          toast(r.created ? `Account ${r.name} is ready. Press Play and log in with it.` : 'Password changed');
          await refresh();
        } catch (err) {
          msg.textContent = err.message;
        } finally { submit.disabled = false; }
      },
    }, mine ? null : nameIn, passIn, pass2In, submit, msg);
    return h('div', { class: 'wow-card' },
      h('h3', null, 'Your game account'),
      mine
        ? h('p', null, 'You log in to the game as ', h('b', null, mine), '. Forgot the password? Set a new one here.')
        : h('p', null, 'One per member. Letters and digits for the name; 4 to 16 characters for the password, no spaces. Pick a new password, not your Campfire one.'),
      form);
  }

  function render() {
    const up = !!status?.up;
    const online = status?.online ?? [];
    dot.className = `wow-dot ${status ? (up ? 'up' : 'down') : ''}`;
    summary.textContent = !status ? 'Checking the realm…' : up
      ? (online.length ? `${online.length} in the world` : 'Realm online, nobody in the world')
      : 'Realm offline';
    const playing = !!dock;
    playBtn.hidden = playing;
    playBtn.disabled = !up || !status?.mine;
    closeBtn.hidden = !playing;
    lobby.hidden = playing;
    stage.hidden = !playing;
    if (playing) { attach(); return; }

    lobby.replaceChildren(
      h('div', { class: 'wow-card' },
        h('h3', null, 'Gurubashi Arena: free for all'),
        h('p', null, 'Every character starts at level 19 in the pit, with its class spells and a twink kit. Everyone can attack everyone. Die and you\'re back in the pit a few seconds later; kills are announced in game chat.'),
        h('p', { class: 'wow-mut' }, 'Bots come for whoever is in the pit. To change them, type in /say: #bots 3 (0 to 8), #bots mage,rogue, or #bots 0 for none.'),
        up ? null : h('p', { class: 'wow-off' }, status?.reason ?? 'Checking…'),
        up && online.length ? h('div', { class: 'wow-list' }, online.map(playerRow)) : null,
        up && !online.length ? h('p', { class: 'wow-mut' }, 'Nobody is in the arena right now.') : null,
        h('p', { class: 'wow-mut' }, 'Vanilla 1.12 in your browser, on a realm on Mason\'s PC, so it\'s up while his PC is. The first load takes a moment.')),
      up ? arenaCard(status.arena) : null,
      up ? accountCard() : null);
  }

  async function refresh() {
    try { status = await api.get('/api/wow/status'); } catch { status = { up: false, reason: 'Can\'t reach Campfire' }; }
    if (!gone) render();
  }

  // A game left running in the background: show it again.
  if (dock) attach();
  render();
  refresh();
  timer = setInterval(refresh, 15000);

  return {
    destroy() {
      gone = true;
      clearInterval(timer);
      if (dock && dock.stage === stage) {
        // Still in the world: keep the game running out of sight until you come back.
        dock.stage = null;
        cancelAnimationFrame(dock.raf);
        dock.el.classList.add('parked');
        sendVolume(); // still in the world, but quiet
      }
    },
  };
}
