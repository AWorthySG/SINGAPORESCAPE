// Loaded only on entering a quiz. No clocks or background requests.
import { questions as economics } from './economics.js';
import { papers, questions as comprehension } from './generalPaper.js';

export const subjects = [
  { id: 'economics', short: 'Econs', name: 'H2 Economics', bank: economics },
  { id: 'gp', short: 'GP', name: 'General Paper · Paper 2', bank: comprehension },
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

// All skills share the game's two decks. Draw Economics by question and
// comprehension by passage pair so related questions stay together.
const economicsDecks = new WeakMap(), readingDecks = new WeakMap();
function take(game, tools, decks, bank, seen) {
  let pile = decks.get(game);
  if (!pile?.length) {
    const previous = pile?.last;
    pile = tools.shuffle(bank);
    if (pile.at(-1) === previous) pile.unshift(pile.pop());
    decks.set(game, pile);
  }
  // A reshuffle can occur mid-round. Defer repeats until a later round.
  for (let i = 0; i < pile.length && seen?.has(pile.at(-1)); i++) pile.unshift(pile.pop());
  pile.last = pile.pop();
  return pile.last;
}

function choices(q, tools) {
  const answers = [q.correct, ...q.wrong].map(value => String(value).trim());
  if (answers.length !== 4 || answers.includes('') || new Set(answers).size !== 4) return null;
  const options = tools.shuffle(answers);
  return { ...q, correct: answers[0], options, answer: options.indexOf(answers[0]) };
}

// Generate one question at a time, even if a round is abandoned. One
// correction is worth half marks so every product grade stays reachable.
export function createQuiz(game, random = Math.random, paper = 'mixed') {
  const tools = randomTools(random);
  const [econs, gp] = subjects;
  const order = Array(5).fill(paper === 'gp' ? gp : econs);
  if (paper !== 'economics' && paper !== 'gp') order.splice(tools.int(0, 3), 2, gp, gp);
  const seen = new Set();
  const marks = [];
  let index = 0, firstMiss = -1, solved = false, done = false, score = 0;
  let reading;
  function draw() {
    if (order[index] === gp) {
      if (!reading) {
        const set = take(game, tools, readingDecks, papers);
        // Keep the writer-specific questions ahead of comparison and application.
        reading = paper === 'gp' ? [...set] : tools.shuffle(set.map((_, i) => i))
          .slice(0, 2).sort((a, b) => a - b).map(i => set[i]);
      }
      const make = reading.shift();
      const question = choices(make(tools), tools);
      if (question) return question;
      throw new Error('No distinct choices in GP Paper 2');
    }
    // A numerical variant can occasionally produce identical distractors.
    for (let n = 0; n < economics.length; n++) {
      const make = take(game, tools, economicsDecks, economics, seen);
      const question = choices(make(tools), tools);
      if (!question) continue;
      seen.add(make);
      return question;
    }
    throw new Error('No distinct choices in H2 Economics');
  }
  let question = draw();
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
      question = draw();
    },
  };
}
