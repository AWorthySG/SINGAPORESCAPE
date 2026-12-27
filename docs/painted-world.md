# Matching the painted world

The original 2.5D paintings are the references for the 3D adventure. A player should recognise the same creature, neighbour or gathering site when switching cameras.

## Art direction

- Match the outline, stance and proportions first. A boss needs its individual crest, horns, fins or equipment even when a smaller monster belongs to the same family.
- Carry through the placement of light and dark markings, eye shape and identifying colours. Keep hit reactions and animated parts readable from multiple directions.
- Match each resident’s headwear, hairstyle, clothes and carried objects. Follow the local portraits for visitors and residents of other countries.
- Match the shape, crown, trunk and flowers of harvestable plants, the arrangement of rock and ore, and the contents of each worksite. Preserve depleted states.
- Keep the backpack and menu artwork painted and screen aligned. Detailed 3D inspection belongs behind a deliberate player action.

## What the comparison covers

| Subject | Entries | Features to recognise |
| --- | ---: | --- |
| Bosses | 203 | Anatomy, expressions, armour and distinctive weapons, including nine illustrated lair forms |
| Regular monsters | 376 | Silhouette, colour, pose, markings and field variants |
| Residents and companions | 198 | Faces, clothing, headwear, tools and local uniforms |
| Life skill sites and states | 559 | Regional locations, trees, stumps, fishing banks, ore seams, crops, workshops and other gathering sites |
| Player classes | 57 | The smiling face, helmet, costume and carried equipment |

The 1,393 comparison entries include regional versions and different states of the same object. Multiple NPC definitions can use one painting. Related characters can share a skeleton and animation. Keep the artwork key separate from the family or gait when a drawing changes the anatomy.

## Where to work

- Resolve a drawing through `world-3d/wildlife.js`. Preserve the illustration key on the model, including for a painted field form or a lair. Keep boss parts attached to the relevant animated joint when changing geometry.
- The six colours per illustration in `world-3d/paint/` are precomputed from opaque areas of the painted assets, excluding outlines and white highlights. Match materials to those colours with `painted`. It restores the previous palette after a nested model. Include the drawing and state in cache keys. Keep animated motion outside the rigid part cache.
- Use the local portrait and occupation to choose a town outfit in `world-3d/town/`. The player and the A-Worthlings share features from `preview-3d/models/`. Headwear should leave the face legible at walking distance.
- Resolve regional illustrations through `resourceSiteArt`. Pass the same art key down to the 3D worksite and the painted guide card. Keep the underlying resource ID for harvesting, XP and navigation.
- Keep inventory, gear, guide and catalogue drawings in the DOM. Use `menuItemModel` or `menuModel` to offer **Inspect in 3D** for supported entries. The button should disappear if no model can be drawn. The explicit action from a bag slot can open inspection immediately. Dedicated activities, the gallery and boss study still support interactive models.

The comparison album is a separate offline deliverable. The browser game needs only the active version of the models and the existing images.

## Making the models feel alive

Keep the painted silhouettes and expressions recognisable. Work at three distances. A moving creature needs a clear weight shift at field scale. Up close, eyes and rounded forms should catch the light. In a turntable, wood grain, shaped handles, cloth seams and the facets of a gem should stay attached to the model as it turns.

The same object can be lying on the ground, in a character’s hand or in an inspection panel. Use the same material cues in each context. Keep the existing illustrated backpack, optional inspection and saved character appearance.
