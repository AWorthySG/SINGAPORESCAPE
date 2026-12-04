# PRF-1 · Everyday profession heroes

SingaporeScape uses the six A-Worthy mascot cutouts below in the class picker and on the map. The live weapons sit in a separate layer so changing gear shows the equipped item.

## Hero sheet

Use a transparent 1536 × 1024 PNG with a 3 × 2 grid. Each cell is 512 × 512. Leave clear gutters and only one complete character in each cell. Export each cutout as a transparent WebP, tightly cropped and 256 px high. Both feet must be visible and aligned at the bottom. Keep the hands empty, visible, and close to the waist.

| Cell | Outfit and silhouette | Game file |
|---|---|---|
| Top left | Hawker with checked red apron, cream shirt, and kitchen headscarf | `assets/creatures/hero/hawker.webp` |
| Top centre | Fisher with broad straw hat, sea-green fishing vest, and rubber boots | `assets/creatures/hero/fisher.webp` |
| Top right | Tailor with a teal vest, measuring tape, and a wrist pincushion | `assets/creatures/hero/tailor.webp` |
| Bottom left | Delivery Rider with a turquoise cycling helmet and a striped rain jacket | `assets/creatures/hero/delivery_rider.webp` |
| Bottom centre | Tuition Teacher with round glasses, a lilac blouse, and an embroidered cardigan | `assets/creatures/hero/tuition_teacher.webp` |
| Bottom right | Civil Servant with a light blue office shirt, plum tie, and staff lanyard | `assets/creatures/hero/civil_servant.webp` |

### Copy-paste hero prompt

Create a transparent 1536 × 1024 sprite sheet for SingaporeScape. Align six full-body A-Worthy characters in a three-column, two-row grid. Match the reference mascot’s cream capsule face, navy forehead mark, small rosy cheeks, rounded feet, and ink-and-watercolour sticker rendering. Characters face slightly to the viewer’s right, with their empty mitten hands at their waists and both feet visible. Use the outfits and order from the hero table. Give each character the same visual scale with clear margins. Keep the scene cosy and family-friendly. Exclude printed labels, scenery, shadows, handheld objects, and branding.

## Tool sheet

Use the same canvas and grid. Export transparent 160 × 160 WebP stickers, fitting the artwork inside 144 × 144 px. Keep the silhouette large and easy to read at inventory size.

| Cell | Tool | Starter file |
|---|---|---|
| Top left | Seasoned wok with short wooden spatula | `assets/icons/item-bronze_wok.webp` |
| Top centre | Short casting rod with amber reel and a short curl of line | `assets/icons/item-bronze_casting_rod.webp` |
| Top right | Rose sewing thread spool with a tucked needle | `assets/icons/item-bronze_thread_spool.webp` |
| Bottom left | Turquoise insulated delivery bag with a carry handle | `assets/icons/item-bronze_delivery_bag.webp` |
| Bottom centre | Violet exercise workbook with a simple star sticker | `assets/icons/item-bronze_workbook.webp` |
| Bottom right | Beech clipboard with cream paper and red check marks | `assets/icons/item-bronze_clipboard.webp` |

### Copy-paste tool prompt

Create six isolated item stickers for SingaporeScape on a transparent 1536 × 1024 sheet in a three-column, two-row grid. Use the tool table for the order. Match the reference’s deep navy outlines, gentle watercolour shading, and readable shapes. Keep every object fully inside its cell with clear gutters. Do not add people, scenery, background shadows, logos, or lettering. Draw the grip or handle clearly so it can anchor to the hero’s hand.

## Wiring and checks

- Register new profession IDs in `src/data/professions.js`. `src/render/sprites.js` reads their art registration through `PROFESSION_RIG_CLASSES` in `src/render/professionArt.js`.
- Cut six aligned layers from each finished hero. Export `body`, `head`, `near`, `far`, `left`, and `right` to `assets/creatures/hero/rig/<class>-<part>.webp`. All six layers use the same canvas as the cutout. Keep slight overlap at the sleeve seams and the tops of the shoes.
- Measure each elbow and hand as a fraction of its cropped hero image. Keep the elbow inside the sleeve with enough overlap to rotate. The equipped item stays anchored at the moving hand, and the avatar draws the painted mitten back over its handle.
- The first painted tool stickers provide the silhouettes for the metal tiers, ascended weapons, and A-Worthy items. Keep their shared grip points in `src/render/heldWeapons.js`. The skill icons pair the tool with a smaller combat-effect sticker.
- Check the phone class picker, both facing directions, a hit, and a life-skill action after changing a cutout. Then run the render, hero-motion, and profession tests.
