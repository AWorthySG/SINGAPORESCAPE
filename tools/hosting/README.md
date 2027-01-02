# Adventure hosting and rollback

## The saved 2.5D release

The [2.5D archive](https://github.com/AWorthySG/SINGAPORESCAPE/tree/archive/2.5d-before-hybrid-2026-12-27) points to `b34a8d02fc6f165409e3d9430a1409ddfe0eaab7`, the account site immediately before the shared release. It includes the source and artwork. Leave that tag in place. Private account records, passwords and player progress live separately.

For an individual player, [open 2.5D](https://adventure.a-worthy.com/?view=2d) or choose it on the title screen. No account restoration is needed.

To restore the earlier game for everyone while the origin still serves that release, remove the `adventure.a-worthy.com/*` catch-all route from the online static site. Alternatively set just the existing adventure CNAME back to DNS only. Keep its Vercel target and custom domain intact. The original Vercel production deployment was `dpl_CwgoSQJaMaA3Ndwy9C4Ty7sSYQ9s`. If production has moved since, prepare the client from the archive tag and publish its normal `node tools/build-site.mjs` output on a compatible origin before moving traffic. Keep the current account storage, ledger and save records. The game requests fresh HTML on reload.

The previous Shared island Worker version is `c9faec8d-e098-412f-a426-668c58686d54`. The current service accepts older Singapore clients. A client rollback alone does not require a Worker rollback. If the service itself needs recovery, roll back that Worker version with both existing Durable Object bindings preserved. No database restore or namespace migration is part of this release.

## Publish an update

1. Keep automatic Vercel builds disabled. The account API continues to use the existing origin, cookies and authorisation. An API change requires its own compatible release.
2. Use `npm run deploy -- --connector` for a connector publication. Leave this process running in a terminal with stdin open. It builds the two editions in a new private directory, prints the path, and waits. Use its `online/` and `browser/` subdirectories in the following steps. Place any temporary manifests or upload files alongside those directories, outside both public trees. Do not write access tokens into the release.

3. If the multiplayer protocol changes, release the [shared island Worker](../shared-island/README.md) first. Preserve the production script name, compatibility date and namespaces in [the metadata](../shared-island/metadata.json).
4. Publish the online directory to **aworthy-adventure-online** using Workers Static Assets direct upload. Send the asset manifest, upload missing hashes, then publish the asset completion token with `html_handling` set to `auto-trailing-slash`, `not_found_handling` set to `none` and `run_worker_first` set to `false`. Pass [the header rules](_headers) as the assets configuration’s `_headers` field. This is a static-only site with no script, bindings, KV or new database. Only the generated public files belong on the host.
5. Include [the redirect rules](_redirects) in the assets configuration’s `_redirects` field on both sites. The exact paths `/download` and `/download/` lead to the [desktop release](../../desktop/README.md). Leave the desktop release site itself free of these redirect rules.

   The proxied CNAME for `adventure.a-worthy.com` retains its Vercel target. The route `adventure.a-worthy.com/*` serves the online assets. Leave these more specific routes with **no script** so Vercel receives them directly.

   - `adventure.a-worthy.com/api/*`
   - `adventure.a-worthy.com/.well-known/*`
   - `adventure.a-worthy.com/_vercel/*`

6. Publish the browser directory separately to the existing **aworthy-adventure-3d** assets site at `adventure-3d.a-worthy.com`. Keep its same-origin connection policy and browser storage separate. It has no account API. The [transfer guide](../../docs/hybrid-play.md) covers bringing a browser character online.

7. When both publishers report success, enter `published` and press Return in the waiting terminal. On failure, enter `cancel` or close stdin. The command removes its own staging directory on completion, cancellation, build failure or a handled interruption. It never scans the workspace or deletes other releases. Keep the two previous backup builds separate from staging.

A command-line publisher can use `npm run deploy -- <publisher> [arguments]`. The wrapper appends the absolute paths of the online and browser directories, in that order. The publisher must wait for both uploads to finish before exiting. Temporary files beneath their shared parent are removed when it exits, including on errors. A standalone `node tools/build-site.mjs --out <path>` still keeps its output for packaging or an intentional backup.

Hosting the game files as static assets keeps them off the API origin and avoids a second server build. The existing API, save storage, live sockets and Durable Objects still use the account’s allowances. Asset uploads cannot establish a future zero-cost guarantee.

## iPhone releases

The account website serves its Home Screen guide at `/iphone/`. Its
manifest starts the existing game at `/`. Publish this with the rest of
the account client. The download site forwards iPhone and iPad users to
the guide unless they explicitly chose the Mac or Windows download.

The separate browser site includes the optional A-Worthy Solo download.
The connector build calls `buildPhone` after producing the static game, both
camera views, the gallery and practice. Each part has a content-derived URL
under `/iphone/parts/`. Keep the game, installer, release index and parts
in a single static site release. The install page itself doesn't fetch the
world. The player chooses when to start. The nested worker is limited to
`/iphone/` on the account-free host. The live account site still uses
its original worker. The desktop game does not include a second copy of
the world. Rolling back a site doesn't remove an already downloaded
release or change device saves.

