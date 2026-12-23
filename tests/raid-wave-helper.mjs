import assert from 'node:assert/strict';
import { tickTownRaid, defeatRaidFoe } from '../src/game/townRaid.js';
import { defenceCleared, raidDefenceStatus } from '../src/game/raidDefence.js';
import { payExpedition } from '../src/game/expeditions.js';

// Advance only the raid clock. Keep pressure on the payment gate even
// when every district and building fell before the first reserve arrived.
export function finishWaves(g) {
  const raid = g.townRaid;
  assert.ok(raid && !raid.paid);
  assert.equal(payExpedition(g, raid), null);
  let defeated = 0;
  for (let t = 0; t < 80 && g.townRaid; t++) {
    g.tickCount++;
    tickTownRaid(g);
    const { remaining, priority } = raidDefenceStatus(g, raid);
    if (remaining) assert.ok(priority.reinforcement);
    for (const guard of raid.watch) {
      if (!guard.reinforcement || !guard.alive) continue;
      assert.ok(g.hasNpc(guard) && guard.target === g.player);
      assert.equal(g.world.isBlocked(guard.x, guard.y), false);
      guard.takeDamage(guard.hp);
      assert.ok(defeatRaidFoe(g, guard));
      assert.equal(defeatRaidFoe(g, guard), false);
      defeated++;
    }
  }
  const extra = Number(raid.tier >= 2);
  assert.equal(defeated, raid.pillage ? 6 + extra * 3 : 3 + extra * 2);
  assert.ok(defenceCleared(raid) && raid.paid);
  assert.equal(g.townRaid, null);
}
