# Room to play on a phone

Keep the ground around the character visible in both camera modes. Put persistent combat warnings and the enemy's health above the action. Keep the joystick, skills, attack and dodge in the lower thumb zones. Move secondary controls into reversible disclosures and preserve the existing touch sizes.

Use the same actions when a player opens the bag, plots a route or changes auto modes. Closing a panel should leave the player in the same fight with the same target. The game must still offer its full layout and respect a personalised control arrangement.

## Finding controls

On a touch screen, Automatic uses Compact when the viewport is at most 600 CSS pixels wide or 520 high. It also covers landscape touch windows up to 1024 by 600 CSS pixels. An explicit choice for that orientation wins. The same layout works in the 2.5D and 3D worlds.

- **Menu** opens Bag, Gear, Skills, Combat, Journal and Settings. A folded portrait menu shares one 60 px strip with HP, SP, Faith and Special, above the home indicator.
- **Auto** opens Battle, Gather, Quest, configuration, Focus and Rested. A running mode displays its name. Amber means a mode needs attention. Open it to see why and what to do.
- **More** opens Goals, Buffs or Effects, Log, XP & news and quick actions. The log retains its usual history. Notices keep their normal timers. The centre stays clear of extra objectives and notices while fighting or gathering.
- **Travel** sits below the minimap in portrait and next to it in landscape. It holds the area name, clock, Map, Town, zoom, camera and route controls. It works with the minimap folded, too.
- **Target chevron** shows or folds details and part selection. Casts, warnings and HP remain in the summary.
- **More → HUD → Use Compact in both orientations → Save HUD** applies the compact layout both ways without erasing custom layouts or thumb positions. If More is hidden by a different layout, open Personalise HUD in Settings.
- **More → HUD → During play → Original HUD** restores the previous layout for that orientation. This choice is also available in Settings under Personalise HUD.

## Turning the phone sideways

HP, SP and the resource rings sit in the upper left. Menu, Travel and the map share the upper right. Tap the target chevron for the full enemy card and part selection. The card scrolls when there is little height. Swipe the Menu handle left to widen it, or right to close. Expand and Reduce also work. The six tabs stay below the scrolling contents.

The attack controls occupy three rows in a 216 by 162 pixel area. With less than 304 pixels of usable height, they fit in 204 by 151 pixels. Every action remains at least 44 pixels across. Parry and Counter sit above the attacking thumb, or alongside the stick on very short screens. Left-handed play mirrors the controls.

Turning the phone folds temporary trays, cancels unfinished sheet drags and restores the saved menu size for that orientation. Browser toolbar changes and returning from the background refit the controls without changing the selected Auto modes.

## Integration

`phoneField.js` moves live controls into the open tray and restores their places on close. Direct-child CSS for parked controls keeps the same elements usable inside the tray. Keep the portrait strip and thumb offsets in `phoneField.css`, `touchlayout.js` and `thumbPad.js` in sync. Smart names respect selection and threats. Choosing All still requests all labels. The desktop and personalised presets keep their own state.
