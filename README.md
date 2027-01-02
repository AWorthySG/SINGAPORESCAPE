# A-Worthy Adventure 🇸🇬⚔️

A-Worthy Adventure is an original RPG set in Singapore, Malaysia
and Indonesia. Travel by MRT, learn a trade, develop a combat class, hunt
bosses or raid a town. Choose **2.5D** or **3D** for the same character at
the same location. The camera control beside the minimap switches views.

## Install on iPhone or iPad

Open [Install A-Worthy](https://adventure.a-worthy.com/iphone/) on the device.
Choose **Share → Add to Home Screen**, keep **Open as Web App** on if shown,
then tap **Add**. Open **A-Worthy** and sign in with your usual account.
You can switch between 2.5D and 3D and play with friends.

For offline play, [install A-Worthy Solo](https://adventure-3d.a-worthy.com/iphone/)
separately. Open the Solo icon while connected to Wi-Fi and choose **Download game**.
Solo has its own local character. See [iPhone downloads and saves](mobile/iphone/README.md).

## Install the desktop game

**[Mac with Apple silicon](https://aworthy-adventure-downloads.jeremylimguanfong.workers.dev/#mac)**
or **[Windows x64](https://aworthy-adventure-downloads.jeremylimguanfong.workers.dev/#windows)**.
Launch from Applications or Start. **Play online** uses your existing account
and multiplayer. **Offline solo** includes the world, artwork and both camera
views and uses its own local save. See the [desktop guide](desktop/README.md)
for system requirements, signing information and backup instructions.

## Play online in either view

- [Open 3D](https://adventure.a-worthy.com/?view=3d) or [open 2.5D](https://adventure.a-worthy.com/?view=2d). Both use the same account, progress and inventory.
- Select **Play together** on the title screen or **Shared island** during play. Friends on different cameras can meet in the same channel, team up for a boss or challenge each other in the Arena. See [controls, meeting places and save transfers](docs/hybrid-play.md).

## Play on this device

- **[Play without an account](https://adventure-3d.a-worthy.com/)**. Select
  **Begin adventure** or **Import or back up a save**. This edition saves
  on the device. A character imported from another edition is an independent
  copy. See the [3D guide](docs/3d-adventure.md) for backup instructions.
- **For a saved character**, use the game with an [account service](docs/accounts.md)
  or open the [private local server](docs/3d-adventure.md). A private
  server profile and a live account have separate saves.
- **To try any class**, open [Kampong Glam practice](https://adventure-3d.a-worthy.com/preview-3d/).
  Use Q to choose from 57 classes and P to practise.
- **To inspect artwork or play on one screen**, open the
  [Harbour Gallery](https://adventure-3d.a-worthy.com/gallery-3d/). Choose Local Arena or Local bosses
  on the welcome screen. These modes need no sign-in.

## Serve the standalone modes from source

```bash
npm start
# http://localhost:8080/preview-3d/
# http://localhost:8080/gallery-3d/
```

The browser edition uses the dedicated `--static-3d` build. Account creation,
cloud saves and hosted multiplayer need their corresponding services. See the
[3D guide and packaging notes](docs/3d-adventure.md) for the local launcher,
standalone HTML downloads and the requirements of the hosted version.

## Controls

| Action | How |
|---|---|
| Walk / interact | **Left-click** the world |
| More options | **Right-click** anything |
| Chop / mine / fish | Left-click a tree / rock / fishing spot |
| Fight | Left-click a monster |
| Talk / trade / bank | Left-click an NPC or the bank booth |
| Eat / wield / light | Left-click the item in your inventory |
| Switch panels | **1–5** for Bag, Skills, Combat, Journal and Settings. **6–0** for Gear, Blessings, Stats, Story and Achievements |
| Fight and heal | **G** attacks, **Tab** cycles enemies while focused on the world, **F** uses food or a healing potion, **Z X C V B** use abilities, and **Shift+Z** uses your extra class technique |
| Interact and travel | **E** interacts, **Space** interacts outside an attack, **Shift+Q / J** follows the next quest step, **Shift+E / N** goes to the nearest bank, and **M** opens the map |
| Quick actions | **Shift+G** opens Life skills, **T / Y / U** toggle automation, and **Shift+1–6** run your custom quick bar slots |
| Search and help | **/** or **Ctrl / Cmd + K** searches. **?** opens Keyboard controls |
| Close menus | **Esc** |

---

## World & bestiary

A connected overworld of Singapore-themed zones — **Kampong Glam** (town),
**Bukit Timah** (forest + mine), **MacRitchie Reservoir** (fishing),
**Chinatown** (market), **Sentosa Beach**, and **The Wilderness** (a lawless,
no-safe-healing PvP-style danger zone). The current region shows top-centre.
Press **M** and choose **Find training** to preview a suitable pack. The map
and combat guides show each region’s ordinary monster levels. Boss Finder
lists the separate boss encounters.

[Monsoon Trails](docs/monsoon-trails.md) adds **100 monsters and 30 bosses**
across both map layouts. Its 60 new types of gathering site yield 120 ingredients
for 150 products. Each boss drops a unique crafting relic. The guide lists
all 30 collections, including 124 equipment designs and their fieldwork
versions.

[Lantern Market](docs/lantern-market.md) adds **24 collections** of food,
crafts and equipment. Open **Codex → Compendium → Lantern Market** to
compare the 72 wearable designs with their fieldwork fittings. Select any
illustration to find the item and its ingredients.

[Christmas on Orchard](docs/christmas-on-orchard.md) has **24 presents** to
unwrap in any order. Open **Codex → Compendium → Christmas on Orchard** for
a free Santa hat every class can wear. Collect all 24 ornaments to earn
**Star of Orchard Road**. The guide shows how to wrap your first parcel and
compares all 72 pieces of equipment with their fieldwork versions.

[Orchard Night Parade](docs/orchard-night-parade.md) brings **24 festive
monsters and four bosses** to the island. Start with the Gingercrumb Mouse
in Kampong Glam. Open **Codex → Compendium → Orchard Night Parade** to see
your tree light up, trade lights for Christmas presents and track your
progress towards **Keeper of the Christmas Lights**.

Look for materials such as malachite, winged seraya seeds, screw pine fibres
and pearl grades while gathering. The Resources index shows the harvest that
produces each find. Match two of the same find and choose **Rework gear** from
an item's backpack actions. A fieldwork fitting trades some offence for
defence on weapons, or protection for health on armour. Every class can use
the system.

## Overseas travel

Open **Map → Overseas** or **Combat → Dungeons → Overseas** outside combat.
Choose Malaysia or Indonesia to load a separate playable world. Use the usual
movement and combat controls, gather resources and speak to the local guide
in each town. Complete the local errand to unlock a boss hunt. The country
map shows towns, bosses, monsters and resources. Choose a destination to walk
there. Within 12 tiles of town, choose **Raid** to challenge its stronghold.

These solo trips pause the Singapore world. Use **Map → Return to Singapore**
outside combat to go back to your departure point. The same character keeps
gear, loot, skills and quest progress. Reloading starts in Singapore. Choose
the country again to resume at its last saved position. Each country has its
own respawn point and gravestone.

## Professions and quests

Choose from **57 playable classes**. The Grab PHV Driver starts with **On Duty**,
an always-on car that moves 70% faster than walking. Use **Pick-up** to mark a
foe, then **Drop-off** on that foe within six seconds to spend Fare on a wider
hit. Equip car key fobs and scout leather for this melee class.

Ten neighbourhood professions bring
their own combat resources, skills, weapons and boss signatures. Try a
Kopitiam Barista, MRT Station Controller, Queue Marshal, Durian Seller,
Wedding Emcee, Carpark Attendant, Karung Guni Collector, Event Photographer,
Bubble Tea Barista or Karaoke Host.

The Journal lists one-time rewards for local errands, regional questlines,
trades courses and the twelve chapters of The Shadow Rift. A regional
questline awards coins, class XP and supplies alongside its original
unlock. The main story finale awards 1.8 million coins, class XP, refinement
supplies and three A-Worthy Crests.

## What you can do

- **Combat** — Attack/Strength/Defence/Hitpoints with OSRS-style accuracy and
  max-hit formulas, three attack styles (Accurate/Aggressive/Defensive), auto
  retaliate, hitsplats, overhead health bars, aggressive monsters, loot drops,
  death & respawn.
- **Woodcutting** — chop trees, oaks, willows and rain trees for logs.
- **Mining** — copper, tin, iron, coal, mithril, adamantite & runite (labelled).
- **Fishing** — net spots (anchovy/sardine/trout) and cage spots (lobster/swordfish).
- **Firemaking** — light logs with a tinderbox; walk west to lay a line of fires.
- **Cooking** — cook raw fish on a fire or range (burn chance drops with level).
- **Smithing** — smelt ore into bars at the furnace, then hammer bars into
  weapons and armour at the anvil.
- **Banking, shops & dialogue** — store loot at the Bank of Singapore, buy/sell
  at the general store and the hawker centre, and chat with townsfolk.

All skills use the **real OSRS experience table** (level 99 = 13,034,431 xp) and
the in-game level-up interface fires when you advance.

---

## Project layout

```
index.html            # canvas + HUD shell
serve.mjs             # zero-dependency static server
styles/               # main.css (base) + the December 2026 redesign sheets
                      #   (see docs/DESIGN.md for which sheet styles what)
src/
  config.js           # tuning constants (tile size, tick length, etc.)
  core/               # utils + event bus
  data/               # pure content: items, npcs, objects, shops, dialogue,
                      #   smithing recipes, the world map, skills & the xp curve
  engine/             # camera, input, A* pathfinding
  game/               # systems: world, skills, inventory, equipment, bank,
                      #   player, npc, combat math, skilling, save, Game loop
  render/renderer.js  # draws the world, entities and combat effects
  ui/ui.js            # panels, chat, minimap, tooltips, context menus, modals
tests/                # Node test suites
docs/HANDOVER.md      # the work queue for the next agent (start here)
docs/DESIGN.md        # the interface look and how to restyle an area
tools/ux/             # windowshots.mjs: screenshot every window (design checks)
docs/art-briefs/      # art briefs: prompts, target files and wiring steps
```

### Architecture in one paragraph

`Game` owns all state and runs two clocks: smooth, time-based **movement** every
animation frame, and discrete **game logic** on a fixed 600 ms tick (combat,
gathering, respawns). Content lives in pure `data/` modules with no DOM access,
so it's trivially testable. Systems talk to the UI through a small `EventBus`
(`xp`, `levelup`, `inventory`, `hp`, `chat`, …), keeping rendering and game
logic decoupled.

---

## Painted artwork and live effects

The game uses painted A-Worthy sticker art (`assets/`) with rounded shapes,
two-tone cel shading lit from the top left, warm pastels and navy outlines
(`#22304A`). The world renderer adds soft contact shadows.

| Live effect | Where | How it is drawn |
|---|---|---|
| Festival fireworks | `src/render/festivalfx.js` | Moving particles |
| Lamplight and shade | `src/render/terrainfx.js` | Gradients blended with painted terrain |
| Combat and spell effects | `src/render/renderer.js`, `src/render/juice.js` | Painted impact stickers with live particles, rings and progress bars |

Each of the 23 farm crops has its own three painted growth stages on the same
bed. The second-circle glyphs and charms have distinct marks on their painted
tier frames, and the Monk, Priest and Zealot's later signature weapons have
their own stickers. The Priest and Zealot element impacts, boss cast frame,
Story chapter badges and kingfisher flight are also
painted. Training cages and flying kites use the corresponding species and
kite artwork. The renderer keeps its canvas fallbacks while art loads and in
headless tests.

**Painted in Dec-Batch-16:** every other ground detail (tufts, flowers, leaves,
pebbles, stones, shells, lily pads, reeds, drains, petals and the four
Peranakan tile rugs: `assets/world/detail-*.webp`, `DETAIL_ART` in
`terrainfx.js`); the boss warnings on the ground, cast glows, interrupt badge
and healer beacon, beam and pulse (`assets/fx/fx-hazard-*`, `fx-cast-*`,
`fx-heal-*`, drawn by `src/render/hazardart.js`); the hover, next-foe, aim and
walk-to markers (`assets/icons/ui-*`, `src/render/markerart.js`); the fire,
water, earth, wind, chaos and blood hits (`fx-hit-*`); the eight Light and
Flame spell medallions (`assets/icons/spell-*_strike.webp`); and the Zealot's
censer chain (`assets/fx/censer-*`). The canvas versions stay as the fallback
while each picture loads and in the headless tests.

**The festival decorations are painted now** (December batch 01): 26 stickers
in `assets/world/fest-<name>.webp`, cut at 5x their world size and registered
in `FEST_ART` (`src/render/festivalart.js`), which says where each sits on the
anchor `festivalfx.js` places it by. The code drawings in `festivalart.js`
stay as the stand-ins while a picture loads and in the headless tests; the
twinkle, the glow and the flames' flicker (the painted `fest-flame`,
stretched each frame) animate on top. Sizes are world pixels (1 tile = 32).

| File | Item | Size (w × h) | Anchor |
|---|---|---|---|
| `fest-diya` | Clay oil lamp, spout to the right with the wick on it, painted rim | 25 × 15 | foot |
| `fest-pelita` | Bamboo stake with segment rings, small green tin cup with a gold lip | 16 × 40 | foot of the stake |
| `fest-pole-<red\|gold\|green\|orange>` | Bamboo pole for the strings, coloured knob on top | 12 × 48 | foot |
| `fest-lantern-<red\|orange\|pink\|yellow\|teal>` | Round ribbed paper lantern, gold caps, tassel, lit from inside | 17 × 24 | top of its cord |
| `fest-bulb-<colour>` | Rounded string-light bulb in a grey socket, white glint. Colours: red, green, yellow, blue (Christmas); orange, yellow, pink (Deepavali); green, yellow (Hari Raya); gold, cream (New Year) | 10 × 12 | socket |
| `fest-ketupat` | Woven ketupat diamond, gold with green weave, two ribbon tails | 12 × 17 | top |
| `fest-flag-<red\|white>` | Bunting pennant (narrowed where its string runs away from us) | 10 × 11 | top edge |
| `fest-kolam`, `fest-kolam-2`, `fest-kolam-3` | Kolam seen from above, squashed to lie flat: one design for each of the plaza's three spots | 56 × 36 | centre |
| `fest-flame` | Teardrop flame on the lamps' wicks | 8 × 11 | base |

### The six job send-up classes: painted, with a few gaps

The Social Influencer, Financial Advisor, Property Agent, Middle Manager,
Startup Founder and Personal Trainer have painted art: the owner's December 2026
delivery, made in ChatGPT from the briefs. It replaced the stand-ins file for file:
- **Heroes:** the portrait and the front and back bodies. The six fallback rig
  layers are cut from the portrait.
- **Weapons:** bronze, the A-Worthy one and the seven signatures are painted. The
  twelve other metals are recolours of the bronze painting, in the tier colours
  of the painted woks.
- **Gear, ability and spell icons:** painted.

A repaint can still close these gaps with the briefs (same file names, sizes and grips):
- Most heroes kept the stand-ins' outfits; the Founder's hoodie is still black.
  Repainted later in December: the Advisor in its own green suit (collar,
  rising-chart pin, gold buttons, a belted back), the Influencer in a bubblegum
  pink cropped hoodie with a ring-light hair clip, and the Middle Manager in a
  slate-blue shirt with a lanyard pass and a pen in the pocket.
- Most signature weapons differ from the A-Worthy one only by the colour of
  their gems. The briefs' boss motifs (scales, a mane, pearls, tentacles) are missing.
- The ability and spell icons are round medallions. The older job classes' are
  free-standing stickers.

Each class's brief has the full cell tables, copy-paste prompts and wiring checks.

**What good looks like:** a Baby A-Worthling exactly like the other heroes.
- Same cream capsule body, navy forehead cross, rosy cheeks, navy ink outline
  (`#22304A`), white die-cut sticker border and soft watercolour shading.
- Only the outfit and props tell the job apart.
- The humour is affectionate and about the job's habits. Never a real person,
  brand, app, bank, agency or logo.
- No lettering apart from the few marks a brief names.
- Weapons are 160 px stickers whose grip sits where the stand-in's does.

| Class | Hero | Weapon (every metal tier, plus a gold A-Worthy one) | Brief |
|---|---|---|---|
| Social Influencer | Bubblegum-pink cropped hoodie, heart patch, tiny ring-light hair clip | Selfie stick: rubber grip, telescopic pole, ring light round a phone with a heart on screen | [PRF-2](docs/art-briefs/PRF-2-influencer-and-advisor.md) |
| Financial Advisor | Money-green waistcoat over a crisp shirt, gold lapel pin with a rising line, slicked side parting | Premium calculator: chunky keys, a pink "=" key, a screen with a rising line | [PRF-2](docs/art-briefs/PRF-2-influencer-and-advisor.md) |
| Property Agent | Butter-yellow blazer, white shirt, navy tie, red lanyard with a blank agent card, tiny red house pin | Open House signboard on a pole: cream board with a little red house, a pink "Open House Sunday" sticker curling off one corner (no lettering) | [PRF-3](docs/art-briefs/PRF-3-property-agent-and-middle-manager.md) |
| Middle Manager | Slate-blue shirt with rolled sleeves, lanyard with a blank pass, pen in the pocket, neat side quiff | Laser pointer: a pen-shaped tube with a clip and a red button, a thin red beam to a bright dot | [PRF-3](docs/art-briefs/PRF-3-property-agent-and-middle-manager.md) |
| Startup Founder | Charcoal zip hoodie over a yellow tee, hexagon lightning-bolt sticker on the chest, a little curl of hair | Open laptop seen from behind its lid, covered in stickers (hexagon bolt, heart, star, "</>", round "AI") | [PRF-4](docs/art-briefs/PRF-4-startup-founder-and-personal-trainer.md) |
| Personal Trainer | Bright orange gym polo with white piping, stopwatch on a lanyard, sweatband, neat quiff | Kettlebell: round bell, thick handle loop, flat base, small "16" plate | [PRF-4](docs/art-briefs/PRF-4-startup-founder-and-personal-trainer.md) |

**Each brief also covers:**
- the mascot front and back;
- the six rig layers;
- the boss signature weapons and the class gear;
- the four ability icons (and the Advisor's and Manager's four spell icons).

The briefs' zips (brief, prompts, reference images and the current stand-ins)
were handed to the owner. Rebuild one from the brief and `assets/` if it is
needed again.

---

## Tests

The combat math, XP curve, pathfinding, inventory/bank logic, and a full
headless boot-and-play integration (walk to a tree → chop logs, fight, save &
load) are covered by Node's built-in test runner:

```bash
npm test
```

---

## Why original code?

People often ask "why not just clone `runelite/runelite` or `runejs/server`?"
Those are each **one half** of RuneScape bolted onto Jagex's servers/content:

- **RuneLite** is a *client* — it renders the official game and needs Jagex's
  live servers + game cache; on its own it plays nothing.
- **RuneJS** is a *server emulator* — it still needs a compatible client **and**
  Jagex's proprietary game cache (all the art/maps/items) to show anything.

Both depend on Jagex's copyrighted cache, so neither yields a runnable game you
can own. A-Worthy Adventure instead reimplements the *mechanics* with original code
and art, so it actually runs standalone and is yours to modify.

---

## License

MIT (see `package.json`). Original work; not affiliated with or endorsed by
Jagex Ltd. "RuneScape" is a trademark of Jagex Ltd, used here only to describe
the genre this game is inspired by.
