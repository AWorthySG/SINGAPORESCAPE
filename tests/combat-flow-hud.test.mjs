import assert from 'node:assert/strict';
import { test } from 'node:test';
import { COMBAT_BEAT_MS } from '../src/config.js';
import { ABILITY_BY_ID } from '../src/data/abilities.js';
import { Game } from '../src/game/game.js';
import { activityCaption, recordActivity } from '../src/ui/activitylog.js';
import { NoticeQueue } from '../src/ui/notices.js';
import { debuffCaption, foeDebuffs } from '../src/game/debuffs.js';

function combatClock() {
  const foe = { x: 6, y: 2, alive: true, attackable: true };
  const player = {
    x: 2, y: 2, alive: true, attackCooldown: 0, action: { type: 'attack', npc: foe },
    path: [], stop() { this.path = []; }, setAction(a) { this.action = a; this.target = a.npc; },
  };
  const strikes = [];
  const game = Object.assign(Object.create(Game.prototype), {
    player, attackRange: () => 2, attackInterval: () => 100 / COMBAT_BEAT_MS,
    abilityCd: {}, abilityUnlocked: () => true, canAffordAbility: () => true, combatMode: () => 'melee',
    doPlayerAttack(target) {
      player.action.opened = true;
      strikes.push({ target, ability: this.armedAbility });
      this._resetCooldown(this.attackInterval());
    },
  });
  return { game, player, foe, strikes, step: (ms) => game._combatBeat(ms / COMBAT_BEAT_MS) };
}

test('attacks start on entering reach, then follow the fractional weapon cooldown', () => {
  const { player, foe, strikes, step } = combatClock();
  step(300);
  assert.equal(strikes.length, 0);
  player.x = 4;
  step(16);
  assert.equal(strikes.length, 1);
  assert.equal(strikes[0].target, foe);
  step(96);
  assert.equal(strikes.length, 1);
  step(16);
  assert.equal(strikes.length, 2, 'fires as soon as the cooldown expires between world beats');
  step(88);
  assert.equal(strikes.length, 3, 'keeps the extra 12ms for the next attack');
});

test('chases stop at weapon reach even while the attack is on cooldown', () => {
  const { game, foe, player, strikes, step } = combatClock();
  player.x = 4;
  player.moving = true;
  player.path = [{ x: 5, y: 2 }];
  step(0);
  game._keepChasing();
  assert.deepEqual(player.path, []);
  assert.equal(strikes.length, 1);
  foe.x = 9;
  step(600);
  assert.equal(strikes.length, 1);
  assert.equal(player.attackCooldown, 0);
  foe.x = 6;
  step(16);
  assert.equal(strikes.length, 2, 'time spent out of reach does not bank extra attacks');
});

test('an aimed attack ability can power the first strike at the new target', () => {
  const { game, player, foe, strikes } = combatClock();
  player.x = 4;
  player.action = null;
  game.worldSelection = { kind: 'npc', ref: { ...foe, x: 5 } };
  game.nearestFoe = () => foe;
  game.requestAbility = (ab) => { game.armedAbility = ab.id; };
  game.useSkillAt('power_strike', { x: 1, y: 0 });
  assert.equal(game.worldSelection, null, 'aiming overrides the previous selection');
  assert.equal(player.target, foe);
  assert.deepEqual(strikes, [{ target: foe, ability: 'power_strike' }]);
});

test('attack, tap and shortcut honour a selection ahead of the current or nearest enemy', () => {
  for (const input of ['attack', 'tap', 'shortcut']) {
    const { game, player, foe, strikes } = combatClock();
    player.x = 4;
    const chosen = { ...foe, x: 5 };
    game.worldSelection = { kind: 'npc', ref: chosen };
    game.nearestFoe = () => foe;
    game.currentAbilities = () => [ABILITY_BY_ID.power_strike];
    game.requestAbility = (ab) => { game.armedAbility = ab.id; };
    if (input === 'attack') game.attackNearest();
    else if (input === 'shortcut') game.activateAbilityKey('z');
    else game.useSkillAt('power_strike');
    assert.equal(player.target, chosen, input);
    assert.equal(game.worldSelection, null);
    assert.deepEqual(strikes, [{ target: chosen, ability: input === 'attack' ? undefined : 'power_strike' }]);
  }
});

test('an invalid pick warns without casting on another enemy or retrying a held attack', () => {
  for (const invalid of [{ alive: false }, { x: 30 }, { ally: true }, { attackable: false }]) {
    const { game, foe, strikes } = combatClock();
    const warnings = [];
    game.msg = (s) => warnings.push(s);
    game.requestAbility = () => assert.fail('unexpected cast');
    game.nearestFoe = () => assert.fail('unexpected retarget');
    const pick = { kind: 'npc', ref: { ...foe, ...invalid } };
    game.worldSelection = pick;
    game.useSkillAt('power_strike');
    game.worldSelection = pick;
    game.attackHeld = true;
    assert.equal(game.attackNearest(), false);
    game._holdAttack();
    assert.equal(warnings.length, 2);
    assert.deepEqual(strikes, []);
  }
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
  assert.equal(game.abilityQueueCandidate(ability), null);
  game.requestAbility(ability);
  assert.ok(!game.queuedAbility);
  game.abilityCd.guard = 2;
  assert.equal(game.abilityQueueCandidate({ ...ability, setSkill: true }), null);
  game.playerStun = 1;
  assert.equal(game.abilityQueueCandidate(ability), null);
  game.playerStun = 0;
  const preview = game.abilityQueueCandidate(ability);
  assert.ok(preview && !game.queuedAbility, 'showing Queue does not commit it');
  game.requestAbility(ability);
  assert.deepEqual(game.queuedAbility, preview);
  // #1205: one tick of grace past the cooldown, which can end mid-tick.
  assert.equal(game.queuedAbility.expires, game.tickCount + 3);
  game.requestAbility(ability);
  game.abilityCd.guard = 0;
  game.tickCount += 2;
  game._fireQueuedAbility();
  assert.equal(game.queuedAbility, null);
  assert.deepEqual(casts, []);

  game.abilityCd.guard = 1;
  game.requestAbility(ability);
  game.tickCount += 2;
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
  assert.ok(Math.abs(paid - 33) < 1e-8);
  enemy.hp = 80;
  pay(enemy);
  assert.equal(xp.length, 3);
  enemy.hp = enemy.eliteLowestHp = 20;
  pay(enemy);
  assert.ok(Math.abs(enemy.eliteXpPaid - 44) < 1e-8);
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
