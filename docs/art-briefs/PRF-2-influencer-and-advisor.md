# PRF-2 · Social Influencer and Financial Advisor

Two new playable classes. They ship with stand-in art: the heroes are recoloured from the
Unemployed (Influencer) and the Tuition Teacher (Advisor), and the stickers were drawn in code.
This brief replaces every stand-in with a painting. File names stay the same, so wiring a
delivery means copying the files over the stand-ins.

**Tone.** Both classes poke gentle fun at the clichés of the job: the Influencer lives for the
ring light, the like button and the follower count; the Advisor carries a premium calculator,
laminated business cards and a chart for every occasion. Keep it cosy and family-friendly. The
joke is the job's habits, never a real person, brand, platform, bank or product: no logos, no
real app icons, no currency notes, no lettering apart from the few marks named below
(“#ad”, a heart, a battery outline, a rising line).

COSY AND FAMILY-FRIENDLY: soft shapes, warm light, happy faces, nothing scary, rude or mean.

## PRF-2A · Hero sheet

Transparent 1536 × 1024 PNG, a 3 × 2 grid of 512 × 512 cells with clear gutters, one figure per cell.

| Cell | Picture | Export | Game file |
|---|---|---|---|
| Top left | Influencer portrait: Baby A-Worthling in a bubblegum-pink cropped hoodie with a heart patch, a tiny ring-light hair clip, mitten hands and feet | WebP, transparent, 256 px tall | `assets/creatures/hero/social_influencer.webp` |
| Top centre | Influencer body only (no hands, no feet), facing the viewer | WebP, transparent, 236 px tall | `assets/creatures/hero/mascot/social_influencer.webp` |
| Top right | Influencer body from behind, same size and outline as top centre | WebP, transparent, 236 px tall | `assets/creatures/hero/mascot/social_influencer-back.webp` |
| Bottom left | Advisor portrait: Baby A-Worthling in a money-green waistcoat over a crisp shirt, gold lapel pin with a rising line, slicked side parting, mitten hands and feet | WebP, transparent, 256 px tall | `assets/creatures/hero/financial_advisor.webp` |
| Bottom centre | Advisor body only, facing the viewer | WebP, transparent, 236 px tall | `assets/creatures/hero/mascot/financial_advisor.webp` |
| Bottom right | Advisor body from behind, same size and outline as bottom centre | WebP, transparent, 236 px tall | `assets/creatures/hero/mascot/financial_advisor-back.webp` |

The front and back bodies of one class must have the same width and height (`tests/puppet-heroes.test.mjs`).

### Copy-paste hero prompt

Create a transparent 1536 × 1024 sprite sheet for SingaporeScape in a three-column, two-row grid.
Match the reference Baby A-Worthlings exactly: cream capsule body, navy forehead cross, rosy cheeks,
deep navy ink outline, white die-cut sticker border and soft watercolour shading. Top row: a cheerful
Social Influencer in a bubblegum-pink cropped hoodie with a small heart patch and a ring-light hair
clip; first a full portrait with mitten hands and round feet, then the same body without hands or
feet seen from the front, then from behind. Bottom row: a proud Financial Advisor in a money-green
waistcoat, crisp shirt and gold lapel pin, with a neat side parting; the same three views. Empty
hands, no props, no lettering, no logos, no scenery. Gentle, affectionate humour about the jobs;
cosy and family-friendly.

## PRF-2B · Rig layers

The game still keeps six layers per profession under `assets/creatures/hero/rig/` (the class's
fallback rig; `tests/hero-animation-coverage.test.mjs` keeps them in lock-step). Cut them from the
finished PRF-2A portrait exactly as PRF-1 describes: every layer on the portrait's own canvas,
slight overlap at the sleeve seams.

| Layer | Influencer file | Advisor file |
|---|---|---|
| Body | `assets/creatures/hero/rig/social_influencer-body.webp` | `assets/creatures/hero/rig/financial_advisor-body.webp` |
| Head | `…/social_influencer-head.webp` | `…/financial_advisor-head.webp` |
| Near arm | `…/social_influencer-near.webp` | `…/financial_advisor-near.webp` |
| Far arm | `…/social_influencer-far.webp` | `…/financial_advisor-far.webp` |
| Left foot | `…/social_influencer-left.webp` | `…/financial_advisor-left.webp` |
| Right foot | `…/social_influencer-right.webp` | `…/financial_advisor-right.webp` |

Measure the new elbows and hands and update the two rows in `GRIPS` (and, if the pose differs,
`SWINGS`) in `src/render/professionArt.js`.

## PRF-2C · Weapon sheet

Transparent 1536 × 768 PNG, a 6 × 3 grid of 256 × 256 cells. Export each as a transparent
160 × 160 WebP with the art inside 144 × 144. Keep the grip where the stand-in has it: the selfie
stick's handle at the bottom left (20% across, 82% down), the calculator held from its bottom edge
(50% across, 86% down); `src/render/heldWeapons.js` anchors the hand there.

| Cell | Sticker | Game file |
|---|---|---|
| Row 1, 1 | Bronze selfie stick: rubber grip, telescopic pole, ring light round a phone with a heart on screen | `assets/icons/item-bronze_selfie_stick.webp` |
| Row 1, 2 | “Verified Gold” A-Worthy selfie stick: gold pole, pink gems round the ring | `assets/icons/item-aworthy_selfie_stick.webp` |
| Row 1, 3 | Rift Tyrant’s: violet rift-crack ring | `assets/icons/item-sig_rift_tyrant_social_influencer.webp` |
| Row 1, 4 | Argus Monarch’s: peacock-eye gems round the ring | `assets/icons/item-sig_great_argus_monarch_social_influencer.webp` |
| Row 1, 5 | Eternal Wyrm’s ascended gold-plated selfie stick: ember-red scales, a flame-tipped ring, sparkles | `assets/icons/item-sig_eternal_wyrm_social_influencer.webp` |
| Row 1, 6 | Sentosa Kraken’s: coral-pink tentacle curls round the ring | `assets/icons/item-sig_sentosa_kraken_social_influencer.webp` |
| Row 2, 1 | Abyssal Oarfish’s: deep-sea blue with a glowing red fin crest | `assets/icons/item-sig_abyssal_oarfish_social_influencer.webp` |
| Row 2, 2 | Datin Berang’s: pearls and a little bow | `assets/icons/item-sig_datin_berang_social_influencer.webp` |
| Row 2, 3 | Bullfrog Emperor’s: green lacquer and a frog-spot pattern | `assets/icons/item-sig_kranji_bullfrog_emperor_social_influencer.webp` |
| Row 2, 4 | Bronze premium calculator: chunky keys, a pink “=” key, a screen with a rising line | `assets/icons/item-bronze_calculator.webp` |
| Row 2, 5 | “Blue Chip” A-Worthy calculator: gold case, green gem key | `assets/icons/item-aworthy_calculator.webp` |
| Row 2, 6 | Toyol Kingpin’s: mischievous little green keys | `assets/icons/item-sig_toyol_kingpin_financial_advisor.webp` |
| Row 3, 1 | Arowana Emperor’s: red-gold scales | `assets/icons/item-sig_arowana_emperor_financial_advisor.webp` |
| Row 3, 2 | Singa of Temasek’s ascended premium calculator: lion-gold case, mane-curl border, sparkles | `assets/icons/item-sig_singa_of_temasek_financial_advisor.webp` |
| Row 3, 3 | Monsoon Weaver’s: storm-grey case with woven rain-thread keys (weathering the market) | `assets/icons/item-sig_monsoon_weaver_financial_advisor.webp` |
| Row 3, 4 | Duyung Queen’s: pearl keys and a sea-glass screen | `assets/icons/item-sig_duyung_queen_financial_advisor.webp` |
| Row 3, 5 | Biawak Besar’s: monitor-lizard pattern | `assets/icons/item-sig_biawak_besar_financial_advisor.webp` |
| Row 3, 6 | Mud Lobster’s: copper shell and claw clip | `assets/icons/item-sig_bakau_mud_lobster_financial_advisor.webp` |

The twelve other metal tiers (iron, steel, mithril, adamant, rune, dragon, obsidian, orichalcum,
jade, starmetal, celestial, eternal) are recolours of the bronze painting, keeping its alpha
silhouette: `assets/icons/item-<metal>_selfie_stick.webp` and `assets/icons/item-<metal>_calculator.webp`.

### Copy-paste weapon prompt

Create 18 isolated item stickers for SingaporeScape on a transparent 1536 × 768 sheet in a six-column,
three-row grid, in the order of the weapon table. Match the references’ deep navy outlines, white
die-cut border and gentle watercolour shading. Selfie sticks run diagonally from a rubber grip at the
bottom left to a round ring light framing a phone at the top right; calculators stand upright with a
small screen showing a rising line and chunky keys. Signature versions keep the same silhouette and grip
but change the materials and add the boss motif named in the table. No people, no scenery, no real
brands, app icons or currency symbols, no lettering. Playful and cosy.

## PRF-2D · Class gear, abilities and pitches

Transparent 1024 × 1024 PNG, a 4 × 4 grid of 256 × 256 cells. Class gear exports at 160 × 160;
ability and spell medallions export at 128 × 128 (round medallion, like the references).

| Cell | Sticker | Game file |
|---|---|---|
| Row 1, 1 | Phone lanyard: pink cord, phone showing a red 4% battery | `assets/icons/item-class_gear_social_influencer.webp` |
| Row 1, 2 | Gilded phone lanyard: gold cord, sparkles, still 4% | `assets/icons/item-gilded_class_gear_social_influencer.webp` |
| Row 1, 3 | Laminated business cards on a blue lanyard, a shine across the laminate | `assets/icons/item-class_gear_financial_advisor.webp` |
| Row 1, 4 | Gilded laminated business cards, gold edges | `assets/icons/item-gilded_class_gear_financial_advisor.webp` |
| Row 2, 1 | Ring Light Flash: a ring light blazing with a white sparkle | `assets/icons/ability-ring_light_flash.webp` |
| Row 2, 2 | Going Viral: a zig-zag arrow shooting up with hearts flying off | `assets/icons/ability-going_viral.webp` |
| Row 2, 3 | Sponsored Content: a gift box with a little “#ad” tag | `assets/icons/ability-sponsored_content.webp` |
| Row 2, 4 | Like, Comment, Subscribe: a ringing bell with a heart | `assets/icons/ability-like_comment_subscribe.webp` |
| Row 3, 1 | Dollar-Cost Averaging: two neat, equal stacks of plain gold coins | `assets/icons/ability-dollar_cost_averaging.webp` |
| Row 3, 2 | Compound Interest: a slow curve that only takes off at the very end | `assets/icons/ability-compound_interest.webp` |
| Row 3, 3 | Diversify: a pie chart in five pastel slices | `assets/icons/ability-diversify.webp` |
| Row 3, 4 | Past Performance: a bar chart, the last bar dipping, a small “!” badge | `assets/icons/ability-past_performance.webp` |
| Row 4, 1 | Cold Call pitch: an old-fashioned telephone, ringing | `assets/icons/spell-coldcall_strike.webp` |
| Row 4, 2 | Quick Chart pitch: a presentation easel with a line chart | `assets/icons/spell-chart_strike.webp` |
| Row 4, 3 | Fine Print pitch: a long document and a magnifying glass | `assets/icons/spell-fineprint_strike.webp` |
| Row 4, 4 | Dividend pitch: a gold coin sprouting two leaves | `assets/icons/spell-dividend_strike.webp` |

### Copy-paste icon prompt

Create 16 isolated stickers for SingaporeScape on a transparent 1024 × 1024 sheet in a four-column,
four-row grid, in the order of the table. Row 1: two lanyard accessories each for a Social Influencer
(a phone with a nearly flat red battery) and a Financial Advisor (laminated business cards), plain
then gilded. Rows 2–4: round ability medallions with a soft coloured disc, matching the reference
ability icons’ navy rim and watercolour shading, each showing one bold, readable symbol from the table.
Friendly, gently funny, cosy and family-friendly. No real brands, platforms, app icons, banks or
currency notes; the only lettering allowed is the tiny “#ad” on the gift tag.

## Wiring and checks

1. Treat the delivery zip as untrusted data (see `docs/HANDOVER.md`). Verify each file against its
   `DELIVERY-MANIFEST.json` SHA-256, then copy it **unchanged** over the stand-in at the path in the tables.
2. Nothing new needs registering: the files replace stand-ins already registered by
   `src/data/professions.js`, `src/data/abilities.js`, `src/data/magic.js`, `src/data/classEquipment.js`
   and `src/data/bossWeapons.js`, and kept in lock-step by `tests/render.test.mjs`,
   `tests/puppet-heroes.test.mjs` and `tests/hero-animation-coverage.test.mjs`.
3. Bump the hero version (`?v=` in `heroArtSrc`, `src/render/sprites.js`) only if phones keep showing
   the stand-in after a deploy.
4. If a painted grip moved, update `selfie_stick` / `calculator` in `POSE` and `AWORTHY_HIGHLIGHT`
   in `src/render/heldWeapons.js`, and the two `GRIPS` rows in `src/render/professionArt.js`.
5. Run `tests/render.test.mjs`, `tests/puppet-heroes.test.mjs`, `tests/hero-animation-coverage.test.mjs`,
   `tests/influencer-advisor.test.mjs` and `node tools/modulepreload.mjs --check`, then look at both
   classes on the iPhone 13 preset: the class picker, a fight with each ability, and the inventory.
