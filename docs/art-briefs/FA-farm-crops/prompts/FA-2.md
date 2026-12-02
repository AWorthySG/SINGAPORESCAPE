# FA-2: farm patches by crop: Sweet potato, Sireh leaf, Tongkat ali, Misai kucing

**Deliver as:** `FA-2.png` - **Canvas:** 960 x 1280 px - **Grid:** 3 x 4 of 320 px cells (12 used)
**Layout guide:** `reference/layouts/FA-2-layout.png`
**Attach:** `reference/base/sheet-base-template-3x4.png` (the bare bed in every cell, to paint on), `reference/base/farm-patch-stages-today.png`, `reference/crops/item-sweet_potato.png`, `item-sweet_potato_seed.png`, `reference/crops/item-sireh_leaf.png`, `item-sireh_leaf_seed.png`, `reference/crops/item-tongkat_ali.png`, `item-tongkat_ali_seed.png`, `reference/crops/item-misai_kucing.png`, `item-misai_kucing_seed.png`, `reference/in-game/kranji-farm-closeup.png`, the finished FA-1 sheet if you have it (the same bed and plant scale).

## The crops on this sheet

| Row | Crop | Farming level | Colour | What it looks like | Tree crown may rise above the frame |
|---|---|---|---|---|---|
| 1 | Sweet potato (`sweet_potato`) | 18 | `#C06A8A` | Sweet potato: trailing vines with heart-shaped leaves over mounded soil; plump rosy-purple tubers (#C06A8A) peek out when ripe. | no |
| 2 | Sireh leaf (`sireh_leaf`) | 22 | `#3A8A3A` | Sireh (betel): a climbing vine with big glossy heart-shaped deep green leaves (#3A8A3A) with pointed tips, on short bamboo stakes. | no |
| 3 | Tongkat ali (`tongkat_ali`) | 30 | `#A86A3A` | Tongkat ali: slim shrubs with long feathery leaves (rows of small leaflets) and rusty-red new leaves; thick gnarled tan-brown roots (#A86A3A) push out of the soil when ripe. | no |
| 4 | Misai kucing (`misai_kucing`) | 38 | `#B8A0E0` | Misai kucing (cat's whiskers): upright herbs with toothed paired leaves, topped with spikes of white-to-lilac flowers (#B8A0E0) whose long fine stamens stick out like whiskers. | no |

## Prompt (copy everything in the box)

```
Create ONE image: a 960 x 1280 px sprite sheet, 3 columns x 4 rows of equal 320 x 320 px cells (12 subjects).

SUBJECT: farm patch pictures for a cosy Singapore RPG, one crop to a row, showing what each seed grows into. Crops on this sheet: Sweet potato, Sireh leaf, Tongkat ali, Misai kucing. ATTACH reference/base/sheet-base-template-3x4.png, reference/base/farm-patch-stages-today.png, reference/layouts/FA-2-layout.png and these item and seed icons: reference/crops/item-sweet_potato.png and item-sweet_potato_seed.png, reference/crops/item-sireh_leaf.png and item-sireh_leaf_seed.png, reference/crops/item-tongkat_ali.png and item-tongkat_ali_seed.png, reference/crops/item-misai_kucing.png and item-misai_kucing_seed.png.

ANCHOR (strict): every cell holds the SAME wooden raised farm bed, identical in size and place: the existing bare patch (reference/base/obj-farm_patch-0--the-base-to-build-on.png); best of all, start from reference/base/sheet-base-template-3x4.png, which already has the bed in every cell at the exact size and place, and paint the plants onto it. In each 320 px cell the bed is centred, 268 px wide (26 px clear at each side), the foot of its front corner post on a ground line 26 px above the bottom of the cell (y=294). Plants grow out of the soil inside the boards and stay inside the bed's own picture frame (268 x 231 px, from y=63 to y=294); leaves may overhang the boards a little. Only the small fruit trees and the torch ginger may let their crown rise above that frame, up to 26 px below the top of the cell and no higher. Nothing crosses into another cell.

GROWTH (strict): each ROW is ONE crop in the same bed, left to right: GROWING (young plants about a third of full height, already clearly that crop's leaf shape; no flowers or fruit), NEARLY GROWN (about two-thirds of full height, fuller, buds or small green fruit, no ripe colour yet) and RIPE (full size, the produce or flowers in their full colour, matching the crop's item icon, plainly ready to harvest, with one small soft glint). Keep the plants in the same spots in all three cells so the crop visibly grows in place: small, then medium, then full.

STYLE: A-Worthy world objects, exactly like the attached patch pictures (reference/base/) and reference/style/: the game's gentle top-down three-quarter view (the camera looks down at about 45 degrees), chunky rounded toy-like shapes, bold simple forms that still read when shrunk to about 42 px wide on the map, a navy ink outline (#22304A, never black), pastel but saturated colours, flat colour with gentle two-tone cel shading and one soft highlight from the top-left, cute and cosy. Keep the wooden bed and its soil painted exactly as in the existing pictures; only the plants are new. Real-plant accuracy for the Singapore crops (drawn cute and chunky); a fantasy-but-plausible plant for the mythical ones. Endgame crops (Farming 100 and up) may glow or sparkle a little, in keeping with their item icons; earlier crops never glow.

COSY AND FAMILY-FRIENDLY (strict): no weapons, blood, bones, skulls or graves; no real-world religious symbols (no crosses or plus-shaped sparkles, no crescents: a moon is always a full round disc, no six-pointed stars, om, dharma wheels, manji or swastikas, ankhs, yin-yang, haloes, lotus emblems, idols or temples); the lotus and orchid crops are living plants, never flat symmetrical emblems; no real writing, letters, numbers or logos anywhere, no plant tags with writing. Stars and twinkles are always five-pointed or soft round glints.

BACKGROUND: Transparent (PNG with alpha). If your tool cannot do transparency, use flat pure magenta (#FF00FF), NEVER white: the snow lotus and moon orchid are near-white and the endgame crops glow, so white could not be cut away. No ground beyond the bed, no cast shadow (the game draws its own soft shadow), no vignette, no white sticker border (world objects have none).

LAYOUT: an exact grid of equal, invisible cells (no grid lines, no labels, no numbers, no text anywhere), read left to right, top to bottom. Column 1 is GROWING, column 2 NEARLY GROWN, column 3 RIPE.

CELLS, in reading order. These descriptions are instructions only: never write any of this text, names or numbers in the image.
Cell 1 (row 1, column 1): Sweet potato (Farming level 18), GROWING: young sweet potato vine cuttings in the 3 x 3 spots, each with three or four small heart-shaped leaves, the soil drawn up into low mounds. The crop: Sweet potato: trailing vines with heart-shaped leaves over mounded soil; plump rosy-purple tubers (#C06A8A) peek out when ripe.
Cell 2 (row 1, column 2): The same bed and the same sweet potato plants as the cell to its left, now NEARLY GROWN: leafy vines spreading over the soil mounds, heart-shaped leaves with purple-tinted stems; no tubers showing yet.
Cell 3 (row 1, column 3): The same bed and the same sweet potato plants as the cell to its left, now RIPE: a full leafy carpet of heart-shaped sweet potato leaves, with plump rosy-purple sweet potatoes (#C06A8A) peeking out of the soil mounds and two lying on top, ready to lift, like the item icon.
Cell 4 (row 2, column 1): Sireh leaf (Farming level 22), GROWING: four short bamboo stakes in the bed (the same stakes in all three pictures), small sireh shoots with a few heart-shaped leaves at their feet. The crop: Sireh (betel): a climbing vine with big glossy heart-shaped deep green leaves (#3A8A3A) with pointed tips, on short bamboo stakes.
Cell 5 (row 2, column 2): The same bed and the same sireh leaf plants as the cell to its left, now NEARLY GROWN: sireh vines climbing halfway up the four bamboo stakes, heart-shaped leaves bigger.
Cell 6 (row 2, column 3): The same bed and the same sireh leaf plants as the cell to its left, now RIPE: the four bamboo stakes covered in lush, glossy heart-shaped deep green sireh leaves (#3A8A3A) with pointed tips, like the leaf of the item icon.
Cell 7 (row 3, column 1): Tongkat ali (Farming level 30), GROWING: young tongkat ali seedlings in the 3 x 3 spots, slim reddish-brown stems with one or two feathery compound leaves (rows of small leaflets). The crop: Tongkat ali: slim shrubs with long feathery leaves (rows of small leaflets) and rusty-red new leaves; thick gnarled tan-brown roots (#A86A3A) push out of the soil when ripe.
Cell 8 (row 3, column 2): The same bed and the same tongkat ali plants as the cell to its left, now NEARLY GROWN: slim little shrubs with long feathery leaves and rusty-red new leaves at the tips.
Cell 9 (row 3, column 3): The same bed and the same tongkat ali plants as the cell to its left, now RIPE: five full, slim tongkat ali shrubs with long feathery leaves and small clusters of rusty red-brown fruit; at their feet thick, gnarled tan-brown roots (#A86A3A) push out of the loosened soil, like the root of the item icon.
Cell 10 (row 4, column 1): Misai kucing (Farming level 38), GROWING: small upright misai kucing seedlings in the 3 x 3 spots, square stems with pairs of toothed leaves. The crop: Misai kucing (cat's whiskers): upright herbs with toothed paired leaves, topped with spikes of white-to-lilac flowers (#B8A0E0) whose long fine stamens stick out like whiskers.
Cell 11 (row 4, column 2): The same bed and the same misai kucing plants as the cell to its left, now NEARLY GROWN: bushy upright herbs with toothed leaves, green flower spikes just budding at the tops.
Cell 12 (row 4, column 3): The same bed and the same misai kucing plants as the cell to its left, now RIPE: bushy upright misai kucing herbs topped with spikes of white-to-lilac flowers (#B8A0E0), each flower with long, fine, curving stamens sticking out like cat's whiskers, like the item icon.
```

## Cells and the files they become

| # | Picture | Shown in the game | Repo file |
|---|---|---|---|
| 1 | Sweet potato: growing | stage 2, from 15% to 50% grown | `assets/world/obj-farm_patch-sweet_potato-2.webp` |
| 2 | Sweet potato: nearly grown | stage 3, from 50% to just before ripe | `assets/world/obj-farm_patch-sweet_potato-3.webp` |
| 3 | Sweet potato: ripe | stage 4, ready to harvest | `assets/world/obj-farm_patch-sweet_potato-4.webp` |
| 4 | Sireh leaf: growing | stage 2, from 15% to 50% grown | `assets/world/obj-farm_patch-sireh_leaf-2.webp` |
| 5 | Sireh leaf: nearly grown | stage 3, from 50% to just before ripe | `assets/world/obj-farm_patch-sireh_leaf-3.webp` |
| 6 | Sireh leaf: ripe | stage 4, ready to harvest | `assets/world/obj-farm_patch-sireh_leaf-4.webp` |
| 7 | Tongkat ali: growing | stage 2, from 15% to 50% grown | `assets/world/obj-farm_patch-tongkat_ali-2.webp` |
| 8 | Tongkat ali: nearly grown | stage 3, from 50% to just before ripe | `assets/world/obj-farm_patch-tongkat_ali-3.webp` |
| 9 | Tongkat ali: ripe | stage 4, ready to harvest | `assets/world/obj-farm_patch-tongkat_ali-4.webp` |
| 10 | Misai kucing: growing | stage 2, from 15% to 50% grown | `assets/world/obj-farm_patch-misai_kucing-2.webp` |
| 11 | Misai kucing: nearly grown | stage 3, from 50% to just before ripe | `assets/world/obj-farm_patch-misai_kucing-3.webp` |
| 12 | Misai kucing: ripe | stage 4, ready to harvest | `assets/world/obj-farm_patch-misai_kucing-4.webp` |

If the sheet comes out cramped, `prompts/single/` has one prompt per picture (`<crop>-<stage>.txt`).
