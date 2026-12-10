import './seed.mjs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { QUESTS } from '../src/data/quests.js';
import { TOWN_ERRANDS } from '../src/data/townErrands.js';
import { Game } from '../src/game/game.js';
import { questNeeds } from '../src/game/offerings.js';
import { regionDialogue } from '../src/game/regionquests.js';
import { loadGame, saveGame } from '../src/game/save.js';

function townGame(layout) {
  const data = new Map();
  globalThis.localStorage = {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
    removeItem: (key) => data.delete(key),
  };
  const game = new Game({ layout });
  game.start();
  game.chooseStartingStyle('melee');
  game.inventory.add('coins', 1_000);
  return game;
}

function npcFor(game, id) {
  const npc = game.npcs.find((n) => n.npcId === id);
  assert.ok(npc, `${id} is in the world`);
  return npc;
}

function accept(game, errand) {
  const host = npcFor(game, errand.giver);
  game._placePlayer(host.x, host.y);
  const tree = regionDialogue(game, host);
  assert.ok(tree.start.options.some((option) => option.next === 'offer'), errand.name);
  const option = tree.offer.options.find(({ action }) => action === `rq:start:${errand.id}`);
  assert.ok(option);
  game.handleDialogueAction(option.action);
  assert.equal(game.quests[errand.id].state, 'active', errand.name);
}

function getSupplies(game, errand, step) {
  assert.ok(questNeeds(game).has(step.item), `${step.item} is kept for the hand-in`);
  game.inventory.remove(step.item, game.inventory.count(step.item)); // Exercise every supply route, including starter food.
  for (const { need } of step.via) if (need) game.inventory.remove(need, game.inventory.count(need));
  for (const source of step.via) {
    const guide = game.questGuide(errand.id);
    assert.equal(guide.zone, errand.region, `${errand.name} leads to local sources`);
    if (source.shop) {
      const trip = game._questNpcTravel(guide.npcId, guide.zone);
      assert.equal(trip?.goal.npc.npcId, source.shop);
      assert.equal(game.world.zoneAt(trip.goal.x, trip.goal.y)?.name, errand.region);
      game._placePlayer(trip.goal.x, trip.goal.y);
      game.inventory.add(step.item, 1);
      game._autoQuestTalk(errand.id, trip.goal.npc);
      assert.equal(game.inventory.count(step.item), step.qty, 'auto quest buys only the missing supplies at the local shop');
    } else {
      assert.equal(guide.objId, source.obj);
      assert.ok(game.questTravel(errand.id), `${errand.name} can walk to ${source.obj} with Go`);
      if (source.make) assert.equal(guide.make, step.item);
      if (source.need) game.inventory.add(source.need, source.qty ?? step.qty);
    }
  }
  if (!step.via.some((source) => source.shop)) game.inventory.add(step.item, step.qty);
}

for (const layout of ['legacy', 'singapore']) {
  test(`all twenty-one ${layout} town errands are playable through the journal and local dialogue`, () => {
    const game = townGame(layout);
    game.checkAchievements = () => {}; // Isolate the errand payments from achievement rewards.
    const points = game.questPoints();
    assert.equal(new Set(TOWN_ERRANDS.map(({ region }) => region)).size, 10);
    assert.equal(TOWN_ERRANDS.length, 21);
    for (const region of new Set(TOWN_ERRANDS.map((errand) => errand.region))) {
      // Pulau Ubin's kampong has a third: a waiting bench for the jetty.
      const count = region === 'Pulau Ubin' ? 3 : 2;
      assert.equal(TOWN_ERRANDS.filter((errand) => errand.region === region).length, count, `${region} has ${count} local errands`);
    }
    for (const errand of TOWN_ERRANDS) {
      const host = npcFor(game, errand.giver);
      assert.equal(game.world.zoneAt(host.x, host.y)?.name, errand.region);
      assert.ok(QUESTS.some((quest) => quest.id === errand.id && quest.townErrand));
      assert.equal(game.questGuide(errand.id).npcId, host.npcId);
      accept(game, errand);
      for (const step of errand.steps) {
        if (step.kind === 'give') getSupplies(game, errand, step);
        const speaker = npcFor(game, step.to || errand.giver);
        assert.equal(game.questGuide(errand.id).npcId, speaker.npcId);
        assert.ok(game.questTravel(errand.id), `${errand.name} can guide the player back to ${speaker.name}`);
        game._placePlayer(speaker.x, speaker.y);
        const action = regionDialogue(game, speaker).start.options.find((o) => o.action === `rq:talk:${errand.id}`);
        assert.ok(action, `${speaker.name} offers the next step`);
        const items = step.item && game.inventory.count(step.item);
        const coins = game.inventory.count('coins');
        game.handleDialogueAction(action.action);
        if (step.item) assert.equal(game.inventory.count(step.item), items - step.qty);
        if (step === errand.steps.at(-1)) {
          assert.equal(game.inventory.count('coins'), coins + errand.coins);
          game.handleDialogueAction(action.action);
          assert.equal(game.inventory.count('coins'), coins + errand.coins, 'a stale reply cannot pay again');
        }
      }
      assert.equal(game.quests[errand.id].state, 'done');
      assert.equal(game.questGuide(errand.id).kind, 'none');
    }
    assert.equal(game.questPoints(), points, 'local errands leave the main story’s quest points alone');
  });
}

test('a town errand can resume after saving, and auto quest accepts the Kranji crop alternative', () => {
  const game = townGame('singapore');
  const errand = TOWN_ERRANDS.find(({ id }) => id === 'town_kranji_seed_swap');
  const step = errand.steps[0];
  accept(game, errand);
  game.inventory.add('kangkong', 2);
  saveGame(game);

  const resumed = new Game({ layout: 'singapore' });
  assert.ok(loadGame(resumed));
  assert.deepEqual(resumed.quests[errand.id], { state: 'active', step: 0, n: 0 });
  assert.ok(questNeeds(resumed).has(step.alternative.item));
  assert.equal(resumed.questGuide(errand.id).npcId, step.to);
  const contact = npcFor(resumed, step.to);
  const tree = regionDialogue(resumed, contact);
  assert.ok(tree.start.options.some((o) => o.action === `rq:alternative:${errand.id}`));
  resumed._placePlayer(contact.x, contact.y);
  resumed._autoQuestTalk(errand.id, contact);
  assert.equal(resumed.inventory.count('kangkong'), 0);
  assert.equal(resumed.quests[errand.id].step, 1);
  assert.ok(!questNeeds(resumed).has(step.alternative.item));
  assert.ok(regionDialogue(resumed, contact).start.text, 'the contact still offers ordinary conversation');
});

test('auto quest walks between local errands, and makes only the requested batches', () => {
  const game = townGame('singapore');
  game.checkAchievements = () => {};
  game.inventory.add('knife', 1);
  const orders = [
    ['town_tags_for_arab_street', [['paper_reed', 8, 6]]],
    ['town_ubin_jetty_hinge', [['copper_ore', 12, 10], ['tin_ore', 12, 10]]],
    ['town_chinatown_lantern_windows', [['paper_reed', 8, 6]]],
    ['town_ubin_gear_pots', [['clay', 8, 6]]],
    ['town_changi_spare_float', [['logs', 8, 7]]],
  ];
  for (const [id, ingredients] of orders) {
    const errand = TOWN_ERRANDS.find((entry) => entry.id === id);
    accept(game, errand);
    for (const [item, qty] of ingredients) game.inventory.add(item, qty);
    const coins = game.inventory.count('coins');
    const off = game.bus.on('quest', () => {
      if (game.quests[id].state === 'done') game.toggleAutoQuest(false);
    });
    game.autoQuestId = id;
    game.toggleAutoQuest(true);
    for (let n = 0; game.quests[id].state !== 'done' && n < 220; n++) game.update(600);
    off();
    assert.equal(game.quests[id].state, 'done', `${errand.name} finishes without opening a crafting menu`);
    assert.equal(game.inventory.count('coins'), coins + errand.coins, `${errand.name} does not charge for nearby travel`);
    for (const [item, , left] of ingredients) assert.ok(game.inventory.count(item) >= left, `keep spare ${item}`);
  }
});
