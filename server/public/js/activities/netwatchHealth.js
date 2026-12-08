/**
 * NET//WATCH security check-up: turns the facts the desktop app reads about this PC
 * (desktop/main.js, 'health:check') into findings in plain English. Pure: no DOM, no network.
 * Nothing from the check-up leaves the computer.
 *
 * Each finding: { lvl: 'good' | 'warn' | 'bad' | 'info', title, text, fix? }
 */

const ZT_FIX = 'Settings → Network & internet → Advanced network settings → find "ZeroTier One" → open its network → Network profile type: Public network.';

// Windows Security Center's productState: in its middle byte, 0x10 means real-time protection is on.
const avOn = (state) => ((Number(state) >> 8) & 0x10) !== 0;

export function assess(f) {
  if (!f || f.unsupported) return { items: [{ lvl: 'info', title: 'Windows only for now', text: 'The check-up reads Windows\' own security settings, so it only runs in the Campfire desktop app on Windows.' }] };
  if (f.error) return { items: [{ lvl: 'info', title: 'The check-up couldn\'t run', text: f.error }] };
  const items = [];
  const zt = f.zt?.[0];
  const ztPrivate = zt && /private|domain/i.test(zt.category);

  // Firewall
  const off = (f.firewall ?? []).filter((p) => !p.enabled).map((p) => p.name);
  if (!f.firewall?.length) items.push({ lvl: 'info', title: 'Firewall: couldn\'t tell', text: 'Windows didn\'t say whether its firewall is on.' });
  else if (off.length) items.push({ lvl: 'bad', title: `Firewall is OFF for ${off.join(', ')} networks`, text: 'With the firewall off, anything listening on this computer can be reached by every device on those networks, ZeroTier included.', fix: 'Windows Security → Firewall & network protection → turn it on for each network type.' });
  else items.push({ lvl: 'good', title: 'Firewall is on', text: 'Windows Firewall is switched on for every type of network.' });

  // ZeroTier network profile
  if (!zt) items.push({ lvl: 'info', title: 'ZeroTier adapter not found', text: 'Couldn\'t find the ZeroTier network on this computer, so couldn\'t check how Windows treats it.' });
  else if (ztPrivate) items.push({ lvl: 'warn', title: 'ZeroTier is a "Private" network', text: 'Windows treats everyone on ZeroTier like your own home network: shared folders, printers and network discovery are open to them. Fine if you trust every device on it; safer as Public, which Campfire works fine with.', fix: ZT_FIX });
  else items.push({ lvl: 'good', title: 'ZeroTier is a "Public" network', text: 'Windows treats ZeroTier like café Wi-Fi: sharing and discovery stay closed to other devices on it. Campfire works normally.' });

  // Shared folders
  const shares = f.shares ?? [];
  const smbOn = /running/i.test(f.smbRunning ?? '');
  if (shares.length && smbOn) {
    items.push(ztPrivate
      ? { lvl: 'bad', title: `${shares.length} shared folder${shares.length === 1 ? '' : 's'} reachable over ZeroTier`, text: `This computer shares ${shares.map((s) => `"${s}"`).join(', ')}, and ZeroTier is a Private network, so other devices on ZeroTier can try to open ${shares.length === 1 ? 'it' : 'them'}. That's how worms spread between computers.`, fix: `Make ZeroTier a Public network (${ZT_FIX}), or stop sharing folders you don't need: right-click the folder → Properties → Sharing.` }
      : { lvl: 'info', title: `${shares.length} shared folder${shares.length === 1 ? '' : 's'}`, text: `This computer shares ${shares.map((s) => `"${s}"`).join(', ')}. Because ZeroTier isn't a Private network, ${shares.length === 1 ? 'it isn\'t' : 'they aren\'t'} open to it.` });
  } else items.push({ lvl: 'good', title: 'No shared folders', text: 'This computer doesn\'t share any folders over the network.' });

  // Remote Desktop
  if (f.rdpDenied === 0) items.push({ lvl: 'warn', title: 'Remote Desktop is on', text: 'Someone could take full control of this computer remotely with a password. It\'s one of the most attacked services there is.', fix: 'Settings → System → Remote Desktop → off, unless you use it.' });
  else if (f.rdpDenied === 1) items.push({ lvl: 'good', title: 'Remote Desktop is off', text: 'Nobody can take control of this computer remotely through Windows\' Remote Desktop.' });

  // Antivirus
  const others = (f.av ?? []).filter((a) => !/(windows|microsoft) defender/i.test(a.name ?? '') && avOn(a.state));
  if (f.defender?.rt) {
    items.push({ lvl: 'good', title: 'Antivirus is running', text: `Microsoft Defender's real-time protection is on.` });
    if (Number(f.defender.sigAgeDays) > 7) items.push({ lvl: 'warn', title: 'Antivirus definitions are out of date', text: `Defender last updated what it knows about viruses ${f.defender.sigAgeDays} days ago.`, fix: 'Windows Security → Virus & threat protection → Protection updates → Check for updates.' });
  } else if (others.length) items.push({ lvl: 'good', title: 'Antivirus is running', text: `${others.map((a) => a.name).join(', ')} is protecting this computer.` });
  else items.push({ lvl: 'bad', title: 'No antivirus running', text: 'Neither Microsoft Defender nor any other antivirus says it\'s protecting this computer right now.', fix: 'Windows Security → Virus & threat protection → turn on Real-time protection.' });

  // Updates
  if (f.lastUpdate) {
    const days = Math.floor((Date.now() - new Date(f.lastUpdate).getTime()) / 864e5);
    items.push(days > 45
      ? { lvl: 'warn', title: `No Windows update for ${days} days`, text: 'Updates fix the holes worms use. A computer that hasn\'t updated in a while is an easy target.', fix: 'Settings → Windows Update → Check for updates.' }
      : { lvl: 'good', title: 'Windows is up to date', text: `The last update was installed ${days === 0 ? 'today' : days === 1 ? 'yesterday' : `${days} days ago`}.` });
  }

  const bad = items.filter((i) => i.lvl === 'bad').length;
  const warn = items.filter((i) => i.lvl === 'warn').length;
  return { items, bad, warn, os: f.os, at: f.at, verdict: bad ? 'bad' : warn ? 'warn' : 'good' };
}
