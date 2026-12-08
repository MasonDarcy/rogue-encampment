/**
 * NET//WATCH security check-up: turns the facts the desktop app reads about this PC
 * (desktop/main.js, 'health:check') into short findings. Pure: no DOM, no network.
 * Nothing from the check-up leaves the computer.
 *
 * Each finding: { lvl: 'good' | 'warn' | 'bad' | 'info', title, text, fix? }
 */

const ZT_FIX = 'Settings → Network & internet → Advanced network settings → ZeroTier One → Public network.';

// Windows Security Center's productState: in its middle byte, 0x10 means real-time protection is on.
const avOn = (state) => ((Number(state) >> 8) & 0x10) !== 0;
const list = (a) => a.map((s) => `"${s}"`).join(', ');

export function assess(f) {
  if (!f || f.unsupported) return { items: [{ lvl: 'info', title: 'Windows only', text: 'The check-up reads Windows\' security settings.' }] };
  if (f.error) return { items: [{ lvl: 'info', title: 'Check-up failed', text: f.error }] };
  const items = [];
  const zt = f.zt?.[0];
  const ztPrivate = zt && /private|domain/i.test(zt.category);

  // Firewall
  const off = (f.firewall ?? []).filter((p) => !p.enabled).map((p) => p.name);
  if (!f.firewall?.length) items.push({ lvl: 'info', title: 'Firewall: unknown', text: 'Windows didn\'t say.' });
  else if (off.length) items.push({ lvl: 'bad', title: `Firewall OFF (${off.join(', ')})`, text: 'Anything running on this computer is open to those networks, ZeroTier included.', fix: 'Windows Security → Firewall & network protection → turn it on.' });
  else items.push({ lvl: 'good', title: 'Firewall on', text: '' });

  // ZeroTier network profile
  if (!zt) items.push({ lvl: 'info', title: 'ZeroTier adapter not found', text: 'Couldn\'t check how Windows treats it.' });
  else if (ztPrivate) items.push({ lvl: 'warn', title: 'ZeroTier is "Private"', text: 'Windows trusts every ZeroTier device like your home network: sharing and discovery are open to them.', fix: ZT_FIX });
  else items.push({ lvl: 'good', title: 'ZeroTier is "Public"', text: '' });

  // Shared folders
  const shares = f.shares ?? [];
  const smbOn = /running/i.test(f.smbRunning ?? '');
  if (shares.length && smbOn) {
    items.push(ztPrivate
      ? { lvl: 'bad', title: `${shares.length} shared folder${shares.length === 1 ? '' : 's'} open to ZeroTier`, text: `${list(shares)}: reachable by other ZeroTier devices. Worms spread this way.`, fix: `Make ZeroTier Public, or stop sharing (folder → Properties → Sharing).` }
      : { lvl: 'info', title: `${shares.length} shared folder${shares.length === 1 ? '' : 's'}`, text: `${list(shares)}: not open to ZeroTier.` });
  } else items.push({ lvl: 'good', title: 'No shared folders', text: '' });

  // Remote Desktop
  if (f.rdpDenied === 0) items.push({ lvl: 'warn', title: 'Remote Desktop on', text: 'Full remote control with a password; heavily attacked.', fix: 'Settings → System → Remote Desktop → off.' });
  else if (f.rdpDenied === 1) items.push({ lvl: 'good', title: 'Remote Desktop off', text: '' });

  // Antivirus
  const others = (f.av ?? []).filter((a) => !/(windows|microsoft) defender/i.test(a.name ?? '') && avOn(a.state));
  if (f.defender?.rt) {
    items.push({ lvl: 'good', title: 'Antivirus on (Defender)', text: '' });
    if (Number(f.defender.sigAgeDays) > 7) items.push({ lvl: 'warn', title: `Virus definitions ${f.defender.sigAgeDays} days old`, text: 'Defender hasn\'t updated lately.', fix: 'Windows Security → Virus & threat protection → Protection updates.' });
  } else if (others.length) items.push({ lvl: 'good', title: `Antivirus on (${others.map((a) => a.name).join(', ')})`, text: '' });
  else items.push({ lvl: 'bad', title: 'No antivirus running', text: 'Nothing says it\'s protecting this computer.', fix: 'Windows Security → Virus & threat protection → Real-time protection on.' });

  // Updates
  if (f.lastUpdate) {
    const days = Math.floor((Date.now() - new Date(f.lastUpdate).getTime()) / 864e5);
    items.push(days > 45
      ? { lvl: 'warn', title: `No Windows update for ${days} days`, text: 'Updates close the holes worms use.', fix: 'Settings → Windows Update.' }
      : { lvl: 'good', title: `Windows updated ${days === 0 ? 'today' : days === 1 ? 'yesterday' : `${days} days ago`}`, text: '' });
  }

  const bad = items.filter((i) => i.lvl === 'bad').length;
  const warn = items.filter((i) => i.lvl === 'warn').length;
  return { items, bad, warn, os: f.os, at: f.at, verdict: bad ? 'bad' : warn ? 'warn' : 'good' };
}
