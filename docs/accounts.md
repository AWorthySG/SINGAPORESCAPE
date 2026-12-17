# Player accounts and cloud saves

The main game and 2.5D preview require sign-in. The browser verifies a saved
session with the account service before it starts play. Registration, password
recovery and save selection are available before entering the game. A new
session needs a network connection even with the artwork pack installed.

- Server: Vercel Functions in `api/` (`api/auth.js`, `api/save.js`; the logic
  is in `api/_lib/`, which Vercel does not expose as routes). Plain ESM, no npm
  dependencies. `api/` is not copied into `_site`; Vercel deploys it as
  functions alongside the static build.
- Storage uses a dedicated Cloudflare D1 database behind an authenticated Worker.
- Client: `src/game/cloud.js` (API calls and sync), `src/ui/accountui.js`
  (the Account window), `styles/accounts.css`.

## Production storage

1. The Cloudflare Worker and D1 database are both named `singaporescape-accounts`.
   The schema is in `tools/account-store/schema.sql`. Apply it to the game
   database, then deploy `tools/account-store/worker.js` as a module with that
   database bound as `DB`. Updates to those files require a Worker deployment
   separate from the website release.
2. Set a high-entropy secret binding `STORE_TOKEN` on the Worker and the
   matching sensitive production variable `ACCOUNT_STORE_TOKEN` on Vercel.
   Set `ACCOUNT_STORE_URL` to the Worker's HTTPS URL. Only the server uses
   those settings. Keep a separate random `ACCOUNT_SECRET` on Vercel for
   signing sessions. Rotating that secret signs everyone out.
3. Redeploy Vercel after changing environment variables. A GET request to
   `/api/auth?action=ping` confirms that the server can reach all three D1
   tables without returning player records.
4. Older deployments that already use Upstash keep their Redis store. The
   `KV_REST_API_URL` and `KV_REST_API_TOKEN` pair (or equivalent
   `UPSTASH_REDIS_REST_*` pair) takes precedence. Changing storage providers
   requires migrating existing data.

A static server without the API cannot start a session. When the service is
unavailable the login screen offers a retry. Use a separate database and
secrets for any development deployment.

## API

All responses are JSON with `Cache-Control: no-store`. Errors are
`{ error, code }` with a suitable status. Writes carrying another site's
`Origin` header are refused (403). Sessions are sent as
`Authorization: Bearer <token>`.

### `POST /api/auth`

| `action` | Body | Returns |
|---|---|---|
| `signup` | `username` (3–20 of `a-z0-9_`, case-insensitive, unique), `password` (8+), optional `email` (display only) | `{ username, email, created, token, recoveryCode }` |
| `login` | `username`, `password` | `{ username, email, created, token }` |
| `recover` | `username`, `recoveryCode`, `newPassword` | `{ …, token, recoveryCode }` (a new code; old sessions are signed out) |
| `me` | (token) | `{ username, email, created, expiresAt }` |
| `ping` | | `{ ok: true }`, or 503 when not set up |

- Passwords and recovery codes are hashed with scrypt and a per-user salt and
  compared in constant time; a missing user costs the same time as a wrong
  password. The recovery code is shown once and works once.
- Tokens are `base64url(payload).base64url(HMAC-SHA256)` keyed with
  `ACCOUNT_SECRET`, valid 30 days, and carry the account's token version, which
  a password reset bumps.
- Rate limits (Redis counters with a fixed window, `LIMITS` in
  `api/_lib/accounts.js`): sign-up 5/hour per IP; login 30/15 min per IP and
  10/15 min per username; recover 10/hour per IP and 5/hour per username;
  save uploads and character resets share 240/hour per user. Over the limit: 429 with `Retry-After`.

### `GET /api/save` (token)

`{ rev, savedAt, summary, size, save }`; `rev` is 0 and `save` null when
nothing is stored. `?meta=1` leaves out `save` (used to compare cheaply).

### `PUT /api/save` (token)

Body `{ baseRev, save, summary }`. `save` must be a JSON object of at most
1.5 MB. It is stored only if the cloud's revision still equals `baseRev`
(an atomic conditional insert or update), giving `{ rev, savedAt }`. Otherwise **409**
`{ code: 'conflict', rev, savedAt, summary }` so the client can let the player
choose; keeping the device's copy re-sends with `baseRev` = that `rev`.

`summary` (`name`, `jobClass`, `totalLevel`, `totalXp`, `quests`, `playMs`) is
what the "which save do you want to keep?" screen shows.

### `DELETE /api/save` (token)

**Delete save & restart** sends `{ baseRev, confirm: 'delete-character' }`.
The server requires the current numeric revision and refuses the request
while the character is playing on the server. Successful deletion returns
`{ rev, deleted: true }`. It replaces the character and summary with a
deletion marker, preserving the account and advancing its save revision.

The next GET returns `save: null`. The save header, including the one sent
by `me` with `includeSaveHead`, carries `deleted: true` until a fresh save
replaces this revision. A stale upload or deletion receives the current
header with status 409, so a delayed write cannot restore the old character.

## Account storage keys

`awa:user:<username>` (account record JSON), `awa:save:<username>:rev`,
`:meta`, `:data`, and `awa:rl:<kind>:<who>` (rate-limit counters).

## How the client syncs

`decideSync` in `src/game/cloud.js` compares the device save, the cloud's
and the last revision both agreed on (kept in `localStorage`):

- nothing in the cloud → upload; nothing on the device → download;
- the same save on both → just remember it;
- only one side moved on since they last matched → copy it over quietly;
- both moved on → the player chooses, seeing both summaries.

The first verified login on a device claims any unlinked guest character.
Each subsequent account has its own device save and sync metadata. Switching
accounts archives the previous player's progress before the new account loads.
Signing out ends background play and returns to login. A login change in a
different tab ends the old session too.

Before the game is built the account must pass the server check and complete
save selection. While signed in, a timer uploads a changed
save at most once a minute and retries with back-off when offline; hiding or
leaving the page sends a last copy with `fetch` keepalive (saves under 60 KB).
A save pulled from the cloud goes through `importSaveCode`, so the replaced one
is kept as the usual import backup. The save `VERSION` is unchanged; saves now
also hold an optional `playMs` (time played).

## The Arena (PvP duels)

Open **Combat → Arena** or use the Arena quick action. Online play uses
the same database and secret as accounts. You can practise offline.

### Live PvP and computer practice

Open **Live PvP** to find another signed-in player through **Quick match**
or create a private room and share its eight-character code. Invitations
last three minutes. Only the two players can reconnect to a fight. The
client remembers its code in session storage until the result or forfeit.
A disconnect gives the player 12 seconds to return while the match
continues. **Practice vs computer** uses the same physics offline and
identifies the computer opponent throughout.

Move with WASD or the touch stick. Aim independently with the mouse,
arrow keys or Q and E for fine adjustments. Click, tap the field or press
Z once for each basic attack. Drag a skill and release to aim on touch,
or tap to use the current direction. Attacks commit to that direction.
Holding a button never repeats it. Presses during recovery are discarded.
Use G to interrupt your move and guard while stationary or dodge while moving.

Each class has its own attack interval and Haste. Both players start with
100 SP and recover 6 per second. Z and G are free. X costs 24, C costs 18,
T costs 30 and B costs 45. The two drivers have a permanent passive in
place of B. A missed or interrupted attack still spends the SP and cooldown.
Live matches have no rating or rewards and leave saves and gear alone.
The world continues to run behind the Arena.

**The battleground** (`src/arena/liveMap.js`, map id `battleground`) is a
3200×2000-unit estate, point-symmetric about its centre: HDB blocks split
by open void decks, a hawker centre in the middle (the objective, radius
240), two MRT viaduct pillar lines with a station, shophouse rows with a
narrow back lane, two canals with three bridges each (water slows every
movement to 55%), and six pickup spawners. Walls, pillars and blocks stop
movement, shots and melee (melee needs line of sight); the low drinks
stalls stop feet but not shots. The old flat 1000×400 field remains as
map id `court` for older Workers and tests.

**Modes:** `1v1`, `2v2` (seats 0 and 2 against 1 and 3) and `ffa4`.
Teammates never hit each other. A match lasts 5 minutes. Rules:

- Player damage to players (hits, burns, shots, ultimates, recoil) and
  skill heals or lifesteal are multiplied by 0.1 (`PVP_DAMAGE_SCALE`,
  `PVP_HEAL_SCALE` in `liveCombat.js`). Blocks stay in hit units, so they
  shrink with the hits they stop. PvE combat is untouched.
- In the last 60 seconds a ring closes on the hawker centre over 50
  seconds, then holds at radius 300. Outside it you lose 3 life a second.
- Standing in the hawker centre with no enemy inside scores your team 1
  point per second.
- Pickups: chicken rice heals 12 (respawns after 30s), an umbrella gives a
  10-point shield for 12s (35s), teh tarik restores 50 SP (20s). The
  closest fighter on the spot takes it.
- Winning: the last team standing wins. At time-out, 1v1 and free-for-all
  rank by life left with hawker points as the tie-break; 2v2 ranks by team
  life plus hawker points. Knocked-out fighters rank by how long they
  lasted. Equal results are a draw. A forfeit or a disconnect past 12
  seconds knocks that fighter out; the match ends when one team is left.

**Auto** on the match board lets the practice brain fight for you on your
own device (`src/arena/liveAuto.js`); the inputs it makes are ordinary
inputs, so the server still decides everything. A skill press or a push of
the move stick takes over for 1.5 seconds; aiming alone does not. Rivals
see "Auto" on your card. **Practice** offers easy, normal and hard
computer opponents (`src/arena/livePractice.js`) in every mode.

**How the battleground looks** (drawing only; the rules above are untouched):

- `src/ui/liveArt.js` paints it from existing art: the world's ground
  textures (grass, paths, Kampong Glam paving, water, wood) and the world
  object stickers (HDB block, shophouse rows, MRT station, drinks stall,
  trees and bushes). The ground, canals, bridges, plazas, the hawker centre
  floor and the shadows under cover are baked once into an offscreen canvas
  (smaller in low graphics); each frame copies the part in view. Cover is
  drawn every frame, depth-sorted with the fighters, and turns see-through
  while it hides you or an ally. Viaduct piers and hawker columns are drawn
  in code. Pickups wear the chicken rice, umbrella and teh tarik stickers.
- `src/ui/liveStage.js` adds name pills (a fighter's optional `look`
  shows its title, badge and frame there), an Auto tag, life and SP bars,
  and the ring: dimmed outside, a moving dashed edge, and a dotted preview
  of its final size in the 20 seconds before it starts. On a phone the
  stage zooms in and, in portrait, the field is 4:3 instead of 5:2.
- `src/ui/liveHud.js` puts the mode, clock and hawker points (per team, or
  per fighter in a free-for-all) in the field's corner, a feed of
  knockouts, pickups and your shots blocked by cover, the ring warning and
  a minimap. The minimap shows rivals only while you or a standing ally
  can see them past cover.
- The lobby offers the formats as cards, the computer's difficulty as pills
  and a "Start with Auto on" switch. Live PvP has an empty
  `#live-ladder-slot` that `src/ui/liveLadder.js` fills, when that module
  exists, through `mountLadderPanel(el, ctx)` (loaded lazily; `ctx` has
  `account`, `picks`, `signIn`, `start(mode)` and `status(text)`).

**Connecting to a live match:**

- The signed-in client requests a 45-second pass with `liveTicket` on
  `POST /api/arena` (with the chosen `format`). The WebSocket handshake
  sends the pass as a second subprotocol alongside `awa-v3` on `/v3`.
  Before that the client asks `GET /v3/version` (CORS for the game's
  origins); if the Worker hasn't been republished it answers 404, and the
  client falls back to `awa-v2` on `/v2` and the classic 1v1 court
  (`src/arena/liveProtocol.js`). The Worker exchanges it just once through
  `liveRedeem` using an atomic take from the account store. Never put
  credentials in URLs or send the account session to the Worker.
- The Matchmaker (one object per format) fills a waiting room's seats in order. Each LiveDuel object owns one
  room, validates both seats, advances the simulation every 50 ms and
  sends the result to both players. Clients submit movement, aim and single
  button presses. The server decides hits, costs, cooldowns and victory.
  Room and queue names include the protocol to isolate obsolete clients.
- The live Worker is a separate deployment, independent of the account
  Worker and Vercel. Bundle the entry with
  `npx --yes esbuild@0.28.2 tools/live-arena/worker.js --bundle --format=esm --minify --target=es2022 --external:cloudflare:workers --outfile=/tmp/worker.mjs`.
  Deploy the module as `worker.mjs` on `singaporescape-duels` with the
  bindings in `tools/live-arena/metadata.json`. The initial migration
  `v1` creates the SQLite classes `Matchmaker` and `LiveDuel` once.
  Enable the workers.dev endpoint and keep its address in
  `src/ui/liveConnection.js` in sync. Republish the Worker when changing
  live rules or class profiles. The site build does not publish this Worker.
- The old `room*` actions in `api/_lib/duelRooms.js` remain available
  for older clients. The current lobby uses WebSockets for all human fights.

### Rated ghosts

- **Server:** `api/arena.js` → `api/_lib/arena.js`. It takes `POST` requests with
  an `action`:
  - `enter` stores your fighter card and puts you on the ladder at 1000.
  - `opponents` offers up to 6 cards near your rating.
  - `challenge` hands out a one-use duel ticket, valid for 30 minutes.
  - `result` uses up the ticket and moves both ratings (Elo, K = 32; the
    ghost's owner moves by half). A win pays coins, plus a gear piece that the
    game picks, for up to 10 wins a day (UTC).
  - `ladder` lists the top 20.
- **Storage keys:**
  - `awa:arena:card:<user>`: the fighter card.
  - `awa:arena:rec:<user>`: wins, losses, streaks, and the ghost's defences.
  - `awa:arena:ladder`: a sorted set of ratings.
  - `awa:arena:duel:<id>`: a ticket, which expires.
  - `awa:arena:paid:<user>:<day>`: the daily count of paid wins.
- **Client:**
  - `src/game/arena.js`: the fighter card, the ghost, the duel itself and the
    rewards.
  - `src/ui/arenaui.js`: the window, opened from Quick actions as "Arena (PvP
    duels)".
- **Duels:**
  - Rated ghosts fight in town, using the opponent’s fighter card and the
    class tactics in `src/game/arenaGhosts.js`. Each gets 1.5× its owner’s
    life up to 3× the challenger’s life. An opening ward fades over 5 seconds.
    Interrupt a wind-up with a stun or move out of reach. For an ultimate,
    move at least two tiles during the 1.8-second warning.
  - Losing heals you; you lose nothing.
  - Leaving the duel's ground or running out of time (2.5 minutes) counts as a
    loss.
- **Trust:** saves live on each device, so results are reported by the
  challenger's game. One-use tickets, a minimum duel length, the daily pay cap
  and rate limits keep faked wins from being worth much.
