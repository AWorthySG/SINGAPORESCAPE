import { DAY_CYCLE_MS, TICK_MS, LIFE_TRAINING_MULT } from '../config.js';
import { LIFE_SKILLS } from '../data/xp.js';
import { CLASS_BY_ID, classGatheringRate, classProductionXpRate } from '../data/classes.js';
import { GOLDEN, SKILL_HOURS, goldenMult } from '../data/skillhours.js';
import { ATTR_NAMES, attrForMode } from '../game/attributes.js';
import { STREAK_GAP_TICKS } from '../game/gathering.js';
import { focusXpFactor, restedXpFactor } from '../game/playbalance.js';
import { countdown } from './bonusTimers.js';
import { setText } from './uifx.js';
import { skillCardOdds } from './skillOdds.js';

// Compare training with and without the player's current bonuses, at the
// same level and doing the same activity. Calling Skills.timeMult here would
// mark a gain and spend rested time just for looking at the Skills panel.
export function trainingXpBreakdown(game, id, hour = game.gameHour()) {
  const { quiz, family } = game.skills.trainingBonuses(id, id === 'agility' ? 'course' : 'resource');
  const golden = goldenMult(id, hour);
  const rested = restedXpFactor(game);
  const focus = focusXpFactor(game);
  const streak = game.gathering?.streakMult(id) ?? 1;
  const trail = game.gathering?.trailMult(id) ?? 1;
  // Production changes the XP award. Faster gathering only changes how
  // often the award is earned, so it gets a separate line on the card.
  const production = classProductionXpRate(game.jobClass, id);
  const gatheringSpeed = classGatheringRate(game.jobClass, id);
  // This breakdown describes the award. xpAtLevel already includes the
  // permanent training rate, just as it includes class and family bonuses.
  const training = LIFE_SKILLS.has(id) ? LIFE_TRAINING_MULT : 1;
  const total = training * production * (1 + family / 100) * (1 + quiz / 100) * golden * (rested * focus) * (streak * trail);
  const classId = production > 1 || gatheringSpeed > 1 ? game.jobClass : null;
  const bonuses = { training, quiz, golden, rested, streak, trail, family, focus, production, gatheringSpeed, classId, total };
  bonuses.timers = bonusTimers(game, id, hour, bonuses);
  return bonuses;
}

// Each source has its own clock. Use game state, so pausing or catching
// up a session can't put a separate UI timer ahead of the actual bonus.
function bonusTimers(game, id, hour, b) {
  const labels = {};
  if (b.quiz) {
    const left = game.lifePlay.entries[id].until - game.playMs;
    labels.quiz = `${countdown(left)} left`;
  }
  const schedule = SKILL_HOURS[id];
  if (schedule && GOLDEN.on) {
    const active = b.golden > 1;
    const boundary = active ? schedule.to : schedule.from;
    const hours = boundary > hour ? boundary - hour : 24 - hour + boundary;
    const time = countdown(hours * DAY_CYCLE_MS / 24);
    labels.golden = active ? `${time} left` : `Starts in ${time}`;
  }
  if (b.rested > 1) labels.rested = `${countdown(game.play.rested)} of training`;
  if (b.streak > 1) {
    // Gathering.tick ends the streak on the first tick *past* the gap.
    const ticks = game.gathering.streak.tick + STREAK_GAP_TICKS + 1 - game.tickCount;
    labels.streak = `${countdown(ticks * TICK_MS - (game.tickAcc || 0))} to gather again`;
  }
  if (b.trail > 1) {
    const left = game.gathering.trails.tracks[id].boost;
    labels.trail = `${left} gather${left === 1 ? '' : 's'} left`;
  }
  if (b.training > 1) labels.training = 'Permanent';
  if (b.family) labels.family = 'Permanent';
  if (b.production > 1) labels.production = 'Permanent';
  if (b.focus < 1) labels.focus = 'Until Focus refills or Auto stops';
  return labels;
}

const percent = value => {
  const n = +value.toFixed(2);
  return (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n) + '%';
};
const extra = factor => (factor - 1) * 100;

function source(name, value, key, timers) {
  const state = value === 0 ? ' idle' : value < 0 ? ' penalty' : '';
  const timer = timers[key] ? `<span class="sk-time sk-time-${key}">${timers[key]}</span>` : '';
  return `<span class="sk-source${state}"><span>${name}</span> <b>${percent(value)}</b>${timer}</span>`;
}

export function trainingXpHTML(id, b) {
  const heading = id === 'agility' ? 'Course XP bonus' : 'Total XP bonus';
  const state = b.total < 1 ? ' penalty' : b.total > 1 ? ' boosted' : '';
  const cls = CLASS_BY_ID[b.classId];
  // Diving is a profession specialty, independent of the class attribute.
  const className = cls && (id === 'diving' ? cls.name : `${cls.name} · ${ATTR_NAMES[attrForMode(cls.style)]}`);
  return `<span class="sk-bonus-total${state}">${heading} <b>${percent(extra(b.total))}</b>`
    + `<span>${+b.total.toFixed(4)}× XP</span></span>`
    + '<span class="sk-sources">'
    + (b.training > 1 ? source('Life skills', extra(b.training), 'training', b.timers) : '')
    + source('Quiz', b.quiz, 'quiz', b.timers) + source('Golden Hours', extra(b.golden), 'golden', b.timers)
    + source('Rested XP', extra(b.rested), 'rested', b.timers) + source('Gathering streak', extra(b.streak), 'streak', b.timers)
    + (b.trail > 1 ? source('Hidden Trails', extra(b.trail), 'trail', b.timers) : '')
    + (b.family ? source('Family memories', b.family, 'family', b.timers) : '')
    + (b.focus < 1 ? source('Empty Focus', extra(b.focus), 'focus', b.timers) : '')
    + (b.production > 1 ? source(`Class XP · ${className}`, extra(b.production), 'production', b.timers) : '')
    + '</span>'
    + (b.gatheringSpeed > 1 ? `<span class="sk-class-speed">Gathering speed <b>${percent(extra(b.gatheringSpeed))}</b><span>${className}</span></span>` : '');
}

// The quiz can expire on an idle tick. Equally large sources can swap
// without moving the total. Keep the row itself and its guide link mounted.
export function updateTrainingXp(row, game, hour) {
  const b = trainingXpBreakdown(game, row.id, hour);
  const old = row.bonuses;
  const previousOdds = row.oddsLine;
  const odds = skillCardOdds(game, row);
  row.bonuses = b;
  if (old && previousOdds === row.oddsLine && old.quiz === b.quiz && old.golden === b.golden && old.rested === b.rested
    && old.streak === b.streak && old.trail === b.trail && old.family === b.family && old.focus === b.focus
    && old.classId === b.classId && old.production === b.production && old.gatheringSpeed === b.gatheringSpeed
    && !!old.timers.golden === !!b.timers.golden) {
    for (const key in b.timers) {
      if (b.timers[key] !== old.timers[key]) setText(row.timerNodes[key], b.timers[key]);
    }
    return;
  }
  row.bonus.innerHTML = trainingXpHTML(row.id, b) + odds;
  row.timerNodes = {};
  for (const key in b.timers) row.timerNodes[key] = row.bonus.querySelector('.sk-time-' + key);
}
