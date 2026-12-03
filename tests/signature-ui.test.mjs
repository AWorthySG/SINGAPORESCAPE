import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getItem } from '../src/data/items.js';
import { codexEntryHTML } from '../src/ui/codexui.js';
import { itemEntryHTML } from '../src/ui/encyclopediaui.js';
import { signatureAbilitiesHTML } from '../src/ui/signatureui.js';

test('signature ability previews escape names and effects and show the Special cost', () => {
  const item = {
    signature: { passive: { name: 'Hunter\'s <mark>', desc: 'A & B' } },
    spec: { signature: true, name: '"Afterglow"', desc: '<b>Follow through</b>', cost: 45 },
  };
  const html = signatureAbilitiesHTML(item, { folded: true });
  assert.match(html, /^<details class="sig-abilities"><summary>Weapon abilities<\/summary>/);
  assert.match(html, /Passive while wielded · Hunter&#39;s &lt;mark&gt;/);
  assert.match(html, /A &amp; B/);
  assert.match(html, /Special · &quot;Afterglow&quot;<\/b> · 45% Special energy/);
  assert.match(html, /&lt;b&gt;Follow through&lt;\/b&gt;/);
  assert.doesNotMatch(signatureAbilitiesHTML(item), /<details/);
  assert.equal(signatureAbilitiesHTML({ spec: { name: 'Ordinary special', cost: 40 } }), '');
});

test('the boss Codex and item encyclopedia offer matching abilities before equipping a signature', () => {
  const id = 'sig_ubin_stone_frog_archer';
  const item = getItem(id);
  const game = { jobClass: 'archer', kills: { ubin_stone_frog: 1 } };
  const codex = codexEntryHTML(game, 'ubin_stone_frog');
  const page = itemEntryHTML(game, id);
  assert.ok(item.signature?.passive?.name && item.spec?.name);
  assert.ok(codex.includes(signatureAbilitiesHTML(item, { folded: true })));
  assert.ok(codex.includes(`data-ency="item:${id}"`));
  assert.ok(page.includes(signatureAbilitiesHTML(item)));
  assert.match(page, /\d+% Special energy/);
});
