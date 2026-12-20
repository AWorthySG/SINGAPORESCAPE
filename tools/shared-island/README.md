# Shared island service

The live game opens `wss://singaporescape-island.jeremylimguanfong.workers.dev/v1` only after a player joins. The game requests an island ticket from the existing Arena API. The Worker redeems it once before forwarding a new WebSocket to the channel's Durable Object. Never log the ticket or include it in a URL. There are no account credentials in the Worker.

A channel has 48 seats. A second connection with the same channel-specific identity replaces the first. Public nicknames must be unique within a channel. Each attachment holds a current pose and session expiry. Clients send at most eight regular updates per second while moving, plus a heartbeat when idle. Clients send one of four reactions at most once every two seconds. Only players within 32 tiles receive each other's poses. All position and activity data is cosmetic and client-reported. Never use these packets for gameplay authority, grants or trades.

## Publishing

Build from the repository root into an empty output directory.

```sh
npx --yes esbuild@0.28.2 tools/shared-island/worker.js --bundle --external:cloudflare:workers --format=esm --platform=neutral --target=es2022 --minify --outfile=../island-build/worker.js
```

Upload the module as `worker.js` with `metadata.json` to the `singaporescape-island` Workers script. The original deployment registered the SQLite-backed Durable Object class `SharedIsland` with migration tag `v1`. Keep the existing `ISLANDS` binding and omit migrations on normal updates. The site deploys from main separately. Keep the URL, subprotocol and packet format compatible with existing game windows. Updating the API or Worker never requires deploying the duel server.
