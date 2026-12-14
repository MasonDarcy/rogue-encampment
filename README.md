# Campfire

A private, self-hosted Discord-style chat app for a small group of friends on a ZeroTier network.

- **Text channels**: markdown, replies, edit/delete, typing indicators, unread markers, @mentions, desktop notifications
- **File sharing in chat**: drag-and-drop, paste, or the **+** button. Up to 10 files per message and 2 GB each by default. Inline previews for images, video and audio.
- **Shared Files tab**: a shared folder tree for the whole group. Upload files or entire folders (up to 200 GB per file by default), with progress, speed and retry. Preview images, video, audio and text, download files or whole folders as .zip, rename, move by drag-and-drop, search everything, and post a link to any file in a channel.
- **Voice channels**: voice activity or push-to-talk, mute/deafen, per-user volume (0–200%), speaking indicators, noise suppression and echo cancellation
- **Global hotkeys** (desktop app): push-to-talk, toggle mute and toggle deafen. They work while a game is focused and support key combos and mouse side buttons.
- **Video**: webcams, plus screen and window sharing with audio. Quality goes from 720p30 up to 1440p60 or source. Friends opt in with **Watch Stream**, so you only upload video to the people actually watching.

## How it fits together

```
 friend's PC                    host PC (runs the server)                 friend's PC
┌─────────────┐  HTTPS + WSS  ┌──────────────────────────────┐  HTTPS + WSS ┌─────────────┐
│ Campfire app│◀────────────▶│ server/ (Node, SQLite, files) │◀───────────▶│ Campfire app│
└──────┬──────┘   chat, files,└──────────────────────────────┘   signaling  └──────┬──────┘
       │          signaling                                                         │
       └──────────────── WebRTC voice / video / screen (peer-to-peer) ──────────────┘
                         all over the ZeroTier virtual network
```

- **server/**: one person runs it. It stores accounts, messages and files in `server/data/` and relays WebRTC signaling. It also serves the web client.
- **desktop/**: the Electron app everyone installs. It loads the client from the server and adds global hotkeys, the screen/window picker, tray and auto-start.
- A browser also works at `https://<server-zerotier-ip>:8443`, but hotkeys only work while that tab is focused.

## Security model (and why ZeroTier helps)

| Layer | What it does |
|---|---|
| **ZeroTier** | Only devices you authorize in ZeroTier Central can reach the server or each other. All traffic is encrypted end-to-end by ZeroTier. |
| **Bind address** | By default the server listens **only on the ZeroTier interface**. It isn't reachable from your LAN, Wi-Fi or the internet even if your firewall is open. |
| **TLS** | The server generates a self-signed certificate. The desktop app pins it on first connect (trust-on-first-use) and warns loudly if it changes. HTTPS is also required for mic, camera and screen access. |
| **Accounts** | Registering needs the **invite code** printed by the server. Passwords are hashed with scrypt, logins are rate-limited, and sessions use HttpOnly, SameSite=Strict cookies. |
| **Media** | WebRTC voice and video are DTLS-SRTP encrypted peer-to-peer, inside ZeroTier's encryption. They never touch a third-party server. No STUN/TURN is used, because ZeroTier gives every peer a direct route. |
| **Uploads** | Files are served only to logged-in users. Risky types (HTML, SVG, …) are forced to download and sandboxed by CSP, so an upload can never run script. |
| **Direct messages** | End-to-end encrypted. Each signed-in device has its own key pair (ECDH P-256, made with Web Crypto; the private half can't be exported and never leaves the device). A DM is sealed in the sender's app: AES-256-GCM, bound to the DM and the sender, with its key locked to every device of every member (ECDH + HKDF). Each device also has a signing key (ECDSA P-256), and signs what it sends, so the server can't forge a DM either. Every device key ever registered is kept (`device_keys`), and each DM has a **safety code** (shield button in its header): 30 digits made from every member's device keys. Compare it once with the other person; it changes, with a notice in the DM, whenever someone adds a device. Messages are only locked to, and signatures only accepted from, devices the code covers. The server only stores and passes on the sealed envelope, refuses plain-text DMs, and can't read them. See `public/js/e2ee.js` and `src/e2e.js`. |
| **Desktop app** | Context isolation and sandboxing are on. Only the configured server's pages can use the app bridge. Raw keystrokes never leave the native process: the page only learns "PTT down/up". |

Things to know:
- **Joining** needs ZeroTier access and an invite: either the permanent invite code or a single-use invite (works once, for 7 days). Admins manage both in **Settings → Invites**: make single-use invites, show/change the permanent code, or switch it off. The code is printed in the server's console only while nobody has an account yet.
- **Signed-in devices**: **Settings → My Account** lists everywhere you're signed in, and you can sign any of them out (it's disconnected straight away). Changing your password signs out every other device. A device unused for 60 days is signed out by itself.
- **Encrypted DMs, what they don't hide:** who is in a DM, when messages are sent, their rough size, reactions, typing, and how many files are attached and their rough size. Files sent in a DM are encrypted in the sender's app before upload (1 MiB AES-256-GCM pieces under the file's own key, each bound to its position, so a damaged, reordered or cut-short file is refused); the Pi stores an anonymous blob named "encrypted", and the real name, type and key travel inside the sealed message. A device signed in later can't read DMs sent before it existed until one of your other devices approves it ("Unlock with another device" in the DM; both screens show the same key code, and the approving device locks a copy of each message key to the new one; private keys never move). If you have no other device left, those messages stay locked. Signing out wipes the device's key. The app's code is served by the Pi, so this protects stored and copied data (the database, backups, the disk), not against someone who takes over the Pi and changes the code. DMs sent before encryption arrived are still stored as plain text.
- **On disk**, Campfire's data folder and files are readable only by the account it runs as (it sets a 077 umask and tightens `data/` on start).
- Showdown's connection, like the app's own, refuses to be opened by any page that isn't Campfire's.
- The first person to register becomes the admin, who can delete channels and anyone's messages.
- Back up `server/data/`. It holds the database, uploads and the TLS key.

## Setup

### 1. Host: run the server

You need [Node.js 22.13+](https://nodejs.org) and ZeroTier joined to your network.

```powershell
cd server
npm install
npm start          # or double-click start-server.bat
```

It prints something like:

```
  URL:          https://10.62.26.7:8443
  Invite code:  Xy7...           <- give this to friends
  Cert:         sha256/i6A2...   <- friends compare this on first connect
```

If Windows Firewall prompts you, allow access on **Private** networks. Alternatively, run `allow-firewall.ps1` as Administrator to open the port on the ZeroTier adapter only.

Optional settings go in `server/data/config.json` or environment variables:

| Setting | Env var | Default |
|---|---|---|
| `port` | `PORT` | `8443` |
| `host` | `HOST` | your ZeroTier IP (auto-detected) |
| `serverName` | `SERVER_NAME` | `The Campfire` |
| `joinCode` | `JOIN_CODE` | random |
| `maxUploadMB` | `MAX_UPLOAD_MB` | `2048` (chat attachments) |
| `sharedDir` | `SHARED_DIR` | `server/data/shared` (Shared Files tab; point it at a big drive) |
| `maxSharedMB` | `MAX_SHARED_MB` | `204800` (200 GB per file) |

To keep it running without a console window, use something like `pm2` or NSSM.

### 2. Everyone: install the desktop app

Send friends `desktop/release/Campfire Setup 1.0.0.exe` (installer) or `Campfire-Portable-1.0.0.exe` (no install). Windows SmartScreen will warn because the app isn't code-signed. Click **More info → Run anyway**.

1. Enter the server address, e.g. `10.62.26.7:8443`.
2. Check that the certificate fingerprint matches the one the server printed, then click **Trust**.
3. Click **Register** and enter the invite code.
4. Go to **Settings → Keybinds** to set push-to-talk, then **Voice & Video → Input Mode → Push to Talk**.

Closing the window keeps Campfire in the tray so voice keeps working. Quit from the tray icon.

To rebuild the app after changes: `cd desktop && npm install && npm run dist`. To run it from source: `npm start`.

## Shared Files

- Files live as ordinary files in `sharedDir`, so you can back the folder up or copy things into it directly. Items copied in by hand show "Added by —" and only an admin can rename or delete them.
- Anyone can upload and create folders. Renaming, moving and deleting are limited to whoever added the item, or an admin. A folder containing other people's files can only be removed by an admin.
- **Share in a channel** posts a link like `📁 Clips / match.mp4`. Clicking it opens the Files tab with that file selected.

## Activities

Activities are shared interactive spaces in the sidebar. Click **+** next to *Activities* to start one. Everyone who opens an activity sees it live, the sidebar shows who is in each one, and the contents are saved on the server.

**Whiteboard**: an infinite canvas for sketching together.
- Tools: select (V), pan (H, or hold Space / middle mouse), pen (P), highlighter (M), eraser (E), line (L), arrow (A), rectangle (R), ellipse (O), text (T), laser pointer (K). Number keys 1–9 pick a colour.
- **Smart pen**: the pen smooths out shaky lines and varies its width with speed (or with real pressure on a pen tablet). With *Smart shapes* on, a rough circle, box, triangle or straight line snaps into a clean shape when you finish it. Holding still at the end of a stroke always snaps it. If you'd rather keep the hand-drawn version, press Ctrl+Z once after a snap.
- **Ctrl+V pastes screenshots** (Win+Shift+S, then Ctrl+V on the board). You can also drag images in. Pasted text becomes a text box.
- Everyone sees each other's cursors, and strokes appear while they're being drawn.
- Editing: Ctrl+Z / Ctrl+Shift+Z undoes and redoes your own changes. Other shortcuts: Ctrl+C/X/V, Ctrl+D (duplicate), Alt+drag (copy), `[` / `]` (send back / bring to front), arrow keys (nudge). With items selected, the style panel recolours or resizes them.
- **PNG** downloads the board and **Share** posts a picture of it in a text channel.

**Game of Life**: Conway's cellular automaton, simulated on the server so everyone watches the same world. Draw cells, or stamp patterns such as the glider gun, then press Play. The simulation pauses whenever nobody has it open.

**Live Streams** (always at the top of Activities) lists every screen share and camera that's live, in every voice channel, with who's watching. Clicking **Watch** opens the stream full-size. Streams travel over the voice connection, so watching one in another channel moves you into that channel, muted.

**Music**: listen together. Each person's app streams the song file itself and stays locked to the server's timeline, typically within a few milliseconds. Add songs by dropping audio files in, with **+ Upload**, or from **+ Shared Files**. Play, pause, skip, seek, the queue, the visualizer (Bars, Scope, Radial, Alchemy), the colour theme and the whole effects rack are shared: if anyone turns a knob, everyone hears it, and the screen shows who did it. Volume is the only personal control.
- Effects: speed, pitch (semitones, independent of speed), TAPE (pitch follows speed, like a record), a filter with draggable low-cut/high-cut handles (drag up and down for resonance), a 3-band EQ, echo and reverb. Double-click a knob to reset it. Hold Shift while dragging for fine control. **Reset all FX** puts everything back to normal.
- When everyone leaves, the song pauses, so nobody comes back to a skipped song.

**Diablo**: the 1996 original, running in the app as WebAssembly. The first time, point it at `DIABDAT.MPQ` from your own copy (it's in the folder where Diablo is installed, the GOG version included). It stays in the app on your computer and is never uploaded. Heroes are saved on your computer too; **Download saves** and **Add a save** on the menu move them between computers. Looking at another channel pauses the game; come back to carry on. Fullscreen (⛶, top right) captures the mouse; Esc gives it back. Under **Enter Tristram** are four mods. **Turn-based combat**: you explore in real time, but once monsters notice you the fight goes in rounds. On your turn ("your turn · 5 steps left" at the top) walk up to 5 steps, then attack or cast; your turn ends once it lands, or press **E** to end it early. Then every monster in the fight takes its turn at once: up to 4 steps and one attack. Monsters further off keep moving and join when they come close, and you can change equipment and drink potions on your turn. ⌛ at the top right switches it during a game. **Ironman**: once you've left town there's no way back (no stairs up from level 1, no town portals). **Monsters**: all, ¾, half or ¼ of the usual monsters on each new dungeon level. **Play an article**: type a Wikipedia article's title and there's no town and no dungeon. Each level is one flat page of the article, upright like a printed page, with chests and barrels and a handful of the game's named monsters on it, each dropping two items, mostly uniques. Your hero is stronger than usual (twice the life and mana, +50% damage) and knows every spell from the start, and each game starts with a belt and pack full of mana potions and scrolls of Identify. Fight your way down the page as you read it; the passage at the bottom leads to the next page, and each link in the text has a passage in the margin to its own article, one level deeper. Single player for now; co-op over Campfire is planned. The engine comes from [diabloweb](https://github.com/d07RiV/diabloweb) (built from the community's reconstructed Devilution source) with its online play switched off, so it never connects anywhere.

**Guitar Hub**: guitar practice that listens to you play. Plug in an audio interface (or use a mic), press **Audio setup**, and pick the input and channel your guitar is on. Then use the tuner, the lessons, the exercises, **Chord Check** (strum a chord and it tells you which strings rang true), or play along with TAB: import your own Guitar Pro, MusicXML, PDF or text TAB files and play to a scrolling highway with a click, guide notes, speed and loops. Every note you play is marked on time, early, late, wrong or missed. **Calibrate timing** (Settings) once per setup so the marks are fair. Everything is personal and stays on your computer: imported songs are converted in the app and never uploaded, and your settings and lesson progress are kept per Campfire user. Leaving the activity stops its sound and lets go of the input. **Live with friends:** the strip above the app shows everyone else in the activity as they practise: the song or exercise, the bar they're on, their score and streak, the note they're playing, their lesson step or Chord Check result. **Try it** opens the same built-in exercise, lesson or chord in your own app. Imported songs show only their title and progress (never the notes), and **● Sharing** on the strip turns it off for you. It goes as live activity messages, so nothing is stored on the server. It's the Guitar Note Engine practice app with its engine ported to JavaScript; `server/public/guitarhub/` is an export of it (`SOURCE.txt` there says from which commit). It ships alphaTab (MPL-2.0) and pdf.js (Apache-2.0) unmodified to read Guitar Pro and PDF files; their licences are in `server/public/guitarhub/licenses/`. No songs come with it.

**DOS Games**: DOS games in the app, with LAN play. Put a game in Shared Files (any folder) as a `.zip` of its folder or as a `.jsdos` bundle, and everyone sees it in the list; **Add a game…** keeps one on your computer only. **PLAY** for yourself, or **HOST LAN** to start a LAN game: everyone else in the activity gets **JOIN**, which downloads the same game and plugs their DOSBox into the host's IPX network. Then use the game's own IPX / network multiplayer (shareware DOOM: `IPXSETUP -nodes 2` on every computer; **LAN help** in the game has more). The packets go through the Campfire server (`server/src/dosnet.js`), so nothing extra is installed and nothing leaves the ZeroTier network. What a game saves is kept per game on your computer. Looking at another channel pauses a solo game; a LAN game keeps running. The emulator is [js-dos](https://github.com/caiiiycuk/js-dos) 8.5.4 (GPL-2.0), without its own online networking. Games whose bundle asks for mouse capture (`autolock=true`) show "Click to capture mouse": click the game to lock the mouse to it, Esc to get it back. The desktop app allows this from 1.4.1; in older versions the lock is refused, and the game then switches capture off and uses the mouse as a normal pointer.

**Artillery**: field guns on a 3D field take turns shelling each other. **Join**, then anyone who has joined presses **Start**; on your own you get a practice target that doesn't shoot back. On your turn set the **bearing**, **elevation** and **power** on three mechanical thumbwheels that click through fine detents (0.2° of bearing, 0.1° of elevation, 0.2% of power): drag or flick them, scroll them, press the buttons beside them, or use ←/→, ↑/↓ and Q/E (a detent a press, faster held; Shift for ten at a time). A faint guide shows the first 35 m of the shell's path, no more. Then fire (**FIRE** or Space). Twice a game, once a turn, you can **Relocate** (R): click a spot within 150 m and the gun warps there, and you still fire that turn. Mind the wind: the arrow at the top is the wind at your gun (where it blows, as you're looking). Near the ground it's under half as strong and turned; it strengthens and veers with height, so a high lob drifts more, and differently, than a flat shot (the **Winds** panel shows what you know of it). The others watch your gun turn as you aim, follow the shell (**Tab** or **F**, or the 🎥 button, changes the view while it flies: following, chasing, riding on the shell, from the side, at the target or from the gun), and everyone gets the spotter's call ("55 m long, 9 m right of Bob") and the damage. Everyone starts with just the **Shell**. **Research** (T) spends your turn in the lab instead of firing and turns up a random weapon you haven't got, yours for good with no limit on rounds. Weapons come in tiers, and the rarer the tier the stronger the weapon and the less likely research is to find it. **Common**: **Cluster**, **Airburst** (a proximity fuse), **Skipper** (skips off the ground once) and **Star shell** (lights up and surveys 230 m round where it lands). **Rare**: **Heavy shell**, **Rail slug** and **Bunker buster**. **Epic**: **MIRV** (three warheads at the top of its arc), **Seeker** (steers at a gun as it comes down) and **Sunburst**. **Legendary**: the **Nuke**, which kills anything within 40 m, wrecks everything out to 115 m and leaves a crater like a lake, with a white-out, a shockwave and a mushroom cloud. A lucky early find counts. Each weapon button carries its tier's colour; hover it (or pick it with its number key) for a card with what it does, its tier, and bars for blast, damage, crater and speed. Explosions are drawn bigger than the damage radius, and bigger still for rarer weapons, and their tracers burn in the tier's colour. Your lab beside the gun grows with each find, from a tent to a field tent, a workshop, a brick works, a factory and an arms plant. The six stages are Meshy models too (`server/public/models/artillery/lab0.glb` to `lab5.glb`, 1K textures).

**Fog of war** (on by default; a lobby option): nobody knows where the others are. Your fire-control computer has only a rough model of the ground (drawn as a gridded, contoured relief) except round your own gun; surveyed ground turns into the real thing. Ways to learn more: a **Scout drone** (G, 3 a game) that you fly live (A/D or click the field or the **Plot** to steer, Shift to boost, Space to land; 20 s of battery), which maps the ground under it and finds guns; your own shells' telemetry (a strip under the flight, a patch where it lands, guns near the impact, and the wind at the top of its arc); and muzzle flashes (fire from out of sight and everyone gets a ±90 m fix on you, and sees your shell only coming down). A **Weather drone** (B, 2 a game) gives you the exact winds aloft for three of your turns; otherwise you know the wind at your gun and a forecast aloft. One drone a turn, and you still fire. Drones flying near a gun are heard by its player, who is told if it saw them; relocating makes where you were last seen out of date. The **Plot** (top right) is the map of what your computer knows. Watching, or once you're knocked out, you see everything. Every game is a new field: rolling hills, highlands, mesas or dunes, and the craters stay, torn out of the ground. 90 seconds a turn; if someone's gone, **Skip them**. Last gun standing wins; **Rematch** for a new field. The server flies every shot (`server/src/modules/artillery.js`, with the physics shared with the page in `public/js/activities/artillerySim.js`), so everyone sees the same thing; the page draws it with [three.js](https://threejs.org) 0.187 (MIT), kept unmodified in `server/public/js/vendor/three/` (with its glTF loader from 0.186 under `addons/`). The gun is two models made with [Meshy](https://www.meshy.ai) in `server/public/models/artillery/`: the carriage (its own barrel cut away) and a barrel that elevates on it, each with a 1K texture.

**Pinball**: six tables, played in your own browser; pick one on the right (each keeps its own **high-score board**). The **backbox display** over the table shows the ball in play, the score (the table's high score between games), the bonus and its multiplier, balls left, a dot-matrix line for messages and the running mode, and lamps for shoot again, multiball, extra ball and tilt. **⛶** goes full screen. **Start game** (or Space), then hold **Space** (or **Launch**, on touch screens) to pull the plunger back and let go to fire. Flippers: **Z**, **Left Shift** or **←** and **/**, **Right Shift** or **→** (they also work the upper flippers), or tap the left or right half of the table. Nudge with **X**, **.** or **↑**: twice is a warning, a third time soon after tilts the table (flippers dead, no bonus). **P** pauses, and switching away pauses too.
- **How every table plays**: light the table's **mode scoop** (by clearing a bank of targets or rolling the top lanes), then sink the ball in it to start a timed **mode** with its own shots, shown by flashing arrows. Finish every mode to light the **wizard mode** (four balls, every shot lit). Light the **lock** and make the lock shot three times for **multiball**: each jackpot shot is lit once, and making all of them lights the **super jackpot** at the scoop. **Ramps** carry the ball round on a raised rail and drop it at an inlane (a weak shot rolls back); **orbits** loop round the top. Shots made one after another within 4 s are **combos**. The top lanes raise the bonus multiplier (the flippers move the lit lanes) and give a **skill shot** on the plunge. Three finished modes, or a 5-way combo, give an extra ball. The panel shows what's lit, the lock, the table's own counters and which modes you've done.
- **Starlane** (deep space): Comet drop targets, Beacon standups, the Wormhole scoop, two Hyperspace loops, the Launch ramp and a Comet-tail spinner; modes are voyages from Mercury to Pluto; **Asteroid Storm** multiball; **Supernova**.
- **Vapor Plaza** (vaporwave mall, at sunset under a great striped sun): the Escalator and Highway ramps curl up each side of the table and back down; pastel sphere bumpers in a marble fountain; a marble bust slides behind the SALE drop bank; the Vending Machine scoop; the Dolphin loop and spinner; **Slowed + Reverb** runs the whole table at 60% speed for double points; **Hyper Mall** multiball; **Endless Summer**.
- **Calaveras** (Día de Muertos): the whole table is one great sugar skull. Its eyes are two flower bumpers with a heart bumper on the brow; the spinning **Lotería wheel** on its forehead bends the ball's path (and goes wild in La Lotería mode); the **Altar** scoop is its nose; six Calavera drop targets are its teeth, with a gap to shoot through; kickbacks on both sides; four Ofrenda targets (marigold, candle, pan de muerto, photo) fill the altar and light the lock; every visit to the **Altar** scoop draws a Lotería card with its own award (points, a ball save, the lock, the kickback, bonus multiplier, the wheel going wild, even an extra ball); the Camino de Flores orbit lights a marigold path petal by petal; El Puente ramp; **Desfile de Calaveras** multiball; **Noche de Muertos**.
- **Tristram** (a cursed cathedral): a demon patrols the Cathedral door and takes several hits, dropping **loot** (normal, magic, rare, set, unique) when it falls; every big shot takes you a level deeper, sixteen levels through the Cathedral, Catacombs, Caverns and the Abyss, with a boss every fourth level; an upper flipper on the left wall, fed by the Well orbit; the Scroll spinner charges the **Waystones** (outlane saves on both sides); red potion = ball save, blue potion = Waystones; tomb drop targets light the Graveyard ramp lock; The Sightless Halls is played in the dark; **Abyssal Gate** multiball; **Into the Abyss**.
- **The Hollow House** (haunted house): the Cellar **trapdoor** only opens when it's lit (otherwise the ball rolls over its hatch); the **Planchette** magnet grabs the ball, shakes it and throws it in Possession mode; a ghost drifts in a figure of eight (pass through it, three times lights the lock); five Coffin drop targets; an upper flipper on the right wall fed by the Hallway orbit; the Attic ramp; **Lights Out** blacks out the table except for a torch round each ball; lightning; **Night of Screams** multiball; **Until Dawn**.
- **Windmeadow** (a painted summer meadow): the Airship ramp, the longest of all, sweeps round the whole table; the Windmill's sails turn with its spinner (thirty turns light the lock); a dandelion wind spirit wanders the middle as a soft bumper; mushroom bumpers, acorn targets and the forest Shrine scoop; **Ride the Wind** blows gusts across the table, **Summer Rain** makes it wet and slow; flowers bloom in the meadow as you finish things; **Cloud Voyage** multiball; **Festival of Lanterns**.
- **Playing now** lists whoever is mid-game, on which table and in which mode; **Watch** shows their table live.

**40,000**: Warhammer 40,000 and Age of Sigmar rules for every faction, the core rules, and army lists. Pick the game and edition at the top: **40k 11th, 10th, 9th or 8th edition**, or **Age of Sigmar 4th edition** (every one Wahapedia publishes data for). Tabs:

- **Units** (**Warscrolls** in Age of Sigmar): every datasheet with its points (11th edition's tiered "1st–2nd unit / 3rd+ unit" costs; per-model and per-weapon costs and power in 8th/9th; reinforced costs in AoS), stats, weapons, abilities, damage tables, wargear options, unit composition, who can lead whom, and AoS regiment options. Each datasheet opens with a **Lore** section: the datasheet's own lore, a row of pictures and the opening of the unit's article from the fan-written [Warhammer 40k Wiki](https://warhammer40k.fandom.com) or [Age of Sigmar Lore Wiki](https://ageofsigmar.fandom.com) on Fandom. The unit's **Lore** tab has the whole article, uncut, with its pictures beside the text and its fact table (size, weapons, first seen…) at the top. The **Images** tab has all its pictures, up to 40 (click one to see it big, arrow keys for the next). When a unit has no article of its own (a newer character, say), the server looks for one that mentions it and shows just those parts; failing that, it shows the faction's article and says so. The server finds the article by the unit's name, keeps a copy for two weeks and passes the pictures through itself (`server/src/wahapedia/lore.js`, kept in `data/wahapedia/lore/` and `data/wahapedia/lore-img/`). If it picks the wrong article or finds none, **Not the right article?** offers others and a search; your pick is remembered on your computer.
- **Detachments** (40k 10th/11th): each detachment's rules, enhancements and stratagems (and Detachment Points in 11th).
- **Army rules** (**Faction rules** in AoS): the faction's own rules and stratagems, Warlord traits, relics and psychic powers (8th/9th), and in AoS battle traits, battle formations, heroic traits, artefacts, lores and Armies of Renown.
- **Core rules**: the edition's core rules with a searchable contents list. The server fetches them from Wahapedia's core rules page and keeps a copy, refreshed weekly and whenever the edition's data changes; diagrams are on Wahapedia (linked). **11th edition** has Games Workshop's own rules site too ([40k-rules.warhammer-community.com](https://40k-rules.warhammer-community.com/en)), which is the official source and has each update worked in the day it's out (Wahapedia can take days): the tab opens on GW's **Official rules**, with **Latest update** (GW's update log: the errata and FAQs of the latest update, e.g. v1.7 of December 9, 2026) and **Wahapedia**'s copy beside it. GW's pages are checked daily.
- **Army lists**: the builder. Pick a faction and battle size, add units, then open a unit's **Options** to tick its wargear (paid wargear adds its points; tick how many), its wargear options, and its enhancement (one per unit; in AoS one per table). Set unit sizes, leaders, the Warlord or general, and AoS regiments, reinforced and auxiliary units, battle formation and lores. It checks each edition's army rules as you go and lists what breaks them:
  - 11th: Muster Armies (points, Detachment Points, unit limits with Battleline/Dedicated Transport doubled and Epic Heroes once, enhancements with Upgrades up to three times, one enhancement per unit and per attached unit, leaders and support units, one Chapter for Space Marines), plus the December 2026 update's restrictions: units with **A Class of Their Own** can't be given enhancements, and detachments that stop a keyword's models being the Warlord or limit their enhancements (Deathwatch Support). Where GW's update log words one of these differently from Wahapedia, the builder goes by GW.
  - 10th: one detachment, the Rule of 3 (6 for Battleline and Dedicated Transports), 3 enhancements, leaders.
  - 9th/8th: points, the Rule of 3, the Warlord, relics and Warlord traits. Detachments (Patrol, Battalion…) and Command Points aren't checked.
  - AoS: Army Composition 2026-27 (1–5 regiments of a HERO and up to 3 units, 4 for the general's; the general and WARMASTERs; reinforced and UNIQUE units; auxiliary units at +20/+40/+60… points; one Regiment of Renown; one faction terrain feature; one enhancement from each table).

**Working together:** everyone browses on their own, but you see where the others are: their avatar sits on the tab and on the unit, detachment or list they're looking at, and their faces sit at the right of the header. Click the faces to see who's where, then **Go there** to jump to what someone is looking at, or **Follow** to go wherever they go (the gold **Following** chip stops it, and so does going somewhere yourself). It uses the activity's live messages, so nothing is stored.

**Copy as text** gives a list to paste anywhere. Everyone in the activity sees everyone's lists (whatever edition); only whoever made one can change it. Not covered: Imperial Agents assigned to other Imperium armies, detachment rules that require or forbid particular units, and Armies of Renown in the AoS builder. Not available at all: Kill Team, Horus Heresy and older Age of Sigmar (Wahapedia has no data export for them) and the Combat Patrol sections (not public).

The data is Wahapedia's data export (e.g. [11th edition](https://wahapedia.ru/wh40k11ed/the-rules/data-export/)): the server downloads an edition the first time someone opens it (5–25 seconds), keeps it in `data/wahapedia/<edition>/`, and checks for updates at most every 6 hours (`server/src/wahapedia/`; 8th edition is an archive and is downloaded once). The page's rule checks are in `server/public/js/activities/w40kBuild.js`. Powered by Wahapedia.

Anyone can rename an activity. Only whoever created it (or an admin) can delete it.

**Adding a new activity type:** write `server/public/js/activities/<name>.js` exporting `mount(container, ctx)` and register it in `ACTIVITY_TYPES` in `public/js/activities.js`. If it needs to store or simulate anything, add a server type in `server/src/modules/` and register it in `server/src/modules.js`. The comments at the top of those two files describe the interface.

## STEAM//NET

Activities → + → **STEAM//NET**: live Steam telemetry on a cyan phosphor console. The grid shows Steam's 30 most-played games with live player counts, week-on-week rank changes and 24h peaks, plus the store's feeds (top sellers, new, specials, coming soon). Click any game for its dossier: live concurrent-player signal (hover the chart), store data, achievement rarity, DLC, base game, news and screenshots. Search the store from the top bar. Navigation is shared, so everyone in the activity follows whoever jumps, and BACK walks the shared history. The pin board on the right keeps up to 8 games' live counts on screen for everyone. Hovering a row highlights it in your colour on everyone else's screen.

Everything comes from Steam's open, keyless endpoints through the server (`/api/steam/*`, cached), so no API key is needed and friends' addresses never reach Valve. Player counts are sampled every 3 minutes for games someone looked at in the last half hour, and every minute while a dossier is open. The history is kept in `data/steam-signal.json`, so the charts fill in over time.

**Skins:** WIKI//TERM and STEAM//NET each have a **◐ SKIN** button: P1 Green (the wiki's default), Neon Cyan (Steam's default), P3 Amber, Synthwave, Red Alert, P4 White and Broadsheet (ink on paper, no glow or scanlines; the wiki switches to a serif font). Skins are personal: everyone picks their own, remembered in that browser. A skin is just a set of CSS variables (`[data-skin=…]` in style.css, listed in `js/activities/termSkins.js`), so adding one means adding a row in each.

## NET//WATCH

Activities → + → **NET//WATCH**: a live map of the ZeroTier network and what Campfire sends across it, with a log that explains each event (click a line). It shows *that* data moves and how much, never what's in it. Everyone sees the same map and log.

- **Devices** come from the Pi's ZeroTier neighbour table (`ip neigh`), so devices that aren't running Campfire show up too. A device nobody has named and nobody has used Campfire from blinks yellow as UNKNOWN. Anyone can name a device in its panel, and the change is logged.
- **Links to the Pi** are measured by the server per TLS connection and sorted by what they're for: app link, app files, files, emulator data, Showdown, internet lookups. Connections to the Pi's other services on the ZeroTier address (e.g. SSH) are shown from `/proc/net/tcp`, without byte counts.
- **Direct links** (voice/video, Arcade game streams, live feeds) never touch the Pi. While someone has NET//WATCH open, each app reports its own WebRTC links (who to, what kind, bytes per second) via `public/js/netReport.js`.
- **PC games** started from the Arcade (Ship of Harkinian) do their own networking: SoH co-op goes through the Anchor server on the Pi, over ZeroTier. NET//WATCH draws a dashed line from whoever started the game to each player who joined, without speeds, because neither the Pi nor the app can see that traffic.
- **The log** (last 600 events, `data/netwatch-log.json`) records connects, sign-ins and failed sign-ins, wrong invite codes, lockouts, new devices, SSH sessions, voice, screen shares, activities, big transfers, Showdown and direct links. Chat text is never logged, and direct messages aren't logged at all. Known devices and their names are kept in `data/netwatch-devices.json`.
- **Alerts** flag a device that acts like a compromised or hostile machine, from what the Pi itself sees (nothing to install): a **port scan** (6+ different closed ports refused by the firewall within 10 minutes, from the kernel's `[UFW BLOCK]` log), **password guessing** (5+ failed Campfire sign-ins, wrong invite codes or SSH attempts within 10 minutes) or a **flood** (150+ connections within a minute). The device's box turns red and blinks, and its panel explains the alert; **Mark as checked** clears it (logged). Alerts expire after 24 hours. Successful SSH logins are logged too. It can't see traffic between two friends' computers or anything inside a PC.

The device list, SSH sessions and alerts from the firewall and SSH logs need Linux (the Pi). On a Windows test server, only devices running Campfire appear.

## PATCH//NOTES

Activities → + → **PATCH//NOTES**: every change to Campfire and to the group's two WoW servers, a tab each (**CAMPFIRE**, **RUNEWORD WOW**: `C:\dev\wotlk-server` plus our own commits in its AzerothCore fork, **BG3 WOW**: `C:\dev\bg3-wow`), read straight from the git histories, on a phosphor terminal (with the terminal skins; amber by default). The timeline on the left lists every build grouped by day: **LIVE** marks what the server is running, **NEW** marks builds since you last looked (each tab counts its own), and a **vN** tag marks the Runeword build that announced client update N (the first commit to write `UPDATE vN:` into its news.txt). Pick one to see its notes (the commit message's bullet points) and which parts of the code changed (server, app, activities, desktop app, games, ops, docs) with lines added and removed. `grep>` searches titles and notes; ↑/↓ or J/K browse.

The Pi has no git checkout (nor the WoW repos), so `deploy/deploy.sh` first runs `node server/src/patchnotes.js` on the host PC, which writes `server/patchnotes.json` (gitignored) from all three histories and ships it; the WoW tabs are as of the last Campfire deploy. A project whose repo isn't there is left out; on a PC with git the server reads the history live. Author e-mail addresses are left out. Because the notes are the commit messages, write those for friends to read.

## Loot Forge

Activities → + → **Loot Forge**: a classic-ARPG item roller running on Diablo II's real item tables (bases, magic/rare affixes, uniques, sets, quality ratios). Press **ROLL** (or space) and an item drops with a tooltip like the game's; **K** keeps it in your stash. The knobs: monster level (= item level), treasure class (the highest base item level that can drop), magic find, category, tier (normal/exceptional/elite), a specific base item and a forced quality.

It's built for learning what can be on an item: the left panel shows the real quality odds for the current base ("1 in 373" for a unique Shako at monster level 85), hovering a blue line on the tooltip shows which affix made it and where it landed in its range, and the **CAN ROLL** tab lists every prefix and suffix (magic or rare pool) that fits that base at that level, with its chance per slot, plus the uniques and set items built on it. Each person has a 10×8 stash (drag to move, drag onto the brazier to destroy) that friends can look at, and natural rolls of rare or better show up in everyone's **FINDS** feed.

The rules follow the game: quality checks run unique → set → rare → magic → superior → normal with diminishing returns on magic find, affix level comes from item level and base level, affixes are weighted by frequency with one per group, a unique with no candidate becomes a rare. Simplifications: rares get 3 to 6 affixes picked evenly, staff/wand/orb +skill mods aren't rolled, and Warlock items are left out (the string tables have no English names for them yet). The tables are built by `python tools/build-loot-data.py`, which downloads them from github.com/blizzhackers/d2data into `public/js/activities/lootData.json`. Game data © Blizzard; the art and layout are Campfire's own.

## Arcade (SNES)

Activities → + → **Arcade**. One person hosts: they load a game (`.sfc`/`.smc`, or zipped) from their PC or from Shared Files, optionally with a mod (`.ips`/`.bps` ROM-hack patch, applied before boot). The emulator ([EmulatorJS](https://emulatorjs.org) + the snes9x core, vendored in `server/public/emu/`) runs in the host's app and streams picture and sound to everyone in the activity over WebRTC. Friends take seats P2-P4, and their keyboard or gamepad presses go straight to the host over a data channel. Only the host needs the game file. Bring your own game dumps.

Keys (everyone): arrows, X = B, Z = A, S = Y, A = X, Q/E = L/R, Enter = Start, V = Select. Gamepads work too. The host clicks the game to play as P1; EmulatorJS's own menu (save states, controls) sits in the corner of the host's view.

The emulator page has its own, looser Content-Security-Policy (`/emu/` only: WebAssembly, blob scripts, eval) and runs in an iframe. EmulatorJS is GPL-3.0; the snes9x core is licensed for non-commercial use only.

## Audio: music rooms, live feeds and the mixer

The **Audio** section (below Voice Channels) holds everything you can listen to besides voice. You can be in voice and tuned into several of these at once.
- **Music rooms** (see Music above) show what's playing to everyone, even people who haven't joined. Once you open one it keeps playing while you use the rest of the app. Close it with the × on its mixer strip or **Tune out** in the console.
- **Live feeds**: press **+ → Go live with audio** to broadcast a guitar or other instrument through an audio interface, a mic, or your computer's sound (a movie, a game). Label what it is and add a description. Input devices are sent untouched (no noise suppression or echo cancelling) as stereo Opus at up to 256 kbps, straight to each listener over ZeroTier. Click a feed to tune in, and click again to stop. A feed ends when its owner stops it or disconnects.
- **Mixer strips**: everything you're tuned into gets a strip in the sidebar with mute, your own volume, a live level meter and stats (codec, stereo/mono, kbps, latency for feeds; position and active effects for music). On your own feed, the headphone button lets you hear yourself, and the mic button mutes the feed. Voice chat volume is a slider in the voice panel.

Each broadcaster uploads one copy of a feed per listener, roughly 260 kbps each, which is small compared to screen sharing.

## Bandwidth notes (screen share)

Voice and video are peer-to-peer, so each viewer gets their own copy of your stream:

| Quality | Upload per viewer |
|---|---|
| 720p 30 | ~2.5 Mbps |
| 1080p 30 | ~4.5 Mbps |
| 1080p 60 | ~8 Mbps |
| 1440p 60 | ~14 Mbps |

Video only goes to people who clicked **Watch Stream**. For 3 viewers at 1080p60 you need about 24 Mbps of upload. Webcams use ~1.5 Mbps per person and voice ~96 kbps.

**System audio** sharing (Windows) captures everything your PC plays. Wear headphones so friends don't hear their own voices echoed back.

## Troubleshooting

- **"Couldn't reach server"**: check that ZeroTier is connected (`zerotier-cli listnetworks`), the server is running, and the firewall allows port 8443 on the ZeroTier adapter.
- **Voice stuck on "Connecting peers…"**: both PCs must allow the Campfire app through Windows Firewall on the ZeroTier network (Private profile). Make sure the ZeroTier network allows traffic between members (the default flow rules do).
- **Certificate changed warning**: expected only if the host deleted `server/data/cert.pem`. Otherwise don't trust it. Use **Change Server…** in the tray menu to reconnect and re-pin.
- **Global hotkeys don't fire in a game running as admin**: Windows blocks hooks from non-admin apps into elevated windows. Run Campfire as admin too.

## Project layout

```
server/
  src/index.js        HTTPS server, auth API
  src/realtime.js     Socket.IO: chat, presence, channels, voice signaling
  src/files.js        uploads/downloads
  src/shared.js       Shared Files tab
  src/modules.js      Activities framework (create/join/presence/ops)
  src/modules/        per-activity server logic (whiteboard, life, music)
  src/db.js           SQLite schema (node:sqlite)
  src/cert.js         self-signed TLS cert
  public/             web client (vanilla JS, no build step)
    js/voice.js       WebRTC mesh engine (mic, camera, screen share, VAD/PTT)
    js/hotkeys.js     keybind handling (desktop bridge / browser fallback)
    js/activities.js  Activities frame + registry
    js/activities/    whiteboard, smart-shape recognizer, Game of Life, music (+ pitch worklet)
    js/streamsView.js Live Streams page
    js/audioHub.js    background audio: music sessions, live feeds (WebRTC)
    js/audioUi.js     sidebar mixer strips + go-live dialog
  src/feeds.js        live audio feed registry + signaling relay
desktop/
  main.js             Electron main: window, tray, cert pinning, screen picker, IPC
  hotkeys.js          global keyboard/mouse hook (uiohook-napi)
  preload.js          the bridge exposed to the client
```
