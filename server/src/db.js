import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { DATA_DIR, UPLOAD_DIR } from './config.js';

export const db = new DatabaseSync(path.join(DATA_DIR, 'campfire.db'));

db.exec(`
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;
PRAGMA secure_delete = ON;

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY,
  username TEXT NOT NULL UNIQUE COLLATE NOCASE,
  display_name TEXT NOT NULL,
  pass_hash TEXT NOT NULL,
  color TEXT NOT NULL,
  avatar_id TEXT,
  is_admin INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at INTEGER NOT NULL,
  last_seen INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS channels (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('text', 'voice')),
  topic TEXT NOT NULL DEFAULT '',
  position INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY,
  channel_id INTEGER NOT NULL REFERENCES channels(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id),
  content TEXT NOT NULL,
  reply_to INTEGER,
  created_at INTEGER NOT NULL,
  edited_at INTEGER
);
CREATE INDEX IF NOT EXISTS idx_messages_channel ON messages(channel_id, id);

CREATE TABLE IF NOT EXISTS reactions (
  message_id INTEGER NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id),
  emoji TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (message_id, user_id, emoji)
);

CREATE TABLE IF NOT EXISTS attachments (
  id TEXT PRIMARY KEY,
  message_id INTEGER REFERENCES messages(id) ON DELETE SET NULL,
  uploader_id INTEGER NOT NULL REFERENCES users(id),
  filename TEXT NOT NULL,
  mime TEXT NOT NULL,
  size INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_attachments_message ON attachments(message_id);

-- Direct messages: a DM is a text channel that only its members can see (never listed as a
-- server channel). 1:1 and small groups.
CREATE TABLE IF NOT EXISTS dm_members (
  channel_id INTEGER NOT NULL REFERENCES channels(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  PRIMARY KEY (channel_id, user_id)
);
CREATE INDEX IF NOT EXISTS idx_dm_members_user ON dm_members(user_id);

-- Who added each item in Shared Files (path is relative to the shared root, '/'-separated).
CREATE TABLE IF NOT EXISTS shared_meta (
  path TEXT PRIMARY KEY,
  uploader_id INTEGER,
  uploaded_at INTEGER NOT NULL
);
`);

// Signed-in devices: what browser, from where (shown in Settings so people can sign them out).
for (const col of ['ua', 'ip', 'pubkey']) if (!db.prepare('PRAGMA table_info(sessions)').all().some((c) => c.name === col)) db.exec(`ALTER TABLE sessions ADD COLUMN ${col} TEXT`);
// Every DM device key ever registered (src/e2e.js): kept after the device signs out, so its
// signatures on old messages can still be checked, and safety codes cover every device.
db.exec(`CREATE TABLE IF NOT EXISTS device_keys (
  kid TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  spki TEXT NOT NULL UNIQUE,
  sign TEXT NOT NULL,
  ua TEXT,
  created_at INTEGER NOT NULL
)`);
// Single-use invites (src/account.js). Stored hashed; hint is the first 3 characters.
db.exec(`CREATE TABLE IF NOT EXISTS invites (
  code_hash TEXT PRIMARY KEY,
  hint TEXT,
  created_by INTEGER,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  used_by INTEGER,
  used_at INTEGER
)`);

// Each person's character: the Campsite and the member list show it.
if (!db.prepare('PRAGMA table_info(users)').all().some((c) => c.name === 'hero')) db.exec('ALTER TABLE users ADD COLUMN hero TEXT');

// End-to-end encrypted DMs: the sealed envelope (JSON) the server can't open; content stays ''.
if (!db.prepare('PRAGMA table_info(messages)').all().some((c) => c.name === 'e2e')) db.exec('ALTER TABLE messages ADD COLUMN e2e TEXT');
// A notice from the server itself, not from a person: the name it's signed with ("Runeword").
// (user_id has to be somebody; nobody sees whose it is: hydrateMessages sends userId 0.)
if (!db.prepare('PRAGMA table_info(messages)').all().some((c) => c.name === 'bot')) db.exec('ALTER TABLE messages ADD COLUMN bot TEXT');
// How far an unplayable video's MP4 copy is (convert.js).
if (!db.prepare('PRAGMA table_info(attachments)').all().some((c) => c.name === 'play')) db.exec('ALTER TABLE attachments ADD COLUMN play TEXT');

// DMs are end-to-end encrypted, so a plain-text DM has no place here: any left from before
// encryption (and its unencrypted files) is deleted. secure_delete (above) zeroes what's
// deleted, and VACUUM rewrites the file so none of it lingers in free space or the WAL.
{
  const plainDm = 'SELECT id FROM messages WHERE e2e IS NULL AND channel_id IN (SELECT channel_id FROM dm_members)';
  const n = db.prepare(`SELECT COUNT(*) AS n FROM (${plainDm})`).get().n;
  if (n) {
    const files = db.prepare(`SELECT id FROM attachments WHERE message_id IN (${plainDm})`).all();
    db.exec(`DELETE FROM attachments WHERE message_id IN (${plainDm}); DELETE FROM messages WHERE id IN (${plainDm});`);
    for (const f of files) fs.rmSync(path.join(UPLOAD_DIR, f.id), { force: true });
    db.exec('VACUUM; PRAGMA wal_checkpoint(TRUNCATE);');
    console.log(`Deleted ${n} plain-text direct message${n === 1 ? '' : 's'} from before DMs were encrypted (and ${files.length} file${files.length === 1 ? '' : 's'}).`);
  }
}

// Seed default channels on first run.
if (db.prepare('SELECT COUNT(*) AS n FROM channels').get().n === 0) {
  const ins = db.prepare('INSERT INTO channels (name, type, position, created_at) VALUES (?, ?, ?, ?)');
  const now = Date.now();
  ins.run('general', 'text', 0, now);
  ins.run('clips-and-memes', 'text', 1, now);
  ins.run('General', 'voice', 2, now);
  ins.run('Gaming', 'voice', 3, now);
}

const cache = new Map();
/** Cached prepared statement. */
export function sql(text) {
  let st = cache.get(text);
  if (!st) { st = db.prepare(text); cache.set(text, st); }
  return st;
}

export function publicUser(u) {
  return {
    id: u.id,
    username: u.username,
    displayName: u.display_name,
    color: u.color,
    avatarId: u.avatar_id,
    isAdmin: !!u.is_admin,
    hero: u.hero ?? null,
  };
}

export function publicChannel(c) {
  return { id: c.id, name: c.name, type: c.type, topic: c.topic, position: c.position };
}

export function publicAttachment(a) {
  // play: only on videos browsers can't open. 'busy' = a copy is being made, 'ok' = it's there, 'no' = download only.
  return { id: a.id, filename: a.filename, mime: a.mime, size: a.size, ...(unplayableVideo(a) ? { play: a.play ?? 'no' } : {}) };
}

/** A video in a format browsers don't play. Some arrive without a type, so the name counts too. */
export function unplayableVideo(a) {
  if (/^video\/(mp4|webm|ogg|quicktime)$/.test(a.mime)) return false;
  return a.mime.startsWith('video/') || /\.(avi|mkv|wmv|flv|mpe?g|3gp|divx)$/i.test(a.filename);
}

/** Load messages with their attachments and reply previews. */
export function hydrateMessages(rows) {
  if (!rows.length) return [];
  const ids = rows.map((r) => r.id);
  const ph = ids.map(() => '?').join(',');
  const atts = db.prepare(`SELECT * FROM attachments WHERE message_id IN (${ph})`).all(...ids);
  const byMsg = new Map();
  for (const a of atts) {
    if (!byMsg.has(a.message_id)) byMsg.set(a.message_id, []);
    byMsg.get(a.message_id).push(publicAttachment(a));
  }
  const replyIds = [...new Set(rows.map((r) => r.reply_to).filter(Boolean))];
  const replies = new Map();
  if (replyIds.length) {
    const rph = replyIds.map(() => '?').join(',');
    for (const r of db.prepare(`SELECT id, user_id, content, e2e, bot FROM messages WHERE id IN (${rph})`).all(...replyIds)) {
      replies.set(r.id, { id: r.id, userId: r.bot ? 0 : r.user_id, bot: r.bot ?? null, content: r.content.slice(0, 200), e2e: r.e2e ? JSON.parse(r.e2e) : null });
    }
  }
  // Reactions: [{ emoji, users: [ids] }] in the order each emoji was first used.
  const reacts = new Map();
  for (const x of db.prepare(`SELECT message_id, user_id, emoji FROM reactions WHERE message_id IN (${ph}) ORDER BY created_at`).all(...ids)) {
    if (!reacts.has(x.message_id)) reacts.set(x.message_id, new Map());
    const m = reacts.get(x.message_id);
    if (!m.has(x.emoji)) m.set(x.emoji, []);
    m.get(x.emoji).push(x.user_id);
  }
  return rows.map((r) => ({
    id: r.id,
    channelId: r.channel_id,
    userId: r.bot ? 0 : r.user_id,
    bot: r.bot ?? null,
    content: r.content,
    e2e: r.e2e ? JSON.parse(r.e2e) : null,
    createdAt: r.created_at,
    editedAt: r.edited_at,
    replyTo: r.reply_to,
    reply: r.reply_to ? replies.get(r.reply_to) ?? { id: r.reply_to, deleted: true } : null,
    attachments: byMsg.get(r.id) ?? [],
    reactions: [...(reacts.get(r.id) ?? new Map())].map(([emoji, users]) => ({ emoji, users })),
  }));
}

// ---------------- direct messages ----------------
export const dmMembers = (channelId) => sql('SELECT user_id FROM dm_members WHERE channel_id = ? ORDER BY user_id').all(channelId).map((r) => r.user_id);
export const isDmChannel = (channelId) => !!sql('SELECT 1 FROM dm_members WHERE channel_id = ? LIMIT 1').get(channelId);
/** Server channels are public to every member; a DM only to the people in it. */
export const canSeeChannel = (channelId, userId) => !isDmChannel(channelId) || !!sql('SELECT 1 FROM dm_members WHERE channel_id = ? AND user_id = ?').get(channelId, userId);
export const publicDm = (channelId) => ({ id: channelId, type: 'dm', name: '', topic: '', position: 0, members: dmMembers(channelId) });
export const dmsOf = (userId) => sql('SELECT channel_id FROM dm_members WHERE user_id = ?').all(userId).map((r) => publicDm(r.channel_id));
