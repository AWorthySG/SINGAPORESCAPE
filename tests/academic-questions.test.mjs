import { test } from 'node:test';
import assert from 'node:assert/strict';
import { questions as english } from '../src/ui/active/academy/english.js';
import { questions as chemistry } from '../src/ui/active/academy/chemistry.js';
import { questions as amath } from '../src/ui/active/academy/amath.js';
import { questions as emath } from '../src/ui/active/academy/emath.js';
import { questions as economics } from '../src/ui/active/academy/economics.js';
import { questions as gp } from '../src/ui/active/academy/generalPaper.js';

// Give each question its own repeatable stream. Reordering another bank
// should never change the variants exercised here.
function source(seed) {
  let state = seed, remaining = 1000;
  function int(min, max) {
    assert.ok(remaining-- > 0, 'Question generator failed to settle');
    assert.ok(Number.isInteger(min) && Number.isInteger(max) && min <= max);
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return min + Math.floor((state / 4294967296) * (max - min + 1));
  }
  return {
    int,
    pick: values => values[int(0, values.length - 1)],
    shuffle(values) {
      const copy = [...values];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = int(0, i);
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    },
  };
}

function text(value, at) {
  assert.equal(typeof value, 'string', at);
  assert.ok(value.trim(), at);
  return value.normalize('NFC').trim().replace(/\s+/g, ' ');
}

// Check the inline diagram contract without requiring a browser or DOM.
function diagram(svg, at) {
  assert.match(svg, /^\s*<svg\b[^>]*>[\s\S]+<\/svg>\s*$/, at);
  const box = /\bviewBox\s*=\s*["']([^"']+)["']/.exec(svg)?.[1];
  assert.ok(box, at);
  const dimensions = box.trim().split(/[\s,]+/).map(Number);
  assert.ok(dimensions.length === 4 && dimensions.every(Number.isFinite)
    && dimensions[2] > 0 && dimensions[3] > 0, at);
  assert.doesNotMatch(svg, /\b(?:NaN|Infinity|undefined)\b|<script\b|\bon\w+\s*=|\bhref\s*=\s*["'](?!#)/i, at);
  const stack = [];
  for (const [, close, tag, attrs] of svg.matchAll(/<(\/?)([\w:-]+)\b([^>]*)>/g)) {
    if (close) assert.equal(stack.pop(), tag, at);
    else if (!attrs.trimEnd().endsWith('/')) stack.push(tag);
  }
  assert.deepEqual(stack, [], at);
}

for (const [subject, bank] of Object.entries({ english, chemistry, amath, emath, economics, gp })) {
  test(subject + ' questions offer four distinct answers with a hint and a worked explanation', () => {
    assert.ok(Array.isArray(bank) && bank.length > 0);
    for (const [index, generate] of bank.entries()) {
      for (const seed of [7, 1701, 0x53fe1109, 0xa528b713, 0xdecafbad, 0xff091973]) {
        const at = subject + ' question ' + (index + 1) + ', seed ' + seed;
        const q = generate(source(seed));
        for (const key of ['topic', 'prompt', 'hint', 'explain']) text(q[key], at + ' ' + key);
        if (q.context != null) text(q.context, at + ' context');
        if (q.figure != null) diagram(q.figure, at);
        assert.ok(Array.isArray(q.wrong) && q.wrong.length === 3, at);
        const answers = [q.correct, ...q.wrong].map(value => text(value, at));
        assert.equal(new Set(answers).size, 4, at + ' ' + JSON.stringify(answers));
      }
    }
  });
}
