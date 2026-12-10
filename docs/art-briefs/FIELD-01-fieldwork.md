# FIELD-01 and FIELD-02

FIELD-01 is a 3 × 3 sheet of painted interface stickers. FIELD-02 is a 6 × 6
sheet of painted gathering finds. Generate square sheets with each sticker
centred inside its cell, white gutters and no text or gridlines. Use the
A-Worthy outline (`#22304A`), two-tone pastel shading from the top left and
shapes readable at 24 px. Export the cutouts as 160 × 160 transparent WebP
stickers with a white die-cut rim.

## FIELD-01 · interface stickers

| Row | Left | Centre | Right |
| --- | --- | --- | --- |
| 1 | `ui-account.webp`, mascot with heart ID | `ui-gameplay.webp`, mint gamepad | `ui-help.webp`, friendly question bubble |
| 2 | `ui-perks.webp`, storybook with a star bookmark | `ui-tip.webp`, smiling bulb | `ui-lock.webp`, closed gold lock |
| 3 | `ui-bounty.webp`, paw-print poster | `ui-life-skills.webp`, backpack mascot with tools | `ui-quest-unknown.webp`, sealed quest scroll |

Use the painted stickers through `glyphArtHTML`. The settings sections, Combat
tab, Blessings, Objective card, Journal and Life skills share them.

## FIELD-02 · gathering finds

Use these subjects in reading order.

| Row | Cell 1 | Cell 2 | Cell 3 | Cell 4 | Cell 5 | Cell 6 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Bark strips | Driftwood | Amber resin | Winged seeds | Leaf sprig | Seed pod |
| 2 | Metallic ore | Quartz points | Slate | Clay | Mineral cluster | Ochre gravel |
| 3 | Silver fish | Striped fish | Goby | Eel | Shrimp | Mussels |
| 4 | Spiral shell | Seaweed | Sea sponge | Sea glass | Gem | Pearl |
| 5 | Hide | Feathers | Tooth | Ceramic sherd | Bronze clasp | Spindle whorl |
| 6 | Root | Flower | Orchid capsule | Wax comb | Eggshell | Fleece |

The `art` column in `src/data/fieldMaterials.js` names the base painting for
each find. The file for each row is `assets/icons/item-<id>.webp`. Adapt
the palette to the underlying material and keep the original outline.
Fieldwork fittings repaint the colour of their source item's sticker and
keep its dimensions and grip point. Field encounter forms and lairs reuse
the source creature's painterly silhouette and moving parts with their
own palette, scale and combat profile unless they have a dedicated repaint.


## FIELD-03 · specific finds

The follow-up 5 × 5 sheet adds separate shapes for cream, pollen, wax,
scales, egg cases, cuttlebone, pomfret, arowana, spearfish, grouper, lobster,
crab moults, ray tooth plates, eels and fruit scraps. The last row covers a
balance hook, a celadon foot ring, tarred cord, pierceable shell and linen.
These replace the broader FIELD-02 silhouettes where their anatomy or
material needs to read differently.


## Artwork review

The supplied character-art reference guided the navy ink, white sticker
edge, pastel shading, separate hero arms and feet, and readable silhouettes.
The release adds painted cutouts for all 332 field finds, all new equipment,
nine field forms, nine boss lairs and the ten neighbourhood professions.
Other field forms and lairs adapt the scale and colours of the original
painted creatures. The Settings Help card, panel header and keyboard shortcut
button use the same illustrated Help sticker.

The audit opens the shipped raster files, checks the release’s asset
references and takes contact-sheet samples across the existing world,
creatures, gathering items, equipment, icons and character art. The original
Transit Road loading scene and district image retain their detailed
environmental paintings.
