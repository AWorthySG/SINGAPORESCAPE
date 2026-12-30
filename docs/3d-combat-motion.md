# Combat movement in the 3D view

The 57 playable jobs use the same mascot rig in the world, practice district and move viewer. The sausage silhouette, smile and equipped appearance stay with the character. The grip comes from the weapon. A costume change alone leaves the attack intact.

## Seeing the motion

Choose 3D at the title screen or beside the minimap. The Harbour Gallery lets you rotate a fighter and study a move without touching a save. The practice district lets you try it against a target. The three vehicle classes keep their permanent ride. Their B slot is passive.

In a side view, look for the rear foot driving a thrust, the string leaving the draw hand and the rifle settling against the shoulder. In a front view, watch for the spare hand leading a parry or keeping a tool steady. A moving character has less room to plant either foot. A shield, book or second weapon also changes which hand is free.

## Timing and geometry

- `world-3d/beats.js` orders clip contacts and selects the active hand. The start, release and end of a local stroke map to 0, 0.53 and 1. A second stroke starts at the previous guard. The simulation still decides hits, targets, range, damage, cooldowns and resource use.
- `preview-3d/models/phrasing.js` lists basic, Z, X, C, B and the alternate technique for each class. V uses the recovery animation on the ability. `footwork.js` and `plant.js` turn each stroke into a shift of weight, shoulder, head, hem and boots. The pose can be sampled in either direction without storing a history on the character.
- `leverage.js`, `fencing.js` and `handToHand.js` describe the path of the grip. `balance.js` and `clearance.js` account for the body lean, the blade and the hand spacing. `edge.js` samples the same path for the short trail. When changing a weapon, update the envelope alongside the dimensions in `blades.js`.
- `marksmanship.js`, `draw.js`, `channel.js` and `professions.js` handle bows, guns, spell foci and job tools. Use the equipment's local point of release in `contact.js`. Keep the fallback origin available when the owner is off camera or a shot outlives the action. The pose must never spawn an extra hit.
- `dynamics.js` and `cockpit.js` couple the driver's hands to the controls, the wheels to travel and the suspension to steering and braking. `evasion.js` uses the movement direction while the character faces the target.

The comparison material uses matched views of the prior and current meshes. Painted class studies are kept separately. The game has no dependency on an art service or a private media URL.
