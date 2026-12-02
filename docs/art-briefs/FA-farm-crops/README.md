# A-Worthy Adventure: farm patches by crop (FA-1 to FA-6)

The owner asked: *"I want the gardening artwork to be updated. The plants growing out should be based on the type of seed that was planted."*
This pack has a prompt for every picture that needs.

Checked against aworthysg/singaporescape origin/main 2da85f1 (1 December 2026).

## How the farm patch works today

A farm patch (`farm_patch` in `src/data/objects.js`) grows any of the 23 crops in `CROPS` (`src/data/trades.js`), from chilli at Farming 1 to the
eternal lotus at Farming 300. It is drawn with five generic painted pictures, `assets/world/obj-farm_patch-0` to `-4` (`reference/base/`),
registered in `WORLD_ART` (`src/render/sprites.js`) with the box `[42, 36, 15]` (fit inside 42 x 36 px, the foot 15 px below the tile centre).
`farmStage(obj)` picks one by how far the crop has grown (`farmProgress`):

| Stage | Shown when | Today | After this pack |
|---|---|---|---|
| 0 | the patch is empty | `obj-farm_patch-0`: bare soil | **unchanged** (shared), and the base every new picture is painted on |
| 1 | just planted (under 15% grown) | `obj-farm_patch-1`: seed holes | **unchanged** (shared and generic: a just-sown seed looks the same for every crop) |
| 2 | growing (15% to 50%) | `obj-farm_patch-2`: generic sprouts | `obj-farm_patch-<crop>-2`: that crop's young plants |
| 3 | nearly grown (50% to just before ripe) | `obj-farm_patch-3`: generic leafy plants | `obj-farm_patch-<crop>-3`: that crop half to two-thirds grown |
| 4 | ripe, ready to harvest | `obj-farm_patch-4`: generic big leaves and a glint | `obj-farm_patch-<crop>-4`: that crop full grown, its produce showing |

So today a chilli patch and a golden durian patch look exactly the same. Each crop already has a painted item icon and a seed-packet icon
(`reference/crops/`); the new pictures take their colours and shapes from them.

## What to draw: 6 sheets, 69 pictures

Each crop gets three pictures (**growing, nearly grown, ripe**), each the **whole patch**: the existing painted bare bed (`obj-farm_patch-0`) with
that crop growing out of its soil, at the same size and place as the existing pictures so the game can swap them in place. Crops are in
level order, four to a sheet (the last sheet has three and an empty bottom row). Each sheet is 960 x 1280 px, 3 columns x 4 rows of 320 px cells;
each row is one crop, left to right growing, nearly grown, ripe.

| Sheet | Row 1 | Row 2 | Row 3 | Row 4 | Pictures |
|---|---|---|---|---|---|
| FA-1 | Chilli (1) | Kangkong (5) | Pandan leaves (8) | Lemongrass (12) | 12 |
| FA-2 | Sweet potato (18) | Sireh leaf (22) | Tongkat ali (30) | Misai kucing (38) | 12 |
| FA-3 | Hempedu bumi (46) | Butterfly pea (54) | Rambutan (60) | Ginseng (70) | 12 |
| FA-4 | Mangosteen (80) | Durian (95) | Torch ginger (100) | Lingzhi (120) | 12 |
| FA-5 | Black nutmeg (130) | Snow lotus (160) | Golden durian (160) | Starbloom (200) | 12 |
| FA-6 | Peach of immortality (220) | Moon orchid (250) | Eternal lotus (300) | empty | 9 |
| | | | | **Total** | **69** |

Sheet ids FA-1 to FA-6 are new: no earlier pack used FA. An earlier, never-delivered brief (FX-P1 to FX-P6, in the Next Art, Next Visual Art and
Outstanding Art packs) asked for a redrawn bed with seedling and withered stages under different file names; **this pack replaces it**: it keeps the
painted bed as it is, keeps stages 0 and 1 shared, and has no withered stage (crops never wither in the game).

## The crops (one line each, for the artist)

| Crop | Id | Farming | Colour | What it looks like | Tall |
|---|---|---|---|---|---|
| Chilli | `chilli` | 1 | `#E04A2A` | Bushy little chilli plants with glossy oval mid-green leaves; white star flowers, then slim pointed chillies that ripen glossy red (#E04A2A). |  |
| Kangkong | `kangkong` | 5 | `#4AA04A` | Kangkong (water spinach): low, lush, sprawling hollow green stems with long arrow-shaped leaves (#4AA04A) on dark, damp soil. |  |
| Pandan leaves | `pandan_leaves` | 8 | `#3AA060` | Pandan: fans of long, glossy, strap-like leaves (#3AA060) spiralling up from a short stem, tips arching outward. |  |
| Lemongrass | `lemongrass` | 12 | `#A8C860` | Lemongrass: dense clumps of slim, arching yellow-green grass blades (#A8C860) with plump pale cream-green stalk bases. |  |
| Sweet potato | `sweet_potato` | 18 | `#C06A8A` | Sweet potato: trailing vines with heart-shaped leaves over mounded soil; plump rosy-purple tubers (#C06A8A) peek out when ripe. |  |
| Sireh leaf | `sireh_leaf` | 22 | `#3A8A3A` | Sireh (betel): a climbing vine with big glossy heart-shaped deep green leaves (#3A8A3A) with pointed tips, on short bamboo stakes. |  |
| Tongkat ali | `tongkat_ali` | 30 | `#A86A3A` | Tongkat ali: slim shrubs with long feathery leaves (rows of small leaflets) and rusty-red new leaves; thick gnarled tan-brown roots (#A86A3A) push out of the soil when ripe. |  |
| Misai kucing | `misai_kucing` | 38 | `#B8A0E0` | Misai kucing (cat's whiskers): upright herbs with toothed paired leaves, topped with spikes of white-to-lilac flowers (#B8A0E0) whose long fine stamens stick out like whiskers. |  |
| Hempedu bumi | `hempedu_bumi` | 46 | `#5A9A4A` | Hempedu bumi: slender, branching upright herbs thick with small lance-shaped leaves (#5A9A4A), dotted with tiny white flowers with purple spots. |  |
| Butterfly pea | `butterfly_pea` | 54 | `#3A5AD8` | Butterfly pea: a twining vine on a low bamboo trellis, small oval leaflets and deep blue flowers (#3A5AD8) with white-and-yellow centres. |  |
| Rambutan | `rambutan` | 60 | `#E0402A` | Rambutan: one small fruit tree with glossy oblong leaves, hung with clusters of red fruit (#E0402A) covered in soft hair-like spines. | yes |
| Ginseng | `ginseng` | 70 | `#E0C080` | Ginseng: low plants with whorls of hand-shaped leaves (five toothed leaflets) and a bright red berry cluster in the middle; pale golden-tan forked roots (#E0C080). |  |
| Mangosteen | `mangosteen` | 80 | `#7A2A5A` | Mangosteen: one small cone-shaped tree with large glossy dark-green leathery leaves, hung with round deep purple fruit (#7A2A5A) wearing thick green caps. | yes |
| Durian | `durian` | 95 | `#B8A83A` | Durian: one small tree with long narrow leaves (bronze-gold undersides), hung with big chunky spiky olive-green-gold fruit (#B8A83A). | yes |
| Torch ginger | `torch_ginger` | 100 | `#E8405A` | Torch ginger: tall leafy shoots with long banana-like leaves fanning at the back, and waxy red-pink torch flowers (#E8405A) on their own stalks rising from the soil. | yes |
| Lingzhi | `lingzhi` | 120 | `#A0402A` | Lingzhi: glossy, lacquered kidney-shaped mushroom caps (#A0402A, red-brown with a creamy yellow rim and growth rings) growing from short hardwood logs laid in the soil. |  |
| Black nutmeg | `black_nutmeg` | 130 | `#4A3A3A` | Black nutmeg: one small dark-leaved nutmeg tree whose pale apricot fruit split to show glossy near-black nutmegs (#4A3A3A) wrapped in lacy crimson mace. | yes |
| Snow lotus | `snow_lotus` | 160 | `#F0F0FF` | Snow lotus (fantasy): low frosted silver-green rosettes opening into layered pearly lilac-white flowers (#F0F0FF) with pale yellow centres, on frost-dusted soil. |  |
| Golden durian | `golden_durian` | 160 | `#F0C030` | Golden durian (fantasy): one small tree with gold-edged leaves, hung with big shining golden spiky durians (#F0C030) and a warm golden glow. | yes |
| Starbloom | `starbloom` | 200 | `#7A8AF0` | Starbloom (fantasy): slender silvery stems topped with five-pointed star-shaped flowers, golden petals (as the icon) with periwinkle-blue centres and a periwinkle glow (#7A8AF0). |  |
| Peach of immortality | `peach_of_immortality` | 220 | `#F8A0A0` | Peach of immortality (fantasy): one small peach tree with slender willowy leaves, pink blossom, then big round blushing pink peaches (#F8A0A0) with a soft cleft and a warm shimmer. | yes |
| Moon orchid | `moon_orchid` | 250 | `#D8D0F8` | Moon orchid (fantasy): broad, glossy orchid leaves on mossy bark chips, with arching sprays of round flat silvery lilac-white flowers (#D8D0F8) glowing softly like moonlight. |  |
| Eternal lotus | `eternal_lotus` | 300 | `#F5C84A` | Eternal lotus (fantasy): big round green leaves over a shallow sheen of water in the bed, pink lotus flowers (as the icon) with golden centres, gold-tipped petals and a warm golden glow (#F5C84A). |  |

The colour is the crop's own (`CROPS` in `trades.js`): the fruit, flower or harvested part wears it. "Tall" crops (the six small fruit trees and
torch ginger) may let their crown rise above the bed's picture frame (see "The anchor"). Each sheet's prompt says, cell by cell, what the plants look
like at each stage.

## The anchor (the important part)

- **The bed never moves or changes.** Every picture is the existing bare patch, `reference/base/obj-farm_patch-0--the-base-to-build-on.png`, exactly
  as painted (same wood, soil, outline, size and place); only the plants are new. Best: paint onto `reference/base/sheet-base-template-3x4.png`
  (the bed already in every cell) or, for one picture at a time, `reference/base/base-in-cell-640.png`.
- **In each 320 px cell:** the bed is centred, 268 px wide (26 px clear at each side, as in the earlier world-object sheets), the foot of its front
  corner post on a ground line 26 px above the bottom of the cell (y = 294). The bed's picture frame is 268 x 231 px (y = 63 to 294): that is the
  existing 180 x 155 px picture at 1.49 x.
- **Plants stay inside that frame**, growing out of the soil rows (most crops in the bed's 3 x 3 planting spots, as the generic pictures have them;
  vines on short bamboo stakes or a low trellis; the trees one small tree in the middle). Leaves may overhang the boards a little.
- **Tall crops only** (rambutan, mangosteen, durian, torch ginger, black nutmeg, golden durian, peach of immortality) may let the crown rise above
  the frame, up to 26 px below the top of the cell (the yellow band in the layout guides). Cut at the bed's scale, those pictures are 180 x 180 px
  instead of 180 x 155; the bed stays the same size on screen (see the wiring notes).
- **Growth reads at a glance:** growing is about a third of full height (young plants, already that crop's leaf shape, no flowers or fruit); nearly
  grown about two-thirds (fuller, buds or small green fruit, no ripe colour); ripe is full size with the produce in full colour, plainly ready to
  harvest, with one small soft glint (round, or a five-pointed twinkle; never plus-shaped). The plants stay in the same spots across the row.

## House style

- **A-Worthy world objects:** the game's top-down three-quarter view (about 45 degrees), chunky rounded toy-like shapes, navy ink outline
  **#22304A, never black**, pastel but saturated colours, flat colour with gentle two-tone cel shading and one soft highlight from the top-left,
  cute and cosy. **No white sticker border** (world objects have none). Match the patch pictures in `reference/base/` and the planters, bush and
  trees in `reference/style/`.
- **Real plants, drawn cute:** the Singapore crops (chilli to torch ginger) look like the real plants, so a gardener would know them. The mythical
  ones (black nutmeg, snow lotus, golden durian, starbloom, peach of immortality, moon orchid, eternal lotus) are fantasy but plausible plants.
- **Endgame glow:** crops from Farming 100 up may glow or sparkle a little on the ripe picture (and faintly on nearly grown for the fantasy ones), in
  keeping with their item icons. Earlier crops never glow.
- **Reads at map size:** the patch shows about 42 px wide on the map (`reference/in-game/`). Bold, simple plant shapes and a clear ripe colour
  matter more than detail; at that size each ripe crop should still read as itself (red chillies, blue flowers, purple fruit, gold durians).

### Palette anchors

| Use | Colour |
|---|---|
| Ink outline | `#22304A` (never black) |
| Leaf greens | `#6FA057` leaf, with each crop's own green where it has one (kangkong `#4AA04A`, pandan `#3AA060`, sireh `#3A8A3A`) |
| Bed wood and soil | as painted in `obj-farm_patch-0` (do not recolour) |
| Pearl (palest a plant may go) | `#F6F3EC`, cream `#F8F0D8`; never pure `#FFFFFF` inside a plant |
| Gold glint and endgame glow | `#F5C542` |
| Each crop's produce | its colour in the crop table above |

## Do's and don'ts

- **Do** paint onto the supplied bed; **don't** redraw, resize, recolour or move it, or add a shadow, ground or grass round it.
- **Do** keep a crop's three pictures in one row, the plants in the same spots; **don't** change the bed or the plants' places between stages.
- **Do** match each ripe crop to its item icon (`reference/crops/item-<crop>.png`); the seed packets show the same plant.
- **Do** keep the durian and golden durian clearly different (olive-green-gold against shining bright gold with a glow), and the snow lotus,
  moon orchid and eternal lotus clearly different (frosted white rosettes, arching lilac orchid sprays, pink flowers over water).
- **Don't** use pure white inside a plant (use pearl or pale lilac), a white background, or a white sticker border.
- **Don't** use real-world religious symbols: no crosses or plus-shaped sparkles, crescents (a moon is a full disc; the moon orchid needs no moon),
  six-pointed stars, om, dharma wheels, manji or swastikas, ankhs, yin-yang, haloes, lotus emblems, idols or temples. The snow lotus and eternal
  lotus are living flowers growing at different heights and angles, never a flat symmetrical emblem, never with a halo or anything sitting on them.
- **Don't** write anything: no plant tags with letters, no numbers, no labels; the layout guides' lines and text never appear in the art.
- **Don't** draw insects, pests, birds or people in the patch; the game adds its own life round the farm.

## Inside this pack

- `README.md` (this), `manifest.json` (every cell: id, crop, stage, colour, repo file, size, suggested `WORLD_ART` box, description, single prompt).
- `prompts/FA-<n>.md` (notes, attachments, the prompt, cells-to-files table) and `prompts/FA-<n>.txt` (the prompt alone, to paste).
- `prompts/single/<crop>-<stage>.txt`: one prompt per picture (stage 2, 3 or 4), for one-at-a-time tools or a cell that failed.
- `reference/layouts/FA-<n>-layout.png`: the grid, the faint bed at its exact place, the frame, ground line, margin and (tall crops) the crown band.
- `reference/base/`: the five existing patch pictures enlarged 3 x (0 is the base to build on; 1 stays as it is; 2 to 4 are what each crop replaces),
  `farm-patch-stages-today.png` (all five side by side), `sheet-base-template-3x4.png` (the bed in every cell, to paint on) and
  `base-in-cell-320.png` / `base-in-cell-640.png` (the bed in one cell, for single prompts).
- `reference/crops/`: every crop's item icon and seed-packet icon (`item-<crop>.png`, `item-<crop>_seed.png`).
- `reference/in-game/`: the twelve Kranji Farmlands patches in the game today, some planted at different stages (all generic), to show how small they are.
- `reference/style/`: painted planters, a bush and two trees from the game, for how plants are drawn (the starfall banyan for a gentle glow).

## Delivery

- **One PNG per sheet**, named by its sheet id: `FA-1.png` ... `FA-6.png`, 960 x 1280 px, transparent (or flat magenta `#FF00FF`).
- **Optional singles** from `prompts/single/`, named after the file each becomes: `obj-farm_patch-chilli-2.png`, `obj-farm_patch-durian-4.png` ...
  (640 x 640, the bed where `base-in-cell-640.png` has it). Redraws add `-v2`.
- One zip, `A-Worthy-Farm-Crops-Art-returns.zip`. Partial returns welcome: any crop that arrives with its three pictures can go in on its own.

## Checklist before sending a sheet back

- [ ] 960 x 1280 px, 3 x 4 cells of 320 px; one picture per cell; FA-6's bottom row empty; nothing crosses a cell edge.
- [ ] The bed is the supplied picture, unchanged, at the same size and place in every cell (lay the layout guide over it to check).
- [ ] Plants stay inside the frame; only the tall crops rise into the crown band, and no higher.
- [ ] Each row reads small, medium, full; the ripe picture matches the item icon and is plainly ready to harvest.
- [ ] Navy outline round every plant; no white sticker border; no pure white inside a plant; transparent or magenta background.
- [ ] Shrunk to 42 px wide, each ripe crop still reads as itself.
- [ ] No religious symbols, no plus-shaped sparkles, no writing, no grid lines or labels.

## For whoever wires it in

The installed frames were made from the same six grids with the plants painted
on their own. Each cutout was scaled to its growth stage and placed over the
existing bare bed. Use the original 180 × 155 bed at (0, 0) for a normal crop and
at (0, 25) for a tall crop, and export lossless WebP to keep the bed pixels.

Cut each cell: remove the background, then crop with **one shared box per crop** that matches the existing patch exactly: the bed must land on
the same 180 x 155 px rectangle `obj-farm_patch-0` fills (the cell's frame, y = 63 to 294, scaled by 180 / 268), extended upwards to 180 x 180
for the tall crops. Save as `assets/world/obj-farm_patch-<crop>-<stage>.webp` (stage 2, 3 or 4, as `farmStage` numbers them), at most 200 px on
the longest side. Then, in one commit with the files (`tests/render.test.mjs` keeps `WORLD_ART` in lock-step with `assets/world/`):

- **`WORLD_ART`** (`src/render/sprites.js`): one line next to the generic patches, for example

  ```js
  // Each crop in its own patch at stages 2-4 (FA-1 to FA-6); the tall crops are 180 x 180, so their box is taller but the bed keeps its scale.
  ...Object.fromEntries(CROPS.flatMap(([id]) => [2, 3, 4].map((s) => [`obj-farm_patch-${id}-${s}`, [42, TALL_CROPS.has(id) ? 42 : 36, 15]]))),
  ```

  The fit is `min(42 / 180, box height / picture height)`, so `[42, 42, 15]` for a 180 x 180 picture keeps the same 0.233 scale as
  `[42, 36, 15]` for 180 x 155, and the foot stays where it is: the bed is pixel-for-pixel where it was. Register only crops whose files exist.
- **`worldArtKey`**: for a farm, use the crop's picture at stages 2 to 4 when it is registered, else the generic one:

  ```js
  if (t === 'farm') { const s = farmStage(obj), own = `obj-farm_patch-${obj.crop}-${s}`; return s >= 2 && WORLD_ART[own] ? own : `obj-farm_patch-${s}`; }
  ```
- **`readyWorldArtKey`** preloads a farm's frames as `<prefix>0` to `<prefix>4` and holds an earlier loaded frame while the next decodes. With a
  crop key the prefix becomes `obj-farm_patch-<crop>-`, whose `-0` and `-1` do not exist. Make the farm's frame list the generic `-0`, `-1` and the
  crop's own `-2` to `-4` (falling back to generic for an unregistered crop), so planting, growing and harvesting never flash the drawn stand-in.
- **`tests/render.test.mjs`** checks that every `WORLD_ART` key names a real object after stripping `obj-` and a trailing `-<n>`:
  `obj-farm_patch-chilli-2` strips to `farm_patch-chilli`. Add a line that also strips a crop id (for example
  `.replace(/^farm_patch-[a-z_]+$/, 'farm_patch')`, checking the crop is in `CROP_BY_ID`), and a small test that a ripe chilli patch picks
  `obj-farm_patch-chilli-4` and an unregistered crop falls back to `obj-farm_patch-4`.
- Nothing is saved differently (`obj.crop` is already saved), so saves are unaffected. The home's patches and Gardens by the Bay's use the same object.

