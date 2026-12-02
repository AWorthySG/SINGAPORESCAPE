# BS-01: the six starter bosses

A-Worthy Adventure (live: https://aworthysg.github.io/SINGAPORESCAPE/) now has six low-level "starter" bosses (levels 10 to 59)
round Kampong Glam and in the gentle regions, so a new player has a fair first boss fight (`STARTER_BOSSES` in
`src/data/npcs.js`). They have no paintings yet: each wears its species' monster painting for now, drawn bigger, with the
game's gold crown and boss aura on top (`assets/creatures/species/<family>.webp` and that species' moving parts). This sheet,
**BS-01, 6 pictures**, gives each its own boss painting.

**Deliver as:** `BS-01.png` - **Canvas:** 1536 x 1024 px - **Grid:** 3 x 2 of 512 px cells (6 used)
**Attach:** each boss's stand-in species painting (`assets/creatures/species/{red_junglefowl,smooth_otter,mud_crab,hornbill,water_monitor,house_crow}.webp`)
as the creature reference, and three existing boss paintings as style references, e.g.
`assets/creatures/bosses/ubin_stone_frog.webp`, `assets/creatures/bosses/buaya_putih.webp` and `assets/creatures/bosses/kranji_bullfrog_emperor.webp`.

## Prompt (copy everything in the box)

```
Create ONE image: a 1536 x 1024 px sprite sheet, 3 columns x 2 rows of equal 512 x 512 px cells (6 subjects).

SUBJECT: Boss creatures for a cosy RPG set on a stylised Singapore, matching the attached reference boss paintings: one boss per cell, full body, standing on the ground, three-quarter view facing right (like the attached references), filling about 80% of the cell, readable at 64 px. Each is the big "boss" of an ordinary creature (the attached species paintings show the ordinary one): clearly the same animal, but larger, prouder and with a boss's look, a crown-like feature of its own and a touch of character from its story below. These are the first bosses a new player meets: friendly-looking, a little comic, confident rather than scary.

STYLE: A-Worthy die-cut sticker style: cute chibi proportions (big head, small body), thick clean navy ink outlines (#22304A, never black), soft pastel-bright colours, big expressive eyes, gentle cel shading with one soft highlight from the top-left, friendly even when fierce. Painted like the attached boss references, never flat vector clip art and never realistic.

COSY AND FAMILY-FRIENDLY (strict): no blood, gore, bones, skulls, visible sharp teeth or fangs, red eyes or anything spooky, no weapons, no real-world religious symbols, no flags, and no letters, numbers or writing (no signs or labels on any prop).

BACKGROUND: Plain flat pure white background (#FFFFFF), no texture, no shadow on the ground, no vignette. Do NOT add a white sticker border or outline glow: the game adds its own border. Every subject has a continuous navy outline so it can be cut out cleanly.

LAYOUT: An exact grid of equal, invisible cells (no grid lines, no labels, no numbers, no text anywhere). One subject per cell, read left to right, top to bottom, each centred with its feet on an invisible ground line at about 92% of the cell height and about 8% empty margin; subjects never touch, overlap or cross into another cell.

CELLS, in reading order. These descriptions are instructions only: never write any of this text, names or numbers in the image.
Cell 1 (row 1, column 1): Jago, the Rooster King (level 10, a red junglefowl): a plump, puffed-up red junglefowl rooster twice the size of the attached one, chest out, beak open mid-crow, a tall scarlet comb shaped like a little crown with three rounded points, glossy copper and gold neck feathers, a sweeping arch of dark green-blue tail feathers, sturdy yellow legs; proud and a bit pompous, the kampong's alarm clock.
Cell 2 (row 1, column 2): Datin Berang, the Otter Matriarch (level 20, a smooth-coated otter): a large, sleek brown otter sitting up tall on her tail like a matriarch, cream throat and chest, whiskers fanned, a little crown of reed leaves and one pink water-lily flower tucked behind her ear, a shiny wet highlight on her fur, a small fish held proudly in her paws; motherly and bossy, head of the reservoir's otter family.
Cell 3 (row 1, column 3): Sergeant Ketam, the Mud Crab Marshal (level 30, a mud crab): a big olive-brown mud crab standing high on its legs, two huge rounded claws raised in a smart salute, a little sailor-style cap made from a cockle shell on its head, stalk eyes with bushy "eyebrows", a tiny whistle on a cord; a stern but comic drill sergeant of the beach.
Cell 4 (row 2, column 1): Kenyalang, the Hornbill of Ubin (level 40, an oriental pied hornbill): a large black-and-white pied hornbill perched on a short mossy branch stub, a huge cream-yellow bill with a tall rounded casque on top like a crown, kind eyes with long lashes, white tail tips fanned, wings half open as if about to drum; wise, motherly and grand, keeper of Pulau Ubin's old trees.
Cell 5 (row 2, column 2): Biawak Besar, the Wetland Monitor (level 51, a water monitor lizard): a long, heavy grey-green water monitor lying low with its head raised, pale yellow speckles in neat bands down its back, a long forked pink tongue flicking, a thick curling tail, sleepy half-lidded eyes and a smug little smile, a ring of wetland reeds and one mudskipper friend sitting on its back; an unbothered old uncle sunning on the boardwalk.
Cell 6 (row 2, column 3): Ah Gagak, the Hawker Crow Boss (level 59, a house crow): a large glossy black-and-ash-grey house crow strutting with its wings tucked behind like a boss, a cheeky grin in its eyes, a tiny gold-coloured clothes-peg "crown" clipped on its head feathers, one foot resting on an overturned blue plastic hawker tray with a single grain of rice on it, a plump chicken drumstick held in its beak; a lovable rascal, never menacing.
```

## Cells and the files they become

| # | Boss | Npc id | Level | Region | Signature move | Today (stand-in) | Repo file |
|---|---|---|---|---|---|---|---|
| 1 | Jago, the Rooster King | `jago_rooster_king` | 10 | Bukit Timah (just north of Kampong Glam) | Dawn Crow | `species/red_junglefowl.webp` + crown | `assets/creatures/bosses/jago_rooster_king.webp` |
| 2 | Datin Berang, the Otter Matriarch | `datin_berang` | 20 | MacRitchie Reservoir | Splash Tackle | `species/smooth_otter.webp` + crown | `assets/creatures/bosses/datin_berang.webp` |
| 3 | Sergeant Ketam, the Mud Crab Marshal | `sergeant_ketam` | 30 | Sentosa Beach | Pincer Drill | `species/mud_crab.webp` + crown | `assets/creatures/bosses/sergeant_ketam.webp` |
| 4 | Kenyalang, the Hornbill of Ubin | `kenyalang_ubin` | 40 | Pulau Ubin | Casque Drum | `species/hornbill.webp` + crown | `assets/creatures/bosses/kenyalang_ubin.webp` |
| 5 | Biawak Besar, the Wetland Monitor | `biawak_besar` | 51 | Sungei Buloh Wetlands | Tail Swipe | `species/water_monitor.webp` + crown | `assets/creatures/bosses/biawak_besar.webp` |
| 6 | Ah Gagak, the Hawker Crow Boss | `gagak_hawker_boss` | 59 | Marina Bay | Snatch and Peck | `species/house_crow.webp` + crown | `assets/creatures/bosses/gagak_hawker_boss.webp` |

Each cell is cut out, run through `tools/unify_creatures.py`, sized to 320 px and saved as
`assets/creatures/bosses/<npcId>.webp` (see AGENTS.md, "Art pipeline"). Then, in the same commit:

- add the six ids to `BOSS_ART` in `src/render/sprites.js` (the render test keeps it in lock-step with the files);
- the boss then draws its own painting and no longer borrows its species' parts or the drawn crown (it already wears its own);
- in `tests/render.test.mjs`, the battle-bar portrait check for `d.starter` bosses can go back to expecting `/bosses/`
  (and `tests/starterbosses.test.mjs`'s "wears a painted species' art" test should then expect the boss painting);
- add their portrait crops (`tools/` portrait measurement, `src/data/portraitcrops.js`) as for any new boss painting.

If the sheet comes out cramped, ask for one boss at a time with the same STYLE, FAMILY-FRIENDLY and BACKGROUND paragraphs
and that cell's description. A part rig for each (like the RB sheets) can follow later; until then the painting moves as
one picture, like the other bosses without parts.
