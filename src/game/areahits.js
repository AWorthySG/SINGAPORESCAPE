// How far a blow spreads past its target: a dancer's ricochets, thrown
// weapons bouncing on, a shortbow's spread, a Fisher's splash and a longbow's
// pierce. The combat code (game.js) and Equip best's measure of a weapon
// (gearscore.js) both read these.
//
// Kept in a file of their own, with no imports: gearscore.js used to read
// them from game.js, and that import pulled the whole game in part-way
// through loading gear.js, so a page or test that loaded salvage.js or the
// skill guide before game.js met data that wasn't set yet.

export const DANCE_RICOCHET = 2;
export const RICOCHET_SHARE = 0.6;
// Thrown weapons that bounce on: extra foes and the share of the hit each takes.
export const RICOCHET = { shuriken: { hits: 1, share: 0.6 }, chakram: { hits: 2, share: 0.45 } };
// Shortbows fire this many arrows a shot, each at this share of a full arrow's
// damage: about half as much again as one arrow, for half the old reach.
export const SHORTBOW_ARROWS = 3;
export const SHORTBOW_ARROW_DMG = 0.5;
// The extra arrows each spread flings at other foes nearby (game.js):
export const SHORTBOW_FAN_FOES = 2;
export const SHORTBOW_FAN_SHARE = 0.3;
export const FISHER_SPLASH_FOES = 3;
export const FISHER_SPLASH_SHARE = 0.4;
// A longbow arrow's pierce (game.js): the share of the shot each foe behind
// the target takes, and the Ranged levels that add a foe.
export const LONGBOW_PIERCE_SHARE = 0.3;
export const LONGBOW_PIERCE_LEVELS = [1, 40, 70];
export const longbowPierceFoes = (ranged) => LONGBOW_PIERCE_LEVELS.filter((l) => ranged >= l).length;
