# Art still needed (December 2026, part 4)

A check of the whole game on 9 December, after part 3 was installed, found
everything else with its own art:

- every item has its own sticker, with no borrowed or recoloured icons and
  no two icon files the same;
- every world object, townsperson, boss, class hero, mascot, skill, prayer,
  spell and ability has its own picture;
- every monster family and every boss has its moving parts.

Two things are left:

1. **15 variant monsters wear their base species' painting**, only bigger.
   For example, the Dusktail Civet is drawn as the Banded Palm Civet. Each
   was written as a creature of its own, with its own attack, so each needs
   its own painting (MO-1) and moving parts (RS-290 to RS-304).
2. **Ranked monsters look exactly like their base.** About 770 monsters
   share their family's painting: Young, Wild, Feral, Elder, Dire, Ancient,
   Mythic, Primordial, Eternal, Celestial and Divine forms. A Dire Rat looks
   like a Young Rat. Painting 770 creatures isn't sensible, so RK-1 gives
   each rank a small badge to show beside the monster.

| Sheet | What | Pictures |
|---|---|---|
| [MO-1](#mo-1-the-15-variant-monsters-15) | The 15 variant monsters | 15 |
| [RS-290 to RS-304](#rs-290-to-rs-304-their-moving-parts-15-sheets) | Their moving parts | 15 sheets |
| [RK-1](#rk-1-monster-rank-badges-11) | Monster rank badges | 11 |

---

## Shared rules (already inside every prompt below)

```
STYLE: A-Worthy die-cut sticker style: cute chibi proportions, thick clean navy ink outlines (#22304A, never black), soft pastel-bright colours, gentle cel shading with one soft highlight from the top-left, painted exactly like the attached references, never flat vector clip art and never realistic.

COSY AND FAMILY-FRIENDLY (strict): friendly even when fierce, no blood, gore, bones, skulls, visible sharp teeth or fangs, red eyes or anything spooky, no real-world religious symbols, no flags, no brands or logos, and no letters, numbers or writing anywhere.

BACKGROUND: Plain flat pure white background (#FFFFFF), no texture, no ground shadow, no vignette. Do NOT add a white sticker border or outline glow: the game adds its own. Every subject has its own continuous navy outline so it can be cut out cleanly.

LAYOUT: An exact grid of equal, invisible cells (no grid lines, no labels, no numbers, no text anywhere). One subject per cell, centred, about 8% empty margin, never touching another cell. These cell descriptions are instructions only: never write any of them in the image.
```

---

## MO-1: the 15 variant monsters (15)

**Attach:** the base species each one is a variant of, so the new ones
clearly belong to the same family but look different:
`assets/creatures/species/banded_palm_civet.webp`,
`mangrove_fiddler_shrimp.webp`, `mosaic_shield_bug.webp`,
`scarlet_darter.webp`, `copperback_horseshoe.webp`,
`rainwindow_spirit.webp`, `tideline_terrapin.webp`,
`saltglass_tern.webp`, `needlewing_moth.webp`,
`canopy_lantern_beetle.webp`, `drumroot_pangolin.webp`,
`starlit_quill.webp`, `bronze_pistol_shrimp.webp`,
`longfin_reef_squid.webp` and `malayan_flying_frog.webp`. Attach as many as
the tool allows.

```
Create ONE image: a 1536 x 1024 px creature sheet, 5 columns x 3 rows of equal cells (15 creatures).
SUBJECT: Monsters for a cosy RPG set on a stylised Singapore. Each is a fiercer, rarer cousin of one of the attached creatures: the same kind of animal and body shape, but with its own colours and markings so nobody could mistake one for the other. Each stands or floats on an invisible ground line near the bottom of its cell, seen side-on three-quarter and facing right, unless its cell says otherwise.
[paste the STYLE, COSY, BACKGROUND and LAYOUT paragraphs]
CELLS, in reading order:
1 Dusktail Civet: a palm civet with a dusk-purple coat and soft darker bands, a long smoky tail ending in a golden tip, bright amber night eyes, crouched low ready to spring.
2 Violet Snapper Shrimp: a violet shrimp with one huge raised snapping claw and a little arc of water droplets beside it.
3 Orchard Stinkguard: a round shield bug with a leaf-green and ripe-orange striped shell, two tiny pale-green puffs of warning scent rising from its back.
4 Emberwing Darter: a dragonfly with glowing ember-orange to deep coral wings and a golden body, hovering mid-dart.
5 Reef Plateback: a horseshoe crab whose plated shell is crusted with little teal corals and sand-coloured barnacles.
6 Thunderwindow Spirit: a storm-blue raindrop spirit with a small friendly lightning spark crackling over its head and bright yellow eyes, floating.
7 Breakwater Shellback: a terrapin with a shell of stacked grey breakwater stones dotted with barnacles, and sea-green skin.
8 Galecrest Tern: a white-and-grey tern with a swept-back, windblown crest and teal wingtips, wings half open in a gust.
9 Pineveil Moth: a moth facing the viewer, wings either side: deep pine-green wings with veil-like pale translucent edges and needle-fine stripes.
10 Goldshell Lantern Beetle: a beetle with a gleaming gold carapace, warm amber light glowing through the seams, wing cases slightly open.
11 Ironroot Pangolin: a pangolin with iron-grey scales traced with rust-brown root-like patterns, its sturdy tail raised to drum.
12 Astral Quill: a floating feather of deep night blue dusted with tiny stars, its tip glowing soft white.
13 Knobclaw Pistol Shrimp: a chunky coral-orange shrimp with one knobbly, oversized snapping claw.
14 Dusky Reef Squid: a dusky plum-brown reef squid with lighter cream spots and long fins, its mantle a shade darker at the top.
15 Amberfoot Glider: a leaf-green tree frog with gold speckles and wide amber-orange webbed feet spread out to glide.
```

**Files:** cut each creature out to
`assets/creatures/species/<id>.webp` (256 px, run through
`tools/unify_creatures.py`), using the monster's id: `dusktail_civet`,
`violet_snapper_shrimp`, `orchard_stinkguard`, `emberwing_darter`,
`reef_plateback`, `thunderwindow_spirit`, `breakwater_shellback`,
`galecrest_tern`, `pineveil_moth`, `goldshell_lantern_beetle`,
`ironroot_pangolin`, `astral_quill`, `knobclaw_pistol_shrimp`,
`dusky_reef_squid`, `amberfoot_glider`.

**Wiring:** each of these monsters keeps its `family`, which the bestiary
and loot read. Give each an art family of its own instead:

- add `artFamily: '<id>'` to the monster in `src/data/npcs.js`;
- have the sprite lookups use `def.artFamily || def.family`
  (`speciesFile` and the rig lookup in `sprites.js`);
- add the ids to `SPECIES_ART`.

The render tests keep `SPECIES_ART` in step with the files.

---

## RS-290 to RS-304: their moving parts (15 sheets)

One parts sheet per monster, using the parts template, body plans and grids
in [ART-DEC2, RS-275 to RS-289](ART-DEC2-remaining-art.md#rs-275-to-rs-289-moving-parts-for-15-newer-monsters).
Paste that template, fill it in from the row below, and attach **the new
MO-1 painting** of that monster plus the two format references.

| Sheet | Id (file names) | Name and look | Plan | Facing | Format reference |
|---|---|---|---|---|---|
| RS-290 | `dusktail_civet` | Dusktail Civet: dusk-purple civet with a smoky gold-tipped tail, crouched to spring | QUAD | side-on three-quarter, facing right | `banded_palm_civet_body`, `banded_palm_civet_head` |
| RS-291 | `violet_snapper_shrimp` | Violet Snapper Shrimp: violet shrimp, one huge snapping claw | CRAWL | side-on three-quarter, facing right | `mangrove_fiddler_shrimp_body`, `mangrove_fiddler_shrimp_claw` |
| RS-292 | `orchard_stinkguard` | Orchard Stinkguard: leaf-green and orange striped shield bug | BUG | three-quarter, facing right | `mosaic_shield_bug_body`, `mosaic_shield_bug_head` |
| RS-293 | `emberwing_darter` | Emberwing Darter: dragonfly with ember-orange wings | FLIER | three-quarter, facing right | `scarlet_darter_body`, `scarlet_darter_wing_near` |
| RS-294 | `reef_plateback` | Reef Plateback: coral-crusted horseshoe crab | CRAWL | three-quarter, facing right | `copperback_horseshoe_body`, `copperback_horseshoe_tail` |
| RS-295 | `thunderwindow_spirit` | Thunderwindow Spirit: storm-blue raindrop spirit with a lightning spark | WISP | facing right | `rainwindow_spirit_body`, `rainwindow_spirit_face` |
| RS-296 | `breakwater_shellback` | Breakwater Shellback: terrapin with a breakwater-stone shell | TURTLE | side-on three-quarter, facing right | `tideline_terrapin_body`, `tideline_terrapin_head` |
| RS-297 | `galecrest_tern` | Galecrest Tern: windblown-crested tern with teal wingtips | FLIER | three-quarter, facing right | `saltglass_tern_body`, `saltglass_tern_wing_near` |
| RS-298 | `pineveil_moth` | Pineveil Moth: pine-green moth with veil-like wing edges | FLIER | facing the viewer, wings either side | `needlewing_moth_body`, `needlewing_moth_wing_near` |
| RS-299 | `goldshell_lantern_beetle` | Goldshell Lantern Beetle: gold carapace glowing amber at the seams | FLIER | three-quarter, facing right, wing cases open | `canopy_lantern_beetle_body`, `canopy_lantern_beetle_wing_near` |
| RS-300 | `ironroot_pangolin` | Ironroot Pangolin: iron-grey pangolin with rust root patterns | QUAD | side-on three-quarter, facing right | `drumroot_pangolin_body`, `drumroot_pangolin_tail` |
| RS-301 | `astral_quill` | Astral Quill: starry night-blue feather with a glowing tip | WISP | facing right | `starlit_quill_body`, `starlit_quill_lower` |
| RS-302 | `knobclaw_pistol_shrimp` | Knobclaw Pistol Shrimp: coral-orange shrimp with a knobbly claw | CRAWL | side-on three-quarter, facing right | `bronze_pistol_shrimp_body`, `bronze_pistol_shrimp_claw` |
| RS-303 | `dusky_reef_squid` | Dusky Reef Squid: plum-brown squid with cream spots | SQUID | three-quarter, facing right | `longfin_reef_squid_body`, `longfin_reef_squid_lower` |
| RS-304 | `amberfoot_glider` | Amberfoot Glider: green tree frog with amber webbed feet | FROG | three-quarter, facing right | `malayan_flying_frog_body`, `malayan_flying_frog_head` |

The format references are in `assets/creatures/species/rig/<name>.webp`.
Please include a `RIG-LAYERS.json` with the sheets, as before.

**Files:** each part becomes
`assets/creatures/species/rig/<id>_<part>.webp`, keeping its full frame.

**Wiring:** a `RIG_DATA` entry per monster in `src/render/creatureRigs.js`,
exactly as ART-DEC2 describes (the plan, `kind: 'species'`, fit, ground,
order and pivots).

---

## RK-1: monster rank badges (11)

**Attach:** `assets/icons/icon-legend-ribbon.webp` and two or three other
`assets/icons/icon-*.webp` badges, for the badge style.

```
Create ONE image: a 1536 x 1024 px badge sheet, 6 columns x 2 rows of equal 256 x 256 px cells. Use the first 11 cells (reading order) and leave the last one empty white.
SUBJECT: Small round rank badges for the monsters of a cosy RPG: each a chunky round enamel badge with a navy rim and one simple picture in the middle, readable at 20 px. Each badge has its own clear colour, so the ranks can be told apart by colour alone. No letters, numbers or writing.
[paste the STYLE, COSY, BACKGROUND and LAYOUT paragraphs]
CELLS, in reading order:
1 Young: a pale-green badge with a tiny two-leaf sprout.
2 Wild: a grass-green badge with a curling wild leaf.
3 Feral: a warm-orange badge with a paw print with little tufts.
4 Elder: a silver-grey badge with a crescent moon.
5 Dire: a deep-indigo badge with a small storm cloud.
6 Ancient: an amber badge with a spiral fossil shell.
7 Mythic: a gold badge with a five-point star in a laurel ring.
8 Primordial: a violet badge with a glowing crystal.
9 Eternal: a teal badge with an hourglass of light.
10 Celestial: a night-blue badge with a little cluster of stars.
11 Divine: a white-and-gold badge with a soft radiant sunburst.
```

**Files:** `assets/icons/rank-<rank>.webp` at 128 px: `rank-young`,
`rank-wild`, `rank-feral`, `rank-elder`, `rank-dire`, `rank-ancient`,
`rank-mythic`, `rank-primordial`, `rank-eternal`, `rank-celestial`,
`rank-divine`.

**Wiring (code, after the art arrives):**

- Work out a monster's rank from its name prefix. `RANKS` and
  `ENDGAME_RANKS` in `src/data/npcs.js` already name them.
- Show the badge before its name in the hover line, the target frame and the
  Codex.
- Optionally show it as a tiny marker above its head, beside the health bar.
