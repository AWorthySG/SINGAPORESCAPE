# Class paintings and playable models

The wardrobe follows the 57 playable jobs in `src/preview-3d/classes.js`. Each original OpenArt action study in **A-Worthy Combat** has three views on one 3,584 × 2,016 sheet. Work from the same job across all three views. Keep the continuous ivory silhouette, closed eyes, small brow cross, short mitten arms and tiny shoes.

## Asset boundaries

Keep original paintings, creation links and download archives outside the site and repository. Put silhouette and clothing changes on the shared 3D rig. Preserve grip sockets, equipped alternatives, vehicle controls and the 2.5D art. Draw small details only at the distance where they read. Compare a neutral view and a moving view with the previous rig, with the same camera and light.

## Playing with a painting

The shared models use the design briefs and the game’s own class colours. The private source sheets can supply an optional finish on the player’s device. Opening the game never requests an OpenArt file.

1. Open the [online wardrobe](https://adventure.a-worthy.com/gallery-3d/#piece=class%2Frogue&paint=1) or [browser-only wardrobe](https://adventure-3d.a-worthy.com/gallery-3d/#piece=class%2Frogue&paint=1). In the gallery you can also pick any class, then **Outfit → Paint from artwork**.
2. Select **Choose artwork** and pass in the original PNGs, a class ZIP or an exported palette. Use class IDs such as `rogue.png` or `28-delivery_rider.png`. A single PNG with an unrecognised name goes to the currently selected class. For a batch each class needs a unique name.
3. Turn the model and compare current and proposed colours. Choose a class from the palette list to inspect another model. **Class look** reveals the uniform if equipped gear covers it. **Cancel** drops the offer. **Apply** saves the accepted samples for this browser and origin.
4. **Save palette** writes the local set to a small JSON file. Import it on a second device or the other edition to use the same colours. To return to the original colours, reset one class or confirm **Reset all**. This leaves the character save, inventory and account alone.

## Model and colour pipeline

- The modules under `src/preview-3d/models/atelier/` build fitted parts for the existing class rigs. The face and headpiece use a shared fit rule. A job's own cap stays aligned when a stat helmet is hidden beneath it.
- `src/gallery-3d/study-files.js` reads one named image at a time. It accepts stored or deflated ZIP32 entries and ignores unrelated paths. `study-colours.js` looks for recurrent colours in the three poses and samples a small patch of cloth. Review the result for background or effect colours before applying.
- `study-link.js` handles a private viewer handoff in a page fragment. Each entry has a class ID, three RGB colours and an 8 × 8 tile of signed brightness offsets. The gallery validates the data, removes the fragment payload from the address and shows a preview. A link alone cannot save a palette.
- `pigment.js` keys cached parts by class and revision. The trial is limited to a synchronous gallery draw. The live game reads only the saved samples from `aworthy.class-pigments.v1`. Colour changes reach moving sleeves, hems and capes. The drawing code keeps skin, the smile, weapons and equipped alternatives separate.
- For future shared art changes, request the artist's exported palette or the named source sheets. Review the plate, cloth and vehicle variants before changing the default wardrobe. Never commit the private viewer or source URLs.
