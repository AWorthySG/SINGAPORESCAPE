# Room to play on a phone

Keep the ground around the character visible in both camera modes. Put persistent combat warnings and the enemy's health above the action. Keep the joystick, skills, attack and dodge in the lower thumb zones. Move secondary controls into reversible disclosures and preserve the existing touch sizes.

Use the same actions when a player opens the bag, plots a route or changes auto modes. Closing a panel should leave the player in the same fight with the same target. The game must still offer its full layout and respect a personalised control arrangement.

## Finding controls

On a touch screen, Automatic uses Compact when the viewport is at most 600 CSS pixels wide or 520 high. An explicit choice for that orientation wins. The same layout works in the 2.5D and 3D worlds.

- **Menu** opens Bag, Gear, Skills, Combat, Journal and Settings. A folded portrait menu shares one 60 px strip with HP, SP, Faith and Special, above the home indicator.
- **Auto** opens Battle, Gather, Quest, configuration, Focus and Rested. A running mode displays its name. Amber means a mode needs attention. Open it to see why and what to do.
- **More** opens Goals, Buffs or Effects, Log, XP & news and quick actions. The log retains its usual history. Notices keep their normal timers. The centre stays clear of extra objectives and notices while fighting or gathering.
- **Travel** below the minimap holds the area name, clock, Map, Town, zoom, camera and route controls. Fold map leaves a tap target to restore it.
- **Target chevron** shows or folds details and part selection. Casts, warnings and HP remain in the summary.
- **More → HUD → During play → Original HUD** restores the previous layout for that orientation. This choice is also available in Settings under Personalise HUD.

## Turning the phone sideways

Keep both thumbs near the outer edges. Fit the header and travel controls inside the safe area on either side of the camera cutout. Reflow the controls after rotation, when browser bars change the usable height and when the game returns to the foreground. Leave the middle of the playfield free for aiming and reading attacks.

## Integration

`phoneField.js` moves live controls into the open tray and restores their places on close. Direct-child CSS for parked controls keeps the same elements usable inside the tray. Keep the portrait strip and thumb offsets in `phoneField.css`, `touchlayout.js` and `thumbPad.js` in sync. Smart names respect selection and threats. Choosing All still requests all labels. The desktop and personalised presets keep their own state.
