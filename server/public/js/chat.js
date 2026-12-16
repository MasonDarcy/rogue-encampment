import { linkPreviews, linkPreviewsOnClick } from './linkPreview.js';
import { openMessages, sendMessage, editMessage, requestLink, encryptFile, decryptFile, safetyCode, verifiedCode, setVerified, newDevices, markDevicesSeen, formatKid, deviceName } from './e2ee.js';
import { isDm, dmName, dmOthers, dmAvatar } from './dms.js';
import { state, on, call, user, displayName } from './state.js';
import { settings, setSetting } from './settings.js';
import { h, iconBtn, avatar, formatTimestamp, formatTime, formatDate, isSameDay, formatSize, toast, throttle, add } from './util.js';
import { icon } from './icons.js';
import { openEmojiPicker } from './emojiPicker.js';
import { searchEmoji, replaceShortcodes, isOnlyEmoji, noteEmoji } from './emoji.js';
import { renderMarkdown, stripMarkdown } from './markdown.js';
import { uploadFile } from './api.js';
import { lightbox, confirmDialog, contextMenu, openModal } from './ui.js';
import { showProfile } from './members.js';
import { isMention } from './app.js';

const GROUP_WINDOW = 7 * 60 * 1000;
const drafts = new Map(); // channelId -> text

export function mountChat(container, channelId) {
  const ch = state.channels.get(channelId);
  let cache = state.messages.get(channelId);
  if (!cache) { cache = { list: [], hasMore: true, loaded: false }; state.messages.set(channelId, cache); }

  let stick = true; // keep scrolled to bottom
  let loadingOlder = false;
  let replyTo = null;
  let pending = []; // { id, file, state: 'uploading'|'done'|'error', att, abort, promise, el }
  const typingUsers = new Map(); // userId -> timeout
  const cleanups = [];

  // ---------------- layout ----------------
  const header = h('div', { class: 'main-header' });
  const messagesEl = h('div', { class: 'messages' });
  const scroller = h('div', { class: 'chat-scroller' }, messagesEl);
  const replySlot = h('div');
  const lockSlot = h('div');
  const noticeSlot = h('div');
  let shieldBtn = null;

  // ---- safety code and new-device notices (DMs) ----
  let lastSafetyCheck = 0;
  async function refreshSafety() {
    if (!isDm(ch)) return;
    lastSafetyCheck = Date.now();
    try {
      const { code, added } = await newDevices(channelId);
      const verified = verifiedCode(channelId);
      const changed = !!verified && verified !== code;
      if (shieldBtn) {
        shieldBtn.classList.toggle('verified', verified === code);
        shieldBtn.classList.toggle('changed', changed);
        shieldBtn.title = verified === code ? 'Safety code verified' : changed ? 'The safety code changed since you verified it' : 'Safety code';
      }
      noticeSlot.innerHTML = '';
      if (!added.length && !changed) return;
      const lines = added.map((d) => h('div', null, `🔑 ${d.userId === state.me.id ? 'You' : displayName(d.userId)} added a new device: ${deviceName(d.ua)}, ${new Date(d.createdAt).toLocaleDateString()}.`));
      if (changed) lines.push(h('div', null, '⚠ The safety code changed since you verified it. Compare it again before trusting new messages.'));
      noticeSlot.appendChild(h('div', { class: `e2e-notice ${changed ? 'warn' : ''}` },
        h('div', { class: 'e2e-notice-text' }, lines),
        h('button', { class: 'btn', onclick: () => openSafety() }, 'Safety code'),
        h('button', { class: 'btn btn-link', onclick: async () => { await markDevicesSeen(channelId); noticeSlot.innerHTML = ''; } }, 'Got it')));
    } catch (e) { console.warn('safety code:', e.message); }
  }

  async function openSafety() {
    let res;
    try { res = await safetyCode(channelId, true); } catch (e) { toast(e.message, 'error'); return; }
    const { code, history } = res;
    const c = state.channels.get(channelId);
    const verified = verifiedCode(channelId) === code;
    const people = [...new Set([state.me.id, ...(c?.members ?? [])])];
    openModal({
      title: 'Safety code',
      body: h('div', null,
        h('p', null, `Compare this code with ${dmName(c)}, in person or on a voice call. If yours match, your messages are only locked to the devices listed below: nobody, the Pi included, has slipped in a device of their own.`),
        h('div', { class: 'e2e-code' }, code),
        h('p', { class: 'hint' }, 'The code changes whenever someone here adds a device. You\'ll see a notice when that happens, and can compare again.'),
        h('div', { class: 'e2e-devlist' }, people.map((uid) => {
          const devs = history.filter((d) => d.userId === uid);
          return h('div', { class: 'e2e-devgroup' },
            h('div', { class: 'e2e-devwho' }, uid === state.me.id ? 'You' : displayName(uid)),
            devs.length
              ? devs.map((d) => h('div', { class: 'e2e-dev' }, h('span', null, deviceName(d.ua)), h('code', null, formatKid(d.kid)), h('span', { class: 'hint' }, `added ${new Date(d.createdAt).toLocaleDateString()}${d.active ? '' : ' · signed out'}`)))
              : h('div', { class: 'hint' }, 'No device with a DM key yet'));
        }))),
      actions: [
        { label: 'Close', kind: 'link' },
        verified
          ? { label: 'Unmark as verified', onClick: () => { setVerified(channelId, null); refreshSafety(); } }
          : { label: 'Codes match: mark as verified', kind: 'primary', onClick: async () => { setVerified(channelId, code); await markDevicesSeen(channelId); refreshSafety(); toast('Marked as verified', 'success'); } },
      ],
    });
  }
  // In a DM with messages this device can't open (it was signed in after they were sent).
  function renderLockBar() {
    const n = isDm(ch) ? cache.list.filter((m) => m.sealed === 'not-for-device').length : 0;
    lockSlot.innerHTML = '';
    if (!n) return;
    lockSlot.appendChild(h('div', { class: 'e2e-lockbar' },
      h('span', null, `🔒 ${n === 1 ? 'A message here was' : `${n} messages here were`} sent before this device was signed in.`),
      h('button', { class: 'btn btn-primary', onclick: () => requestLink().catch((e) => toast(e.message, 'error')) }, 'Unlock with another device')));
  }
  const pendingSlot = h('div');
  const typingEl = h('div', { class: 'typing' });
  const fileInput = h('input', { type: 'file', multiple: true, hidden: true });
  const ta = h('textarea', { rows: 1, placeholder: isDm(ch) ? `Message @${dmName(ch)}` : `Message #${ch.name}`, maxLength: 4000, enterKeyHint: 'send' });
  // Touchscreens have no Enter key to speak of: a send button (CSS shows it on phones/tablets).
  const sendBtn = h('button', { class: 'composer-send', type: 'button', title: 'Send', 'aria-label': 'Send',
    onpointerdown: (e) => e.preventDefault(), // keep the keyboard up
    onclick: () => send() }, icon('send', 20));
  const emojiBtn = h('button', { class: 'icon-btn composer-emoji', type: 'button', title: 'Emoji', 'aria-label': 'Emoji',
    onclick: () => openEmojiPicker(emojiBtn, (e) => insertAtCursor(e)) }, icon('mood'));
  const composer = h('div', { class: 'composer' },
    iconBtn('addCircle', 'Upload a file', () => fileInput.click()),
    ta,
    emojiBtn,
    sendBtn,
    fileInput);
  function insertAtCursor(text) {
    const a = ta.selectionStart ?? ta.value.length, b = ta.selectionEnd ?? a;
    const before = ta.value.slice(0, a);
    const pad = before && !/\s$/.test(before) ? ' ' : '';
    ta.value = before + pad + text + ta.value.slice(b);
    const at = a + pad.length + text.length;
    ta.setSelectionRange(at, at);
    ta.dispatchEvent(new Event('input'));
    if (!document.body.classList.contains('mobile')) ta.focus();
  }
  const composerWrap = h('div', { class: 'composer-wrap' }, noticeSlot, lockSlot, replySlot, pendingSlot, composer, typingEl);
  const chat = h('div', { class: 'chat' }, scroller, composerWrap);
  add(container, header, chat);

  function refreshHeader() {
    const c = state.channels.get(channelId);
    if (!c) return;
    header.innerHTML = '';
    if (isDm(c)) {
      add(header,
        h('span', { class: 'ch-icon dm-head' }, dmAvatar(c, 24)),
        h('span', { class: 'title' }, dmName(c)),
        h('span', { class: 'topic' }, dmOthers(c).length > 1 ? `Group message · ${c.members.length} people` : 'Direct message'),
        h('span', { class: 'spacer' }),
        shieldBtn = iconBtn('shield', 'Safety code', () => openSafety(), 'e2e-shield'));
      refreshSafety();
      ta.placeholder = `Message @${dmName(c)}`;
      return;
    }
    add(header, 
      h('span', { class: 'ch-icon' }, icon('hash', 24)),
      h('span', { class: 'title' }, c.name),
      c.topic ? h('span', { class: 'topic', title: c.topic }, c.topic) : h('span', { class: 'spacer' }),
      iconBtn('people', settings.showMembers ? 'Hide Member List' : 'Show Member List', () => { setSetting('showMembers', !settings.showMembers); refreshHeader(); }, settings.showMembers ? 'on' : ''));
    ta.placeholder = `Message #${c.name}`;
  }
  refreshHeader();

  // ---------------- message rendering ----------------
  const usernames = () => new Set([...state.users.values()].map((u) => u.username.toLowerCase()));

  function isGrouped(prev, m) {
    return prev && prev.userId === m.userId && prev.bot === m.bot && !m.reply && m.createdAt - prev.createdAt < GROUP_WINDOW && isSameDay(prev.createdAt, m.createdAt);
  }

  // A file sent in an encrypted DM: the Pi holds an anonymous blob; its name, type and key are
  // in the decrypted message. Pictures, video and sound up to 50 MB open by themselves.
  const AUTO_OPEN = 50 * 1024 * 1024;
  function sealedAttachmentEl(a, m) {
    const meta = m.files?.find((f) => f.id === a.id);
    if (!meta) {
      return h('div', { class: 'att-file' }, h('div', { style: { display: 'flex', alignItems: 'center', gap: '10px' } }, icon('file'),
        h('div', { class: 'meta' }, h('div', { class: 'name' }, '🔒 Encrypted file'), h('div', { class: 'size' }, `${formatSize(a.size)} · can't be opened on this device`))));
    }
    const kind = meta.mime.split('/')[0];
    // An AVI or the like can't play here, and the Pi can't convert what it can't read: offer the file.
    const media = (['image', 'audio'].includes(kind) || /^video\/(mp4|webm|ogg|quicktime)$/.test(meta.mime)) && meta.size <= AUTO_OPEN;
    const save = async () => {
      try {
        const url = URL.createObjectURL(await decryptFile(a.id, meta));
        const link = h('a', { href: url, download: meta.name });
        document.body.appendChild(link); link.click(); link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 60_000);
      } catch (e) { toast(e.message, 'error'); }
    };
    if (media && kind === 'image') {
      const img = h('img', { class: 'att-img', alt: meta.name, title: meta.name });
      decryptFile(a.id, meta).then((b) => { const url = URL.createObjectURL(b); img.src = url; img.onclick = () => lightbox(url, url); }, () => img.replaceWith(h('div', { class: 'msg-locked' }, `🔒 ${meta.name} couldn't be opened`)));
      img.addEventListener('load', keepBottom);
      return img;
    }
    if (media && kind === 'video') {
      const v = h('video', { class: 'att-video', controls: true, preload: 'metadata' });
      decryptFile(a.id, meta).then((b) => { v.src = URL.createObjectURL(b); }, () => {});
      v.addEventListener('loadedmetadata', keepBottom);
      return v;
    }
    const audio = media && kind === 'audio' ? h('audio', { controls: true, preload: 'none' }) : null;
    if (audio) decryptFile(a.id, meta).then((b) => { audio.src = URL.createObjectURL(b); }, () => {});
    return h('div', { class: audio ? 'att-audio' : 'att-file' },
      h('div', { style: { display: 'flex', alignItems: 'center', gap: '10px' } },
        icon('file'),
        h('div', { class: 'meta' },
          h('a', { class: 'name', href: '#', onclick: (e) => { e.preventDefault(); save(); } }, meta.name),
          h('div', { class: 'size' }, `${formatSize(meta.size)} · 🔒 end-to-end encrypted`)),
        h('button', { title: 'Download', class: 'icon-btn', onclick: save }, icon('download'))),
      audio);
  }

  function attachmentEl(a, m) {
    if (m?.e2e) return sealedAttachmentEl(a, m);
    const url = `/files/${a.id}/${encodeURIComponent(a.filename)}`;
    if (a.mime.startsWith('image/')) {
      const img = h('img', { class: 'att-img', src: url, loading: 'lazy', alt: a.filename, title: a.filename, onclick: () => lightbox(url, url) });
      img.addEventListener('load', keepBottom);
      return img;
    }
    // a.play is only there on videos browsers can't open; the server makes an MP4 copy of those.
    if (a.play ? a.play === 'ok' : a.mime.startsWith('video/')) {
      const v = h('video', { class: 'att-video', src: a.play ? `${url}?play=2` : url, controls: true, preload: 'metadata' });
      v.addEventListener('loadedmetadata', keepBottom);
      return v;
    }
    const card = (extra) => h('div', { class: a.mime.startsWith('audio/') ? 'att-audio' : 'att-file' },
      h('div', { style: { display: 'flex', alignItems: 'center', gap: '10px' } },
        icon('file'),
        h('div', { class: 'meta' },
          h('a', { class: 'name', href: `${url}?download`, download: a.filename }, a.filename),
          h('div', { class: 'size' }, formatSize(a.size), a.play === 'busy' ? ' · getting it ready to play…' : a.play === 'no' ? " · can't play here, download to watch" : '')),
        h('a', { href: `${url}?download`, download: a.filename, title: 'Download', class: 'icon-btn' }, icon('download'))),
      extra);
    if (a.mime.startsWith('audio/')) return card(h('audio', { src: url, controls: true, preload: 'none' }));
    return card(null);
  }

  // A notice from the server itself (the Runeword log) carries its own name and has no profile.
  const authorName = (m) => m.bot ?? displayName(m.userId);
  const botFace = (size) => h('div', { class: 'avatar', style: { width: `${size}px`, height: `${size}px`, background: '#5a4300', color: '#ffd100' } }, icon('gem', Math.round(size * 0.55)));

  function msgEl(m, grouped) {
    const u = user(m.userId);
    const mine = m.userId === state.me.id;
    const content = m.content
      ? h('div', { class: 'msg-content' })
      : m.sealed && m.sealed !== 'ok'
        ? h('div', { class: 'msg-content msg-locked', title: 'End-to-end encrypted: only devices it was sealed for can open it' },
          m.sealed === 'not-for-device' ? '🔒 Encrypted for other devices: this device was signed in after it was sent.' : '🔒 This message couldn\'t be opened on this device.')
        : null;
    if (content && m.content) {
      if (isOnlyEmoji(m.content)) content.classList.add('jumbo');
      content.innerHTML = renderMarkdown(m.content, { usernames: usernames() });
      if (m.editedAt) content.appendChild(h('span', { class: 'edited', title: formatTimestamp(m.editedAt) }, '(edited)'));
    }
    const el = h('div', {
      class: `msg ${grouped ? 'grouped' : ''} ${m.reply ? 'has-reply' : ''} ${isMention(m) ? 'mentioned' : ''}`,
      dataset: { id: m.id },
      oncontextmenu: (e) => { if (e.target.closest('a, img, video, textarea')) return; e.preventDefault(); msgMenu(e, m); },
    },
    m.reply ? h('div', {
      class: 'msg-reply',
      onclick: () => jumpTo(m.reply.id),
    },
    m.reply.deleted
      ? h('span', { class: 'r-text' }, 'Original message was deleted')
      : [m.reply.bot ? botFace(16) : avatar(user(m.reply.userId), 16), h('span', { class: 'r-author' }, m.reply.bot ?? `@${displayName(m.reply.userId)}`), h('span', { class: 'r-text' }, stripMarkdown(m.reply.content) || (m.reply.sealed ? '🔒 Encrypted message' : 'Click to see attachment'))]) : null,
    grouped
      ? h('span', { class: 'msg-gutter-time' }, formatTime(m.createdAt))
      : m.bot ? h('div', { class: 'msg-avatar', style: { cursor: 'default' } }, botFace(40)) : h('div', { class: 'msg-avatar', onclick: (e) => showProfile(m.userId, e.currentTarget.getBoundingClientRect()) }, avatar(u, 40)),
    grouped ? null : h('div', { class: 'msg-head' },
      m.bot ? h('span', { class: 'msg-author', style: { color: '#ffd100', cursor: 'default', textDecoration: 'none' } }, m.bot)
        : h('span', { class: 'msg-author', style: { color: u?.color }, onclick: (e) => showProfile(m.userId, e.currentTarget.getBoundingClientRect()) }, u?.displayName ?? 'Unknown'),
      h('span', { class: 'msg-time', title: new Date(m.createdAt).toLocaleString() }, formatTimestamp(m.createdAt))),
    content,
    m.signed === 'bad' ? h('div', { class: 'msg-forged', title: 'Its signature doesn\'t check out against the devices in this conversation\'s safety code' }, `⚠ Couldn't confirm this came from ${displayName(m.userId)}'s own device. Don't trust it.`) : null,
    m.content ? (m.e2e ? linkPreviewsOnClick(m.content, keepBottom) : linkPreviews(m.content, keepBottom)) : null,
    m.attachments.length ? h('div', { class: 'attachments' }, m.attachments.map((a) => attachmentEl(a, m))) : null,
    m.reactions?.length ? reactionsEl(m) : null,
    h('div', { class: 'msg-actions' },
      h('button', { class: 'icon-btn', title: 'Add Reaction', 'aria-label': 'Add Reaction', onclick: (e) => openEmojiPicker(e.currentTarget, (emoji) => react(m, emoji, true)) }, icon('addReaction')),
      iconBtn('reply', 'Reply', () => startReply(m)),
      mine && m.content ? iconBtn('edit', 'Edit', () => startEdit(m)) : null,
      mine || state.me.isAdmin ? iconBtn('trash', 'Delete (Shift+click to skip confirmation)', (e) => deleteMsg(m, e.shiftKey), 'danger') : null));
    return el;
  }

  // ---------------- reactions ----------------
  function react(m, emoji, on) {
    call('message:react', { id: m.id, emoji, on }).catch((e) => toast(e.message, 'error'));
  }
  function reactionsEl(m) {
    const names = (ids) => {
      const list = ids.map((id) => (id === state.me.id ? 'You' : displayName(id)));
      return list.length > 6 ? `${list.slice(0, 6).join(', ')} and ${list.length - 6} more` : list.join(', ');
    };
    const row = h('div', { class: 'reactions' },
      m.reactions.map((r) => {
        const mine = r.users.includes(state.me.id);
        return h('button', {
          class: `reaction ${mine ? 'mine' : ''}`, type: 'button',
          title: `${names(r.users)} reacted with ${r.emoji}`,
          onclick: () => react(m, r.emoji, !mine),
        }, h('span', { class: 'r-emoji' }, r.emoji), h('span', { class: 'r-count' }, String(r.users.length)));
      }),
      h('button', { class: 'reaction add', type: 'button', title: 'Add Reaction', onclick: (e) => openEmojiPicker(e.currentTarget, (emoji) => react(m, emoji, true)) }, icon('addReaction', 16)));
    return row;
  }

  function renderAll({ keep = 'bottom' } = {}) {
    const prevHeight = scroller.scrollHeight;
    const prevTop = scroller.scrollTop;
    messagesEl.innerHTML = '';
    if (!cache.hasMore) {
      const c = state.channels.get(channelId);
      messagesEl.appendChild(isDm(c)
        ? h('div', { class: 'chat-welcome' },
          h('div', { class: 'big-icon dm-big' }, dmAvatar(c, 80)),
          h('h2', null, dmName(c)),
          h('p', null, dmOthers(c).length > 1 ? `The start of your group message with ${dmName(c)}. Only the people in it can see it.` : `This is the beginning of your direct message history with ${dmName(c)}. Only the two of you can see it.`),
          h('p', { class: 'e2e-note' }, '🔒 New messages here are end-to-end encrypted: they\'re locked on your device, and only the devices of the people in this conversation can open them. The Pi only stores and passes them on.'))
        : h('div', { class: 'chat-welcome' },
          h('div', { class: 'big-icon' }, icon('hash')),
          h('h2', null, `Welcome to #${c?.name ?? ''}!`),
          h('p', null, `This is the start of the #${c?.name ?? ''} channel.`)));
    } else if (cache.loaded) {
      messagesEl.appendChild(h('div', { class: 'loading-more' }, 'Loading older messages…'));
    }
    let prev = null;
    for (const m of cache.list) {
      if (!prev || !isSameDay(prev.createdAt, m.createdAt)) messagesEl.appendChild(h('div', { class: 'date-divider' }, h('span', null, formatDate(m.createdAt))));
      messagesEl.appendChild(msgEl(m, isGrouped(prev, m)));
      prev = m;
    }
    renderLockBar();
    if (keep === 'bottom') scrollToBottom();
    else if (keep === 'prepend') scroller.scrollTop = scroller.scrollHeight - prevHeight + prevTop;
    else scroller.scrollTop = prevTop;
  }

  function appendMessage(m) {
    const list = cache.list;
    const prev = list[list.length - 2];
    const wasAtBottom = stick || m.userId === state.me.id;
    if (!prev || !isSameDay(prev.createdAt, m.createdAt)) messagesEl.appendChild(h('div', { class: 'date-divider' }, h('span', null, formatDate(m.createdAt))));
    messagesEl.appendChild(msgEl(m, isGrouped(prev, m)));
    if (wasAtBottom) scrollToBottom();
  }

  function scrollToBottom() {
    scroller.scrollTop = scroller.scrollHeight;
    stick = true;
  }
  function keepBottom() { if (stick) scroller.scrollTop = scroller.scrollHeight; }

  function jumpTo(id) {
    const el = messagesEl.querySelector(`.msg[data-id="${id}"]`);
    if (!el) { toast('That message is further back in history.'); return; }
    el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    el.classList.add('highlight');
    setTimeout(() => el.classList.remove('highlight'), 1500);
  }

  async function loadInitial() {
    try {
      const res = await call('messages:fetch', { channelId });
      await openMessages(res.messages);
      cache.list = res.messages;
      cache.hasMore = res.hasMore;
      cache.loaded = true;
      renderAll();
    } catch (e) {
      messagesEl.innerHTML = '';
      messagesEl.appendChild(h('div', { class: 'loading-more' }, `Couldn't load messages: ${e.message}`));
    }
  }

  async function loadOlder() {
    if (loadingOlder || !cache.hasMore || !cache.list.length) return;
    loadingOlder = true;
    try {
      const res = await call('messages:fetch', { channelId, before: cache.list[0].id });
      await openMessages(res.messages);
      cache.list = [...res.messages, ...cache.list];
      cache.hasMore = res.hasMore;
      renderAll({ keep: 'prepend' });
    } catch { /* retry on next scroll */ } finally {
      loadingOlder = false;
    }
  }

  scroller.addEventListener('scroll', () => {
    stick = scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight < 80;
    if (scroller.scrollTop < 300) loadOlder();
  });
  const ro = new ResizeObserver(() => keepBottom());
  ro.observe(scroller);

  messagesEl.addEventListener('click', (e) => {
    const sp = e.target.closest('.spoiler');
    if (sp) sp.classList.add('revealed');
    // Shared Files links open in the app instead of an external browser.
    const a = e.target.closest('a[href]');
    if (a && a.href.startsWith(`${location.origin}/#files`)) {
      e.preventDefault();
      location.hash = a.href.slice(location.origin.length + 1);
    }
  });

  if (cache.loaded) renderAll(); else loadInitial();

  // ---------------- actions ----------------
  function msgMenu(e, m) {
    const mine = m.userId === state.me.id;
    contextMenu(e.clientX, e.clientY, [
      { label: 'Reply', onClick: () => startReply(m) },
      mine && m.content ? { label: 'Edit Message', onClick: () => startEdit(m) } : null,
      m.content ? { label: 'Copy Text', onClick: () => navigator.clipboard.writeText(m.content) } : null,
      (mine || state.me.isAdmin) ? { sep: true } : null,
      (mine || state.me.isAdmin) ? { label: 'Delete Message', danger: true, onClick: () => deleteMsg(m, false) } : null,
    ]);
  }

  function startReply(m) {
    replyTo = m;
    renderReplyBar();
    ta.focus();
  }

  function renderReplyBar() {
    replySlot.innerHTML = '';
    if (!replyTo) return;
    replySlot.appendChild(h('div', { class: 'reply-bar' },
      h('span', null, 'Replying to ', h('b', null, authorName(replyTo))),
      iconBtn('close', 'Cancel reply', () => { replyTo = null; renderReplyBar(); })));
  }

  function startEdit(m) {
    const el = messagesEl.querySelector(`.msg[data-id="${m.id}"]`);
    const contentEl = el?.querySelector('.msg-content');
    if (!contentEl) return;
    const box = h('textarea', { rows: 1, maxLength: 4000 });
    box.value = m.content;
    const wrap = h('div', { class: 'msg-edit' }, box, h('div', { class: 'hint' }, 'escape to cancel • enter to save'));
    contentEl.replaceWith(wrap);
    const autosize = () => { box.style.height = 'auto'; box.style.height = `${box.scrollHeight}px`; };
    box.addEventListener('input', autosize);
    const finish = () => {
      const fresh = cache.list.find((x) => x.id === m.id) ?? m;
      const idx = cache.list.indexOf(fresh);
      el.replaceWith(msgEl(fresh, isGrouped(cache.list[idx - 1], fresh)));
    };
    box.addEventListener('keydown', async (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); finish(); ta.focus(); }
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        const v = box.value.trim();
        if (!v) { finish(); return deleteMsg(m, false); }
        if (v !== m.content) {
          try { await editMessage(m, v); } catch (err) { toast(err.message, 'error'); }
        }
        finish();
        ta.focus();
      }
    });
    box.focus();
    box.setSelectionRange(box.value.length, box.value.length);
    autosize();
  }

  async function deleteMsg(m, skipConfirm) {
    if (!skipConfirm && !(await confirmDialog({ title: 'Delete Message', message: 'Are you sure you want to delete this message?', confirmLabel: 'Delete' }))) return;
    call('message:delete', { id: m.id }).catch((e) => toast(e.message, 'error'));
  }

  // ---------------- composer ----------------
  ta.value = drafts.get(channelId) ?? '';
  const autoresize = () => { ta.style.height = 'auto'; ta.style.height = `${Math.min(ta.scrollHeight, window.innerHeight * 0.5)}px`; };
  autoresize();
  const sendTyping = throttle(() => state.socket.emit('typing', { channelId }), 3000);
  ta.addEventListener('input', () => {
    autoresize();
    drafts.set(channelId, ta.value);
    if (ta.value.trim()) sendTyping();
  });
  ta.addEventListener('keydown', (e) => {
    if (suggest.handleKey(e)) return; // the :shortcode: suggestions take arrows / Tab / Enter / Esc
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); send(); }
    else if (e.key === 'Escape' && replyTo) { replyTo = null; renderReplyBar(); }
    else if (e.key === 'ArrowUp' && !ta.value) {
      const last = [...cache.list].reverse().find((m) => m.userId === state.me.id && m.content);
      if (last) { e.preventDefault(); startEdit(last); }
    }
  });
  // iPhone/iPad keyboards don't always report Return as an Enter keydown (predictive text): catch
  // the line break it's about to insert instead. Shift+Return still makes a new line.
  let shiftDown = false;
  ta.addEventListener('keydown', (e) => { shiftDown = e.shiftKey; });
  ta.addEventListener('keyup', (e) => { shiftDown = e.shiftKey; });
  ta.addEventListener('beforeinput', (e) => {
    if ((e.inputType === 'insertLineBreak' || e.inputType === 'insertParagraph') && !shiftDown && !e.isComposing) {
      e.preventDefault();
      if (!suggest.pickCurrent()) send();
    }
  });

  // :shortcode: suggestions while typing (":fir" -> 🔥 fire ...).
  const suggest = (() => {
    const box = h('div', { class: 'emoji-suggest', hidden: true });
    composer.appendChild(box); // sits just above the message box
    let items = [], sel = 0, range = null;
    const hide = () => { box.hidden = true; items = []; range = null; };
    const insert = (e) => {
      if (!range) return;
      ta.value = ta.value.slice(0, range[0]) + e.emoji + ' ' + ta.value.slice(range[1]);
      const at = range[0] + e.emoji.length + 1;
      ta.setSelectionRange(at, at);
      noteEmoji(e.emoji);
      hide();
      ta.dispatchEvent(new Event('input'));
      ta.focus();
    };
    const draw = () => {
      box.innerHTML = '';
      box.append(h('div', { class: 'es-title' }, 'Emoji matching ', h('b', null, `:${ta.value.slice(range[0] + 1, range[1])}`)),
        ...items.map((e, i) => h('div', { class: `es-item ${i === sel ? 'on' : ''}`, onpointerdown: (ev) => { ev.preventDefault(); insert(e); }, onmouseenter: () => { sel = i; draw(); } },
          h('span', { class: 'es-emoji' }, e.emoji), `:${e.name}:`)));
      box.hidden = false;
    };
    ta.addEventListener('input', () => {
      const upto = ta.value.slice(0, ta.selectionStart);
      const m = upto.match(/(^|[\s(])(:[a-z0-9_+-]{2,32})$/i);
      if (!m) { hide(); return; }
      items = searchEmoji(m[2], 8);
      if (!items.length) { hide(); return; }
      range = [upto.length - m[2].length, ta.selectionStart];
      sel = 0;
      draw();
    });
    ta.addEventListener('blur', () => setTimeout(hide, 150));
    return {
      handleKey(e) {
        if (box.hidden || !items.length) return false;
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length; draw(); return true; }
        if ((e.key === 'Tab' || e.key === 'Enter') && !e.shiftKey) { e.preventDefault(); insert(items[sel]); return true; }
        if (e.key === 'Escape') { e.preventDefault(); hide(); return true; }
        return false;
      },
      pickCurrent() { if (box.hidden || !items.length) return false; insert(items[sel]); return true; },
    };
  })();
  ta.addEventListener('paste', (e) => {
    const files = [...(e.clipboardData?.files ?? [])];
    if (files.length) { e.preventDefault(); addFiles(files); }
  });
  fileInput.addEventListener('change', () => { addFiles([...fileInput.files]); fileInput.value = ''; });

  function addFiles(files) {
    const max = state.server?.maxUploadBytes ?? Infinity;
    for (const file of files) {
      if (pending.length >= 10) { toast('You can attach up to 10 files at once.', 'error'); break; }
      if (file.size > max) { toast(`${file.name} is too large (max ${formatSize(max)}).`, 'error'); continue; }
      const p = { id: Math.random().toString(36).slice(2), file, state: 'uploading' };
      const bar = h('div');
      const progress = h('div', { class: 'progress' }, bar);
      const thumb = h('div', { class: 'thumb' });
      if (file.type.startsWith('image/')) {
        const url = URL.createObjectURL(file);
        const img = h('img', { src: url, alt: '' });
        img.onload = () => URL.revokeObjectURL(url);
        thumb.appendChild(img);
      } else thumb.appendChild(icon('file'));
      p.el = h('div', { class: 'pending-file' },
        thumb,
        h('div', { class: 'name', title: file.name }, file.name),
        h('div', { class: 'size', style: { fontSize: '12px', color: 'var(--text-muted)' } }, formatSize(file.size)),
        progress,
        iconBtn('trash', 'Remove', () => removePending(p), 'remove'));
      // In a DM the file is encrypted here first, and only the encrypted blob is uploaded.
      let up = null;
      let cancelled = false;
      p.abort = () => { cancelled = true; up?.abort(); };
      const ready = isDm(ch)
        ? encryptFile(file).then(({ blob, meta }) => { p.meta = meta; return new File([blob], 'encrypted', { type: 'application/octet-stream' }); })
        : Promise.resolve(file);
      p.promise = ready.then((f) => {
        if (cancelled) throw new Error('aborted');
        up = uploadFile(f, (x) => { bar.style.width = `${Math.round(x * 100)}%`; });
        return up.promise;
      }).then((att) => {
        p.att = att; p.state = 'done'; progress.classList.add('done'); bar.style.width = '100%';
      }, (err) => {
        p.state = 'error';
        progress.classList.add('error');
        if (err.message !== 'aborted') toast(`${file.name}: ${err.message}`, 'error');
      });
      pending.push(p);
    }
    renderPending();
    ta.focus();
  }

  function removePending(p) {
    if (p.state === 'uploading') p.abort();
    pending = pending.filter((x) => x !== p);
    renderPending();
  }

  function renderPending() {
    pendingSlot.innerHTML = '';
    if (pending.length) pendingSlot.appendChild(h('div', { class: 'pending-files' }, pending.map((p) => p.el)));
    keepBottom();
  }

  let sending = false;
  async function send() {
    if (sending) return;
    const content = replaceShortcodes(ta.value.trim());
    if (!content && !pending.length) return;
    if (content.length > 4000) { toast('Message is too long (4000 characters max).', 'error'); return; }
    sending = true;
    const batch = pending;
    const reply = replyTo;
    try {
      if (batch.some((p) => p.state === 'uploading')) {
        ta.placeholder = 'Waiting for uploads to finish…';
        await Promise.all(batch.map((p) => p.promise));
      }
      const atts = batch.filter((p) => p.state === 'done').map((p) => p.att.id);
      if (!content && !atts.length) return;
      ta.value = '';
      drafts.delete(channelId);
      autoresize();
      pending = pending.filter((p) => !batch.includes(p));
      replyTo = null;
      renderPending();
      renderReplyBar();
      const files = batch.filter((p) => p.state === 'done' && p.meta).map((p) => ({ id: p.att.id, ...p.meta }));
      await sendMessage({ channelId, content, attachmentIds: atts, replyTo: reply?.id, files });
    } catch (e) {
      toast(e.message, 'error');
      if (!ta.value) ta.value = content;
    } finally {
      sending = false;
      refreshHeader();
    }
  }

  // ---------------- drag & drop ----------------
  let dragDepth = 0;
  const overlay = h('div', { class: 'drop-overlay', hidden: true }, h('div', null, `Upload to #${ch.name}`));
  chat.appendChild(overlay);
  const hasFiles = (e) => [...(e.dataTransfer?.types ?? [])].includes('Files');
  chat.addEventListener('dragenter', (e) => { if (!hasFiles(e)) return; e.preventDefault(); dragDepth++; overlay.hidden = false; });
  chat.addEventListener('dragover', (e) => { if (hasFiles(e)) e.preventDefault(); });
  chat.addEventListener('dragleave', () => { dragDepth = Math.max(0, dragDepth - 1); if (!dragDepth) overlay.hidden = true; });
  chat.addEventListener('drop', (e) => {
    if (!hasFiles(e)) return;
    e.preventDefault();
    dragDepth = 0;
    overlay.hidden = true;
    addFiles([...e.dataTransfer.files]);
  });

  // ---------------- typing ----------------
  function renderTyping() {
    const names = [...typingUsers.keys()].map(displayName);
    typingEl.innerHTML = '';
    if (!names.length) return;
    const text = names.length === 1 ? [h('b', null, names[0]), ' is typing…']
      : names.length <= 3 ? [h('b', null, names.slice(0, -1).join(', ')), ' and ', h('b', null, names.at(-1)), ' are typing…']
        : ['Several people are typing…'];
    add(typingEl, h('span', { class: 'typing-dots' }, h('i'), h('i'), h('i')), ...text);
  }

  // ---------------- live events ----------------
  cleanups.push(
    on('message:new', (m) => {
      if (m.channelId !== channelId || !cache.loaded) return;
      if (isDm(ch) && Date.now() - lastSafetyCheck > 20_000) refreshSafety();
      if (typingUsers.has(m.userId)) { clearTimeout(typingUsers.get(m.userId)); typingUsers.delete(m.userId); renderTyping(); }
      if (messagesEl.querySelector(`.msg[data-id="${m.id}"]`)) return;
      appendMessage(m);
    }),
    on('message:update', (m) => {
      if (m.channelId !== channelId) return;
      const el = messagesEl.querySelector(`.msg[data-id="${m.id}"]`);
      if (!el || el.querySelector('.msg-edit')) return;
      const idx = cache.list.findIndex((x) => x.id === m.id);
      el.replaceWith(msgEl(m, isGrouped(cache.list[idx - 1], m)));
    }),
    on('message:delete', ({ channelId: c }) => { if (c === channelId) renderAll({ keep: stick ? 'bottom' : 'same' }); }),
    // This device was just linked: open everything again.
    on('e2e:unlocked', () => { if (isDm(ch)) loadInitial(); }),
    on('typing', ({ channelId: c, userId }) => {
      if (c !== channelId || userId === state.me.id) return;
      clearTimeout(typingUsers.get(userId));
      typingUsers.set(userId, setTimeout(() => { typingUsers.delete(userId); renderTyping(); }, 6000));
      renderTyping();
    }),
    on('profiles', () => { if (cache.loaded) renderAll({ keep: stick ? 'bottom' : 'same' }); }),
  );

  setTimeout(() => ta.focus(), 0);

  return {
    refreshHeader,
    destroy() {
      cleanups.forEach((fn) => fn());
      ro.disconnect();
      for (const t of typingUsers.values()) clearTimeout(t);
      for (const p of pending) if (p.state === 'uploading') p.abort();
    },
  };
}
