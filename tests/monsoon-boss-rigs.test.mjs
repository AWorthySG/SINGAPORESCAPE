import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MONSOON_BOSSES } from '../src/data/monsoonHunts.js';
import { CREATURE_RIGS } from '../src/render/creatureRigs.js';
import { rigKind } from '../src/render/sprites.js';

test('Monsoon bosses move on separate layers aligned to their full-size paintings', () => {
  for (const { id } of MONSOON_BOSSES) {
    assert.equal(rigKind(id), 'boss', id);
    const rig = CREATURE_RIGS[id];
    assert.ok(rig.order.includes('base'), id);
    assert.equal(rig.fit, 1, id);
    assert.equal(rig.ground, 632 / 640, id);
    let moving = 0;
    for (const name of rig.order) {
      const part = rig.parts[name];
      const stem = id + '_' + name;
      const file = readFileSync(new URL('../assets/creatures/bosses/rig/' + stem + '.webp', import.meta.url));
      // #1186 re-encoded most unified monster layers as lossy WebP with alpha;
      // either encoding must keep the full transparent 640px canvas.
      const kind = file.toString('ascii', 12, 16);
      assert.ok(kind === 'VP8L' || (kind === 'VP8X' && file[20] & 0x10), stem);
      const size = file.readUInt32LE(21);
      assert.deepEqual(kind === 'VP8X' ? [1 + file.readUIntLE(24, 3), 1 + file.readUIntLE(27, 3)]
        : [1 + (size & 0x3fff), 1 + ((size >> 14) & 0x3fff)], [640, 640], stem);
      assert.ok(part.piv.every(v => v > 0 && v < 1), stem);
      if (!part.swing) continue;
      const idle = part.swing(240, { attackK: -1 });
      const strike = part.swing(665, { attackK: 0.5, move: 1, walk: 0.8 });
      assert.ok(Number.isFinite(idle) && Number.isFinite(strike), stem);
      if (Math.abs(strike - idle) > 0.001) moving++;
    }
    assert.ok(moving >= 2, id + ' animates multiple joints');
  }
});

test('spread wings beat in opposite directions and golem fists strike on the attack beat', () => {
  const wings = CREATURE_RIGS.ubin_bellbird.parts;
  const right = wings.wing_near.swing(120, {});
  assert.ok(Math.abs(right) > 0.1);
  assert.equal(wings.wing_far.swing(120, {}), -right);
  const fist = CREATURE_RIGS.drydock_colossus.parts.limb;
  assert.ok(fist.swing(300, { attackK: 0.5 }) > fist.swing(300, { attackK: 0.2 }));
});
