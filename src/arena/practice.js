// The practice fighter commits from public information at the start of the
// round. It never receives the player's choice, cursor or selected button.
import { legal, MOVE_KEYS, resolveRound } from './rules.js';

const options = MOVE_KEYS.flatMap(move => [0, -1, 1].map(step => ({ move, step })));
const basic = { move: 'Z', step: 0 };
// For the second exchange, look at finishers from the resulting position
// instead of branching into every possible second pair of steps.
const followUps = options.filter(({ move, step }) => !step && (move === 'X' || move === 'B' || move === 'T'));

// An educated guess about the next turn. A high charge invites a finisher,
// while a hurt rival may defend. Familiar steps and repeated moves carry
// extra weight, so changing a habit can catch the practice fighter out.
function predictions(state) {
  const [rival, me] = state.fighters;
  const recent = state.log.slice(-3).map(round => round.sides[0]);
  const odds = {
    Z: 2, X: 1 + rival.charge * 0.5, C: rival.hp < 40 ? 2 : 1,
    T: 1, B: 2.5, G: me.charge >= 3 || me.cd.B === 0 ? 2 : 1,
  };
  return options.filter(option => legal(state, 0, option)).map(option => {
    let weight = odds[option.move] * (option.step ? 1 : 1.6);
    for (const past of recent) {
      if (option.move === past.move) weight *= 1.4;
      if (option.step === past.step) weight *= 1.25;
    }
    return { option, weight };
  });
}

function position(f) {
  return f.hp + 1.5 * f.charge - f.burn - 0.7 * f.expose - (f.root ? 2 : 0);
}

// A small look ahead against a steady basic attack helps the fighter set
// up its own class combinations, including a change of range or a stance.
function followUp(state) {
  if (state.winner !== null) return 0;
  let best = 0;
  for (const option of followUps) {
    if (!legal(state, 1, option)) continue;
    const [rival, me] = resolveRound(state, [basic, option]).fighters;
    const swing = state.fighters[0].hp - rival.hp + me.hp - state.fighters[1].hp;
    best = Math.max(best, swing);
  }
  return best;
}

export function practiceChoice(state, random = Math.random) {
  if (state.winner !== null) return null;
  const guesses = predictions(state);
  const total = guesses.reduce((n, guess) => n + guess.weight, 0);
  const before = position(state.fighters[1]) - position(state.fighters[0]);
  let best = null, high = -Infinity;
  for (const choice of options) {
    if (!legal(state, 1, choice)) continue;
    let expected = 0, setup = 0;
    for (const { option, weight } of guesses) {
      const next = resolveRound(state, [option, choice]);
      const [rival, me] = next.fighters;
      const swing = next.winner === null ? position(me) - position(rival) - before
        : next.winner === 1 ? 65 : next.winner === 0 ? -65 : 0;
      expected += weight * swing;
      if (option.move === 'Z' && option.step === 0) setup = followUp(next);
    }
    // Favour a useful setup without making every opening identical.
    const score = expected / total + 0.3 * setup + 3 * random();
    if (score > high) { high = score; best = choice; }
  }
  return { ...best };
}
