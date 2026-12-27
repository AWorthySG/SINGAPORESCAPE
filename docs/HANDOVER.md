# Handover: the work queue (Dec 2026)

This is the to-do list for whichever agent picks up SingaporeScape next. Read
`AGENTS.md` first (rules, code map, art pipeline, save compatibility), then work
down this list. Each item says what to do, where, and how to know it is done.
Tick items off by deleting them in the same PR that finishes them.

Everything below was checked against `main` at the time of writing; if a file
or function name has moved, search for it rather than guessing.

---

## 0. Interface design work (start here for design)

The interface was redesigned in December 2026 (PRs #961–#982). **Read
`docs/DESIGN.md` first:** it covers the look (cream cards, petrol headers, mint
actions, painted icons), which sheet styles what, and a step-by-step recipe for
restyling an area. Use `tools/ux/windowshots.mjs` for before-and-after
screenshots.

The Activity log, context menu, trophy exchange and Knowledge Codex use the
December window colours. The shop Compare button sits beside the action on
phones, the Objective card has a height cap in landscape fights, and the MRT
list labels each route colour. The nine interface stickers in the previous
queue are wired. The existing dock-layout draft #893 can still be reviewed on
its own.

**Remaining design work:** remove the unused Auto menu selectors, the first
combat sheet and the superseded Journal rules. Review shared design tokens
at the same time; keep the rendered layout stable.

## 1. Art the owner has commissioned (wire it in when it arrives)

**Still to paint (part 3, reused pictures):** `docs/art-briefs/ART-DEC3-reused-art.md`:
the 88 items and 23 world objects drawn with another's picture, the 53 weapon and
briefcase icons saved as copies of another tier, and the Sniper's three rifle parts
(today the Pistoler's pistol). Each section says how to wire it.

**Delivered and wired (part 2):** `docs/art-briefs/ART-DEC2-remaining-art.md`: moving
parts for 15 newer monsters (RS-275 to RS-289) and 7 newer bosses (BS-03), and
own paintings for the 52 named town residents (TF-01 to TF-10). With these, every
monster, boss and townsperson has its own painting and every monster and boss moves.

**Delivered and wired (December 2026):** `docs/art-briefs/ART-DEC-remaining-art.md`
listed every picture the game still drew in code or borrowed; the owner's
December artwork covered all of it, plus the PRF repaints (boss-motif signature
weapons, free-standing ability and spell stickers, the Founder's grey hoodie): the Empyrean glyphs and charms (IC-63, IC-64), four
HUD icons (UI-7), rigs for the last three monsters (RS-272 to RS-274) and the
six starter bosses (BS-02), and optional fireworks (FX-3). The six starter
bosses' paintings (BS-01) are wired; only their moving parts remain.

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

**The six job send-up classes are painted** (December 2026), with a few gaps a
repaint could close. README.md, under "The six job send-up classes: painted,
with a few gaps", lists them and links the briefs:

| Brief | What it is | Files it becomes | Wiring |
|---|---|---|---|
| `docs/art-briefs/PRF-2-influencer-and-advisor.md` | Social Influencer and Financial Advisor: hero sheet, rig layers, weapons, signatures, gear, ability and spell icons | the stand-ins' own paths (`assets/creatures/hero/…`, `assets/icons/item-*_selfie_stick`, `item-*_calculator`, …) | Copy over the stand-ins; re-measure `GRIPS`/`POSE` if a grip moved (the brief's "Wiring and checks") |
| `docs/art-briefs/PRF-3-property-agent-and-middle-manager.md` | Property Agent and Middle Manager, the same set | as above (`*_open_house_sign`, `*_laser_pointer`) | as above |
| `docs/art-briefs/PRF-4-startup-founder-and-personal-trainer.md` | Startup Founder and Personal Trainer, the same set | as above (`*_laptop`, `*_kettlebell`) | as above |

**PRF-2, PRF-3 and PRF-4 (delivered).** The paintings are wired over the
stand-ins; a repaint goes over the same paths. Re-measure `POSE` in
`src/render/heldWeapons.js` if a weapon's grip moves (the six new weapons kept
the stand-ins' grips). The twelve other metal tiers of each weapon are
recolours of its bronze painting: the warm bronze pixels take the hue of the
painted wok of that metal (`item-<metal>_wok.webp`), keeping their shading, so
regenerate them the same way from any new bronze.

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
4. **Painted life-skill objects:** the four widest hives (southern, celestial,
   rift, temasek) stand a little shorter than the others (their box is fitted by
   width); the painted windsock doesn't flap; painted hives lost the drifting
   code bees. Optional polish.
5. **Phones:** the XP pill can overlap damage numbers; some icons render about
   8% small because of margins baked into the files. Check on the iPhone 13 preset.
6. **Tests run on the legacy map.** `new Game()` in tests builds the old
   540×380 map; the live game is the 1032×680 Singapore map. Tests that care
   about real geography should build the Singapore map with
   `new Game({ layout: 'singapore' })` (see `tests/wildtrees.test.mjs`).

## 3. Existing open pull requests

- **#893 [Codex] Balance the right-hand menu with the activity log:** a draft
  from early December. It changes dock layout and sizing. The Activity log
  styling landed in the fieldwork expansion.
- **#196 [Claude] Classes: weekly class raid and effort leaderboard (Vercel API):**
  a stale draft from October. Ask the owner whether to close it.

## 4. Publishing (the site is built, not copied)

The published site is `_site/`, made by **`node tools/build-site.mjs`**: the
game bundled with esbuild into hashed files in `js/`, one joined stylesheet,
and `index.html` / `sw.js` pointed at them. The source stays unbundled.

- The 3D browser edition at `adventure-3d.a-worthy.com` uses a separate
  [static build and direct upload](3d-adventure.md#browser-saves-on-a-static-host).
  The hosted account game remains at `adventure.a-worthy.com`. Automatic
  Vercel builds are disabled in `vercel.json`. GitHub Pages still has its
  own `.github/workflows/deploy.yml` workflow for pushes that allow CI.
- **Release branches** (`codex/pages-release-NNN`, which rewrite `deploy.yml`
  to publish a pinned SHA) must build the same way. Their build job:

  ```yaml
  steps:
    - uses: actions/checkout@v4
      with:
        ref: <pinned sha>
    - uses: actions/setup-node@v4
      with:
        node-version: 22
    - name: Build static site
      run: node tools/build-site.mjs
    - uses: actions/configure-pages@v5
      with:
        enablement: true
    - uses: actions/upload-pages-artifact@v3
      with:
        path: _site
  ```

  The pinned SHA must contain `tools/build-site.mjs` (any commit after the PR
  that added it). Never go back to `cp -r index.html ... src assets _site/`.
- To check a build locally: `node tools/build-site.mjs && PORT=8981 node serve.mjs --root _site`.
- The build also writes the prepared island, `assets/island-<hash>.json`
  (`tools/prepare-island.mjs`, run by `build-site.mjs`): the seeded geography
  arranged as the game builds on it, plus every world placement step's
  answers (`src/game/bakedPlacements.js`), recorded by building the world once
  at publish time. A phone replays them instead of searching the map at boot.
  It is regenerated from the published code on every build, so there is no
  file to commit or refresh by hand; `node tools/prepare-island.mjs <dir>`
  writes one on its own. `tests/baked-placements.test.mjs` checks that a
  replayed world is identical to a searched one. When a placement step
  changes what it records, bump `PLACEMENT_VERSION`.

## 5. How the owner likes to work

- The owner plays on a phone; check every visual change at phone size.
- **The owner wants speed (December 2026).** Run only the quick checks for
  what you changed:
  - `node --check` on touched JS;
  - `node --test tests/css-balance.test.mjs`;
  - the test files that cover your area.

  Skip the full suite unless a change touches game rules. Skip the balance
  tests (`npm run test:balance`, which is off by default). Batch authorised
  changes where sensible. See the publishing notes above for hosting details.
- When a full check is wanted, "Merge when done" means: get CI green on all 8 shards, squash-merge, confirm
  the "Test & Deploy" run on `main` is green, then report back with a short
  plain-English checklist and a screenshot or two.
- When a request needs new art, write a brief in `docs/art-briefs/` in the same
  format as the others (sheet id that doesn't clash, exact canvas and grid, the
  copy-paste prompt, a cell table with target file paths, wiring steps), and
  give the owner a zip with the brief, the prompts and reference images.
  Reference images are just copies of the relevant files in `assets/`.
- British spelling; cosy and family-friendly content (the briefs' "COSY AND
  FAMILY-FRIENDLY" paragraph is the rule for art too).
