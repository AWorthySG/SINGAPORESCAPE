import { CLASS_BY_ID, CLASSES, classGatheringRate, classProductionXpRate } from '../data/classes.js';
import { SKILL_BY_ID } from '../data/skills.js';

export const CHANGE_WINDOW = 3 * 60 * 60 * 1000;

// A character starts with several trained skills. Count levels gained across
// all skills from the day the player picks their class, including life skills.
export function newGuide(game, guided = true) {
  return { guided, start: Math.floor(game.playMs), base: game.skills.totalLevel(), used: false };
}

export function readGuide(game, raw, initialClock) {
  const welcome = newGuide(game, false);
  // Existing saves keep their current layout. The game starts in the morning,
  // so account for that offset for players who started just before the update.
  if (!raw) return { ...welcome, start: initialClock, used: !(game.playMs >= initialClock) };
  const valid = Number.isSafeInteger(raw.start) && raw.start >= 0 && raw.start <= game.playMs;
  return {
    guided: raw.guided === true,
    start: valid ? raw.start : 0,
    base: Number.isSafeInteger(raw.base) && raw.base > 0 ? raw.base : welcome.base,
    used: raw.used !== false || !valid,
  };
}

export function guideRank(game) {
  return Math.max(1, 1 + game.skills.totalLevel() - game.newcomer.base);
}

export function changeTime(game) {
  const guide = game.newcomer;
  if (!guide || guide.used || !Object.hasOwn(CLASS_BY_ID, game.jobClass) || game.playMs < guide.start) return 0;
  return Math.max(0, CHANGE_WINDOW - (game.playMs - guide.start));
}

export function changeBlock(game, to) {
  if (!changeTime(game)) return game.newcomer?.used ? 'The free class change is unavailable.' : 'The three-hour class change window has ended.';
  if (to !== undefined && !Object.hasOwn(CLASS_BY_ID, to)) return 'Pick a class to continue.';
  if (to === game.jobClass) return 'You already play this class.';
  if (!game.player?.alive || game.pvpScene || game.arenaDuel || game.waves?.active || game.story?.scene ||
      game.pendingClassChoice || game.pendingStyleChoice || game.awaySimulation || game.backgroundProgress ||
      (game.sharedIsland?.state && game.sharedIsland.state !== 'off')) {
    return 'Leave the shared island or special encounter and return to solo play first.';
  }
  if (game.classJobs?.active) return 'Finish your current class job or give it up in the Journal first.';
  if (game.autoBattle || game.autoQuest || game.autoGather || game.casting || game.player.action ||
      game.player.isMoving || game._attackMotion || game._inCombat?.() || game.playerDot?.ticks > 0) {
    return 'Stop Auto, finish your current action and move out of combat first.';
  }
  if (game.ownsDeviceSave && !game.ownsDeviceSave()) return 'Sign in on this device before changing class.';
  return '';
}

export const QUESTIONS = [
  ['Where do you like to fight?', ['melee', 'Up close'], ['ranged', 'At a distance'], ['magic', 'Casting spells'], ['any', 'Anywhere']],
  ['How much timing do you enjoy?', ['1', 'A simple opening move'], ['2', 'A short combination'], ['3', 'Precise counters and chains']],
  ['What would you like to do in a fight?', ['damage', 'Hit hard'], ['guard', 'Hold the line'], ['sustain', 'Heal or support']],
  ['What else sounds fun?', ['combat', 'More battles'], ['mining', 'Mining and woodcutting'], ['fishing', 'Fishing and diving'],
    ['hunter', 'Hunting and foraging'], ['smithing', 'Smithing and construction'], ['crafting', 'Crafting and fletching']],
  ['How do you want to play?', ['active', 'Keep moving and reacting'], ['relaxed', 'Settle into a steady rhythm'], ['either', 'A bit of both']],
];

// Editorial guidance on the learning curve, not combat strength. Actual
// weapons, play descriptions and skill bonuses come from the class registry.
const simple = new Set(['archer', 'knight', 'paladin', 'corsair', 'gladiator', 'lancer', 'monk', 'priest',
  'ns_regular', 'bus_captain', 'delivery_rider', 'durian_seller', 'karung_guni', 'personal_trainer']);
const complex = new Set(['samurai', 'ninja', 'merchant', 'sniper', 'fisher', 'dancer', 'zealot',
  'event_photographer', 'tuition_teacher', 'queue_marshal', 'financial_advisor', 'middle_manager', 'tailor']);
const guards = new Set(['knight', 'juggernaut', 'swordsman', 'halberdier', 'samurai', 'civil_servant',
  'policeman', 'bus_captain', 'queue_marshal', 'estate_technician', 'firefighter']);
const sustain = new Set(['priest', 'paladin', 'monk', 'sorcerer', 'staff_nurse', 'florist',
  'merchant', 'kopitiam_barista', 'wedding_emcee', 'karaoke_host']);
const agile = new Set(['rogue', 'pistoler', 'ninja', 'delivery_rider', 'grab_driver', 'event_photographer', 'samurai',
  'fisher', 'brawler', 'dancer', 'swordsman', 'barber', 'halberdier', 'lancer', 'sniper', 'queue_marshal', 'ranger']);
const paceLabels = ['Simple opening', 'Short combinations', 'Precise timing'];

export function recommendClasses(answers, omit = null) {
  const [range, combo, role, training, pace] = answers;
  const classes = CLASSES.filter(c => c.id !== omit).map(cls => {
    const { id, style } = cls;
    const complexity = simple.has(id) ? 1 : complex.has(id) ? 3 : 2;
    const reasons = [];
    let score = 0;
    const reach = style === 'dance' ? 'melee' : style;
    if (range === reach || range === 'any') {
      score += 30;
      reasons.push(({ melee: 'Close combat', ranged: 'Ranged attacks', magic: 'Spellcasting' })[reach]);
    }
    score += 18 - 9 * Math.abs(complexity - Number(combo));
    if (complexity === Number(combo)) reasons.push(paceLabels[complexity - 1]);
    const type = guards.has(id) ? 'guard' : sustain.has(id) ? 'sustain' : 'damage';
    if (type === role) {
      score += 20;
      reasons.push(({ damage: 'Damage', guard: 'Defence', sustain: 'Recovery or support' })[type]);
    }
    const speed = classGatheringRate(id, training), production = classProductionXpRate(id, training);
    if (training === 'combat') score += 20;
    else if (speed > 1 || production > 1) {
      score += Math.min(20, (Math.max(speed, production) - 1) * 40);
      reasons.push('+' + Math.round((Math.max(speed, production) - 1) * 100) + '% ' +
        SKILL_BY_ID[training].name + (speed > 1 ? ' speed' : ' XP'));
    }
    if (pace === 'either' || agile.has(id) === (pace === 'active')) {
      score += 12;
      reasons.push(agile.has(id) ? 'Active play' : 'Steady pace');
    }
    // Prefer a specialist when the player explicitly requests that pastime.
    const specialist = training === 'fishing' && id === 'fisher' || training === 'hunter' && speed > 1.5;
    return { cls, score, reasons, complexity, specialist };
  });
  return classes.sort((a, b) => b.score - a.score || Number(b.specialist) - Number(a.specialist)).slice(0, 3);
}
