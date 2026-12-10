// Blows that reach past their target: ricochets, the shortbow's spread, the
// Fisher's splash and the longbow's pierce. game.js fires them and Equip best
// (gearscore.js) weighs them, so the numbers live here rather than in game.js.
// gearscore.js is loaded by salvage.js and the gear modules: reading these from
// game.js made them load the whole game part-way through their own loading, and
// the Compendium (compendium.js) then read salvage.js before it was ready,
// which crashed anything that reached the shrine or the quick bar before the
// game. game.js re-exports them for the code and tests that read them there.
export const DANCE_RICOCHET = 2;
export const RICOCHET_SHARE = 0.6;
// Thrown weapons that bounce on: extra foes and the share of the hit each takes.
export const RICOCHET = { shuriken: { hits: 1, share: 0.6 }, chakram: { hits: 2, share: 0.45 } };
// Shortbows fire this many arrows a shot, each at this share of a full arrow's
// damage: about half as much again as one arrow, for half the old reach.
export const SHORTBOW_ARROWS = 3;
export const SHORTBOW_ARROW_DMG = 0.5;
// Each spread also flings an extra arrow into up to SHORTBOW_FAN_FOES other foes
// within SHORTBOW_FAN_TILES of the target, each at SHORTBOW_FAN_SHARE of a full
// arrow; the target still takes the whole spread.
export const SHORTBOW_FAN_TILES = 2;
export const SHORTBOW_FAN_FOES = 2;
export const SHORTBOW_FAN_SHARE = 0.3;
export const FISHER_SPLASH_TILES = 2;
export const FISHER_SPLASH_FOES = 3;
export const FISHER_SPLASH_SHARE = 0.4;
// Longbow arrows pierce too (the owner: "give longbows some form of AoE in the
// early game"): each shot carries on through its target into the monsters
// lined up behind it (within LONGBOW_PIERCE_WIDTH tiles of the line, up to
// LONGBOW_PIERCE_TILES past the target), each taking LONGBOW_PIERCE_SHARE of
// the shot. 1 extra foe from the start, 2 from Ranged 40, 3 from Ranged 70.
// Only other monsters are hit, so single-target and boss damage is unchanged.
// Sized so a Ranger clears a pack noticeably quicker than it did, but no
// quicker than a shortbow Archer (a half share made it the faster of the two).
export const LONGBOW_PIERCE_SHARE = 0.3;
export const LONGBOW_PIERCE_TILES = 3, LONGBOW_PIERCE_WIDTH = 1;
export const LONGBOW_PIERCE_LEVELS = [1, 40, 70];
export const longbowPierceFoes = (ranged) => LONGBOW_PIERCE_LEVELS.filter((l) => ranged >= l).length;
