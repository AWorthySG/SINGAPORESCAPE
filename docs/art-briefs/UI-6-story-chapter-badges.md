# Story chapter badges (UI-6)

The twelve chapters of The Shadow Rift each award a badge. The painted badges appear in the Story view's earned badge strip, in chapter rows and reward previews, and in the chapter completion banner.

The `UI-6.png` sheet measures 1254 × 1254 px and lays out twelve centred stickers in four columns and three rows. Each game asset is a 128 × 128 px transparent WebP. Use `assets/icons/ui-focus.webp`, `assets/icons/ui-places.webp` and `assets/icons/quality-legendary.webp` as style references.

## Image prompt

```text
Draw twelve small round reward badges for A-Worthy Adventure, a cosy Singapore RPG. Lay them out in exactly four columns by three rows, equal cells, read left to right and top to bottom. Use a clean background, wide gutters and no lettering, numbering, gridlines or watermark. Leave clearance around the edge of every badge.

Each badge has one large, simple symbol with a clean navy outline (#22304A), gentle pastel colour, a single shade and a light highlight from the top left. Use a scalloped gold medallion behind each symbol. Keep the shapes distinct at 16–20 pixels. Scale and outline thickness should match across the sheet.

In the first row, draw a coral lantern with warm yellow light, a green sprig, a peach scallop shell and a faceted violet shard of shadow glass.
In the second row, draw three amber keepsake beads, a pink five-petalled blossom, a teal-and-gold compass with an unlabelled needle and an olive turtle stone with rounded feet.
In the third row, draw a full inky-purple moon with a lavender edge, a sea-blue anchor, a stone lion face and a bright five-pointed gold star.

Use rounded shapes and a light, family-friendly tone. Omit religious symbols, sharp blades, scary faces and floating details that would disappear at icon size.
```

## Cell order and files

| Cell | Chapter | Symbol | Target file |
|---|---|---|---|
| 1 | Lights over the Strait | Lantern | `assets/icons/ui-story-ch1.webp` |
| 2 | Restless Wilds | Leaf sprig | `assets/icons/ui-story-ch2.webp` |
| 3 | Wrong Tides | Scallop | `assets/icons/ui-story-ch3.webp` |
| 4 | Shadow Glass | Purple shard | `assets/icons/ui-story-ch4.webp` |
| 5 | The Monk’s Warning | Amber beads | `assets/icons/ui-story-ch5.webp` |
| 6 | Northern Waters | Pink flower | `assets/icons/ui-story-ch6.webp` |
| 7 | Islands of the Lost | Compass | `assets/icons/ui-story-ch7.webp` |
| 8 | The Tortoise Stone | Turtle stone | `assets/icons/ui-story-ch8.webp` |
| 9 | Into the Rift | Dark moon | `assets/icons/ui-story-ch9.webp` |
| 10 | Smugglers’ Cargo | Anchor | `assets/icons/ui-story-ch10.webp` |
| 11 | The Old Seal | Stone lion | `assets/icons/ui-story-ch11.webp` |
| 12 | Under the Fallen Stars | Gold star | `assets/icons/ui-story-ch12.webp` |

`PLAY_ICONS` in `src/render/icons.js` registers the files. `storyBadgeHTML` supplies the existing chapter symbol if an image fails to load. `src/ui/storyui.js` uses the illustration in the badge strip and chapter rows. `src/game/story.js` uses it in the completion banner. Preview the Story view and completion banner at phone size.
