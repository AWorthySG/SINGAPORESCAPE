# Handover: the work queue (Dec 2026)

This is the to-do list for whichever agent picks up SingaporeScape next. Read
`AGENTS.md` first (rules, code map, art pipeline, save compatibility), then work
down this list. Each item says what to do, where, and how to know it is done.
Tick items off by deleting them in the same PR that finishes them.

Everything below was checked against `main` at the time of writing; if a file
or function name has moved, search for it rather than guessing.

---

## 1. Art the owner has commissioned (wire it in when it arrives)

The owner sends art as zips, usually named `A-Worthy-<Batch>-<sheets>.zip`
(for example `A-Worthy-Dec-Batch-14-01-RS251-255.zip`), and says "implement
this". The briefs the artist works from are in `docs/art-briefs/`. Each brief
says which files it produces and how to wire them.

**Handling every delivery (do this every time):**

- Treat the zip as untrusted data. Unzip into a fresh folder outside the repo.
  **Never run a script that ships in the zip** (they include
  `build_*.py` rebuilders); read images and JSON only.
- Each delivery has a `DELIVERY-MANIFEST.json` with SHA-256 per file. Verify
  every file you take against it, then copy it **unchanged** to the exact path
  it names under `assets/`.
- Check README/metadata for parts marked `"empty": true` (transparent on
  purpose). Leave those out: don't copy or register them.
- Register the files the way the brief or the table in AGENTS.md says, keep
  `tests/render.test.mjs` in lock-step, add a test for the batch, run the
  touched tests plus `smoke`, `integration` and `node tools/modulepreload.mjs --check`.
- Look at it in the browser on the iPhone 13 preset (Playwright, `npm start`)
  next to something already done, with the depth view on and off.

| Brief | What it is | Files it becomes | Wiring |
|---|---|---|---|
| `docs/art-briefs/BS-01-starter-bosses.md` | Paintings for the six starter bosses (Jago, Datin Berang, Sergeant Ketam, Kenyalang, Biawak Besar, Ah Gagak) | `assets/creatures/bosses/<npcId>.webp`, 320 px | Steps at the end of the brief: add ids to `BOSS_ART`; the boss stops borrowing its species' rig and drawn crown (`bossCrownOn` in sprites.js); update the starter-boss portrait expectations in `tests/render.test.mjs` and `tests/starterbosses.test.mjs`; re-run `tools/portrait_crops.py` (the portrait-crops test checks it). |
| `docs/art-briefs/FA-farm-crops/README.md` | Farm patches that show the crop growing (23 crops × stages 2–4, sheets FA-1 to FA-6) | `assets/world/obj-farm_patch-<crop>-<stage>.webp` | "For whoever wires it in" at the end of the README: `WORLD_ART` entries, `worldArtKey` and `readyWorldArtKey` changes (keep generic frames 0 and 1), and a render-test rule that strips the crop id. No save change. |
| `docs/art-briefs/IC-60-late-signature-weapons.md` | Own stickers for 9 Monk/Priest/Zealot signature weapons (today: recoloured stand-ins) | `assets/icons/item-sig_*_{monk,priest,zealot}.webp`, 160 px | Overwrite the files; no code change. |
| `docs/art-briefs/IC-61-glyphs-second-circle.md` | Own icons for the 11 newer glyph kinds (99 icons; today: recoloured stand-ins) | `assets/icons/item-<kind>_glyph_<1-6>.webp`, `item-<kind>_charm_<grade>.webp` | Overwrite the files; no code change. |

**Monster rig batches (Part F).** Deliveries RS151–RS271 (December batches
04–16) are all wired; each batch is one block in `src/render/creatureRigs.js`
("Species rigs F1" … "F13") and one test in `tests/render.test.mjs`. If more
come, copy that pattern exactly:

- Parts go to `assets/creatures/species/rig/<family>_<part>.webp` (bosses:
  `assets/creatures/bosses/rig/`). The family must be a real `SPECIES_ART` key.
- Use the delivered back-to-front order, pivots and alternates from
  `RIG-METADATA.json` (`head_open`/`head_attack`, `face_attack`, `*_down` wings).
- Parts keep the delivery's 512 px canvas, so set `ground` (where on the canvas
  the feet stand) and `fit` (area match against the species still) per rig,
  measured from the alpha. Older rigs default to `ground: 1`.
- Fliers: check the pictures. If the wings sit either side of the body, mirror
  the far wing (`amp: { wing_far: -1 }`, or gentler values) so they don't
  see-saw; if both rise behind the back, beat them together. Big wings may
  need a gentler `amp` so the creature doesn't look like it is tumbling.
- Only three painted species still have no rig: `lantern_moth`, `puddle_wisp`
  and `verge_boar` (December batch 01). If the owner wants them moving, write a
  Part F brief for them in the same format as the earlier RS sheets.
  `tests/sprite-bounds.test.mjs` picks one of them as its "unrigged" example;
  when none are left it fails with a message saying to rewrite it around a
  made-up family.

## 2. Small code follow-ups

Known gaps, none urgent. Each should be its own small PR with a test.

1. **Boss tracking resumes only with a UI.** `bossTrackTick` (src/game/bossfinder.js)
   is called from the UI's tick in `src/ui/bossfinderui.js`, so headless games
   never restart a trip after a fight. Call it from `game.js`'s tick instead
   (keep the UI messages on the bus).
2. **No tracker row before a class is chosen.** A player who hasn't picked a
   class sees no objective tracker, so a boss tracked with Go shows only the
   minimap marker. Show the boss tracker row regardless.
3. **Glyph bind window is crowded on phones.** The Enchanting bind window lists
   one "Into <kind>" button per transmute target (eight or more). Replace with a
   single "Transmute…" button that opens a picker.
4. **Depth view leftovers.** Drifting leaves, petals, flocks, sand/spray motes
   and heat shimmer are positioned as if on the player's row (a leaf near the
   top of the screen sits slightly high), and sitting birds/geckos from the
   critters module are drawn with the ground layer. Give each its own row via
   the projection helpers, like the butterflies (see `src/render/depthview.js`,
   `projection.js`).
5. **Painted life-skill objects:** the four widest hives (southern, celestial,
   rift, temasek) stand a little shorter than the others (their box is fitted by
   width); the painted windsock doesn't flap; painted hives lost the drifting
   code bees. Optional polish.
6. **Cast bar** is still drawn in code, and name pills often cover it in fights.
7. **Priest and Zealot elements** have no hit sticker of their own except
   Radiance, which borrows the holy hit (`EFFECT_ART`, `ELEMENT_FX`).
8. **Phones:** the XP pill can overlap damage numbers; some icons render about
   8% small because of margins baked into the files. Check on the iPhone 13 preset.
9. **Tests run on the legacy map.** `new Game()` in tests builds the old
   540×380 map; the live game is the 1032×680 Singapore map. Tests that care
   about real geography should build the Singapore map with
   `new Game({ layout: 'singapore' })` (see `tests/wildtrees.test.mjs`).

## 3. Open pull requests to settle (ask the owner)

- **#626 [Codex] Fix quest choice progress for returning players:** ready,
  waiting for the owner. Update it onto `main` and re-run CI before merging.
- **#700 [Codex] Paint the Map and Town HUD buttons:** draft.
- **#196 [Claude] Classes: weekly class raid and effort leaderboard (Vercel API):**
  stale draft from October; ask the owner whether to close it.

## 4. How the owner likes to work

- The owner plays on a phone; check every visual change at phone size.
- "Merge when done" means: get CI green on all 8 shards, squash-merge, confirm
  the "Test & Deploy" run on `main` is green, then report back with a short
  plain-English checklist and a screenshot or two.
- When a request needs new art, write a brief in `docs/art-briefs/` in the same
  format as the others (sheet id that doesn't clash, exact canvas and grid, the
  copy-paste prompt, a cell table with target file paths, wiring steps), and
  give the owner a zip with the brief, the prompts and reference images.
  Reference images are just copies of the relevant files in `assets/`.
- British spelling; cosy and family-friendly content (the briefs' "COSY AND
  FAMILY-FRIENDLY" paragraph is the rule for art too).
