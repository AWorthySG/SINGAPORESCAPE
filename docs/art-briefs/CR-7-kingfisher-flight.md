# CR-7: the waterside kingfisher in flight

The ambient kingfisher perches by the water with `assets/fx/critter-kingfisher.webp`. This sheet shows the same bird taking flight. It is a small cosmetic critter drawn at 15 world pixels high, separate from the larger kingfisher creature in the bestiary.

**Source:** one 1312 × 1199 px sheet with a 2 × 2 grid. The top row is 600 px high and the lower row is 599 px high. Each cell is 656 px wide.

**Reference:** `assets/fx/critter-kingfisher.webp` for the kingfisher's head, teal-blue feathers, cream throat and apricot chest. Use `assets/fx/critter-myna_fly-{0,1,2,3}.webp` as a reference for the motion of a four-pose flight loop.

## Art prompt

```text
Paint a 2 × 2 animation sheet of one cute kingfisher in four flight poses for a cosy Singapore role-playing game. One bird per cell, facing right in a slight three-quarter side view. Use the same body, eyes, head, beak, tail and scale in every cell. Keep the head and eye steady. Move the wings through a clear wingbeat. Tuck the feet up, with no branch or ground.

Match the attached painted kingfisher: round expressive eye, long navy beak, vivid teal-blue crown and wings, cream throat and warm apricot chest. Use thick, clean navy ink (#22304A), soft colours, gentle cel shading and light from the top left. The bird must read as a kingfisher at 15 px. Keep it friendly and family-friendly, with no blood, weapons, symbols, text, grid lines, shadow or white sticker border. Use transparent or flat white backing outside the bird.

In reading order: wings fully raised, wings out level on the downstroke, wings swept down, wings halfway back up. Leave a clear margin for the wings and beak in every cell. Do not shift or zoom the bird between frames.
```

## Cells and game files

| Cell | Pose | Target file |
|---|---|---|
| Top left | Wings raised | `assets/fx/critter-kingfisher_fly-0.webp` |
| Top right | Wings level | `assets/fx/critter-kingfisher_fly-1.webp` |
| Bottom left | Wings down | `assets/fx/critter-kingfisher_fly-2.webp` |
| Bottom right | Wings halfway back up | `assets/fx/critter-kingfisher_fly-3.webp` |

## Cut and wire

- Cut each cell, remove its backing and preserve the ivory cheek and eye highlights. Scale all four cutouts by the same factor and paste onto 160 × 160 transparent canvases. Align the centre of the visible eye at `(105, 72)` so the bird holds its position while the wings move. Export lossless WebP.
- The delivered atlas was scaled by `0.231`. The eye anchors in the original cells were `(420, 302)`, `(414, 302)`, `(420, 226)`, `(414, 226)` in reading order, measured from each cell's top left. Re-measure after a repaint.
- `CRITTER_LOOPS` in `src/render/fxart.js` registers the four files. `artFlying` in `src/render/critters.js` draws the flight loop at 80 ms per frame and mirrors it for a leftward flight. The perch uses the original still, which also supplies a fallback until the four flight frames are ready.
- Run `node --test tests/ambient-art-reuse.test.mjs tests/immersion.test.mjs`. Check the wingbeat at 15 px and verify the face stays in place through all four frames.
