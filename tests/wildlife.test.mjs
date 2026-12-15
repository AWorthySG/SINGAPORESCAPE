import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { Game, rankLootRolls } from '../src/game/game.js';
import { getNpc, WILDLIFE_MONSTER_IDS, WILDLIFE_BOSS_IDS } from '../src/data/npcs.js';
import { ALL_BOSS_IDS, ALL_MONSTER_IDS } from '../src/data/npcs.js';
import { getItem } from '../src/data/items.js';
import { fieldMonsterId } from '../src/data/fieldEncounters.js';
import { WILDLIFE, WILDLIFE_BOSSES } from '../src/data/wildlife.js';
import { PARADE_BOSSES, PARADE_MONSTERS } from '../src/data/paradeHunts.js';
import { codexEntry, CODEX_IDS } from '../src/game/codex.js';
import { BOSS_FINDER_IDS } from '../src/game/bossfinder.js';
import { clearMechanic, mechAbilityUsed, mechAutoFight, startMechanic, tickBossMechanics } from '../src/game/bossmech.js';
import { planTravel } from '../src/game/travel.js';
import { mechBadge } from '../src/ui/bossbar.js';
import { portraitFor } from '../src/render/sprites.js';

function movePlayer(game, { x, y }) {
  const p = game.player;
  p.stopNow();
  p.x = p.tx = x;
  p.y = p.ty = y;
}

function isolatedFight(id) {
  const game = new Game();
  game.chooseClass('swordsman');
  const p = game.player;
  const at = game._nearestFree(p.x + 1, p.y);
  const npc = game.spawnNpc(id, at.x, at.y, { wander: 0 });
  game.npcs = [npc];
  npc.target = p;
  p.hp = game.maxHp();
  return { game, p, npc };
}

test('new wildlife is placed on the live map and discoverable with artwork and real drops', () => {
  const game = new Game();
  assert.equal(ALL_MONSTER_IDS.filter((id) => !getNpc(id).fieldParent).length, 878 + PARADE_MONSTERS.length);
  assert.equal(ALL_BOSS_IDS.filter((id) => !getNpc(id).fieldParent).length, 124 + PARADE_BOSSES.length);
  assert.equal(WILDLIFE_MONSTER_IDS.length, 38);
  assert.equal(WILDLIFE_BOSS_IDS.length, 11);
  const expansion = WILDLIFE.filter(w => w.expansion);
  assert.equal(expansion.length, 8);
  for (const { family, forms } of expansion) {
    assert.deepEqual(forms.map(([id]) => id), [family]);
    assert.equal(getNpc(fieldMonsterId(family)).fieldParent, family);
  }
  for (const id of [...WILDLIFE_MONSTER_IDS, ...WILDLIFE_BOSS_IDS]) {
    const def = getNpc(id), spawns = game.npcs.filter((n) => n.npcId === id);
    assert.equal(spawns.length, def.boss ? 1 : 2, id);
    for (const s of spawns) {
      assert.equal(game.world.zoneAt(s.x, s.y)?.name, def.zone, id);
      assert.ok(!game.world.isBlocked(s.x, s.y), id);
    }
    assert.ok(CODEX_IDS.includes(id), id);
    if (def.boss) assert.ok(BOSS_FINDER_IDS.includes(id) && codexEntry(game, id).mechanic, id);
    else {
      assert.equal(codexEntry(game, id).groundMove.name, def.groundMove.name);
      assert.equal(rankLootRolls(def), id === def.family ? 1 : 2);
    }
    assert.ok(def.dropTable.length > 0, id);
    for (const e of [...def.dropTable, ...def.alwaysDrop]) if (e.id) assert.ok(getItem(e.id));
    const picture = portraitFor(id, def).src.split('?')[0];
    assert.ok(existsSync(new URL(`../${picture}`, import.meta.url)), picture);
  }
});

test('the regional hunts appear in their regions and can be reached on both maps', () => {
  const monsters = WILDLIFE.filter((def) => def.hunt).flatMap((def) => def.forms.map(([id]) => id));
  const variants = WILDLIFE.filter(w => w.expansion).map(w => fieldMonsterId(w.family));
  const bosses = WILDLIFE_BOSSES.filter((def) => def.hunt).map((def) => def.id);
  for (const layout of ['legacy', 'singapore']) {
    const game = new Game({ layout });
    game.chooseClass('swordsman');
    game.inventory.add('coins', 20000);
    for (const id of [...monsters, ...variants, ...bosses]) {
      const def = getNpc(id);
      const spawns = game.npcs.filter((npc) => npc.npcId === id);
      const where = `${id} on the ${layout} map`;
      assert.equal(spawns.length, def.boss || def.fieldParent ? 1 : 2, where);
      for (const spawn of spawns) {
        assert.equal(game.world.zoneAt(spawn.x, spawn.y)?.name, def.zone, where);
        assert.ok(!game.world.isBlocked(spawn.x, spawn.y), where);
      }
      assert.ok(planTravel(game, spawns, { range: 1 }), where);
    }
  }
});

test('a darter trades its heavy strike for a visible, dodgeable marker that re-aims once', () => {
  const { game, p, npc } = isolatedFight('scarlet_darter');
  npc.x = npc.tx = p.x + 1;
  npc.y = npc.ty = p.y;
  npc.heavyCount = npc.heavyEvery - 1;
  npc._combatAI(game);
  assert.equal(game.hazards.length, 1);
  const h = game.hazards[0];
  const hp = p.hp, start = { x: p.x, y: p.y };
  assert.equal(h.monsterMove.name, 'Ember Dive');
  assert.equal(h.cx, p.x);
  assert.equal(p.hp, hp, 'windup deals no damage');
  movePlayer(game, { x: start.x - 2, y: start.y });
  game.tickCount = h.fireTick - 2;
  game._resolveHazards();
  assert.equal(h.cx, p.x);
  movePlayer(game, start);
  game.tickCount = h.fireTick;
  game._resolveHazards();
  assert.equal(game.hazards.length, 0);
  assert.equal(p.hp, hp, 'moving after the re-aim dodges');
  game.monsterHazard(npc);
  npc.target = null;
  game._resolveHazards();
  assert.equal(game.hazards.length, 0, 'a cancelled fight drops its telegraph');
});

test('Bellroot exposes its bell only after both keepers fall', () => {
  const { game, npc: boss } = isolatedFight('bellroot_warden');
  game._nearestFree = (x, y) => ({ x, y });
  const m = startMechanic(game, boss);
  assert.equal(m.adds.length, 2);
  assert.ok(m.adds.every((a) => a.temporary && a.maxHp < getNpc(a.npcId).maxHp));
  assert.ok(m.adds.includes(mechAutoFight(game, boss)));
  m.adds[0].hp = 0;
  tickBossMechanics(game);
  assert.equal(boss.mechOpeningUntil, 0);
  m.adds[1].hp = 0;
  tickBossMechanics(game);
  assert.equal(boss.mech, null);
  assert.ok(!game.npcs.some((a) => a.mechHealer === boss));
  assert.match(mechBadge(game, boss).text, /35%/);
  const hp = boss.hp;
  game._applyPlayerHit(boss, 100, { aoe: true });
  assert.equal(hp - boss.hp, 135);
});

test('the Tide Queen moves the refuge three times in her low-life sequence', () => {
  const { game, p, npc: boss } = isolatedFight('porcelain_tide_queen');
  boss.hp = Math.floor(boss.maxHp / 2);
  const m = startMechanic(game, boss);
  assert.ok(m, 'the fight has a reachable refuge');
  assert.equal(m.waves, 3);
  const hp = p.hp;
  for (let i = 1; i <= 3; i++) {
    assert.equal(m.wave, i);
    assert.match(mechBadge(game, boss).text, new RegExp(`${i}/3`));
    const { cx: x, cy: y } = m.hz.safe;
    movePlayer(game, { x, y });
    game.tickCount = m.until;
    game._resolveHazards();
    tickBossMechanics(game);
    assert.equal(p.hp, hp);
    if (i < 3) assert.ok(Math.max(Math.abs(m.hz.safe.cx - x), Math.abs(m.hz.safe.cy - y)) >= 3);
  }
  assert.equal(boss.mech, null);
  assert.equal(game.hazards.length, 0);
});

test('the Monsoon Weaver rewards timely interrupts with a temporary damage window', () => {
  const { game, npc: boss } = isolatedFight('monsoon_weaver');
  const first = startMechanic(game, boss);
  assert.equal(first.type, 'cast');
  mechAbilityUsed(game);
  assert.equal(boss.mech, null);
  assert.match(mechBadge(game, boss).text, /40%/);
  game.tickCount = boss.mechOpeningUntil;
  assert.equal(mechBadge(game, boss), null);
  const hp = boss.hp;
  game._applyPlayerHit(boss, 100, { aoe: true });
  assert.equal(hp - boss.hp, 100);
  assert.ok(startMechanic(game, boss));
  clearMechanic(game, boss, 'left');
  assert.equal(mechBadge(game, boss), null);
});
