// Loaded only on entering a quiz. No clocks or background requests.
import { questions as english } from './english.js';
import { questions as chemistry } from './chemistry.js';
import { questions as amath } from './amath.js';
import { questions as emath } from './emath.js';
import { questions as economics } from './economics.js';

export const subjects = [
  { id: 'english', short: 'Eng', name: 'O-Level English', bank: english },
  { id: 'chemistry', short: 'Chem', name: 'O-Level Chemistry', bank: chemistry },
  { id: 'amath', short: 'A-Maths', name: 'O-Level Additional Mathematics', bank: amath },
  { id: 'emath', short: 'E-Maths', name: 'O-Level Mathematics', bank: emath },
  { id: 'economics', short: 'Econs', name: 'H2 Economics', bank: economics },
];

function randomTools(random) {
  const int = (min, max) => min + Math.floor(random() * (max - min + 1));
  const pick = list => list[int(0, list.length - 1)];
  function shuffle(list) {
    const copy = [...list];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = int(0, i);
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }
  return { int, pick, shuffle };
}

// One shuffled deck per subject across all training skills. Keep only
// references to templates, and release the decks with the game instance.
const decks = new WeakMap();
function draw(game, subject, tools) {
  if (!decks.has(game)) decks.set(game, new Map());
  const deck = decks.get(game);
  let pile = deck.get(subject.id);
  if (!pile?.length) {
    const previous = pile?.last;
    pile = tools.shuffle(subject.bank);
    if (pile.length > 1 && pile.at(-1) === previous) pile.unshift(pile.pop());
    deck.set(subject.id, pile);
  }
  // Never present an ambiguous choice if a generated variant happens to
  // produce two identical answers. Bound retries, even for a bad template.
  for (let n = 0; n < subject.bank.length; n++) {
    const make = pile.pop() || tools.pick(subject.bank);
    pile.last = make;
    const q = make(tools);
    const answers = [q.correct, ...q.wrong].map(value => String(value).trim());
    if (answers.length !== 4 || answers.includes('') || new Set(answers).size !== 4) continue;
    const options = tools.shuffle(answers);
    return { ...q, correct: answers[0], options, answer: options.indexOf(answers[0]) };
  }
  throw new Error('No distinct choices in ' + subject.id);
}

// Generate one question at a time, even if a round is abandoned. One
// correction is worth half marks so every product grade stays reachable.
export function createQuiz(game, random = Math.random) {
  const tools = randomTools(random);
  const order = tools.shuffle(subjects);
  const marks = [];
  let index = 0, firstMiss = -1, solved = false, done = false, score = 0;
  let question = draw(game, order[0], tools);
  return {
    get view() {
      return { order, marks: [...marks], index, subject: order[index], question, firstMiss, solved, done, score };
    },
    answer(i) {
      if (done || solved || !Number.isInteger(i) || i < 0 || i >= question.options.length || i === firstMiss) return;
      const right = i === question.answer;
      if (!right && firstMiss < 0) { firstMiss = i; return; }
      const points = right ? firstMiss < 0 ? 20 : 10 : 0;
      score += points;
      marks.push(points);
      solved = true;
    },
    next() {
      if (!solved || done) return;
      if (index + 1 === order.length) { done = true; return; }
      index++;
      firstMiss = -1;
      solved = false;
      question = draw(game, order[index], tools);
    },
  };
}
