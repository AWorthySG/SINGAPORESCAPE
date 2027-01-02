import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CLASSES } from '../src/data/classes.js';
import { ITEMS } from '../src/data/items.js';
import { ALL_BOSS_IDS, SIGNATURE_BOSS_IDS, getNpc } from '../src/data/npcs.js';
import { SIG_BOSSES, SIGNATURE_DROP_CHANCE, authoredSigDropsFor } from '../src/data/bossWeapons.js';
import { SIGNATURE_HUNTS } from '../src/data/signatureHunts.js';
import { CLASS_EQUIPMENT_DROP_CHANCE } from '../src/data/classEquipment.js';
import { minimumDropLevel } from '../src/data/dropEquipment.js';
import { encounterSignatureDrops } from '../src/data/fieldEncounters.js';
import { bossEntry, bossFinderList } from '../src/game/bossfinder.js';
import { bossCardHTML } from '../src/ui/bossfinderui.js';
import { bossBonusDrops, classEquipmentDrops } from '../src/game/codex.js';
import { trophyPool, readTrophyExchange } from '../src/game/bossexchange.js';
import { signatureBosses } from '../src/game/signatureupgrade.js';
import { PAGE_BY_ID } from '../src/game/collection.js';
import { itemSources } from '../src/game/skillguide.js';

const regular = SIGNATURE_BOSS_IDS.map(id => ({ id, ...getNpc(id), drops: encounterSignatureDrops(id) }));
const routesFor = cls => regular.filter(b => b.drops.some(s => s.classId === cls));
const hero = (jobClass, country = null) => ({
  jobClass, world: { country, zones: [] }, npcs: [], kills: {}, player: { x: 1, y: 1, alive: true },
});

test('every job has real lairs from the opening hunts to the last Summit ranks and across both borders', () => {
  for (const { id } of CLASSES) {
    const all = routesFor(id);
    const sg = all.filter(b => !b.country);
    assert.equal(new Set(sg.map(b => b.id)).size, 15, id);
    assert.ok(new Set(sg.map(b => b.zone)).size >= 11, id);
    for (const country of ['Malaysia', 'Indonesia']) assert.equal(all.filter(b => b.country === country).length, 1, id);
    let floor = 0;
    for (const ceiling of [207, 495, 1130, 4260, 9999, 29000, 80000, 120000]) {
      assert.ok(sg.some(b => b.level > floor && b.level <= ceiling), id + ' needs a hunt up to ' + ceiling);
      floor = ceiling;
    }
    const summit = sg.filter(b => b.summit);
    assert.ok([3, 4].includes(summit.length), id);
    const gear = regular.flatMap(b => classEquipmentDrops(b.id, id));
    assert.equal(gear.length, 4, id);
    for (const g of gear) {
      assert.equal(g.chance, CLASS_EQUIPMENT_DROP_CHANCE);
      assert.equal(gear.filter(drop => drop.id === g.id).length, 2, g.id);
    }
  }
});

test('the finder, field guide, collection, exchange and level gates agree on named drops', () => {
  const seen = new Set();
  for (const boss of Object.keys(SIGNATURE_HUNTS)) assert.ok(SIGNATURE_BOSS_IDS.includes(boss), boss);
  for (const { id, country, level, drops } of regular) {
    assert.ok(getNpc(id).boss && !getNpc(id).fieldParent);
    assert.equal(ALL_BOSS_IDS.includes(id), !country, id);
    assert.equal(new Set(drops.map(d => d.classId)).size, drops.length, id);
    if (SIGNATURE_HUNTS[id]) assert.deepEqual(drops.map(d => d.id), SIGNATURE_HUNTS[id], id);
    const rolls = bossBonusDrops(id).filter(s => s.signature);
    assert.deepEqual(rolls.map(s => s.id), drops.map(s => s.id), id);
    for (const s of drops) {
      seen.add(s.id);
      assert.equal(ITEMS[s.id].signature.classId, s.classId);
      assert.ok(minimumDropLevel(s.id, true) <= level, s.id);
      assert.equal(s.chance, SIGNATURE_DROP_CHANCE);
      assert.ok(PAGE_BY_ID['boss:' + id].entries.some(e => e.id === s.id), id);
      assert.ok(trophyPool(id).includes(s.id), s.id);
      assert.ok(signatureBosses(s.id).includes(id), s.id);
      if (country) {
        const entry = bossEntry(hero(s.classId), id);
        assert.ok(entry.away);
        assert.equal(entry.sig, s.id);
        assert.equal(entry.sigChance, s.chance);
        assert.ok(itemSources(s.id).some(d => d.npcId === id && d.country === country && d.chance === s.chance), id);
      }
    }
  }
  assert.deepEqual(seen, new Set(SIG_BOSSES.flatMap(([id]) => authoredSigDropsFor(id).map(s => s.id))));
});

test('class filters can cross borders without providing a false walking route', () => {
  const game = hero('grab_driver');
  const all = bossFinderList(game, { sig: true, worldwide: true });
  assert.equal(all.length, 17);
  const away = all.find(e => e.country === 'Malaysia');
  assert.ok(away.away && away.x === null);
  const card = bossCardHTML(game, away);
  assert.match(card, /Malaysia/);
  assert.match(card, /19%/);
  assert.match(card, /data-act="travel"/);
  assert.doesNotMatch(card, /data-act="go"/);
  const abroad = hero(game.jobClass, 'Malaysia');
  assert.deepEqual(bossFinderList(abroad, { sig: true }).map(e => e.id), [away.id]);
  const gear = bossFinderList(game, { gear: true, worldwide: true });
  assert.equal(gear.length, 4);
  assert.match(bossCardHTML(game, gear[0]), /15\.2%/);
  const combined = bossFinderList(game, { sig: true, gear: true, worldwide: true });
  assert.deepEqual(new Set(combined.map(e => e.id)), new Set([...all, ...gear].map(e => e.id)));
});

test('moved targets preserve credit, partial clears and valid saved selections', () => {
  const [id] = Object.keys(SIGNATURE_HUNTS);
  const [first, second] = trophyPool(id);
  const state = { credit: 2, huntClears: 11, target: 'retired_design' };
  assert.deepEqual(readTrophyExchange({ [id]: state })[id], { ...state, target: first });
  state.target = second;
  assert.deepEqual(readTrophyExchange({ [id]: state })[id], state);
});
