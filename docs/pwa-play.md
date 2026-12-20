# Playing from a phone

Install the web app from the browser or play directly at adventure.a-worthy.com. Both use the same characters and cloud saves. Install the content pack for quicker repeat visits. The browser controls local storage and may reclaim it, so the pack can be downloaded again. Signing in and cloud synchronisation still need a connection.

## Playing with friends

Open **Combat → Live Arena**. On supported phones you can also hold the installed game icon and choose **Live Arena**. Pick a fighter and a format. **Quick match** finds other players and uses the ladder’s ranked setting. **Create room** starts an unranked private lobby. The practice Auto switch is separate from the live one. Manual controls are the default.

Use **Share invite** or **Copy invite link** to invite friends. You can also copy the eight-character code. An invitation fills in the private room after sign-in and leaves **Join** to the recipient. If a link opens in a different browser, paste it into Live PvP in your usual app. The host determines the format. A room stays open for three minutes from creation. Its timer shows how long you have waited. Every player needs a separate signed-in account and all seats must be connected for play to start.

During a live match, the number beside the stick measures the round trip to the Arena in milliseconds. **Syncing** means the app is waiting for fresh positions. **Retrying** means it is trying to reconnect. The match clock keeps running. A lost connection has a 12-second grace period. Once you reconnect, move the stick again and tap the next skill. The game drops held movement and buffered taps on interruption.

### Mobile packages

The [Android client](../mobile/android/README.md) and [iPhone and iPad project](../mobile/ios/README.md) open the same live game in full-screen system web views. They keep separate local storage from a browser. Wait for cloud sync to finish in the original game, close it, then sign in to the app using the same account. Device settings and downloaded art may need setting up again. Both clients need internet access. The web app remains available through **Add to Home Screen**.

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

Repeated expensive frames cause Adaptive graphics to reduce distant animation and ease the frame target before flattening the scene on supported high-refresh phones. For example, a 90 Hz display can run at 45 FPS and a 120 Hz display at 40 FPS while under load. The game restores detail as conditions improve. Enabled High refresh rate and Maximum Smoothness take precedence over that intermediate step.

Safe stationary auto-gathering on a phone can use a 30 FPS world after five seconds without interaction and 15 FPS after 15 seconds. Touch, combat, hazards and movement return to active play. Maximum Smoothness keeps the active target during unattended gathering. These changes preserve skill and reward timing. The Arena draws independently.

The installed web app reuses unchanged game files across updates. On supported browsers, Save-Data or a 2G connection suppresses optional service worker media downloads. Images needed for play can still load on demand.

## Mobile sessions

Automatic server handoff is a separate opt-in. It can spend resources and continue combat while you are away. The device pauses its usual background replay when handing over. Server checkpoints use the same account revision as manual play. An interrupted request must be reconciled before play can continue. Manual handoff remains available for a planned break.

## Mobile controls and progress

Phone preferences stay on this device. Training plans belong to the character. Review the plan's limits before starting it, especially if automatic server handoff is enabled.

### Travelling and combat

Tap a resource or creature to select it. Hold to inspect it or slide to another target. When several overlap, choose from the nearby targets. The normal interaction button starts the action. Boss locking is optional in Settings → Display → Touch layout.

Choose Personalise HUD under Touch controls to set up portrait and landscape separately. The six activity layouts cover exploration, combat, bosses, life skills, AFK training and a minimal view. Choose automatic switching or keep a preferred layout. Health, essential controls and boss warnings remain accessible. Standard restores the original layout.

### Planning activities

Choose Training plan from Life skills or Settings → Display. Add up to 16 steps. For example, gather ore, deposit it at a bank, smelt bars, smith an item and return to town. Check the recipe inputs and quantity before starting. Gather targets count items and a final bonus yield can exceed the target. A production quantity counts recipe runs. The character needs access to the site, skill, tools and ingredients.

Travel is on foot or by free ferry. Deposit steps put away the plan's yields and respect kept items. Enable bank withdrawals to use stored recipe ingredients. Choose the allowed fishing tackle and a maximum bait budget in coins. A zero budget disables buying. Optional safety limits stop work or attempt a retreat. Combat can still be dangerous.

Use Continue on server to confirm a handoff. Ordinary reloads restore plans paused for review. Returning from server play opens a report and can lead back to the planner. The last report is kept for seven days on that browser. App shortcuts, notification badges and system Back controls depend on the browser and operating system.

### Performance and downloads

Essential downloads the hero, interface and terrain first. World adds local scenery and creatures. Full includes the complete set of artwork and sound. Missing media can stream on demand at its original resolution. A pack switch needs room for the new copy until installation succeeds. Keep automatic downloads enabled for updates.

The performance dashboard lists recent stutters and the work happening around them. These are timing clues, not proof of a particular cause. With Adaptive graphics, repeated spikes can temporarily slow downloads, release unused graphics or simplify decorative effects. GPU time covers sampled terrain draws on supported WebGL devices. The optional WebGPU path draws supported effects such as weather, lights and sparks. Terrain still uses the existing renderer.

The publishing process prepares the seeded Singapore layout. If unavailable, the device generates the same layout. Routine saves can prepare a pending checkpoint in a worker and IndexedDB. Recovery needs a verified account, an unchanged local save and the matching sync record. Manual saves and page-close checkpoints still write immediately. Long returns can rebuild the world from a verified server checkpoint within the open app. Expired logins, uncertain transfers or unsafe screens can still require a reload.
