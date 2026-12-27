import { amplificationKey } from '../../game/awakenings.js';

// The controls, class picker and 3D studio share a timeline. A second
// independent clock represents playback, never the character's actual SP,
// casting speed, cooldowns or unlocked level.
export const beats=[0,1.18,2.935];
export const duration=4.68;
export function sequenceStep(time) {
  return time<beats[1]?0:time<beats[2]?1:2;
}
export function sequenceSkills(path) {
  return [path.opener,path.closer,amplificationKey(path.skills)].map(k=>path.skills[k]);
}

