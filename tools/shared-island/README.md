# Shared island service

Both generations use the same WSS endpoint at `singaporescape-island.jeremylimguanfong.workers.dev/v1`. The game requests an island ticket from the existing Arena API and the Worker redeems it once. Never log tickets or include them in a URL. Open windows offering `awa-island-v1` continue on the old presence service until refreshed. The current client offers `awa-island-v2` with a co-op pass.

## Cameras and countries

Both views use the same connection, account and party. Hall clients can send a country with each pose after receiving a welcome with `countryMaps` enabled. An omitted country is Singapore. The other maps are Malaysia and Indonesia. Proximity requires the same channel and country, including for invitations. Singapore response events remain specific to Singapore. Older presence clients continue to use Singapore only.

Gear and skill display is off until the player turns it on for this session. The Hall accepts a bounded list of numeric artwork keys and a move cue. A receiving client looks up known artwork and skill slots locally. No inventory, class bonuses, target or damage is supplied by another player. Leaving clears the session. Publish the Hall before the matching client. See [hosting](../hosting/README.md).

## Authority and persistence

One hall owns the SQLite ledger across all three maps. Presence is indexed by channel, with up to 48 seats per channel, and a network update radius of 32 tiles. The signed-in user's private key is derived on the API and remains server-side. Its derivation depends on ACCOUNT_SECRET. Plan a ledger key migration before rotating that secret. The public ID is different for each island. Nicknames are unique within an island.

Each accepted WebSocket carries the current session and pose in its attachment. Walk, fight and gathering poses are cosmetic. Reported proximity is only a discovery and invitation filter. The service computes all actual battle damage, cooldowns, rewards, membership and holdings. World items and client save data cannot be deposited in the raid vault. Relics may be equipped, traded, earned or bought with raid tokens.

Offer revisions bind both confirmations to one exchange. A change resets both approvals. SQLite transactions update both raid vaults with receipts, and credit victories with guild progress. Guild membership, ranks and raid vaults survive disconnects and deployments. Unaccepted invites, unfinished battles and outstanding offers are ephemeral. A reconnecting party member has 45 seconds to rejoin between battles. Active fights continue on the server until the encounter ends. While players have a party, offer or battle, the hall timer handles status and timeouts. Idle halls may hibernate.

## Character trading

Both clients must advertise `bagTrades`. The hall relays the two offers and delivery locations. After both approvals each client pauses, uploads its own character and requests a short-lived ticket for those exact terms and that save revision. A disconnect before the hall locks both tickets drops the offer. Once locked, only the account API settles the pair. Never forward these tickets to other players.

The API validates both saved characters, item quantities, quality and usage restrictions. The account store commits both changes and the receipt together, conditional on both save revisions and account versions. Ownership is based on the latest uploaded saves. The existing client simulation still determines how regular items were earned.

After interruption, `resolveTrade` either returns the signed-in character's committed inventory and receipt, advances the still-unspent revision to cancel a late settlement, or directs a full resync. Ordinary saves and server play must preserve the latest trade seal. Deploy the account store and the hall before publishing the API and client together.

## Publishing

From the repository root, build with the pinned site bundler.

```sh
npx --yes esbuild@0.28.2 tools/shared-island/worker.js --bundle --external:cloudflare:workers --format=esm --platform=neutral --target=es2022 --minify --outfile=../island-build/worker.js
```

Upload the module as `worker.js` with `metadata.json` to the `singaporescape-island` Workers script. Migration v1 registered the SQLite class SharedIsland and v2 added IslandHall. Keep the ISLANDS and HALL bindings, the hall name singapore and script namespace. Do not repeat migrations on routine updates. Deploy compatible relay changes before deploying the site. Live duels are a separate service.

## Phone activities

Community, Kitchen and IslandResponse attach to IslandHall. Contacts and permissions persist under the private account key. Private messages stay in the connected clients’ memory. Party listings and shifts are temporary. The crisis clock is shared across channels. The incident ledger and individual reward markers survive reconnection. A field position is a presence hint reported by the client.

The authenticated Arena API also accepts Pasar, JobLobang and town project operations. The two reserved storage records pm and pc are outside the username grammar. Do not allow two-character account names. They use the same account-store pair commit as character trades. Open orders, proceeds and unused supplies remain in storage until collection. Timed craft orders offer a subset of deterministic recipes. Item ownership and skill levels still depend on uploaded character saves.
