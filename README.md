# A-Worthy Adventure 🇸🇬⚔️

A self-contained, browser-based **RuneScape-style RPG** with a light Singapore
theme. Tile world, click-to-move pathfinding, the authentic Old School RuneScape
XP curve, gatherable skills, turn-based combat on a 0.6s game tick, a 28-slot
inventory, worn equipment, banking, shops, NPC dialogue, and a classic tabbed
HUD with a live minimap — all in **vanilla JavaScript with zero dependencies**.

> This is an **original game inspired by** RuneScape's mechanics. It contains no
> Jagex code, assets, or content, runs entirely offline, and requires no servers
> or accounts. (See [Why not just clone RuneScape?](#why-original-code))

---

## Play it

You need any local web server (ES modules don't load over `file://`). The repo
ships a tiny zero-dependency server:

```bash
npm start          # or: node serve.mjs
# then open http://localhost:8080
```

Any static server works just as well, e.g.:

```bash
python3 -m http.server 8080
npx serve .
```

Your character **auto-saves to the browser** (localStorage) every ~30 seconds
and on key actions, so you can close the tab and pick up where you left off.

## Deploy (live)

It's a static site, so any static host works. This repo ships a GitHub Actions
workflow (`.github/workflows/deploy.yml`) that runs the tests and publishes to
**GitHub Pages** on every push to `main`:

1. Merge changes into `main`.
2. In **Settings → Pages**, set **Source: GitHub Actions** (one-time).
3. The site goes live at `https://<owner>.github.io/SINGAPORESCAPE/`.

One-command alternatives: `npx vercel`, drag the folder onto
[netlify drop](https://app.netlify.com/drop), or Cloudflare Pages (framework
"None", output dir `/`).

---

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
| Fight and heal | **G** attacks, **Tab** cycles enemies while focused on the world, **F** uses food or a healing potion, and **Z X C V B** use abilities |
| Interact and travel | **E / Space** interacts, **Shift+Q / J** follows the next quest step, **Shift+E / N** goes to the nearest bank, and **M** opens the map |
| Quick actions | **Shift+G** opens Life skills, **T / Y / U** toggle automation, and **Shift+1–6** run your custom quick bar slots |
| Search and help | **/** or **Ctrl / Cmd + K** searches. **?** opens Keyboard controls |
| Close menus | **Esc** |

---

## World & bestiary

A connected overworld of Singapore-themed zones — **Kampong Glam** (town),
**Bukit Timah** (forest + mine), **MacRitchie Reservoir** (fishing),
**Chinatown** (market), **Sentosa Beach**, and **The Wilderness** (a lawless,
no-safe-healing PvP-style danger zone). The current region shows top-centre.
A **169-monster bestiary** (archetype creatures scaled across the zones) plus
**15 unique bosses** (e.g. The Boar King, The Merlion, the Wilderness Warlord)
with their own loot. Gathering nodes are labelled so you can tell an oak from a
willow, or a net spot from a cage spot, at a glance.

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
styles/main.css       # RuneScape-flavoured UI styling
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
```

### Architecture in one paragraph

`Game` owns all state and runs two clocks: smooth, time-based **movement** every
animation frame, and discrete **game logic** on a fixed 600 ms tick (combat,
gathering, respawns). Content lives in pure `data/` modules with no DOM access,
so it's trivially testable. Systems talk to the UI through a small `EventBus`
(`xp`, `levelup`, `inventory`, `hp`, `chat`, …), keeping rendering and game
logic decoupled.

---

## Art still drawn in code

Most of the world uses painted A-Worthy sticker art (`assets/`). A few things
are still drawn in canvas code. Each one imitates the style: chunky rounded
shapes, two-tone cel shading lit from the top left, warm pastels, a navy ink
line (`#22304A`, about 2% of the object's size) round the silhouette, and a
soft navy contact shadow. In the world, painted objects have no white
die-cut edge. They are matched as closely as code allows, but painted art
would be better.

| What | Where | Notes |
|---|---|---|
| Festival decorations | `src/render/festivalart.js` (pictures), `src/render/festivalfx.js` (placement) | Baked once into bitmaps; flames, twinkle and glow animate on top |
| Festival fireworks | `src/render/festivalfx.js` (`drawSky`) | Particles; fine as code |
| Ground details (tufts, pebbles, shells, lily pads, reeds, drains, petals) | `src/render/terrainfx.js` (`drawDetail`) | Baked into the terrain chunks |
| Kampong cats, and the bird fallbacks while art loads | `src/render/ambient.js` | `drawCat`, `drawBirdShape`, `drawWings` |
| Combat and spell effects | `src/render/renderer.js`, `src/render/juice.js` | Particles and rings; fine as code |

(Campfires and farm patches used to be procedural; they now have painted
frames, `assets/world/obj-fire-*` and `obj-farm_patch-*`.)

**The ideal fix for the festival decorations is one painted sticker sheet.**
Paint these items on white, cut each to `assets/world/fest-<name>.webp` (about
5x the world size below, like the other world objects) with the white backing
removed, register them like `WORLD_ART` and
draw them in `festivalart.js` in place of the code shapes. The anchor is where
the picture hangs from the string, or where it stands on the ground. Sizes are
world pixels (1 tile = 32).

| File | Item | Size (w × h) | Anchor |
|---|---|---|---|
| `fest-diya` | Clay oil lamp, spout to the right with the wick on it, painted rim | 25 × 15 | foot |
| `fest-pelita` | Bamboo stake with segment rings, small green tin cup with a gold lip | 16 × 40 | foot of the stake |
| `fest-pole-<red\|gold\|green\|orange>` | Bamboo pole for the strings, coloured knob on top | 12 × 48 | foot |
| `fest-lantern-<red\|orange\|pink\|yellow\|teal>` | Round ribbed paper lantern, gold caps, tassel, lit from inside | 17 × 24 | top of its cord |
| `fest-bulb-<colour>` | Rounded string-light bulb in a grey socket, white glint. Colours: red, green, yellow, blue (Christmas); orange, yellow, pink (Deepavali); green, yellow (Hari Raya); gold, cream (New Year) | 10 × 12 | socket |
| `fest-ketupat` | Woven ketupat diamond, gold with green weave, two ribbon tails | 12 × 17 | top |
| `fest-flag-<red\|white>` | Bunting pennant | 10 × 11 | top edge |
| `fest-kolam` | Kolam seen from above and squashed to 62% height (lies flat) | 56 × 36 | centre |
| `fest-flame` (optional) | Teardrop flame with a white-hot heart; may stay in code so it can flicker | 8 × 11 | base |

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
