import net from 'node:net';
import os from 'node:os';
import { config } from './config.js';
import { requireAuth } from './auth.js';

// The home network fallback: a second door on the machine's own LAN address ("lanHost" in
// data/config.json), for when ZeroTier is down. It leads into the same HTTPS server, with the same
// certificate and sign-in. Only devices on that very network get in, so even a port forwarded on
// the router by mistake wouldn't open Campfire to the internet. The desktop app learns the address
// from /api/lan and uses it by itself (desktop/fallback.js).

const RETRY = 15_000;
let open = false;

const num = (ip) => ip.split('.').reduce((n, o) => n * 256 + Number(o), 0);
/** Is this address on the network that lanHost is on? */
function isNeighbour(ip) {
  for (const addrs of Object.values(os.networkInterfaces())) {
    const a = addrs?.find((x) => x.family === 'IPv4' && x.address === config.lanHost);
    if (a) return net.isIPv4(ip) && ((num(ip) ^ num(a.address)) & num(a.netmask)) === 0;
  }
  return false;
}

export function lanRoutes(app) {
  app.get('/api/lan', requireAuth, (_req, res) => res.json({ lan: open ? config.lanHost : null }));
}

export function attachLan(server) {
  if (!config.lanHost || config.lanHost === config.host) return;
  // allowHalfOpen and noDelay: what an https server sets on its own connections.
  const door = net.createServer({ allowHalfOpen: true, noDelay: true }, (s) => {
    if (!isNeighbour(String(s.remoteAddress).replace(/^::ffff:/, ''))) return s.destroy();
    server.emit('connection', s);
  });
  const listen = () => door.listen(config.port, config.lanHost);
  door.on('listening', () => { open = true; console.log(`  Home network: https://${config.lanHost}:${config.port}`); });
  // The network may come up after Campfire does, so a failure is never the end of it.
  door.on('error', (e) => { open = false; console.warn(`Home network address not available (${e.message}); trying again`); setTimeout(listen, RETRY).unref(); });
  listen();
}
