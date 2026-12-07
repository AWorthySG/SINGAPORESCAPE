// The Financial Advisor's four pitches each fly and land their own way (a
// phone on a curly cord, a chart that bores the foe to sleep, a contract with
// an asterisk, a coin that pays a little back), each has its own sound, and
// the landing stays on screen long enough to be seen.
import './seed.mjs';   // seeded Math.random: no test fails on an unlucky roll
// The game first: it settles an import cycle (salvage.js / compendium.js) that
// otherwise trips when a data module is the first thing loaded.
import { Game } from '../src/game/game.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NPC } from '../src/game/npc.js';
import { drawProfessionShot } from '../src/render/professionShots.js';
import { ELEMENT_SOUNDS } from '../src/audio/combatSounds.js';

const PITCHES = ['coldcall', 'chart', 'fineprint', 'dividend'];
const FLIGHT = 240, CONTACT = 300;

// A canvas stand-in that writes down every call (name and arguments).
function recorder() {
  const calls = [];
  const target = { globalAlpha: 1 };
  const ctx = new Proxy(target, {
    get(obj, key) {
      if (key in obj) return obj[key];
      return (...args) => { calls.push([key, ...args]); };
    },
    set(obj, key, value) { obj[key] = value; return true; },
  });
  return { ctx, calls };
}

// One pitch drawn at a moment: `at` 0..1 of the flight, or 'c' + 0..1 of the landing.
function draw(el, at, extra = {}) {
  const { ctx, calls } = recorder();
  const age = typeof at === 'string' ? FLIGHT + CONTACT * Number(at.slice(1)) : FLIGHT * at;
  const shot = { type: 'projectile', kind: 'pitch_slip', x: 20, y: 30, ex: 120, ey: 26, color: '#6fa3d8', el,
    maxLife: FLIGHT + CONTACT, life: FLIGHT + CONTACT - age, contact: CONTACT, fromCaster: false, ...extra };
  drawProfessionShot(ctx, shot, 0, 0, { calm: !!extra.calm, accents: true });
  return calls;
}
const shape = (calls) => calls.map(([name]) => name).join(',');

test('the four pitches each fly and land in a look of their own', () => {
  const flights = PITCHES.map((el) => shape(draw(el, 0.5)));
  const landings = PITCHES.map((el) => shape(draw(el, 'c0.5')));
  assert.equal(new Set(flights).size, 4, 'four different flights');
  assert.equal(new Set(landings).size, 4, 'four different landings');
  // An unknown pitch still flies the old brochure.
  assert.ok(shape(draw('banana', 0.5)).includes('rect'));
});

test('Cold Call: the curly cord starts at the hand and runs out to the handset', () => {
  const calls = draw('coldcall', 0.5);
  const [, x, y] = calls.find(([name]) => name === 'translate');
  const start = calls.find(([name]) => name === 'moveTo');
  assert.deepEqual([Math.round(start[1]), Math.round(start[2])], [Math.round(20 - x), Math.round(30 - y)], 'the cord leaves from the caster');
  const coil = calls.filter(([name]) => name === 'lineTo').length;
  assert.ok(coil > 30, 'a coil, not a straight line');
  // Calm play: no ringing wobble on the way.
  assert.ok(!draw('coldcall', 0.5, { calm: true }).some(([name]) => name === 'rotate'));
  assert.ok(draw('coldcall', 0.5).some(([name]) => name === 'rotate'));
});

test('Quick Chart grows its bars and the foe nods off; Fine Print leaves an asterisk', () => {
  const early = draw('chart', 'c0.05').filter(([name]) => name === 'fillRect').length;
  const late = draw('chart', 'c0.6').filter(([name]) => name === 'fillRect').length;
  assert.ok(late > early, 'the bars come up during the landing');
  // Three short zig-zag strokes for the "zzz", drawn with moveTo + three lineTo each.
  const zs = draw('chart', 'c0.8');
  assert.ok(zs.filter(([name]) => name === 'moveTo').length >= 3);
  const fine = draw('fineprint', 'c0.5');
  assert.ok(fine.some(([name, dash]) => name === 'setLineDash' && dash.length), 'the tiny print round the foe');
  assert.ok(fine.filter(([name]) => name === 'moveTo').length >= 3, 'the asterisk\'s three strokes');
});

test('Dividend: the coin sprouts and a little payout coin flies back towards the hero', () => {
  const homeward = (at) => {
    const moves = draw('dividend', at).filter(([name]) => name === 'translate');
    return moves[1];   // after the shot's own position: the payout coin's offset
  };
  const early = homeward('c0.45'), later = homeward('c0.75');
  assert.ok(early && later);
  assert.ok(later[1] < early[1], 'it moves back towards the caster (who is to the left)');
  assert.ok(draw('dividend', 'c0.5').some(([name, , , rx, ry]) => name === 'ellipse' && rx > 2 && rx < 3.3 && ry > 1),
    'the sprout\'s leaves');
});

test('a pitch lands for longer than other shots, and a real cast names its pitch', () => {
  const g = new Game({ wildTrees: false });
  g.newGame();
  g.chooseClass('financial_advisor');
  const from = g.player.renderCenter();
  const target = { alive: true, renderCenter: () => ({ x: from.x + 100, y: from.y }) };
  g._projectile(target, '#fff', 'pitch_slip', 0, false, { el: 'chart', landed: true });
  g._projectile(target, '#fff', 'ring_flash', 0, false, { landed: true });
  const [pitch, flash] = g.effects.slice(-2);
  assert.equal(pitch.contact, 300);
  assert.ok(pitch.contact > flash.contact);
  const foe = new NPC('goblin', g.player.x + 2, g.player.y, 0, {});
  foe.hp = foe.maxHp = 100000;
  g.npcs = [foe];
  g.player.spell = 'coldcall_strike';
  g.doPlayerAttack(foe);
  assert.equal(g.effects.findLast((e) => e.kind === 'pitch_slip')?.el, 'coldcall');
});

test('each pitch has a sound of its own over the calculator\'s key beeps', () => {
  const played = PITCHES.map((el) => {
    const notes = [];
    const sfx = { _tone: (...a) => notes.push(['tone', ...a]), _noise: (...a) => notes.push(['noise', ...a]) };
    assert.equal(typeof ELEMENT_SOUNDS[el], 'function', el);
    ELEMENT_SOUNDS[el](sfx);
    assert.ok(notes.length >= 2, el);
    return JSON.stringify(notes);
  });
  assert.equal(new Set(played).size, 4);
});
