# Playing from a phone

Install the web app from the browser or play directly at adventure.a-worthy.com. Both use the same characters and cloud saves. Install the content pack for quicker repeat visits. The browser controls local storage and may reclaim it, so the pack can be downloaded again. Signing in and cloud synchronisation still need a connection.

## Leaving a character working

Background progress covers switching away from a running game. For a longer break, start eligible work, then choose Continue on server in Settings. Wait for the handoff before closing the app. The game pauses on this device and the server works from that exact save. Combat carries risk and production uses real ingredients. Return to the game to collect the latest save before playing again.

Server play is opt-in. It ends when work stops, when you resume, or after eight hours. Notifications are optional. The phone does not need to keep rendering while the app is closed.

To use it on app switches, enable Automatic server handoff in Settings → Display. This preference is specific to this account and device. When the game is hidden, it tries to transfer eligible work over the network. A quick return can reopen the same scene if the server confirms that it has advanced no work. Otherwise the game reconnects to the cloud checkpoint. If the browser closes before sending the request, server play may never start. Use Continue on server before a planned break so you can see the confirmation.

## Controls and graphics

Under Settings → Display, use Adaptive on phones to learn a starting level of detail during active play. The hints live on this browser for up to 14 days and can be reset there. A learned hint never forces a permanent frame cap. Endurance targets 30 frames per second, Balanced targets 45–60 and Performance targets 60. Ultra requests up to 120 where the screen and browser support it. These are targets. The browser may restrict refresh rate or screen wake requests to save power.

Scenes with enough eligible sprites use the terrain WebGL surface for batched draws and lighting. The hero, HUD and combat warnings retain their precise drawing order. Unsupported devices use Canvas.

Move the combat controls to suit your thumb. Portrait and landscape have separate placements. Swipe across the panel to change tabs. Standard gamepads are opt-in and menus still use touch or mouse.

Swipe up from the phone dock to expand it. Hold Gear to compare items, Skills to reach life skills, Combat to open the ability wheel or Journal to read recent notices. A normal tap still opens a tab. Choose a fixed joystick or one that follows your thumb. Pinch the world map to zoom and flick to pan. Reduced motion disables glide.

## Returning and notifications

Use Settings → Display → Background progress and Continue on server. The clock runs every five minutes and a return also requests the time since the latest checkpoint. You can enable Away alerts for the last selected browser until its login expires. On iPhone and iPad, open the installed app from the Home Screen to enable notifications. Permission, device settings and connectivity affect delivery.

The server reuses the game's normal simulation and records elapsed time, XP, items, health, Focus and supplies. Timed events, special runs and temporary nodes cannot be handed off. Server checkpoints retain health for a matched active overworld opponent. Creatures are reconstructed on handoff, so target selection and temporary combat effects can change. At the first stop or the time limit, normal rested time resumes. Under heavy load the return report lists only completed time. The item and supply totals show net changes at each checkpoint. Supplies gathered and used in the same checkpoint can cancel out.

## Production scheduler

The scheduled-only Cloudflare Worker singaporescape-away-clock runs tools/away-clock.js every five minutes. Its secret binding AWAY_SCHEDULE_KEY must match the sensitive production variable in Vercel. Rotate both together. The Worker has no public route and never reads player records. The authenticated Vercel handler processes a bounded queue through the existing account store. A save revision change invalidates a concurrent checkpoint. Retired queue members have a zero score and are reused on the next handoff.

## Responsiveness

In Settings → Display the Performance dashboard shows recent activity for this device. The readings are collected locally. Frame time is the gap between world draws. Input timing is an estimate from a control event to the next game draw, excluding display hardware latency. Rendering time measures the browser thread's drawing work and cannot measure all GPU time.

Automatic graphics responds to prolonged frame pressure and recovers in stages. The browser does not need a temperature sensor. A low frame rate alone cannot establish whether the phone is hot. Changing the visual budget never changes the gameplay tick, rewards or server work.

### Reading the dashboard

A tall bar in the frame graph indicates a longer gap between world draws. Compare drawing and update times while playing the same route. Use the live overlay during combat or in a crowded town. Phones show three lines to keep the world visible. The dashboard also shows recent menu, input, content-pack and save timings. Memory estimates depend on browser support. The graph excludes loading, menus covering the scene, unattended low-rate gathering and time away from the app.

### Worker deployment

Supported browsers paint the map in a worker. A separate worker can compress ground artwork for supported GPUs using ETC2 or BC3. The renderer keeps the regular artwork when compression is unavailable or sacrifices too much detail. Travel can prioritise nearby and destination artwork. Temporary download failures get up to two retries, and content must still match the pack digest. A new release keeps the previous code bundles available for open tabs.

The publishing script bundles module workers from workers/ as separate files with content hashes, includes their exact URLs in the app and adds them to the service worker cache. Direct source use keeps the original module paths. Map previews, trip calculations and selected auto-battle searches share a worker. The main game rechecks the route before use. The download worker prepares and verifies content-pack parts while the game controls cache publication. Unsupported browsers keep the foreground paths. Manual and leave-page checkpoints still write immediately.

### Keeping long sessions smooth

Repeated expensive frames cause Automatic graphics to reduce distant animation, then scene detail and eventually the frame target. Clear frames gradually release those limits. Stationary automatic gathering on a phone can use a 30 FPS world after five seconds without interaction. Touch, combat and movement return to the active policy. Maximum Smoothness keeps the active target during unattended gathering.

## Mobile sessions

Automatic server handoff is a separate opt-in. It can spend resources and continue combat while you are away. The device pauses its usual background replay when handing over. Server checkpoints use the same account revision as manual play. An interrupted request must be reconciled before play can continue. Manual handoff remains available for a planned break.

## Mobile controls and progress

Phone preferences stay on this device. Training plans belong to the character. Review the plan's limits before starting it, especially if automatic server handoff is enabled.
