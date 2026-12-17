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

### Private duels and practice

Choose any class in the Arena, including a class you don’t play in the world.
Each fighter starts with 100 life and the same cooldown rules. The match has
no rewards or rating and leaves equipment and character saves alone.
Time in the rest of the game continues to pass.

- **Duel a friend** requires two signed-in accounts. Create a room and share
  its eight-character code. The guest has three minutes to join. The clock
  starts as soon as they join. If you leave the window, resume from the same
  tab before time runs out. Closing the window never pauses the match.
- **Practice** lets you choose both classes. The computer commits before you
  choose each turn, based on the public position and previous rounds.
- Both fighters choose a step and skill in secret. Both steps take effect
  before either attack. Holding grants 2 block. Guard stops new status
  effects. A root stops one step and cannot be renewed on consecutive turns.
  Piercing damage reduces the amount a block would absorb.
- Knock out the other player or finish round 12 with more life. Equal life
  at the limit or a double knockout gives a draw. A private turn lasts 40
  seconds. If just one player locks in on time, they win. If neither does,
  the game ends in a draw.
- The `roomCreate`, `roomJoin`, `roomRead`, `roomPlay` and `roomLeave`
  actions on `POST /api/arena` use `api/_lib/duelRooms.js`. A choice
  includes only the current round, move and step together with the room code.
  The server validates seating, deadlines and skill availability, using
  `src/arena/rules.js` to resolve each exchange. Clients see lock flags
  and completed rounds. Pending moves are private.
- `awa:arena:room:<code>` holds the latest room snapshot. Atomic insertions
  under `awa:arena:turn:<id>:<revision>` settle concurrent submissions and
  allow a read to recover a stale snapshot. The total room lifetime is 15
  minutes. One room code per account is remembered in session storage.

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
