# PRF-3 · Property Agent and Middle Manager

Two new playable classes. They ship with stand-in art: the heroes are recoloured from the
Civil Servant (Agent) and the Bus Captain (Manager), and the stickers were drawn in code.
This brief replaces every stand-in with a painting. File names stay the same, so wiring a
delivery means copying the files over the stand-ins.

**Tone.** Both classes poke gentle fun at the clichés of the job: the Agent swears every unit
is rare, won't last and is very near the MRT (a brisk 25-minute walk), carries an Open House
signboard with a curling "Open House Sunday" sticker and a lanyard of keys to units it has
never seen; the Manager points at everything with a laser pointer, assigns action items,
circles back, takes things offline and drinks from a "World's Okayest Manager" mug. Keep it
cosy and family-friendly. The joke is the job's habits, never a real person, agency, property
portal, company, developer, brand or government body: no logos, no real signage, no lettering.
The only marks allowed are the few named below (a little red house, a half-filled star, a red
dot, a tick).

COSY AND FAMILY-FRIENDLY: soft shapes, warm light, happy faces, nothing scary, rude or mean.

## PRF-3A · Hero sheet

Transparent 1536 × 1024 PNG, a 3 × 2 grid of 512 × 512 cells with clear gutters, one figure per cell.

| Cell | Picture | Export | Game file |
|---|---|---|---|
| Top left | Agent portrait: Baby A-Worthling in a butter-yellow blazer over a white shirt and navy tie, a red lanyard with a blank agent card, a tiny red house pin, neatly combed hair, mitten hands and feet | WebP, transparent, 256 px tall | `assets/creatures/hero/property_agent.webp` |
| Top centre | Agent body only (no hands, no feet), facing the viewer | WebP, transparent, 236 px tall | `assets/creatures/hero/mascot/property_agent.webp` |
| Top right | Agent body from behind, same size and outline as top centre | WebP, transparent, 236 px tall | `assets/creatures/hero/mascot/property_agent-back.webp` |
| Bottom left | Manager portrait: Baby A-Worthling in a slate-blue business-casual shirt with the sleeves rolled up, a lanyard with a blank pass, a pen in the shirt pocket, a neat side quiff, mitten hands and feet | WebP, transparent, 256 px tall | `assets/creatures/hero/middle_manager.webp` |
| Bottom centre | Manager body only, facing the viewer | WebP, transparent, 236 px tall | `assets/creatures/hero/mascot/middle_manager.webp` |
| Bottom right | Manager body from behind, same size and outline as bottom centre | WebP, transparent, 236 px tall | `assets/creatures/hero/mascot/middle_manager-back.webp` |

The front and back bodies of one class must have the same width and height (`tests/puppet-heroes.test.mjs`).

### Copy-paste hero prompt

Create a transparent 1536 × 1024 sprite sheet for SingaporeScape in a three-column, two-row grid.
Match the reference Baby A-Worthlings exactly: cream capsule body, navy forehead cross, rosy cheeks,
deep navy ink outline, white die-cut sticker border and soft watercolour shading. Top row: an eager
Property Agent in a butter-yellow blazer over a white shirt and navy tie, a red lanyard with a blank
card and a tiny red house pin; first a full portrait with mitten hands and round feet, then the same
body without hands or feet seen from the front, then from behind. Bottom row: a cheerful Middle
Manager in a slate-blue business-casual shirt with rolled sleeves, a lanyard with a blank pass and a
pen in the pocket; the same three views. Empty hands, no props, no lettering, no logos, no scenery.
Gentle, affectionate humour about the jobs; cosy and family-friendly.

## PRF-3B · Rig layers

The game keeps six layers per profession under `assets/creatures/hero/rig/` (the class's
fallback rig; `tests/hero-animation-coverage.test.mjs` keeps them in lock-step). Cut them from the
finished PRF-3A portrait exactly as PRF-1 describes: every layer on the portrait's own canvas,
slight overlap at the sleeve seams.

| Layer | Agent file | Manager file |
|---|---|---|
| Body | `assets/creatures/hero/rig/property_agent-body.webp` | `assets/creatures/hero/rig/middle_manager-body.webp` |
| Head | `…/property_agent-head.webp` | `…/middle_manager-head.webp` |
| Near arm | `…/property_agent-near.webp` | `…/middle_manager-near.webp` |
| Far arm | `…/property_agent-far.webp` | `…/middle_manager-far.webp` |
| Left foot | `…/property_agent-left.webp` | `…/middle_manager-left.webp` |
| Right foot | `…/property_agent-right.webp` | `…/middle_manager-right.webp` |

Measure the new elbows and hands and update the two rows in `GRIPS` (and, if the pose differs,
`SWINGS`) in `src/render/professionArt.js`. The stand-ins reuse the Civil Servant's and the Bus
Captain's rows.

## PRF-3C · Weapon sheet

Transparent 1536 × 768 PNG, a 6 × 3 grid of 256 × 256 cells. Export each as a transparent
160 × 160 WebP with the art inside 144 × 144. Keep the grip where the stand-in has it: the
signboard's rubber handle at the bottom left of its pole (20% across, 82% down), the laser
pointer held near its back end (24% across, 78% down); `src/render/heldWeapons.js` anchors the
hand there.

| Cell | Sticker | Game file |
|---|---|---|
| Row 1, 1 | Bronze Open House signboard: a pole with a rubber grip, a framed cream board with a little red house and two lines of "details", a pink "Open House Sunday" sticker curling off the top corner (no lettering) | `assets/icons/item-bronze_open_house_sign.webp` |
| Row 1, 2 | "Prime District" A-Worthy signboard: gold pole and frame, pink gems at the corners | `assets/icons/item-aworthy_open_house_sign.webp` |
| Row 1, 3 | Badang's ascended signboard: carved stone pole, gold frame, little boulders at the corners, sparkles | `assets/icons/item-sig_spirit_of_badang_property_agent.webp` |
| Row 1, 4 | Crane Colossus's: crane-yellow pole with hazard stripes, steel-grey frame | `assets/icons/item-sig_tuas_crane_colossus_property_agent.webp` |
| Row 1, 5 | Kusu Tortoise's: shell-green frame with a hexagon pattern | `assets/icons/item-sig_kusu_tortoise_property_agent.webp` |
| Row 1, 6 | Supertree's: violet pole, teal frame with little glowing blossoms | `assets/icons/item-sig_supertree_guardian_property_agent.webp` |
| Row 2, 1 | Kraken's: coral-pink pole, a tentacle curling round the frame ("sea view") | `assets/icons/item-sig_sentosa_kraken_property_agent.webp` |
| Row 2, 2 | Ah Gagak's: glossy crow-black pole, indigo frame, a feather tucked in the corner | `assets/icons/item-sig_gagak_hawker_boss_property_agent.webp` |
| Row 2, 3 | Slag Titan's: charcoal pole, molten-orange frame | `assets/icons/item-sig_slag_titan_property_agent.webp` |
| Row 2, 4 | Bronze laser pointer: a pen-shaped tube with a pocket clip and a red button, a thin red beam to a bright red dot | `assets/icons/item-bronze_laser_pointer.webp` |
| Row 2, 5 | "Corner Office" A-Worthy laser pointer: gold tube, pink gem button, green gems, sparkles | `assets/icons/item-aworthy_laser_pointer.webp` |
| Row 2, 6 | Todak King's ascended pointer: a swordfish-blue tube, very pointed, silver fins, sparkles | `assets/icons/item-sig_todak_king_middle_manager.webp` |
| Row 3, 1 | Drowned Admiral's: navy tube with brass bands | `assets/icons/item-sig_drowned_admiral_middle_manager.webp` |
| Row 3, 2 | Typhoon Mother's: storm-grey tube with cyan swirls | `assets/icons/item-sig_typhoon_mother_middle_manager.webp` |
| Row 3, 3 | Bunian Queen's: forest-green tube with gold leaves (hard to spot in meetings) | `assets/icons/item-sig_bunian_queen_middle_manager.webp` |
| Row 3, 4 | Demon Lord's: crimson tube with tiny horns on the cap, ember gems | `assets/icons/item-sig_demon_lord_middle_manager.webp` |
| Row 3, 5 | Sergeant Ketam's: crab-orange tube with a claw clip | `assets/icons/item-sig_sergeant_ketam_middle_manager.webp` |
| Row 3, 6 | Hantu Tinggi's: pale lilac, slightly see-through tube (very tall, very quiet) | `assets/icons/item-sig_hantu_tinggi_middle_manager.webp` |

The twelve other metal tiers (iron, steel, mithril, adamant, rune, dragon, obsidian, orichalcum,
jade, starmetal, celestial, eternal) are recolours of the bronze painting, keeping its alpha
silhouette: `assets/icons/item-<metal>_open_house_sign.webp` and `assets/icons/item-<metal>_laser_pointer.webp`.

### Copy-paste weapon prompt

Create 18 isolated item stickers for SingaporeScape on a transparent 1536 × 768 sheet in a six-column,
three-row grid, in the order of the weapon table. Match the references' deep navy outlines, white
die-cut border and gentle watercolour shading. Signboards run diagonally from a rubber grip at the
bottom left up a pole to a framed board at the top right showing a little red house and two blank
lines; the bronze one has a pink sticker curling off one corner. Laser pointers are pen-shaped tubes
running diagonally from the bottom left, with a pocket clip and a red button, sending a thin red beam
to a bright red dot at the top right. Signature versions keep the same silhouette and grip but change
the materials and add the boss motif named in the table. No people, no scenery, no real brands,
agencies or logos, no lettering. Playful and cosy.

## PRF-3D · Class gear, abilities and action items

Transparent 1024 × 1024 PNG, a 4 × 4 grid of 256 × 256 cells. Class gear exports at 160 × 160;
ability and spell medallions export at 128 × 128 (round medallion, like the references).

| Cell | Sticker | Game file |
|---|---|---|
| Row 1, 1 | Lanyard of keys: a red cord, a key ring with three mismatched keys and a blank paper tag | `assets/icons/item-class_gear_property_agent.webp` |
| Row 1, 2 | Gilded lanyard of keys: gold cord, gold keys, sparkles | `assets/icons/item-gilded_class_gear_property_agent.webp` |
| Row 1, 3 | Okayest manager mug: a white coffee mug, steam, a gold star on the front only half filled in | `assets/icons/item-class_gear_middle_manager.webp` |
| Row 1, 4 | Gilded okayest mug: gold mug, the same half-filled star, sparkles | `assets/icons/item-gilded_class_gear_middle_manager.webp` |
| Row 2, 1 | Rare Unit, Won't Last: a little house with an hourglass running out | `assets/icons/ability-rare_unit.webp` |
| Row 2, 2 | Many Interested Parties: three small, eager buyers in a row | `assets/icons/ability-many_interested_parties.webp` |
| Row 2, 3 | Viewing by Appointment: a calendar page with a clock in the corner (running late) | `assets/icons/ability-viewing_by_appointment.webp` |
| Row 2, 4 | Close the Deal: a big key with a red bow | `assets/icons/ability-close_the_deal.webp` |
| Row 3, 1 | Low-Hanging Fruit: two cherries hanging low from a branch | `assets/icons/ability-low_hanging_fruit.webp` |
| Row 3, 2 | Synergy: two arrows chasing each other round in a circle | `assets/icons/ability-synergy.webp` |
| Row 3, 3 | Out of Office: a palm tree, a sun and a patch of sand | `assets/icons/ability-out_of_office.webp` |
| Row 3, 4 | Reply All: an envelope with two curved reply arrows | `assets/icons/ability-reply_all.webp` |
| Row 4, 1 | Quick Sync: a stopwatch | `assets/icons/spell-quicksync_strike.webp` |
| Row 4, 2 | Per My Last Email: an envelope with a red "!" badge | `assets/icons/spell-lastemail_strike.webp` |
| Row 4, 3 | Let's Circle Back: one thick circular arrow | `assets/icons/spell-circleback_strike.webp` |
| Row 4, 4 | Let's Take This Offline: a door hanger with a crescent moon (do not disturb) | `assets/icons/spell-offline_strike.webp` |

### Copy-paste icon prompt

Create 16 isolated stickers for SingaporeScape on a transparent 1024 × 1024 sheet in a four-column,
four-row grid, in the order of the table. Row 1: two accessories each for a Property Agent (a red
lanyard with a ring of mismatched keys) and a Middle Manager (a coffee mug with a half-filled gold
star), plain then gilded. Rows 2–4: round ability medallions with a soft coloured disc, matching the
reference ability icons' navy rim and watercolour shading, each showing one bold, readable symbol
from the table. Friendly, gently funny, cosy and family-friendly. No real brands, agencies, apps,
companies or logos, and no lettering (the "!" badge is the only mark).

## Wiring and checks

1. Treat the delivery zip as untrusted data (see `docs/HANDOVER.md`). Verify each file against its
   `DELIVERY-MANIFEST.json` SHA-256, then copy it **unchanged** over the stand-in at the path in the tables.
2. Nothing new needs registering: the files replace stand-ins already registered by
   `src/data/professions.js`, `src/data/abilities.js`, `src/data/magic.js`, `src/data/classEquipment.js`
   and `src/data/bossWeapons.js`, and kept in lock-step by `tests/render.test.mjs`,
   `tests/puppet-heroes.test.mjs` and `tests/hero-animation-coverage.test.mjs`.
3. Bump the hero version (`?v=` in `heroArtSrc`, `src/render/sprites.js`) only if phones keep showing
   the stand-in after a deploy.
4. If a painted grip moved, update `open_house_sign` / `laser_pointer` in `POSE` and `AWORTHY_HIGHLIGHT`
   in `src/render/heldWeapons.js`, and the two `GRIPS` rows in `src/render/professionArt.js`.
5. Run `tests/render.test.mjs`, `tests/puppet-heroes.test.mjs`, `tests/hero-animation-coverage.test.mjs`,
   `tests/agent-manager.test.mjs` and `node tools/modulepreload.mjs --check`, then look at both
   classes on the iPhone 13 preset: the class picker, a fight with each ability, and the inventory.
