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
