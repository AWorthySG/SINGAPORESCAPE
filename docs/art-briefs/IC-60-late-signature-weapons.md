# IC-60: the Monk's, Priest's and Zealot's second three signature weapons

A-Worthy Adventure (live: https://aworthysg.github.io/SINGAPORESCAPE/) gives the three late classes (Monk, Priest, Zealot) extra
signature weapons dropped by bosses on top of their own (`LATE_SIGS` in `src/data/bossWeapons.js`). Each class now has six; the
first three already have stickers. The nine new ones below use stand-in files for now (a recoloured copy of one of their
class's earlier stickers, hue-shifted). This sheet, **IC-60, 9 pictures**, gives each its own.
When they arrive, overwrite each `assets/icons/item-<id>.webp` (160px, transparent); no code change is needed.

**Deliver as:** `IC-60.png` - **Canvas:** 960 x 960 px - **Grid:** 3 x 3 of 320 px cells (9 used)
**Attach:** the three class heroes (`assets/creatures/hero/{monk,priest,zealot}.webp`), the nine bosses
(`assets/creatures/bosses/<boss>.webp`), the plain base weapons (`assets/icons/item-<base>.webp`) and the class's existing
signature stickers as style references (`assets/icons/item-sig_*_{monk,priest,zealot}.webp`).

## Prompt (copy everything in the box)

```
Create ONE image: a 960 x 960 px sprite sheet, 3 columns x 3 rows of equal 320 x 320 px cells (9 subjects).

SUBJECT: Item icons (inventory stickers) for a cosy RPG set on a stylised Singapore, matching the attached reference stickers: one weapon per cell, centred, filling about 75% of the cell, on a gentle diagonal (pointing up and to the right, grip at the bottom left, as in the references), readable at 32 px. Nine signature weapons: each is the special drop of one boss, made for one job class. Row 1 is the Monk's (knuckles), row 2 the Priest's (orbs), row 3 the Zealot's (censers). The three in each row must read differently from each other and from the attached existing stickers.

STYLE: A-Worthy die-cut sticker style for objects: chunky, rounded, toy-like shapes, thick clean navy ink outlines (#22304A, never black), soft pastel-bright colours, flat colours with gentle cel shading (one shadow tone) and one soft highlight from the top-left, cosy and friendly. Painted like the attached signature weapons, never flat vector clip art and never realistic. These are NOT ascended: no radiant glow or floating light motes (orbs and censers may glow softly from inside).

COSY AND FAMILY-FRIENDLY (strict): no blood, gore, bones, skulls, fangs, red eyes or anything spooky, no real-world religious symbols (no crosses or plus-shaped sparkles, no crescents: a moon is only ever a full round disc, no six-pointed stars, om, dharma wheels, manji or swastikas, ankhs, yin-yang, prayer beads, haloes, lotus emblems, knotwork or runes), no flags, and no letters, numbers or writing.

BACKGROUND: Plain flat pure white background (#FFFFFF), no texture, no shadow on the ground, no vignette. Do NOT add a white sticker border or outline glow: the game adds its own border. Every subject has a continuous navy outline so it can be cut out cleanly.

LAYOUT: An exact grid of equal, invisible cells (no grid lines, no labels, no numbers, no text anywhere). One subject per cell, read left to right, top to bottom, each centred with about 8% empty margin; subjects never touch, overlap or cross into another cell.

CELLS, in reading order. These descriptions are instructions only: never write any of this text, names or numbers in the image.
Cell 1 (row 1, column 1): Crane Colossus's Knuckles (Monk's knuckles, from the Tuas Crane Colossus, a giant harbour crane come to life): a pair of chunky knuckle-dusters of safety-yellow and steel, rivets along the bar, a little hook-and-pulley charm hanging from a short chain, and a knuckle plate shaped like a crane's head and beak in profile (the crane-style stance); a dark-green cloth wrap and a brown belt-leather strap for the Monk.
Cell 2 (row 1, column 2): Shadow Panther's Knuckles (Monk's knuckles, from the Shadow Panther): sleek charcoal-black knuckles with a soft violet sheen, a small friendly panther face on the front plate with gold eyes, four curved paw-pad studs along the striking edge, a ribbon of dark smoke-grey cloth (the leopard style); a dark-green wrap for the Monk.
Cell 3 (row 1, column 3): Timah Drake's Knuckles (Monk's knuckles, from the Bukit Timah Drake, a green forest drake): forest-green scaled knuckles with a ridge of small rounded horn spikes along the top, a little drake head curling round the side as the grip guard, leaf-green and moss tones with a bronze trim (the dragon style); a dark-green wrap and brown leather strap for the Monk.
Cell 4 (row 2, column 1): Drowned Admiral's Sunstone (Priest's orb, from the Drowned Admiral, a sea-grey ghostly admiral): a glowing pale-gold orb held in a cradle of brass shaped like a ship's wheel and two gold epaulette fringes, sea-teal and slate-blue accents, a small anchor charm and a few tiny bubbles rising from it; it shines warm and calming, laying the drowned to rest. White, sky-blue and gold for the Priest.
Cell 5 (row 2, column 2): Kusu Tortoise's Sunstone (Priest's orb, from the Great Kusu Tortoise, the sea turtle that became an island to save two shipwrecked sailors): a warm golden orb set into a cradle shaped like a green tortoise shell with gold hexagon plates, a little turtle head and flippers peeking out round the rim, a curl of white sea-foam at the base; gentle and healing. White, sky-blue and gold for the Priest.
Cell 6 (row 2, column 3): Buaya Putih's Orb (Priest's orb, from Buaya Putih, the sacred White Crocodile): a softly glowing pearl-white orb held in the gentle jaws of a cream-white crocodile head with rounded bumps along its snout (no visible teeth), river-green reeds curling round the stem, a small pale-gold band; serene and protective. White, sky-blue and gold for the Priest.
Cell 7 (row 3, column 1): Rift Tyrant's Ember Chain (Zealot's censer, from the Rift Tyrant, a purple demon of the Shadow Rift): a brass censer on a short chain, its cage of dark plum-purple metal cracked with glowing violet seams that bright orange holy flame pours out of, burning the rift's dark away; small gold sunburst studs on the cap. Charcoal, crimson-orange and gold for the Zealot.
Cell 8 (row 3, column 2): Ghost King's Censer (Zealot's censer, from the Hungry Ghost King, of the Hungry Ghost Festival): a round brass censer like a festival offering burner, its lid pierced with little flame-shaped holes, soft periwinkle-blue smoke curling up and turning to warm orange embers, a few tiny folded gold-paper offerings tucked at the rim, a red silk tassel. Charcoal, crimson-orange and gold for the Zealot.
Cell 9 (row 3, column 3): Molten Golem's Ember Chain (Zealot's censer, from the Molten Golem, a golem of cooling lava rock): a chunky censer carved from dark basalt with glowing orange-red magma cracks, a lava drip frozen on its rim, its chain links made of small rounded rock nuggets, bright flame inside. Charcoal, crimson-orange and gold for the Zealot.
```

## Cells and the files they become

| # | Weapon | Id | Class | Built on | Boss (level) | Today | Repo file |
|---|---|---|---|---|---|---|---|
| 1 | Crane Colossus's Knuckles | `sig_tuas_crane_colossus_monk` | Monk (knuckles) | `celestial_knuckles` | Tuas Crane Colossus (270) | recoloured stand-in | `assets/icons/item-sig_tuas_crane_colossus_monk.webp` |
| 2 | Shadow Panther's Knuckles | `sig_shadow_panther_monk` | Monk (knuckles) | `jade_knuckles` | The Shadow Panther (150) | recoloured stand-in | `assets/icons/item-sig_shadow_panther_monk.webp` |
| 3 | Timah Drake's Knuckles | `sig_timah_drake_monk` | Monk (knuckles) | `orichalcum_knuckles` | Bukit Timah Drake (100) | recoloured stand-in | `assets/icons/item-sig_timah_drake_monk.webp` |
| 4 | Drowned Admiral's Sunstone | `sig_drowned_admiral_priest` | Priest (orb) | `celestial_orb` | The Drowned Admiral (295) | recoloured stand-in | `assets/icons/item-sig_drowned_admiral_priest.webp` |
| 5 | Kusu Tortoise's Sunstone | `sig_kusu_tortoise_priest` | Priest (orb) | `starmetal_orb` | Great Kusu Tortoise (195) | recoloured stand-in | `assets/icons/item-sig_kusu_tortoise_priest.webp` |
| 6 | Buaya Putih's Orb | `sig_buaya_putih_priest` | Priest (orb) | `dragon_orb` | Buaya Putih, the White Crocodile (60) | recoloured stand-in | `assets/icons/item-sig_buaya_putih_priest.webp` |
| 7 | Rift Tyrant's Ember Chain | `sig_rift_tyrant_zealot` | Zealot (censer) | `celestial_censer` | Rift Tyrant (260) | recoloured stand-in | `assets/icons/item-sig_rift_tyrant_zealot.webp` |
| 8 | Ghost King's Censer | `sig_hungry_ghost_king_zealot` | Zealot (censer) | `obsidian_censer` | Hungry Ghost King (88) | recoloured stand-in | `assets/icons/item-sig_hungry_ghost_king_zealot.webp` |
| 9 | Molten Golem's Ember Chain | `sig_molten_golem_zealot` | Zealot (censer) | `orichalcum_censer` | Molten Golem (105) | recoloured stand-in | `assets/icons/item-sig_molten_golem_zealot.webp` |

Each cell is cut out, sized to 160 px and saved as `.webp` (see AGENTS.md, "Art pipeline"). If the sheet comes out cramped, ask
for one weapon at a time with the same STYLE, FAMILY-FRIENDLY and BACKGROUND paragraphs and that cell's description.
