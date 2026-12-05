import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Game } from '../src/game/game.js';
import { activityCaption, recordActivity } from '../src/ui/activitylog.js';
import { NoticeQueue } from '../src/ui/notices.js';
import { debuffCaption, foeDebuffs } from '../src/game/debuffs.js';

test('an attack order opens once on entering reach', () => {
  const foe = { x: 6, y: 2, attackable: true };
  const player = { x: 2, y: 2, alive: true, attackCooldown: 0, action: { type: 'attack', npc: foe }, stop() {} };
  let strikes = 0;
  const game = { player, attackRange: () => 2, doPlayerAttack(target) {
    assert.equal(target, foe);
    player.action.opened = true;
    strikes++;
  } };
  const open = Game.prototype._tryOpeningAttack.bind(game);
  open();
  assert.equal(strikes, 0);
  player.x = 4;
  open();
  open();
  assert.equal(strikes, 1);
});

function abilityQueueGame(abilities) {
  const casts = [];
  const game = Object.assign(Object.create(Game.prototype), {
    player: { alive: true }, equipment: { weapon: 'sword', get() { return this.weapon; } },
    jobClass: 'swordsman', tickCount: 10, abilityCd: {}, autoCfg: { abilities: true },
    currentAbilities: () => abilities, abilityUnlocked: () => true, canAffordAbility: () => true,
    activateAbility(id) { if (!(this.abilityCd[id] > 0)) casts.push(id); }, bus: { emit() {} },
  });
  return { game, casts };
}

test('only the last manual ability is queued and it resolves when ready', () => {
  const first = { id: 'first', kind: 'guard' }, last = { id: 'last', kind: 'buff' };
  const { game, casts } = abilityQueueGame([first, last]);
  game.abilityCd = { first: 2, last: 1 };
  game.requestAbility(first);
  game.requestAbility(last);
  game._fireQueuedAbility();
  assert.deepEqual(casts, []);
  game.abilityCd.last = 0;
  game.tickCount++;
  game._fireQueuedAbility();
  assert.deepEqual(casts, ['last']);
  assert.equal(game.queuedAbility, null);
});

test('manual ability buffering begins at two cooldown ticks and a second press cancels', () => {
  const ability = { id: 'guard', kind: 'guard' };
  const { game, casts } = abilityQueueGame([ability]);
  game.abilityCd.guard = 3;
  game.requestAbility(ability);
  assert.ok(!game.queuedAbility);
  game.abilityCd.guard = 2;
  game.requestAbility(ability);
  assert.equal(game.queuedAbility.expires, game.tickCount + 2);
  game.requestAbility(ability);
  game.abilityCd.guard = 0;
  game.tickCount += 2;
  game._fireQueuedAbility();
  assert.equal(game.queuedAbility, null);
  assert.deepEqual(casts, []);

  game.abilityCd.guard = 1;
  game.requestAbility(ability);
  game.tickCount++;
  game._fireQueuedAbility();
  assert.equal(game.queuedAbility, null, 'a delayed cooldown must not extend the original queue');
});

test('buffered attacks drop when their original foe, weapon, class, unlock, or resources change', () => {
  const ability = { id: 'strike', kind: 'attack' };
  const interruptions = {
    target: (game) => { game.player.target = { alive: true, attackable: true }; },
    defeatedFoe: (game) => { game.player.target.alive = false; },
    weapon: (game) => { game.equipment.weapon = 'dagger'; },
    class: (game) => { game.jobClass = 'brawler'; },
    unlock: (game) => { game.abilityUnlocked = () => false; },
    cost: (game) => { game.canAffordAbility = () => false; },
    stun: (game) => { game.playerStun = 1; },
    defeat: (game) => { game.player.alive = false; },
  };
  for (const [reason, interrupt] of Object.entries(interruptions)) {
    const { game, casts } = abilityQueueGame([ability]);
    game.player.target = { alive: true, attackable: true };
    game.abilityCd.strike = 1;
    game.requestAbility(ability);
    assert.ok(game.queuedAbility, reason);
    interrupt(game);
    game.abilityCd.strike = 0;
    game.tickCount++;
    game._fireQueuedAbility();
    assert.deepEqual(casts, [], reason);
    assert.equal(game.queuedAbility, null, reason);
  }
});

test('elite XP pays once for new damage progress', () => {
  const xp = [];
  const game = { combatMode: () => 'melee', combatXpMult: () => 1, skills: { addXp: (skill, amount) => xp.push({ skill, amount }) } };
  const enemy = { def: { boss: true, hpScale: 2 }, maxHp: 100, hp: 40, eliteLowestHp: 40, eliteXpPaid: 0 };
  const pay = Game.prototype._payEliteProgress.bind(game);
  pay(enemy);
  const paid = enemy.eliteXpPaid;
  assert.equal(paid, 36);
  enemy.hp = 80;
  pay(enemy);
  assert.equal(xp.length, 3);
  enemy.hp = enemy.eliteLowestHp = 20;
  pay(enemy);
  assert.equal(enemy.eliteXpPaid, 48);
  assert.equal(xp.length, 6);
});

test('the destination remains across the water while walking to the ferry', () => {
  const player = { alive: true, action: null, path: [], isMoving: false };
  const game = {
    player, world: { ferryLinks: [], zoneAt: () => null }, bus: { emit() {} }, routeInfo: Game.prototype.routeInfo,
    beginAction(action, target, adjacent, path) { player.action = action; player.path = path; return true; },
  };
  const goal = { x: 25, y: 20, label: 'Pulau Ubin' };
  const ferry = { x: 4, y: 1, destination: { name: 'Ubin Landing' } };
  const path = [{ x: 3, y: 1 }];
  assert.equal(Game.prototype._followTravel.call(game, { goal, ferry, path }, () => false, () => true, goal), true);
  const destination = Game.prototype.travelDestination.call(game);
  assert.deepEqual([destination.x, destination.y], [25, 20]);
  assert.equal(destination.label, 'Pulau Ubin');
  assert.match(destination.leg, /Ferry to Ubin Landing/);
  player.action = null;
  player.path = [];
  assert.equal(Game.prototype.travelDestination.call(game), null);
});

test('activity summaries total the original entries without hiding urgent messages', () => {
  const messages = [];
  recordActivity(messages, 'A big catch!', 'game', 1, 100, { kind: 'gather', name: 'anchovy', quantity: 2 }, 10);
  recordActivity(messages, 'You catch an anchovy.', 'game', 2, 600, { kind: 'gather', name: 'anchovy', quantity: 1 }, 10);
  recordActivity(messages, 'Signature drop!', 'level', 3, 650, null, 10);
  assert.equal(messages.length, 2);
  assert.equal(activityCaption(messages[0]), '3 × anchovy');
  assert.deepEqual(messages[0].entries.map(({ text }) => text), ['A big catch!', 'You catch an anchovy.']);
  assert.equal(messages[1].text, 'Signature drop!');

  const notices = new NoticeQueue({ max: 1 });
  const award = notices.push({ kind: 'celebration', html: 'Signature drop!' }, 100);
  notices.setWarning(true, 500);
  assert.deepEqual(notices.visible(), []);
  const warning = notices.push({ kind: 'boss-warning', html: 'Dodge!' }, 600);
  assert.deepEqual(notices.visible(), [warning]);
  notices.dismiss(warning.id, 700);
  notices.setWarning(false, 800);
  assert.deepEqual(notices.visible(), [award]);
});

test('the target strip receives captions and stacks for all active wounds', () => {
  const foe = { def: { sprite: 'insect' }, wounds: { fisherBleed: Array(30), poison: Array(2) }, slowTicks: 1 };
  const debuffs = foeDebuffs({ tickCount: 30 }, foe);
  assert.deepEqual(debuffs.map(debuffCaption), ['Poison ×2', 'Barbed Hook ×30', 'Chill']);
});
