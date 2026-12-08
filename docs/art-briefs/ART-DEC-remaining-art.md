# What still needs painting (December 2026)

**Status: delivered and wired.** The owner's December artwork covered every
sheet below (and the PRF-2/3/4 repaints), with a `RIG-LAYERS.json` giving each
rig's frame, layer order and part bounds. The rigs' pivots were set from those
bounds; nudge them in `src/render/creatureRigs.js` if a part swings oddly.

This brief lists every picture the game still draws in code or borrows from
somewhere else, with copy-paste prompts for ChatGPT (or any image generator).
Make one sheet per prompt, attach the reference files it names, and send the
sheets back as usual. Each section says which files a sheet becomes and how
they get wired in.

| Sheet | What it is | Pictures | Today in the game |
|---|---|---|---|
| [IC-63](#ic-63-empyrean-glyphs-17-icons) | Empyrean (tier VII) glyphs | 17 | drawn vector icons |
| [IC-64](#ic-64-empyrean-charms-and-building-materials-20-icons) | Empyrean charms, plank, nails and lantern stand | 20 | drawn vector icons |
| [UI-7](#ui-7-four-hud-icons) | HUD icons: Log, Objective, Arena, Auto | 4 | borrowed icons (clipboard, compass, attack, battle shield) |
| [RS-272 to RS-274](#rs-272-to-rs-274-moving-parts-for-the-last-three-monsters) | Moving parts for the lantern moth, puddle wisp and verge boar | 18 parts | each glides as one picture |
| [BS-02](#bs-02-moving-parts-for-the-six-starter-bosses) | Moving parts for the six starter bosses | 6 sheets, 7 parts each | each boss glides as one picture |
| [FX-3](#fx-3-fireworks-optional) (optional) | Firework bursts | 6 | drawn in code |
| [Repaints](#repaints-already-briefed) | Six job classes' gaps | see PRF-2/3/4 | painted, with gaps |

---

## Shared rules (paste these into every prompt)

Every prompt below already includes these paragraphs. They are here so you can
reuse them for anything else.

```
STYLE: A-Worthy die-cut sticker style: cute chibi proportions, thick clean navy ink outlines (#22304A, never black), soft pastel-bright colours, gentle cel shading with one soft highlight from the top-left, painted like the attached references, never flat vector clip art and never realistic.

COSY AND FAMILY-FRIENDLY (strict): no blood, gore, bones, skulls, visible sharp teeth or fangs, red eyes or anything spooky, no real-world religious symbols, no flags, no brands or logos, and no letters, numbers or writing anywhere.

BACKGROUND: Plain flat pure white background (#FFFFFF), no texture, no ground shadow, no vignette. Do NOT add a white sticker border or outline glow: the game adds its own. Every subject has a continuous navy outline so it can be cut out cleanly.

LAYOUT: An exact grid of equal, invisible cells (no grid lines, no labels, no numbers, no text anywhere). One subject per cell, read left to right, top to bottom, centred, with about 8% empty margin; subjects never touch, overlap or cross into another cell.
```

---

## IC-63: Empyrean glyphs (17 icons)

Enchanting glyphs come in seven tiers. Tiers I to VI are painted
(`assets/icons/item-<kind>_glyph_<1-6>.webp`); tier VII, Empyrean, still uses
drawn vector icons. Tier VI is a gold tablet with a lilac gem on top and the
glyph's emblem in its window. Tier VII should look clearly finer: the
iridescent violet-pearl of the other Empyrean things.

**Deliver as:** `IC-63.png`, 1536 x 1024 px, a 6 x 4 grid of 256 px cells (17 used).
**Attach:** six tier VI glyphs as emblem references (`item-ember_glyph_6.webp`,
`item-frost_glyph_6.webp`, `item-storm_glyph_6.webp`, `item-ward_glyph_6.webp`,
`item-leech_glyph_6.webp`, `item-echo_glyph_6.webp`) and
`item-empyrean_nacre.webp` as the material reference.

```
Create ONE image: a 1536 x 1024 px icon sheet, 6 columns x 4 rows of equal 256 x 256 px cells. Use the first 17 cells (reading order) and leave cells 18 to 24 empty white.

SUBJECT: Inventory icons for a cosy RPG: magic "glyph" tablets of the highest tier, Empyrean. Each is the same shape as the attached gold tier VI glyph tablets (a rounded arched tablet with a window in the middle and a gem on top), but made of iridescent pearl-white and soft violet opal like the attached Empyrean nacre, with a fine silver-lilac filigree rim, a small glowing prism gem on top and two or three tiny four-point star sparkles. Inside each window is that glyph's emblem, in its own colour, glowing softly. Seen straight on, filling about 80% of the cell, readable at 40 px.

STYLE: A-Worthy die-cut sticker style: thick clean navy ink outlines (#22304A, never black), soft pastel-bright colours, gentle cel shading with one soft highlight from the top-left, painted like the attached references, never flat vector clip art and never realistic.

COSY AND FAMILY-FRIENDLY (strict): no blood, skulls, fangs or anything spooky, no real-world religious symbols, no letters, numbers or writing anywhere (the Roman numerals are NOT drawn).

BACKGROUND: Plain flat pure white background (#FFFFFF), no texture, no shadow, no vignette. Do NOT add a white sticker border: the game adds its own. Every icon has a continuous navy outline.

LAYOUT: An exact grid of equal, invisible cells (no grid lines, no labels, no numbers). One icon per cell, centred, about 8% margin, never touching another cell.

CELLS, in reading order (these words are instructions only, never write them):
1 Ember: an orange flame (#ff8a3d).
2 Frost: a pale blue snowflake (#7fd4ff).
3 Storm: a yellow lightning bolt (#f5d34a).
4 Ward: a periwinkle round shield (#8fb0ff).
5 Thorns: a purple curl of thorny vine (#c07ae0), rounded thorns, not sharp.
6 Renewal: a green sprouting leaf pair (#6fd08a).
7 Leech: a rosy-red droplet with a tiny heart in it (#e2485e).
8 Precision: a target ring with a dot in the centre, teal.
9 Sunder: a small armour plate cracked in two, slate grey.
10 Gale: a white-and-mint wind swirl.
11 Bulwark: a sturdy little castle-wall tower, stone blue.
12 Tide: a curling blue wave.
13 Swiftfoot: a small winged boot, sky blue.
14 Venom: a lime-green droplet with two bubbles.
15 Echo: three nested sound-ripple arcs, lilac.
16 Riposte: two crossed blunt practice swords with a curved arrow round them, silver.
17 Quake: a brown boulder with a crack and three little stones jumping off it.
```

**Files:** each cell becomes `assets/icons/item-<kind>_glyph_7.webp` at 160 px
(`ember`, `frost`, `storm`, `ward`, `thorns`, `renewal`, `leech`, `precision`,
`sunder`, `gale`, `bulwark`, `tide`, `swiftfoot`, `venom`, `echo`, `riposte`,
`quake`, in that order).

**Wiring:** in `src/render/icons.js`, `ITEM_ART` filters out
`_glyph_7` ids ("Empyrean has its own vector icons"). Drop that part of the
filter, keep `tests/render.test.mjs` in lock-step, and compare tiers VI and VII
side by side in the Enchanting window.

---

## IC-64: Empyrean charms and building materials (20 icons)

Charms are round medallions on a cord (`item-<kind>_charm_grand.webp` is the
best painted one). The Empyrean charm still uses a drawn icon, and so do three
Empyrean construction materials.

**Deliver as:** `IC-64.png`, 1536 x 1024 px, a 6 x 4 grid of 256 px cells (20 used).
**Attach:** `item-ember_charm_grand.webp`, `item-ward_charm_grand.webp`,
`item-empyrean_nacre.webp`, `item-heartwood_plank.webp`, `item-rune_nails.webp`
and `item-starwood_lantern_stand.webp`.

```
Create ONE image: a 1536 x 1024 px icon sheet, 6 columns x 4 rows of equal 256 x 256 px cells. Use the first 20 cells (reading order) and leave cells 21 to 24 empty white.

SUBJECT: Inventory icons for a cosy RPG. Cells 1 to 17 are magic charms of the highest tier, Empyrean: the same shape as the attached gold grand charms (a round medallion hanging from a short cord loop at the top), but the rim is iridescent pearl-white and soft violet opal like the attached Empyrean nacre, with fine silver-lilac filigree, a lilac ribbon cord and two tiny four-point star sparkles. Each medallion's centre shows that charm's emblem in its own colour. Cells 18 to 20 are building materials of the same Empyrean family. Seen straight on or at a gentle three-quarter angle like the references, filling about 80% of the cell, readable at 40 px.

STYLE: A-Worthy die-cut sticker style: thick clean navy ink outlines (#22304A, never black), soft pastel-bright colours, gentle cel shading with one soft highlight from the top-left, painted like the attached references, never flat vector clip art and never realistic.

COSY AND FAMILY-FRIENDLY (strict): no blood, skulls, fangs or anything spooky, no real-world religious symbols, no letters, numbers or writing anywhere.

BACKGROUND: Plain flat pure white background (#FFFFFF), no texture, no shadow, no vignette. Do NOT add a white sticker border: the game adds its own. Every icon has a continuous navy outline.

LAYOUT: An exact grid of equal, invisible cells (no grid lines, no labels, no numbers). One icon per cell, centred, about 8% margin, never touching another cell.

CELLS, in reading order (these words are instructions only, never write them):
1 Ember charm: an orange flame. 2 Frost charm: a pale blue snowflake. 3 Storm charm: a yellow lightning bolt. 4 Ward charm: a periwinkle round shield. 5 Thorns charm: a purple curl of rounded thorny vine. 6 Renewal charm: a green leaf sprout. 7 Leech charm: a rosy-red droplet with a tiny heart. 8 Precision charm: a teal target ring with a centre dot. 9 Sunder charm: a cracked slate-grey armour plate. 10 Gale charm: a white-and-mint wind swirl. 11 Bulwark charm: a stone-blue castle-wall tower. 12 Tide charm: a curling blue wave. 13 Swiftfoot charm: a small sky-blue winged boot. 14 Venom charm: a lime-green droplet with two bubbles. 15 Echo charm: three lilac sound-ripple arcs. 16 Riposte charm: two crossed blunt silver practice swords with a curved arrow. 17 Quake charm: a brown boulder with a crack and little jumping stones.
18 Empyrean plank: one wooden plank like the attached heartwood plank, with violet wood grain (#7256bc and #c5b4f3) and a faint violet glow along its edges.
19 Empyrean nails: a small bundle of three nails like the attached rune nails, in iridescent violet-silver metal.
20 Empyrean lantern stand: a latticed wooden lantern stand like the attached starwood lantern stand, in violet-grained wood, giving off a soft violet light from its lantern.
```

**Files:** cells 1 to 17 become `assets/icons/item-<kind>_charm_empyrean.webp`
(same kind order as IC-63); 18 to 20 become `item-empyrean_plank.webp`,
`item-empyrean_nails.webp` and `item-empyrean_lantern_stand.webp`. All 160 px.

**Wiring:** drop the `_charm_empyrean` part of the `ITEM_ART` filter in
`src/render/icons.js`, add the three building ids to `ITEM_ART`, keep
`tests/render.test.mjs` in lock-step, and check the Construction and
Enchanting windows.

---

## UI-7: four HUD icons

Four HUD spots gained icons in December by borrowing existing pictures. Each
deserves its own:

| Spot | Borrowing today | Wanted |
|---|---|---|
| The chat log's "Log" title | `ui-report` (clipboard) | a chat log |
| The objective card's header | `ui-compass` | an objective |
| The Arena quick action | `ui-attack` | the Arena (PvP duels) |
| The Auto button when nothing is running | `ui-auto-battle` (sword and shield) | "auto" in general |

**Deliver as:** `UI-7.png`, 1024 x 1024 px, a 2 x 2 grid of 512 px cells.
**Attach:** `ui-auto-battle.webp`, `ui-auto-gather.webp`, `ui-faith-cross.webp`
and `ui-compass.webp` as style references.

```
Create ONE image: a 1024 x 1024 px icon sheet, 2 columns x 2 rows of equal 512 x 512 px cells (4 icons).

SUBJECT: Small HUD button icons for a cosy RPG, matching the attached icons: chunky, simple shapes that still read at 24 px, free-standing stickers with no background disc or frame, seen straight on, each filling about 80% of its cell.

STYLE: A-Worthy die-cut sticker style: thick clean navy ink outlines (#22304A, never black), soft pastel-bright colours, gentle cel shading with one soft highlight from the top-left, painted like the attached references, never flat vector clip art and never realistic.

COSY AND FAMILY-FRIENDLY (strict): nothing scary, no real-world religious symbols, no brands or logos, and no letters, numbers or writing anywhere (speech bubbles hold plain lines, not words).

BACKGROUND: Plain flat pure white background (#FFFFFF), no texture, no shadow, no vignette. Do NOT add a white sticker border: the game adds its own. Every icon has a continuous navy outline.

LAYOUT: An exact grid of equal, invisible cells (no grid lines, no labels, no numbers). One icon per cell, centred, about 8% margin.

CELLS, in reading order (these words are instructions only, never write them):
1 Chat log: a cream speech bubble overlapping a smaller mint speech bubble behind it, the front bubble holding three short rounded grey lines like text.
2 Objective: a small rolled-open parchment map with a dotted path leading to a red map pin standing on it.
3 Arena: two crossed wooden practice swords with rounded tips behind a small gold trophy cup with two handles.
4 Auto: a teal circular arrow loop (two curved arrows chasing each other round a circle) with a tiny gold gear in the middle.
```

**Files:** `assets/icons/ui-chat-log.webp`, `ui-objective.webp`,
`ui-arena.webp` and `ui-auto.webp`, 128 px.

**Wiring:**
- `index.html`: point the Log title's image at `ui-chat-log`, and the idle Auto
  image (`data-auto-mode=""`) at `ui-auto`.
- `src/ui/hudease.js`: `trackerHTML` uses `ui-compass`; change it to
  `ui-objective`.
- `src/game/quickbar.js`: the `arena` window entry's icon becomes
  `{ play: 'ui-arena' }`.
- `src/render/icons.js`: add the four names to `PLAY_ICONS`.

---

## RS-272 to RS-274: moving parts for the last three monsters

Nearly every monster species is cut into moving parts. Only three still glide
as one picture: the lantern moth, the puddle wisp and the verge boar (Transit
Road's three, December batch 01). Each sheet cuts one painted creature into
layers that stack back into the whole creature.

**How a parts sheet works:** every cell holds one part, drawn at the same size
and in the same place it has in the whole creature. Put all the cells on top of
one another and the creature is whole again. Where one part covers another, the
covered part is still painted in full, so it looks right when it moves.

### RS-272: lantern moth (6 parts)

**Deliver as:** `RS-272.png`, 1536 x 1024 px, a 3 x 2 grid of 512 px cells.
**Attach:** `assets/creatures/species/lantern_moth.webp` (the creature), and
`species/rig/atlas_moth_wing_near.webp` and `atlas_moth_wing_near_down.webp`
(how a wing part looks).

```
Create ONE image: a 1536 x 1024 px parts sheet, 3 columns x 2 rows of equal 512 x 512 px cells.

SUBJECT: The attached lantern moth (an amber-winged moth drawn to streetlamps), cut into separate animation layers for a game. Every cell is the SAME 512 x 512 frame with the moth in the SAME position and size, three-quarter view facing right, its feet on an invisible ground line at about 90% of the cell height; each cell shows ONLY its one part, in exactly the place that part sits on the whole moth, so stacking all the cells rebuilds the moth. Parts that are covered by other parts are still painted in full.

STYLE: A-Worthy die-cut sticker style, exactly like the attached moth: cute chibi proportions, thick clean navy ink outlines (#22304A, never black), soft pastel-bright colours, gentle cel shading, one soft highlight from the top-left.

COSY AND FAMILY-FRIENDLY (strict): nothing scary, no letters, numbers or writing anywhere.

BACKGROUND: Plain flat pure white (#FFFFFF), no shadow. Do NOT add a white sticker border. Every part has its own continuous navy outline.

CELLS, in reading order (instructions only, never write them):
1 body: the body, head and antennae, without wings or legs.
2 feet: the little legs only.
3 wing_near: the near wing pair, open and level.
4 wing_near_down: the same near wing pair, swept down mid-flap.
5 wing_far: the far wing pair (behind the body), open and level.
6 wing_far_down: the same far wing pair, swept down mid-flap.
```

### RS-273: puddle wisp (4 parts)

**Deliver as:** `RS-273.png`, 1024 x 1024 px, a 2 x 2 grid of 512 px cells.
**Attach:** `species/puddle_wisp.webp`, and `species/rig/will_o_wisp_body.webp`
and `will_o_wisp_face.webp` (how a wisp's parts are split).

```
Create ONE image: a 1024 x 1024 px parts sheet, 2 columns x 2 rows of equal 512 x 512 px cells.

SUBJECT: The attached puddle wisp (a cool blue glimmer that skims puddles), cut into separate animation layers for a game. Every cell is the SAME 512 x 512 frame with the wisp in the SAME position and size, its lowest point at about 90% of the cell height; each cell shows ONLY its one part, in exactly the place it sits on the whole wisp, so stacking all the cells rebuilds it. Covered parts are still painted in full.

STYLE: A-Worthy die-cut sticker style, exactly like the attached wisp: thick clean navy ink outlines (#22304A, never black), soft pastel-bright colours, gentle cel shading, one soft highlight from the top-left.

COSY AND FAMILY-FRIENDLY (strict): nothing scary, friendly eyes, no letters, numbers or writing anywhere.

BACKGROUND: Plain flat pure white (#FFFFFF), no shadow. Do NOT add a white sticker border. Every part has its own continuous navy outline.

CELLS, in reading order (instructions only, never write them):
1 body: the round glowing body, with no face.
2 lower: the wispy trailing tail and the little splash of puddle water beneath it.
3 face: its calm friendly face (eyes and small smile) only.
4 face_attack: the same face, determined, with puffed cheeks as if blowing a gust.
```

### RS-274: verge boar (8 parts)

**Deliver as:** `RS-274.png`, 1536 x 1024 px, a 3 x 3 grid of 512 x 341 px
cells (8 used).
**Attach:** `species/verge_boar.webp`, and `species/rig/wild_boar_body.webp`,
`wild_boar_head.webp` and `wild_boar_front_near.webp` (how a boar is split).

```
Create ONE image: a 1536 x 1024 px parts sheet, 3 columns x 3 rows of equal 512 x 341 px cells. Use the first 8 cells (reading order); leave the 9th empty white.

SUBJECT: The attached verge boar (a stocky roadside boar), cut into separate animation layers for a game. Every cell is the SAME frame with the boar in the SAME position and size, side-on three-quarter view facing right, its hooves on an invisible ground line at about 90% of the cell height; each cell shows ONLY its one part, in exactly the place that part sits on the whole boar, so stacking all the cells rebuilds the boar. Covered parts are still painted in full.

STYLE: A-Worthy die-cut sticker style, exactly like the attached boar: cute chibi proportions, thick clean navy ink outlines (#22304A, never black), soft pastel-bright colours, gentle cel shading, one soft highlight from the top-left.

COSY AND FAMILY-FRIENDLY (strict): small rounded tusks only, no visible sharp teeth, nothing scary, no letters, numbers or writing anywhere.

BACKGROUND: Plain flat pure white (#FFFFFF), no shadow. Do NOT add a white sticker border. Every part has its own continuous navy outline.

CELLS, in reading order (instructions only, never write them):
1 body: the body without head, legs or tail.
2 head: the head, mouth closed.
3 head_open: the same head, mouth open in a grunt.
4 front_near: the near front leg.
5 front_far: the far front leg (behind the body).
6 back_near: the near back leg.
7 back_far: the far back leg (behind the body).
8 tail: the little curly tail.
```

**Files:** each part becomes
`assets/creatures/species/rig/<family>_<part>.webp` (`lantern_moth_…`,
`puddle_wisp_…`, `verge_boar_…`), on a 512 px canvas like the other species rigs.

**Wiring:** add a "Species rigs F14" block to `src/render/creatureRigs.js`,
copying the moth, wisp and boar rigs already there. Measure `ground` and `fit`
from the alpha, set the pivots by eye, and add the batch's test to
`tests/render.test.mjs`. `tests/sprite-bounds.test.mjs` uses one of these three
as its "unrigged" example: rewrite it around a made-up family (its failure
message says so).

---

## BS-02: moving parts for the six starter bosses

The six starter bosses have their own paintings now (BS-01). Because they have
no parts, each glides as one picture, while every other boss moves. Boss rigs
use seven parts.

**Make one sheet per boss.** The template below is shared; paste it with that
boss's line from the table.

**Deliver as:** `BS-02-<boss>.png`, 1536 x 1024 px:
- bosses that stand taller than they are long use a 4 x 2 grid of 384 x 512 px
  cells;
- long, low bosses (the crab and the monitor lizard) use a 3 x 3 grid of
  512 x 341 px cells.

The 8th cell is the whole boss, put together, as a check.

**Attach:** that boss's painting (`assets/creatures/bosses/<id>.webp`) and two
parts from a finished boss rig as the format reference, e.g.
`assets/creatures/bosses/rig/sea_eagle_sovereign_head.webp` and
`sea_eagle_sovereign_limb_strike.webp`.

```
Create ONE image: a 1536 x 1024 px parts sheet, [GRID]. Use the first 8 cells (reading order); leave any others empty white.

SUBJECT: The attached boss, [BOSS NAME], cut into separate animation layers for a game. Every cell is the SAME frame with the boss in the SAME pose, position and size as the attached painting, its feet on an invisible ground line at about 92% of the cell height; each of cells 1 to 7 shows ONLY its one part, in exactly the place that part sits on the whole boss, so stacking those cells rebuilds the boss. Parts covered by other parts are still painted in full. Cell 8 shows the whole boss put together, as a check.

STYLE: A-Worthy die-cut sticker style, exactly like the attached painting: cute chibi proportions, thick clean navy ink outlines (#22304A, never black), soft pastel-bright colours, gentle cel shading, one soft highlight from the top-left.

COSY AND FAMILY-FRIENDLY (strict): friendly even when fierce, no visible sharp teeth or fangs, no blood, nothing scary, no letters, numbers or writing anywhere.

BACKGROUND: Plain flat pure white (#FFFFFF), no shadow. Do NOT add a white sticker border. Every part has its own continuous navy outline.

CELLS, in reading order (instructions only, never write them):
1 base: [BASE]
2 head: [HEAD]
3 head_roar: the same head [ROAR]
4 limb: [LIMB]
5 limb2: [LIMB2]
6 limb_strike: [STRIKE]
7 tail: [TAIL]
8 the whole boss, put together.
```

| Boss (id) | GRID | BASE | HEAD | ROAR | LIMB | LIMB2 | STRIKE | TAIL |
|---|---|---|---|---|---|---|---|---|
| Jago, the Rooster King (`jago_rooster_king`) | 4 columns x 2 rows of 384 x 512 px cells | the body and legs, without head, wings or tail | the head with its crown comb, beak closed | with the beak wide open mid-crow | the near wing, folded | the far wing, folded (behind the body) | the near wing flung up and out mid-flap | the arch of tail feathers |
| Datin Berang, the Otter Matriarch (`datin_berang`) | 4 columns x 2 rows of 384 x 512 px cells | the body sitting up, without head, front paws or tail | the head with its reed crown and lily, mouth closed | with the mouth open in a bossy squeak | the near front paw holding the fish | the far front paw | the near front paw swiping forward | the thick tail she sits on |
| Sergeant Ketam, the Mud Crab Marshal (`sergeant_ketam`) | 3 columns x 3 rows of 512 x 341 px cells | the shell and walking legs, without claws | the eye stalks with the cockle-shell cap and the whistle | with the whistle blowing and the eyebrows raised | the near big claw, closed, in a salute | the far big claw | the near big claw open and lunging | the back pair of walking legs |
| Kenyalang, the Hornbill of Ubin (`kenyalang_ubin`) | 4 columns x 2 rows of 384 x 512 px cells | the body perched on its mossy branch stub, without head, wings or tail | the head with the big casque bill, bill closed | with the bill open as if calling | the near wing, half open | the far wing, half open (behind the body) | the near wing raised high, about to drum | the fanned white-tipped tail |
| Biawak Besar, the Wetland Monitor (`biawak_besar`) | 3 columns x 3 rows of 512 x 341 px cells | the long body and its back legs, with its mudskipper friend, without head, front legs or tail | the raised head, sleepy smile, mouth closed | with the mouth open and the forked tongue out | the near front leg | the far front leg | the near front leg reaching forward with claws spread | the long curling tail |
| Ah Gagak, the Hawker Crow Boss (`gagak_hawker_boss`) | 4 columns x 2 rows of 384 x 512 px cells | the body and legs on the blue hawker tray, without head, wings or tail | the head with the clothes-peg crown and the drumstick in its beak | with the beak open in a cheeky caw, drumstick dropped | the near wing, tucked | the far wing, tucked (behind the body) | the near wing swept forward in a swipe | the tail feathers |

**Files:** cells 1 to 7 become `assets/creatures/bosses/rig/<id>_<part>.webp`
(`base`, `head`, `head_roar`, `limb`, `limb2`, `limb_strike`, `tail`). Leave
cell 8 out.

**Wiring:** add the six rigs to `RIGS` in `src/render/sprites.js`, as a new
"Boss rigs" block copied from D7. Measure the parts like the earlier RB
sheets, set the pivots by eye where no metadata came with them, add the test to
`tests/render.test.mjs`, and compare each against its painting at boss size.
`drawCreature` uses the rig instead of the still painting as soon as `RIGS` has
the id.

---

## FX-3: fireworks (optional)

The festival fireworks are still drawn in code. This sheet is optional and
needs a small code change to use.

**Deliver as:** `FX-3.png`, 1536 x 1024 px, a 3 x 2 grid of 512 px cells.
**Attach:** two festival stickers as style references, e.g.
`assets/world/fest-lantern-red.webp` and `fest-diya.webp`.

```
Create ONE image: a 1536 x 1024 px sheet, 3 columns x 2 rows of equal 512 x 512 px cells (6 subjects).

SUBJECT: Firework bursts for a cosy RPG's festival nights, one per cell, seen straight on, each a round burst filling about 85% of the cell, drawn as soft sticker shapes (rounded star-tipped streaks and small dots), not photographic sparks.

STYLE: A-Worthy die-cut sticker style like the attached festival decorations: thick clean navy ink outlines (#22304A, never black) around each streak, soft pastel-bright colours, gentle cel shading.

COSY AND FAMILY-FRIENDLY (strict): no letters, numbers or writing anywhere.

BACKGROUND: Plain flat pure white (#FFFFFF), no glow beyond the outlines. Do NOT add a white sticker border.

LAYOUT: An exact grid of equal, invisible cells (no lines, no labels). One burst per cell, centred.

CELLS, in reading order (instructions only, never write them):
1 a red and gold chrysanthemum burst. 2 a teal and white willow burst with drooping trails. 3 a pink heart-shaped burst. 4 a gold star-shaped burst. 5 a green and yellow ring burst. 6 a purple and lilac peony burst with a sparkle in the middle.
```

**Files:** `assets/fx/firework-<1-6>.webp`, 256 px. The fireworks code in
`src/render/festivalfx.js` would draw these, scaled and faded, in place of its
drawn bursts.

---

## Repaints already briefed

The six job classes (Social Influencer, Financial Advisor, Property Agent,
Middle Manager, Startup Founder, Personal Trainer) have painted art, with a few
gaps that their briefs already cover, prompts included:

- The Startup Founder's hoodie is still black: PRF-4.
- Most signature weapons differ from the A-Worthy one only by gem colour; the
  briefs ask for each boss's motif (scales, a mane, pearls, tentacles):
  PRF-2, PRF-3, PRF-4.
- Their ability and spell icons are round medallions, while the older classes'
  are free-standing stickers: same briefs.

See README.md, "The six job send-up classes: painted, with a few gaps".
