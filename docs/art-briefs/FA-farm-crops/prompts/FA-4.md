# FA-4: farm patches by crop: Mangosteen, Durian, Torch ginger, Lingzhi

**Deliver as:** `FA-4.png` - **Canvas:** 960 x 1280 px - **Grid:** 3 x 4 of 320 px cells (12 used)
**Layout guide:** `reference/layouts/FA-4-layout.png`
**Attach:** `reference/base/sheet-base-template-3x4.png` (the bare bed in every cell, to paint on), `reference/base/farm-patch-stages-today.png`, `reference/crops/item-mangosteen.png`, `item-mangosteen_seed.png`, `reference/crops/item-durian.png`, `item-durian_seed.png`, `reference/crops/item-torch_ginger.png`, `item-torch_ginger_seed.png`, `reference/crops/item-lingzhi.png`, `item-lingzhi_seed.png`, `reference/in-game/kranji-farm-closeup.png`, the finished FA-1 sheet if you have it (the same bed and plant scale).

## The crops on this sheet

| Row | Crop | Farming level | Colour | What it looks like | Tree crown may rise above the frame |
|---|---|---|---|---|---|
| 1 | Mangosteen (`mangosteen`) | 80 | `#7A2A5A` | Mangosteen: one small cone-shaped tree with large glossy dark-green leathery leaves, hung with round deep purple fruit (#7A2A5A) wearing thick green caps. | yes |
| 2 | Durian (`durian`) | 95 | `#B8A83A` | Durian: one small tree with long narrow leaves (bronze-gold undersides), hung with big chunky spiky olive-green-gold fruit (#B8A83A). | yes |
| 3 | Torch ginger (`torch_ginger`) | 100 | `#E8405A` | Torch ginger: tall leafy shoots with long banana-like leaves fanning at the back, and waxy red-pink torch flowers (#E8405A) on their own stalks rising from the soil. | yes |
| 4 | Lingzhi (`lingzhi`) | 120 | `#A0402A` | Lingzhi: glossy, lacquered kidney-shaped mushroom caps (#A0402A, red-brown with a creamy yellow rim and growth rings) growing from short hardwood logs laid in the soil. | no |

## Prompt (copy everything in the box)

```
Create ONE image: a 960 x 1280 px sprite sheet, 3 columns x 4 rows of equal 320 x 320 px cells (12 subjects).

SUBJECT: farm patch pictures for a cosy Singapore RPG, one crop to a row, showing what each seed grows into. Crops on this sheet: Mangosteen, Durian, Torch ginger, Lingzhi. ATTACH reference/base/sheet-base-template-3x4.png, reference/base/farm-patch-stages-today.png, reference/layouts/FA-4-layout.png and these item and seed icons: reference/crops/item-mangosteen.png and item-mangosteen_seed.png, reference/crops/item-durian.png and item-durian_seed.png, reference/crops/item-torch_ginger.png and item-torch_ginger_seed.png, reference/crops/item-lingzhi.png and item-lingzhi_seed.png.

ANCHOR (strict): every cell holds the SAME wooden raised farm bed, identical in size and place: the existing bare patch (reference/base/obj-farm_patch-0--the-base-to-build-on.png); best of all, start from reference/base/sheet-base-template-3x4.png, which already has the bed in every cell at the exact size and place, and paint the plants onto it. In each 320 px cell the bed is centred, 268 px wide (26 px clear at each side), the foot of its front corner post on a ground line 26 px above the bottom of the cell (y=294). Plants grow out of the soil inside the boards and stay inside the bed's own picture frame (268 x 231 px, from y=63 to y=294); leaves may overhang the boards a little. Only the small fruit trees and the torch ginger may let their crown rise above that frame, up to 26 px below the top of the cell and no higher. Nothing crosses into another cell.

GROWTH (strict): each ROW is ONE crop in the same bed, left to right: GROWING (young plants about a third of full height, already clearly that crop's leaf shape; no flowers or fruit), NEARLY GROWN (about two-thirds of full height, fuller, buds or small green fruit, no ripe colour yet) and RIPE (full size, the produce or flowers in their full colour, matching the crop's item icon, plainly ready to harvest, with one small soft glint). Keep the plants in the same spots in all three cells so the crop visibly grows in place: small, then medium, then full.

STYLE: A-Worthy world objects, exactly like the attached patch pictures (reference/base/) and reference/style/: the game's gentle top-down three-quarter view (the camera looks down at about 45 degrees), chunky rounded toy-like shapes, bold simple forms that still read when shrunk to about 42 px wide on the map, a navy ink outline (#22304A, never black), pastel but saturated colours, flat colour with gentle two-tone cel shading and one soft highlight from the top-left, cute and cosy. Keep the wooden bed and its soil painted exactly as in the existing pictures; only the plants are new. Real-plant accuracy for the Singapore crops (drawn cute and chunky); a fantasy-but-plausible plant for the mythical ones. Endgame crops (Farming 100 and up) may glow or sparkle a little, in keeping with their item icons; earlier crops never glow.

COSY AND FAMILY-FRIENDLY (strict): no weapons, blood, bones, skulls or graves; no real-world religious symbols (no crosses or plus-shaped sparkles, no crescents: a moon is always a full round disc, no six-pointed stars, om, dharma wheels, manji or swastikas, ankhs, yin-yang, haloes, lotus emblems, idols or temples); the lotus and orchid crops are living plants, never flat symmetrical emblems; no real writing, letters, numbers or logos anywhere, no plant tags with writing. Stars and twinkles are always five-pointed or soft round glints.

BACKGROUND: Transparent (PNG with alpha). If your tool cannot do transparency, use flat pure magenta (#FF00FF), NEVER white: the snow lotus and moon orchid are near-white and the endgame crops glow, so white could not be cut away. No ground beyond the bed, no cast shadow (the game draws its own soft shadow), no vignette, no white sticker border (world objects have none).

LAYOUT: an exact grid of equal, invisible cells (no grid lines, no labels, no numbers, no text anywhere), read left to right, top to bottom. Column 1 is GROWING, column 2 NEARLY GROWN, column 3 RIPE.

CELLS, in reading order. These descriptions are instructions only: never write any of this text, names or numbers in the image.
Cell 1 (row 1, column 1): Mangosteen (Farming level 80), GROWING: one young mangosteen sapling in the middle of the bed, with pairs of large, glossy, dark-green leathery leaves. The crop: Mangosteen: one small cone-shaped tree with large glossy dark-green leathery leaves, hung with round deep purple fruit (#7A2A5A) wearing thick green caps.
Cell 2 (row 1, column 2): The same bed and the same mangosteen plants as the cell to its left, now NEARLY GROWN: the same tree grown bigger, a small cone-shaped crown of dense dark glossy leaves with a few small green fruits.
Cell 3 (row 1, column 3): The same bed and the same mangosteen plants as the cell to its left, now RIPE: the full small tree hung with round, deep purple mangosteens (#7A2A5A) wearing thick green four-lobed caps, like the item icon.
Cell 4 (row 2, column 1): Durian (Farming level 95), GROWING: one young durian sapling in the middle of the bed: a slim trunk and long narrow leaves with bronze-gold undersides. The crop: Durian: one small tree with long narrow leaves (bronze-gold undersides), hung with big chunky spiky olive-green-gold fruit (#B8A83A).
Cell 5 (row 2, column 2): The same bed and the same durian plants as the cell to its left, now NEARLY GROWN: the same tree grown bigger, a rounder crown, a couple of small green spiky fruits on short stalks.
Cell 6 (row 2, column 3): The same bed and the same durian plants as the cell to its left, now RIPE: the full small tree with big spiky olive-green-gold durians (#B8A83A) hanging on short stalks from the branches, chunky rounded spikes (cute, never menacing), one cracked open on the soil showing pale yellow flesh, like the item icon.
Cell 7 (row 3, column 1): Torch ginger (Farming level 100), GROWING: short clumps of leafy torch ginger shoots with long narrow leaves, at the back half of the bed. The crop: Torch ginger: tall leafy shoots with long banana-like leaves fanning at the back, and waxy red-pink torch flowers (#E8405A) on their own stalks rising from the soil.
Cell 8 (row 3, column 2): The same bed and the same torch ginger plants as the cell to its left, now NEARLY GROWN: taller leafy shoots fanning out at the back, two or three tight red buds on short stalks rising from the soil at the front.
Cell 9 (row 3, column 3): The same bed and the same torch ginger plants as the cell to its left, now RIPE: tall leafy shoots fanning out at the back, with three or four waxy red-pink torch ginger flowers (#E8405A), layered like the item icon, on their own stalks at the front; a tiny soft sparkle (an endgame crop).
Cell 10 (row 4, column 1): Lingzhi (Farming level 120), GROWING: three short hardwood log sections laid in the soil (the same logs in all three pictures), tiny knobs of pale orange-cream mushroom budding from the bark. The crop: Lingzhi: glossy, lacquered kidney-shaped mushroom caps (#A0402A, red-brown with a creamy yellow rim and growth rings) growing from short hardwood logs laid in the soil.
Cell 11 (row 4, column 2): The same bed and the same lingzhi plants as the cell to its left, now NEARLY GROWN: small glossy lingzhi fans with pale yellow rims growing out of the logs.
Cell 12 (row 4, column 3): The same bed and the same lingzhi plants as the cell to its left, now RIPE: big, glossy, lacquered kidney-shaped lingzhi caps (#A0402A, deep red-brown with a creamy yellow rim and concentric growth rings) stacked on the logs, like the item icon; a faint warm shimmer (an endgame crop).
```

## Cells and the files they become

| # | Picture | Shown in the game | Repo file |
|---|---|---|---|
| 1 | Mangosteen: growing | stage 2, from 15% to 50% grown | `assets/world/obj-farm_patch-mangosteen-2.webp` |
| 2 | Mangosteen: nearly grown | stage 3, from 50% to just before ripe | `assets/world/obj-farm_patch-mangosteen-3.webp` |
| 3 | Mangosteen: ripe | stage 4, ready to harvest | `assets/world/obj-farm_patch-mangosteen-4.webp` |
| 4 | Durian: growing | stage 2, from 15% to 50% grown | `assets/world/obj-farm_patch-durian-2.webp` |
| 5 | Durian: nearly grown | stage 3, from 50% to just before ripe | `assets/world/obj-farm_patch-durian-3.webp` |
| 6 | Durian: ripe | stage 4, ready to harvest | `assets/world/obj-farm_patch-durian-4.webp` |
| 7 | Torch ginger: growing | stage 2, from 15% to 50% grown | `assets/world/obj-farm_patch-torch_ginger-2.webp` |
| 8 | Torch ginger: nearly grown | stage 3, from 50% to just before ripe | `assets/world/obj-farm_patch-torch_ginger-3.webp` |
| 9 | Torch ginger: ripe | stage 4, ready to harvest | `assets/world/obj-farm_patch-torch_ginger-4.webp` |
| 10 | Lingzhi: growing | stage 2, from 15% to 50% grown | `assets/world/obj-farm_patch-lingzhi-2.webp` |
| 11 | Lingzhi: nearly grown | stage 3, from 50% to just before ripe | `assets/world/obj-farm_patch-lingzhi-3.webp` |
| 12 | Lingzhi: ripe | stage 4, ready to harvest | `assets/world/obj-farm_patch-lingzhi-4.webp` |

If the sheet comes out cramped, `prompts/single/` has one prompt per picture (`<crop>-<stage>.txt`).
