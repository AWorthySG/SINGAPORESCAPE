// Which active skills Auto Battle may use by itself. The player switches
// each one on or off (Auto Battle settings, or a long-press / right-click on
// the skill button). Every skill starts allowed, so only the switched-off
// ones are kept, per class: { [jobClass]: [abilityId, ...] }. A skill the
// player presses still works; the switch only stops the auto pickers.

const MAX_CLASSES = 64, MAX_IDS = 64, MAX_ID = 64;

/** Skills that get a switch: anything you press. Passives and the A-Worthy
 *  set skill (it comes with the armour, not the class) are always left alone. */
export const autoSkillSwitchable = (ab) => !!ab && ab.kind !== 'passive' && !ab.setSkill;

export function autoSkillChoices(game) {
  return game.currentAbilities().filter(autoSkillSwitchable);
}

function offList(game) {
  return game.autoSkillOff?.[game.jobClass] || null;
}

/** True unless the player switched this skill off for their current class. */
export function autoSkillAllowed(game, ab) {
  const id = typeof ab === 'string' ? ab : ab?.id;
  if (!id || (typeof ab === 'object' && !autoSkillSwitchable(ab))) return true;
  return !offList(game)?.includes(id);
}

export function setAutoSkillAllowed(game, id, on) {
  if (typeof id !== 'string' || !game.jobClass) return;
  const all = game.autoSkillOff && typeof game.autoSkillOff === 'object' ? game.autoSkillOff : (game.autoSkillOff = {});
  const list = (all[game.jobClass] || []).filter((x) => x !== id);
  if (!on) list.push(id);
  if (list.length) all[game.jobClass] = list;
  else delete all[game.jobClass];
}

/** "All on": every skill of the current class may be used again. */
export function allowAllAutoSkills(game) {
  if (game.autoSkillOff) delete game.autoSkillOff[game.jobClass];
}

/** The saved choices, or undefined when every skill is allowed (keeps saves small). */
export function serializeAutoSkillOff(game) {
  const all = readAutoSkillOff(game.autoSkillOff);
  return Object.keys(all).length ? all : undefined;
}

/** Checks a saved value: older saves have none (every skill allowed). */
export function readAutoSkillOff(raw) {
  const out = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  for (const [cls, ids] of Object.entries(raw).slice(0, MAX_CLASSES)) {
    if (!Array.isArray(ids) || cls.length > MAX_ID) continue;
    const list = [...new Set(ids.filter((id) => typeof id === 'string' && id && id.length <= MAX_ID))].slice(0, MAX_IDS);
    if (list.length) out[cls] = list;
  }
  return out;
}
