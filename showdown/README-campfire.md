# Pokémon Showdown in Campfire

The **Pokémon Showdown** activity runs your own private Showdown: the battle server
([smogon/pokemon-showdown](https://github.com/smogon/pokemon-showdown), MIT) and the official
client ([smogon/pokemon-showdown-client](https://github.com/smogon/pokemon-showdown-client), AGPL-3.0).

## Setup (once)

```
node showdown/setup.mjs
```

Then restart the Campfire server. It starts the battle server itself (on 127.0.0.1 only) and
restarts it if it crashes. The `server/` and `client/` folders here are created by the script
and are not in git.

## How it fits together

- Campfire forwards `/showdown/*` (the game's socket) to the battle server, for logged-in
  Campfire users only. Friends connect through Campfire's own address: no new port or firewall rule.
- Campfire is the login server. It signs a login for your Campfire name (display name or
  username) with its own key (`campfire-login-key.pem`, created on first start, never shared),
  which the battle server is configured to trust. You arrive signed in; nobody can take
  someone else's name. Campfire admins are Showdown admins (`~`).
- The client is served at `/ps/`. Sprites, sounds and a few data files it doesn't ship are
  fetched from play.pokemonshowdown.com by the Campfire server and cached in
  `server/data/showdown-cache/`, so friends' browsers only talk to Campfire.
- Teams are kept in each person's browser (there's no Showdown account to upload them to).
- The battle server's own config is rewritten by Campfire on every start (`server/config/config.js`):
  bound to 127.0.0.1, no outside sysop backdoor, no console access.
