# What still needs painting, part 2 (December 2026)

**Status: delivered and wired.** The owner's part 2 artwork covered every sheet
below, with a `RIG-LAYERS.json` giving each rig's plan, fit, ground and layer
order. The pivots were set from each part's visible bounds; nudge them in
`src/render/creatureRigs.js` if a part swings oddly.

After the December artwork, a scan of every art registry against the files
on disk found three gaps left. Every item, skill, prayer, spell, ability,
class hero, mascot and hero rig now has its own painting; these don't:

| Sheets | What | Pictures | Today in the game |
|---|---|---|---|
| [RS-275 to RS-289](#rs-275-to-rs-289-moving-parts-for-15-newer-monsters) | Moving parts for 15 newer monsters | 15 sheets | each glides as one picture |
| [BS-03](#bs-03-moving-parts-for-7-newer-bosses) | Moving parts for 7 newer bosses | 7 sheets | each glides as one picture |
| [TF-01 to TF-10](#tf-01-to-tf-10-the-52-named-town-residents) | The 52 named town residents, one painting each | 10 sheets | each borrows another townsperson's picture, recoloured |

**Please include a `RIG-LAYERS.json` with the rig sheets, as with the
December delivery**: frame size, back-to-front order, action swaps and each
part's bounds. It made the December rigs quick to wire.

---

## Shared rules (already inside every prompt below)

```
STYLE: A-Worthy die-cut sticker style: cute chibi proportions, thick clean navy ink outlines (#22304A, never black), soft pastel-bright colours, gentle cel shading with one soft highlight from the top-left, painted exactly like the attached references, never flat vector clip art and never realistic.

COSY AND FAMILY-FRIENDLY (strict): friendly even when fierce, no blood, gore, bones, skulls, visible sharp teeth or fangs, red eyes or anything spooky, no real-world religious symbols, no flags, no brands or logos, and no letters, numbers or writing anywhere.

BACKGROUND: Plain flat pure white background (#FFFFFF), no texture, no ground shadow, no vignette. Do NOT add a white sticker border or outline glow: the game adds its own. Every part or figure has its own continuous navy outline so it can be cut out cleanly.
```

**How a parts sheet works** (rig sheets only): every cell is the same frame,
with the creature in the same pose, place and size. Each cell shows only one
part, in exactly the place that part sits on the whole creature, so stacking
the cells rebuilds the creature. Where one part covers another, the covered
part is still painted in full.

---

## RS-275 to RS-289: moving parts for 15 newer monsters

These monsters arrived with the bestiary expansion and are painted, but have
no parts. Make one sheet per monster. Paste the template, fill in the
brackets from that monster's row in the table, and attach its painting
(`assets/creatures/species/<family>.webp`) plus two parts of a finished rig
with the same body plan (the "Format reference" column).

```
Create ONE image: a parts sheet, [CANVAS], [GRID]. Use the first [N] cells (reading order) and leave any others empty white.

SUBJECT: The attached [NAME] ([LOOK]), cut into separate animation layers for a game. Every cell is the SAME frame with the creature in the SAME pose, position and size as the attached painting, [FACING], its lowest point on an invisible ground line at about 90% of the cell height. Each cell shows ONLY its one part, in exactly the place that part sits on the whole creature, so stacking all the cells rebuilds it. Parts covered by other parts are still painted in full.

STYLE: A-Worthy die-cut sticker style, exactly like the attached painting: cute chibi proportions, thick clean navy ink outlines (#22304A, never black), soft pastel-bright colours, gentle cel shading, one soft highlight from the top-left.

COSY AND FAMILY-FRIENDLY (strict): friendly even when fierce, no visible sharp teeth or fangs, nothing scary, no letters, numbers or writing anywhere.

BACKGROUND: Plain flat pure white (#FFFFFF), no shadow. Do NOT add a white sticker border. Every part has its own continuous navy outline.

CELLS, in reading order (instructions only, never write them):
[PARTS]
```

**Body plans: the [PARTS] lists** (copy the one the table names):

- **QUAD (8 cells):** 1 body: the body without head, legs or tail. 2 head: the head, mouth closed. 3 head_open: the same head, mouth open. 4 front_near: the near front leg. 5 front_far: the far front leg (behind the body). 6 back_near: the near back leg. 7 back_far: the far back leg (behind the body). 8 tail: the tail.
- **TURTLE (6 cells):** 1 body: the shell and body without head or flippers. 2 head: the head, mouth closed. 3 head_open: the same head, mouth open. 4 front_near: the near front flipper. 5 front_far: the far front flipper (behind the shell). 6 back_near: the near back flipper.
- **FROG (7 cells):** 1 body: the body without head or legs. 2 head: the head, mouth closed. 3 head_open: the same head, mouth open. 4 front_near: the near front leg. 5 front_far: the far front leg. 6 back_near: the near back leg with its webbed foot. 7 back_far: the far back leg.
- **CRAWL (7 cells):** 1 body: the shell and body without claws or legs. 2 claw: the near (big) claw, closed. 3 claw_open: the same claw, open. 4 claw_far: the far claw. 5 legs_near: the near walking legs. 6 legs_far: the far walking legs (behind the body). 7 tail: the tail or tail fan.
- **FLIER (6 cells):** 1 body: the body and head without wings or legs. 2 feet: the legs only. 3 wing_near: the near wing (pair), open. 4 wing_near_down: the same near wing swept down mid-flap. 5 wing_far: the far wing (pair), open (behind the body). 6 wing_far_down: the same far wing swept down mid-flap.
- **BUG (8 cells):** 1 body: the shell without head or legs. 2 head: the head with its antennae. 3 head_attack: the same head, determined, antennae raised. 4 arm_near: the near front leg. 5 arm_far: the far front leg. 6 leg_near: the near back legs. 7 leg_far: the far back legs. 8 cape: the shell's rim lifted a little, as when it puffs its warning scent.
- **WISP (4 cells):** 1 body: the glowing body with no face. 2 face: its calm face only. 3 face_attack: the same face, determined. 4 lower: the trailing wisp or tail beneath it.
- **SQUID (4 cells):** 1 body: the mantle and head with its eyes. 2 lower: the fins along the mantle. 3 arm_near: the near group of arms. 4 arm_far: the far group of arms (behind the body).

**Grids** (all 1536 x 1024 unless noted):
- 4 cells: a **1024 x 1024 canvas, 2 x 2 grid of 512 px cells**.
- 6 cells: **3 x 2 grid of 512 px cells**.
- 7 or 8 cells: **3 x 3 grid of 512 x 341 px cells**.

| Sheet | Family (file names) | Name and look | Plan | Facing | Format reference |
|---|---|---|---|---|---|
| RS-275 | `banded_palm_civet` | Banded Palm Civet: a striped night hunter from the old fruit groves, crouched to spring | QUAD | side-on three-quarter, facing right | `wild_boar_body`, `wild_boar_head` |
| RS-276 | `mangrove_fiddler_shrimp` | Mangrove Fiddler Shrimp: one raised oversized claw that shoots a water jet | CRAWL | side-on three-quarter, facing right | `mud_crab_body`, `mud_crab_claw` |
| RS-277 | `mosaic_shield_bug` | Mosaic Shield Bug: a shield-shaped shell patterned like mosaic tiles | BUG | three-quarter, facing right | `kopitiam_cockroach_body`, `kopitiam_cockroach_head` |
| RS-278 | `scarlet_darter` | Scarlet Darter: a dragonfly with red wings that pauses before diving | FLIER | three-quarter, facing right | `atlas_moth_body`, `atlas_moth_wing_near` |
| RS-279 | `copperback_horseshoe` | Copperback Horseshoe Crab: a copper-shelled horseshoe crab that rattles its shell | CRAWL | three-quarter, facing right | `horseshoe_crab_body`, `horseshoe_crab_tail` |
| RS-280 | `rainwindow_spirit` | Rainwindow Spirit: a rain spirit with glowing eyes, like rain on a window | WISP | facing right | `will_o_wisp_body`, `will_o_wisp_face` |
| RS-281 | `tideline_terrapin` | Tideline Terrapin: an old-stone shell hiding a nimble swimmer | TURTLE | side-on three-quarter, facing right | `mangrove_terrapin_body`, `mangrove_terrapin_head` |
| RS-282 | `saltglass_tern` | Saltglass Tern: a tern whose wings catch the light like sea glass | FLIER | three-quarter, facing right | `kingfisher_body`, `kingfisher_wing_near` |
| RS-283 | `needlewing_moth` | Needlewing Moth: long wings like a tuft of pine needles, dusty | FLIER | facing the viewer, wings either side | `atlas_moth_body`, `atlas_moth_wing_near` |
| RS-284 | `canopy_lantern_beetle` | Canopy Lantern Beetle: an amber glow through the seams of its carapace | FLIER | three-quarter, facing right, wing cases open | `atlas_moth_body`, `atlas_moth_wing_near` |
| RS-285 | `drumroot_pangolin` | Drumroot Pangolin: drums the roots with its tail before rolling into a ball | QUAD | side-on three-quarter, facing right | `pangolin_body`, `pangolin_tail` |
| RS-286 | `starlit_quill` | Starlit Quill: a drifting feather of light above the terrace | WISP | facing right | `will_o_wisp_body`, `will_o_wisp_lower` |
| RS-287 | `bronze_pistol_shrimp` | Bronze Pistol Shrimp: a bronze shrimp with one oversized snapping claw | CRAWL | side-on three-quarter, facing right | `mud_crab_body`, `mud_crab_claw` |
| RS-288 | `longfin_reef_squid` | Longfin Reef Squid: a reef squid with long fins whose mantle darkens before inking | SQUID | three-quarter, facing right | `moon_jellyfish_body`, `moon_jellyfish_lower` |
| RS-289 | `malayan_flying_frog` | Malayan Flying Frog: a green tree frog with wide webbed feet for gliding | FROG | three-quarter, facing right | `bullfrog_body`, `bullfrog_head` |

The format references are in `assets/creatures/species/rig/<name>.webp`.

**Files:** each part becomes
`assets/creatures/species/rig/<family>_<part>.webp`, keeping its full frame.

**Wiring:** for each monster, add an entry to `RIG_DATA` in
`src/render/creatureRigs.js` as the December block did: `plan` (QUAD → `quad`,
TURTLE → `quad`, FROG → `quad`, CRAWL → `crawl`, FLIER → `flier`, BUG →
`biped`, WISP → `float`, SQUID → `float`), then `kind: 'species'`, `fit` and
`ground` measured, `order` from the JSON, and pivots from the bounds. Fliers
whose wings sit either side of the body get `amp: { wing_near: 0.5,
wing_far: -0.5 }` and `acting: { wing_near: NEAR_WING_DOWN }`.

---

## BS-03: moving parts for 7 newer bosses

The same seven-part boss format as BS-02. Make one sheet per boss. Attach its
painting (`assets/creatures/bosses/<id>.webp`) and
`assets/creatures/bosses/rig/sea_eagle_sovereign_head.webp` and
`sea_eagle_sovereign_limb_strike.webp` as the format reference.

```
Create ONE image: a 1536 x 1024 px parts sheet, [GRID]. Use the first 8 cells (reading order); leave any others empty white.

SUBJECT: The attached boss, [BOSS NAME], cut into separate animation layers for a game. Every cell is the SAME frame with the boss in the SAME pose, position and size as the attached painting, its lowest point on an invisible ground line at about 92% of the cell height; each of cells 1 to 7 shows ONLY its one part, in exactly the place that part sits on the whole boss, so stacking those cells rebuilds the boss. Parts covered by other parts are still painted in full. Cell 8 shows the whole boss put together, as a check.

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

**Grids:**
- **Tall:** 4 columns x 2 rows of 384 x 512 px cells.
- **Wide:** 3 columns x 3 rows of 512 x 341 px cells.

| Boss (id) | Grid | BASE | HEAD | ROAR | LIMB | LIMB2 | STRIKE | TAIL |
|---|---|---|---|---|---|---|---|---|
| Bellroot Warden (`bellroot_warden`), a walking mangrove with a brass bell heart | Tall | the trunk with the brass bell heart, without crown, branch-arms or roots | the leafy crown with its face, calm | with the mouth open in a deep gong-like call and the leaves shaking | the near branch-arm | the far branch-arm (behind the trunk) | the near branch-arm swung forward in a sweep | the tangle of walking roots |
| Porcelain Tide Queen (`porcelain_tide_queen`), a porcelain crab monarch mended by the tides | Wide | the blue-and-white porcelain shell and body, without claws or legs | the eye stalks with her little porcelain crown | with the crown tilted and the mouthparts open in a regal command | the near claw, closed | the far claw | the near claw open and lunging | the walking legs |
| Monsoon Weaver (`monsoon_weaver`), a storm sailing on manta wings | Wide | the storm-cloud body, without head, wings or tail | the cloud head with its face, calm | with the mouth open in a thunder rumble, small sparks round it | the near manta wing | the far manta wing (behind the body) | the near manta wing swept high mid-beat | the long trailing manta tail and its rain streamers |
| Breakwater Terrapin (`breakwater_terrapin`), a terrapin with a sea-glass reef of a shell | Wide | the reef-glass shell and body, without head, flippers or tail | the head, mouth closed | with the mouth open in a booming call | the near front flipper | the far front flipper (behind the shell) | the near front flipper raised mid-stroke | the short tail and back flippers |
| Needlewing Matriarch (`needlewing_matriarch`), the pine-needle moth queen | Tall | the furry body and head without wings | the head with its feathery antennae and little crown of pine needles | with the antennae swept back and the mouth open | the near wing pair, open | the far wing pair, open (behind the body) | the near wing pair swept down, scattering pale dust | the plump abdomen |
| Canopy Lantern (`canopy_lantern`), the oldest lantern beetle in Mandai | Wide | the glowing carapace and body, without head, wing cases or abdomen | the head with its antennae | with the antennae raised and the mouthparts open | the near wing case, raised | the far wing case (behind the body) | the near wing case flung wide with the wing beneath blurred | the golden glowing abdomen |
| Eclipse Archivist (`eclipse_archivist`), a wisp scholar that records eclipses in a ledger | Tall | the robed wisp body, without head, arms or lower wisp | the head with its eclipse halo, calm | with the eyes wide and the mouth open, the halo flaring | the near arm holding the open ledger | the far arm holding a quill | the near arm raising the ledger high, pages flying | the trailing lower wisp |

**Files:** cells 1 to 7 become `assets/creatures/bosses/rig/<id>_<part>.webp`
(`base`, `head`, `head_roar`, `limb`, `limb2`, `limb_strike`, `tail`).

**Wiring:** `plan: 'boss'` entries in `RIG_DATA`, as the six starter bosses
had.

---

## TF-01 to TF-10: the 52 named town residents

Each town has named residents with jobs and stories (`src/data/townResidents.js`).
Each borrows another townsperson's painting, recoloured, so pairs look like
twins (Nur Hana and Cik Salma, for example). This set gives each one their own
painting. Make one sheet per town.

**Attach:** two existing townsfolk paintings as style references, e.g.
`assets/creatures/townsfolk/rq_priya.webp` and `life_ubin_dad.webp`.

**Template:**

```
Create ONE image: a 1536 x 1024 px character sheet, [GRID]. Use the first [N] cells (reading order) and leave any others empty white.

SUBJECT: Townsfolk for a cosy RPG set on a stylised Singapore, matching the attached references exactly: each is a Baby A-Worthling, a cream capsule-shaped head and body with a small navy cross on the forehead, rosy cheeks and a big friendly smile, with their own hairstyle or hat, outfit and the prop their job needs. One person per cell, full body, standing, facing the viewer at a gentle three-quarter angle, feet on an invisible ground line at about 92% of the cell height, filling about 80% of the cell height, readable at 48 px. Each person must look clearly different from the others (hair, hat, outfit colours and prop).

STYLE: A-Worthy die-cut sticker style: cute chibi proportions, thick clean navy ink outlines (#22304A, never black), soft pastel-bright colours, gentle cel shading with one soft highlight from the top-left, painted exactly like the attached references.

COSY AND FAMILY-FRIENDLY (strict): no real-world religious symbols, no flags, no brands or logos, and no letters, numbers or writing anywhere (labels, tickets and notices are blank or have plain lines).

BACKGROUND: Plain flat pure white background (#FFFFFF), no ground shadow. Do NOT add a white sticker border: the game adds its own. Every figure has a continuous navy outline.

LAYOUT: An exact grid of equal, invisible cells (no grid lines, no labels, no names). One person per cell, centred, never touching another cell.

CELLS, in reading order (instructions only, never write any of this):
[CELLS]
```

**Grid:** a 3 x 2 grid of 512 px cells. Ubin has seven residents, so its sheet
uses 4 x 2 cells of 384 x 512 px.

### TF-01 Kampong Glam (5)
```
1 Nur Hana: a cloth worker, a measuring tape looped round her wrist, a batik-print top in teal and gold, a pincushion on her other wrist.
2 Rahim: looks after the courtyard and its shared tools, a cap, a khaki work shirt, holding a broom and a small toolbox.
3 Rani: carrying the little recipe cards she swaps with her neighbours, a coral sari-style top, a fan of blank recipe cards and a small tiffin carrier.
4 Cik Salma: a pair of cooking tongs tucked into her apron, a lilac kurung-style top under a cream apron, holding a plate of kuih.
5 Faris: carries a little tin of plant labels, a green polo, a gardening trowel and a tin of blank wooden labels.
```

### TF-02 Chinatown (5)
```
1 Jia Min: a lantern maker with glue on her fingertips, a red samfu top, holding a half-made round paper lantern.
2 Uncle Hock: an herbalist sorting paper packets by scent, round glasses, a grey cardigan, a small wooden tray of folded paper packets.
3 Aifong: counts the market takings for her family's stall, a floral blouse, a small abacus and a coin pouch at her waist.
4 Xiu Lan: trims the edge of a red paper lantern with small scissors, two neat hair buns, a jade-green top.
5 Ah Beng: repairs the drawers of a travelling medicine chest, a white singlet and blue shorts, holding a little wooden drawer and a screwdriver.
```

### TF-03 Pulau Ubin (7, 4 x 2 grid of 384 x 512 px cells)
```
1 Pak Salleh: a jetty handyman with a pencil behind one ear, a songkok-style cap, a blue work shirt, a coil of rope.
2 Mariam: a basket mender soaking strips of cane, a sage kurung-style top, a half-woven basket and cane strips.
3 Kenny: a bicycle hire hand with oil on his knuckles, a striped tee, a bicycle pump and a small spanner.
4 Pak Hassan: tests a length of wood against a straightedge, a wide straw hat, a brown work shirt, a plank and a ruler.
5 Lina Teo: holds a length of fishing cord and a wooden float, a yellow rain jacket, rubber boots.
6 Mak Aminah: checks the seedlings in the shared garden, a flowered top, a tray of small seedlings, gardening gloves.
7 Auntie Siew: wipes down the tables before the next boat, a short perm, an apron over a pastel blouse, a cloth and a spray bottle with no label.
```

### TF-04 Marina Bay (5)
```
1 Maya Seow: organises the gatherings on the promenade, a smart navy jacket, a clipboard with blank sheets and a small whistle.
2 Jolene Ng: carries stock between the market tables, a pink apron, a stack of small boxes.
3 Wei Shen: a lighting technician with a pouch of lamp fittings, a black tee with a tool belt, a coil of fairy lights.
4 Imran Low: a musician with a hand-written programme tucked behind his music stand, a waistcoat, holding a violin and a folded music stand.
5 Celia Tan: writes the garden programme in chalk, a beret, a small A-frame chalkboard with plain chalk lines, a stick of chalk.
```

### TF-05 Punggol (5)
```
1 Auntie Fen: a riverside cook with a folded towel over one shoulder, a hair net, a white apron, a wok spatula.
2 Samir: a boardwalk volunteer checking which rail needs fixing, a green volunteer vest, a small hammer and a notebook.
3 Elaine: a waterway regular who keeps a list of local birds, a bucket hat, binoculars, a small notebook.
4 Meena: setting out a stack of enamel plates, a marigold top, a stack of blue-rimmed enamel plates.
5 Han Wei: one trouser knee dusty from planting, a cap worn backwards, a sapling in a pot, a small spade.
```

### TF-06 Kranji (5)
```
1 Muthu: the village seed keeper with a tin full of labelled envelopes, a white shirt and sarong, an open tin of small blank envelopes.
2 Nur Iman: the nursery grower brushing soil off a stack of pots, a green apron, three stacked terracotta pots.
3 Ah Hoon: an orchard hand with raffia round his thumb, a wide farmer's hat, a basket of rambutans.
4 Nasreen: carries a seed tray balanced on one arm, a mint gardening bandana, a tray of sprouting seedlings.
5 Jit Singh: setting a clean vial into a wooden rack, a lab-style apron, a small wooden rack of glass vials.
```

### TF-07 Temasek dig camp (5)
```
1 Farah: the camp archivist with a ledger under her elbow, a safari vest, round glasses, a thick ledger.
2 Prakash: a conservator brushing grit from a finds tray, a sun hat, a soft brush and a shallow tray with pottery shards.
3 Mei Qi: a camp cook airing a bundle of dry firewood, a bandana, an apron, a bundle of sticks.
4 Suraya: holds a paintbrush no thicker than a matchstick, an artist's smock, a tiny brush and a small pot.
5 Ming An: turns a new clay cup between his palms, a potter's apron with clay smudges, a fresh clay cup.
```

### TF-08 The Rift outpost (5)
```
1 Halimah: the outpost quartermaster with a tidy stack of tally slips, a sturdy coat with many pockets, blank slips on a clip.
2 Yusuf: a ward tender checking the fittings on his lamp, a long coat, a glowing violet lamp on a pole.
3 Linette: a stargazer keeping a weather log for the watch, a starry scarf, a brass telescope and a notebook.
4 Idris: inspects a hammer handle for cracks, a leather apron, a big wooden-handled hammer.
5 Esme: has replaced the glass in a weather-beaten lantern, a hooded cloak, holding the repaired lantern glowing softly.
```

### TF-09 Transit Road (5)
```
1 Suhana: keeps the neighbours' notices dry under a clear cover, a raincoat, a clipboard of blank notices under clear plastic.
2 Leena: a community gardener with a handful of dry seed pods, a sun visor, a canvas tote of seed pods.
3 Arun: on his way home with a breakfast packet, an office shirt with rolled sleeves, a little wrapped packet in a plastic bag (no writing).
4 Mala: writes plant names on the backs of old envelopes, a cardigan, a pencil and a fan of envelopes with plain lines.
5 Daniel Ong: carries a wooden stool with a leg that needs sanding, a denim apron, the stool and a sanding block.
```

### TF-10 Changi Village (5)
```
1 Dev: a jetty watch keeper with a list of tide times, a navy windbreaker, a clipboard with plain lines and a lantern.
2 Noreen: a net mender with cord and a wooden shuttle, a straw hat, a fishing net over one arm.
3 Jasmine: a village courier with canvas panniers, a cycling cap, two canvas bags over her shoulders.
4 Suresh: fans the grill with a plaited palm leaf, a chef's cap, a plaited palm fan and grill tongs.
5 Adeline Goh: keeps a row of finished wooden floats beside her bench, a woven hat, three painted wooden fishing floats.
```

**Files:** each cell becomes `assets/creatures/townsfolk/<id>.webp`, 256 px
tall:

| Sheet | Ids, in cell order |
|---|---|
| TF-01 | `town_kampong_hana`, `town_kampong_rahim`, `town_kampong_rani`, `town_kampong_salma`, `town_kampong_faris` |
| TF-02 | `town_chinatown_jia_min`, `town_chinatown_hock`, `town_chinatown_aifong`, `town_chinatown_xiu`, `town_chinatown_beng` |
| TF-03 | `town_ubin_salleh`, `town_ubin_mariam`, `town_ubin_kenny`, `town_ubin_hassan`, `town_ubin_lina`, `town_ubin_aminah`, `town_ubin_siew` |
| TF-04 | `town_marina_maya`, `town_marina_jolene`, `town_marina_wei`, `town_marina_imran`, `town_marina_celia` |
| TF-05 | `town_punggol_fen`, `town_punggol_samir`, `town_punggol_elaine`, `town_punggol_meena`, `town_punggol_han` |
| TF-06 | `town_kranji_muthu`, `town_kranji_iman`, `town_kranji_hoon`, `town_kranji_nasreen`, `town_kranji_jit` |
| TF-07 | `town_temasek_farah`, `town_temasek_prakash`, `town_temasek_meiqi`, `town_temasek_suraya`, `town_temasek_ming` |
| TF-08 | `town_rift_halimah`, `town_rift_yusuf`, `town_rift_linette`, `town_rift_idris`, `town_rift_esme` |
| TF-09 | `town_transit_suhana`, `town_transit_leena`, `town_transit_arun`, `town_transit_mala`, `town_transit_daniel` |
| TF-10 | `town_changi_dev`, `town_changi_noreen`, `town_changi_jasmine`, `town_changi_suresh`, `town_changi_adeline` |

**Wiring:** add the ids to `TOWN_ART` in `src/render/sprites.js`. A resident
in `TOWN_ART` stops borrowing (the `TOWN_RESIDENTS` alias loop skips it), and
`tests/render.test.mjs` keeps the set in lock-step with the files.
