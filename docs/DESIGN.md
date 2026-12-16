# Interface design guide (December 2026)

In December 2026 the whole interface was brought into one look (PRs #961–#982).
This guide is for any agent (Claude or Codex) doing more design work. It covers
what the look is, where its styles live, how to restyle a new area without
breaking the others, and how to check the result. The open design jobs are in
`docs/HANDOVER.md`, section 0.

Before you change any UI, read this file, then look at a finished area to see
the rules in use. The Journal tab (`styles/journalpanel.css`,
`src/ui/questjournal.js`) and the window kit (`styles/windowkit.css`) are the
clearest examples.

---

## The look in one minute

The game's art is the A-Worthy die-cut sticker style: chibi mascots, navy ink
outlines, white sticker borders, pastel colours. The interface matches it.

- **Cream cards with a navy ink edge.** Every card, row and window is cream
  with a 2px navy outline, rounded corners and a small drop shadow under it.
- **Petrol for headers.** Title strips, summary banners, the chosen tab and
  the chosen chip are petrol with cream text.
- **Mint for "do it".** The main action on a card (Go, Buy, Equip, Hunt) is a
  mint pill. Progress bars and switches that are on are mint as well.
- **Cream pills for everything else.** Secondary buttons, filters, chips,
  inputs and drop-downs are cream pills with the navy edge.
- **Gold for rewards and prices. Rose for "can't" and danger.**
- **Red only for life.** Red is kept for HP and boss life bars and real
  warnings. Buttons are never red; the old A-Worthy red buttons were the main
  thing the redesign removed.
- **Painted icons, never bare emoji.** Every icon is the game's own painted
  art. An emoji is only ever the fallback behind a picture that failed to load.

### Colours

Each redesign sheet declares its own prefixed copy of these values (see
"Tokens" below). Keep the values identical when you add a sheet.

| Role | Value | Used for |
|---|---|---|
| Ink (navy) | `#14202b` | outlines, headings, body text on cream |
| Cream | `#fbf0de` | cards, pills, windows |
| Cream (light) | `#fffaf0` | card highlights, hovered rows |
| Hover cream | `#fff6e4` | hover on cream rows |
| Petrol | `#1f4a4f` | header strips, chosen tabs and chips |
| Petrol (dark) | `#183c40` | the end of the header gradient |
| Header strip | `radial-gradient(80% 140% at 90% -40%, rgb(143 220 172 / 26%), #0000 70%), linear-gradient(135deg, #2b6559, #1f4a4f 58%, #183c40)` | petrol title strips and banners |
| Mint | `#8fdcac` | main actions, progress, switches on |
| Mint (hover) | `#a9e7c0` | hovered mint buttons |
| Mint (soft) | `#e4f3e9` | mint-tinted rows, the chosen search result |
| Mint (edge) | `#3f9f69` | mint outlines on cream |
| Gold | `#f5c451` | rewards, prices, milestones |
| Gold (soft) | `#fde9b6` | price pills, tip boxes |
| Gold (ink) | `#7a5200` | text on gold |
| Rose | `#9a3f33` | "missing", danger text and edges |
| Rose (soft) | `#fbe1da` | danger and boss tiles |
| Muted text | `#56656b` | one-line details under a name |
| Hairline | `rgb(20 32 43 / 16%)` | dividers inside cards |
| Progress track | `#10292c` | dark track behind mint bars on petrol |
| HP pill | `#f59ab8` on a `#7d3d52` track | the dock's HP pill (`styles/vitals.css`) |

### Type and hierarchy

Use the bundled Nunito variable font (`--font`). The compact HUD and the
reading surfaces have different scales. The last group of sheets in
`index.html` sets the menu values once in `reading.css`.

| Role | Token | Default menu size |
|---|---|---|
| Window title | `--fs-title` | 21–23px |
| Panel title, section heading | `--fs-lg`, `--fs-lead` | 20px, 18px |
| Body and actions | `--fs-md`, `--fs-sm` | 15–17px |
| Secondary explanation | `--fs-xs` | 14px |
| Short count or shortcut | `--fs-cap`, `--fs-badge` | 12px, 11px |

Use weights around 650 for explanations, 800 for controls and 900 for
headings. Use tabular numerals for changing counts and timers. Keep form
text at least 16px on touch screens. The Bigger menu text setting raises
the scale without zooming the controls or moving their touch bounds.

Keep the section name in the header, the selected page in the sub-tabs,
and local actions beside their list. The reading sheets follow the same split.
`reading-dock.css` and `reading-overlays.css` handle the always-visible
controls and notices. `reading-views.css` covers the main menu contents,
including detached views. `reading-windows.css` covers window interiors.
Whenever possible use the shared sizes and let labels wrap before adding
new breakpoints.

### Shapes

- **Card:** 2px navy edge, 12–16px corners, shadow `0 3px 0 rgb(20 32 43 / 18%)`.
- **Window:** 2px navy edge, 16px corners,
  `0 4px 0 rgb(20 32 43 / 22%), 0 18px 40px -12px rgb(20 32 43 / 48%)`.
  On a phone, a window is a bottom sheet with 16px top corners.
- **Pill:** fully round (`border-radius: 999px`), 2px navy edge, shadow
  `0 2px 0 rgb(20 32 43 / 20%)`; it presses down 2px when tapped.
- **Icon tile:** a rounded square or circle in cream or soft mint, holding a
  painted icon. It sits on the left of a row, or on a banner.

### Building blocks

Copy these from an existing sheet rather than inventing new ones.

| Block | What it looks like | See it in |
|---|---|---|
| Window frame | cream body, petrol title strip, cream round close button with a navy ×, Back as a cream pill | `windowkit.css` |
| Summary banner | petrol strip, a painted icon on a cream tile, a big count, a mint progress bar, small pills for extras | Journal, Skills, Codex, Settings |
| Sub-tabs / filters | a row of cream pills; the chosen one is petrol with cream text; shortcut keys as small key badges | Journal, Combat, Codex |
| Row card | icon tile on the left, bold navy name, one muted detail line, a status pill, a chevron on the right; the whole card is one button | Skills, Codex, Objective card |
| Main action | mint pill with navy text | everywhere (`.wm-go` in windows) |
| Status pill | small pill: mint "ready", gold "reward", rose "missing", petrol "chosen" | stations, Journal |
| Switch | the Settings tab's mint switch with a tick | `settingspanel.css` |
| Progress | mint bar on a dark track (on petrol) or on a hairline track (on cream), with the count in a small pill | Objective card, Skills |
| Disclosure | cream `summary` row with a chevron that turns when open | `windowkit.css` |
| Focus ring | a 3px mint band plus a thin navy line outside it (`--wk-ring-band`) | `windowkit.css` |

### Rules that matter

- **Phones come first.** The owner plays on a phone. Check every change on an
  iPhone 13, portrait and landscape. Tap targets are at least 44px (use
  invisible margins when the visible button is smaller). No card may grow
  taller on a phone without a good reason, and nothing may cover the joystick,
  the dock or the Objective card more than it does today.
- **Words:** British spelling, plain words, no ALL CAPS headings. Names are
  bold navy. Details are muted and cut to one line; put the full text in the
  tooltip.
- **Keyboard focus must stay visible.** Never remove the mint focus ring.
- **Keep the gear ▲/▼ sticker badges** (`src/ui/gearmarkui.js`, PR #971) in a
  slot's corner whenever you restyle a slot.
- **The splash screen and class picker keep their own style** (`title.css`,
  `heritage.css`). Leave them alone unless asked.

---

## Where the styles live

`tools/build-site.mjs` joins every stylesheet into one file, in the order
`index.html` links them. The older sheets load first (`main.css`,
`compact.css`, the `hud*.css` sheets, `qol.css` and so on). The redesign
sheets load after them and win by order and `#game-root` scoping, never by
`!important`.

| Sheet | What it styles | PR |
|---|---|---|
| `styles/vitals.css` | the dock's HP pill and Faith / Special rings | #961, #965 |
| `styles/dock.css` | the dock: Battle / Gather / Quest pills, quick slots, tools, gathering cards, the pause chip | #961, #970, #973, #974 |
| `styles/combatpanel.css` | the Combat tab | #966 |
| `styles/journalpanel.css` | the Journal tab (Quests, Awards, Story, Regions) | #967 |
| `styles/settingspanel.css` | the Settings tab (markup helpers in `src/ui/settingsui.js`) | #969 |
| `styles/objectivecard.css` | the Objective card (row helpers in `src/ui/hudease.js`) | #975, #976 |
| `styles/windowkit.css` | every pop-up window's frame and shared controls (buttons, chips, inputs, summaries, focus); Command search; the small windows | #977 |
| `styles/mapguides.css` | world and local maps, skill guides, the Life skills grid | #978 |
| `styles/hudoverlays.css` | notices and toasts, tip card, XP pill, photo bar, dialogue and choice windows, the boss / target card | #979 |
| `styles/sidepanelviews.css` | Skills, Blessings, Gear and Bag tabs, the item tooltip and phone hold card, the bottom tab row | #980 |
| `styles/codexwindows.css` | Monster Codex, Items, Places, Compendium, Search, Knowledge Codex, Collection log, Boss Finder | #981 |
| `styles/shopwindows.css` | bank, shops, coin purse, hawker stall and hawker week, MRT list, crafting stations | #982 |

### Tokens

Each redesign sheet defines its own prefixed copy of the colours above on
`#game-root`: `--wk-*` (window kit), `--oc-*` (Objective card), `--jp-*`
(Journal), `--cp-*` (Combat), `--dk-*` (dock), `--ho-*` (overlays) and so on.
They hold the same values. Inside `#modal-window`, the window kit also re-points
the older kit's tokens (`--aw-accent`, `--aw-card`, `--aw-ink`, `--ui-card`,
`--ui-line`) to petrol, cream and navy. That remap is what removed the red
buttons from every window at once.

The window kit's shared-control rules sit under
`:where(#game-root #modal-window)`, so they weigh one class. Any rule that names
its window wins over them, which is how the area sheets adjust them.

### Old rules still in the sheets

The older sheets still hold rules the redesign made dead, for example the old
Auto menu (`#auto-menu-btn`, `.auto-row`) and the first combat sheet
(`styles/combat-panel.css`). Clearing them out is a job in the handover. Until
then, don't edit old sheets for a restyle: override from your own sheet.

### State flags instead of :has()

Don't make one part of the HUD read another's state with `:has()` on a
container (`#game-root:has(#minimap-panel.collapsed)`, `body:has(...)`,
`#sidepanel:has(...)`). Chrome re-checks such a rule, and restyles everything
under the container, whenever anything the `:has()` names changes anywhere
inside it; in a fight on a throttled phone that was a third of the main thread.
The code that changes the state sets a flag instead (`src/ui/hudflags.js`):

| Flag | Means |
|---|---|
| `#game-root.panel-open`, `.panel-wide`, `.panel-big`, `.panel-full` | the side menu is open (and wide / enlarged / a full-height sheet) |
| `#sidepanel[data-active-tab]`, `#sidepanel[data-subtabs]` | the lit tab; the tab whose sub-tab row shows |
| `#game-root.map-collapsed`, `.map-long-name`, `.log-open` | the map is folded; the area name takes two lines; the log is open |
| `#game-root.route-on`, `.task-return-on`, `.world-event-on`, `.tp-grave-on` | the cards and the Grave button under the map |
| `#game-root.grave-on`, `.auto-pause-on`, `.quickbar-open`, `.spec-off`, `.aim-on`, `.life-measuring` | the dock's Grave row, pause chip, open quick bar, no Special, aiming, a gathering card's rate |
| `body.boss-on` + `#game-root.boss-normal`, `.boss-warn`, `.boss-has-target`, `.boss-debuffs`, `.boss-target-debuffs` | the battle card and what it shows |
| `body.wave-on`, `body.story-shown`, `#game-root.story-on` | the Endless Gate panel; a chapter scene shows / plays |
| `#game-root.low-fx` | the low graphics tier: Low, Battery saver, or Automatic once it has stepped down (`lowFxFlag`, set each tick) |

The dock's rules that follow the side menu read it as a sibling instead
(`#game-root #sidepanel:not(.collapsed) ~ #centre-hud`): same weight as the
`:has()` they replaced, no flag needed. `:has()` is still fine inside a window
(`#modal-window:has(.trade-view)`) and on a small leaf (`.inv-slot:has(> .q-pip)`).
`tests/hudflags.test.mjs` keeps the HUD containers free of it.

A flag that flips often must not change a custom property on `#game-root` or
`<body>` itself (`#game-root.boss-warn { --x: … }`, or `style.setProperty` on
`#game-root`): every element under it inherits the property, so Chrome
restyles the whole HUD, some 450 elements and 30 to 70 ms on a slow phone.
Put the value on the few elements that read it instead, as the boss card's
rows do (`body.boss-on #game-root.boss-warn :is(#wave-hud, #quest-tracker,
#chatbox) { … }` in `hud-touch.css`; `watchBossBarSize` in `bossbar.js`). The
map-row flags (`route-on`, `task-return-on`, `world-event-on`, `map-long-name`,
`map-collapsed`, `tp-grave-on`), the dock's (`grave-on`, `auto-pause-on`),
`life-active`, `boss-normal` and `body.wave-on` do the same. Where a value
feeds a sum that `#game-root` works out (`--hud-nav-top`, `--hud-strip-width`,
`--hud-log-bottom` and the like), the rows that read the sum work it out too,
from their own copy: see the list at the top of `hud-touch.css` (and add a
new row that reads one of those sums to it). `tests/hudflags.test.mjs` keeps
these flags off `#game-root` and `<body>`.

On the low graphics tier the HUD holds its endless pulses still, under
`#game-root.low-fx` in each area's own sheet. A pulse of a shadow can't run
on the graphics chip, so it restyles, repaints and redraws its piece of the
HUD on every frame; a glow made with a filter is blurred afresh on every frame.
A new endless animation of anything but `transform` or `opacity` should stop
there too.

---

## Restyling a new area: the recipe

1. **Claim it.** Check the open PRs. Open a draft PR titled `[Codex] …` or
   `[Claude] …` listing the files you'll touch. One area per branch.
2. **Screenshot before.** Use `tools/ux/windowshots.mjs` (below), at desktop
   and phone.
3. **Add a sheet.** Create `styles/<area>.css` and link it in `index.html`
   after the last redesign sheet. Scope every rule under `#game-root` and the
   area's own id or classes. Don't use `!important`, and don't edit the older
   sheets.
4. **Keep markup changes small, in the area's own module.** Keep every id,
   class hook, `data-` attribute, handler and keyboard shortcut, because tests
   and other modules find things by them. `src/ui/ui.js` is a shared hot spot:
   edit it only when you must, in small local changes. If two areas run at
   once, let only one of them edit `ui.js`.
5. **Avoid new JS modules.** A new module changes the modulepreload list in
   `index.html`. If you do add one, run `node tools/modulepreload.mjs` and
   `node --test tests/modulepreload.test.mjs`.
6. **Use painted icons** through the helpers in `src/render/icons.js`:
   - `glyphArtHTML(name, glyph, size)`: a painted `assets/icons/<name>.webp`
     with the emoji glyph behind it as the fallback;
   - `playIconHTML`, `uiIconHTML`, `skillIconSVG`, `itemIconSVG`,
     `tabIconSVG`, `districtArtwork`.

   If the right picture doesn't exist, use the closest painted one (or the
   emoji fallback) and put a painting prompt in the PR (see "Art for the
   interface").
7. **Check.**
   - Run `node --test tests/css-balance.test.mjs`. One missing brace breaks
     every sheet after it once the build joins them.
   - Run `node --check` on any JS you touched, and the test files that cover
     your area (grep `tests/` for its ids and classes).
   - Take after-screenshots at desktop and phone, and look at them next to the
     before ones.
8. **Write the PR.** Say what changed, list the files and any missing-icon
   prompts, and end with "Notes for the next agent".

The owner currently wants speed: quick checks only, no full suite unless a
change touches game rules. See `docs/HANDOVER.md` section 5.

---

## Checking a change: screenshots

`tools/ux/windowshots.mjs` boots the game in Chromium and opens the windows a
player would, saving a screenshot of each:

```bash
PORT=8931 node serve.mjs                       # in one terminal
node tools/ux/windowshots.mjs 8931 /tmp/shots-before desktop
node tools/ux/windowshots.mjs 8931 /tmp/shots-before phone
# ...make the change, then the same into /tmp/shots-after
node tools/ux/windowshots.mjs 8931 /tmp/shots-after phone bank,shop,skills
```

The fourth argument picks scenes by name; leave it out to take them all. The
scene names include:
- the tabs and dock: `hud`, `bag`, `gear`, `skills`, `combat`, `journal`,
  `settings`, `bag-menu`, `equip-best`, `quickbar-edit`, `autobattle-settings`,
  `objective-picker`, `keyboard`, `export-save`;
- shops and crafting: `bank`, `shop`, `shop-hawker`, `coin-purse`,
  `hawker-stall`, `cooking`, `smelting`, `smithing`, `crafting`, `home`;
- maps, guides and the Codex: `worldmap`, `localmap`, `skillguide`,
  `skillguide-combat`, `lifeskills`, `search`, `search-typed`,
  `monster-codex`, `monster-entry`, `codex-items`, `knowledge-codex`,
  `collection`, `pets`, `bossfinder`, `arena`;
- fights, dialogue and notices: `dialogue`, `target`, `boss`, `xp`,
  `levelup`, `celebration`, `banner`, `notices`, `chat-open`, `photomode`,
  `grave`, `grave-window`;
- gear and progress: `gearcompare`, `mastery`, `improve-gear`, `perks`,
  `life-perks`, `class-perks`.

Desktop is 1440×900 and phone is an iPhone 13 (390×844). The script drives
the game through `window.SS` (`{ game, ui, renderer, movepad, title }`,
exposed in `src/main.js`). Playwright with Chromium must be installed wherever
you run it, since it isn't a dependency of the game.

---

## Art for the interface

- Interface icons are `assets/icons/ui-<name>.webp`, 160px, transparent. Once a
  file with that name exists, `glyphArtHTML('ui-<name>', …)` picks it up with
  no registry change. Other kinds of art (items, skills, creatures) have
  registries kept in step by `tests/render.test.mjs`; see `AGENTS.md`, "Art
  pipeline".
- Painting prompt template:
  > A-Worthy chibi sticker style: <subject>, navy ink outline, white sticker
  > border, pastel colours, 160px, transparent background
- The interface icons still waiting for paintings are listed in
  `docs/HANDOVER.md`, section 0.
