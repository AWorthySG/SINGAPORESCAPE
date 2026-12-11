import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SIG_BOSSES, authoredSigDropsFor } from '../src/data/bossWeapons.js';
import { CLASS_BY_ID } from '../src/data/classes.js';
import { ITEMS, getItem } from '../src/data/items.js';
import { signatureActiveFor } from '../src/data/signatureActives.js';
import { signaturePassiveFor } from '../src/data/signaturePassives.js';

test('every boss signature has two distinct abilities on the exact wieldable item', () => {
  const drops = SIG_BOSSES.flatMap(([boss]) => authoredSigDropsFor(boss));
  const names = { active: new Set(), passive: new Set() }, attacks = new Set();
  const signatures = Object.values(ITEMS).filter((item) => item.signature);
  assert.equal(signatures.length, drops.length);
  for (const { id, classId } of drops) {
    const item = getItem(id), { spec, signature } = item;
    const passive = signature.passive;
    assert.equal(signature.classId, classId);
    assert.equal(item.equip.weaponType, CLASS_BY_ID[classId].weapon);
    assert.ok(passive?.name && passive?.desc && spec?.name && spec?.desc, id);
    assert.equal(spec.signature, true, id);
    assert.equal(spec, signatureActiveFor(id));
    assert.equal(passive, signaturePassiveFor(id));
    assert.notEqual(spec, getItem(signature.base).spec, 'the plain weapon has its own Special');
    const { name, desc, cost, signature: marker, ...mechanics } = spec;
    assert.ok(Number.isInteger(cost) && cost >= 1 && cost <= 100, id);
    assert.ok(spec.dmg > 0 && spec.dmg * spec.hits > 1, id);
    if (item.equip.combatType === 'magic') assert.equal(spec.hits, 1, `${id} casts one spell`);
    names.active.add(name);
    names.passive.add(passive.name);
    attacks.add(JSON.stringify(Object.entries(mechanics).sort(([a], [b]) => a.localeCompare(b))));
  }
  assert.equal(names.active.size, drops.length);
  assert.equal(names.passive.size, drops.length);
  assert.equal(attacks.size, drops.length, 'each Special differs in what it does');
  assert.equal(signatureActiveFor('bronze_sword'), null);
  assert.equal(signaturePassiveFor('bronze_sword'), null);
});
