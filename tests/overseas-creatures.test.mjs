import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { getNpc, ALL_BOSS_IDS, ALL_MONSTER_IDS } from '../src/data/npcs.js';
import { OVERSEAS_CREATURES } from '../src/data/overseasCreatures.js';
import { OVERSEAS_BOARDS } from '../src/data/overseasQuests.js';
import { TOWN_RAIDS } from '../src/data/townRaids.js';
import { buildOverseasWorld } from '../src/data/overseasWorld.js';
import Malaysia from '../src/data/travelMalaysia.js';
import Indonesia from '../src/data/travelIndonesia.js';
import { AWORTHY_CREST } from '../src/data/aworthyEquipment.js';
import { getItem } from '../src/data/items.js';
import { codexEntry } from '../src/game/codex.js';
import { itemSources } from '../src/game/skillguide.js';
import { prepareCountry } from '../src/game/overseasTravel.js';
import { localBoard, noteOverseasKill, overseasGoal, readOverseasQuests } from '../src/game/overseasQuests.js';
import { actorPortrait, bossPortraitSrc, travelArtPaths } from '../src/render/sprites.js';

test('all overseas paintings are distinct from each other and outside the Singapore encounter pools', () => {
  const paintings = new Set();
  assert.equal(Object.keys(OVERSEAS_CREATURES).length, 48);
  for (const [id, creature] of Object.entries(OVERSEAS_CREATURES)) {
    assert.ok(!ALL_BOSS_IDS.includes(id) && !ALL_MONSTER_IDS.includes(id), id);
    const def = getNpc(id);
    const actor = { npcId: id, def, alive: true };
    assert.equal(def.family, id);
    assert.equal(def.name, creature.name);
    assert.equal(actorPortrait(actor).src.split('?')[0], creature.art);
    assert.ok(travelArtPaths([], [actor]).has(creature.art));
    if (def.boss) assert.equal(bossPortraitSrc(id).split('?')[0], creature.art);
    const bytes = readFileSync(new URL('../' + creature.art, import.meta.url));
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
    paintings.add(bytes.toString('base64'));
  }
  assert.equal(paintings.size, 48);
});

for (const [country, chart] of Object.entries({ Malaysia, Indonesia })) {
  test(country + ' has twelve native species, twelve bosses and dedicated outpost rewards', () => {
    const { world, _npcIndex } = prepareCountry({ overseasVisits: {} }, buildOverseasWorld(country, chart));
    const npcs = _npcIndex.roster;
    const game = { world, npcs, player: world.spawnPoint, bus: { emit() {} }, msg() {} };
    const animals = new Set(), bosses = new Set(), trophies = new Set(), packs = new Set();
    for (const n of npcs) {
      if (!n.def.attackable) continue;
      const id = n.npcId, def = getNpc(id);
      assert.equal(def.country, country, id);
      if (def.boss) {
        bosses.add(id);
        assert.ok(def.ability.hazards.length && def.ability.fx.length);
        assert.ok(def.victoryDrops.length > 0);
        if (def.level >= 10000) {
          const [drop] = def.trophyDrops;
          assert.equal(getItem(drop.id).bossReward, id);
          const source = itemSources(drop.id).find(s => s.kind === 'drop');
          assert.equal(source.npcId, id);
          assert.equal(source.country, country);
          assert.equal(source.chance, drop.chance);
          assert.ok(def.victoryDrops.some(d => d.id === AWORTHY_CREST));
          trophies.add(drop.id);
        }
      } else {
        animals.add(id);
        if (n._homeProfile) {
          const home = n._homeProfile;
          assert.ok(home.level > def.level);
          assert.equal(codexEntry(game, id, home.zone).level, home.level);
          packs.add(home.zone);
        }
      }
    }
    assert.equal(animals.size, 12);
    assert.equal(bosses.size, 12);
    assert.equal(trophies.size, 3);
    assert.equal(packs.size, 3);
    for (const place of TOWN_RAIDS.filter(p => p.country === country)) {
      for (const [id, name] of [place.mini, place.defender, place.boss]) {
        assert.ok(bosses.has(id));
        assert.equal(getNpc(id).name, name);
      }
      const { id } = place;
      const [errand, bounty] = OVERSEAS_BOARDS[id].quests;
      assert.ok(animals.has(errand.tasks.find(t => t.kind === 'hunt').target));
      assert.deepEqual(bounty.tasks.map(t => t.target), [place.mini[0], place.boss[0]]);
      // Existing single-guardian hand-ins stay ready. New hunts survive
      // saving after the first fight and never credit temporary raid foes.
      const active = { cleared: 1, active: true, count: 0 };
      game.overseasQuests = readOverseasQuests({ [id]: { ...active, step: 1 } });
      assert.ok(localBoard(game, id).ready);
      game.overseasQuests = readOverseasQuests({ [id]: { ...active, step: 0 } });
      for (const { target } of bounty.tasks) {
        const wild = overseasGoal(game, id).target;
        assert.equal(wild.npcId, target);
        noteOverseasKill(game, { npcId: target, x: wild.x, y: wild.y, temporary: true, townRaid: true });
        assert.equal(localBoard(game, id).task.target, target);
        noteOverseasKill(game, wild);
        game.overseasQuests = readOverseasQuests(game.overseasQuests);
      }
      assert.ok(localBoard(game, id).ready);
    }
  });
}
