import { h, avatar } from '../util.js';
import { registerChannel } from '../audioHub.js';
import { setView } from '../app.js';

/**
 * Guitar Hub: guitar practice that listens to you play (a tuner, lessons, exercises, Chord Check,
 * and play-along with your own TAB files). It is the Guitar Note Engine app, running in the
 * browser: public/guitarhub/ is a static export of it (see SOURCE.txt there), with the engine
 * ported to JavaScript and run in an AudioWorklet and a Worker. Change the app in that project and
 * export it again; don't edit public/guitarhub/ by hand.
 *
 * Everything is personal and stays on your computer. Songs you import are converted in the
 * browser and kept in IndexedDB; settings and lesson progress go in localStorage. All of it is
 * keyed by your user id (?u=), so people sharing a PC keep their own.
 *
 * Live: the strip above the app shows what everyone else here is doing, as it happens: the song
 * or exercise, where they are in it, their score, the note they're playing, their Chord Check.
 * The app posts a summary of its state to this page 4 times a second ({guitarHub: 'session'});
 * we pass it on to the others as ephemeral messages, so nothing is stored. The summary has names,
 * positions and scores, never a song's notes. "Try it" opens the same built-in exercise, lesson
 * or chord in your own app ({guitarHub: 'go'}). Anyone can stop sharing (the button on the strip).
 *
 *   ephemeral {t:'gh', s: session|null, off}   my state (s is null while the app loads, or when off)
 *   ephemeral {t:'gh-hello'}                    I just arrived: send me yours now
 *   ephemeral {t:'bye'}                         from the server when someone leaves
 *
 * Leaving the activity closes the app, which stops its sound and lets go of the microphone;
 * coming back reconnects the input you chose.
 */

const SEND_MS = 500;          // at most this often while something changes
const HEARTBEAT_MS = 3000;    // otherwise this often, so the others know you're still here
const STALE_MS = 9000;        // no word from someone for this long: their card goes
const SHARE_KEY = 'guitarhub:share';

// Styled here rather than in style.css: the app loads style.css once at startup, and a new
// version of the activity can arrive with a server update while people still have the old one.
const CSS = `
.gh-root { flex: 1; min-width: 0; min-height: 0; display: flex; flex-direction: column; background: #120b24; }
.gh-frame { flex: 1; width: 100%; min-height: 0; border: 0; display: block; }
.gh-live { display: flex; align-items: center; gap: 8px; padding: 6px 10px; background: #1a1030; border-bottom: 1px solid #3a2560; overflow-x: auto; flex: none; font-size: 12px; color: #d9cdf5; }
.gh-live-label { font-size: 10px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; color: #9d8cc9; flex: none; }
.gh-live-empty { color: #8d7fb5; flex: 1; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.gh-cards { display: flex; gap: 8px; flex: 1; min-width: 0; }
.gh-cards:empty { display: none; }
.gh-card { flex: none; width: 280px; display: grid; grid-template-columns: 28px minmax(0, 1fr) auto; column-gap: 8px; row-gap: 2px; align-items: center; padding: 6px 8px; border-radius: 8px; background: #241544; border: 1px solid #3f2a6b; }
.gh-card > .avatar { grid-row: 1 / span 3; align-self: start; }
.gh-name { font-weight: 600; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.gh-what, .gh-detail, .gh-bar { grid-column: 2 / span 2; min-width: 0; }
.gh-what, .gh-detail { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.gh-what b { color: #7ff3ff; font-weight: 600; }
.gh-detail { color: #a99bd0; font-size: 11px; }
.gh-detail .pass { color: #5ef0a0; } .gh-detail .warn { color: #ffc861; } .gh-detail .fail { color: #ff7a9c; }
.gh-bar { height: 3px; border-radius: 2px; background: #3a2a5e; overflow: hidden; }
.gh-bar i { display: block; height: 100%; width: 0; background: linear-gradient(90deg, #ff4fb8, #7ff3ff); }
.gh-side { display: flex; align-items: center; gap: 6px; }
.gh-note { min-width: 30px; text-align: center; padding: 1px 5px; border-radius: 5px; font: 700 11px/16px monospace; color: #5b4d82; background: #1a1030; }
.gh-note.on { color: #120b24; background: #7ff3ff; box-shadow: 0 0 8px #7ff3ff80; }
.gh-btn { font: inherit; font-size: 11px; padding: 2px 8px; border-radius: 5px; border: 1px solid #ff4fb8; background: transparent; color: #ff8fd2; cursor: pointer; white-space: nowrap; }
.gh-btn:hover { background: #ff4fb822; }
.gh-share { flex: none; border-color: #5d4a8f; color: #b8a8e6; }
.gh-share.on { border-color: #5ef0a0; color: #5ef0a0; }
`;

const PAGES = {
  home: 'On the home page', tuner: 'Tuning up', library: 'In their TAB library', song: 'In their TAB library',
  exercises: 'Picking an exercise', theory: 'Scales and theory', settings: 'In settings', calibrate: 'Calibrating timing',
  progress: 'Looking at their progress', learn: 'Looking at lessons', chords: 'In Chord Check', play: 'Choosing a song',
};
const STATE = { playing: '▶', countin: 'Count-in', paused: '❚❚', stopped: '■' };
const textOf = (parts) => parts.map((x) => (typeof x === 'string' ? x : x.textContent)).join('');

function injectCss() {
  if (document.getElementById('gh-live-css')) return;
  document.head.appendChild(h('style', { id: 'gh-live-css' }, CSS));
}

/** What someone is doing: { what: nodes, detail: nodes, progress: 0..1 or null, target: Try-it target or null }. */
function describe(s, at) {
  if (!s) return { what: ['Opening Guitar Hub…'], detail: [], progress: null, target: null };
  const noInput = s.input?.connected ? null : 'no input connected';
  if (s.play) {
    const p = s.play;
    const what = p.lesson
      ? ['Lesson ', h('b', null, p.lesson.title), ` (step ${p.lesson.step}/${p.lesson.steps})`]
      : ['Playing ', h('b', null, p.title), p.artist ? ` by ${p.artist}` : ''];
    const sc = p.score ?? {};
    const n = (sc.hit | 0) + (sc.early | 0) + (sc.late | 0) + (sc.wrong | 0) + (sc.missed | 0);
    const pct = n ? Math.round((100 * (sc.hit | 0)) / n) : 0;
    const detail = [`${STATE[p.state] ?? ''} bar ${p.bar}/${p.bars} · ${p.bpm} bpm${p.speed !== 100 ? ` · ${p.speed}%` : ''}${p.loop ? ` · loop ${p.loop[0]}–${p.loop[1]}` : ''}`];
    if (n) detail.push(' · ', h('span', { class: pct >= 80 ? 'pass' : pct >= 50 ? 'warn' : 'fail' }, `${pct}% on time`), ` · streak ${sc.streak | 0}`);
    if (noInput) detail.push(` · ${noInput}`);
    // Between messages, move the bar on by itself while they're playing.
    const sec = p.state === 'playing' ? p.sec + ((performance.now() - at) / 1000) * (p.speed / 100) : p.sec;
    const progress = p.duration > 0 ? Math.min(1, Math.max(0, sec / p.duration)) : 0;
    return { what, detail, progress, target: p.id ? { route: `#/play/${p.id}` } : null };
  }
  if (s.lesson) {
    return { what: ['Lesson ', h('b', null, s.lesson.title)], detail: [`step ${s.lesson.step} of ${s.lesson.steps}${noInput ? ` · ${noInput}` : ''}`],
      progress: null, target: { route: `#/learn/${s.lesson.id}/${Math.max(0, s.lesson.step - 1)}` } };
  }
  if (s.page === 'chords' && s.chord) {
    const c = s.chord;
    return { what: ['Chord Check: ', h('b', null, c.name || '…')],
      detail: [c.headline ? h('span', { class: ['pass', 'warn', 'fail'].includes(c.kind) ? c.kind : '' }, c.headline) : (noInput ?? 'waiting for a strum')],
      progress: null, target: c.selection ? { route: '#/chords', chord: c.selection } : null };
  }
  return { what: [PAGES[s.page] ?? 'In Guitar Hub'], detail: noInput ? [noInput] : [], progress: null, target: null };
}

export function mount(container, ctx) {
  injectCss();
  const me = ctx.me?.id;
  const frame = h('iframe', {
    class: 'gh-frame',
    src: `/guitarhub/index.html?u=${encodeURIComponent(String(me ?? 'local'))}`,
    allow: 'microphone; autoplay',
    title: 'Guitar Hub',
  });

  let sharing = localStorage.getItem(SHARE_KEY) !== 'off';
  const shareBtn = h('button', { class: 'gh-btn gh-share', onclick: () => setSharing(!sharing) });
  const cardsEl = h('div', { class: 'gh-cards' });
  const emptyEl = h('div', { class: 'gh-live-empty' }, 'Nobody else is here yet. When friends open this activity, you see what they\'re playing, live.');
  const strip = h('div', { class: 'gh-live' }, h('span', { class: 'gh-live-label' }, 'With you'), emptyEl, cardsEl, shareBtn);
  container.appendChild(h('div', { class: 'gh-root' }, strip, frame));

  // ---- the mixer: the click, the guide notes and monitoring (the app's window.guitarHubAudio) ----
  const mix = registerChannel('guitarhub', {
    label: 'Guitar Hub', icon: 'feedGuitar', order: 42,
    apply: (v, m) => frame.contentWindow?.guitarHubAudio?.set(v, m),
    level: () => frame.contentWindow?.guitarHubAudio?.level() ?? 0,
    open: () => setView({ kind: 'module', id: ctx.module.id }),
  });
  // The hook appears once the app's modules have loaded, which can be after its load event.
  let tries = 0;
  const hookTimer = setInterval(() => {
    if (frame.contentWindow?.guitarHubAudio || ++tries > 40) { clearInterval(hookTimer); mix.reapply(); }
  }, 250);
  // Keys go to the app straight away, without a click first.
  setTimeout(() => frame.focus(), 50);

  // ---- my session, to the others ----
  let mine = null, lastSent = '', lastSentAt = 0;
  const onMsg = (e) => {
    if (e.source !== frame.contentWindow || e.origin !== location.origin || e.data?.guitarHub !== 'session') return;
    mine = e.data.session && typeof e.data.session === 'object' ? e.data.session : null;
  };
  window.addEventListener('message', onMsg);

  function send(force) {
    const msg = { t: 'gh', s: sharing ? mine : null, off: !sharing };
    const json = JSON.stringify(msg);
    if (!force && json === lastSent && performance.now() - lastSentAt < HEARTBEAT_MS) return;
    lastSent = json;
    lastSentAt = performance.now();
    ctx.ephemeral(msg);
  }
  const sendTimer = setInterval(() => send(false), SEND_MS);

  function setSharing(on) {
    sharing = on;
    localStorage.setItem(SHARE_KEY, on ? 'on' : 'off');
    shareBtn.textContent = on ? '● Sharing' : '○ Not sharing';
    shareBtn.classList.toggle('on', on);
    shareBtn.title = on
      ? 'The others here see what you\'re practising: the song or exercise, where you are, your score and the note you\'re playing. Click to stop.'
      : 'The others only see that you have Guitar Hub open. Click to share what you\'re practising.';
    send(true);
  }
  setSharing(sharing);
  ctx.ephemeral({ t: 'gh-hello' });

  // ---- the others ----
  const peers = new Map(); // userId -> { s, off, at, card }

  function makeCard(uid) {
    const user = ctx.user(uid);
    const name = h('span', { class: 'gh-name' }, user?.displayName ?? 'Someone');
    const note = h('span', { class: 'gh-note', title: 'The note they\'re playing' }, '–');
    const tryBtn = h('button', { class: 'gh-btn', title: 'Open the same thing in your Guitar Hub' }, 'Try it');
    const what = h('div', { class: 'gh-what' });
    const detail = h('div', { class: 'gh-detail' });
    const fill = h('i');
    const bar = h('div', { class: 'gh-bar' }, fill);
    const el = h('div', { class: 'gh-card' }, avatar(user, 28), name, h('div', { class: 'gh-side' }, tryBtn, note), what, detail, bar);
    let target = null, lastWhat = null, lastDetail = null;
    tryBtn.addEventListener('click', () => {
      if (target) frame.contentWindow?.postMessage({ guitarHub: 'go', ...target }, location.origin);
      frame.focus();
    });
    return {
      el,
      update(p) {
        const d = p.off ? { what: ['Has Guitar Hub open'], detail: ['not sharing what they play'], progress: null, target: null } : describe(p.s, p.at);
        // Only touch the text when it changes, so it can be selected and the button clicked.
        const w = textOf(d.what), t = textOf(d.detail);
        if (w !== lastWhat) { lastWhat = w; what.replaceChildren(...d.what); what.title = w; }
        if (t !== lastDetail) { lastDetail = t; detail.replaceChildren(...d.detail); detail.title = t; }
        bar.style.visibility = d.progress === null ? 'hidden' : '';
        fill.style.width = `${Math.round((d.progress ?? 0) * 1000) / 10}%`;
        target = d.target;
        tryBtn.style.display = target ? '' : 'none';
        const n = !p.off && p.s?.input?.note;
        const cents = p.s?.input?.cents | 0;
        note.textContent = n ? `${n}${cents ? ` ${cents > 0 ? '+' : ''}${cents}` : ''}` : '–';
        note.classList.toggle('on', !!n);
      },
    };
  }

  ctx.onEphemeral((data, from) => {
    if (!data || from === me) return;
    if (data.t === 'bye') { const p = peers.get(from); p?.card.el.remove(); peers.delete(from); render(); return; }
    if (data.t === 'gh-hello') { send(true); return; }
    if (data.t !== 'gh') return;
    let p = peers.get(from);
    if (!p) {
      p = { card: makeCard(from) };
      peers.set(from, p);
      cardsEl.appendChild(p.card.el);
    }
    p.s = data.s && typeof data.s === 'object' ? data.s : null;
    p.off = !!data.off;
    p.at = performance.now();
    render();
  });

  function render() {
    const now = performance.now();
    for (const [uid, p] of peers) if (now - p.at > STALE_MS) { p.card.el.remove(); peers.delete(uid); }
    for (const p of peers.values()) p.card.update(p);
    emptyEl.style.display = peers.size ? 'none' : '';
  }
  const renderTimer = setInterval(render, 250);
  render();

  return {
    destroy() {
      clearInterval(hookTimer);
      clearInterval(sendTimer);
      clearInterval(renderTimer);
      window.removeEventListener('message', onMsg);
      mix.remove();
      frame.remove();
    },
  };
}
