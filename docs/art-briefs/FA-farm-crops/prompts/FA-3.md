# FA-3: farm patches by crop: Hempedu bumi, Butterfly pea, Rambutan, Ginseng

**Deliver as:** `FA-3.png` - **Canvas:** 960 x 1280 px - **Grid:** 3 x 4 of 320 px cells (12 used)
**Layout guide:** `reference/layouts/FA-3-layout.png`
**Attach:** `reference/base/sheet-base-template-3x4.png` (the bare bed in every cell, to paint on), `reference/base/farm-patch-stages-today.png`, `reference/crops/item-hempedu_bumi.png`, `item-hempedu_bumi_seed.png`, `reference/crops/item-butterfly_pea.png`, `item-butterfly_pea_seed.png`, `reference/crops/item-rambutan.png`, `item-rambutan_seed.png`, `reference/crops/item-ginseng.png`, `item-ginseng_seed.png`, `reference/in-game/kranji-farm-closeup.png`, the finished FA-1 sheet if you have it (the same bed and plant scale).

## The crops on this sheet

| Row | Crop | Farming level | Colour | What it looks like | Tree crown may rise above the frame |
|---|---|---|---|---|---|
| 1 | Hempedu bumi (`hempedu_bumi`) | 46 | `#5A9A4A` | Hempedu bumi: slender, branching upright herbs thick with small lance-shaped leaves (#5A9A4A), dotted with tiny white flowers with purple spots. | no |
| 2 | Butterfly pea (`butterfly_pea`) | 54 | `#3A5AD8` | Butterfly pea: a twining vine on a low bamboo trellis, small oval leaflets and deep blue flowers (#3A5AD8) with white-and-yellow centres. | no |
| 3 | Rambutan (`rambutan`) | 60 | `#E0402A` | Rambutan: one small fruit tree with glossy oblong leaves, hung with clusters of red fruit (#E0402A) covered in soft hair-like spines. | yes |
| 4 | Ginseng (`ginseng`) | 70 | `#E0C080` | Ginseng: low plants with whorls of hand-shaped leaves (five toothed leaflets) and a bright red berry cluster in the middle; pale golden-tan forked roots (#E0C080). | no |

## Prompt (copy everything in the box)

```
Create ONE image: a 960 x 1280 px sprite sheet, 3 columns x 4 rows of equal 320 x 320 px cells (12 subjects).

SUBJECT: farm patch pictures for a cosy Singapore RPG, one crop to a row, showing what each seed grows into. Crops on this sheet: Hempedu bumi, Butterfly pea, Rambutan, Ginseng. ATTACH reference/base/sheet-base-template-3x4.png, reference/base/farm-patch-stages-today.png, reference/layouts/FA-3-layout.png and these item and seed icons: reference/crops/item-hempedu_bumi.png and item-hempedu_bumi_seed.png, reference/crops/item-butterfly_pea.png and item-butterfly_pea_seed.png, reference/crops/item-rambutan.png and item-rambutan_seed.png, reference/crops/item-ginseng.png and item-ginseng_seed.png.

ANCHOR (strict): every cell holds the SAME wooden raised farm bed, identical in size and place: the existing bare patch (reference/base/obj-farm_patch-0--the-base-to-build-on.png); best of all, start from reference/base/sheet-base-template-3x4.png, which already has the bed in every cell at the exact size and place, and paint the plants onto it. In each 320 px cell the bed is centred, 268 px wide (26 px clear at each side), the foot of its front corner post on a ground line 26 px above the bottom of the cell (y=294). Plants grow out of the soil inside the boards and stay inside the bed's own picture frame (268 x 231 px, from y=63 to y=294); leaves may overhang the boards a little. Only the small fruit trees and the torch ginger may let their crown rise above that frame, up to 26 px below the top of the cell and no higher. Nothing crosses into another cell.

GROWTH (strict): each ROW is ONE crop in the same bed, left to right: GROWING (young plants about a third of full height, already clearly that crop's leaf shape; no flowers or fruit), NEARLY GROWN (about two-thirds of full height, fuller, buds or small green fruit, no ripe colour yet) and RIPE (full size, the produce or flowers in their full colour, matching the crop's item icon, plainly ready to harvest, with one small soft glint). Keep the plants in the same spots in all three cells so the crop visibly grows in place: small, then medium, then full.

STYLE: A-Worthy world objects, exactly like the attached patch pictures (reference/base/) and reference/style/: the game's gentle top-down three-quarter view (the camera looks down at about 45 degrees), chunky rounded toy-like shapes, bold simple forms that still read when shrunk to about 42 px wide on the map, a navy ink outline (#22304A, never black), pastel but saturated colours, flat colour with gentle two-tone cel shading and one soft highlight from the top-left, cute and cosy. Keep the wooden bed and its soil painted exactly as in the existing pictures; only the plants are new. Real-plant accuracy for the Singapore crops (drawn cute and chunky); a fantasy-but-plausible plant for the mythical ones. Endgame crops (Farming 100 and up) may glow or sparkle a little, in keeping with their item icons; earlier crops never glow.

COSY AND FAMILY-FRIENDLY (strict): no weapons, blood, bones, skulls or graves; no real-world religious symbols (no crosses or plus-shaped sparkles, no crescents: a moon is always a full round disc, no six-pointed stars, om, dharma wheels, manji or swastikas, ankhs, yin-yang, haloes, lotus emblems, idols or temples); the lotus and orchid crops are living plants, never flat symmetrical emblems; no real writing, letters, numbers or logos anywhere, no plant tags with writing. Stars and twinkles are always five-pointed or soft round glints.

BACKGROUND: Transparent (PNG with alpha). If your tool cannot do transparency, use flat pure magenta (#FF00FF), NEVER white: the snow lotus and moon orchid are near-white and the endgame crops glow, so white could not be cut away. No ground beyond the bed, no cast shadow (the game draws its own soft shadow), no vignette, no white sticker border (world objects have none).

LAYOUT: an exact grid of equal, invisible cells (no grid lines, no labels, no numbers, no text anywhere), read left to right, top to bottom. Column 1 is GROWING, column 2 NEARLY GROWN, column 3 RIPE.

CELLS, in reading order. These descriptions are instructions only: never write any of this text, names or numbers in the image.
Cell 1 (row 1, column 1): Hempedu bumi (Farming level 46), GROWING: tiny hempedu bumi seedlings in the 3 x 3 spots, slim square stems with pairs of narrow pointed leaves. The crop: Hempedu bumi: slender, branching upright herbs thick with small lance-shaped leaves (#5A9A4A), dotted with tiny white flowers with purple spots.
Cell 2 (row 1, column 2): The same bed and the same hempedu bumi plants as the cell to its left, now NEARLY GROWN: slender upright herbs with pairs of lance-shaped leaves, starting to branch.
Cell 3 (row 1, column 3): The same bed and the same hempedu bumi plants as the cell to its left, now RIPE: bushy clumps of slender branching stems thick with small lance-shaped mid-green leaves (#5A9A4A), dotted with tiny white flowers with purple spots, like the leafy bunch of the item icon.
Cell 4 (row 2, column 1): Butterfly pea (Farming level 54), GROWING: a low bamboo trellis (two short hoops or a little A-frame, the same in all three pictures) with small butterfly pea vines and oval leaflets at its foot. The crop: Butterfly pea: a twining vine on a low bamboo trellis, small oval leaflets and deep blue flowers (#3A5AD8) with white-and-yellow centres.
Cell 5 (row 2, column 2): The same bed and the same butterfly pea plants as the cell to its left, now NEARLY GROWN: vines twining halfway up the trellis, leaves fuller, a few closed green buds.
Cell 6 (row 2, column 3): The same bed and the same butterfly pea plants as the cell to its left, now RIPE: the trellis covered with leafy vines and many deep blue butterfly pea flowers (#3A5AD8) with small white-and-yellow centres, like the item icon.
Cell 7 (row 3, column 1): Rambutan (Farming level 60), GROWING: one young rambutan sapling in the middle of the bed: a slim trunk and a small round crown of glossy oblong leaves. The crop: Rambutan: one small fruit tree with glossy oblong leaves, hung with clusters of red fruit (#E0402A) covered in soft hair-like spines.
Cell 8 (row 3, column 2): The same bed and the same rambutan plants as the cell to its left, now NEARLY GROWN: the same tree grown bigger, a rounder leafy crown with a few clusters of small green fruits.
Cell 9 (row 3, column 3): The same bed and the same rambutan plants as the cell to its left, now RIPE: the full small tree hung with clusters of bright red rambutans (#E0402A) covered in soft hair-like spines, a few with yellow-green tips, like the item icon.
Cell 10 (row 4, column 1): Ginseng (Farming level 70), GROWING: small ginseng seedlings in the 3 x 3 spots, each one small leaf of three to five toothed leaflets on a slim stem. The crop: Ginseng: low plants with whorls of hand-shaped leaves (five toothed leaflets) and a bright red berry cluster in the middle; pale golden-tan forked roots (#E0C080).
Cell 11 (row 4, column 2): The same bed and the same ginseng plants as the cell to its left, now NEARLY GROWN: ginseng plants with whorls of hand-shaped leaves of five toothed leaflets, a small green berry cluster forming in the middle.
Cell 12 (row 4, column 3): The same bed and the same ginseng plants as the cell to its left, now RIPE: full ginseng plants with whorls of five-leaflet leaves and a bright red berry cluster at the centre of each; pale golden-tan ginseng roots (#E0C080), forked like little legs, peeking out of the loosened soil, like the item icon.
```

## Cells and the files they become

| # | Picture | Shown in the game | Repo file |
|---|---|---|---|
| 1 | Hempedu bumi: growing | stage 2, from 15% to 50% grown | `assets/world/obj-farm_patch-hempedu_bumi-2.webp` |
| 2 | Hempedu bumi: nearly grown | stage 3, from 50% to just before ripe | `assets/world/obj-farm_patch-hempedu_bumi-3.webp` |
| 3 | Hempedu bumi: ripe | stage 4, ready to harvest | `assets/world/obj-farm_patch-hempedu_bumi-4.webp` |
| 4 | Butterfly pea: growing | stage 2, from 15% to 50% grown | `assets/world/obj-farm_patch-butterfly_pea-2.webp` |
| 5 | Butterfly pea: nearly grown | stage 3, from 50% to just before ripe | `assets/world/obj-farm_patch-butterfly_pea-3.webp` |
| 6 | Butterfly pea: ripe | stage 4, ready to harvest | `assets/world/obj-farm_patch-butterfly_pea-4.webp` |
| 7 | Rambutan: growing | stage 2, from 15% to 50% grown | `assets/world/obj-farm_patch-rambutan-2.webp` |
| 8 | Rambutan: nearly grown | stage 3, from 50% to just before ripe | `assets/world/obj-farm_patch-rambutan-3.webp` |
| 9 | Rambutan: ripe | stage 4, ready to harvest | `assets/world/obj-farm_patch-rambutan-4.webp` |
| 10 | Ginseng: growing | stage 2, from 15% to 50% grown | `assets/world/obj-farm_patch-ginseng-2.webp` |
| 11 | Ginseng: nearly grown | stage 3, from 50% to just before ripe | `assets/world/obj-farm_patch-ginseng-3.webp` |
| 12 | Ginseng: ripe | stage 4, ready to harvest | `assets/world/obj-farm_patch-ginseng-4.webp` |

If the sheet comes out cramped, `prompts/single/` has one prompt per picture (`<crop>-<stage>.txt`).
