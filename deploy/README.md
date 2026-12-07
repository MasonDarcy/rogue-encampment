# Running Campfire on the Raspberry Pi

Campfire lives at `~/campfire` on the Pi (`ssh pi`) and runs as the `campfire` systemd
service, bound to the Pi's ZeroTier address only: **https://10.62.26.175:9443**.
(Port 8443 on the Pi belongs to the "codec" app, which is port-forwarded to the internet.)

- **First time:** copy the code (see `deploy.sh`), set up Showdown (`node showdown/setup.mjs`,
  or copy the built `showdown/` folders and `npm install --omit=dev` in `showdown/server`),
  then on the Pi run `sh ~/campfire/deploy/pi-install.sh` (opens the port on ZeroTier, installs
  the service).
- **Switch over from the PC:** `sh deploy/cutover.sh` (stops the PC server, copies `server/data`
  including the TLS certificate, so the fingerprint stays the same, then starts the service).
- **Ship code changes:** `sh deploy/deploy.sh`.
- **Logs:** `ssh pi journalctl -u campfire -f`. **Restart:** `ssh pi sudo systemctl restart campfire`.

Friends switch once: Campfire tray icon → Change Server → `https://10.62.26.175:9443`.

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
