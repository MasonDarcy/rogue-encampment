import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { UPLOAD_DIR } from './config.js';
import { db, sql, unplayableVideo, isDmChannel } from './db.js';

// Videos a browser can't play (AVI, MKV, WMV...) get an MP4 copy next to the original:
// uploads/<id> stays what was sent, uploads/<id>.mp4 is what the chat plays. Needs ffmpeg on the
// machine: campfire/bin/ffmpeg (a static build, no admin rights needed) or one on the PATH. Without it these show as files to download.
// attachments.play: null = not tried, 'busy', 'ok', 'no' = can't be converted.

const BUNDLED = path.resolve(import.meta.dirname, '../../bin/ffmpeg');
const FFMPEG = process.env.FFMPEG || (fs.existsSync(BUNDLED) ? BUNDLED : 'ffmpeg');
const LIMIT = 30 * 60_000; // one video may take this long
// Uploads are only ever read as these kinds of file: never playlists, which can point at other files.
const FORMATS = 'avi,matroska,webm,asf,flv,mpeg,mpegvideo,mov,ogg,rm';

export const playPath = (id) => path.join(UPLOAD_DIR, `${id}.mp4`);

/** Run ffmpeg, low priority. Resolves 'ok', 'failed' or 'missing' (ffmpeg isn't installed). */
function ffmpeg(args) {
  return new Promise((resolve) => {
    const nice = process.platform !== 'win32';
    const full = ['-nostdin', '-v', 'error', '-y', ...args];
    const p = nice ? spawn('nice', ['-n', '15', FFMPEG, ...full], { stdio: 'ignore' }) : spawn(FFMPEG, full, { stdio: 'ignore', windowsHide: true });
    const timer = setTimeout(() => p.kill('SIGKILL'), LIMIT);
    p.on('error', (e) => { clearTimeout(timer); resolve(e.code === 'ENOENT' ? 'missing' : 'failed'); });
    p.on('close', (code) => { clearTimeout(timer); resolve(code === 0 ? 'ok' : nice && code === 127 ? 'missing' : 'failed'); });
  });
}

/** AVI by its first bytes, whatever the file is called. */
function isAvi(file) {
  const b = Buffer.alloc(12);
  const fd = fs.openSync(file, 'r');
  try { fs.readSync(fd, b, 0, 12, 0); } finally { fs.closeSync(fd); }
  return b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 11) === 'AVI';
}

async function convert(id) {
  const src = path.join(UPLOAD_DIR, id);
  const tmp = path.join(UPLOAD_DIR, `${id}.part`);
  const input = ['-protocol_whitelist', 'file', '-format_whitelist', FORMATS, '-i', src, '-map', '0:v:0', '-map', '0:a:0?', '-sn', '-dn'];
  const output = ['-c:a', 'aac', '-b:a', '160k', '-ac', '2', '-movflags', '+faststart', '-f', 'mp4', tmp];
  // Video that is already H.264 only needs a new wrapper: seconds, and no loss. The bitstream
  // filter refuses every other codec, and those are encoded again, at 720p at most.
  // AVI keeps no display times, and H.264 stores frames out of display order: dts2pts works the
  // order out from the video itself (guessing it shuffles frames), setts lines it up with the sound.
  const filter = isAvi(src) ? 'dts2pts,setts=pts=PTS-STARTPTS:dts=DTS-STARTPTS' : 'h264_metadata';
  let r = await ffmpeg([...input, '-c:v', 'copy', '-bsf:v', filter, ...output]);
  if (r === 'failed') {
    r = await ffmpeg([...input, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-pix_fmt', 'yuv420p',
      '-vf', "scale=w='min(1280,iw)':h='min(720,ih)':force_original_aspect_ratio=decrease:force_divisible_by=2", ...output]);
  }
  if (r === 'ok') fs.renameSync(tmp, playPath(id));
  else fs.rmSync(tmp, { force: true });
  return r;
}

let onChange = () => {};
let queue = Promise.resolve(); // one at a time: the Pi has a chat to run

/** Give a sent video a playable copy if it needs one. Shows as "busy" until then. */
export function convertLater(a) {
  if (!unplayableVideo(a) || a.play === 'ok' || a.play === 'no') return;
  sql("UPDATE attachments SET play = 'busy' WHERE id = ?").run(a.id);
  queue = queue.then(async () => {
    const r = await convert(a.id);
    const row = sql('SELECT message_id FROM attachments WHERE id = ?').get(a.id);
    if (!row) { fs.rm(playPath(a.id), { force: true }, () => {}); return; } // deleted meanwhile
    sql('UPDATE attachments SET play = ? WHERE id = ?').run(r === 'ok' ? 'ok' : r === 'failed' ? 'no' : null, a.id);
    if (r === 'missing') console.warn('ffmpeg is not installed: videos like AVI can only be downloaded');
    if (row.message_id) onChange(row.message_id);
  }).catch((e) => console.error('video conversion:', e.message));
}

/** Start converting; changed(messageId) is called when a message's video is done. Catches up on older ones. */
export function startConverting(changed) {
  onChange = changed;
  const rows = db.prepare(`SELECT a.*, m.channel_id FROM attachments a JOIN messages m ON m.id = a.message_id
    WHERE a.play IS NULL OR a.play = 'busy' ORDER BY a.created_at DESC`).all();
  for (const a of rows) if (!isDmChannel(a.channel_id)) convertLater(a);
}
