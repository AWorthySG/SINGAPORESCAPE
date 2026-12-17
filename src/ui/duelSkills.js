import { abilitiesFor, CLASS_TECHNIQUES, ABILITY_BY_ID } from '../data/abilities.js';
import { CLASS_BY_ID } from '../data/classes.js';

// Use the equipped game's skill artwork and familiar names. The Arena board
// reads its effect text from the shared duel rules, never from PvE tooltips.
export function duelSkill(cls, key) {
  if (key === 'G') return { ...ABILITY_BY_ID.brace, name: 'Guard' };
  if (key === 'T') return CLASS_TECHNIQUES[cls];
  return abilitiesFor(CLASS_BY_ID[cls].style, cls).find(ab => ab.key === key);
}
