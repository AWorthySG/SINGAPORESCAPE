# Play A-Worthy Adventure in 3D

## Play online with the same character

Open the [account game in 3D](https://adventure.a-worthy.com/?view=3d) or [in 2.5D](https://adventure.a-worthy.com/?view=2d). Use the camera control by the minimap to switch as you play. Choose **Play together** for online parties. See [the cross-play guide](hybrid-play.md) for friends, movement and save transfers.

## Play without signing in

Open **[A-Worthy Adventure 3D](https://adventure-3d.a-worthy.com/)** in a normal browser tab. Select **Begin adventure** and choose a class. Come back to the same address in the same browser profile to continue. No password or installer is required. The main world uses WebGL and switches to 2.5D if the browser cannot start 3D.

The browser edition keeps one character per browser profile. **Clearing site data or closing a private browsing session can erase it.** On the title screen, choose **Import or back up a save → Download backup** to keep a text file. During play, **Settings → Export save** also gives you a portable save code.

To bring a character from the [online game](https://adventure.a-worthy.com/), choose **Settings → Export save** there and copy the entire code. On the 3D title screen, choose **Import or back up a save**, paste the code or open your backup file and select **Review save** and confirm your choice. Keep a backup of any character you want to replace. Only import codes you trust.

The two characters progress independently. This edition includes the three countries, quests, skills, raids, practice duels and [local multiplayer](https://adventure-3d.a-worthy.com/gallery-3d/#match=arena). Login, cloud sync, online PvP, shared islands, player trading and hosted away play stay on the account service. Leave the tab open for background play.

## Look at monsters and bosses up close

Open the [Great argus](https://adventure-3d.a-worthy.com/gallery-3d/#piece=animal%2Fgreat_argus) or [Dragon Kiln Wyrm](https://adventure-3d.a-worthy.com/gallery-3d/#piece=boss%2Fdragon_kiln_wyrm) in the 3D gallery. Drag to turn the model. **Compare artwork** places the original illustration beside it where a painting is available. Choose **Wind-up**, **Strike** or **Recovery** to stop at a particular moment in its attack.

Use **Related forms** to switch between relatives while keeping the same camera and pose. The [Bunian Queen](https://adventure-3d.a-worthy.com/gallery-3d/#piece=boss%2Fbunian_queen) and her High Canopy form are one example. The gallery includes older lair forms so you can inspect them even if you have never fought one.

## Which version should I open?

| Version | What you can do | What it keeps |
| --- | --- | --- |
| Adventure | Roam Singapore, Malaysia and Indonesia. Train, fight, quest and raid towns. Switch between 3D and 2.5D at the minimap. | Your character, equipment, skill levels, quests and current location in that edition. |
| Kampong Glam practice | Try all 57 classes, three awakenings per class and a short patrol. | Health, SP and cooldowns carry over when you change class. Leaving the district ends that session. |
| Harbour Gallery | Rotate models, watch moves, dress a class, study bosses and inspect work sites. | Gallery favourites and looks stay on this browser when storage is available. |
| Party bosses and Local Arena | Play on the same device with friends or computer players. | Practice results are separate from character rewards and online rankings. |

## Desktop launch

1. Extract the whole archive. Open **Play.command** on macOS or **Play.cmd** on Windows. The platform archives include Node for Intel or AMD x64 and ARM64. The launchers are unsigned. With the portable archive, open a terminal in the extracted folder and run `node Play.mjs` using Node.js 22 or later.
2. Keep that window open. The launcher opens [the local adventure](http://127.0.0.1:8273/?view=3d) in your browser. If port 8273 is busy, close the other copy first.
3. Choose **Create a local account** for a private character. Use a separate password and keep the recovery code safe. The welcome screen also offers four activities that you can play without signing in.
4. Save before you close the game. Close its tab and press **Ctrl+C** in the terminal to stop the service.

The service listens on this computer's loopback address. Your local account data is in `~/.a-worthy-adventure-3d` on Mac or Linux and `%USERPROFILE%\.a-worthy-adventure-3d` on Windows. The browser also holds local save data. To update, close the game and launcher, extract the new package to a fresh folder, then use the same profile and browser. Back up the profile folder while the launcher is stopped. Keep it private. Use **Settings → Export save** for a separate character backup. Importing can replace your current character.

Local profiles do not sync with production. Online trading, shared islands, remote PvP and hosted away play require their hosted services. The local game can run without those services or a live account.

## First five minutes

- In the adventure, use **Settings → Display → Play this character in 3D** or choose **3D** by the minimap. Choose **3D player guide** from the camera menu for controls and links. The view switch keeps the same simulation, character and country loaded.
- Click a street to walk or steer with **WASD** or the arrows. Drag open ground to orbit and tilt. Scroll or pinch to zoom. Tap at your feet to stop your route. In **Settings**, enable **Game controller** to turn with the right stick.
- With the side menu closed on a desktop, look left for health, skill points, auto modes and the next combo. Skills, Target, Attack and Dodge sit along the bottom centre. The six menu tabs are on the lower right. Empty areas between these groups still let you move the camera and your character. This layout appears with a mouse or trackpad in a window at least 1,024 pixels wide and 601 pixels tall.
- Choose **Settings → Desktop tools → HUD layout** to arrange the controls. Each desktop screen size has separate 3D and 2.5D layouts. Closing the side panel restores the split controls in 3D.
- For a wider view from the same spot, tap **−** below the minimap or lower **World zoom** in the camera menu. Tap **+** to zoom in or press the percentage to return to **100%**. Use **Farther** and **Closer** to move the camera separately.
- **Explore** looks down over an area. **Street** and **Front** show a character up close. **Follow** turns along planned routes and towards opponents. **Battle** keeps your target in frame. **Clear view** cuts away foreground scenery. **Reset** points north and restores **100%** zoom.
- Select an enemy, press **G** to attack or drag the Attack button towards the target. Tap a skill to use the lock or drag it to aim. **Tab** changes target. Use **?** to see the keys assigned to your character.
- In your class skills, choose **3D preview** and drag the model. Choose half speed or jump to a hand, release or impact. Use **Class awakening** to review a path. The preview spends no SP or ammunition.
- Open an item's menu and choose **Inspect in 3D & find**. Compare it with your equipment. Use the life skill catalogue for catches, resource odds and work animations. In **Combat → Raid campaign**, open the country and town plans before travelling.
- Press **O** or tap the camera to make a picture. Choose **Pose** outside combat while standing still. Pick a gesture or unlocked skill, adjust the moment and choose **Postcard** or **Photo only**. Select **Done → Snap**. The world still runs behind this view.

## Practise or play together

Open **3D Player Guide.html** from the desktop archive for searchable moves, timings, combo branches and awakening paths. Its play links work while the launcher is running.

- In [practice](http://127.0.0.1:8273/preview-3d/), press **Q** to change class, **P** for training targets, **E** to interact or attack and **1–6** for skills. **F** cycles Merchant orders or Tuition Teacher lessons. **Shift** dodges, **Esc** stops and **R** resets the view. Q has a different function in the main adventure.
- In the [gallery](http://127.0.0.1:8273/gallery-3d/), choose **Moves**, **Paths**, **Team** or **Outfit**. Select **Practise this path** to start a drill with that class and awakening. For example, [open a Sniper drill](http://127.0.0.1:8273/preview-3d/?class=sniper&path=0&practice=1).
- In [Local Arena](http://127.0.0.1:8273/gallery-3d/#match=arena), player one uses **WASD** and **Q E R F G** with left Shift. Player two uses the arrows and **J K L I O** with right Shift. Extra players can use controllers or touch controls.
- In [party boss practice](http://127.0.0.1:8273/gallery-3d/#match=party), each player's row controls Attack, Technique, Guard and Aid. Use **Q W E R**, **U I O P**, **A S D F** or **J K L** and the semicolon key. Controllers use **A X B Y**. Hit together to interrupt and watch the guard prompt. Space or Esc pauses a local fight.

## Graphics and coverage

The main 3D view needs WebGL. If it becomes unavailable, the game keeps playing in 2.5D. In the browser, enable hardware acceleration and reopen the game to retry. The practice district has a software renderer, also selectable via `?graphics=software`. The standalone gallery renders on the CPU.

The 3D renderer uses the existing world coordinates and gameplay rules. Its mesh library includes characters, equipment, monsters, boss parts, work sites, rail landmarks and towns. Each monster and boss has its own 3D shape. Relatives share a skeleton so their movement and attacks stay consistent. Some scenery and quest objects retain their illustrated cutouts in 3D space. The HUD, item icons and many menus still use the original illustrations. The game uses its existing travel and collision model.

## Build the editions

### Browser saves on a static host

Use the [managed release command](../tools/hosting/README.md#publish-an-update) for publication and automatic cleanup. For a standalone build you want to keep, run `node tools/build-site.mjs --static-3d --out _site-3d` with a fresh output path. Publish only the generated browser folder to the **aworthy-adventure-3d** static asset site. Keep the host separate from the account service so the two editions have separate browser storage. The browser build has no server token, API, Worker script, external multiplayer calls or hosted save service. All three entry pages use the same content-hashed modules. Use Cloudflare Workers Static Assets direct upload with an assets-only manifest, automatic trailing slashes and no server fallback. A separate publish is needed after a source merge.

The [account game](https://adventure.a-worthy.com/) uses the existing Vercel origin for its API. Cloudflare serves the game files with both views. Automatic Vercel builds remain off. Use [the hosting guide](../tools/hosting/README.md) for publishing and rollback.

### Hosted and desktop builds

Use a fresh output directory. The site builder replaces its output folder. The packaging commands produce files only and do not start a server.

```sh
node tools/build-site.mjs --out /tmp/aw-site
node tools/package-3d.mjs /tmp/aw-site /tmp/Kampong-Glam.html
node tools/package-gallery-3d.mjs /tmp/aw-site /tmp/Harbour-Gallery.html
node tools/desktop-3d/guide.mjs /tmp/Guide.html
python3 tools/package-adventure-3d.py /tmp/aw-site /tmp/Adventure.zip --guide /tmp/Guide.html
```

To include the illustrated tour plates, pass a directory containing the numbered JPEGs 01, 03, 04, 07, 08 and 12 after the handbook output path. Without them, the handbook uses the district cover and all class portraits. The desktop packager also builds the default guide if the guide option is omitted.

For Mac or Windows, add `--system mac` or `--system windows` and `--runtimes <directory>` to the last command. Supply the official Node archives for both supported architectures listed in [runtimes.py](../tools/desktop-3d/runtimes.py). The packager matches them to the pinned release digests and includes Node and its licence. Keep private launchers and account files outside the published static site.

The hosted version uses the [account service](accounts.md) and [shared island](desktop-play.md) integrations. Release the game and shared island Hall together for optional outfit and movement sharing. The **Show my gear and skills** preference is opt-in for each session. The local launcher cannot stand in for a hosted Hall.
