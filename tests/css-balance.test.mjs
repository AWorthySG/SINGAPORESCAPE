// Every stylesheet closes each block it opens. The published site joins them
// all into one file (tools/build-site.mjs), so a single missing "}" nests every
// later stylesheet inside the open block: in December 2026 one left after a
// merge put the Combat panel's styles (and those after it) inside a
// narrow-screen media query, and the panel showed unstyled on a large screen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const dir = new URL('../styles/', import.meta.url);

test('every stylesheet has balanced braces', () => {
  for (const name of readdirSync(dir).filter((f) => f.endsWith('.css'))) {
    const text = readFileSync(new URL(name, dir), 'utf8')
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'/g, '""');
    let depth = 0;
    for (const ch of text) {
      if (ch === '{') depth++;
      else if (ch === '}') { depth--; assert.ok(depth >= 0, `${name}: a "}" with no block to close`); }
    }
    assert.equal(depth, 0, `${name}: ${depth} block(s) left open`);
  }
});
