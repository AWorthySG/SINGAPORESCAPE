# FX-2 — Light and Flame impacts and boss cast bar

The Priest and Zealot have four different spells each. Paint a distinct impact for each so the hit reads at 27 pixels in a normal fight. The boss cast meter uses a painted frame and the game draws its changing fill, name and interrupt marker.

## Reference art

Use `assets/fx/fx-hit-holy.webp`, `fx-hit-fire.webp`, `fx-hit-ice.webp` and `fx-hit-chaos.webp` for the scale, navy ink and shading. The spell medallions in `assets/icons/spell-*_strike.webp` are colour and silhouette references. Use `assets/fx/fx-cast-interrupt.webp` and `fx-cast-glow.webp` as the palette for the cast meter.

## Copy-paste prompt for the impacts

```text
Paint a 4-column by 2-row sheet of eight distinct magic-hit stickers for a cosy Singapore-inspired RPG. Leave clean gutters of at least 10% of a cell on all sides. Give each effect a compact centre and a few broad, expressive silhouettes readable at 27 pixels. Use the attached reference art: thick, clean deep navy outlines, rounded forms, bright pastel colours, soft highlights and simple cel shading. Use a plain transparent background, no cast shadow, no white die-cut border, no labels, no lettering or grids. No religious symbols and no gore. All effects are colourful magic.

Top row, left to right:
1. Radiance — luminous white-gold sunburst of rounded rays, sharp pale centre, pale yellow glints.
2. Grace — a soft golden-cream burst with two or three drifting pale feathers and little honey-coloured motes.
3. Judgement — straight pale-blue light blade, sharpened oval tip, tiny icy fragments and a low cool-blue flash beneath it.
4. Sanctuary — a translucent teal protective dome with ripples around the rim, and two mint droplets rising beside it.

Bottom row, left to right:
5. Holy Fire — tall white-hot flame with a honey-yellow base and two broad golden embers.
6. Wrath — broad vermilion and copper shockwave, thick broken ring and a few blunt red-gold sparks.
7. Ash — low grey-lavender cinder puff, orange tips and three warm ember chips, clearly smoky.
8. Bloodprice — smooth deep raspberry magic droplet with two small berry-pink droplets and a red-violet shock ring, no realistic blood.
```

## Copy-paste prompt for the meter

```text
Paint an empty horizontal cast-meter frame for a cosy RPG, matching the attached references. The frame is a very wide rounded rectangle, width five times height, with a navy outline, light cream or muted-violet rim and flat dark navy recess. The recess is uninterrupted, centred and occupies about 84% of the frame width and 48% of its height. Give the rim a soft top-left highlight and keep the silhouette simple at 60 by 12 pixels. No fill, text, symbols, end ornaments, drop shadow or white sticker outline. Transparent background.
```

## Output and wiring

| Painting | Target file | Size |
|---|---|---|
| Radiance | `assets/fx/fx-hit-radiance.webp` | Max side 160 px |
| Grace | `assets/fx/fx-hit-grace.webp` | Max side 160 px |
| Judgement | `assets/fx/fx-hit-judgement.webp` | Max side 160 px |
| Sanctuary | `assets/fx/fx-hit-sanctuary.webp` | Max side 160 px |
| Holy Fire | `assets/fx/fx-hit-holyfire.webp` | Max side 160 px |
| Wrath | `assets/fx/fx-hit-wrath.webp` | Max side 160 px |
| Ash | `assets/fx/fx-hit-ash.webp` | Max side 160 px |
| Bloodprice | `assets/fx/fx-hit-bloodprice.webp` | Max side 160 px |
| Cast-meter frame | `assets/fx/fx-cast-bar.webp` | 300 × 60 px |

1. Separate the cells and trim excess margin. Save transparent WebPs, preserving the open centres of rings and the gaps between fragments.
2. Register the eight `hit-*` keys in `EFFECT_ART` and the `cast-bar` key in `BOSS_CAST_ART` in `src/render/fxart.js`. Each `ELEMENT_FX` entry in `src/render/elementfx.js` selects its own sticker. The procedural particles continue animating on impact.
3. `drawBossCast` in `src/render/bossmechfx.js` draws the frame at 60 × 12 px and the live fill in its 50 × 6 px recess. It draws a plain frame until the picture loads. `Renderer._drawBossCasts` in `src/render/renderer.js` places the cue among other overheads in both camera views.
4. Check the hit pictures and cast meter at iPhone 13 size and in low graphics. Run `tests/effectart.test.mjs`, `tests/dec16-fx.test.mjs` and `tests/overheadpills.test.mjs`.
