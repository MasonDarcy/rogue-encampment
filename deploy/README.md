# Running Campfire on the Raspberry Pi

Campfire lives at `~/campfire` on the Pi (`ssh pi`) and runs as the `campfire` systemd
service, bound to the Pi's ZeroTier address only: **https://10.62.26.175:9443**.
(Port 8443 belonged to the old "codec" app, retired 2026-12-08.)

- **First time:** copy the code (see `deploy.sh`), set up Showdown (`node showdown/setup.mjs`,
  or copy the built `showdown/` folders and `npm install --omit=dev` in `showdown/server`),
  then on the Pi run `sh ~/campfire/deploy/pi-install.sh` (opens the port on ZeroTier, installs
  the service).
- **Sandbox:** the service runs locked down (`campfire.service.d/sandbox.conf`, installed on the Pi
  at `/etc/systemd/system/campfire.service.d/`). It can never gain privileges (no sudo), sees nothing
  of `/home` except `~/campfire` (read-only), and can only write `server/data` and Showdown's
  `config`, `databases` and `logs`. **If Campfire needs to write a new place, add a `BindPaths=`
  line there**, or the write fails with "read-only file system". Install or update it with
  `sudo cp deploy/campfire.service.d/sandbox.conf /etc/systemd/system/campfire.service.d/ &&
  sudo systemctl daemon-reload && sudo systemctl restart campfire`.
- **Firewall log for NET//WATCH:** ufw's own log records only about 3 refused connections a minute
  for the whole Pi (and skips ports 139/445), too little to spot a port scan. So
  `/etc/ufw/after.rules` on the Pi has one extra line, right after `# End required lines`, that logs
  refused connections on the ZeroTier interface, per device (it only logs, never blocks):
  `-A ufw-after-input -i ztsjsib42k -m addrtype --dst-type LOCAL -m conntrack --ctstate NEW -m hashlimit --hashlimit-upto 30/min --hashlimit-burst 40 --hashlimit-mode srcip --hashlimit-name netwatch -j LOG --log-prefix "[NW BLOCK] "`
  then `sudo ufw reload`. Without it, NET//WATCH falls back to ufw's log.
- **Switch over from the PC:** `sh deploy/cutover.sh` (stops the PC server, copies `server/data`
  including the TLS certificate, so the fingerprint stays the same, then starts the service).
- **Ship code changes:** `sh deploy/deploy.sh`.
- **Logs:** `ssh pi journalctl -u campfire -f`. **Restart:** `ssh pi sudo systemctl restart campfire`.

NET//WATCH can also log whether each friend's ZeroTier link to the Pi is direct or relayed through
ZeroTier's servers (netwatch.js checkZtPaths). It needs ZeroTier's local API token, which only root
can read, copied into Campfire's data folder (once; ZeroTier keeps the same token):
`sudo install -m 600 -o burter /var/lib/zerotier-one/authtoken.secret ~/campfire/server/data/zerotier-authtoken.secret`
Without it everything else still works. The token lets its holder control the Pi's ZeroTier
(join/leave networks), so it stays in the data folder, which only Campfire reads.

Friends switch once: Campfire tray icon → Change Server → `https://10.62.26.175:9443`.

## When ZeroTier is down

- **At home:** the desktop app (1.5.1+) goes over the home network by itself. Needs `"lanHost": "192.168.2.68"`
  in `server/data/config.json` and the firewall rule that the script below adds.
- **Friends elsewhere:** a WireGuard tunnel straight to the Pi (`deploy/wireguard/backup-vpn.sh`), off until
  somebody needs it. Campfire keeps its usual address over the tunnel, so everyone stays signed in. Through it
  people reach Campfire and each other (voice) and nothing else in the house.

Install or update (needs your password), then forward **UDP 51820** on the router to 192.168.2.68:

```sh
scp deploy/wireguard/backup-vpn.sh pi:wireguard/
ssh -t pi 'sudo bash ~/wireguard/backup-vpn.sh setup m450n.lol NAME NAME...'
```

Each person gets `~/backup-vpn/<name>/campfire-backup.conf` on the Pi. **That file is a key**: send it only to
that person, in an encrypted Campfire DM, and never commit it. `add`, `remove` and `list` manage people.

## Phones (iPhone / Android): campfire.m450n.lol

Safari won't accept Campfire's self-signed certificate, so phones use a real name with a real
(Let's Encrypt) certificate. The server serves it to anyone who asks for that name (SNI) and keeps
the self-signed one for the desktop app, which connects by IP and has it pinned.

One-time setup:

1. **Porkbun, DNS for m450n.lol:** add an `A` record, host `campfire`, answer `10.62.26.175`
   (the Pi's ZeroTier address: only people on the ZeroTier network can reach it).
2. **Porkbun, API:** Account → API Access → create an API key (you get a key and a secret).
   Then Domain Management → m450n.lol → Details → switch **API Access** on.
3. **On the Pi**, get the certificate. The key and secret are asked for without echoing, and
   acme.sh keeps them (in `~/.acme.sh/account.conf`) for renewals:

   ```sh
   read -rs -p "Porkbun API key: " PORKBUN_API_KEY; echo
   read -rs -p "Porkbun secret key: " PORKBUN_SECRET_API_KEY; echo
   export PORKBUN_API_KEY PORKBUN_SECRET_API_KEY
   ~/.acme.sh/acme.sh --issue --dns dns_porkbun -d campfire.m450n.lol --server letsencrypt
   mkdir -p ~/campfire/server/data/phone
   ~/.acme.sh/acme.sh --install-cert -d campfire.m450n.lol --ecc \
     --key-file ~/campfire/server/data/phone/key.pem \
     --fullchain-file ~/campfire/server/data/phone/fullchain.pem
   ```

   acme.sh's cron job renews it, and Campfire picks up the new files by itself (it checks every
   10 minutes). The log says `Phone certificate loaded for campfire.m450n.lol`.

On the phone: install **ZeroTier One** from the App Store, join network `76fc96e4981617d2`,
open `https://campfire.m450n.lol:9443` in Safari and log in. Share → **Add to Home Screen**
makes it an app.

## Anchor (Ship of Harkinian co-op server)

The Arcade's "Zelda: Ocarina of Time" card points players at an Anchor server on the Pi:
`10.62.26.175:43383`, reachable over ZeroTier only. Anchor (github.com/garrettjoecox/anchor)
relays co-op traffic between SoH players and keeps rooms in memory; it stores nothing.

- Build and copy (from the PC): `ANCHOR_SRC=/path/to/anchor GO=go sh deploy/anchor/build.sh`
- Install or update (on the Pi, needs your password): `ssh -t pi 'sudo sh ~/anchor/install.sh'`
  It puts the program in /opt/anchor, installs `anchor.service` (a throwaway user, sandboxed,
  256 MB cap) and adds the ufw rule "anchor: SoH co-op (ZeroTier)" for TCP 43383 on ztsjsib42k.
- Logs: `ssh pi journalctl -u anchor -f`
- Our build adds a read-only **tap** for Campfire's Hyrule Tracker (`deploy/anchor/tap.go` plus
  `campfire-tap.patch`, applied by build.sh): on `127.0.0.1:43384` only, it streams rooms,
  players, saves, items and randomizer checks to Campfire. Players can't reach it. Campfire's
  side is `server/src/modules/hyrule.js` (history in `data/hyrule.json`); the number → name
  tables come from `tools/build-hyrule-data.py`, rebuilt from SoH's source for each SoH version.

Players must all run the same SoH build (Anchor compares the git commit): use the official
release named on the Arcade card, not a self-compiled one.

