import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { keys, memoryStore } from '../api/_lib/store.js';
import { projects } from '../api/_lib/projects.js';
import { projectReady, PROJECTS, readNeighbourhoods } from '../src/data/townProjects.js';

test('the project and the donated stack advance together, even on duplicate submission', async () => {
  const now = () => 1800000000000;
  const deps = { now, store: memoryStore(now), secret: 'projects-fixture' };
  const person = { username: 'volunteer', ver: 1 };
  const { username } = person;
  const save = { version: 1, savedAt: now(), player: {}, skills: {}, jobClass: 'sniper',
    inventory: [{ id: 'logs', qty: 5 }], bank: [{ id: 'logs', qty: 20 }] };
  await deps.store.set(keys.user(username), JSON.stringify(person));
  await deps.store.saveCas(username, 0, JSON.stringify({ rev: 1, savedAt: now(), summary: {} }), JSON.stringify(save));
  const give = { id: randomUUID(), op: 'give', project: 'market', item: 'logs', source: 'bank', qty: 12, baseRev: 1 };
  const result = await projects(deps, person, give);
  assert.equal(result.inventory[0].qty, 5);
  assert.equal(result.bank[0].qty, 8);
  assert.equal(result.tradeReceipts[0].id, give.id);
  await assert.rejects(projects(deps, person, give));
  await assert.rejects(projects(deps, person, { ...give, id: randomUUID(), baseRev: 2 }));
  const { totals } = await projects(deps, person, { op: 'list' });
  assert.deepEqual(totals, { market: { logs: 12 } });
  assert.equal(Number(await deps.store.get(keys.rev(username))), 2);
});

test('each shop requires every resource and old characters start with a clean project list', () => {
  assert.deepEqual(readNeighbourhoods().open, []);
  for (const p of PROJECTS) {
    assert.ok(projectReady(p, p.costs));
    assert.equal(projectReady(p, { ...p.costs, coins: p.costs.coins - 1 }), false);
  }
})
