// PvE only. Percentage points on the shared basic/active damage multiplier,
// grouped by foe level. tools/balance/rotationDps.mjs compares equal-level
// builds against ordinary, boss and five-target encounters (40/40/20).
// Boost weak bands only. Classes without an entry keep their normal output.
const LEVELS = [50, 100, 400, 1000, 10000];
const BONUS = {
  archer:              [10, 10, 0, 0, 0],
  barber:              [15, 0, 0, 0, 0],
  berserker:           [0, 0, 0, 30, 65],
  brawler:             [0, 0, 10, 0, 0],
  bubble_tea_barista:  [35, 35, 0, 0, 0],
  bus_captain:         [0, 10, 45, 60, 10],
  carpark_attendant:   [0, 0, 0, 35, 195],
  civil_servant:       [0, 10, 55, 80, 120],
  corsair:             [130, 115, 150, 30, 0],
  dancer:              [50, 70, 30, 80, 30],
  event_photographer:  [0, 0, 0, 25, 0],
  financial_advisor:   [20, 20, 0, 0, 50],
  firefighter:         [0, 0, 0, 20, 240],
  florist:             [15, 10, 0, 0, 30],
  halberdier:          [0, 0, 0, 0, 60],
  hawker:              [30, 30, 35, 0, 0],
  juggernaut:          [0, 0, 0, 15, 55],
  karaoke_host:        [10, 10, 0, 0, 10],
  karung_guni:         [0, 0, 10, 0, 0],
  knight:              [0, 0, 25, 45, 15],
  kopitiam_barista:    [25, 25, 0, 0, 0],
  lancer:              [0, 0, 25, 55, 0],
  merchant:            [0, 0, 0, 0, 25],
  middle_manager:      [25, 25, 0, 0, 0],
  monk:                [145, 150, 120, 30, 15],
  mrt_controller:      [0, 0, 0, 30, 190],
  ns_regular:          [0, 0, 0, 20, 55],
  paladin:             [0, 0, 35, 60, 25],
  pistoler:            [65, 85, 40, 90, 120],
  policeman:           [15, 25, 80, 100, 125],
  queue_marshal:       [0, 15, 45, 95, 40],
  staff_nurse:         [35, 35, 0, 0, 0],
  startup_founder:     [0, 0, 0, 0, 10],
  swordsman:           [0, 0, 0, 25, 0],
  unemployed:          [20, 15, 20, 0, 0],
  wedding_emcee:       [25, 30, 0, 0, 0],
  wildlife_rescuer:    [0, 0, 0, 15, 175],
};

export function classDamageFactor(game, mode, def) {
  const curve = BONUS[game.jobClass];
  if (!Array.isArray(curve)) return 1;
  const skill = mode === 'melee' ? 'attack' : mode === 'dance' ? 'agility' : mode;
  const level = game.skills[skill] || 1;
  const target = def?.level || level;
  // The current opponent determines which part of the curve applies. Cap
  // it at the best bonus unlocked by training so a low-level character
  // can't skip straight to an endgame bonus. Levelling up never reduces
  // damage against the same monster. Clamp both ends beyond the samples.
  let bonus = curve[0], unlocked = bonus;
  for (let i = 1; i < LEVELS.length; i++) {
    const start = LEVELS[i - 1], end = LEVELS[i];
    if (level <= start && target <= start) break;
    const slope = (curve[i] - curve[i - 1]) / (end - start);
    if (level > start) unlocked = Math.max(unlocked, curve[i - 1] + (Math.min(end, level) - start) * slope);
    if (target > start) bonus = curve[i - 1] + (Math.min(end, target) - start) * slope;
  }
  return 1 + Math.min(unlocked, bonus) / 100;
}
