import { goldenMult } from '../data/skillhours.js';
import { focusXpFactor, restedXpFactor } from '../game/playbalance.js';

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
  const total = (1 + family / 100) * (1 + quiz / 100) * golden * (rested * focus) * (streak * trail);
  return { quiz, golden, rested, streak, trail, family, focus, total };
}

const percent = value => {
  const n = +value.toFixed(2);
  return (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n) + '%';
};
const extra = factor => (factor - 1) * 100;

function source(name, value) {
  const state = value === 0 ? ' idle' : value < 0 ? ' penalty' : '';
  return `<span class="sk-source${state}"><span>${name}</span> <b>${percent(value)}</b></span>`;
}

export function trainingXpHTML(id, b) {
  const heading = id === 'agility' ? 'Course XP bonus' : 'Total XP bonus';
  const state = b.total < 1 ? ' penalty' : b.total > 1 ? ' boosted' : '';
  return `<span class="sk-bonus-total${state}">${heading} <b>${percent(extra(b.total))}</b>`
    + `<span>${+b.total.toFixed(4)}× XP</span></span>`
    + '<span class="sk-sources">'
    + source('Quiz', b.quiz) + source('Golden Hours', extra(b.golden))
    + source('Rested XP', extra(b.rested)) + source('Gathering streak', extra(b.streak))
    + (b.trail > 1 ? source('Hidden Trails', extra(b.trail)) : '')
    + (b.family ? source('Family memories', b.family) : '')
    + (b.focus < 1 ? source('Empty Focus', extra(b.focus)) : '')
    + '</span>';
}

// The quiz can expire on an idle tick. Equally large sources can swap
// without moving the total. Keep the row itself and its guide link mounted.
export function updateTrainingXp(row, game, hour) {
  const b = trainingXpBreakdown(game, row.id, hour);
  const old = row.bonuses;
  if (old && old.quiz === b.quiz && old.golden === b.golden && old.rested === b.rested
    && old.streak === b.streak && old.trail === b.trail && old.family === b.family && old.focus === b.focus) return;
  row.bonuses = b;
  row.bonus.innerHTML = trainingXpHTML(row.id, b);
}
