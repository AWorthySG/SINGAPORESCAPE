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

## Designing for the playing camera

Start with a three-quarter view from above at ordinary play size. Give each
design a shape that still reads when its smaller fittings disappear. Look at
the back as well as the front, especially for the player.

- On an A-Worthling, keep the ivory face, little cross, curved closed eyes
  and hatching readable below a hat. Use the shoulder line, hood, back of
  the coat and equipment to distinguish jobs when facing away.
- On an animal, separate the head from the shoulders, break up the outline
  along the direction of growth and give the feet a clear point of contact.
  Carry the big markings across the different levels of detail.
- At street level, design a roof, a recessed shop front and a grounded
  plinth as three distinct planes. Leave the entrance and signs readable.
  Give every resource a recognisable harvestable part above its base.

For comparisons, keep the model pose, scale, lighting setup and camera
fixed. Include the lightweight versions alongside close views. Keep
decorative geometry out of the simulation, including picking, attack
origins and the set of trees the player can harvest.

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
the same base material and the world adds light at dusk. Bit 6 selects
an actor finish. On the mascot, ivory and ink use 65 and 79. In the human
and clothing range, 64 is skin, 66 cloth, 67 leather, 68 metal, 69 wood,
73 eyes and 80 hair. Skin uses the relief of cell 1. Animal coats have
their own range above 96. Keep the complete tag below 128 for the packed
instance format. In meshes shared with the environment, enter
`actorSurface` at the figure rather than changing the building or prop.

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
0 and 31 supply sand and waves. Cell 0 uses its alpha channel for the
grass blade pattern. `nap.js` also draws the fur, feather and foliage
patterns directly into this page. Preserve the wrap when adding a pattern.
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

The face in `models/mascot.js` is a curved surface with its own normals.
The cheek stripes, closed eyelids, lip and cross follow the same profile.
`smile` caches the brow position, blush and crowd detail independently.
Keep both crowd sizes centred on the same cheek and crown as the close
model. Use the lower brow under fitted helmets. Use the same soft mitten on the townspeople and the player.

Fit a garment in its local space before caching it. Use `fitJacket` only
on the worn part so the equipment stands and item views retain their
proportions. Sleeves, tools and boots keep the existing joint positions.
Use the oval feet when no shoes are visible and the fitted gear model when
it is equipped. The Fisher keeps the sandals from the class portrait.

For equipment, `items/patterns.js` supplies the dye from the material and
garment cut. Apply fieldwork after choosing that dye. The same fitted hood
or crown should appear on the item stand and the player. Keep attachments
that depend on the wearer, such as the Dancer’s hair, in the retained hat
key. Animate the tails and hair after appending the retained part. The
same garment can be drawn with lower stitch counts on a phone.

In town, keep the hair, clothing and hands in the same local reference
frame as the smiling face and the load the resident is carrying. Keep
the speech geometry stable in the shared walking poses. Use
the nearer model for an individual conversation and the lower detail
versions for background groups.

## Private queen studies on Apple Silicon

Run `python3 tools/queen-studio/package.py` with a new output ZIP path to
package the instructions, launcher, offline viewer and original transparent
Bunian Queen and Queen of a Thousand Lamps paintings. The package includes
no model weights. Open `Start here.html` from the extracted folder. The
launcher only installs the third-party code and weights after confirmation
on the Mac. Use one sculpt at a time and add the paint stage separately.

Keep generated studies outside the game and the repository. Tencent's
[Hunyuan3D-2.1 community licence](https://github.com/Tencent-Hunyuan/Hunyuan3D-2.1/blob/cb8965df64dd1b462fd77cbe86d7728e6b2e23ef/LICENSE)
has territorial restrictions on using and displaying outputs. The
[community Metal port](https://github.com/VladimirTalyzin/hunyuan3d-2.1-mac-rocm)
provides the compatibility layer. The game has no dependency on either
project and continues to use its own animated queen models.

## Wild animals and bosses

Use the character painting to identify the animal, then build its ribcage,
shoulder line, jaw and supporting limbs into the silhouette. Keep paw pads
on the ground and make the transition from neck to chest continuous. A
creature should be recognisable without its surface pattern at combat zoom.
Reserve sharp white reflections for the eye, wet tissue and polished trim.

The bestiary uses the encounter ID to select a model. A family identifies
the underlying skeleton and attack timing. A young animal, its mature
counterpart and the creature from its second habitat each need a distinct
silhouette. The lair form of a boss keeps the same targetable joints.
Include the encounter ID in retained crowd poses and gallery lookups so
several relatives can stand together without exchanging their models.

In `world-3d/wildlife.js`, use the encounter ID for model identity, the
family for animation, and the pigment key for the painted palette. The
stock species, life stage, habitat and lair variant are on `p.form`.
Use those to vary the skeleton, profiles, appendages and identifying
details, including at the two reduced detail levels. Inside a retained
sculpture, include any variant that changes its geometry in the cache key.
Keep moving and breakable elements outside a retained part.

`forms/growth.js` varies cross sections along a local axis, including
the normals and visible weak-point markers, before placing a related form
in the scene. Never modify a cached mesh in place. A new encounter needs
a distinct shape even in a neutral pose with the paint removed.

## Mascots and townspeople

A playable A-Worthling has one cream silhouette from crown to belly. Keep
the arched, closed eyes, forehead cross, rosy cheeks, smiling mouth and
little feet visible. Fit the uniform to that shape. For a new class, use
the painting in `assets/creatures/hero` for the cut, trim and landmarks
of the outfit. Read the costume from behind as well as from the front.

Use the residents' own portrait references and trade tools. A guard keeps
the same face and clothes when drawn into a raid. Give the supporting
hand a job, particularly for a heavy load or a two-handed weapon.

Contact time belongs to the simulation. In the local swing, the point of
release is 0.53. Keep the feet under the load, move the body before the
hand, then allow the equipment to settle. Place a projectile socket in
the same transform as the moving muzzle, arrow or implement.

### Fitting a character

Use the game camera height as well as a close portrait when shaping a
costume. At game scale, check the silhouette against the background, the
open space around the hands and the band of light between headwear and
the eyes. At portrait scale, follow the edge around a cuff, the back of
a collar, the underside of a brim and the lining of a cape. Model the
thickness where the player can see both sides.

A crease needs a reason. Gather cloth at a tie or a seam, pull it taut
across the load and let the free edge fall. Keep tight dark accents at
the overlap, fading into the material around it. Soft bounced colour
under the brim and under the chin lets the face stay legible. Preserve
the closed smile even when the gaze follows a target.

Compare an outfit at rest, at full reach and from the back with the
same light and focal length. Show bare hands as well as gloves. A prop
needs to meet the palm at every grip, including when it changes hands.

## Fitting the art to play

In `models/costume.js`, the hat and overcoat retain the wearer's class
alongside the equipment ID. The same piece of armour fits several classes.
Keep the class fittings on the worn model. Use the original shape when the
item is on a stand. Work caps, special trophies and a chosen costume have
their own silhouettes.

Use the contour of the moving surface to place eyes, gills and markings.
The eye shells in `creatures/cornea.js` share a unit mesh at each pupil
width and resolution. Comb a lock of fur across its root with
`creatures/tufts.js`. For a single moving body, such as a frog calling,
change the radius of successive sections. For a boss with a breakable
throat, retain its independent joint.

In `world-3d/bank.js` a one-tile border supplies the same terrain on both
sides of every 16-tile patch. Use map coordinates to move shared corners.
Keep the centre of each walkable cell, piers, built edges and cliffs in
place. The 3D bank has its own wet strip and shallow-water weights. The
2.5D renderer still paints the shoreline into the map.

Keep the outline visible in a crowd before adding small fittings to a
close model. A far tree should still show its type of foliage, a station
its entrance and roof line, and a shop its sign. Fire, a fish near a
reel and a creature inside a trap belong to the moving layer. Leave the
stall, tools, landing and trap in the shared scenery cache.

Use the recorded impact points in `world-3d/cuts.js`. A single hit draws
a short glint at the victim. Sweeps stay at the original attacker position,
a thrust reaches the farthest struck enemy and a slam lands at the target.
Reducing secondary cuts in a crowd only changes the drawing.
