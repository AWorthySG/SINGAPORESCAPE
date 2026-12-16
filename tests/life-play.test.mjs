import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SKILLS } from '../src/data/skills.js';
import { LIFE_IDS, LifePlay, ROUND_MS } from '../src/game/lifePlay.js';
import { Skills } from '../src/game/skillset.js';
import { groups } from '../src/ui/active/hub.js';
import { createQuiz, subjects } from '../src/ui/active/academy/quiz.js';
import { papers } from '../src/ui/active/academy/generalPaper.js';
import { questionHTML } from '../src/ui/active/session.js';
import { awardFestival, festivalHTML } from '../src/ui/active/festivals.js';
import { recordsHTML } from '../src/ui/active/records.js';

function create() {
  const handlers = {};
  const bus = { on(key, fn) { handlers[key] = fn; }, emit(key, data) { handlers[key]?.(data); } };
  const game = { playMs: 5000, bus, skills: new Skills(bus) };
  game.lifePlay = new LifePlay(game);
  game.skills.activityBonus = id => game.lifePlay.bonus(id);
  return game;
}

test('life skill quizzes offer H2 Economics and General Paper and exclude combat skills', () => {
  const ids = groups.flatMap(([, skills]) => skills.map(s => s.id));
  assert.equal(ids.length, LIFE_IDS.size);
  assert.deepEqual(new Set(ids), LIFE_IDS);
  assert.deepEqual(new Set(ids), new Set(SKILLS.filter(s => s.group !== 'combat' && !s.hidden).map(s => s.id)));
  assert.deepEqual(subjects.map(s => s.id), ['economics', 'gp']);
});

test('mixed rounds keep two related GP MCQs together and award the same points as Economics', () => {
  const quiz = createQuiz(create(), () => 0.35);
  const order = quiz.view.order.map(subject => subject.id);
  assert.equal(order.filter(id => id === 'economics').length, 3);
  assert.equal(order.lastIndexOf('gp') - order.indexOf('gp'), 1);
  const readings = [];
  for (let i = 0; i < 5; i++) {
    const { question, subject } = quiz.view;
    assert.equal(new Set(question.options).size, 4);
    if (subject.id === 'gp') {
      readings.push(question);
      assert.match(questionHTML(quiz.view, 'active'), /General Paper · Paper 2/);
      assert.match(questionHTML(quiz.view, 'active'), /data-passage="[AB]" open/);
    }
    quiz.answer(question.answer);
    quiz.next();
  }
  assert.equal(readings[0].title, readings[1].title);
  assert.notEqual(readings[0].prompt, readings[1].prompt);
  assert.equal(quiz.view.done, true);
  assert.equal(quiz.view.score, 100);
});

test('GP practice rotates full papers and shows the source text for every question and retry', () => {
  const game = create(), topics = new Set();
  for (let round = 0; round < papers.length; round++) {
    const quiz = createQuiz(game, () => 0.62, 'gp');
    const title = quiz.view.question.title;
    assert.ok(!topics.has(title));
    topics.add(title);
    const prompts = new Set();
    for (let i = 0; i < 5; i++) {
      const { question: q, subject } = quiz.view;
      assert.equal(subject.id, 'gp');
      assert.equal(q.title, title);
      prompts.add(q.prompt);
      const html = questionHTML(quiz.view, 'active');
      assert.equal((html.match(/data-answer=/g) || []).length, 4);
      assert.equal(html.includes('data-passage="A"'), i !== 2);
      assert.equal(html.includes('data-passage="B"'), i >= 2);
      assert.equal(q.options[q.answer], q.correct);
      quiz.answer((q.answer + 1) % 4);
      assert.match(questionHTML(quiz.view, 'active'), /class="exam-hint"/);
      assert.equal(quiz.view.question, q);
      quiz.answer(q.answer);
      assert.match(questionHTML(quiz.view, 'active'), /Correct on retry/);
      quiz.next();
    }
    assert.equal(prompts.size, 5);
    assert.equal(quiz.view.done, true);
    assert.equal(quiz.view.score, 50);
  }
});

test('five distinct H2 Economics questions still award up to 100 points across a reshuffle', () => {
  const game = create();
  // Leave three templates in the deck. The new shuffle would otherwise
  // bring back one of those three before this round ends.
  for (let i = 0; i < subjects[0].bank.length - 3; i++) createQuiz(game, () => .999, 'economics');
  const quiz = createQuiz(game, () => 1.5 / subjects[0].bank.length, 'economics');
  const seen = new Set();
  for (let i = 0; i < 5; i++) {
    const view = quiz.view;
    assert.equal(view.subject.id, 'economics');
    assert.equal(view.index, i);
    assert.ok(!seen.has(view.question.prompt));
    seen.add(view.question.prompt);
    assert.match(questionHTML(view, 'active'), /H2 Economics/);
    assert.match(questionHTML(view, 'active'), /Question progress/);
    const answer = view.question.answer;
    assert.equal(view.question.options[answer], view.question.correct);
    assert.match(questionHTML(view, 'assisted'), /class="exam-hint"/);
    assert.doesNotMatch(questionHTML(view, 'active'), /class="exam-hint"/);
    quiz.next();
    assert.equal(quiz.view.index, view.index);
    quiz.answer(answer);
    quiz.answer(answer);
    assert.equal(quiz.view.score, seen.size * 20);
    assert.match(questionHTML(quiz.view, 'active'), /exam-review/);
    quiz.next();
  }
  assert.equal(quiz.view.done, true);
  assert.equal(quiz.view.score, 100);
  assert.equal(game.lifePlay.bonus('mining'), 0);
});

test('hints appear in Active after a miss and repeat presses cannot consume the retry', () => {
  const quiz = createQuiz(create());
  const a = quiz.view.question.answer;
  quiz.answer((a + 1) % 4);
  quiz.answer((a + 1) % 4);
  assert.match(questionHTML(quiz.view, 'active'), /class="exam-hint"/);
  assert.equal(quiz.view.solved, false);
  quiz.answer(a);
  quiz.next();
  const b = quiz.view.question.answer;
  quiz.answer((b + 1) % 4);
  quiz.answer((b + 2) % 4);
  quiz.answer(b);
  assert.deepEqual(quiz.view.marks, [10, 0]);
  assert.equal(quiz.view.score, 10);
});

test('training bonuses follow their own skill, expire on the game clock and never multiply each other', () => {
  const game = create(), p = game.lifePlay, preview = skill => game.skills.xpAtLevel(skill, 100, 'resource');
  const baseline = preview('fishing'), mining = preview('mining');
  assert.equal(p.mode('fishing'), 'auto');
  assert.equal(p.finish('fishing', 'active', 1), null);
  p.setMode('attack', 'active');
  assert.equal(p.mode('attack'), 'auto');
  p.setMode('fishing', 'assisted');
  game.bus.emit('xp', { skill: 'fishing' });
  assert.ok(p.entries.fishing.offer > game.playMs);
  assert.equal(p.finish('fishing', 'assisted', 0).pct, 0);
  assert.equal(p.finish('fishing', 'assisted', .51).pct, 26);
  assert.equal(p.finish('fishing', 'assisted', 1).pct, 50);
  assert.equal(preview('fishing'), baseline * 1.5);
  p.setMode('fishing', 'active');
  assert.equal(preview('fishing'), baseline);
  assert.equal(p.finish('fishing', 'active', .5).pct, 75);
  assert.equal(preview('fishing'), baseline * 1.75);
  assert.equal(p.finish('fishing', 'active', 1, 'Line control').pct, 100);
  assert.equal(p.finish('fishing', 'active', .5).applied, false);
  assert.equal(preview('fishing'), baseline * 2);
  assert.equal(preview('mining'), mining);
  assert.equal(p.entries.fishing.best, 100);
  game.playMs += ROUND_MS;
  assert.equal(preview('fishing'), baseline);
  assert.equal(p.finish('fishing', 'active', 0).pct, 0);
});

test('only one real unit earns a certificate, and price previews never spend it', () => {
  const { lifePlay: p, bus } = create();
  const skill = 'mining', id = 'iron_ore';
  p.setMode(skill, 'active');
  for (const [score, grade] of [[.23, 0], [.40, 1], [.65, 2], [.85, 3], [1, 4]]) {
    assert.equal(p.finish(skill, 'active', score).grade, grade);
    p.product(skill, 'coins', 1000);
    bus.emit('skill-yield', { skill, id, qty: 10 });
    p.product(skill, id, 10);
  }
  assert.deepEqual(p.stamps[id], [0, 1, 1, 1, 1]);
  assert.equal(p.premium(id, 50, 100), 135);
  assert.equal(p.premium(id, 1, 100, true), 50);
  assert.equal(p.premium(id, 50, 100, true), 85);
  assert.equal(p.premium(id, 1, 100), 0);
});

test('the fish album and festival marks survive a save, while old saves start in Auto', () => {
  const game = create(), p = game.lifePlay;
  const obj = { x: 42, y: 26, def: { name: 'Bedok Reservoir' } };
  p.catchFish('raw_bigfin_reef_squid', obj, 1, true, true);
  p.catchFish('raw_bigfin_reef_squid', obj, 2);
  assert.equal(p.album.raw_bigfin_reef_squid.count, 3);
  assert.equal(p.album.raw_bigfin_reef_squid.trophy, true);
  for (const id of ['sailing', 'photography', 'fishing']) awardFestival(game, id, 100);
  awardFestival(game, 'fishing', 12);
  const restored = create();
  restored.lifePlay.load(JSON.parse(JSON.stringify(p.serialize())));
  assert.equal(restored.lifePlay.festivals.solo.fishing, 100);
  assert.match(festivalHTML(restored), /Bedok Reservoir Fishing Tournament/);
  assert.match(recordsHTML(restored), /Bedok Reservoir/);
  restored.lifePlay.load(undefined);
  assert.equal(restored.lifePlay.mode('fishing'), 'auto');
  assert.equal(Object.keys(restored.lifePlay.album).length, 0);
});

test('reloading preserves a full Active bonus and its original expiry after a weaker replay', () => {
  const game = create(), p = game.lifePlay;
  p.setMode('cooking', 'active');
  p.finish('cooking', 'active', 1);
  const expires = game.playMs + ROUND_MS;
  game.playMs += 15000;
  p.finish('cooking', 'active', .5);
  const restored = create();
  restored.playMs = game.playMs;
  restored.lifePlay.load(JSON.parse(JSON.stringify(p.serialize())));
  assert.equal(restored.lifePlay.bonus('cooking'), 100);
  restored.playMs = expires;
  assert.equal(restored.lifePlay.bonus('cooking'), 0);
});

test('existing saves keep the bonus already earned until a new round improves it', () => {
  const g = create(), p = g.lifePlay;
  p.load({ entries: {
    fishing: { mode: 'assisted', until: g.playMs + 10000, pct: 25 },
    cooking: { mode: 'active', until: g.playMs + 10000, pct: 50 },
  } });
  assert.equal(p.bonus('fishing'), 25);
  assert.equal(p.bonus('cooking'), 50);
  p.finish('fishing', 'assisted', 1);
  p.finish('cooking', 'active', 1);
  assert.equal(p.bonus('fishing'), 50);
  assert.equal(p.bonus('cooking'), 100);
});

test('an old or malformed import cannot store an unbounded buff', () => {
  const g = create(), p = g.lifePlay;
  p.load({ entries: { cooking: { mode: 'assisted', until: 1e14, pct: 99 }, attack: { mode: 'active' } } });
  assert.equal(p.mode('attack'), 'auto');
  assert.equal(p.bonus('cooking'), 50);
  g.playMs += ROUND_MS;
  assert.equal(p.bonus('cooking'), 0);
});
