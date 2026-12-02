# FA-1: farm patches by crop: Chilli, Kangkong, Pandan leaves, Lemongrass

**Deliver as:** `FA-1.png` - **Canvas:** 960 x 1280 px - **Grid:** 3 x 4 of 320 px cells (12 used)
**Layout guide:** `reference/layouts/FA-1-layout.png`
**Attach:** `reference/base/sheet-base-template-3x4.png` (the bare bed in every cell, to paint on), `reference/base/farm-patch-stages-today.png`, `reference/crops/item-chilli.png`, `item-chilli_seed.png`, `reference/crops/item-kangkong.png`, `item-kangkong_seed.png`, `reference/crops/item-pandan_leaves.png`, `item-pandan_leaves_seed.png`, `reference/crops/item-lemongrass.png`, `item-lemongrass_seed.png`, `reference/in-game/kranji-farm-closeup.png`.

## The crops on this sheet

| Row | Crop | Farming level | Colour | What it looks like | Tree crown may rise above the frame |
|---|---|---|---|---|---|
| 1 | Chilli (`chilli`) | 1 | `#E04A2A` | Bushy little chilli plants with glossy oval mid-green leaves; white star flowers, then slim pointed chillies that ripen glossy red (#E04A2A). | no |
| 2 | Kangkong (`kangkong`) | 5 | `#4AA04A` | Kangkong (water spinach): low, lush, sprawling hollow green stems with long arrow-shaped leaves (#4AA04A) on dark, damp soil. | no |
| 3 | Pandan leaves (`pandan_leaves`) | 8 | `#3AA060` | Pandan: fans of long, glossy, strap-like leaves (#3AA060) spiralling up from a short stem, tips arching outward. | no |
| 4 | Lemongrass (`lemongrass`) | 12 | `#A8C860` | Lemongrass: dense clumps of slim, arching yellow-green grass blades (#A8C860) with plump pale cream-green stalk bases. | no |

## Prompt (copy everything in the box)

```
Create ONE image: a 960 x 1280 px sprite sheet, 3 columns x 4 rows of equal 320 x 320 px cells (12 subjects).

SUBJECT: farm patch pictures for a cosy Singapore RPG, one crop to a row, showing what each seed grows into. Crops on this sheet: Chilli, Kangkong, Pandan leaves, Lemongrass. ATTACH reference/base/sheet-base-template-3x4.png, reference/base/farm-patch-stages-today.png, reference/layouts/FA-1-layout.png and these item and seed icons: reference/crops/item-chilli.png and item-chilli_seed.png, reference/crops/item-kangkong.png and item-kangkong_seed.png, reference/crops/item-pandan_leaves.png and item-pandan_leaves_seed.png, reference/crops/item-lemongrass.png and item-lemongrass_seed.png.

ANCHOR (strict): every cell holds the SAME wooden raised farm bed, identical in size and place: the existing bare patch (reference/base/obj-farm_patch-0--the-base-to-build-on.png); best of all, start from reference/base/sheet-base-template-3x4.png, which already has the bed in every cell at the exact size and place, and paint the plants onto it. In each 320 px cell the bed is centred, 268 px wide (26 px clear at each side), the foot of its front corner post on a ground line 26 px above the bottom of the cell (y=294). Plants grow out of the soil inside the boards and stay inside the bed's own picture frame (268 x 231 px, from y=63 to y=294); leaves may overhang the boards a little. Only the small fruit trees and the torch ginger may let their crown rise above that frame, up to 26 px below the top of the cell and no higher. Nothing crosses into another cell.

GROWTH (strict): each ROW is ONE crop in the same bed, left to right: GROWING (young plants about a third of full height, already clearly that crop's leaf shape; no flowers or fruit), NEARLY GROWN (about two-thirds of full height, fuller, buds or small green fruit, no ripe colour yet) and RIPE (full size, the produce or flowers in their full colour, matching the crop's item icon, plainly ready to harvest, with one small soft glint). Keep the plants in the same spots in all three cells so the crop visibly grows in place: small, then medium, then full.

STYLE: A-Worthy world objects, exactly like the attached patch pictures (reference/base/) and reference/style/: the game's gentle top-down three-quarter view (the camera looks down at about 45 degrees), chunky rounded toy-like shapes, bold simple forms that still read when shrunk to about 42 px wide on the map, a navy ink outline (#22304A, never black), pastel but saturated colours, flat colour with gentle two-tone cel shading and one soft highlight from the top-left, cute and cosy. Keep the wooden bed and its soil painted exactly as in the existing pictures; only the plants are new. Real-plant accuracy for the Singapore crops (drawn cute and chunky); a fantasy-but-plausible plant for the mythical ones. Endgame crops (Farming 100 and up) may glow or sparkle a little, in keeping with their item icons; earlier crops never glow.

COSY AND FAMILY-FRIENDLY (strict): no weapons, blood, bones, skulls or graves; no real-world religious symbols (no crosses or plus-shaped sparkles, no crescents: a moon is always a full round disc, no six-pointed stars, om, dharma wheels, manji or swastikas, ankhs, yin-yang, haloes, lotus emblems, idols or temples); the lotus and orchid crops are living plants, never flat symmetrical emblems; no real writing, letters, numbers or logos anywhere, no plant tags with writing. Stars and twinkles are always five-pointed or soft round glints.

BACKGROUND: Transparent (PNG with alpha). If your tool cannot do transparency, use flat pure magenta (#FF00FF), NEVER white: the snow lotus and moon orchid are near-white and the endgame crops glow, so white could not be cut away. No ground beyond the bed, no cast shadow (the game draws its own soft shadow), no vignette, no white sticker border (world objects have none).

LAYOUT: an exact grid of equal, invisible cells (no grid lines, no labels, no numbers, no text anywhere), read left to right, top to bottom. Column 1 is GROWING, column 2 NEARLY GROWN, column 3 RIPE.

CELLS, in reading order. These descriptions are instructions only: never write any of this text, names or numbers in the image.
Cell 1 (row 1, column 1): Chilli (Farming level 1), GROWING: nine small young chilli plants in the 3 x 3 planting spots, each a short green stem with four to six glossy oval leaves; no flowers yet. The crop: Bushy little chilli plants with glossy oval mid-green leaves; white star flowers, then slim pointed chillies that ripen glossy red (#E04A2A).
Cell 2 (row 1, column 2): The same bed and the same chilli plants as the cell to its left, now NEARLY GROWN: nine knee-high leafy chilli bushes, dotted with small white star-shaped flowers and a few slim green chillies.
Cell 3 (row 1, column 3): The same bed and the same chilli plants as the cell to its left, now RIPE: nine full, bushy chilli plants hung with glossy, slender, pointed bright red chillies (#E04A2A), a few still green, exactly like the item icon.
Cell 4 (row 2, column 1): Kangkong (Farming level 5), GROWING: small tufts of kangkong in the 3 x 3 spots, each three or four long arrow-shaped leaves on short hollow stems; the soil dark and damp. The crop: Kangkong (water spinach): low, lush, sprawling hollow green stems with long arrow-shaped leaves (#4AA04A) on dark, damp soil.
Cell 5 (row 2, column 2): The same bed and the same kangkong plants as the cell to its left, now NEARLY GROWN: bigger kangkong clumps, hollow stems starting to sprawl across the soil, arrow-shaped leaves fuller.
Cell 6 (row 2, column 3): The same bed and the same kangkong plants as the cell to its left, now RIPE: a lush, glossy carpet of tender kangkong (#4AA04A) filling the bed and spilling a little over the boards, long arrow-shaped leaves on hollow pale-green stems, one or two small pale lilac trumpet flowers; ready to cut.
Cell 7 (row 3, column 1): Pandan leaves (Farming level 8), GROWING: small pandan fans in the 3 x 3 spots, each three or four short, stiff strap-shaped leaves. The crop: Pandan: fans of long, glossy, strap-like leaves (#3AA060) spiralling up from a short stem, tips arching outward.
Cell 8 (row 3, column 2): The same bed and the same pandan leaves plants as the cell to its left, now NEARLY GROWN: half-grown pandan fans, the strap leaves longer and starting to arch outward.
Cell 9 (row 3, column 3): The same bed and the same pandan leaves plants as the cell to its left, now RIPE: five big, glossy pandan clumps (one in the middle, four round it) of long strap-like bright green leaves (#3AA060) spiralling from short stems, the tips arching over the boards, like the item icon.
Cell 10 (row 4, column 1): Lemongrass (Farming level 12), GROWING: small tufts of thin yellow-green grass blades in the 3 x 3 spots. The crop: Lemongrass: dense clumps of slim, arching yellow-green grass blades (#A8C860) with plump pale cream-green stalk bases.
Cell 11 (row 4, column 2): The same bed and the same lemongrass plants as the cell to its left, now NEARLY GROWN: taller lemongrass clumps of slim arching blades, the pale stalk bases starting to thicken.
Cell 12 (row 4, column 3): The same bed and the same lemongrass plants as the cell to its left, now RIPE: dense, full lemongrass clumps of slim arching yellow-green blades (#A8C860), each showing plump pale cream-green stalk bases at the soil, like the bundled stalks of the item icon.
```

## Cells and the files they become

| # | Picture | Shown in the game | Repo file |
|---|---|---|---|
| 1 | Chilli: growing | stage 2, from 15% to 50% grown | `assets/world/obj-farm_patch-chilli-2.webp` |
| 2 | Chilli: nearly grown | stage 3, from 50% to just before ripe | `assets/world/obj-farm_patch-chilli-3.webp` |
| 3 | Chilli: ripe | stage 4, ready to harvest | `assets/world/obj-farm_patch-chilli-4.webp` |
| 4 | Kangkong: growing | stage 2, from 15% to 50% grown | `assets/world/obj-farm_patch-kangkong-2.webp` |
| 5 | Kangkong: nearly grown | stage 3, from 50% to just before ripe | `assets/world/obj-farm_patch-kangkong-3.webp` |
| 6 | Kangkong: ripe | stage 4, ready to harvest | `assets/world/obj-farm_patch-kangkong-4.webp` |
| 7 | Pandan leaves: growing | stage 2, from 15% to 50% grown | `assets/world/obj-farm_patch-pandan_leaves-2.webp` |
| 8 | Pandan leaves: nearly grown | stage 3, from 50% to just before ripe | `assets/world/obj-farm_patch-pandan_leaves-3.webp` |
| 9 | Pandan leaves: ripe | stage 4, ready to harvest | `assets/world/obj-farm_patch-pandan_leaves-4.webp` |
| 10 | Lemongrass: growing | stage 2, from 15% to 50% grown | `assets/world/obj-farm_patch-lemongrass-2.webp` |
| 11 | Lemongrass: nearly grown | stage 3, from 50% to just before ripe | `assets/world/obj-farm_patch-lemongrass-3.webp` |
| 12 | Lemongrass: ripe | stage 4, ready to harvest | `assets/world/obj-farm_patch-lemongrass-4.webp` |

If the sheet comes out cramped, `prompts/single/` has one prompt per picture (`<crop>-<stage>.txt`).
