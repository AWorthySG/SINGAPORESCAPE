# IC-61: Glyphs, the second circle (11 kinds)

**Sheet id:** IC-61 (unused until now)
**Game:** SingaporeScape, the Enchanting skill
**Replaces:** the stand-in icons for 11 new glyph kinds (made by recolouring painted IC-45 to IC-49 glyphs). The stand-ins re-use another kind's mark, so a Leech glyph currently shows a thorny sprig and a Precision glyph a snowflake. These need their own marks.

## What to paint

Make one sheet: **11 rows (kinds) × 9 columns**, on a plain white background, with an even grid and a clear gap around every cell.

- Columns 1–6: glyph tablets, tiers I to VI.
- Columns 7–9: charms, lesser, greater and grand.

Each kind is a row. Read the rows top to bottom and the cells left to right. That gives 99 icons.

Match the existing IC-45 to IC-49 glyphs exactly in everything except the kind's colour and mark:

- **Glyph tablets.** Use the same rounded stone tablet. Tier frames climb as they do now: I is a plain tablet in the kind's pale colour; II has bronze; III has silver with a blue gem; IV has dark iron with a black gem; V has gold with a green gem; VI has ornate gold with a pale violet gem. The pips on the bottom bar run from one at tier I to six at tier VI.
- **The mark.** Put it in the middle of the tablet face, in the kind's strong colour, with the navy ink outline.
- **Charms.** Use the same round token on a red cord. The rim is bronze for lesser, studded silver for greater, and ornate gold for grand. The face is in the kind's pale colour, with the mark.
- **Style.** Use the A-Worthy die-cut sticker style: navy ink outlines, a soft white sticker border and pastel shading. Use no real-world religious symbols.

| Row | Kind | Side | Strong colour | Pale colour | Mark (centre of tablet and charm) |
|---|---|---|---|---|---|
| 1 | Leech | weapons and jewellery | #e2485e red | #ffd3da | A single plump drop of red with a white glint |
| 2 | Precision | weapons and jewellery | #e05cb4 magenta | #ffd6ef | A target: a ring and centre dot, with four short tick marks |
| 3 | Sunder | weapons and jewellery | #c08a62 rust | #f4e0cf | A small shield split by a zigzag crack |
| 4 | Gale | weapons and jewellery | #7fb4d8 sky | #e2f1fa | Three swept wind lines curling at their tips |
| 5 | Venom | weapons and jewellery | #a8b82a acid green | #f0f5c0 | A cluster of three bubbles, largest bottom left |
| 6 | Echo | weapons and jewellery | #9d8ee0 lavender | #e8e2ff | A dot with two curved sound rings rippling out to the right |
| 7 | Bulwark | armour | #6f68dc indigo | #dddaff | A little castle wall with battlements and an arched gate |
| 8 | Tide | armour | #34bfae teal | #cff7f0 | A curling wave over a ripple line |
| 9 | Swiftfoot | armour | #8bcf3e lime | #e6ffc8 | A single feather, tilted forward, with fine white barbs |
| 10 | Riposte | armour | #e09a2a amber | #ffe6bf | A short blade beside an arrow that curves back on itself |
| 11 | Quake | armour | #a8904a ochre | #efe4c4 | A crack running down into a strip of ground, with two shake lines |

The vector fallbacks in `src/render/icons.js` (`GLYPH_MARK`) draw these same marks. Use them as a guide to the shapes; the painting should be richer.

## Files

Deliver the files at 160 × 160 px, on a transparent background, as lossless WebP (VP8L). Put them in `assets/icons/`, overwriting the stand-ins:

- Glyphs: `item-<kind>_glyph_<t>.webp`, with `t` from 1 to 6. For example, `item-leech_glyph_1.webp` … `item-leech_glyph_6.webp`.
- Charms: `item-<kind>_charm_<grade>.webp`, where grade is `lesser`, `greater` or `grand`. For example, `item-quake_charm_grand.webp`.

Kind ids, in row order: `leech`, `precision`, `sunder`, `gale`, `venom`, `echo`, `bulwark`, `tide`, `swiftfoot`, `riposte`, `quake`.

The installed art uses an alternate 4 × 3 sheet of the eleven marks in the
same order, with the last cell empty. Paint the marks on their own with navy
outlines and pastel shading. Cut each mark out to `<kind>.png` on transparency
and run `python tools/compose_enchanting_icons.py <marks-folder> <output-folder>`
with Pillow and NumPy. The tool uses the published Ember frames to preserve the
nine rim styles, cords and pip counts for every kind.

The file names match the stand-ins, so the code needs no change. `ITEM_ART` already registers every Enchanting item via `enchantItems()`. `tests/smoke.test.mjs` checks the size and format.

## Notes

- Keep each kind's colour clear of its neighbours on the same side. The Bind glyphs window and the bag show kinds side by side as coloured chips and pips.
- Pairs that sit close in colour: Venom and Swiftfoot (both greens), Sunder and Quake (both earthy), Gale and Frost (both blues). Lean on the marks to tell these apart, and keep Venom yellower, Quake more golden and Gale paler and greyer than Frost.
- There is no tier VII. Paint six tiers only.
