# PRF-4 · Startup Founder and Personal Trainer

Two new playable classes. They ship with stand-in art: the heroes are recoloured from the
Unemployed (Founder) and the Bus Captain (Trainer), and the stickers were drawn in code.
This brief replaces every stand-in with a painting. File names stay the same, so wiring a
delivery means copying the files over the stand-ins.

**Tone.** Both classes poke gentle fun at the clichés of the job: the Founder lives in a hoodie,
pitches a marketplace for monsters, covers the laptop in stickers and always has about 18 months
of runway; the Trainer counts reps out loud, says "one more" five more times, carries a shaker and a
stopwatch and never, ever skips leg day. Keep it cosy and family-friendly. The joke is the job's
habits, never a real person, company, investor, brand, gym, app or product: no logos, no real
stickers or brand marks, no lettering apart from the few marks named below (“FOUNDER”, “AI”,
“</>”, “16”, “+1”, “A”).

COSY AND FAMILY-FRIENDLY: soft shapes, warm light, happy faces, nothing scary, rude or mean.

## PRF-4A · Hero sheet

Transparent 1536 × 1024 PNG, a 3 × 2 grid of 512 × 512 cells with clear gutters, one figure per cell.

| Cell | Picture | Export | Game file |
|---|---|---|---|
| Top left | Founder portrait: Baby A-Worthling in a charcoal-grey zip hoodie over a yellow tee, a hexagon sticker with a lightning bolt on the chest, a little curl of hair, mitten hands and feet | WebP, transparent, 256 px tall | `assets/creatures/hero/startup_founder.webp` |
| Top centre | Founder body only (no hands, no feet), facing the viewer | WebP, transparent, 236 px tall | `assets/creatures/hero/mascot/startup_founder.webp` |
| Top right | Founder body from behind, same size and outline as top centre | WebP, transparent, 236 px tall | `assets/creatures/hero/mascot/startup_founder-back.webp` |
| Bottom left | Trainer portrait: Baby A-Worthling in a bright orange gym polo with white piping, a stopwatch on a lanyard, a sweatband, a neat quiff, mitten hands and feet | WebP, transparent, 256 px tall | `assets/creatures/hero/personal_trainer.webp` |
| Bottom centre | Trainer body only, facing the viewer | WebP, transparent, 236 px tall | `assets/creatures/hero/mascot/personal_trainer.webp` |
| Bottom right | Trainer body from behind, same size and outline as bottom centre | WebP, transparent, 236 px tall | `assets/creatures/hero/mascot/personal_trainer-back.webp` |

The front and back bodies of one class must have the same width and height (`tests/puppet-heroes.test.mjs`).

### Copy-paste hero prompt

Create a transparent 1536 × 1024 sprite sheet for SingaporeScape in a three-column, two-row grid.
Match the reference Baby A-Worthlings exactly: cream capsule body, navy forehead cross, rosy cheeks,
deep navy ink outline, white die-cut sticker border and soft watercolour shading. Top row: an eager
Startup Founder in a charcoal-grey zip hoodie over a yellow tee, with a small hexagon sticker showing a
lightning bolt on the chest and a little curl of hair; first a full portrait with mitten hands and round
feet, then the same body without hands or feet seen from the front, then from behind. Bottom row: an
upbeat Personal Trainer in a bright orange gym polo with white piping, a stopwatch on a lanyard and a
sweatband over a neat quiff; the same three views. Empty hands, no props, no lettering, no logos, no
scenery. Gentle, affectionate humour about the jobs; cosy and family-friendly.

## PRF-4B · Rig layers

The game still keeps six layers per profession under `assets/creatures/hero/rig/` (the class's
fallback rig; `tests/hero-animation-coverage.test.mjs` keeps them in lock-step). Cut them from the
finished PRF-4A portrait exactly as PRF-1 describes: every layer on the portrait's own canvas,
slight overlap at the sleeve seams.

| Layer | Founder file | Trainer file |
|---|---|---|
| Body | `assets/creatures/hero/rig/startup_founder-body.webp` | `assets/creatures/hero/rig/personal_trainer-body.webp` |
| Head | `…/startup_founder-head.webp` | `…/personal_trainer-head.webp` |
| Near arm | `…/startup_founder-near.webp` | `…/personal_trainer-near.webp` |
| Far arm | `…/startup_founder-far.webp` | `…/personal_trainer-far.webp` |
| Left foot | `…/startup_founder-left.webp` | `…/personal_trainer-left.webp` |
| Right foot | `…/startup_founder-right.webp` | `…/personal_trainer-right.webp` |

Measure the new elbows and hands and update the two rows in `GRIPS` (and, if the pose differs,
`SWINGS`) in `src/render/professionArt.js`.

## PRF-4C · Weapon sheet

Transparent 1536 × 768 PNG, a 6 × 3 grid of 256 × 256 cells. Export each as a transparent
160 × 160 WebP with the art inside 144 × 144. Keep the grip where the stand-in has it: the laptop
held from the middle of its base (50% across, 86% down), the kettlebell from the top of its handle
(50% across, 20% down); `src/render/heldWeapons.js` anchors the hand there.

| Cell | Sticker | Game file |
|---|---|---|
| Row 1, 1 | Bronze laptop: an open laptop seen from behind its lid, the lid covered in stickers (a hexagon with a lightning bolt, a heart, a star, a “</>” tag, a round “AI” sticker), the base edge-on below | `assets/icons/item-bronze_laptop.webp` |
| Row 1, 2 | “Unicorn” A-Worthy laptop: gold lid, pastel-blue gem corners, the same stickers | `assets/icons/item-aworthy_laptop.webp` |
| Row 1, 3 | Jenglot’s ascended stealth laptop: midnight-gold lid, a tiny friendly doll-charm sticker, sparkles | `assets/icons/item-sig_jenglot_sovereign_startup_founder.webp` |
| Row 1, 4 | Monsoon Weaver’s: storm-grey lid with woven rain-thread stickers | `assets/icons/item-sig_monsoon_weaver_startup_founder.webp` |
| Row 1, 5 | Harimau’s: tiger-stripe lid | `assets/icons/item-sig_harimau_jadian_startup_founder.webp` |
| Row 1, 6 | Jembalang Lord’s: earthy brown lid with a mossy root sticker | `assets/icons/item-sig_jembalang_lord_startup_founder.webp` |
| Row 2, 1 | Scorpion King’s: sand-gold lid with a curled scorpion-tail sticker | `assets/icons/item-sig_sand_scorpion_king_startup_founder.webp` |
| Row 2, 2 | Ah Gagak’s: glossy black-feather lid with a little hawker-stall sticker | `assets/icons/item-sig_gagak_hawker_boss_startup_founder.webp` |
| Row 2, 3 | Bellroot’s: root-green lid with a small bronze bell sticker | `assets/icons/item-sig_bellroot_warden_startup_founder.webp` |
| Row 2, 4 | Bronze kettlebell: a round bell with a thick handle loop, a flat base and a small “16” plate on its belly | `assets/icons/item-bronze_kettlebell.webp` |
| Row 2, 5 | “Personal Best” A-Worthy kettlebell: gold, coral gems at its sides | `assets/icons/item-aworthy_kettlebell.webp` |
| Row 2, 6 | Badang’s ascended competition kettlebell: carved like a boulder in stone and gold (Badang the strongman), sparkles | `assets/icons/item-sig_spirit_of_badang_personal_trainer.webp` |
| Row 3, 1 | Crane Colossus’s: crane-yellow with rivets and a hook-shaped handle | `assets/icons/item-sig_tuas_crane_colossus_personal_trainer.webp` |
| Row 3, 2 | Oarfish’s: deep-sea blue with a glowing red fin crest | `assets/icons/item-sig_abyssal_oarfish_personal_trainer.webp` |
| Row 3, 3 | Krait Matriarch’s: soft black-and-cream bands | `assets/icons/item-sig_krait_matriarch_personal_trainer.webp` |
| Row 3, 4 | Buffalo King’s: earthy brown, the handle curved like horns | `assets/icons/item-sig_kranji_buffalo_king_personal_trainer.webp` |
| Row 3, 5 | Kenyalang’s: red-and-black with a hornbill-casque handle | `assets/icons/item-sig_kenyalang_ubin_personal_trainer.webp` |
| Row 3, 6 | Roach Queen’s: glossy chestnut shell with two cute antennae on the handle | `assets/icons/item-sig_kopitiam_roach_queen_personal_trainer.webp` |

The twelve other metal tiers (iron, steel, mithril, adamant, rune, dragon, obsidian, orichalcum,
jade, starmetal, celestial, eternal) are recolours of the bronze painting, keeping its alpha
silhouette: `assets/icons/item-<metal>_laptop.webp` and `assets/icons/item-<metal>_kettlebell.webp`.

### Copy-paste weapon prompt

Create 18 isolated item stickers for SingaporeScape on a transparent 1536 × 768 sheet in a six-column,
three-row grid, in the order of the weapon table. Match the references’ deep navy outlines, white
die-cut border and gentle watercolour shading. Laptops are open and seen from behind the lid, which is
covered in small cheerful stickers (a hexagon with a lightning bolt, a heart, a star, a “</>” tag and a
round “AI” sticker), with the base edge-on beneath; kettlebells are round bells under a thick handle loop
with a flat base and a small “16” plate. Signature versions keep the same silhouette and grip but change
the materials and add the boss motif named in the table. No people, no scenery, no real brands, company
logos or app icons, and no other lettering. Playful and cosy.

## PRF-4D · Class gear and abilities

Transparent 1024 × 768 PNG, a 4 × 3 grid of 256 × 256 cells. Class gear exports at 160 × 160;
ability medallions export at 128 × 128 (round medallion, like the references).

| Cell | Sticker | Game file |
|---|---|---|
| Row 1, 1 | Founder lanyard: slate-blue cord and a conference badge that says “FOUNDER” in big letters | `assets/icons/item-class_gear_startup_founder.webp` |
| Row 1, 2 | Gilded founder lanyard: gold cord and badge, sparkles | `assets/icons/item-gilded_class_gear_startup_founder.webp` |
| Row 1, 3 | Trainer’s stopwatch: orange cord, a round silver stopwatch with a red hand | `assets/icons/item-class_gear_personal_trainer.webp` |
| Row 1, 4 | Gilded trainer’s stopwatch: gold cord and case, sparkles | `assets/icons/item-gilded_class_gear_personal_trainer.webp` |
| Row 2, 1 | Disrupt: a slide whooshing into a cardboard box that cracks | `assets/icons/ability-disrupt.webp` |
| Row 2, 2 | Hockey-Stick Growth: a line that stays flat for ages, then shoots straight up | `assets/icons/ability-hockey_stick_growth.webp` |
| Row 2, 3 | Pivot: two curved arrows turning round, a small “?!” | `assets/icons/ability-pivot.webp` |
| Row 2, 4 | Series A: a big gold coin with an “A”, sparkles | `assets/icons/ability-series_a.webp` |
| Row 3, 1 | One More Rep: a kettlebell with “+1”, and a smaller red “+5” | `assets/icons/ability-one_more_rep.webp` |
| Row 3, 2 | Feel the Burn: a friendly orange flame | `assets/icons/ability-feel_the_burn.webp` |
| Row 3, 3 | Protein Shake: a shaker bottle with an orange lid, half full | `assets/icons/ability-protein_shake.webp` |
| Row 3, 4 | Never Skip Leg Day: a bent leg mid-squat in gym shorts and a trainer | `assets/icons/ability-never_skip_leg_day.webp` |

### Copy-paste icon prompt

Create 12 isolated stickers for SingaporeScape on a transparent 1024 × 768 sheet in a four-column,
three-row grid, in the order of the table. Row 1: two lanyard accessories each for a Startup Founder (a
conference badge reading “FOUNDER”) and a Personal Trainer (a stopwatch), plain then gilded. Rows 2–3:
round ability medallions with a soft coloured disc, matching the reference ability icons’ navy rim and
watercolour shading, each showing one bold, readable symbol from the table. Friendly, gently funny, cosy
and family-friendly. No real brands, companies, gyms, apps or investors; the only lettering allowed is
“FOUNDER”, “?!”, “A”, “+1” and “+5”.

## Wiring and checks

1. Treat the delivery zip as untrusted data (see `docs/HANDOVER.md`). Verify each file against its
   `DELIVERY-MANIFEST.json` SHA-256, then copy it **unchanged** over the stand-in at the path in the tables.
2. Nothing new needs registering: the files replace stand-ins already registered by
   `src/data/professions.js`, `src/data/abilities.js`, `src/data/classEquipment.js` and
   `src/data/bossWeapons.js`, and kept in lock-step by `tests/render.test.mjs`,
   `tests/puppet-heroes.test.mjs` and `tests/hero-animation-coverage.test.mjs`.
3. Bump the hero version (`?v=` in `heroArtSrc`, `src/render/sprites.js`) only if phones keep showing
   the stand-in after a deploy.
4. If a painted grip moved, update `laptop` / `kettlebell` in `POSE` and `AWORTHY_HIGHLIGHT`
   in `src/render/heldWeapons.js`, and the two `GRIPS` rows in `src/render/professionArt.js`.
5. Run `tests/render.test.mjs`, `tests/puppet-heroes.test.mjs`, `tests/hero-animation-coverage.test.mjs`,
   `tests/founder-trainer.test.mjs` and `node tools/modulepreload.mjs --check`, then look at both
   classes on the iPhone 13 preset: the class picker, a fight with each ability, and the inventory.
