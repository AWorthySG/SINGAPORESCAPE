# Modelling for the 3D world

The painted inventory, portraits, signed shop fronts and paper character rigs
are the colour and identity references. Keep their original files intact.
Changes to the shared shapes belong in the 3D renderer. Bespoke changes to a
species, tool or landmark belong with its individual model.

Build details that change a silhouette into the mesh. Put fine surface detail
in the shading so that it can fade at a distance. Keep hinges, grips, planted
feet and the root of each model at their animation pivots. A material change
must work on moving figures and on static scenery in the same light.

Preserve the small-screen path and the WebGL 1 fallback when adding detail.
An artwork change should not change save data, combat reach, navigation or
the 2.5D view.

## Model construction

- In `preview-3d/modelling.js`, use `sheet` for a curved patch with two
  parameters between zero and one, and `piping` for a rolled or stitched
  edge. Keep the samples on the same path when choosing a lower resolution.
- `Mesh.lathe` accepts elliptical rings with a depth offset, a front dip
  and a lateral offset. A smooth profile uses tangents from both adjoining
  rings. `Mesh.sweep` transports its cross section around a bend.
- During assembly use `m.modelView` for an immediate append and `m.copy()`
  for a model that survives the next reset. Both carry the material channel.
  Use `m.litBuffer` only for an immediate GPU upload. It uses shared scratch
  space. The plain `m.buffer` has no finish information.
- Static scenery has separate close, ordinary and distant cache entries.
  Keep extra detail local to the inspected site. A walking mesh and its
  four sampled poses need matching vertex order and vertex count.

## Colour, light and surface

Assign a finish with `surface(m, finish.leather, draw)`. The finish applies
to whole triangles. The low five bits of the tag identify the material.
Bit 5 marks an illuminated window, lamp, strip or sign. Use the named
`illuminated` values in `surfaces.js`. The studio and software viewer read
the same base material and the world adds light at dusk. Keep the complete
tag below 128 for the packed instance format.

The WebGL 1 passes share texture units.

| Unit | Use |
| --- | --- |
| 0 | Current ground or illustration page, or the cloud noise in the sky pass |
| 1 | Sun and moon height map |
| 2 | Reflected world |
| 3 | Local lights |
| 4 | Material relief |
| 5 | Camera depth and normal map, then the contact shading result |

`relief.js` builds a 512 × 256 RGBA page once, using a local seed. Each
64 × 64 cell wraps a 56 × 56 swatch with a four-pixel gutter. Red and green
store slope, blue stores cavity detail and alpha stores roughness. Swatches
0 and 31 supply sand and waves. Preserve the wrap when adding a pattern.
The fragment shader uses the footprint of the continuous coordinates to
fade out subpixel detail. Reflections skip this extra normal calculation.

The terrain stream reuses the normal slot for UV and a surface code.
Positive values identify water, −1 to −3 identify paving, boards and paths,
−4 and −5 identify sand and grass, and −6 to −7 follow the bank into the
water. Build banks in world coordinates so adjoining patches meet. Set
the illustration flag when drawing cutaway props over the ground.

## Performance and fallback

`daylight.js` supplies one phase, direction and shadow projection to the
world. Sunset and sunrise fade the direct component before the light
changes sides. Camera contact shading uses a separate reduced-resolution
framebuffer. It fades at wide zoom and in dense crowds. Live phone play
skips this pass and the layered clouds. Photo mode can use them when the
device and effects settings permit. The original sky and contact shadows
remain available with reduced effects. Fine normal detail needs high
fragment precision and standard derivatives. Basic material shading works
without them. No model files, texture downloads or external generation
services are required by these effects.

## A-Worthy character art

Use the ivory mascot on the title screen for the base figure. The forehead
cross, arched closed eyes, striped pink cheeks and open smile should read
even in a crowd. Each class has its own front and back references in
`assets/creatures/hero/mascot/`. Check the hat, collar and silhouette against
both views. Keep costume changes separate from the pose and weapon grips.
