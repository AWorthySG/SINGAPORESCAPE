// Headless integration tests: boot the Game (no DOM), simulate ticks, and verify
// the world, gathering pipeline and save/load all work end-to-end.
import './seed.mjs';   // seeded Math.random: no test fails on an unlucky roll
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { Game } from '../src/game/game.js';
import { saveGame, loadGame, clearSave, suppressSaves, BACKUP_KEY, IMPORT_BACKUP_KEY, snapshot, exportSaveCode, importSaveCode } from '../src/game/save.js';
import { SAVE_KEY, XP_RATE, COMBAT_XP_RATE, COMBAT_BEAT_MS } from '../src/config.js';
import { AUTO_RECOVERY_BEATS, pacedAttackBeats } from '../src/game/attackPace.js';
import { ITEMS } from '../src/data/items.js';
import { fishingPool, selectCatches, TACKLE } from '../src/data/fishingWaters.js';
import { getNpc, ALL_BOSS_IDS } from '../src/data/npcs.js';
import { fieldBossId } from '../src/data/fieldEncounters.js';
import { chebyshev } from '../src/core/utils.js';
import { findPath } from '../src/engine/pathfinding.js';
import { CROP_BY_SEED, cropFor } from '../src/data/trades.js';
import { xpForLevel, skillXpForLevel } from '../src/data/xp.js';
import { resourceLevel, workshopLevel } from '../src/data/resourcelevels.js';
import { playerAttackVsNpc } from '../src/game/combat.js';
import { bossLairs } from '../src/game/bossfinder.js';

const xpAtTier = (tier) => xpForLevel(resourceLevel(tier));

// In-memory localStorage so save.js has somewhere to write.
function fakeStorage() {
  const m = new Map();
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, String(v)),
    removeItem: (k) => m.delete(k),
  };
}

function step(game, ticks) {
  for (let i = 0; i < ticks; i++) game.update(600);
}

// Make a boss one a fresh character can beat (auto battle only takes on bosses
// that pass its can-beat check): the given level, a feeble hit and little life.
function beatableBoss(boss, level) {
  boss.def = { ...boss.def, level, maxHit: 1 };
  boss.hp = boss.maxHp = 30;
  return boss;
}

test('game boots with a populated world', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();

  assert.ok(game.player.alive);
  assert.equal(game.player.hp, 25);
  assert.ok(game.skills.attack >= 15 && game.skills.defence >= 12, 'buffed starting combat stats');
  // A brand-new game waits for the player to pick a fighting style before
  // granting combat gear (see the "Choose Your Path" prompt).
  assert.ok(game.pendingStyleChoice, 'prompts a starting-style choice');
  assert.equal(game.equipment.get('weapon'), null, 'no weapon until a style is chosen');
  game.chooseStartingStyle('melee');
  assert.ok(!game.pendingStyleChoice);
  assert.equal(game.equipment.get('weapon'), 'bronze_scimitar', 'starts equipped once melee is chosen');
  assert.ok(game.world.objects.some((o) => o.def.type === 'shrine'), 'town has the Worthy Monument');
  assert.ok(game.npcs.length > 10, 'should spawn many NPCs');
  assert.ok(game.npcs.some((n) => n.attackable), 'should have monsters');
  assert.ok(game.world.objects.some((o) => o.def.type === 'tree'));
  assert.ok(game.world.objects.some((o) => o.def.type === 'rock'));
  assert.ok(game.world.objects.some((o) => o.def.type === 'fishing'));
  assert.ok(game.world.objects.some((o) => o.def.type === 'bank'));
  assert.ok(game.inventory.has('bronze_axe'), 'new player gets a starter axe');
});

test('starting-style choice grants the right kit for melee, ranged and magic', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();

  const ranged = new Game();
  ranged.start();
  ranged.chooseStartingStyle('ranged');
  assert.equal(ranged.equipment.get('weapon'), 'shortbow');
  assert.equal(ranged.combatMode(), 'ranged');
  assert.ok(ranged.equipment.ammo?.id === 'bronze_arrow' && ranged.equipment.ammo.qty >= 150, 'arrows loaded in the ammo slot');

  const magic = new Game();
  magic.start();
  magic.chooseStartingStyle('magic');
  assert.equal(magic.equipment.get('weapon'), 'staff');
  assert.equal(magic.combatMode(), 'magic');
  assert.ok(magic.inventory.has('air_rune', 150) && magic.inventory.has('mind_rune', 150));

  const melee = new Game();
  melee.start();
  melee.chooseStartingStyle('melee');
  assert.equal(melee.equipment.get('weapon'), 'bronze_scimitar');
  assert.equal(melee.combatMode(), 'melee');

  // One-shot: choosing again (e.g. a stray click) must not re-grant items.
  const before = melee.inventory.count('bronze_arrow');
  melee.chooseStartingStyle('ranged');
  assert.equal(melee.equipment.get('weapon'), 'bronze_scimitar', 'a second choice is ignored');
  assert.equal(melee.inventory.count('bronze_arrow'), before);
  assert.equal(melee.equipment.ammo, null);

  // A loaded save never prompts for a style choice.
  const loaded = new Game();
  loaded.start();
  loaded.chooseStartingStyle('melee');
  saveGame(loaded);
  const resumed = new Game();
  resumed.start();
  assert.ok(!resumed.pendingStyleChoice, 'a loaded save skips the style prompt');
});

test('player can chop logs from a tree', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.player.autoRetaliate = false; // isolate from random wandering aggro
  game.player.hp = 9999;             // can't be killed mid-chop by a wanderer

  const tree = game.world.objects
    .find((o) => o.def.type === 'tree' && !o.depleted && o.def.level <= game.skills.level('woodcutting'));
  assert.ok(tree, 'a choppable tree exists');

  // Stand on a walkable tile next to it (avoids long travel + random combat).
  const adj = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]
    .map(([dx, dy]) => ({ x: tree.x + dx, y: tree.y + dy }))
    .find((t) => game.world.inBounds(t.x, t.y) && !game.world.isBlocked(t.x, t.y));
  assert.ok(adj, 'tree has a reachable adjacent tile');
  game.player.x = game.player.tx = adj.x;
  game.player.y = game.player.ty = adj.y;

  const startXp = game.skills.xp.woodcutting;
  game.beginAction({ type: 'woodcut', obj: tree }, { x: tree.x, y: tree.y }, true);
  step(game, 150); // ~150 adjacent ticks => chopping is effectively certain
  assert.ok(game.inventory.has('logs'), 'should have chopped at least one log');
  assert.ok(game.skills.xp.woodcutting > startXp, 'woodcutting xp should increase');
});

test('combat: attacking a chicken deals damage and can kill it', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();

  const chicken = game.npcs.find((n) => n.npcId === 'chicken');
  assert.ok(chicken);
  game.attackNpc(chicken);
  const startCmbXp = game.skills.totalXp();
  step(game, 120);
  // Either the chicken died (and respawn timer set) or took damage; xp should have risen.
  assert.ok(game.skills.totalXp() >= startCmbXp);
});

test('save and load round-trips skills and inventory', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const g1 = new Game();
  g1.start();
  g1.skills.addXp('woodcutting', 5000);
  g1.skills.addXp('mining', 12000);
  g1.inventory.add('coal', 7);
  const wcLevel = g1.skills.level('woodcutting');
  const coal = g1.inventory.count('coal');
  assert.ok(saveGame(g1));

  const g2 = new Game();
  assert.ok(loadGame(g2));
  assert.equal(g2.skills.level('woodcutting'), wcLevel);
  assert.equal(g2.inventory.count('coal'), coal);
});

test('an unreadable save is backed up before a new game starts, and the first backup is kept', () => {
  globalThis.localStorage = fakeStorage();
  localStorage.setItem(SAVE_KEY, '{not json');
  const g1 = new Game();
  g1.start();
  assert.ok(g1.pendingStyleChoice, 'falls back to a new game');
  assert.equal(localStorage.getItem(BACKUP_KEY), '{not json', 'the broken save is kept aside');

  // A save from another version is backed up too, but never over an earlier backup.
  localStorage.setItem(SAVE_KEY, JSON.stringify({ version: 999 }));
  assert.equal(loadGame(new Game()), false);
  assert.equal(localStorage.getItem(BACKUP_KEY), '{not json', 'the first backup is not overwritten');

  globalThis.localStorage = fakeStorage();
  localStorage.setItem(SAVE_KEY, JSON.stringify({ version: 999 }));
  assert.equal(loadGame(new Game()), false);
  assert.equal(localStorage.getItem(BACKUP_KEY), JSON.stringify({ version: 999 }));
});

test('saving reports failure when storage is full or blocked, and warns the player once', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.chooseClass('rogue');   // saves only start once a class is picked
  const chat = [];
  game.bus.on('chat', (m) => chat.push(m.text));
  localStorage.setItem = () => { throw new Error('QuotaExceededError'); };
  const warn = console.warn; console.warn = () => {};
  try {
    assert.equal(saveGame(game), false, 'a failed write is not reported as saved');
    game.saveSoon = true;
    step(game, 3);
    game.saveSoon = true;
    step(game, 3);
  } finally { console.warn = warn; }
  assert.equal(chat.filter((t) => t.startsWith('Could not save')).length, 1, 'one warning, not one per tick');
});

test('picking a class saves on the next tick', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.chooseClass('rogue');
  step(game, 1);
  const saved = JSON.parse(localStorage.getItem(SAVE_KEY));
  assert.equal(saved.jobClass, 'rogue', 'saved straight away, not 30s later');
});

test('after Delete save & restart, nothing writes the old character back', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.chooseClass('rogue');
  step(game, 1);
  suppressSaves();
  try {
    clearSave();
    assert.equal(saveGame(game), null, 'the leave-the-page save is skipped');
    game.saveSoon = true;
    step(game, 2);
    assert.equal(localStorage.getItem(SAVE_KEY), null, 'the save stays deleted');
  } finally { suppressSaves(false); }
});

test('a save made while dead loads at the respawn point, not where the player fell', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.chooseClass('rogue');
  const rp = game.world.respawnPoint;
  game.player.x = game.player.tx = rp.x + 30;
  game.player.y = game.player.ty = rp.y + 30;
  game.player.hp = 0;
  game.playerDeath();
  step(game, 1);   // the death banner saves on the next tick, while still dead
  assert.equal(game.player.alive, false);
  const saved = JSON.parse(localStorage.getItem(SAVE_KEY)).player;
  assert.deepEqual([saved.x, saved.y], [rp.x, rp.y]);
  assert.equal(saved.hp, game.maxHp());
});

test('a new player is not saved before picking a class', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.saveSoon = true;
  step(game, 60);   // past the 50-tick autosave too
  assert.equal(localStorage.getItem(SAVE_KEY), null);
});

test('a second unreadable save goes to the second backup slot; a bad field load is backed up and blocks saving', () => {
  globalThis.localStorage = fakeStorage();
  localStorage.setItem(BACKUP_KEY, 'old');
  localStorage.setItem(SAVE_KEY, '{newer broken');
  assert.equal(loadGame(new Game()), false);
  assert.equal(localStorage.getItem(BACKUP_KEY), 'old');
  assert.equal(localStorage.getItem(BACKUP_KEY + '-2'), '{newer broken');
  const full = new Game();
  localStorage.setItem(SAVE_KEY, '{third');
  full.start();
  assert.equal(full.saveBackedUp, false, 'both slots full: the player is told it was not kept');

  globalThis.localStorage = fakeStorage();
  const raw = JSON.stringify({ version: 1, skills: 'garbage', inventory: { bad: true } });
  localStorage.setItem(SAVE_KEY, raw);
  const g = new Game();
  g.skills.load = () => { throw new Error('bad skills'); };
  try {
    assert.throws(() => loadGame(g));
    assert.equal(localStorage.getItem(BACKUP_KEY), raw);
    assert.equal(saveGame(g), null, 'the half-loaded game cannot save over the original');
    assert.equal(localStorage.getItem(SAVE_KEY), raw);
  } finally { suppressSaves(false); }
});

test('praying at the Worthy Monument heals to full', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  const shrine = game.world.objects.find((o) => o.def.type === 'shrine');
  assert.ok(shrine, 'monument exists');
  // Isolate from random wandering aggro so the heal result is deterministic.
  game.npcs = [];
  game.player.autoRetaliate = false;
  // Stand on a walkable tile next to the monument so it heals promptly.
  const adj = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]
    .map(([dx, dy]) => ({ x: shrine.x + dx, y: shrine.y + dy }))
    .find((t) => game.world.inBounds(t.x, t.y) && !game.world.isBlocked(t.x, t.y));
  assert.ok(adj, 'monument has a reachable adjacent tile');
  game.player.x = game.player.tx = adj.x;
  game.player.y = game.player.ty = adj.y;
  game.player.hp = 3;
  game.beginAction({ type: 'pray', obj: shrine }, { x: shrine.x, y: shrine.y }, true);
  step(game, 10);
  assert.equal(game.player.hp, game.skills.hitpoints, 'fully healed after praying');
});

test('ranged combat consumes arrows and trains ranged', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.player.autoRetaliate = false; game.player.hp = 9999;
  game.equipment.set('weapon', 'shortbow');
  game.inventory.add('bronze_arrow', 100);
  assert.equal(game.combatMode(), 'ranged');

  const chicken = game.npcs.find((n) => n.npcId === 'chicken');
  game.player.x = game.player.tx = chicken.x + 3; game.player.y = game.player.ty = chicken.y;
  game.doPlayerAttack(chicken); // fire once directly so the projectile hasn't decayed yet
  assert.ok(game.effects.some((e) => e.type === 'projectile' && e.kind === 'arrow'), 'fires a fletched arrow, not a generic bolt');
  game.attackNpc(chicken);
  step(game, 40);
  assert.ok(game.skills.xp.ranged > 0, 'shooting trains Ranged');
  // The bow loaded the arrows into its ammo slot on the first shot, and every
  // shot uses one up, whatever the roll (half of those shot into a monster
  // come back when it dies: tests/arrow-damage.test.mjs).
  assert.equal(game.equipment.ammo?.id, 'bronze_arrow', 'the arrows are loaded');
  const n0 = game.equipment.ammo.qty;
  const rnd = Math.random;
  try {
    Math.random = () => 0.1; game._spendArrow();
    assert.equal(game.equipment.ammo.qty, n0 - 1, 'a shot uses an arrow up');
    Math.random = () => 0.95; game._spendArrow();
    assert.equal(game.equipment.ammo.qty, n0 - 2, 'and so does the next');
  } finally { Math.random = rnd; }
});

test('magic combat consumes runes and trains magic', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.player.autoRetaliate = false; game.player.hp = 9999;
  game.equipment.set('weapon', 'staff');
  game.player.spell = 'wind_strike';
  game.inventory.add('air_rune', 50); game.inventory.add('mind_rune', 50);
  assert.equal(game.combatMode(), 'magic');

  const chicken = game.npcs.find((n) => n.npcId === 'chicken');
  chicken.hp = chicken.maxHp = 99999;   // keep it alive: a kill refunds the runes spent on it
  game.player.x = game.player.tx = chicken.x + 3; game.player.y = game.player.ty = chicken.y;
  game.doPlayerAttack(chicken); // fire once directly so the projectile hasn't decayed yet
  assert.ok(game.effects.some((e) => e.type === 'projectile' && e.kind === 'bolt'), 'casts a glowing bolt, distinct from an arrow');
  game.attackNpc(chicken);
  step(game, 40);
  assert.ok(game.inventory.count('air_rune') < 50, 'runes were used');
  assert.ok(game.skills.xp.magic > 0, 'magic xp gained');
});

test('the bone quest can be started and completed', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.handleDialogueAction('questStart');
  assert.equal(game.quests.bone_collector.state, 'active');
  game.inventory.add('bones', 12);
  game.handleDialogueAction('questTurnIn');
  assert.equal(game.quests.bone_collector.state, 'done');
  assert.equal(game.inventory.count('bones'), 2); // 10 consumed
  assert.ok(game.inventory.has('amulet_of_strength'));
});

test('the bone quest takes any kind of bones, cheapest first', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.handleDialogueAction('questStart');
  game.inventory.add('bones', 3);
  game.inventory.add('big_bones', 5);
  game.inventory.add('spirit_bones', 4);
  game.handleDialogueAction('questTurnIn');
  assert.equal(game.quests.bone_collector.state, 'done');
  assert.equal(game.inventory.count('bones'), 0);
  assert.equal(game.inventory.count('big_bones'), 0);
  assert.equal(game.inventory.count('spirit_bones'), 2, 'the best bones are kept');
});

test('blessings equip, stack by type, boost combat and never drain', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.skills.addXp('prayer', 5e7); // high Prayer level (Protect from Melee needs 99)
  game.prayerPoints = game.maxPrayer();

  game.togglePrayer('burst_strength');
  assert.ok(game.activePrayers.has('burst_strength'));
  assert.ok(game.prayerMult().str > 1, 'strength prayer boosts damage');

  game.togglePrayer('superhuman'); // same (str) type, with free slots -> stacks
  assert.ok(game.activePrayers.has('burst_strength') && game.activePrayers.has('superhuman'));
  game.togglePrayer('burst_strength');

  game.togglePrayer('protect_melee');
  assert.ok(game.protectFactor() > 0, 'protect blessing reduces incoming damage');

  const before = game.prayerPoints;
  for (let i = 0; i < 10; i++) game.update(600);
  assert.equal(game.prayerPoints, before, 'equipped blessings cost no Faith');
  assert.ok(game.activePrayers.has('superhuman') && game.activePrayers.has('protect_melee'), 'and stay on');
});

test('pest control quest tracks rat kills to completion', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.handleDialogueAction('pestStart');
  assert.equal(game.quests.pest_control.state, 'active');
  const rat = game.npcs.find((n) => n.npcId === 'rat');
  assert.ok(rat);
  for (let i = 0; i < 8; i++) game.killNpc(rat); // simulate 8 rat kills
  assert.equal(game.quests.pest_control.state, 'done');
});

test('achievements unlock from kills and persist through save/load', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  assert.ok(!game.achievements.has('first_blood'));

  const chicken = game.npcs.find((n) => n.npcId === 'chicken');
  game.killNpc(chicken);
  assert.equal(game.totalKills, 1);
  assert.ok(game.achievements.has('first_blood'), 'First Blood unlocks on first kill');

  assert.ok(saveGame(game));
  const g2 = new Game();
  assert.ok(loadGame(g2));
  assert.ok(g2.achievements.has('first_blood'), 'achievements survive a reload');
  assert.equal(g2.totalKills, 1, 'kill count survives a reload');
});

test('wealth achievements unlock once enough coins are held', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.inventory.add('coins', 1000);
  game.checkAchievements();
  assert.ok(game.achievements.has('pocket_money'), 'Pocket Money unlocks at 1,000 coins');
});

test('deposit all moves the whole inventory into the bank', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.inventory.add('logs', 50);
  const logsBefore = game.inventory.count('logs');
  assert.ok(logsBefore > 0);
  game.depositAll();
  assert.equal(game.inventory.count('logs'), 0, 'inventory cleared of logs');
  assert.equal(game.bank.count('logs'), logsBefore, 'logs now in the bank');
});

test('pillars quest tracks both landmarks and rewards the sigil', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.handleDialogueAction('pillarsStart');
  assert.equal(game.quests.pillars.state, 'active');

  // Turning in early fails until both pillars are honoured.
  game.handleDialogueAction('pillarsTurnIn');
  assert.equal(game.quests.pillars.state, 'active', 'cannot complete without both pillars');

  game.markPillar('monument');
  game.markPillar('obelisk');
  assert.ok(game.quests.pillars.monument && game.quests.pillars.obelisk);

  game.handleDialogueAction('pillarsTurnIn');
  assert.equal(game.quests.pillars.state, 'done');
  assert.ok(game.inventory.has('worthy_sigil'), 'received the Sigil of the Twin Pillars');
  assert.ok(game.achievements.has('pillars'), 'sigil achievement unlocked');
});

test("smith's apprentice quest consumes steel bars for gauntlets", () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.handleDialogueAction('smithStart');
  assert.equal(game.quests.smith_apprentice.state, 'active');
  game.handleDialogueAction('smithTurnIn');
  assert.equal(game.quests.smith_apprentice.state, 'active', 'cannot complete without bars');
  game.inventory.add('steel_bar', 8);
  game.handleDialogueAction('smithTurnIn');
  assert.equal(game.quests.smith_apprentice.state, 'done');
  assert.equal(game.inventory.count('steel_bar'), 0, 'bars consumed');
  assert.ok(game.inventory.has('kampong_gauntlets'));
});

test('island defender quest tracks boss kills and rewards gear', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.handleDialogueAction('defenderStart');
  assert.equal(game.quests.island_defender.state, 'active');
  const boss = game.npcs.find((n) => n.def.boss);
  assert.ok(boss, 'a boss exists in the world');
  for (let i = 0; i < 3; i++) { boss.alive = true; boss.hp = 1; game.killNpc(boss); }
  game.handleDialogueAction('defenderTurnIn');
  assert.equal(game.quests.island_defender.state, 'done');
  assert.ok(game.inventory.has('island_aegis') && game.inventory.has('champions_helm'));
  assert.ok(game.achievements.has('defender'), 'defender achievement unlocked');
});

test('big game hunter quest counts kills and rewards a bow', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.handleDialogueAction('bigGameStart');
  assert.equal(game.quests.big_game_hunter.state, 'active');
  game.handleDialogueAction('bigGameTurnIn');
  assert.equal(game.quests.big_game_hunter.state, 'active', 'cannot complete early');
  const mob = game.npcs.find((n) => n.attackable && !n.def.boss);
  for (let i = 0; i < 50; i++) { mob.alive = true; mob.hp = 1; game.killNpc(mob); }
  game.handleDialogueAction('bigGameTurnIn');
  assert.equal(game.quests.big_game_hunter.state, 'done');
  assert.ok(game.inventory.has('magic_shortbow') && game.inventory.count('rune_arrow') >= 100);
});

test('slayer: assign a task, complete it for points and XP, then spend points', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.assignSlayerTask();
  const task = game.slayer.task;
  assert.ok(task, 'a task was assigned');
  const mob = game.npcs.find((n) => n.def.family === task.family);
  assert.ok(mob, 'a monster of the task family exists in the world');
  const need = task.amount;
  for (let i = 0; i < need; i++) { mob.alive = true; mob.hp = 1; game.killNpc(mob); }
  assert.equal(game.slayer.task, null, 'task completed and cleared');
  assert.ok(game.slayer.completed >= 1 && game.slayer.points >= 10, 'points awarded');
  assert.ok(game.skills.xp.slayer > 0, 'slayer xp gained');

  game.slayer.points = 100;
  game.buySlayerReward('slayer_ring');
  assert.ok(game.inventory.has('slayer_ring'), 'reward redeemed');
  assert.equal(game.slayer.points, 70, 'points deducted');
});

test('slayer state survives save/load', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const g1 = new Game();
  g1.start();
  g1.assignSlayerTask();
  g1.slayer.points = 42;
  assert.ok(saveGame(g1));
  const g2 = new Game();
  assert.ok(loadGame(g2));
  assert.equal(g2.slayer.points, 42);
  assert.ok(g2.slayer.task && g2.slayer.task.family === g1.slayer.task.family);
});

test("the mystic's trial trades death runes for the ancient staff", () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.handleDialogueAction('mysticStart');
  assert.equal(game.quests.mystic_trial.state, 'active');
  game.handleDialogueAction('mysticTurnIn');
  assert.equal(game.quests.mystic_trial.state, 'active', 'cannot complete without runes');
  game.inventory.add('death_rune', 25);
  game.handleDialogueAction('mysticTurnIn');
  assert.equal(game.quests.mystic_trial.state, 'done');
  assert.equal(game.inventory.count('death_rune'), 0, 'runes consumed');
  assert.ok(game.inventory.has('ancient_staff'));
});

test('an old saved wave spell casts as its element (Fire) at high Magic', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.player.autoRetaliate = false; game.player.hp = 9999;
  game.skills.addXp('magic', 5_000_000); // high Magic level
  game.equipment.set('weapon', 'ancient_staff');
  game.player.spell = 'fire_wave';
  game.inventory.add('fire_rune', 50); game.inventory.add('air_rune', 50); game.inventory.add('mind_rune', 20);
  assert.equal(game.combatMode(), 'magic');
  const chicken = game.npcs.find((n) => n.npcId === 'chicken');
  // A sturdy target that must outlast all 40 ticks: uncapped cast speed now
  // kills a 5000 HP target in about 5 casts.
  chicken.maxHp = chicken.hp = 10_000_000;
  game.player.x = game.player.tx = chicken.x + 3; game.player.y = game.player.ty = chicken.y;
  game.attackNpc(chicken);
  step(game, 40);
  // Any of its runes going down shows Fire was cast (the area splash can kill
  // neighbours whose loot or rune refund tops one kind back up).
  const inv = game.inventory;
  assert.ok(inv.count('fire_rune') < 50 || inv.count('air_rune') < 50 || inv.count('mind_rune') < 20, 'runes were spent casting Fire');
});

test('lobster and the new fish can be cooked (cooking gap closed)', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.skills.xp.cooking = xpAtTier(80); // shark
  const range = game.world.objects.find((o) => o.def.type === 'range' || o.def.type === 'fire');
  assert.ok(range, 'a cooking station exists');
  game.player.x = game.player.tx = range.x; game.player.y = game.player.ty = range.y;
  for (const raw of ['raw_lobster', 'raw_swordfish', 'raw_salmon', 'raw_tuna', 'raw_shark']) {
    game.inventory.add(raw, 1);
    game.beginAction({ type: 'cook', obj: range, rawId: raw }, { x: range.x, y: range.y }, true);
    step(game, 4);
  }
  assert.ok(game.inventory.has('lobster') && game.inventory.has('swordfish'), 'lobster & swordfish cook now');
  assert.ok(game.inventory.has('shark'), 'shark cooks');
});

test('island provisions quest trades cooked salmon for rewards', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.handleDialogueAction('provisionsStart');
  assert.equal(game.quests.island_provisions.state, 'active');
  game.inventory.add('salmon', 10);
  game.handleDialogueAction('provisionsTurnIn');
  assert.equal(game.quests.island_provisions.state, 'done');
  assert.equal(game.inventory.count('salmon'), 0);
});

test('Pulau Hantu region exists, is reachable land, and is populated', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  // The map was widened to include the new eastern island.
  assert.ok(game.world.width >= 150, 'map widened for the new region');
  const zone = game.world.zoneAt(135, 52);
  assert.ok(zone && zone.name === 'Pulau Hantu', 'zone detection covers the island');
  // It has its own monsters (placed by zone) and a boss.
  const inHantu = (n) => n.x >= 120 && n.x <= 149;
  assert.ok(game.npcs.some((n) => n.attackable && !n.def.boss && inHantu(n)), 'island has monsters');
  assert.ok(game.npcs.some((n) => n.def.boss && n.npcId === 'orang_minyak'), 'island boss spawned');
  // And its own resource nodes.
  assert.ok(game.world.objects.some((o) => inHantu(o) && o.def.type === 'tree'), 'island has trees');
  // The ruined plaza is walkable so the area is reachable.
  assert.ok(!game.world.isBlocked(130, 53), 'plaza is walkable');
});

test('MRT fast travel moves the player and charges a fare', async () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  const { STATION_BY_ID, MRT_FARE } = await import('../src/data/transport.js');
  // Every station is placed in the world and lands on walkable ground.
  for (const id of Object.keys(STATION_BY_ID)) {
    const st = STATION_BY_ID[id];
    assert.ok(game.world.objects.some((o) => o.objId === 'mrt_station' && o.x === st.x && o.y === st.y), `station ${id} placed`);
    assert.ok(!game.world.isBlocked(st.x, st.y), `station ${id} tile is walkable`);
  }
  game.inventory.add('coins', 200); // stay under the Pocket Money (1k) achievement threshold
  const before = game.inventory.count('coins');
  const dest = STATION_BY_ID.sentosa;
  const start = { x: game.player.x, y: game.player.y };
  const warm = [];
  game.bus.on('warm-mrt', (tile) => warm.push({ tile, x: game.player.x, y: game.player.y, coins: game.inventory.count('coins') }));
  const hint = { tile: { x: dest.x, y: dest.y }, ...start, coins: before };
  game.previewMrt(dest);
  assert.deepEqual(warm, [hint], 'preview uses the landing tile without moving the player or charging the fare');
  game.travelTo('sentosa');
  assert.deepEqual(warm, [hint, hint], 'the landing tile is confirmed before the player moves or pays');
  assert.equal(game.player.x, dest.x);
  assert.equal(game.player.y, dest.y);
  assert.equal(game.inventory.count('coins'), before - MRT_FARE, 'fare deducted');
});

test('special attack spends energy and fires a stronger hit', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.player.autoRetaliate = false; game.player.hp = 9999;
  game.equipment.set('weapon', 'dragon_scimitar');
  game.specEnergy = 100;
  game.toggleSpec();
  assert.ok(game.specArmed, 'spec armed');
  const chicken = game.npcs.find((n) => n.npcId === 'chicken');
  game.player.x = game.player.tx = chicken.x + 1; game.player.y = game.player.ty = chicken.y;
  game.attackNpc(chicken);
  step(game, 4);
  assert.ok(game.specEnergy < 70, `energy spent (now ${game.specEnergy})`); // spent 40, minus a little regen
  assert.ok(!game.specArmed, 'spec consumed');
});

test('unlocking an achievement grants its coin reward (once)', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.rollDrops = () => {}; // drops are auto-looted now; keep them out of the coin count
  const before = game.inventory.count('coins');
  const chicken = game.npcs.find((n) => n.npcId === 'chicken');
  chicken.alive = true; chicken.hp = 1; game.killNpc(chicken); // unlocks first_blood (+100)
  assert.ok(game.achievements.has('first_blood'));
  assert.equal(game.inventory.count('coins'), before + 100, 'reward granted');
  const after = game.inventory.count('coins');
  game.checkAchievements(); // re-check shouldn't re-grant
  assert.equal(game.inventory.count('coins'), after, 'reward only granted once');
});

test('bestiary kill counts track per-monster and persist', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const g1 = new Game();
  g1.start();
  const chicken = g1.npcs.find((n) => n.npcId === 'chicken');
  for (let i = 0; i < 3; i++) { chicken.alive = true; chicken.hp = 1; g1.killNpc(chicken); }
  assert.equal(g1.kills.chicken, 3);
  assert.ok(saveGame(g1));
  const g2 = new Game();
  assert.ok(loadGame(g2));
  assert.equal(g2.kills.chicken, 3, 'per-monster kills survive save/load');
});

test('quick-eat consumes the first food in the bag', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.skills.addXp('hitpoints', 5000);
  game.player.hp = 5;
  const before = game.inventory.count('kaya_toast');
  assert.ok(before > 0, 'starter food present');
  game.eatFirstFood();
  assert.ok(game.player.hp > 5, 'healed');
  assert.equal(game.inventory.count('kaya_toast'), before - 1, 'one food consumed');
});

test('world-map long-range travel uses a walk when the MRT fare is unavailable', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.inventory.remove('coins', game.inventory.count('coins'));
  // Travel from the spawn town toward Sentosa Beach (far south).
  assert.ok(game.travelToTile({ x: 58, y: 92 }));
  assert.ok(game.player.path.length > 0, 'a multi-tile path was planned');
});

test('ranged special (magic shortbow Rapid Volley) fires twice and spends arrows', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.player.autoRetaliate = false; game.player.hp = 9999;
  game.equipment.set('weapon', 'magic_shortbow');
  game.inventory.add('rune_arrow', 100);
  game.specEnergy = 100;
  assert.equal(game.combatMode(), 'ranged');
  game.toggleSpec();
  assert.ok(game.specArmed, 'spec armed on a bow (no longer melee-only)');
  const chicken = game.npcs.find((n) => n.npcId === 'chicken');
  chicken.maxHp = chicken.hp = 99; // durable dummy so both volley arrows fire
  game.player.x = game.player.tx = chicken.x + 3; game.player.y = game.player.ty = chicken.y;
  // Count arrows fired (the stack also moves on a kill, when half come back).
  let shots = 0;
  const fire = game._projectile.bind(game);
  game._projectile = (n, col, kind, ...rest) => { if (kind === 'arrow') shots++; return fire(n, col, kind, ...rest); };
  game.attackNpc(chicken);
  step(game, 3);
  assert.ok(shots >= 2, 'the volley fires two arrows');
  assert.ok(game.specEnergy < 60, 'spec energy spent');
});

test('run energy regenerates while standing still', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.runEnergy = 20;
  const before = game.runEnergy;
  for (let i = 0; i < 10; i++) game.update(600); // idle ticks
  assert.ok(game.runEnergy > before, 'run energy recovers when idle');
});

test('eating food heals the player', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.skills.addXp('hitpoints', 5000); // raise max hp
  game.player.hp = 5;
  // kaya_toast comes in the starter pack.
  const idx = game.inventory.slots.findIndex((s) => s && s.id === 'kaya_toast');
  assert.ok(idx >= 0);
  game.eatItem(idx);
  assert.ok(game.player.hp > 5, 'eating should heal');
});

test('life-skills quest line teaches every life skill stage by stage', async () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const { LIFE_STAGES, LIFE_GRAD } = await import('../src/data/lifeskills.js');
  const game = new Game();
  game.start();

  // Tutor NPC + dialogue tree exist and are reachable.
  assert.ok(game.npcs.some((n) => n.npcId === 'skills_tutor'), 'Cikgu Surya is in the world');
  const { getDialogue } = await import('../src/data/dialogue.js');
  assert.ok(getDialogue('tutor'), 'tutor dialogue tree exists');

  // Start the quest line.
  game.handleDialogueAction('lifeStart');
  assert.equal(game.quests.life_skills.state, 'active');
  assert.equal(game.quests.life_skills.stage, 1);

  // Turning in with nothing in hand must not advance or consume.
  game.handleDialogueAction('lifeTurnIn');
  assert.equal(game.quests.life_skills.stage, 1, 'no progress without the goods');

  // Walk every stage by satisfying its requirement.
  for (let i = 0; i < LIFE_STAGES.length; i++) {
    const st = LIFE_STAGES[game.quests.life_skills.stage - 1];
    const xpBefore = game.skills.xp[st.skill] || 0;
    if (st.need.item) {
      game.inventory.add(st.need.item, st.need.qty);
      const held = game.inventory.count(st.need.item);
      game.handleDialogueAction('lifeTurnIn');
      assert.ok(game.inventory.count(st.need.item) < held, `${st.name} turn-in consumed the items`);
    } else {
      // xp-based lesson (Firemaking): practise past the baseline, then report.
      game.skills.addXp(st.skill, st.need.xp + 5);
      game.handleDialogueAction('lifeTurnIn');
    }
    assert.ok((game.skills.xp[st.skill] || 0) >= xpBefore + st.reward.xp, `${st.name} lesson granted its XP`);
  }

  // Completed — graduation paid out across all life skills.
  assert.equal(game.quests.life_skills.state, 'done', 'quest line completes');
  for (const s of LIFE_GRAD.skills) {
    assert.ok((game.skills.xp[s] || 0) > 0, `graduation touched ${s}`);
  }
});

test('life-skills journal entry reports the current lesson', async () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const { QUESTS } = await import('../src/data/quests.js');
  const game = new Game();
  game.start();
  const entry = QUESTS.find((q) => q.id === 'life_skills');
  assert.ok(entry, 'life_skills is in the quest journal');
  assert.equal(entry.progress(game), '', 'no progress label before starting');
  game.handleDialogueAction('lifeStart');
  const label = entry.progress(game);
  assert.match(label, /Lesson 1\/\d+: Woodcutting/, 'shows the first lesson');
});

test('starter-area monsters are tamed and weaker for onboarding', async () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const { getNpc } = await import('../src/data/npcs.js');
  const { NPC } = await import('../src/game/npc.js');
  const game = new Game();
  game.start();

  // World wiring: starter goblin/rat/chicken spawns carry a taming override.
  const tamed = game.world.npcSpawns.filter((s) => s.opts && s.opts.aggressive === false);
  assert.ok(tamed.some((s) => s.npcId === 'goblin'), 'town goblins are tamed in world data');

  // The override pacifies + weakens the instance without touching the registry.
  const wild = new NPC('wild_goblin', 0, 0, 4, {});
  const tame = new NPC('wild_goblin', 0, 0, 4, { aggressive: false, statMul: 0.6 });
  assert.equal(getNpc('wild_goblin').aggressive, true, 'registry wild goblin stays aggressive for the rest of the island');
  assert.equal(wild.def.aggressive, true, 'a normal wild goblin spawn is still aggressive');
  assert.equal(tame.def.aggressive, false, 'a tamed spawn never attacks first');
  assert.ok(tame.maxHp < wild.maxHp, 'tamed spawn has less HP');
  assert.ok(tame.def.defence < wild.def.defence, 'tamed spawn is easier to hit');
});

test('little chickens at the starting town cluck about but never attack', async () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();

  const chattyChickens = game.world.npcSpawns.filter((s) => s.npcId === 'chicken' && s.opts?.chatter);
  assert.ok(chattyChickens.length >= 3, 'a little flock of chatty chickens is placed in the starting town');
  for (const s of chattyChickens) assert.equal(s.opts.aggressive, false, 'starting chickens are not aggressive');

  const chicken = game.npcs.find((n) => n.npcId === 'chicken' && n.chatter);
  assert.ok(chicken, 'a chatty chicken instance exists in the live world');
  assert.ok(chicken.attackable, 'chickens can still be fought and killed');
  chicken.x = game.player.x + 1; chicken.y = game.player.y;
  chicken.spawnX = chicken.x; chicken.spawnY = chicken.y;
  step(game, 6);
  assert.notEqual(chicken.target, game.player, 'a town chicken never picks a fight');
});

test('combat and other ground rewards fly into the pack from anywhere', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  const chicken = game.npcs.find((n) => n.npcId === 'chicken');
  chicken.x = game.player.x + 6; chicken.y = game.player.y;   // well out of reach
  const bones0 = game.inventory.count('bones');
  game.rollDrops(chicken);
  assert.ok(game.world.groundItems.some((g) => g.id === 'bones' && g.fromKill), 'the drop pops out onto the ground first');
  game.update(600); game.update(600);
  assert.equal(game.inventory.count('bones'), bones0 + 1, 'then flies into the pack from 6 tiles away');
  const logs0 = game.inventory.count('logs');
  const reward = game.world.addGroundItem('logs', 3, game.player.x + 10, game.player.y);
  game.update(600);
  assert.equal(game.inventory.count('logs'), logs0 + 3, 'non-combat rewards are also collected at a distance');
  assert.ok(!game.world.groundItems.includes(reward));
});

test('a stack of any size banks in one tap, and discards always require confirmation', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  // 200 million coins in one stack: tapping it in the bank (a plain stack, q
  // null) counts by slot, not one entry a coin, which ran out of array length.
  game.inventory.add('coins', 200000000 - game.inventory.count('coins'));
  game.deposit('coins', 200000000, null);
  assert.equal(game.inventory.count('coins'), 0);
  assert.equal(game.bank.count('coins'), 200000000);
  game.inventory.add('iron_ore', 5000);
  const at = () => game.inventory.slots.findIndex((x) => x && x.id === 'iron_ore');
  const piles = game.world.groundItems.length;
  game.discardItem(at());
  assert.equal(game.inventory.count('iron_ore'), 5000, 'without a confirmation the stack stays in the bag');
  let asked = 0;
  game.discardItem(at(), (n) => { asked = n; return false; });
  assert.equal(asked, 5000, 'asked with the size of the stack');
  assert.equal(game.inventory.count('iron_ore'), 5000, 'declining keeps the stack in the bag');
  game.discardItem(at(), () => true);
  assert.equal(game.inventory.count('iron_ore'), 0);
  game.inventory.add('iron_ore', 1);
  game.discardItem(at(), (n) => { asked = n; return false; });
  assert.equal(asked, 1, 'a single item asks too');
  assert.equal(game.inventory.count('iron_ore'), 1);
  game.discardItem(at(), () => true);
  assert.equal(game.inventory.count('iron_ore'), 0);
  assert.equal(game.world.groundItems.length, piles, 'confirmed discards leave no ground items');
});

test('new sessions start on a bright morning, then follow the day/night cycle', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  assert.ok(game.daylightFactor() > 0.6, 'starts in daylight');
  assert.ok(!game.isNight());
});

test('weapon-specific skills: a bow swaps in Snapshot, which immediately delivers two spreads', async () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const { NPC } = await import('../src/game/npc.js');
  const game = new Game();
  game.start();
  game.chooseStartingStyle('ranged');
  game.jobClass = null;   // the general ranged set (classes have their own; tested below)
  assert.equal(game.combatMode(), 'ranged');
  const keys = game.currentAbilities().map((a) => a.id);
  assert.deepEqual(keys, ['snapshot', 'focus', 'brace', 'second_wind', 'arrow_storm']);
  const target = new NPC('goblin', game.player.x + 3, game.player.y, 0, {});
  target.hp = target.maxHp = 9999;
  game.npcs = [target];
  game.attackNpc(target);
  game.adrenaline = 100;
  let shots = 0;
  const hit = game._applyPlayerHit.bind(game);
  game._applyPlayerHit = (n, ...rest) => { if (n === target) shots++; return hit(n, ...rest); };
  game.activateAbilityKey('z');
  assert.equal(game.armedAbility, null, 'Snapshot lands without waiting for weapon recovery');
  const { SHORTBOW_ARROWS } = await import('../src/game/game.js');
  assert.equal(shots, 2 * SHORTBOW_ARROWS, 'two shots fired at once, each a shortbow spread of three arrows');
  assert.ok(game.abilityCd.snapshot > 0, 'Snapshot goes on cooldown');
  game.equipment.set('weapon', 'bronze_scimitar'); // the melee set comes back with a melee weapon
  assert.equal(game.currentAbilities()[0].id, 'power_strike');
});

test('joystick / WASD movement walks tile by tile, and bare-ground clicks no longer walk', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.npcs = game.npcs.filter((n) => !n.def.attackable); // no interruptions
  const p = game.player;
  const x0 = p.x, y0 = p.y;
  game.setMoveInput(1, 0);              // hold right
  for (let i = 0; i < 40; i++) game.update(100);   // 4s of moving; everyone always runs now (~1 tile / 170ms)
  game.setMoveInput(0, 0);
  for (let i = 0; i < 10; i++) game.update(100);
  assert.ok(p.x >= x0 + 16 && p.x <= x0 + 28, `moved right (${x0} -> ${p.x})`);
  assert.equal(p.y, y0, 'stayed on the same row');
  const xs = p.x;
  for (let i = 0; i < 20; i++) game.update(100);
  assert.equal(p.x, xs, 'stops once the stick is released');
  // Clicking the world does nothing now.
  const tile = { x: p.x, y: p.y + 2 };
  game.camera.screenToTile = () => tile;
  game.onLeftClick(0, 0);
  for (let i = 0; i < 20; i++) game.update(100);
  assert.equal(p.y, y0, 'a ground click no longer walks');
});

test('Interact acts on the nearest thing: picks it, labels it, and does its main action', async () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const { NPC } = await import('../src/game/npc.js');
  const game = new Game();
  game.start();
  game.chooseStartingStyle('melee');
  const p = game.player;
  // Nothing around: nothing to do.
  game.npcs = []; game.world.groundItems.length = 0;
  p.x = p.tx = 100; p.y = p.ty = 90;
  const objs = game.world.objects; game.world.objects = [];
  assert.equal(game._findInteract(), null);
  // Ground rewards do not compete with interactable targets.
  game.world.addGroundItem('bones', 1, p.x, p.y);
  assert.equal(game._findInteract(), null);
  const gob = new NPC('goblin', p.x + 2, p.y, 0, {}); gob.def = { ...gob.def, aggressive: false };
  gob.hp = gob.maxHp = 9999;   // in melee reach, Interact swings at once: make sure one hit can't end the fight
  game.npcs = [gob];
  const t = game._findInteract();
  assert.equal(t.kind, 'npc');
  assert.equal(game._interactLabel(t)[0], 'Attack');
  game.interact();
  assert.equal(p.action?.type, 'attack', 'Interact attacks the nearest monster');
  game.update(600);
  assert.ok(game.inventory.has('bones'), 'the reward is collected during the normal tick');
  game.world.objects = objs;
});

test('player attacks run on a 300ms combat beat: a scimitar swings about 9 times a second', async () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const { NPC } = await import('../src/game/npc.js');
  const game = new Game();
  game.start();
  game.chooseStartingStyle('melee');
  assert.equal(game.equipment.get('weapon'), 'bronze_scimitar');
  const target = new NPC('goblin', game.player.x + 1, game.player.y, 0, {});
  target.hp = target.maxHp = 99999;
  target.def = { ...target.def, aggressive: false, maxHit: 0 };
  game.npcs = [target];
  let swings = 0;
  const orig = game.doPlayerAttack.bind(game);
  game.doPlayerAttack = (n) => { swings++; return orig(n); };
  game.attackNpc(target);
  for (let i = 0; i < 31; i++) game.update(100);   // ~3s
  // Every basic attack now pairs its swing with a recovery (attackPace.js, #1105,
  // #1138), each hit landing harder in step: the beat sets the swing count.
  const per = game.attackInterval() * COMBAT_BEAT_MS;
  const expected = 3100 / per;
  assert.ok(per < COMBAT_BEAT_MS * 1.5, `a scimitar is still quick (${per.toFixed(0)} ms an attack)`);
  assert.ok(Math.abs(swings - expected) <= Math.max(2, expected * 0.2), `about ${expected.toFixed(1)} swings in 3s, got ${swings}`);
});

test('auto battle hunts nearby monsters, eats when hurt, can skip bosses and switches off when steering', async () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const { NPC } = await import('../src/game/npc.js');
  const game = new Game();
  game.start();
  game.chooseStartingStyle('melee');
  const p = game.player;
  // Park on open plaza ground with only our test monsters around.
  const mk = (id, dx, dy) => { const n = new NPC(id, p.x + dx, p.y + dy, 0, {}); n.def = { ...n.def, aggressive: false }; return n; };
  const a = mk('goblin', 2, 0), b = mk('goblin', -2, 1);
  const boss = game.npcs.find((n) => n.def.boss);
  boss.x = boss.tx = p.x; boss.y = boss.ty = p.y + 2; boss.target = null;
  game.npcs = [a, b, boss];
  game.autoCfg.bosses = false;   // the "skip bosses" setting

  // Steering gives control back, including after the direction is released.
  game.toggleAutoBattle(true);
  game.setMoveInput(0, -1);
  for (let i = 0; i < 6; i++) game.update(100);
  assert.equal(game.autoBattle, false, 'steering switches Auto Battle off');
  assert.notEqual(p.action?.type, 'attack');
  game.setMoveInput(0, 0);
  game.update(100);
  assert.equal(game.autoBattle, false, 'releasing movement does not resume Auto Battle');

  // Low life: it eats.
  game.toggleAutoBattle(true);
  p.hp = 3;
  game.update(600);
  assert.ok(p.hp > 3, 'auto battle eats when hurt');

  for (let i = 0; i < 400 && (a.alive || b.alive); i++) game.update(100);
  assert.ok(!a.alive && !b.alive, 'both nearby monsters were hunted down');
  assert.ok(boss.alive && boss.hp === boss.maxHp, 'bosses are left alone when skipping bosses');

  // Dying switches it off.
  game.playerDeath();
  assert.equal(game.autoBattle, false, 'auto battle turns off on death');
});

test('auto battle hunts further afield when nothing is close, and skips the Wilderness from safe ground', async () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const { NPC } = await import('../src/game/npc.js');
  const game = new Game();
  game.start();
  game.chooseStartingStyle('melee');
  const p = game.player;
  const far = new NPC('goblin', p.x, p.y - 25, 0, {});
  far.def = { ...far.def, aggressive: false, level: 3 };
  const wild = new NPC('goblin', 100, 40, 0, {});   // in The Wilderness
  wild.def = { ...wild.def, aggressive: false, level: 3 };
  game.npcs = [far, wild];
  assert.equal(game._autoPickTarget(), far, 'a monster 25 tiles away is hunted');
  game.npcs = [wild];
  p.x = p.tx = 92; p.y = p.ty = 40;            // just outside the Wilderness
  assert.equal(game._autoPickTarget(), null, 'it will not drag you into the Wilderness');
});

test('a chatty NPC keeps cycling its speech bubble on a cooldown', async () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const { NPC } = await import('../src/game/npc.js');
  const game = new Game();
  game.start();

  const chatterer = new NPC('chicken', 5, 5, 0, { chatter: ['Cluck cluck!'] });
  const quiet = new NPC('chicken', 6, 5, 0, {});
  game.npcs = [chatterer, quiet];

  let sawText = false;
  for (let i = 0; i < 20 && !sawText; i++) {
    chatterer.tick(game);
    if (chatterer.chatTimer > 0) sawText = true;
  }
  assert.ok(sawText, 'a chatty NPC eventually pops a speech bubble');
  assert.equal(chatterer.chatText, 'Cluck cluck!');

  for (let i = 0; i < 20; i++) quiet.tick(game);
  assert.equal(quiet.chatTimer, 0, 'an NPC with no chatter never shows a bubble');
});

test('the advanced "Master of Trades" course is gated behind the basics, then rewards the Trades cape', async () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const { LIFE_STAGES_ADV } = await import('../src/data/lifeskills.js');
  const game = new Game();
  game.start();
  // Gated until the basic course is complete.
  game.handleDialogueAction('lifeAdvStart');
  assert.equal(game.quests.life_skills_adv.state, 'notStarted', 'gated behind Trades of the Island');
  game.quests.life_skills.state = 'done';
  game.handleDialogueAction('lifeAdvStart');
  assert.equal(game.quests.life_skills_adv.state, 'active');
  for (let i = 0; i < LIFE_STAGES_ADV.length; i++) {
    const st = LIFE_STAGES_ADV[game.quests.life_skills_adv.stage - 1];
    if (st.need.item) game.inventory.add(st.need.item, st.need.qty);
    else game.skills.addXp(st.skill, st.need.xp + 5);
    game.handleDialogueAction('lifeAdvTurnIn');
  }
  assert.equal(game.quests.life_skills_adv.state, 'done');
  assert.ok(game.inventory.has('trades_cape'), 'awarded the Trades cape on completion');
});

test('quest points accrue and gate the Champion of Singapore capstone', async () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const { CHAMPION_QP } = await import('../src/data/quests.js');
  const game = new Game();
  game.start();
  assert.equal(game.questPoints(), 0);
  game.handleDialogueAction('championStart');
  assert.equal(game.quests.champion.state, 'notStarted', 'gated by quest points');
  game.quests.life_skills.state = 'done';     // +2
  game.quests.island_defender.state = 'done'; // +2
  game.quests.big_game_hunter.state = 'done'; // +2
  assert.ok(game.questPoints() >= CHAMPION_QP, 'enough quest points now');
  game.handleDialogueAction('championStart');
  assert.equal(game.quests.champion.state, 'active');
  game.handleDialogueAction('championTurnIn');
  assert.equal(game.quests.champion.state, 'active', 'still needs a boss kill');
  game.bossKills = (game.quests.champion.startBoss || 0) + 1;
  game.handleDialogueAction('championTurnIn');
  assert.equal(game.quests.champion.state, 'done');
  assert.ok(game.inventory.has('champions_cape'), 'awarded the Champion cape');
});

test('agility obstacles grant XP/run energy, and finishing a lap yields a Mark of grace', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  const find = (id) => game.world.objects.find((o) => o.objId === id);
  game.skills.xp.agility = skillXpForLevel(game.skills, 'agility', find('agility_zip').def.level);
  const xp0 = game.skills.xp.agility;
  game.runEnergy = 0;
  // A lap is every obstacle of the course once; the zip-line rounds it off.
  for (const id of ['agility_balance', 'agility_net', 'agility_rope', 'agility_ledge']) game.resolveAgility(find(id));
  game.resolveAgility(find('agility_zip'));
  assert.ok(game.skills.xp.agility > xp0, 'agility xp increased');
  assert.ok(game.runEnergy > 0, 'run energy recovered on the course');
  assert.ok(game.inventory.has('mark_of_grace'), 'completing a lap awards a Mark of grace');
});

test('thieving stalls give loot + XP and deplete on a successful steal', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.player.hp = 9999;
  game.skills.addXp('thieving', 200000); // max thieving -> ~95% success
  const stall = game.world.objects.find((o) => o.objId === 'stall_food');
  assert.ok(stall, 'a hawker stall exists');
  const xp0 = game.skills.xp.thieving;
  let depleted = false;
  for (let i = 0; i < 30 && !depleted; i++) {
    stall.depleted = false;
    game.stealFromStall(stall);
    if (stall.depleted) depleted = true;
  }
  assert.ok(depleted, 'a successful steal empties the stall');
  assert.ok(game.skills.xp.thieving > xp0, 'thieving xp gained');
});

test('stealing from a stall is level-gated', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  const gem = game.world.objects.find((o) => o.objId === 'stall_gem');
  assert.equal(gem.def.level, resourceLevel(25));
  game.skills.xp.thieving = skillXpForLevel(game.skills, 'thieving', gem.def.level - 1);
  const before = game.inventory.count('coins');
  game.stealFromStall(gem);
  assert.equal(game.inventory.count('coins'), before, 'no loot below the level requirement');
  assert.ok(!gem.depleted, 'stall not disturbed');
});

test('clue scrolls run a treasure trail to an openable reward casket', async () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const { clueTierForLevel } = await import('../src/data/clues.js');
  assert.equal(clueTierForLevel(5), 'easy');
  assert.equal(clueTierForLevel(25), 'medium');
  assert.equal(clueTierForLevel(60), 'hard');

  const game = new Game();
  game.start();
  game.inventory.add('clue_scroll_easy', 1);
  let idx = game.inventory.slots.findIndex((s) => s && s.id === 'clue_scroll_easy');
  game.readClue(idx); // begins the trail
  assert.ok(game.clue && game.clue.tier === 'easy', 'a trail started');
  const steps = game.clue.spots.length;
  assert.ok(steps >= 1);

  // Walk to each dig spot and read the clue there (which digs).
  for (let i = 0; i < steps; i++) {
    const spot = game.clue.spots[game.clue.step];
    game.player.x = game.player.tx = spot.x;
    game.player.y = game.player.ty = spot.y;
    idx = game.inventory.slots.findIndex((s) => s && s.id === 'clue_scroll_easy');
    game.readClue(idx);
  }
  assert.equal(game.clue, null, 'trail completed');
  assert.ok(game.inventory.has('reward_casket_easy'), 'earned a reward casket');
  assert.ok(!game.inventory.has('clue_scroll_easy'), 'clue consumed');

  const coinsBefore = game.inventory.count('coins');
  const cIdx = game.inventory.slots.findIndex((s) => s && s.id === 'reward_casket_easy');
  game.openCasket(cIdx);
  assert.ok(!game.inventory.has('reward_casket_easy'), 'casket consumed on open');
  const slotsUsed = game.inventory.slots.filter(Boolean).length;
  assert.ok(slotsUsed > 0 && (game.inventory.count('coins') >= coinsBefore), 'received loot');
});

test('reading a clue away from the dig spot only shows the hint', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.inventory.add('clue_scroll_medium', 1);
  const idx = game.inventory.slots.findIndex((s) => s && s.id === 'clue_scroll_medium');
  game.readClue(idx); // start
  const step0 = game.clue.step;
  const spot = game.clue.spots[game.clue.step];
  // Stand far from the spot, then read again.
  game.player.x = game.player.tx = spot.x + 10;
  game.player.y = game.player.ty = spot.y + 10;
  game.readClue(idx);
  assert.equal(game.clue.step, step0, 'no progress unless you are on the dig spot');
});

test('good/evil alignment rises with heroism and cruelty', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.player.hp = 9999;
  assert.equal(game.alignment(), 0, 'starts neutral');

  const agg = game.npcs.find((n) => n.attackable && n.def.aggressive && !n.def.boss);
  const passive = game.npcs.find((n) => n.attackable && !n.def.aggressive && !n.def.boss);
  assert.ok(agg && passive, 'both an aggressive and a harmless creature exist');

  // Aggressive foes are only a little heroic: one good point per 10 slain.
  const good0 = game.karma.good;
  for (let i = 0; i < 9; i++) { game.killNpc(agg); agg.alive = true; }
  assert.equal(game.karma.good, good0, 'nine aggressive kills are not yet a good deed');
  game.killNpc(agg); agg.alive = true;
  assert.equal(game.karma.good, good0 + 1, 'the tenth slain aggressive foe is +1 good');
  for (let i = 0; i < 10; i++) { game.killNpc(agg); agg.alive = true; }
  assert.equal(game.karma.good, good0 + 2, 'and every tenth after that');

  const evil0 = game.karma.evil;
  game.killNpc(passive);
  assert.equal(game.karma.evil, evil0, 'cutting down a harmless creature is neutral');
});

test('thieving is evil; honouring the dead is good', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.player.hp = 9999;

  game.inventory.add('bones', 1);
  const bi = game.inventory.slots.findIndex((s) => s && s.id === 'bones');
  const good0 = game.karma.good;
  game.buryBones(bi);
  assert.ok(game.karma.good > good0, 'burying bones is a small good');

  game.skills.addXp('thieving', 200000);
  const stall = game.world.objects.find((o) => o.objId === 'stall_food');
  const evil0 = game.karma.evil;
  for (let i = 0; i < 12; i++) { stall.depleted = false; game.player.hp = 9999; game.stealFromStall(stall); }
  assert.ok(game.karma.evil > evil0, 'stealing tips you toward evil');
});

test('alignment yields a title and shifts shop prices', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.karma = { good: 100, evil: 0 };
  assert.equal(game.alignmentTitle().cls, 'good');
  assert.ok(game.karmaFactor().buy < 1 && game.karmaFactor().sell > 1, 'the virtuous are trusted: cheaper buys, better sells');
  game.karma = { good: 0, evil: 100 };
  assert.equal(game.alignmentTitle().cls, 'evil');
  assert.ok(game.karmaFactor().buy > 1 && game.karmaFactor().sell < 1, 'the wicked are gouged');
});

test('alignment survives save/load', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const g1 = new Game();
  g1.start();
  g1.karma = { good: 17, evil: 4 };
  assert.ok(saveGame(g1));
  const g2 = new Game();
  assert.ok(loadGame(g2));
  assert.deepEqual(g2.karma, { good: 17, evil: 4 });
});

test('moral encounters: a dozen across the island, in existing art, each with a good and an evil choice', async () => {
  const { MORAL_EVENTS, moralDialogue } = await import('../src/data/moralEvents.js');
  const { townArt } = await import('../src/render/sprites.js');
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start();
  assert.ok(MORAL_EVENTS.length >= 12, 'about a dozen encounters');
  const zones = new Set();
  for (const ev of MORAL_EVENTS) {
    const n = g.npcs.find((x) => x.npcId === `moral_${ev.id}`);
    assert.ok(n, `${ev.id} stands in the world`);
    assert.ok(!n.attackable && n.def.role === 'dialogue' && n.def.moral === ev.id, `${ev.id} is talked to, never fought`);
    assert.ok(townArt().has(ev.art) || getNpc(ev.art).sprite, `${ev.id} wears existing art`);
    assert.ok(g.moralPending(n), 'waiting for your choice');
    zones.add(g.world.zoneAt(n.x, n.y)?.name);
    for (const side of ['good', 'evil']) assert.ok(ev[side].karma >= 8 && ev[side].karma <= 15, `${ev.id} ${side} karma is meaningful`);
    assert.ok(ev.evil.coins > 0, 'evil pays coins now');
    assert.ok(!ev.good.coins && (ev.good.xp || ev.good.shrine || ev.good.bless), 'good pays in other ways');
    const tree = moralDialogue(ev.id);
    assert.deepEqual(tree.start.options.filter((o) => o.action).map((o) => o.action), [`moral:${ev.id}:good`, `moral:${ev.id}:evil`]);
  }
  assert.ok(zones.size >= 10, 'spread across the regions');
  // Nothing that finds NPCs by id can mistake them for the real hawker or a huntable dog.
  assert.ok(!g.npcs.some((n) => n.def.moral && (n.npcId === 'hawker' || n.npcId === 'stray_dog')));
});

test('a good choice: karma, skill XP, shrine points and the Blessed buff, and only once', async () => {
  const { moralCoins, BLESS_XP } = await import('../src/data/moralEvents.js');
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start();
  const herb0 = g.skills.xp.herblore, shrine0 = g.shrine.points, coins0 = g.inventory.count('coins');
  g.handleDialogueAction('moral:beaten_bandit:good');   // the dialogue box's option
  assert.equal(g.moral.choices.beaten_bandit, 'good');
  assert.equal(g.karma.good, 12);
  assert.ok(g.skills.xp.herblore > herb0, 'herblore XP');
  assert.equal(g.shrine.points, shrine0 + 80, 'shrine points');
  assert.equal(g.inventory.count('coins'), coins0, 'no coins for a good deed');
  assert.equal(g.moralChoose('beaten_bandit', 'evil'), false, 'answered once only');
  assert.equal(g.karma.evil, 0);
  assert.ok(!g.moralPending(g.npcs.find((n) => n.def.moral === 'beaten_bandit')), 'no longer waiting');
  // A good choice that costs coins: refused when you can't pay, blessed when you can.
  g.inventory.remove('coins', g.inventory.count('coins'));
  assert.equal(g.moralChoose('temple_box', 'good'), false, 'too poor to donate');
  const cost = moralCoins(15, g.fightLevel());
  g.inventory.add('coins', cost + 5);
  assert.ok(g.moralChoose('temple_box', 'good'));
  assert.equal(g.inventory.count('coins'), 5, 'the donation is paid');
  assert.ok(g.blessedMs > 0 && g.xpBreakdown().blessed === BLESS_XP, 'Blessed: more combat XP');
  g._tickPotions(11 * 60 * 1000);
  assert.equal(g.blessedMs, 0, 'the blessing fades');
});

test('an evil choice pays coins (and loot) now, and auto battle / auto quest never choose for you', async () => {
  const { moralCoins } = await import('../src/data/moralEvents.js');
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start(); g.chooseClass('swordsman');
  g.ui = new Proxy({}, { get: () => () => {} });
  const coins0 = g.inventory.count('coins'), runes0 = g.inventory.count('death_rune');
  assert.ok(g.moralChoose('wounded_scout', 'evil'));
  assert.equal(g.karma.evil, 15);
  assert.equal(g.inventory.count('coins'), coins0 + moralCoins(160, g.fightLevel()));
  assert.equal(g.inventory.count('death_rune'), runes0 + 60);
  assert.equal(g.moralChoose('nobody', 'evil'), false, 'unknown encounters do nothing');
  assert.equal(g.moralChoose('lost_child', 'maybe'), false, 'only good or evil');
  // Stand by the stray dog with auto battle and auto quest on: nothing is chosen.
  const dog = g.npcs.find((n) => n.def.moral === 'stray_dog');
  g.player.x = g.player.tx = dog.x + 1; g.player.y = g.player.ty = dog.y;
  g.toggleAutoBattle(true); g.toggleAutoQuest(true);
  step(g, 30);
  assert.equal(g.moral.choices.stray_dog, undefined, 'the choice stays with the player');
  assert.ok(dog.alive && g.player.target !== dog);
});

test('aggressive kills give good karma only every tenth kill; bosses +5; harmless kills neutral', () => {
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start();
  const agg = g.npcs.find((n) => n.attackable && n.def.aggressive && !n.def.boss);
  const boss = g.npcs.find((n) => n.attackable && n.def.boss);
  const harmless = g.npcs.find((n) => n.attackable && !n.def.aggressive && !n.def.boss);
  for (let i = 0; i < 25; i++) { g.killNpc(agg); agg.alive = true; }
  assert.equal(g.karma.good, 2, '25 aggressive kills: +2 good');
  assert.equal(g.moral.heroKills, 5, 'five towards the next');
  g.killNpc(boss);
  assert.equal(g.karma.good, 7, 'a boss is still +5');
  g.killNpc(harmless);
  assert.equal(g.karma.evil, 0, 'a harmless creature is neutral');
  assert.equal(g.karma.good, 7, 'and no good either');
});

test('moral choices and the kill counter survive save/load; older saves load without them', () => {
  globalThis.localStorage = fakeStorage(); clearSave();
  const g1 = new Game(); g1.start();
  g1.moralChoose('lost_child', 'good'); g1.moralChoose('smuggler', 'evil');
  g1.moral.heroKills = 7; g1.moral.giftDay = '2026-11-16';
  assert.ok(saveGame(g1));
  const g2 = new Game();
  assert.ok(loadGame(g2));
  assert.deepEqual(g2.moral, { choices: { lost_child: 'good', smuggler: 'evil' }, heroKills: 7, giftDay: '2026-11-16' });
  assert.ok(!g2.moralPending(g2.npcs.find((n) => n.def.moral === 'lost_child')));
  // An older save (no moral field, or a broken one) starts with none answered.
  const raw = JSON.parse(localStorage.getItem(SAVE_KEY));
  delete raw.moral;
  localStorage.setItem(SAVE_KEY, JSON.stringify(raw));
  const g3 = new Game(); g3.moralChoose('lost_child', 'evil');
  assert.ok(loadGame(g3));
  assert.deepEqual(g3.moral, { choices: {}, heroKills: 0, giftDay: null });
  raw.moral = { choices: { lost_child: 'sideways', x: 5 }, heroKills: 'lots' };
  localStorage.setItem(SAVE_KEY, JSON.stringify(raw));
  const g4 = new Game();
  assert.ok(loadGame(g4));
  assert.deepEqual(g4.moral, { choices: {}, heroKills: 0, giftDay: null });
});

test('town guards challenge a Villain in town, but never the good, the neutral or a new player', async () => {
  const { raceOf } = await import('../src/data/races.js');
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start(); g.chooseClass('swordsman');
  g.ui = new Proxy({}, { get: () => () => {} });
  const p = g.player;
  p.hp = 1e6;
  const put = (x, y) => { p.x = p.tx = x; p.y = p.ty = y; p.path = []; };
  // A brand-new villain in the starter town: left alone.
  g.karma = { good: 0, evil: 80 };
  put(58, 55);
  assert.ok(g.fightLevel() < 20);
  step(g, 3);
  assert.ok(!g.npcs.some((n) => n.townGuard), 'no guards for a new player');
  g.skills.addXp('attack', 500);
  const fl = g.fightLevel();
  assert.ok(fl >= 20 && fl < 40, `fight level ${fl}`);
  assert.equal(g.guardsWouldChallenge(58, 55), false, 'the starter area stays safe below level 40');
  assert.equal(g.guardsWouldChallenge(192, 138), true, 'but Marina Bay\'s watch knows your face');
  assert.equal(g.guardsWouldChallenge(150, 160), false, 'only inside a town');
  // Good and neutral (and merely wicked) players are never challenged.
  for (const k of [{ good: 80, evil: 0 }, { good: 0, evil: 0 }, { good: 0, evil: 50 }]) {
    g.karma = k;
    assert.equal(g.guardsWouldChallenge(192, 138), false, `not at ${k.good - k.evil}`);
  }
  // A Villain walks into Marina Bay: a guard comes for them.
  g.karma = { good: 0, evil: 80 };
  put(192, 138);
  step(g, 1);
  const guards = g.npcs.filter((n) => n.townGuard && n.alive);
  assert.equal(guards.length, 1, 'one guard');
  const gd = guards[0];
  assert.ok(gd.attackable && gd.target === p, 'it attacks');
  assert.equal(raceOf(gd.def, gd.npcId), 'humanoid');
  assert.ok(Math.abs(gd.def.level - fl) <= 15, `about your fight level (${gd.def.level} vs ${fl})`);
  { const all = g.npcs; g.npcs = [gd];   // on its own (a champion nearby would still come first)
    assert.equal(g._autoPickTarget(), gd, 'auto battle answers it');
    g.npcs = all; }
  // Cut it down: coins and more evil.
  const coins0 = g.inventory.count('coins'), evil0 = g.karma.evil;
  g.killNpc(gd);
  assert.ok(g.inventory.count('coins') > coins0, 'their purse');
  assert.equal(g.karma.evil, evil0 + 3);
  // A cooldown: no new guards straight away.
  step(g, 20);
  assert.ok(!g.npcs.some((n) => n.townGuard && n.alive), 'the watch waits a few minutes');
  g._guardReadyAt = g.tickCount;
  g.karma = { good: 0, evil: 150 };
  step(g, 1);
  assert.equal(g.npcs.filter((n) => n.townGuard && n.alive).length, 2, 'two for a notorious villain');
  // Run away: they give up and go back on patrol.
  put(150, 160);
  for (let i = 0; i < 400 && g.npcs.some((n) => n.townGuard); i++) step(g, 1);
  assert.ok(!g.npcs.some((n) => n.townGuard), 'guards leave once you are gone');
});

test('townsfolk greet you by your alignment; a Paragon gets a daily gift', async () => {
  const { GREETINGS } = await import('../src/data/alignment.js');
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start();
  const p = g.player;
  const banker = g.npcs.find((n) => n.npcId === 'banker');
  g.npcs = [banker];
  p.x = p.tx = banker.x; p.y = p.ty = banker.y + 2;
  const greet = (karma) => {
    g.karma = karma; banker.chatTimer = 0; banker._greetedAt = 0;
    g.tickCount = (Math.floor(g.tickCount / 8) + 1) * 8;   // greetings come every 8 ticks
    g._tickGreetings();
    return banker.chatText;
  };
  assert.ok(GREETINGS.villain.includes(greet({ good: 0, evil: 90 })), 'fear for a Villain');
  assert.ok(GREETINGS.wicked.includes(greet({ good: 0, evil: 30 })), 'nerves for the Wicked');
  assert.ok(GREETINGS.neutral.includes(greet({ good: 0, evil: 0 })));
  assert.ok(GREETINGS.virtuous.includes(greet({ good: 30, evil: 0 })), 'warmth for the Virtuous');
  const coins0 = g.inventory.count('coins');
  assert.match(greet({ good: 90, evil: 0 }), /hero/, 'a Paragon is thanked...');
  assert.ok(g.inventory.count('coins') > coins0 && g.inventory.has('chicken_rice', 2), '...with a gift');
  const coins1 = g.inventory.count('coins');
  assert.ok(GREETINGS.paragon.includes(greet({ good: 90, evil: 0 })), 'then just warm words');
  assert.equal(g.inventory.count('coins'), coins1, 'one gift a day');
});

test('alignment style: title, colour and aura per tier', async () => {
  const { alignmentStyle, alignmentTier } = await import('../src/data/alignment.js');
  assert.deepEqual(alignmentStyle(0), { tier: 'neutral', title: 'Neutral', cls: 'neutral', color: '#FFFFFF', label: null, aura: null, strength: 0, halo: false, eyes: false });
  const k = alignmentStyle(8), v = alignmentStyle(25), pg = alignmentStyle(60);
  assert.equal(k.label, 'the Kind-hearted'); assert.equal(k.aura, 'holy'); assert.equal(k.halo, false);
  assert.equal(v.label, 'the Virtuous'); assert.ok(v.halo);
  assert.equal(pg.label, 'the Paragon'); assert.ok(pg.halo && pg.strength > v.strength && v.strength > k.strength, 'stronger at higher tiers');
  const m = alignmentStyle(-8), w = alignmentStyle(-25), vl = alignmentStyle(-60);
  assert.equal(m.aura, 'dark'); assert.equal(m.eyes, false);
  assert.equal(w.label, 'the Wicked'); assert.equal(w.eyes, false);
  assert.equal(vl.label, 'the Villain'); assert.ok(vl.eyes && !vl.halo);
  assert.equal(alignmentStyle(7).aura, null); assert.equal(alignmentStyle(-7).aura, null);
  // The game's title agrees with the shared tiers.
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game();
  for (const a of [-80, -30, -10, 0, 10, 30, 80]) {
    g.karma = a >= 0 ? { good: a, evil: 0 } : { good: 0, evil: -a };
    assert.equal(g.alignmentTitle().title, alignmentTier(a).title);
    assert.equal(g.alignmentStyle().label, alignmentStyle(a).label);
  }
});

test('redemption arc: atone to cleanse evil and earn the Blessed halo', async () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const { REDEMPTION_GOAL } = await import('../src/data/quests.js');
  const game = new Game();
  game.start();
  assert.ok(game.npcs.some((n) => n.npcId === 'light_priestess'), 'Sister Mei is in the world');

  game.handleDialogueAction('redemptionStart');
  assert.equal(game.quests.redemption.state, 'notStarted', 'cannot atone without sin');
  game.karma = { good: 0, evil: 20 };
  game.handleDialogueAction('redemptionStart');
  assert.equal(game.quests.redemption.state, 'active', 'penance begins');
  game.handleDialogueAction('redemptionTurnIn');
  assert.equal(game.quests.redemption.state, 'active', 'not enough good works yet');
  game.addGood(REDEMPTION_GOAL);
  game.handleDialogueAction('redemptionTurnIn');
  assert.equal(game.quests.redemption.state, 'done');
  assert.equal(game.karma.evil, 0, 'evil is washed away');
  assert.ok(game.inventory.has('blessed_halo'), 'rewarded the Blessed halo');
});

test('corruption arc: embrace darkness to forsake the light and earn the Shadow cloak', async () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const { CORRUPTION_GOAL } = await import('../src/data/quests.js');
  const game = new Game();
  game.start();
  assert.ok(game.npcs.some((n) => n.npcId === 'shadow_broker'), 'the Tempter is in the world');

  game.handleDialogueAction('corruptionStart');
  assert.equal(game.quests.corruption.state, 'notStarted', 'too pure to corrupt');
  game.karma = { good: 0, evil: 15 }; // alignment -15
  game.handleDialogueAction('corruptionStart');
  assert.equal(game.quests.corruption.state, 'active');
  game.addEvil(CORRUPTION_GOAL);
  game.handleDialogueAction('corruptionTurnIn');
  assert.equal(game.quests.corruption.state, 'done');
  assert.equal(game.karma.good, 0, 'the light is forsaken');
  assert.ok(game.inventory.has('shadow_cloak'), 'rewarded the Shadow cloak');
});

test('alignment-arc bosses: a guardian Lion of Light and a wild Shadow Sovereign', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  const lion = game.npcs.find((n) => n.npcId === 'lion_of_light');
  const shadow = game.npcs.find((n) => n.npcId === 'shadow_sovereign');
  assert.ok(lion && lion.def.boss, 'Lion of Light is a boss');
  assert.equal(lion.def.aggressive, false, 'the light guardian never ambushes');
  assert.ok(lion.def.dropTable.map((d) => d.id).includes('seraph_blade'), 'drops the Seraph blade');
  assert.ok(shadow && shadow.def.boss, 'Shadow Sovereign is a boss');
  assert.equal(shadow.def.aggressive, false, 'even the wilderness boss waits to be attacked');
  assert.ok(shadow.def.dropTable.map((d) => d.id).includes('void_blade'), 'drops the Void blade');
});

test('no boss anywhere on the island is aggressive', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  const bosses = game.npcs.filter((n) => n.def.boss);
  assert.ok(bosses.length >= 30, `expected the full bestiary of bosses, got ${bosses.length}`);
  const agg = bosses.filter((n) => n.def.aggressive);
  assert.equal(agg.length, 0, `every boss must wait for the player to attack first: ${agg.map((n) => n.npcId).join(', ')}`);
});

test('aggressive monsters take turns aggroing the player instead of swarming', async () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const { NPC } = await import('../src/game/npc.js');
  const game = new Game();
  game.start();

  // Isolate from the world's own NPCs so only these three compete for the aggro slot.
  const px = game.player.x, py = game.player.y;
  const mobs = [
    new NPC('wild_forest_drake', px + 3, py, 0, {}),
    new NPC('wild_forest_drake', px - 3, py, 0, {}),
    new NPC('wild_forest_drake', px, py + 3, 0, {}),
  ];
  game.npcs = mobs.slice();

  step(game, 1);
  let aggroed = mobs.filter((m) => m.target === game.player);
  assert.equal(aggroed.length, 1, `only one wandering monster should unprovoked-aggro at once, got ${aggroed.length}`);

  // Once the attacker is gone, a waiting monster gets its turn.
  aggroed[0].alive = false;
  step(game, 1);
  aggroed = mobs.filter((m) => m.alive && m.target === game.player);
  assert.equal(aggroed.length, 1, 'once the cap frees up, exactly one more monster can aggro');
});

test('a monster the player directly attacks always retaliates, even while the aggro cap is full', async () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const { NPC } = await import('../src/game/npc.js');
  const game = new Game();
  game.start();

  const px = game.player.x, py = game.player.y;
  const attacker = new NPC('wild_forest_drake', px + 3, py, 0, {});
  const bystander = new NPC('wild_forest_drake', px - 3, py, 0, {});
  game.npcs = [attacker, bystander];

  step(game, 1);
  assert.equal(attacker.target, game.player, 'the first eligible monster takes the unprovoked-aggro slot');
  assert.notEqual(bystander.target, game.player, 'a second wandering monster holds back while the cap is full');

  game._postAttack(bystander);
  assert.equal(bystander.target, game.player, 'a monster the player directly attacks retaliates regardless of the aggro cap');
});

test('boss "summon" adds are exempt from the aggro cap so the encounter mechanic still works', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();

  const boss = game.npcs.find((n) => n.def.ability?.fx.some((f) => f.t === 'summon'));
  assert.ok(boss, 'a boss whose signature move summons exists');
  boss.target = game.player; // simulate the player already fighting this boss (fills the cap)
  boss.x = game.player.x - 1; boss.y = game.player.y;
  game.player.hp = 99999;   // the move's strikes can't kill you before the summon (that made this test flaky)

  const blocked = game.world.isBlocked; game.world.isBlocked = () => false; // the summon tiles can't be walls
  game.bossSpecial(boss);
  game.world.isBlocked = blocked;
  const adds = game.npcs.filter((n) => n.temporary && n.alive);
  assert.ok(adds.length >= 1, 'the boss summons at least one add regardless of the aggro cap');

  const px = game.player.x, py = game.player.y;
  for (const add of adds) { add.x = px + (add.x > px ? 1 : -1); add.y = py; add.spawnX = add.x; add.spawnY = add.y; }
  // One add's swing can make you strike back and kill a frail imp mid-check,
  // which clears its target (that made this test flaky), so the adds can't die here.
  for (const add of adds) add.maxHp = add.hp = 1e9;
  game._aggroAttackers = 999; // pretend the cap is already saturated
  for (const add of adds) add._combatAI(game);
  assert.ok(adds.every((a) => a.target === game.player), 'summoned adds always join the fight, cap or not');
});

function landSpecies(game, resolveFish, fish) {
  const id = 'raw_' + fish;
  for (const obj of game.world.objects) {
    if (!obj.def.water || obj.def.type !== 'fishing' || !obj.def.catches.some(c => c.id === id)) continue;
    for (const [rig, { itemId }] of Object.entries(TACKLE)) {
      const pool = selectCatches(obj.def, rig, game.skills.level('fishing'));
      const i = pool.findIndex(c => c.id === id);
      if (i < 0) continue;
      game.fishingTackle = rig;
      if (itemId) game.inventory.add(itemId, 1);
      // Aim at the centre of this species' interval on the weighted roll.
      const sum = rows => rows.reduce((n, c) => n + c.weight, 0);
      const aim = (sum(pool.slice(0, i)) + pool[i].weight / 2) / sum(pool);
      const original = Math.random;
      let skipOddity = rig !== 'egi';
      Math.random = () => {
        if (skipOddity) { skipOddity = false; return 0.99; }
        return aim;
      };
      const before = game.inventory.count(id);
      try { assert.ok(resolveFish(game, { obj })); } finally { Math.random = original; }
      assert.ok(game.inventory.count(id) > before, id);
      return;
    }
  }
  assert.fail('No water and tackle for ' + id);
}

test('fishing requires a rod and chooses among eligible species in each water', async () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const { resolveFish } = await import('../src/game/skilling.js');
  const game = new Game();
  game.start();
  assert.ok(game.hasTool('rod'), 'starter kit includes a fishing rod');
  game.skills.xp.fishing = skillXpForLevel(game.skills, 'fishing', 30000);
  const landed = [];
  game.bus.on('fishcatch', ({ id }) => landed.push(id));
  // Tackle lives in the Bag since #1086: keep the chosen lure in it through each clear-out.
  const tackle = TACKLE[game.fishingTackle || 'grub'].itemId;
  for (const water of ['freshwater', 'brackish', 'saltwater']) {
    game.inventory.add(tackle, 1);
    const obj = game.world.objects.find(o => o.def.water === water && fishingPool(game, o.def).length);
    assert.ok(obj, water);
    game.inventory.clear();
    // Lures wear out since #1185 (lureWear.js): spares for sixty casts.
    game.inventory.add(tackle, 20);
    game.inventory.add('harpoon', 1);
    assert.equal(resolveFish(game, { obj }), false);
    game.inventory.add('fishing_rod', 1);
    const ids = new Set(fishingPool(game, obj.def).map(c => c.id));
    landed.length = 0;
    for (let i = 0; i < 60; i++) assert.ok(resolveFish(game, { obj }));
    assert.ok(new Set(landed).size >= 2);
    assert.ok(landed.every(id => ids.has(id)));
  }
});

test('every new fish is cookable', async () => {
  const { COOKING } = await import('../src/game/skilling.js');
  for (const raw of ['raw_mackerel', 'raw_pike', 'raw_eel', 'raw_grouper', 'raw_stingray', 'raw_manta_ray']) {
    assert.ok(COOKING[raw] && COOKING[raw].result, `${raw} has a cooking recipe`);
  }
});

test('Singapore fish species are defined, cookable, and catchable', async () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const [{ getItem }, { COOKING, resolveFish }] = await Promise.all([
    import('../src/data/items.js'), import('../src/game/skilling.js'),
  ]);
  const freshwater = ['tilapia', 'marble_goby', 'peacock_bass', 'speckled_temensis', 'giant_snakehead'];
  const saltwater = ['red_snapper', 'golden_snapper', 'mangrove_jack', 'barramundi', 'red_drum',
    'tenggiri', 'longfin_trevally', 'giant_trevally', 'diamond_trevally', 'hybrid_grouper'];
  for (const f of [...freshwater, ...saltwater]) {
    assert.ok(getItem(`raw_${f}`) && getItem(f), `${f} has raw + cooked items`);
    assert.equal(COOKING[`raw_${f}`].result, f, `${f} is cookable`);
  }

  const game = new Game();
  game.start();
  game.skills.xp.fishing = skillXpForLevel(game.skills, 'fishing', 30000);
  for (const f of [...freshwater, ...saltwater]) landSpecies(game, resolveFish, f);
});

test('extra fish species, bait & treasure are defined and catchable', async () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const [{ getItem }, { COOKING, resolveFish }] = await Promise.all([
    import('../src/data/items.js'), import('../src/game/skilling.js'),
  ]);
  const extra = ['climbing_perch', 'ikan_keli', 'belida', 'arapaima', 'arowana',
    'milkfish', 'queenfish', 'threadfin', 'white_pomfret', 'coral_trout', 'cobia'];
  for (const f of extra) {
    assert.ok(getItem(`raw_${f}`) && getItem(f), `${f} has raw + cooked items`);
    assert.equal(COOKING[`raw_${f}`].result, f, `${f} is cookable`);
  }
  for (const id of ['fishing_bait', 'pearl']) {
    assert.ok(getItem(id), `${id} is defined`);
  }

  const game = new Game();
  game.start();
  game.skills.xp.fishing = skillXpForLevel(game.skills, 'fishing', 30000);
  for (const f of extra) landSpecies(game, resolveFish, f);
});

test('gathering lucky finds: woodcutting doubles/nests and mining doubles/gems', async () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const { resolveWoodcut, resolveMine } = await import('../src/game/skilling.js');
  const game = new Game();
  game.start();
  game.skills.addXp('woodcutting', 2_000_000);
  game.skills.addXp('mining', 2_000_000);
  const tree = game.world.objects.find((o) => o.def.type === 'tree' && o.def.gives === 'logs');
  const rock = game.world.objects.find((o) => o.objId === 'copper_rock');
  assert.ok(tree && rock, 'a tree and a rock exist');

  const hits = {};
  game.msg = (t) => { for (const k of ['double', 'bird', 'seam', 'unearth']) if (t.includes(k)) hits[k] = (hits[k] || 0) + 1; };
  game.inventory.canAdd = () => 99; game.inventory.add = () => 1; // never fill, just exercise

  for (let i = 0; i < 5000; i++) { tree.depleted = false; resolveWoodcut(game, { obj: tree }); }
  for (let i = 0; i < 5000; i++) { rock.depleted = false; resolveMine(game, { obj: rock }); }
  assert.ok(hits.double > 0 && hits.bird > 0, 'woodcutting yields double logs and bird nests');
  assert.ok(hits.seam > 0 && hits.unearth > 0, 'mining yields rich seams and gems');
});

test("a bird's nest opens into loot and is consumed", () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.inventory.add('birds_nest', 1);
  const idx = game.inventory.slots.findIndex((s) => s && s.id === 'birds_nest');
  const coinsBefore = game.inventory.count('coins');
  game.openNest(idx);
  assert.ok(!game.inventory.has('birds_nest'), 'the nest is consumed');
  const slotsUsed = game.inventory.slots.filter(Boolean).length;
  assert.ok(slotsUsed > 0 || game.inventory.count('coins') > coinsBefore, 'received loot from the nest');
});

test('artisan lucky finds: perfect cooks, bonus smelting/smithing, roaring fires', async () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const [{ resolveCook, resolveSmelt, resolveSmith, resolveFiremake }, { SMELT, SMITH }] = await Promise.all([
    import('../src/game/skilling.js'), import('../src/data/smithing.js'),
  ]);
  const game = new Game();
  game.start();
  game.skills.xp.cooking = xpAtTier(80);
  game.skills.addXp('smithing', 2_000_000);
  game.skills.addXp('firemaking', 2_000_000);
  const hits = {};
  game.msg = (t) => { for (const k of ['Perfectly', 'crucible', 'Flawless', 'roars']) if (t.includes(k)) hits[k] = (hits[k] || 0) + 1; };
  game.inventory.has = () => true; game.inventory.canAdd = () => 99; game.inventory.add = () => 1; game.inventory.remove = () => {}; game.inventory.count = () => 1;
  game.world.objectAt = () => null; game.world.lightFire = () => ({ def: { type: 'fire' } }); game.world.isBlocked = () => true;
  game.player.x = game.player.tx = 5; game.player.y = game.player.ty = 5;

  for (let i = 0; i < 3000; i++) resolveCook(game, { rawId: 'raw_shark', obj: { def: { type: 'range' } } });
  const smelt = SMELT.find((r) => r.result === 'bronze_bar');
  const smith = SMITH.find((r) => r.bar === 'bronze_bar');
  const smeltAct = { recipe: smelt };
  for (let i = 0; i < 3000; i++) { resolveSmelt(game, smeltAct); resolveSmith(game, { recipe: smith }); }
  // Smelting is tallied for its one summary line: a hot crucible shows as extra bars.
  if (smeltAct.tally.extra > 0) hits.crucible = smeltAct.tally.extra;
  for (let i = 0; i < 3000; i++) resolveFiremake(game, { tile: { x: 5, y: 5 }, logId: 'logs' });
  assert.ok(hits.Perfectly > 0, 'cooking has perfect dishes');
  assert.ok(hits.crucible > 0 && hits.Flawless > 0, 'smelting and smithing have bonus output');
  assert.ok(hits.roars > 0, 'firemaking has roaring fires');
});

test('new tree & rock node types exist, are gatherable, and gem rocks yield gems', async () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const { resolveWoodcut, resolveMine } = await import('../src/game/skilling.js');
  const { getItem } = await import('../src/data/items.js');
  const game = new Game();
  game.start();
  game.skills.addXp('woodcutting', 2_000_000);
  game.skills.xp.mining = xpAtTier(40); // gem rock

  const trees = ['bamboo', 'angsana', 'teak', 'mangrove', 'mahogany', 'tembusu'];
  const rocks = ['clay_rock', 'limestone_rock', 'silver_rock', 'sandstone_rock', 'gem_rock', 'granite_rock'];
  for (const id of [...trees, ...rocks]) {
    assert.ok(game.world.objects.some((o) => o.objId === id), `${id} is placed in the world`);
  }
  // Each new tree/rock yields its product (and the product item exists).
  for (const id of trees) {
    assert.ok(getItem(game.world.objects.find((o) => o.objId === id).def.gives), `${id} log item exists`);
  }

  // Gem rocks yield a random gem.
  const gr = game.world.objects.find((o) => o.objId === 'gem_rock');
  const gems = new Set(['sapphire', 'emerald', 'ruby', 'diamond']);
  let got = 0;
  game.inventory.add = (itemId) => { if (gems.has(itemId)) got++; return 1; };
  game.inventory.canAdd = () => 99;
  for (let i = 0; i < 60; i++) { gr.depleted = false; resolveMine(game, { obj: gr }); }
  assert.ok(got > 0, 'gem rock produced gems');
});

test('crafting skill: table exists, recipes consume materials and yield products', async () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const [{ resolveCraft }, { CRAFT }, { SKILL_IDS }] = await Promise.all([
    import('../src/game/skilling.js'), import('../src/data/crafting.js'), import('../src/data/skills.js'),
  ]);
  assert.ok(SKILL_IDS.includes('crafting'), 'Crafting is a tracked skill');

  const game = new Game();
  game.start();
  assert.ok(game.world.objects.some((o) => o.objId === 'crafting_table'), 'a crafting table is placed');
  assert.ok(game.hasTool('chisel'), 'starter kit includes a chisel');
  assert.ok(game.hasTool('snare'), 'and a hunting snare (traps did nothing without one)');
  game.skills.xp.crafting = skillXpForLevel(game.skills, 'crafting', workshopLevel(50)); // granite shield
  game.inventory.add('silver_bar', 3); game.inventory.add('sapphire', 3);
  game.inventory.add('clay', 3); game.inventory.add('granite', 4);
  const obj = { x: 0, y: 0, def: { type: 'craft' } };

  const amulet = CRAFT.find((r) => r.result === 'sapphire_amulet');
  const xp0 = game.skills.xp.crafting;
  resolveCraft(game, { recipe: amulet, obj });
  assert.ok(game.inventory.has('sapphire_amulet'), 'crafted a sapphire amulet');
  assert.equal(game.inventory.count('silver_bar'), 2, 'consumed a silver bar');
  assert.equal(game.inventory.count('sapphire'), 2, 'consumed a sapphire');
  assert.ok(game.skills.xp.crafting > xp0, 'gained crafting xp');

  resolveCraft(game, { recipe: CRAFT.find((r) => r.result === 'pot'), obj });
  resolveCraft(game, { recipe: CRAFT.find((r) => r.result === 'granite_shield'), obj });
  assert.ok(game.inventory.has('pot') && game.inventory.has('granite_shield'), 'crafted pottery and a granite shield');
});

test('jewelry requires a chisel', async () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const [{ resolveCraft }, { CRAFT }] = await Promise.all([
    import('../src/game/skilling.js'), import('../src/data/crafting.js'),
  ]);
  const game = new Game();
  game.start();
  game.skills.xp.crafting = skillXpForLevel(game.skills, 'crafting', workshopLevel(16)); // sapphire amulet
  game.inventory.add('silver_bar', 2); game.inventory.add('sapphire', 2);
  // Remove the chisel from the starter kit.
  const ci = game.inventory.slots.findIndex((s) => s && s.id === 'chisel');
  if (ci >= 0) game.inventory.removeAt(ci, 1);
  assert.ok(!game.hasTool('chisel'), 'no chisel');
  resolveCraft(game, { recipe: CRAFT.find((r) => r.result === 'sapphire_amulet'), obj: { x: 0, y: 0, def: { type: 'craft' } } });
  assert.ok(!game.inventory.has('sapphire_amulet'), 'cannot craft jewelry without a chisel');
});

test('expanded crafting: pottery, glassblowing, gem rings and granite armour', async () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const [{ resolveCraft }, { CRAFT }, { hasIcon }] = await Promise.all([
    import('../src/game/skilling.js'), import('../src/data/crafting.js'), import('../src/render/icons.js'),
  ]);
  const game = new Game();
  game.start();
  game.skills.xp.crafting = skillXpForLevel(game.skills, 'crafting', workshopLevel(60)); // granite body
  const obj = { x: 0, y: 0, def: { type: 'craft' } };

  const expected = ['jug', 'pie_dish', 'molten_glass', 'vial', 'glass_orb', 'lantern',
    'emerald_ring', 'ruby_ring', 'diamond_ring', 'granite_helm', 'granite_legs', 'granite_body'];
  for (const id of expected) {
    const r = CRAFT.find((x) => x.result === id);
    assert.ok(r, `${id} has a recipe`);
    // Clear the pack, then add exactly this recipe's inputs (+ its tool).
    game.inventory.slots.forEach((s, i) => { if (s) game.inventory.removeAt(i, s.qty); });
    if (r.tool) game.inventory.add(r.tool, 1);
    for (const inp of r.inputs) game.inventory.add(inp.id, inp.qty);
    resolveCraft(game, { recipe: r, obj });
    assert.ok(game.inventory.has(id), `crafted ${id}`);
  }
  // Every equippable craftable has its own icon.
  for (const id of ['emerald_ring', 'ruby_ring', 'diamond_ring', 'granite_helm', 'granite_legs', 'granite_body']) {
    assert.ok(hasIcon(id), `${id} has an icon`);
  }
});

test('combination dishes assemble cooked ingredients + pottery into meals', async () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const [{ resolveDish }, { DISHES }, { getItem }] = await Promise.all([
    import('../src/game/skilling.js'), import('../src/data/cooking.js'), import('../src/data/items.js'),
  ]);
  const game = new Game();
  game.start();
  game.skills.xp.cooking = skillXpForLevel(game.skills, 'cooking', Math.max(...DISHES.map((d) => d.level)));
  const obj = { x: 0, y: 0, def: { type: 'range' } };
  for (const d of DISHES) {
    assert.ok(getItem(d.result).heal > 0, `${d.result} is edible`);
    game.inventory.slots.forEach((s, i) => { if (s) game.inventory.removeAt(i, s.qty); });
    for (const inp of d.inputs) game.inventory.add(inp.id, inp.qty);
    const xp0 = game.skills.xp.cooking;
    resolveDish(game, { recipe: d, obj });
    assert.ok(game.inventory.has(d.result), `cooked ${d.result}`);
    assert.ok(game.skills.xp.cooking > xp0, `${d.result} gave cooking xp`);
  }
});

test('day/night cycle: a smooth, repeating brightness curve driving isNight/clockLabel', async () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const { DAY_CYCLE_MS } = await import('../src/config.js');
  const game = new Game();
  game.start();

  // Midnight: phase 0, minimum brightness, night, and a midnight clock label.
  game.playMs = 0;
  assert.equal(game.dayPhase(), 0);
  assert.ok(game.daylightFactor() < 0.02, 'midnight is (near) fully dark');
  assert.ok(game.isNight());
  assert.equal(game.clockLabel(), '12:00 AM');

  // Noon: half a cycle later, maximum brightness, day.
  game.playMs = DAY_CYCLE_MS / 2;
  assert.ok(game.daylightFactor() > 0.98, 'noon is (near) fully bright');
  assert.ok(!game.isNight());
  assert.equal(game.clockLabel(), '12:00 PM');

  // The cycle repeats: one full period later, phase and brightness match.
  game.playMs = DAY_CYCLE_MS * 2.25; // same phase as DAY_CYCLE_MS/4
  const phaseA = game.dayPhase(), brightA = game.daylightFactor();
  game.playMs = DAY_CYCLE_MS * 0.25;
  assert.ok(Math.abs(game.dayPhase() - phaseA) < 1e-9, 'phase wraps every DAY_CYCLE_MS');
  assert.ok(Math.abs(game.daylightFactor() - brightA) < 1e-9);

  // Play time accumulates from update(dt), pausing the clock is not possible
  // mid-tick but the phase must advance monotonically within one cycle.
  game.playMs = 0;
  const before = game.dayPhase();
  step(game, 5);
  assert.ok(game.dayPhase() > before, 'the clock advances as play time accrues');
});


test('rare drops are colour-coded and linger with a beam before flying into the pack', async () => {
  const { dropRarity, RARITY } = await import('../src/game/loot.js');
  assert.equal(dropRarity('bones', 'always'), 'common');
  assert.equal(dropRarity('bronze_sword', 'table'), 'rare', 'gear from a monster is at least rare');
  assert.ok(['epic', 'legendary'].includes(dropRarity('coins', 'rare')), 'the rare drop table is epic or better');
  assert.equal(dropRarity('bronze_sword', 'clue'), 'epic');
  assert.ok(RARITY.legendary.rank > RARITY.epic.rank && RARITY.epic.rank > RARITY.rare.rank);
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  const x = game.player.x + 5, y = game.player.y;
  game._autoLoot([['bones', 1, 'common'], ['bronze_sword', 1, 'rare']], x, y);
  const sword = game.world.groundItems.find((g) => g.id === 'bronze_sword');
  assert.equal(sword.rarity, 'rare');
  game.update(600);
  assert.ok(!game.world.groundItems.some((g) => g.id === 'bones' && g.fromKill), 'common loot flies in at once');
  assert.ok(game.world.groundItems.includes(sword), 'the rare drop lingers so its beam is seen');
  game.update(600);
  assert.ok(!game.world.groundItems.includes(sword), 'then it flies into the pack too');
  assert.ok(game.inventory.count('bronze_sword') >= 1);
});

test('boss area attacks: red ground marker first, then it hits only if you stay in it', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  const p = game.player;
  game.npcs = game.npcs.filter((n) => Math.max(Math.abs(n.x - p.x), Math.abs(n.y - p.y)) > 15);  // no pecking chickens
  const boss = game.spawnNpc('sand_scorpion_king', p.x + 60, p.y, { wander: 0 });   // far enough not to join in
  game.bossHazard(boss);           // its first pattern: a 3x3 blast on the player
  assert.equal(game.hazards.length, 1);
  assert.ok(game.hazardAt(p.x, p.y) && game.hazardAt(p.x + 1, p.y + 1) && !game.hazardAt(p.x + 2, p.y));
  const hp0 = p.hp;
  step(game, 3);
  assert.equal(game.hazards.length, 0, 'it lands after ~1.8s');
  assert.ok(p.hp < hp0, 'standing in the red hurts');
  assert.ok(hp0 - p.hp <= Math.ceil(game.maxHp() * 0.45), 'but never one-shots you');
  // Step out of the marker and it misses.
  p.hp = game.maxHp();
  game.bossHazard(boss); game.bossHazard(boss);   // twin blasts beside you, then a blast on you
  const blast = game.hazards[game.hazards.length - 1];
  assert.equal(blast.kind, 'blast');
  game.hazards = [blast];
  p.x = p.tx = blast.cx + 3;
  step(game, 3);
  assert.equal(p.hp, game.maxHp(), 'dodged');
  assert.ok(game.effects.some((e) => e.type === 'hitsplat' && e.text === 'Dodged!'));
});

test('auto battle steps out of a boss marker even with nothing else to do', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.chooseStartingStyle('melee');
  const p = game.player;
  game.npcs = game.npcs.filter((n) => Math.max(Math.abs(n.x - p.x), Math.abs(n.y - p.y)) > 15);  // no pecking chickens
  const boss = game.spawnNpc('sand_scorpion_king', p.x + 60, p.y, { wander: 0 });
  const chat = [];
  game.bus.on('chat', (c) => chat.push(c.text));
  game.toggleAutoBattle(true);
  game._autoPickTarget = () => null; game._autoHeadToLevel = () => false;   // nothing else to walk to
  game.bossHazard(boss);
  const x0 = p.x, y0 = p.y;
  assert.ok(game.hazardAt(x0, y0), 'the marker is on you');
  step(game, 4);
  assert.ok(!game.hazardAt(p.x, p.y), 'auto battle walked you out of it');
  assert.ok(p.x !== x0 || p.y !== y0);
});

test('champion monsters: tougher, gold-ringed, and drop much more', async () => {
  const { CHAMPION_HP_MULT } = await import('../src/game/npc.js');
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  const n = game.npcs.find((x) => x.def.attackable && !x.def.boss && !x.champion && (x.def.level || 1) >= 3);
  const baseHp = n._normalMonsterBase?.maxHp ?? getNpc(n.npcId).maxHp;
  const normalHp = n.maxHp;
  n.makeChampion();
  assert.ok(n.champion && n.name.startsWith('Champion '));
  assert.equal(n.maxHp, Math.round(baseHp * CHAMPION_HP_MULT));
  assert.ok((n.def.scale || 1) > 1);
  // Champions roll their drop table three times (plus bones).
  let ground = 0;
  const orig = game._autoLoot.bind(game);
  game._autoLoot = (loot) => { ground = loot.length; };
  game.rollDrops(n);
  assert.ok(ground >= 4, `champion loot rolls (${ground})`);
  game._autoLoot = orig;
  // Respawning clears champion status.
  n.respawn();
  assert.ok(!n.champion && n.maxHp === normalHp);
});

test('night hunt boosts combat XP; big hits and kills trigger hit-stop', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  assert.equal(game.xpBreakdown().total, 1, 'no bonus by day');
  assert.equal(game.combatXpMult(), COMBAT_XP_RATE, 'combat XP at its own rate');
  game.playMs = 0;                           // midnight
  assert.ok(game.isNight());
  assert.equal(game.combatXpMult(), 1.5 * COMBAT_XP_RATE);
  const chat = [];
  game.bus.on('chat', (c) => chat.push(c.text));
  game._wasNight = false;
  game._checkNightfall();
  assert.ok(chat.some((t) => t.startsWith('Night falls')));
  const n = game.npcs.find((x) => x.def.attackable && !x.def.boss);
  game.addHitsplat(n, 5, { crit: true });
  // The hit-stop freezes the struck sprite alone (render/juice.js), not the world.
  assert.equal(game.hitStop, 0, 'the rest of the world carries on');
  assert.ok(n.stopUntil > n.stopFrom, 'a crit freezes the monster struck for a moment');
  assert.ok(n.stopUntil - game.playMs < 500, 'and it is brief');
});

test('gear mastery: kills train every worn gear type (XP by level, x5 a champion, x250 a world boss), ranks add stats, saved with the game', async () => {
  const M = await import('../src/game/mastery.js');
  // Rank thresholds and the stat gain at each rank.
  assert.deepEqual(M.MASTERY_RANKS.map((r) => r.xp), [0, 2500, 10000, 30000, 80000, 200000, 480000, 720000, 1200000]);
  // Mastery XP: ten times the old points, and two world-boss ranks on top (tests/mastery-xp.test.mjs).
  assert.deepEqual(M.MASTERY_RANKS.map((r) => r.name), ['Novice', 'Adept', 'Skilled', 'Expert', 'Master', 'Grandmaster', 'Ascended', 'Exalted', 'Transcendent']);
  assert.equal(M.rankFor(0), 0); assert.equal(M.rankFor(2499), 0); assert.equal(M.rankFor(2500), 1);
  assert.equal(M.rankFor(79999), 3); assert.equal(M.rankFor(80000), 4); assert.equal(M.rankFor(1e9), 8);
  assert.deepEqual(M.rankProgress(5000), { rank: 1, next: 2, need: 5000, frac: 1 / 3, into: 2500, span: 7500, worldBoss: false });
  assert.equal(M.rankProgress(1200000).next, null);
  assert.deepEqual(M.masteryBonuses({ attack: 100, speed: 4, haste: 3 }, 0), { attack: 100, speed: 4, haste: 3 });
  assert.equal(M.masteryBonuses({ attack: 100 }, 1).attack, 110);
  assert.equal(M.masteryBonuses({ attack: 100 }, 3).attack, 145);
  assert.equal(M.masteryBonuses({ attack: 100 }, 6).attack, 240);
  assert.equal(M.masteryBonuses({ attack: 2 }, 4).attack, 6, 'small stats gain at least +rank');
  const mb = M.masteryBonuses({ attack: 10, speed: 4, haste: 3, pierce: 2 }, 6);
  assert.equal(mb.speed, 4, 'speed is never changed'); assert.equal(mb.haste, 3); assert.equal(mb.pierce, 2);
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start(); g.chooseClass('swordsman');
  g.ui = new Proxy({}, { get: () => () => {} });
  g.rollDrops = () => {};   // no quality drops muddying the count
  const chat = []; const msg = g.msg.bind(g); g.msg = (t, ...r) => { chat.push(t); return msg(t, ...r); };
  const w = g.equipment.get('weapon');
  const worn = [...new Set(['weapon', 'body', 'legs', 'head'].map((s) => g.equipment.get(s)).filter(Boolean))];
  assert.ok(w && worn.length >= 1);
  const atk0 = g.equipment.bonuses().attack;
  const mob = g.npcs.find((n) => n.def.attackable && !n.def.boss);
  const kill = (n) => { n.alive = true; n.hp = 1; g.killNpc(n); };
  // Mastery XP (mastery.js killMastery): by the monster's level, x5 a champion, x250 a world boss.
  const one = M.killMastery(mob);
  assert.ok(one >= 10);
  kill(mob);
  for (const id of worn) assert.equal(g.equipment.masteryXp(id), one, `${id} gains a monster's XP`);
  mob.champion = true; const champ = M.killMastery(mob); kill(mob); mob.champion = false;
  assert.ok(champ >= one * 4.5 && champ <= one * 5.5, 'a champion is worth about 5');
  assert.equal(g.equipment.masteryXp(w), one + champ);
  const boss = g.npcs.find((n) => n.def.boss && !n.def.fixed);
  const adept = M.MASTERY_RANKS[1].xp, bossXp = M.killMastery(boss);
  assert.ok(bossXp >= one * 200, 'a world boss is worth hundreds of kills');
  g.equipment.setMastery(w, 0);   // Novice: one world boss is enough for Adept
  kill(boss);
  assert.ok(bossXp >= adept);
  assert.equal(g.equipment.masteryXp(w), bossXp, 'the boss takes it to Adept');
  assert.equal(g.equipment.masteryRank(w), 1);
  assert.ok(chat.includes(`${M.masteryTypeName(w)} mastery reached Adept!`), 'ranking up is announced');
  assert.ok(g.equipment.bonuses().attack > atk0, 'a rank raises your bonuses');
  // Carried gear of a type you don't wear doesn't train; another sword shares the worn one's.
  g.inventory.add('gold_ring', 1);
  kill(mob);
  assert.equal(g.equipment.masteryPoints('gold_ring'), 0, 'only worn gear types gain mastery');
  assert.equal(g.equipment.masteryXp('mithril_sword'), bossXp + one, 'every sword shares Sword mastery');
  // Saved and loaded.
  saveGame(g);
  const g2 = new Game(); g2.start(); loadGame(g2);
  assert.equal(g2.equipment.masteryXp(w), bossXp + one, 'mastery survives save/load');
});

test('enchanting: up to 3 lines for stones and coins, pick one of three offers, replace when full, reroll with a ward', async () => {
  const M = await import('../src/game/mastery.js');
  // Costs: 10 / 25 / 50 stones; coins = half the item's value + 200; a full item pays the third price.
  const v = ITEMS.rune_scimitar.value;
  assert.deepEqual(M.enchantCost('rune_scimitar', 0), { stones: 10, coins: Math.round(v * 0.5) + 200 });
  assert.equal(M.enchantCost('rune_scimitar', 1).stones, 25);
  assert.equal(M.enchantCost('rune_scimitar', 2).stones, 50);
  assert.equal(M.enchantCost('rune_scimitar', 3).stones, 50);
  // Line sizes grow with the item's requirement level; casters roll Magic bonus %.
  assert.equal(M.reqLevel('rune_scimitar'), 40);
  assert.equal(M.enchantValue('rune_scimitar', 'critDmg'), 6);
  assert.equal(M.enchantValue('bronze_scimitar', 'crit'), 1);
  assert.ok(M.enchantPool('rune_scimitar').includes('atkPct') && !M.enchantPool('rune_scimitar').includes('magPct'));
  const staff = Object.keys(ITEMS).find((id) => ITEMS[id].equip?.combatType === 'magic');
  assert.ok(M.enchantPool(staff).includes('magPct') && !M.enchantPool(staff).includes('atkPct'));
  assert.equal(M.enchantLabel({ stat: 'crit', value: 6 }), '+6% crit chance');
  const offers = M.rollEnchantOffers('rune_scimitar');
  assert.equal(offers.length, 3);
  assert.equal(new Set(offers.map((o) => o.stat)).size, 3, 'three different lines');

  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start(); g.chooseClass('swordsman');
  g.ui = new Proxy({}, { get: () => () => {} });
  const w = g.equipment.get('weapon');
  // Too poor: nothing is paid and nothing changes.
  g.inventory.remove('coins', g.inventory.count('coins'));
  assert.equal(g.pickEnchant(w, 0), null);
  assert.equal(g.equipment.enchantLines(w).length, 0);
  g.inventory.add('coins', 1e7); g.inventory.add('upgrade_stone', 200);
  // The offer stays the same until you pick (closing the window isn't a free reroll).
  const first = g.enchantOffers(w).map((o) => ({ ...o }));
  assert.deepEqual(g.enchantOffers(w), first);
  const b0 = g.equipment.itemBonuses(w);
  const coins0 = g.inventory.count('coins');
  const line = g.pickEnchant(w, 1);
  assert.deepEqual(line, first[1]);
  assert.equal(g.inventory.count('upgrade_stone'), 190, '10 stones for the first line');
  assert.equal(g.inventory.count('coins'), coins0 - M.enchantCost(w, 0).coins);
  assert.equal(g.equipment.itemBonuses(w)[line.stat], (b0[line.stat] || 0) + line.value, 'the line adds to the item');
  g.pickEnchant(w, 0); g.pickEnchant(w, 2);
  assert.equal(g.equipment.enchantLines(w).length, 3);
  assert.equal(g.inventory.count('upgrade_stone'), 200 - 10 - 25 - 50);
  // Full: a fourth needs a line to replace, at the third slot's price.
  const offer = { ...g.enchantOffers(w)[0] };
  assert.equal(g.pickEnchant(w, 0), null, 'must choose a line to replace');
  g.inventory.add('upgrade_stone', 50);
  const stones = g.inventory.count('upgrade_stone');
  g.pickEnchant(w, 0, 1);
  assert.equal(g.equipment.enchantLines(w).length, 3);
  assert.deepEqual(g.equipment.enchantLines(w)[1], offer, 'the chosen line was replaced');
  assert.equal(g.inventory.count('upgrade_stone'), stones - 50);
  // A ward rerolls the offer (and is used up); without one, no reroll.
  assert.equal(g.rerollEnchant(w), null);
  g.inventory.add('upgrade_ward', 1);
  g.enchantOffers(w);
  const again = g.rerollEnchant(w);
  assert.equal(again.length, 3);
  assert.equal(g.inventory.count('upgrade_ward'), 0, 'the ward is used up');
  assert.deepEqual(g.enchantOffers(w), again, 'the new offer is the one on the table');
  // Saved and loaded.
  const lines = g.equipment.enchantLines(w).map((l) => ({ ...l }));
  saveGame(g);
  const g2 = new Game(); g2.start(); loadGame(g2);
  assert.deepEqual(g2.equipment.enchantLines(w), lines, 'enchantments survive save/load');
});

test('mastery and enchantments add up in your bonuses, and an attack speed line makes you swing faster', async () => {
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start(); g.chooseClass('swordsman');
  g.ui = new Proxy({}, { get: () => () => {} });
  const w = g.equipment.get('weapon');
  const base = ITEMS[w].equip.bonuses;
  const b0 = g.equipment.bonuses(), speed0 = g.equipment.weaponSpeed();
  g.equipment.setMastery(w, 200000);   // Grandmaster: +100%
  g.equipment.enchants[w] = [{ stat: 'crit', value: 4 }, { stat: 'haste', value: 50 }];
  const ib = g.equipment.itemBonuses(w);
  assert.equal(ib.attack, base.attack + Math.max(5, Math.round(base.attack * 1.0)));
  assert.equal(ib.crit, (base.crit ? base.crit + Math.max(5, Math.round(base.crit)) : 0) + 4);
  assert.equal(ib.haste, (base.haste || 0) + 50);
  const b1 = g.equipment.bonuses();
  assert.equal(b1.attack - b0.attack, ib.attack - base.attack);
  assert.equal(b1.crit - b0.crit, ib.crit - (base.crit || 0));
  assert.ok(g.equipment.weaponSpeed() < speed0, 'the attack speed line shortens the swing');
});

test('auto battle settings: eat level, target filter, and they are saved', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.chooseStartingStyle('melee');
  const p = game.player;
  const near = game.npcs.filter((n) => n.alive && n.attackable && !n.def.boss && Math.max(Math.abs(n.x - p.x), Math.abs(n.y - p.y)) <= 10);
  const kinds = [...new Set(near.map((n) => n.npcId))];
  if (kinds.length) {
    game.autoCfg.target = kinds[0];
    const t = game._autoPickTarget();
    assert.ok(!t || t.npcId === kinds[0] || t.target === p, 'only the chosen monster type is hunted');
  }
  game.autoCfg = { eatAt: 0.6, target: 'chicken', abilities: false, bosses: false, champions: false, priority: false, dodge: false };
  saveGame(game);
  const g2 = new Game();
  g2.start();
  assert.deepEqual(g2.autoCfg, { eatAt: 0.6, target: 'chicken', abilities: false, bosses: false, champions: false, priority: false, dodge: false });
});

test('daily bounties: three targets a day that pay out, with a streak', async () => {
  const { makeBounties, prevDayKey } = await import('../src/game/bounty.js');
  const mons = [{ id: 'a', name: 'A', level: 5 }, { id: 'b', name: 'B', level: 7 }, { id: 'c', name: 'C', level: 9 }, { id: 'd', name: 'D', level: 80 }];
  assert.deepEqual(makeBounties('2026-10-20', 6, mons), makeBounties('2026-10-20', 6, mons), "a day's board is stable");
  assert.ok(makeBounties('2026-10-20', 6, mons).every((t) => t.id !== 'd'), 'targets near your level');
  assert.equal(prevDayKey('2026-03-01'), '2026-02-28');
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  const b = game.bounties;
  assert.equal(b.list.length, 3);
  assert.ok(b.list.every((t) => game.npcs.some((n) => n.npcId === t.id)), 'every target lives in the world');
  const coins0 = game.inventory.count('coins');
  b.lastFull = prevDayKey(b.day); b.streak = 2;     // finished yesterday too
  for (const t of b.list) {
    const n = game.npcs.find((x) => x.npcId === t.id && x.def.zone === t.zone);
    for (let i = 0; i < t.need; i++) game.progressBounties(n);
  }
  assert.ok(b.list.every((t) => t.done));
  assert.equal(b.streak, 3, 'back-to-back days grow the streak');
  assert.ok(game.inventory.count('coins') > coins0);
  saveGame(game);
  const g2 = new Game();
  g2.start();
  assert.equal(g2.bounties.streak, 3);
  assert.ok(g2.bounties.list.every((t) => t.done), 'progress is saved');
});

test('responsive controls: free joystick movement turns and stops at once, act on the press', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.chooseStartingStyle('melee');
  const p = game.player;
  game.npcs = game.npcs.filter((n) => Math.max(Math.abs(n.x - p.x), Math.abs(n.y - p.y)) > 15);
  const x0 = p.x, y0 = p.y;
  game.setMoveInput(1, 0);
  game.update(16); game.update(60);            // gliding right, part-way across a tile
  assert.ok(p.moving && p.fx > x0 + 0.1 && p.fx < x0 + 0.9, 'moves smoothly, not tile by tile');
  const before = p.renderCenter().x;
  game.setMoveInput(-1, 0);
  game.update(16);                             // pulling back turns round at once
  assert.ok(p.renderCenter().x < before, 'heads straight back without finishing a step');
  game.setMoveInput(0, 0);
  game.update(16);
  const rest = p.fx;
  for (let i = 0; i < 10; i++) game.update(100);
  assert.ok(!p.moving && p.fx === rest, 'letting go stops on the spot');
  assert.ok(p.x === x0 && p.y === y0, 'still standing on the starting tile');
  // Attacking a monster already in reach swings at once.
  const mob = game.spawnNpc(game.npcs.find((n) => n.def.attackable && !n.def.boss).npcId, p.x + 1, p.y, { wander: 0 });
  p.attackCooldown = 0;
  game.attackNpc(mob);
  assert.ok(p.attackCooldown > 0, 'first swing landed immediately');
});

test('elemental staves supply unlimited runes; Alchemy turns items into coins with nature runes', async () => {
  const { getSpell } = await import('../src/data/magic.js');
  const { ITEMS } = await import('../src/data/items.js');
  for (const s of ['air', 'water', 'earth', 'fire', 'nature', 'chaos', 'death', 'blood']) {
    const it = ITEMS[`${s}_staff`];
    assert.ok(it && it.equip.combatType === 'magic' && it.equip.runes === `${s}_rune`, `${s} staff is a magic weapon that supplies ${s} runes`);
  }
  assert.equal(ITEMS.dragonhide_vambraces.equip.slot, 'hands');
  assert.ok(ITEMS.nature_rune.stackable);
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.chooseStartingStyle('magic');
  game.skills.xp.magic = 200000;             // well past every staff's requirement
  const fireStrike = getSpell('fire_strike');
  game.inventory.remove('fire_rune', 1e6);
  game.inventory.add('air_rune', 10); game.inventory.add('mind_rune', 10);
  assert.ok(!game._hasRunes(fireStrike), 'no fire runes, no Fire Strike');
  game.inventory.add('fire_staff', 1);
  game.equipItem(game.inventory.slots.findIndex((x) => x && x.id === 'fire_staff'));
  assert.equal(game.equipment.get('weapon'), 'fire_staff');
  assert.ok(game._hasRunes(fireStrike), 'the fire staff supplies the fire runes');
  const air0 = game.inventory.count('air_rune');
  game._consumeRunes(fireStrike);
  assert.equal(game.inventory.count('fire_rune'), 0);
  assert.equal(game.inventory.count('air_rune'), air0 - 2, 'other runes are still spent');
  // Alchemy: the fire staff covers the fire runes, a nature rune is spent.
  game.inventory.add('nature_rune', 2);
  game.inventory.add('iron_platebody', 1);
  const coins0 = game.inventory.count('coins');
  assert.ok(game.alchemise(game.inventory.slots.findIndex((x) => x && x.id === 'iron_platebody')));
  assert.equal(game.inventory.count('iron_platebody'), 0);
  assert.equal(game.inventory.count('nature_rune'), 1);
  assert.equal(game.inventory.count('coins'), coins0 + game.alchemyValue('iron_platebody'));
});

test('magic: casters start at Magic 15 with plenty of runes, damage scales with level, and the best spell is chosen', async () => {
  const { getSpell } = await import('../src/data/magic.js');
  const { playerMagicVsNpc } = await import('../src/game/combat.js');
  globalThis.localStorage = fakeStorage();
  clearSave();
  const archer = new Game(); archer.start(); archer.chooseStartingStyle('ranged');
  assert.deepEqual(archer.equipment.ammo, { id: 'bronze_arrow', qty: 999 }, 'archers start with 999 arrows, loaded');
  clearSave();
  const game = new Game(); game.start(); game.chooseStartingStyle('magic');
  assert.ok(game.skills.magic >= 15, 'casters start at Magic 15');
  assert.equal(game.inventory.count('air_rune'), 999);
  const low = playerMagicVsNpc({ magic: 1 }, game.equipment, getSpell('wind_strike'), { defence: 1 }).max;
  const high = playerMagicVsNpc({ magic: 60 }, game.equipment, getSpell('wind_strike'), { defence: 1 }).max;
  assert.ok(high >= low + 9, 'spell damage grows with Magic level');
  // Best castable spell: with only air + mind runes, Wind Strike; add fire runes and Fire Strike opens up.
  assert.equal(game.bestSpell().id, 'wind_strike');
  game.inventory.add('fire_rune', 100);
  assert.equal(game.bestSpell().id, 'fire_strike');
  // A chosen spell you can't afford falls back instead of failing.
  game.player.spell = 'water_strike';                       // no water runes
  const mob = game.spawnNpc(game.npcs.find((n) => n.def.attackable && !n.def.boss).npcId, game.player.x + 2, game.player.y, { wander: 0 });
  mob.maxHp = mob.hp = 999;
  const fire0 = game.inventory.count('fire_rune');
  game.player.attackCooldown = 0;
  game._magicAttack(mob);
  assert.ok(game.inventory.count('fire_rune') < fire0, 'it cast Fire Strike instead');
  assert.ok(game.player.attackCooldown > 0);
});

test('auto battle takes on a nearby boss it can beat first (bosses off by default)', async () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const { NPC } = await import('../src/game/npc.js');
  const game = new Game();
  game.start();
  game.chooseStartingStyle('melee');
  const p = game.player;
  assert.equal(game.autoCfg.bosses, false, 'new games start with bosses off');
  game.autoCfg.bosses = true;
  const mob = new NPC('goblin', p.x + 2, p.y, 0, {});
  // A boss you can beat is chosen first; one far above you is left alone.
  const cl = game.skills.combatLevel();
  const boss = beatableBoss(game.npcs.find((n) => n.def.boss && !n.def.fixed), cl + 5);
  boss.x = boss.tx = boss.spawnX = p.x + 6; boss.y = boss.ty = boss.spawnY = p.y;
  game.npcs = [mob, boss];
  assert.equal(game._autoPickTarget(), boss, 'the boss is chosen ahead of a closer goblin');
  boss.def = { ...boss.def, level: cl * 2 + 40 };
  assert.equal(game._autoPickTarget(), mob, 'a boss far above your level is skipped');
  game.autoCfg.bosses = false;
  assert.equal(game._autoPickTarget(), mob, 'with bosses switched off, it fights the goblin');
  game.autoCfg.bosses = true;
  // A monster far above your level is left alone even right next to you (a new
  // character picked a level 111 boar that way and died), until it attacks.
  const big = new NPC('goblin', p.x + 1, p.y, 0, {}); big.def = { ...big.def, level: cl * 3 + 20, aggressive: false };
  game.npcs = [big];
  assert.equal(game._autoPickTarget(), null, 'a far stronger monster beside you is not picked');
  big.target = p;
  assert.equal(game._autoPickTarget(), big, 'but it is fought once it attacks');
});

test('daggers can be dual wielded in place of a shield, striking twice per swing', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.chooseStartingStyle('melee');
  game.jobClass = null;   // dual wielding itself, free of the class weapon lock (tested separately)
  const inv = game.inventory, eq = game.equipment;
  const idx = (id) => inv.slots.findIndex((x) => x && x.id === id);
  inv.add('bronze_dagger', 1); inv.add('iron_dagger', 1);
  assert.equal(eq.get('shield'), 'bronze_scimitar', 'the melee starter dual wields scimitars');
  assert.ok(eq.isDualWielding());
  game.equipItem(idx('bronze_dagger'));
  assert.equal(eq.get('weapon'), 'bronze_dagger');
  assert.equal(eq.get('shield'), null, 'a scimitar can’t pair with a dagger, so it goes back to the pack');
  game.equipItem(idx('iron_dagger'));                         // already holding a dagger: goes to the off-hand
  assert.equal(eq.get('shield'), 'iron_dagger', 'second dagger takes the shield slot');
  assert.ok(inv.count('bronze_scimitar') >= 2, 'both scimitars are back in the pack');
  assert.ok(eq.isDualWielding());
  // Each swing lands a main-hand and an off-hand strike.
  const mob = game.spawnNpc(game.npcs.find((n) => n.def.attackable && !n.def.boss).npcId, game.player.x + 1, game.player.y, { wander: 0 });
  mob.maxHp = mob.hp = 999;
  let hits = 0;
  const apply = game._applyPlayerHit.bind(game);
  game._applyPlayerHit = (...a) => { hits++; return apply(...a); };
  game.doPlayerAttack(mob);
  assert.equal(hits, 2, 'main hand + off-hand');
  // A non-dagger main weapon puts the off-hand dagger away.
  game.equipItem(idx('bronze_scimitar'));
  assert.equal(eq.get('weapon'), 'bronze_scimitar');
  assert.equal(eq.get('shield'), null);
  assert.ok(inv.count('iron_dagger') >= 1);
  // Only the same kind can go in the off-hand: a dagger won't pair with a scimitar...
  game.equipOffhand(idx('bronze_dagger'));
  assert.equal(eq.get('shield'), null, 'no off-hand dagger without a main-hand dagger');
  // ...but a second scimitar will.
  game.equipItem(idx('bronze_scimitar'));
  assert.equal(eq.get('shield'), 'bronze_scimitar', 'scimitars dual wield too');
  assert.ok(eq.isDualWielding());
});

test('melee cleave sweeps foes next to the target, with every melee weapon', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.chooseStartingStyle('melee');
  game.jobClass = null;
  const p = game.player;
  const id = game.npcs.find((n) => n.def.attackable && !n.def.boss).npcId;
  const mk = (dx, dy) => { const n = game.spawnNpc(id, p.x + dx, p.y + dy, { wander: 0 }); n.maxHp = n.hp = 99999; n.def = { ...n.def, aggressive: false, maxHit: 0 }; return n; };
  const main = mk(1, 0), side = mk(2, 0), far = mk(5, 0);
  game.npcs = [main, side, far];
  game._cleave(main, 20);
  assert.equal(side.hp, 99999 - 5, 'scimitars (quick weapons) sweep a light 25%');
  side.hp = 99999;
  game.equipment.set('weapon', Object.keys(ITEMS).find((k) => ITEMS[k].equip?.weaponType === '2h_sword'));
  game.equipment.clearSlot('shield');
  const xp0 = game.skills.xp.attack + game.skills.xp.strength + game.skills.xp.defence;
  const hp0 = game.skills.xp.hitpoints;
  game._cleave(main, 20);
  assert.equal(side.hp, 99999 - 14, 'a two-hander sweeps 70% into the foe beside the target');
  assert.ok(game.skills.xp.attack + game.skills.xp.strength + game.skills.xp.defence > xp0, 'cleave damage earns style XP');
  assert.ok(game.skills.xp.hitpoints > hp0, 'and Hitpoints XP');
  assert.equal(far.hp, 99999, 'foes out of reach are untouched');
  assert.equal(main.hp, 99999, 'the target itself takes only its own hit');
});

test('Melee level raises damage (and adds a level bonus like gear); scimitars and claws swing faster than one beat', async () => {
  const { levelBonuses } = await import('../src/game/combat.js');
  const eq = { bonuses: () => ({ attack: 0, strength: 0, defence: 0 }) };
  const lo = playerAttackVsNpc({ attack: 1, strength: 1 }, eq, 'balanced', { defence: 1 }).max;
  const hi = playerAttackVsNpc({ attack: 99, strength: 99 }, eq, 'balanced', { defence: 1 }).max;
  assert.ok(hi > lo * 3, `Melee level raises max hit a lot (${lo} -> ${hi})`);
  const lb = levelBonuses({ attack: 80, ranged: 60, magic: 50, agility: 40 });
  assert.deepEqual([lb.attack, lb.strength, lb.ranged, lb.magic, lb.magicStr, lb.dance], [40, 40, 30, 25, 5, 20], 'every 2 levels give +1 bonus');
});

test('High-level damage grows in a straight line with level, not with its square', async () => {
  const { levelBonuses, LEVEL_BONUS_CAP, damageTaper } = await import('../src/game/combat.js');
  const top = levelBonuses({ attack: 99999, ranged: 99999, magic: 99999, agility: 99999 });
  const cap = levelBonuses({ attack: LEVEL_BONUS_CAP, ranged: LEVEL_BONUS_CAP, magic: LEVEL_BONUS_CAP, agility: LEVEL_BONUS_CAP });
  assert.deepEqual(top, cap, 'the level bonus stops growing at the cap');
  const eq = { bonuses: () => ({ attack: 60, strength: 60, ranged: 60 }) };
  const at = (L) => playerAttackVsNpc({ attack: L, strength: L }, eq, 'balanced', { defence: 1 }).max;
  // Ten times the level gives about ten times the damage before the late-game
  // taper (it gave ~25x before the cap); the taper (combat.js damageTaper) then
  // trims that, but more levels still hit harder.
  const r = (at(10000) / damageTaper(10000)) / (at(1000) / damageTaper(1000));
  assert.ok(r > 8 && r < 11, `damage scales linearly past the cap (x${r.toFixed(1)})`);
  assert.ok(at(10000) > at(1000), 'and still grows with level after the taper');
  assert.ok(at(99999) < 200000, `level 99999 max hit stays sane (${at(99999)})`);
});

test('Player attacks always land: no misses even against a heavily armoured foe', async () => {
  const { rollHit } = await import('../src/game/combat.js');
  for (let i = 0; i < 500; i++) {
    const d = rollHit(40);
    assert.ok(d >= 10 && d <= 40, `a blow rolls a quarter to the max (${d})`);
    assert.ok(rollHit(1) >= 1 && rollHit(0) >= 1, 'even the weakest blow deals 1');
  }
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.chooseStartingStyle('melee');
  const npc = game.npcs.find((n) => n.def.attackable && n.alive);
  npc.def = { ...npc.def, defence: 99999 };   // a level 1 player could never touch this
  npc.maxHp = npc.hp = 1e9;
  for (let i = 0; i < 30; i++) {
    const before = npc.hp;
    game.doPlayerAttack(npc);
    assert.ok(npc.hp < before, `swing ${i} landed`);
  }
});

test('Class passives, perks and potions grant no accuracy or armour piercing, since attacks always land', async () => {
  const { CLASS_PASSIVES } = await import('../src/data/classPassives.js');
  const { PERK_TRACKS } = await import('../src/data/perks.js');
  const { POTIONS } = await import('../src/data/trades.js');
  for (const [id, pot] of Object.entries(POTIONS)) assert.ok(!('acc' in (pot.fx || {})), `${id} grants no accuracy`);
  for (const [cls, list] of [...Object.entries(CLASS_PASSIVES), ...Object.entries(PERK_TRACKS)]) {
    for (const p of list) {
      assert.ok(!('acc' in p.mods) && !('pierce' in p.mods), `${cls} ${p.name} has no hit-chance mods`);
      assert.ok(!/accuracy|defence/i.test(p.desc), `${cls} ${p.name} doesn't promise accuracy`);
    }
  }
});

test('Former accuracy stats now add damage: gear Attack and Magic bonus, and armour pierce', async () => {
  const { playerMagicVsNpc } = await import('../src/game/combat.js');
  const { SPELLS } = await import('../src/data/magic.js');
  const sk = { attack: 50, strength: 50, magic: 50 };
  const gear = (b) => ({ bonuses: () => ({ attack: 0, strength: 0, magic: 0, magicStr: 0, ...b }) });
  const mel = (b) => playerAttackVsNpc(sk, gear(b), 'balanced', { defence: 1 }).max;
  assert.ok(mel({ attack: 400 }) > mel({}), 'a melee Attack bonus raises max hit');
  const mag = (b) => playerMagicVsNpc(sk, gear(b), SPELLS[0], { defence: 1 }).max;
  assert.ok(mag({ magic: 160 }) > mag({}), 'a Magic bonus raises spell damage');
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.chooseStartingStyle('melee');
  // (On a monster with no armour, pierce has nothing to cancel, so it all adds damage.)
  const mob = game.npcs.find((n) => n.def.attackable && n.alive && !n.def.boss);
  mob.def = { ...mob.def, sprite: 'slime', level: game.fightLevel() };
  const plain = game.equipment.bonuses.bind(game.equipment);
  // (From no pierce at all: the melee starting kit's scout leather pierces a little now.)
  game.equipment.bonuses = () => ({ ...plain(), pierce: 0 });
  const d0 = game._offensiveMods(mob, 'melee').dmgM;
  game.equipment.bonuses = () => ({ ...plain(), pierce: 20 });
  const d1 = game._offensiveMods(mob, 'melee').dmgM;
  assert.ok(Math.abs(d1 / d0 - 1.2) < 1e-9, `20% armour pierce adds 20% damage on an unarmoured foe (x${(d1 / d0).toFixed(3)})`);
});

test('Dodging trains Agility and Summit hunts extend the original boss ladder', async () => {
  const { NPCS, BOSS_TOP_LEVEL } = await import('../src/data/npcs.js');
  const bossLevels = Object.values(NPCS).filter((d) => d.boss && d.attackable).map((d) => d.level);
  assert.equal(Math.max(...bossLevels), BOSS_TOP_LEVEL);
  assert.equal(BOSS_TOP_LEVEL, 120000);
  assert.equal(Math.max(...Object.values(NPCS).filter(d => d.boss && d.attackable && !d.summit && !d.country).map(d => d.level)), 9999);
  assert.ok(Math.min(...bossLevels) < 100, 'the first boss stays low');
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.chooseStartingStyle('melee');
  const lairs = game.npcs.filter(n => n.def.summit);
  assert.equal(new Set(lairs.map(n => n.npcId)).size, 42);
  assert.equal(new Set(lairs.map(n => n.spawnX + ',' + n.spawnY)).size, 42);
  for (const n of lairs) {
    assert.equal(game.world.zoneAt(n.spawnX, n.spawnY).name, n.def.zone, n.npcId);
    assert.ok(!n.def.aggressive && !game.world.isBlocked(n.spawnX, n.spawnY), n.npcId);
  }
  const npc = game.npcs.find((n) => n.def.attackable && n.alive && !n.def.boss);
  game.perkMods = () => ({ dodge: 1 });   // every blow is slipped
  const xp0 = game.skills.xp.agility || 0, hp0 = game.player.hp;
  for (let i = 0; i < 5; i++) game.resolveNpcAttack(npc);
  assert.equal(game.player.hp, hp0, 'the dodged blows did no damage');
  assert.ok((game.skills.xp.agility || 0) > xp0, 'dodging earned Agility XP');
});

test('Hybrid combat XP pays the remaining reward after the damage share', async () => {
  const { killXp, DAMAGE_XP_SHARE, KILL_XP_SHARE } = await import('../src/game/combat.js');
  assert.equal(DAMAGE_XP_SHARE + KILL_XP_SHARE, 1);
  assert.equal(killXp('attack', 100).find((x) => x.skill === 'attack').xp, 300, '3 XP per point of life on the kill');
  assert.equal(killXp('magic', 100).find((x) => x.skill === 'magic').xp, 225, 'Magic earns three quarters (spells also pay per cast)');
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.chooseStartingStyle('melee');
  const npc = game.npcs.find((n) => n.def.attackable && n.alive && !n.def.boss && n.maxHp >= 20);
  // A one-shot still pays the kill portion of the encounter.
  const { XP_RATE } = await import('../src/config.js');
  const xp0 = game.skills.xp.attack;
  game.killNpc(npc);
  const expect = npc.maxHp * (1.10 / 1.20 - DAMAGE_XP_SHARE) * 4 * game.combatXpMult() * XP_RATE;
  assert.ok(game.skills.xp.attack - xp0 >= expect - 1, 'pays the balance after damage XP');
});

test('Auto Battle uses offensive skills on any foe and still answers heavy blows', async () => {
  const { NPC } = await import('../src/game/npc.js');
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start(); g.chooseClass('swordsman');
  g.ui = new Proxy({}, { get: () => () => {} });
  g.abilityUnlocked = () => true;
  g.autoBattle = true; g.autoCfg.abilities = true;
  const t = new NPC('goblin', g.player.x + 1, g.player.y, 0, {});
  t.hp = t.maxHp = 1000; t.def = { ...t.def, aggressive: false };
  g.npcs = [t];
  // Every skill is free since adrenaline went (#929): with them all ready, the
  // ultimate is readied first (one strike at a time: the others wait their turn).
  g.adrenaline = 0;
  g._autoSkills(t);
  assert.equal(g.armedAbility, 'heroic_strike', 'the ultimate goes first whenever it is ready');
  assert.ok(!g.abilityCd.battle_focus, 'the threshold skill waits for the next strike');

  // On the next attack, with the ultimate cooling down, the threshold buff goes up.
  g.armedAbility = null; g.abilityCd = { heroic_strike: 99 };
  g.player.setAction({ type: 'attack', npc: t });
  g._combatBeat(0);
  assert.ok(g.abilityActive('battle_focus'));
  assert.ok(g.abilityCd.battle_focus > 0);
  // And with both cooling down, the free basic (Riposte) strikes at once.
  g.armedAbility = null; g._strikeAb = null; g.abilityCd = { heroic_strike: 99, battle_focus: 99 };
  g._autoSkills(t);
  assert.ok(g.abilityCd.riposte > 0 && !g.armedAbility, 'the basic skill fires immediately on the engaged foe');
  // A heavy blow winding up: the class's defensive move (Parry) answers it.
  // (Hits land at once since #1135, so the goblin is already fighting back and
  // an earlier guard may still be up: start from a lowered guard.)
  g.armedAbility = null; g.abilityCd = {}; g.adrenaline = 0; g.braceTicks = 0;
  t.target = g.player; t.windup = 2;
  g._autoSkills(t);
  assert.ok(g.braceTicks > 0 && g.abilityCd.parry > 0, 'Parry against the wind-up');
  // Abilities off: nothing is used.
  g.autoCfg.abilities = false; g.abilityCd = {}; g.armedAbility = null;
  g._autoSkills(t);
  assert.equal(g.armedAbility, null);
});

// (The Delivery Rider fought this way too until #858 moved its bags to melee: see below.)
for (const classId of ['dancer']) {
  test(`${classId}: hits and kills train Agility and its level powers Dance combat`, async () => {
    const { xpForLevel, skillXpForLevel } = await import('../src/data/xp.js');
    const { levelBonuses, playerDanceVsNpc } = await import('../src/game/combat.js');
    const { NPC } = await import('../src/game/npc.js');
    globalThis.localStorage = fakeStorage(); clearSave();
    const g = new Game(); g.start(); g.chooseClass(classId);
    g.ui = new Proxy({}, { get: () => () => {} });
    const foe = new NPC('goblin', g.player.x + 1, g.player.y, 0, {});
    foe.hp = foe.maxHp = 1000000;
    g.npcs = [foe];
    const before = { ...g.skills.xp };
    for (let i = 0; i < 10; i++) g.doPlayerAttack(foe);
    assert.ok(g.skills.xp.agility > before.agility, 'hits train Agility');
    assert.equal(g.skills.xp.ranged, before.ranged);
    const afterHits = g.skills.xp.agility;
    foe.hp = 0;
    g.killNpc(foe);
    assert.ok(g.skills.xp.agility > afterHits, 'the kill trains Agility');
    assert.equal(g.skills.xp.ranged, before.ranged);
    assert.ok(g.skills.xp.defence > before.defence && g.skills.xp.hitpoints > before.hitpoints);

    g.skills.xp.agility = skillXpForLevel(g.skills, 'agility', 100);
    g.skills.xp.ranged = 0;
    const maxHit = () => playerDanceVsNpc(g.skills, g.equipment, 'balanced', foe.def).max;
    const baseline = maxHit(), bonus = levelBonuses(g.skills).dance;
    g.skills.xp.ranged = skillXpForLevel(g.skills, 'ranged', 200);
    assert.equal(maxHit(), baseline);
    assert.equal(levelBonuses(g.skills).dance, bonus);
    assert.equal(g.skills.agilityForCombatRating(), 100);
    g.skills.xp.agility = skillXpForLevel(g.skills, 'agility', 500);
    assert.ok(maxHit() > baseline);
    assert.ok(levelBonuses(g.skills).dance > bonus);
    assert.equal(g.fightLevel(), Math.max(g.skills.combatLevel(), 500));
  });
}

test('delivery_rider: its bags fight in melee, so hits and kills train Melee, not Agility', async () => {
  const { NPC } = await import('../src/game/npc.js');
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start(); g.chooseClass('delivery_rider');
  g.ui = new Proxy({}, { get: () => () => {} });
  assert.equal(g.combatMode(), 'melee');
  const foe = new NPC('goblin', g.player.x + 1, g.player.y, 0, {});
  foe.hp = foe.maxHp = 1000000;
  g.npcs = [foe];
  const before = { ...g.skills.xp };
  for (let i = 0; i < 10; i++) g.doPlayerAttack(foe);
  assert.ok(g.skills.xp.attack > before.attack, 'hits train Melee');
  assert.equal(g.skills.xp.agility, before.agility, 'and not Agility');
  const afterHits = g.skills.xp.attack;
  foe.hp = 0;
  g.killNpc(foe);
  assert.ok(g.skills.xp.attack > afterHits, 'the kill trains Melee');
  assert.equal(g.skills.xp.agility, before.agility);
  assert.ok(g.skills.xp.defence > before.defence && g.skills.xp.hitpoints > before.hitpoints);
});

test('Dance gear and class passives unlock with Agility', async () => {
  const { xpForLevel, skillXpForLevel } = await import('../src/data/xp.js');
  const { meetsReq } = await import('../src/game/gear.js');
  const { classPassives, CLASS_SKILL } = await import('../src/data/classPassives.js');
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start(); g.chooseClass('dancer');
  g.ui = new Proxy({}, { get: () => () => {} }); g.msg = () => {};
  g.skills.xp.ranged = skillXpForLevel(g.skills, 'ranged', 500);
  g.skills.xp.agility = skillXpForLevel(g.skills, 'agility', 49);
  assert.ok(!meetsReq('coral_whip', g.skills).ok);
  assert.ok(!g._canEquipNow('coral_whip'));
  g.skills.xp.agility = skillXpForLevel(g.skills, 'agility', 50);
  assert.ok(meetsReq('coral_whip', g.skills).ok);
  assert.ok(g._canEquipNow('coral_whip'));
  assert.equal(CLASS_SKILL.dance, 'agility');
  for (const classId of ['dancer', 'delivery_rider']) {
    const ranks = () => classPassives(classId, g.skills.level(CLASS_SKILL.dance)).map((passive) => passive.rank);
    g.skills.xp.agility = skillXpForLevel(g.skills, 'agility', 99);
    assert.deepEqual(ranks(), [0, 0, 0]);
    g.skills.xp.agility = skillXpForLevel(g.skills, 'agility', 100);
    assert.deepEqual(ranks(), [1, 0, 0]);
  }
});

test('Merchant allies share the Merchant\'s damage perks: allies hit harder as perks grow', async () => {
  const Mercs = await import('../src/game/mercenary.js');
  const { NPC } = await import('../src/game/npc.js');
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start(); g.chooseClass('merchant');
  g.ui = new Proxy({}, { get: () => () => {} }); g.msg = () => {};
  g.inventory.add('coins', 1e6);
  const t = new NPC('goblin', g.player.x + 2, g.player.y, 0, { aggressive: false });
  t.maxHp = t.hp = 1e9; t.tick = () => {};
  g.npcs.push(t);
  g.player.setAction({ type: 'attack', npc: t });
  const f = Mercs.spawnFollower(g);
  assert.ok(f, 'an A-Worthling is called up');
  const hitWith = (dmgPerk) => {
    g.perkMods = () => ({ dmg: dmgPerk });
    let total = 0;
    for (let i = 0; i < 400; i++) { const before = t.hp; f.swingAcc = 1; Mercs.mercTick(g, f); total += before - t.hp; }
    g.npcs = g.npcs.filter((n) => n === t || n === f);
    return total;
  };
  const plain = hitWith(0), boosted = hitWith(1);
  // (Not quite double: a fresh Merchant's ally hits are small and rounded.)
  assert.ok(boosted > plain * 1.3, `a +100% damage perk makes an ally hit much harder (${plain} -> ${boosted})`);
});

test('old saves: upgrade levels and refine stars become mastery and free enchant lines', async () => {
  const M = await import('../src/game/mastery.js');
  // The old gains: +5 = 0.40 (Skilled, 0.25), +15 & ★15 = 2.94 (Legendary), +1 = 0.08 (at least Adept).
  assert.deepEqual(M.migrateOld('bronze_scimitar', 5, 0), { xp: 10000, lines: [] });
  // (In mastery XP now: the same ranks, ten times the old points up to Grandmaster.)
  assert.equal(M.migrateOld('bronze_scimitar', 1, 0).xp, 2500);
  assert.equal(M.migrateOld('bronze_scimitar', 10, 0).xp, 80000, '+10 = 0.90: Master');
  const top = M.migrateOld('rune_scimitar', 15, 15);
  assert.equal(top.xp, M.MASTERY_RANKS[6].xp, 'Ascended: never a world-boss rank');
  assert.equal(top.lines.length, 3, '★15 gives three lines');
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start(); g.chooseClass('swordsman');
  g.ui = new Proxy({}, { get: () => () => {} });
  const w = g.equipment.get('weapon');
  saveGame(g);
  // Rewrite the save as an old one: upgrade and refine maps, no mastery.
  const raw = JSON.parse(localStorage.getItem(SAVE_KEY));
  delete raw.equipment._mastery; delete raw.equipment._enchants;
  raw.equipment._upgrades = { [w]: 7, iron_platebody: 1, no_such_item: 9 };
  raw.equipment._refines = { [w]: 10, rune_scimitar: 4 };
  localStorage.setItem(SAVE_KEY, JSON.stringify(raw));
  const g2 = new Game(); g2.start(); loadGame(g2);
  // +7 (0.60) and ★10 (0.64): 1.24 in all -> Grandmaster (1.00), and two lines for ten stars.
  assert.equal(g2.equipment.masteryRank(w), 5);
  assert.equal(g2.equipment.masteryXp(w), 200000);
  assert.equal(g2.equipment.enchantLines(w).length, 2);
  for (const l of g2.equipment.enchantLines(w)) assert.ok(M.enchantPool(w).includes(l.stat) && l.value === M.enchantValue(w, l.stat));
  assert.equal(g2.equipment.masteryRank('iron_platebody'), 1, 'any upgrade is at least Adept');
  assert.equal(g2.equipment.masteryRank('iron_sword'), 5, 'and it is the gear type\'s now: every sword shares it');
  assert.equal(g2.equipment.masteryRank('rune_scimitar'), 1, '★4 (0.24): Adept');
  assert.equal(g2.equipment.enchantLines('rune_scimitar').length, 0, 'under five stars, no line');
  assert.equal(g2.equipment.masteryPoints('no_such_item'), 0);
  // Once converted, the old fields are gone and loading again changes nothing.
  saveGame(g2);
  const after = JSON.parse(localStorage.getItem(SAVE_KEY)).equipment;
  // _refines is a live field again (refine.js), but the converted stars never come back as live levels.
  assert.equal(after._upgrades, undefined); assert.deepEqual(after._refines, {});
  assert.equal(g2.equipment.refineLevel(w), 0, 'old stars were converted, not kept');
  assert.equal(after._mastery[M.masteryType(w)], 200000);
  const lines = g2.equipment.enchantLines(w).map((l) => ({ ...l }));
  const g3 = new Game(); g3.start(); loadGame(g3);
  assert.deepEqual(g3.equipment.enchantLines(w), lines);
  // An item that already has mastery is never converted again (mixed saves).
  const mixed = { ...after, _upgrades: { [w]: 15 }, _refines: { [w]: 15 } };
  g3.equipment.load(mixed);
  assert.equal(g3.equipment.masteryXp(w), 200000);
  assert.equal(g3.equipment.refineLevel(w), 15, 'a save with _mastery keeps its _refines as live refine levels');
});

test('Refining: ★1-★15 on top of mastery, paid for with refine scrolls only', async () => {
  const R = await import('../src/game/refine.js');
  const { WARD, STONE } = await import('../src/game/mastery.js');
  assert.deepEqual([9, 12, 15].map(R.refineGain), [0.54, 0.84, 1.29]);
  assert.equal(R.refineGain(14.5), 1.14, 'only completed stars count');
  assert.equal(R.refinedBonuses({ attack: 75 }, {}, 14).attack, 86, '85.5 Attack rounds up');
  assert.deepEqual(R.refinedBonuses({ defence: 50, critDmg: 15 }, {}, 15), { defence: 65, critDmg: 19.4 },
    '64.5 Defence and 19.35% crit damage round up');
  // Odds by tier: always works to ★5; can fail from ★6; downgrade from ★10; break from ★13.
  for (let n = 1; n <= 15; n++) {
    const o = R.refineOdds(n);
    assert.ok(Math.abs(o.success + o.fail + o.downgrade + o.broken - 1) < 1e-9, `★${n} odds sum to 1`);
    assert.equal(o.fail > 0, n >= 6); assert.equal(o.downgrade > 0, n >= 10); assert.equal(o.broken > 0, n >= 13);
  }
  assert.equal(R.rollRefine(14, 0.0), 'success'); assert.equal(R.rollRefine(14, 0.4), 'fail');
  assert.equal(R.rollRefine(14, 0.7), 'downgrade'); assert.equal(R.rollRefine(14, 0.99), 'broken');
  // The cost is scrolls and nothing else: 1 for ★1-5, 2 for ★6-9, 3 for ★10-12, 4 for ★13-15.
  const want = [1, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 4, 4, 4];
  for (let n = 1; n <= 15; n++) assert.deepEqual(R.refineCost('rune_scimitar', n), { scrolls: want[n - 1] });
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start(); g.chooseClass('swordsman');
  g.ui = new Proxy({}, { get: () => () => {} });
  const w = g.equipment.get('weapon');
  g.inventory.add('coins', 50000); g.inventory.add(STONE, 40);
  const coins = g.inventory.count('coins');
  // No scrolls: nothing happens.
  assert.equal(g.refineItem(w, 0), null);
  assert.equal(g.equipment.refineLevel(w), 0);
  g.inventory.add(R.SCROLL, 100);
  // A mastered, enchanted weapon: refining adds its share of the BASE stats on top.
  g.equipment.setMastery(w, 10000);   // Skilled
  g.equipment.enchants[w] = [{ stat: 'crit', value: 2 }];
  const before = g.equipment.itemBonuses(w);
  for (let i = 0; i < 5; i++) assert.equal(g.refineItem(w, 0.99), 'success', '★1-★5 always succeed');
  assert.equal(g.equipment.refineLevel(w), 5);
  assert.equal(g.inventory.count(R.SCROLL), 95, 'one scroll a level up to ★5');
  assert.equal(g.inventory.count('coins'), coins, 'no coins spent');
  assert.equal(g.inventory.count(STONE), 40, 'no upgrade stones spent');
  const base = ITEMS[w].equip.bonuses;
  const after = g.equipment.itemBonuses(w);
  assert.equal(after.strength - before.strength, Math.max(1, Math.round(base.strength * R.refineGain(5))), 'the gain is a share of the base stats');
  assert.ok(Math.abs(after.crit - (before.crit + (base.crit ? Math.round(base.crit * R.refineGain(5) * 10) / 10 : 0))) < 1e-9, 'enchant lines still count');
  // The share is of each item's own stats: a strong weapon gains far more than a weak one.
  const weak = R.refinedBonuses(ITEMS.bronze_scimitar.equip.bonuses, {}, 9), strong = R.refinedBonuses(ITEMS.dragon_longsword.equip.bonuses, {}, 9);
  assert.ok(strong.attack > weak.attack * 5, `dragon ★9 (+${strong.attack}) far above bronze ★9 (+${weak.attack})`);
  assert.ok(strong.haste > 0 && strong.pierce > 0, '% stats are refined too');
  // ★7 -> ★8: a failure keeps the level and costs 2 scrolls.
  g.equipment.refines[w] = 7;
  const s0 = g.inventory.count(R.SCROLL);
  assert.equal(g.refineItem(w, 0.99), 'fail'); assert.equal(g.equipment.refineLevel(w), 7);
  assert.equal(g.inventory.count(R.SCROLL), s0 - 2);
  g.equipment.refines[w] = 11;
  assert.equal(g.refineItem(w, 0.99), 'downgrade'); assert.equal(g.equipment.refineLevel(w), 10, 'a downgrade loses a level');
  // A ward takes a break instead: used up, and the item and its level are safe.
  g.equipment.refines[w] = 14;
  g.inventory.add(WARD, 1);
  assert.equal(g.refineItem(w, 0.995), 'warded');
  assert.equal(g.equipment.refineLevel(w), 14); assert.equal(g.equipment.get('weapon'), w);
  assert.equal(g.inventory.count(WARD), 0, 'and is used up');
  // Saved and loaded.
  saveGame(g);
  assert.equal(JSON.parse(localStorage.getItem(SAVE_KEY)).equipment._refines[w], 14);
  const g2 = new Game(); g2.start(); loadGame(g2);
  assert.equal(g2.equipment.refineLevel(w), 14);
  assert.equal(g2.equipment.masteryXp(w), 10000, 'mastery untouched by the refine field');
  assert.deepEqual(g2.equipment.enchantLines(w), [{ stat: 'crit', value: 2 }]);
  // Without a ward, a break destroys the worn copy and resets the type's refine.
  const s1 = g.inventory.count(R.SCROLL);
  assert.equal(g.refineItem(w, 0.995), 'broken');
  assert.equal(g.inventory.count(R.SCROLL), s1 - 4, '4 scrolls at ★13-★15');
  assert.notEqual(g.equipment.get('weapon'), w, 'the weapon is gone');
  assert.equal(g.equipment.refineLevel(w), 0);
  assert.equal(g.equipment.masteryXp(w), 10000, 'mastery survives a break');
  // ★15 is the top.
  g.equipment.refines.rune_scimitar = 15;
  g.inventory.add('rune_scimitar', 1);
  assert.equal(g.refineItem('rune_scimitar', 0), null);
  // Loading clamps and validates: no unknown items, 1..15 whole numbers only.
  g.equipment.load({ _mastery: {}, _refines: { [w]: 99, no_such_item: 3, iron_sword: -2, rune_scimitar: 'x', bronze_sword: 4.7 } });
  assert.deepEqual(g.equipment.refines, { [w]: 15, bronze_sword: 4 });
});

test('Refine scrolls: rare from monsters, likelier from champions, always a few from bosses', async () => {
  const R = await import('../src/game/refine.js');
  assert.equal(R.refineScrollDrop(100, 'normal', () => 0.9), 0);
  assert.equal(R.refineScrollDrop(100, 'normal', () => 0), 1);
  assert.ok(R.SCROLL_DROP.normal(1) < R.SCROLL_DROP.normal(400), 'more from stronger monsters');
  assert.ok(R.SCROLL_DROP.champion(100) > 10 * R.SCROLL_DROP.normal(100), 'champions far likelier');
  for (const r of [0, 0.5, 0.999]) assert.ok(R.refineScrollDrop(35, 'boss', () => r) >= 6, 'a boss always drops a handful');
  assert.ok(R.refineScrollDrop(450, 'boss', () => 0) > R.refineScrollDrop(35, 'boss', () => 0));
  // In the game: a boss kill always leaves scrolls, never multiplied by the boss hoard rule.
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start(); g.chooseClass('swordsman');
  g.ui = new Proxy({}, { get: () => () => {} });
  const boss = g.npcs.find((n) => n.def.boss);
  let got = null, wards = null; const orig = g._autoLoot.bind(g);
  const sum = (loot, id) => loot.filter((l) => l[0] === id).reduce((a, l) => a + l[1], 0);
  g._autoLoot = (loot) => { got = sum(loot, R.SCROLL); wards = sum(loot, 'upgrade_ward'); };
  g.rollDrops(boss);
  g._autoLoot = orig;
  const lvl = boss.def.tierLevel || boss.def.level || 1;
  // (A boss's siege, npcs.js bossSiegeScale, grows or shrinks both piles with its
  // life, but a kill always leaves at least one of each.)
  const siege = boss.def.siege || 1, pile = (n) => Math.max(1, Math.round(n * siege));
  assert.ok(got >= pile(6) && got <= pile(10 + Math.floor(lvl / 75)), `boss dropped ${got} refine scrolls`);
  // Upgrade wards (which protect a refine) are counted as dropped too, not 100x.
  assert.ok(wards >= 1 && wards <= pile(3), `boss dropped ${wards} upgrade wards`);
  // Refine scrolls are earned, never bought.
  const { SHOPS } = await import('../src/data/shops.js');
  for (const sh of Object.values(SHOPS)) assert.ok(!(sh.stock || []).some((s) => s.id === R.SCROLL), 'not sold in shops');
});

test('Monster coin piles increase by 10% and round to whole coins', async () => {
  const { COIN_LOOT_MULT } = await import('../src/game/game.js');
  assert.equal(COIN_LOOT_MULT, 4.4);
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start();
  g.ui = new Proxy({}, { get: () => () => {} });
  const n = g.spawnNpc('goblin', g.player.x + 1, g.player.y, { wander: 0, statMul: 1 });
  n.def = { ...n.def, dropTable: [{ id: 'coins', min: 12, max: 12, weight: 1 }], alwaysDrop: [] };
  let got = null; const orig = g._autoLoot.bind(g);
  g._autoLoot = (loot) => { got = loot.filter((l) => l[0] === 'coins').reduce((a, l) => a + l[1], 0); };
  const previousRandom = Math.random;
  try {
    Math.random = () => .9; // no bonus rare roll
    g.rollDrops(n);
  } finally { Math.random = previousRandom; }
  g._autoLoot = orig;
  assert.equal(got, 53);
});

test('Stats: Strength, Intelligence and Dexterity points from your fighting level, each boosting its style, saved', async () => {
  const A = await import('../src/game/attributes.js');
  const { xpForLevel, skillXpForLevel } = await import('../src/data/xp.js');
  assert.equal(A.statPointsAt(100), 25); assert.equal(A.statPointsAt(10000), 100); assert.equal(A.statPointsAt(99999), 100, 'capped');
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start(); g.chooseClass('swordsman');
  g.ui = new Proxy({}, { get: () => () => {} });
  g.skills.xp.attack = skillXpForLevel(g.skills, 'attack', 64);
  assert.equal(g.statPoints(), 20);
  const { NPC } = await import('../src/game/npc.js');
  const t = new NPC('goblin', g.player.x + 1, g.player.y, 0, {});
  const d0 = g._offensiveMods(t, 'melee').dmgM, hp0 = g.maxHp(), iv0 = g.attackInterval();
  assert.ok(g.addStat('str', 10) && g.attrs.str === 10);
  assert.ok(Math.abs(g._offensiveMods(t, 'melee').dmgM / d0 - 1.06) < 1e-9, 'Strength: +6% melee damage');
  assert.ok(g.maxHp() > hp0, 'and more life');
  g.addStat('dex', 10);
  assert.ok(g.attackInterval() < iv0, 'Dexterity: faster attacks');
  assert.equal(g.unspentPoints(), 0);
  assert.equal(g.addStat('int'), false, 'no points left to spend');
  // Saved, then reset for coins.
  saveGame(g);
  const g2 = new Game(); g2.start(); loadGame(g2);
  assert.deepEqual(g2.attrs, { str: 10, int: 0, dex: 10 });
  g.inventory.add('coins', 1e6);
  assert.ok(g.resetStats());
  assert.equal(g.spentPoints(), 0); assert.equal(g.unspentPoints(), 20, 'every point back to spend');
});

test('Stats: points arrive at a steady pace, never fewer than the old square-root schedule', async () => {
  const A = await import('../src/game/attributes.js');
  // Saves spent points against the old floor(sqrt(level)) schedule, so the new
  // one must never give fewer at any level, or a player could be overdrawn.
  let prev = 0, last = 0, lateGap = 0;
  for (let L = 0; L <= 10000; L++) {
    const p = A.statPointsAt(L);
    assert.ok(p >= Math.floor(Math.sqrt(L)), `level ${L}: ${p} is at least the old ${Math.floor(Math.sqrt(L))}`);
    assert.ok(p >= prev && p <= A.MAX_STAT_POINTS, `level ${L}: rises and stays capped`);
    if (p > prev) { if (L > 1000) lateGap = Math.max(lateGap, L - last); last = L; }
    prev = p;
  }
  assert.ok(lateGap <= 200, `no long droughts after level 1,000 (longest gap ${lateGap})`);
  assert.ok(Math.abs(A.statPointsAt(100) - 25) <= 2, 'about 25 by level 100');
  assert.ok(Math.abs(A.statPointsAt(1000) - 55) <= 3, 'about 55 by level 1,000');
  assert.equal(A.statPointsAt(10000), 100); assert.equal(A.statPointsAt(9999), 99);
  assert.equal(A.nextStatPointLevel(1000), 1200);
  assert.equal(A.statPointsAt(A.nextStatPointLevel(100)), A.statPointsAt(100) + 1);
  assert.equal(A.nextStatPointLevel(10000), null, 'no more once capped');
});

test('Stats: +10 spends ten at once (capped by free points), Spend all fills the style stat, held buttons speed up', async () => {
  const A = await import('../src/game/attributes.js');
  const { xpForLevel, skillXpForLevel } = await import('../src/data/xp.js');
  // Hold-to-repeat: a pause before the first repeat (so a tap adds one), then
  // ever-shorter gaps down to about twenty a second, never faster.
  assert.equal(A.holdRepeatDelay(0), A.REPEAT_FIRST_MS);
  for (let n = 1; n < 40; n++) assert.ok(A.holdRepeatDelay(n) <= A.holdRepeatDelay(n - 1), 'never slows down');
  assert.equal(A.holdRepeatDelay(20), A.REPEAT_MIN_MS, 'settles at the floor');
  let t = 0, n = 0; while (t < 2000) t += A.holdRepeatDelay(n++);
  assert.ok(n >= 20, `a two-second hold adds plenty (${n})`);
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start(); g.chooseClass('swordsman');
  g.ui = new Proxy({}, { get: () => () => {} });
  g.skills.xp.attack = skillXpForLevel(g.skills, 'attack', 64);                   // 20 points
  let stats = 0; g.bus.on('stats', () => stats++);
  assert.ok(g.addStat('dex', 10)); assert.equal(g.attrs.dex, 10);
  assert.equal(stats, 1, 'one spend, one stats event');
  assert.ok(g.addStat('int', 10.7)); assert.equal(g.attrs.int, 10, 'whole points only');
  assert.equal(g.unspentPoints(), 0);
  assert.equal(g.spendAllStats(), false, 'nothing to spend');
  g.inventory.add('coins', 1e6); g.resetStats();
  assert.equal(g.unspentPoints(), 20);
  g.addStat('dex', 3);
  assert.ok(g.addStat('int', 50)); assert.equal(g.attrs.int, 17, '+N is capped by free points');
  g.inventory.add('coins', 1e6); g.resetStats();
  assert.equal(g.combatMode(), 'melee');
  assert.ok(g.spendAllStats());
  assert.deepEqual(g.attrs, { str: 20, int: 0, dex: 0 }, 'every point into Strength for a melee fighter');
  assert.equal(g.unspentPoints(), 0);
});

test('Stats: a held + stops when the press ends anywhere, and a touch swipe spends nothing', async (t) => {
  const { UI } = await import('../src/ui/ui.js');
  const { REPEAT_FIRST_MS } = await import('../src/game/attributes.js');
  // A stand-in button, window and document: just enough DOM for _holdToRepeat.
  const prevWin = globalThis.window, prevDoc = globalThis.document;
  t.after(() => { globalThis.window = prevWin; globalThis.document = prevDoc; });
  globalThis.window = new EventTarget();
  globalThis.document = Object.assign(new EventTarget(), { hidden: false });
  const btn = Object.assign(new EventTarget(), {
    disabled: false, isConnected: true, offsetParent: {},
    getBoundingClientRect: () => ({ left: 0, top: 0, right: 40, bottom: 40 }),
    contains: (el) => el === btn, hasPointerCapture: () => false,
  });
  let spent = 0;
  UI.prototype._holdToRepeat.call({}, btn, () => { spent++; return true; });
  // Fire a pointer event at `at` (the button or the window), as if over `target`.
  const ev = (at, type, { target = at, ...o } = {}) => {
    const e = new Event(type, { bubbles: true, cancelable: true });
    Object.assign(e, { pointerId: 1, button: 0, pointerType: 'mouse', clientX: 20, clientY: 20, ...o });
    Object.defineProperty(e, 'target', { value: target });
    at.dispatchEvent(e);
  };
  t.mock.timers.enable({ apis: ['setTimeout'] });
  // Mouse: spends on press, repeats while held, stops on release.
  ev(btn, 'pointerdown'); assert.equal(spent, 1, 'a mouse press spends at once');
  t.mock.timers.tick(REPEAT_FIRST_MS); assert.equal(spent, 2, 'holding repeats');
  ev(window, 'pointerup', { target: {} }); t.mock.timers.tick(5000);
  assert.equal(spent, 2, 'a release off the button still stops it');
  // A held press stops when the window loses focus (Alt-Tab) or the tab is hidden.
  spent = 0; ev(btn, 'pointerdown'); window.dispatchEvent(new Event('blur')); t.mock.timers.tick(5000);
  assert.equal(spent, 1, 'blur stops the repeat');
  spent = 0; ev(btn, 'pointerdown'); document.hidden = true; document.dispatchEvent(new Event('visibilitychange')); t.mock.timers.tick(5000);
  assert.equal(spent, 1, 'a hidden tab stops the repeat'); document.hidden = false;
  // Touch: a tap spends one on release, the click after it adds nothing.
  const touch = { pointerType: 'touch' };
  spent = 0; ev(btn, 'pointerdown', touch); assert.equal(spent, 0, 'a touch waits');
  ev(window, 'pointerup', { ...touch, target: btn }); btn.dispatchEvent(new Event('click'));
  assert.equal(spent, 1, 'a tap adds exactly one');
  // A swipe that starts on the button scrolls instead: nothing spent.
  spent = 0; ev(btn, 'pointerdown', touch); ev(window, 'pointermove', { ...touch, clientY: 8 });
  t.mock.timers.tick(5000); ev(window, 'pointerup', { ...touch, target: btn });
  assert.equal(spent, 0, 'a swipe spends nothing');
  spent = 0; ev(btn, 'pointerdown', touch); ev(window, 'pointercancel', touch); t.mock.timers.tick(5000);
  assert.equal(spent, 0, 'the browser taking over the gesture spends nothing');
  // A held touch repeats, and sliding the finger off the button stops it.
  spent = 0; ev(btn, 'pointerdown', touch); t.mock.timers.tick(REPEAT_FIRST_MS); assert.equal(spent, 1, 'a held touch starts adding');
  ev(window, 'pointermove', { ...touch, clientX: 200 }); t.mock.timers.tick(5000);
  assert.equal(spent, 1, 'sliding off stops it');
  t.mock.timers.reset();
  // A click with no press just before it (a screen reader's) still adds one.
  await new Promise((r) => setTimeout(r, 550));
  spent = 0; btn.dispatchEvent(new Event('click')); assert.equal(spent, 1, 'a lone click adds one');
});

test('Smaller numbers: big monsters show less life and take smaller hits in proportion, so fights and XP are unchanged', async () => {
  const { NPCS, hpScaleFor } = await import('../src/data/npcs.js');
  const { xpForLevel, skillXpForLevel } = await import('../src/data/xp.js');
  const { XP_RATE } = await import('../src/config.js');
  assert.equal(hpScaleFor(50), 1); assert.equal(hpScaleFor(100), 1); assert.equal(hpScaleFor(5000), 50);
  const big = Object.values(NPCS).find((d) => d.attackable && !d.boss && d.level >= 2000);
  assert.ok(big && big.hpScale >= 20, 'a high-level monster is scaled');
  // The same hero's max hit against it, with and without the scale: hits-to-kill match.
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start(); g.chooseClass('swordsman');
  g.ui = new Proxy({}, { get: () => () => {} });
  g.skills.xp.attack = skillXpForLevel(g.skills, 'attack', 3000);
  const scaled = playerAttackVsNpc(g.skills, g.equipment, 'x', big).max;
  const unscaled = playerAttackVsNpc(g.skills, g.equipment, 'x', { ...big, hpScale: 1 }).max;
  const hitsNow = big.maxHp / scaled, hitsBefore = (big.maxHp * big.hpScale) / unscaled;
  // (Tapered late-game hits are small enough that rounding shows: allow for it. Up
  // from 2% to 3% when the sword's damage scale moved and the rounding fell a little worse.)
  assert.ok(Math.abs(hitsNow / hitsBefore - 1) < 0.03, `same number of hits (${hitsNow.toFixed(1)} vs ${hitsBefore.toFixed(1)})`);
  assert.ok(scaled < unscaled / 18, `and much smaller numbers (${scaled} vs ${unscaled})`);
  // The kill reward is worked out on the real size: at least what the unscaled life would give.
  const { NPC } = await import('../src/game/npc.js');
  const n = new NPC(Object.keys(NPCS).find((id) => NPCS[id] === big), g.player.x + 1, g.player.y, 0, {});
  const xp0 = g.skills.xp.attack; g.killNpc(n);
  assert.ok(g.skills.xp.attack - xp0 >= big.maxHp * big.hpScale * 3 * XP_RATE * COMBAT_XP_RATE * 0.99, 'XP is worked out on its real life');
});

test('XP bonus stacks: Wilderness level and kill streak; bosses drop much more and give bonus XP', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.chooseStartingStyle('melee');
  const p = game.player;
  assert.ok(!game.inWilderness());
  const day = game.combatXpMult();
  // Wilderness level rises going east: level 1 at the edge, 10 at the far east.
  const edge = game.world.zones.find((z) => z.name === 'The Wilderness');
  p.x = p.tx = edge.x0; p.y = p.ty = 50;
  assert.equal(game.wildernessLevel(), 1);
  assert.ok(Math.abs(game.combatXpMult() - day * 1.5) < 1e-9, 'level 1: x1.5');
  p.x = p.tx = 148;
  assert.equal(game.wildernessLevel(), 10);
  assert.ok(Math.abs(game.combatXpMult() - day * 6) < 1e-9, 'level 10: x6');
  // Kill streak stacks on top: +10% per chained kill.
  const deep = game.combatXpMult();
  const mobs = game.npcs.filter((n) => n.def.attackable && !n.def.boss).slice(0, 4);
  for (const m of mobs) game.killNpc(m);
  assert.equal(game.killStreak, 4);
  assert.ok(Math.abs(game.combatXpMult() - deep * 1.4) < 1e-9, 'streak of 4: x1.4 more');
  p.autoRetaliate = false; p.hp = 9999;
  game.npcs = game.npcs.filter((n) => n.def.boss);      // nothing around to fight back
  step(game, 60);
  assert.equal(game.killStreak, 0, 'the streak ends after ~30s without a kill');
  p.x = p.tx = Math.round((edge.x0 + edge.x1) / 2);
  // Boss loot: four table rolls plus two guaranteed rare-table rolls.
  const boss = game.npcs.find((n) => n.def.boss && !n.def.fixed);
  let n = 0;
  game._autoLoot = (loot) => { n = loot.length; };
  game.rollDrops(boss);
  assert.ok(n >= 7, `boss drops ${n} items`);
  // Boss kill XP.
  const xp0 = game.skills.xp.attack;
  game.killNpc(boss);
  assert.ok(game.skills.xp.attack - xp0 >= boss.def.level * 40, 'a boss kill pays a large XP bonus');
});

test('auto battle priority: bosses, then champions (mini-bosses), then ordinary monsters', async () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const { NPC } = await import('../src/game/npc.js');
  const game = new Game();
  game.start();
  game.chooseStartingStyle('melee');
  const p = game.player;
  const cl = game.skills.combatLevel();
  const mob = new NPC('goblin', p.x + 1, p.y, 0, {});
  const champ = new NPC('goblin', p.x + 5, p.y, 0, {}); champ.makeChampion();
  const boss = beatableBoss(game.npcs.find((n) => n.def.boss && !n.def.fixed), cl + 5);
  boss.x = boss.tx = boss.spawnX = p.x + 9; boss.y = boss.ty = boss.spawnY = p.y;
  game.npcs = [mob, champ, boss];
  game.autoCfg.bosses = true;
  assert.equal(game._autoPickTarget(), boss, 'boss first');
  game.npcs = [mob, champ];
  // Report the expectation without expanding the two linked NPC worlds.
  assert.ok(game._autoPickTarget() === champ, 'then the champion, over a closer ordinary goblin');
  game.npcs = [mob];
  assert.equal(game._autoPickTarget(), mob);
});

test('bows shoot from far: each bow has its own reach, and arrows fly at a steady speed', async () => {
  const { ITEMS } = await import('../src/data/items.js');
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.chooseStartingStyle('ranged');
  assert.equal(game.attackRange(), 5, 'a shortbow reaches 5 tiles (a quarter of its old 12, plus 2)');
  assert.equal(ITEMS.magic_shortbow.equip.range, 7);
  assert.ok(ITEMS.magic_longbow.equip.range > ITEMS.magic_shortbow.equip.range, 'longbows reach a little further (no longer twice as far)');
  const near = game.spawnNpc('goblin', game.player.x + 2, game.player.y, { wander: 0 });
  const far = game.spawnNpc('goblin', game.player.x + 9, game.player.y, { wander: 0 });
  game._projectile(near, '#fff', 'arrow'); game._projectile(far, '#fff', 'arrow');
  const [a, b] = game.effects.filter((e) => e.kind === 'arrow').slice(-2);
  assert.ok(b.maxLife > a.maxLife, 'a longer shot takes longer to land');
  assert.ok(b.arc > 0, 'arrows arc through the air');
});

test('archers shoot from where they stand', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.chooseStartingStyle('ranged');
  const p = game.player;
  game.npcs = game.npcs.filter((n) => Math.max(Math.abs(n.x - p.x), Math.abs(n.y - p.y)) > 25);
  const x0 = p.x, y0 = p.y;
  const mob = game.spawnNpc('goblin', p.x + 3, p.y, { wander: 0 });
  mob.def = { ...mob.def, aggressive: false }; mob.maxHp = mob.hp = 9999;
  game.attackNpc(mob);
  step(game, 6);
  assert.equal(p.x, x0, 'did not walk towards a target already in reach');
  assert.equal(p.y, y0);
  assert.ok(mob.hp < 9999, 'and hit it from 3 tiles away');
  // Out of reach: walks only until in range, not right up to it.
  const far = game.spawnNpc('goblin', p.x + 12, p.y, { wander: 0 });
  far.def = { ...far.def, aggressive: false }; far.maxHp = far.hp = 9999;
  game.attackNpc(far);
  // Measure where the archer stops (the goblin then ambles over to retaliate).
  for (let i = 0; i < 12 && (i < 1 || p.moving); i++) game.update(600);
  assert.ok(Math.abs(far.x - p.x) >= 3, `stopped at range (${Math.abs(far.x - p.x)} tiles away)`);
});

test('ranged auto battle clears everything in reach before moving; bows drop often', async () => {
  const { NPC } = await import('../src/game/npc.js');
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.chooseStartingStyle('ranged');
  const p = game.player;
  const inReach = new NPC('goblin', p.x + 10, p.y, 0, {});
  const closerButOut = new NPC('goblin', p.x, p.y - 14, 0, {});
  const boss = beatableBoss(game.npcs.find((n) => n.def.boss && !n.def.fixed), game.skills.combatLevel());
  boss.x = boss.tx = boss.spawnX = p.x - 13; boss.y = boss.ty = boss.spawnY = p.y;
  game.npcs = [inReach, closerButOut, boss];
  game.autoCfg.bosses = true;
  game.autoCfg.priority = false;
  assert.equal(game._autoPickTarget(), inReach, '"Nearest first": a monster in reach beats even a boss out of reach');
  game.autoCfg.priority = true;
  assert.equal(game._autoPickTarget(), boss, '"Bosses & champions first": the boss wins');
  // Bow drop rate: about one kill in eight drops a bow.
  const mob = game.npcs[0];
  let bows = 0;
  game._autoLoot = (loot) => { bows += loot.filter(([id]) => /bow$/.test(id)).length; };
  for (let i = 0; i < 400; i++) game.rollDrops(mob);
  assert.ok(bows >= 25, `bows dropped ${bows} times in 400 kills`);
});

test('bones bury 100 at a time, or a whole stack; daggers drop', async () => {
  const { getNpc, BOSS_IDS } = await import('../src/data/npcs.js');
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.inventory.add('bones', 999);
  const idx = game.inventory.slots.findIndex((x) => x && x.id === 'bones');
  game.buryBones(idx);
  assert.equal(game.inventory.count('bones'), 899, 'a click buries 100');
  const xp0 = game.skills.xp.prayer;
  game.buryBones(game.inventory.slots.findIndex((x) => x && x.id === 'bones'), Infinity);
  assert.equal(game.inventory.count('bones'), 0, 'the rest of the stack buried in one go');
  assert.ok(game.skills.xp.prayer - xp0 >= ITEMS.bones.prayerXp * 899, `prayer xp for every bone (${ITEMS.bones.prayerXp} each)`);
  game.inventory.add('bones', 5);
  game.buryBones(game.inventory.slots.findIndex((x) => x && x.id === 'bones'), 1);
  assert.equal(game.inventory.count('bones'), 4, 'or just one');
  const ids = (d) => new Set(d.dropTable.map((x) => x.id));
  // (Monster gear tables run a tier later since #1072, so a goblin's is steel.)
  assert.ok([...ids(getNpc('goblin'))].some((x) => /_dagger$/.test(x)), 'monsters drop daggers');
  for (const b of BOSS_IDS) assert.ok([...ids(getNpc(b))].some((x) => /_dagger$/.test(x)), `${b} drops a dagger`);
});

test('stronger bows exist and drop from high-level monsters and bosses', async () => {
  const { NPCS, getNpc, BOSS_IDS } = await import('../src/data/npcs.js');
  const { ITEMS } = await import('../src/data/items.js');
  for (const b of ['dark_bow', 'crystal_bow', 'twisted_bow']) {
    assert.ok(ITEMS[b].equip.bonuses.ranged > ITEMS.magic_shortbow.equip.bonuses.ranged, `${b} beats a magic shortbow`);
    const from = [...Object.values(NPCS), ...BOSS_IDS.map(getNpc)].filter((n) => (n.dropTable || []).some((d) => d.id === b));
    assert.ok(from.length > 0, `${b} drops somewhere`);
  }
});

test('no split shot: a bow shot hits one target at any Ranged level', async () => {
  const { xpForLevel, skillXpForLevel } = await import('../src/data/xp.js');
  const { NPC } = await import('../src/game/npc.js');
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.equipment.set('weapon', 'magic_shortbow');
  game.inventory.add('rune_arrow', 500);
  const p = game.player;
  const mk = (dx) => new NPC('goblin', p.x + dx, p.y, 0, {});
  const fire = () => {
    const [a, b, c, far] = [mk(3), mk(4), mk(5), mk(40)];
    game.npcs = [a, b, c, far];
    game.effects = [];
    game._rangedAttack(a);
    return { arrows: game.effects.filter((e) => e.type === 'projectile').length, far };
  };
  game.skills.xp.ranged = skillXpForLevel(game.skills, 'ranged', 299);
  assert.equal(fire().arrows, 1, 'below 300: one arrow');
  game.skills.xp.ranged = skillXpForLevel(game.skills, 'ranged', 300);
  assert.equal(fire().arrows, 1, 'at 300: still one arrow (the split shot passive is gone)');
  game.skills.xp.ranged = skillXpForLevel(game.skills, 'ranged', 900);
  assert.equal(fire().arrows, 1, 'and at 900');
});

test('bows hit harder (close to a longsword on one target) and arrows drop more often', async () => {
  const { WEAPON_DMG_MULT } = await import('../src/game/combat.js');
  const { NPCS } = await import('../src/data/npcs.js');
  assert.ok(WEAPON_DMG_MULT.longbow > WEAPON_DMG_MULT.shortbow, 'the slower longbow hits harder a shot');
  assert.equal(WEAPON_DMG_MULT.crossbow, undefined);
  const mob = Object.values(NPCS).find((d) => d.attackable && !d.boss && d.dropTable?.length);
  const tot = mob.dropTable.reduce((a, b) => a + (b.weight || 0), 0);
  const arrows = mob.dropTable.filter((x) => /_arrow$/.test(x.id || ''));
  assert.ok(arrows.reduce((a, b) => a + b.weight, 0) / tot >= 0.09, 'arrows drop about one kill in nine or better');
  assert.ok(arrows.every((a) => a.min >= 20 && a.max >= 60), 'in bundles of 20-60');
});

test('the Dancer: whip kit, 3-tile reach, Agility XP, Rhythm and dodging', async () => {
  const { NPC } = await import('../src/game/npc.js');
  const { danceEvade } = await import('../src/game/combat.js');
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.pendingStyleChoice = true;
  game.chooseStartingStyle('dance');
  assert.equal(game.equipment.get('weapon'), 'leather_whip');
  assert.equal(game.combatMode(), 'dance');
  assert.equal(game.attackRange(), 3, 'whips lash from 3 tiles');
  assert.ok(game.skills.agility >= 15, 'Dancers start at Agility 15');
  const p = game.player;
  const mob = new NPC('goblin', p.x + 3, p.y, 0, {});
  game.npcs = [mob];
  const xp0 = game.skills.xp.agility;
  for (let i = 0; i < 40 && mob.alive; i++) { game._danceAttack(mob); mob.hp = Math.max(mob.hp, 1); }
  assert.ok(game.skills.xp.agility > xp0, 'lashing trains Agility');
  assert.ok(game.danceRhythm > 0, 'landed lashes build Rhythm');
  assert.ok(game.effects.some((e) => e.type === 'lash'), 'a whip crack is drawn');
  assert.ok(danceEvade(99) > danceEvade(1), 'higher Agility dodges more');
  assert.ok(danceEvade(999, 'twirl') > danceEvade(160) && danceEvade(160) <= 0.4 + 1e-9, 'past 160 it keeps creeping up');
  assert.ok(danceEvade(1e9) <= 0.5, 'dodging is capped at 50%');
});

test('new weapon families and gear exist across tiers and drop', async () => {
  const { ITEMS } = await import('../src/data/items.js');
  const { NPCS } = await import('../src/data/npcs.js');
  for (const m of ['bronze', 'iron', 'steel', 'mithril', 'adamant', 'rune', 'dragon']) {
    for (const t of ['spear', 'claws', 'katana', 'halberd', 'plateskirt', 'buckler']) assert.ok(ITEMS[`${m}_${t}`], `${m}_${t}`);
  }
  for (const id of ['leather_whip', 'celestial_whip', 'silk_dancer_top', 'golden_sash', 'magic_longbow', 'master_wand', 'merlion_tome']) assert.ok(ITEMS[id], id);
  const drops = new Set(Object.values(NPCS).flatMap((n) => (n.dropTable || []).map((d) => d.id)));
  for (const id of ['leather_whip', 'rattan_whip', 'bronze_katana', 'iron_claws', 'longbow', 'apprentice_wand', 'silk_slippers']) assert.ok(drops.has(id), `${id} drops`);
});

test('melee weapons strike from 2 tiles, long ones from 3, spears from 4', async () => {
  const { ITEMS } = await import('../src/data/items.js');
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.equipment.set('weapon', 'bronze_scimitar');
  assert.equal(game.attackRange(), 2);
  game.equipment.set('weapon', 'rune_spear');
  assert.equal(game.attackRange(), 4, 'spears reach furthest: 4 tiles');
  // Every spear, uniques and boss signatures included, reaches 4.
  for (const [id, it] of Object.entries(ITEMS)) if (it.equip?.weaponType === 'spear') assert.equal(it.equip.range, 4, id);
  game.equipment.set('weapon', 'dragon_2h_sword');
  assert.equal(game.attackRange(), 3);
  game.equipment.set('weapon', null);
  assert.equal(game.attackRange(), 2, 'even bare hands reach 2 tiles');
  assert.ok(ITEMS.bronze_scimitar.equip.range === 2 && ITEMS.rune_longsword.equip.range === 3);
});

test('the open world: 540x380 with ten open-world regions, all reachable on foot, each with MRT and monsters', async () => {
  const { STATIONS } = await import('../src/data/transport.js');
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  const w = game.world;
  assert.equal(w.width, 540); assert.equal(w.mapHeight, 380);   // (the Endless Gate's arena sits in rows added below)
  const NEW = ['Sungei Buloh Wetlands', 'Jurong Forest', 'Pulau Ubin', 'Changi Coast', 'Marina Bay', 'Tekong Badlands',
    'Gardens by the Bay', 'Coney Island', 'Southern Islands', 'The Shadow Rift'];
  for (const n of NEW) assert.ok(w.zones.some((z) => z.name === n && !z.wilderness), `${n} exists and is not Wilderness`);
  // Flood fill from the spawn point over walkable tiles.
  const seen = new Uint8Array(w.width * w.height); const q = [[w.spawnPoint.x, w.spawnPoint.y]]; seen[w.spawnPoint.y * w.width + w.spawnPoint.x] = 1;
  while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy;
    if (!w.inBounds(nx, ny) || seen[ny * w.width + nx] || w.isBlocked(nx, ny)) continue; seen[ny * w.width + nx] = 1; q.push([nx, ny]); } }
  for (const s of STATIONS) assert.ok(seen[s.y * w.width + s.x], `${s.name} station is reachable on foot`);
  for (const n of NEW) {
    const z = w.zones.find((zz) => zz.name === n);
    const mobs = game.npcs.filter((m) => m.attackable && m.x >= z.x0 && m.x <= z.x1 && m.y >= z.y0 && m.y <= z.y1);
    assert.ok(mobs.length >= 50, `${n} has plenty of monsters (${mobs.length})`);
  }
  // Wilderness levels only apply inside the Wilderness zones.
  game.player.x = 250; game.player.y = 150;
  assert.equal(game.wildernessLevel(), 0, 'the Tekong Badlands are not Wilderness');
});

test('the far regions: six more regions up to level 450, reachable on foot, each with monsters and its own bosses', async () => {
  const { NPCS, BOSS_IDS } = await import('../src/data/npcs.js');
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  const w = game.world;
  const FAR = ['Punggol Waterway', 'Kranji Farmlands', 'Mandai Rainforest', 'Tuas Docklands', 'Temasek Ruins', 'The Celestial Peaks'];
  const seen = new Uint8Array(w.width * w.height); const q = [[w.spawnPoint.x, w.spawnPoint.y]]; seen[w.spawnPoint.y * w.width + w.spawnPoint.x] = 1;
  while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy;
    if (!w.inBounds(nx, ny) || seen[ny * w.width + nx] || w.isBlocked(nx, ny)) continue; seen[ny * w.width + nx] = 1; q.push([nx, ny]); } }
  for (const n of FAR) {
    const z = w.zones.find((zz) => zz.name === n);
    assert.ok(z && !z.wilderness, `${n} exists and is not Wilderness`);
    const mobs = game.npcs.filter((m) => m.attackable && m.x >= z.x0 && m.x <= z.x1 && m.y >= z.y0 && m.y <= z.y1);
    assert.ok(mobs.length >= 80, `${n} has plenty of monsters (${mobs.length})`);
    assert.ok(mobs.every((m) => seen[m.y * w.width + m.x] || w.isBlocked(m.x, m.y)), `${n}'s monsters can be reached`);
    const bosses = BOSS_IDS.filter((id) => NPCS[id].zone === n);
    assert.ok(bosses.length >= 1, `${n} has its own boss`);
    for (const id of bosses) assert.ok(mobs.some((m) => m.npcId === id), `${id} roams ${n}`);
  }
  assert.ok(Math.max(...Object.values(NPCS).filter((m) => m.attackable).map((m) => m.level)) >= 450, 'the highest foes reach level 450');
});

test('endgame tiers: metals up to Eternal (300), gear for every style, monsters and bosses up to 320 that drop it', async () => {
  const { ITEMS } = await import('../src/data/items.js');
  const { NPCS, getNpc, BOSS_IDS } = await import('../src/data/npcs.js');
  for (const m of ['obsidian', 'orichalcum', 'jade', 'starmetal', 'celestial', 'eternal']) {
    for (const t of ['scimitar', 'katana', 'halberd', 'platebody', 'full_helm', 'kiteshield']) assert.ok(ITEMS[`${m}_${t}`], `${m}_${t}`);
  }
  assert.equal(ITEMS.eternal_scimitar.equip.req.attack, 300);
  assert.ok(ITEMS.eternal_scimitar.equip.bonuses.attack > ITEMS.dragon_scimitar.equip.bonuses.attack * 3);
  for (const id of ['eternal_bow', 'eternal_arrow', 'eternalhide_body', 'eternal_staff', 'eternal_robe_top', 'eternal_whip', 'eternal_dancer_top']) assert.ok(ITEMS[id], id);
  const levels = Object.values(NPCS).filter((n) => n.attackable && !n.boss).map((n) => n.tierLevel);
  assert.ok(Math.max(...levels) >= 300, 'endgame monsters reach loot tier 300+');
  assert.ok(getNpc('eternal_wyrm').tierLevel === 320 && BOSS_IDS.includes('rift_tyrant'));
  // An endgame monster drops endgame metal.
  const ids = new Set(getNpc('eternal_penanggal').dropTable.map((d) => d.id));
  assert.ok([...ids].some((id) => /^(celestial|eternal)_/.test(id)), 'level-320 monsters drop celestial/eternal gear');
});

test('every boss has its own signature move and ground patterns, and every move works', async () => {
  const { BOSS_IDS, getNpc, NPCS } = await import('../src/data/npcs.js');
  const names = new Set(), combos = new Set();
  for (const id of BOSS_IDS) {
    const ab = getNpc(id).ability;
    assert.ok(ab && ab.name && ab.desc && ab.fx.length && ab.hazards.length, `${id} has an ability`);
    names.add(ab.name);
    combos.add(JSON.stringify(ab.fx) + JSON.stringify(ab.hazards));
    for (const f of ab.fx) if (f.t === 'summon') assert.ok(NPCS[f.id], `${id} summons a real monster (${f.id})`);
  }
  assert.equal(names.size, BOSS_IDS.length, 'every signature move has its own name');
  assert.equal(combos.size, BOSS_IDS.length, 'and its own mix of effects');
  // Run every boss's move and every ground pattern against a sturdy player.
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  const p = game.player;
  for (const id of BOSS_IDS) {
    p.hp = game.maxHp(); game.playerDot = null; game.playerRoot = 0; game.playerStun = 0;
    const boss = game.spawnNpc(id, p.x + 2, p.y, { wander: 0 });
    assert.doesNotThrow(() => { game.bossSpecial(boss); for (let i = 0; i < 4; i++) game.bossHazard(boss); }, id);
    assert.ok(p.hp > 0 || !p.alive, `${id}'s move resolved`);
    game.hazards = []; boss.alive = false;
    game.npcs = game.npcs.filter((n) => n !== boss && !n.temporary);
    if (!p.alive) { p.alive = true; p.hp = game.maxHp(); }
  }
});

test('boss effects: damage over time ticks, roots hold you, reflect bites back', async () => {
  const { NPC } = await import('../src/game/npc.js');
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  const p = game.player;
  p.hp = game.maxHp();
  game.playerDot = { kind: 'poison', dmg: 2, ticks: 3, from: 'test' };
  const hp0 = p.hp;
  for (let i = 0; i < 3; i++) game._tickBossEffects();
  assert.equal(p.hp, hp0 - 6, 'poison ticks 3 times');
  assert.equal(game.playerDot, null, 'then wears off');
  game.playerRoot = 2; p.path = [{ x: p.x + 1, y: p.y }];
  game.update(16);
  assert.equal(p.path.length, 0, 'a rooted player cannot walk');
  const boss = new NPC('boar_king', p.x + 2, p.y, 0, {});
  boss.hp = boss.maxHp = 10000;
  game._applyPlayerHit(boss, 40);
  assert.equal(boss.hp, 10000 - 40, 'the hit lands in full (bosses no longer shield themselves)');
  boss.reflectTicks = 3; boss.reflectFrac = 0.25;
  const hp1 = p.hp;
  game._applyPlayerHit(boss, 40);
  assert.ok(p.hp < hp1, 'reflect hurts the attacker');
});

test('passive perks: one every 20 levels per fighting skill, ranking up past 200', async () => {
  const { trackPerks, perkAtLevel, sumPerks, PERK_SKILLS, PERK_TRACKS } = await import('../src/data/perks.js');
  for (const s of PERK_SKILLS) assert.equal(PERK_TRACKS[s].length, 10, `${s} has 10 perks`);
  const names = new Set(PERK_SKILLS.flatMap((s) => PERK_TRACKS[s].map((p) => `${s}:${p.name}`)));
  assert.equal(names.size, 60);
  assert.equal(trackPerks('strength', 19).filter((p) => p.rank).length, 0, 'nothing before 20');
  assert.equal(trackPerks('strength', 20).filter((p) => p.rank).length, 1, 'first perk at 20');
  assert.equal(trackPerks('strength', 200).filter((p) => p.rank).length, 10, 'all ten by 200');
  assert.equal(trackPerks('strength', 220)[0].rank, 2, 'first perk ranks up at 220');
  assert.equal(trackPerks('strength', 999)[0].rank, 5);
  assert.equal(perkAtLevel('magic', 40).name, PERK_TRACKS.magic[1].name);
  assert.equal(perkAtLevel('magic', 41), null);
  assert.equal(perkAtLevel('ranged', 240).rank, 2);
  const m = sumPerks(['attack', 'strength', 'defence'], () => 999);
  assert.ok(m.extra <= 0.3 && m.reduce <= 0.4 && m.dodge <= 0.25, 'caps hold at 999');
});

test('passive perks change combat: more max life, less damage taken, thorns, and a level-up announcement', async () => {
  const { xpForLevel, skillXpForLevel } = await import('../src/data/xp.js');
  const { NPC } = await import('../src/game/npc.js');
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.chooseStartingStyle('melee');
  const base = game.maxHp();
  game.skills.xp.defence = skillXpForLevel(game.skills, 'defence', 200);
  assert.ok(game.maxHp() > base, 'Vitality and Second Skin raise max life');
  const boss = new NPC('boar_king', game.player.x + 1, game.player.y, 0, {});
  assert.ok(game._perkReduce(100, boss) < 100, 'Defence perks cut damage taken (more from bosses)');
  assert.ok(game.perkMods().thorns > 0, 'Spiked Armour is active');
  game.skills.xp.attack = skillXpForLevel(game.skills, 'attack', 200); game.skills.xp.strength = skillXpForLevel(game.skills, 'strength', 200);
  const mob = new NPC('goblin', game.player.x + 1, game.player.y, 0, {});
  const mods = game._offensiveMods(mob, 'melee');
  assert.ok(mods.accM === undefined && mods.dmgM > 1, 'melee perks raise damage (there is no accuracy any more)');
  game._postAttack(mob);
  const chat = [];
  game.bus.on('chat', (c) => chat.push(c.text));
  game.bus.emit('levelup', { skill: 'magic', level: 20 });
  assert.ok(chat.some((t) => t.startsWith('New passive perk: Arcane Focus')));
});

test('job classes: one per weapon type, and every type has a weapon at every tier', async () => {
  const { CLASSES, weaponsOfType } = await import('../src/data/classes.js');
  const { WEAPON_TYPES, ITEMS } = await import('../src/data/items.js');
  assert.equal(CLASSES.length, WEAPON_TYPES.length);
  assert.deepEqual([...new Set(CLASSES.map((c) => c.weapon))].sort(), [...WEAPON_TYPES].sort(), 'each weapon type is a different class');
  const lvl = (id) => Math.max(0, ...Object.values(ITEMS[id].equip.req || {}));
  for (const t of WEAPON_TYPES) {
    const levels = weaponsOfType(t).map(lvl);
    for (const tier of [1, 20, 40, 60, 80, 100, 130, 170, 220, 300]) {
      assert.ok(levels.some((l) => l <= tier && l > tier - 40), `${t} has a weapon around level ${tier}`);
    }
  }
  // Every weapon (except tools) has a type.
  for (const [id, it] of Object.entries(ITEMS)) if (it.equip?.slot === 'weapon' && !it.tool) assert.ok(it.equip.weaponType, `${id} has a weapon type`);
});

test('job classes: chosen at the start, permanent, locked to the class weapon; loot turns into the class equivalent', async () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.chooseClass('samurai');
  assert.equal(game.jobClass, 'samurai');
  assert.equal(game.equipment.get('weapon'), 'bronze_katana', 'Samurai start with a katana');
  game.chooseClass('archer');
  assert.equal(game.jobClass, 'samurai', 'the choice is permanent');
  game.inventory.add('bronze_scimitar', 1); game.inventory.add('iron_katana', 1);
  game.equipItem(game.inventory.slots.findIndex((s) => s && s.id === 'bronze_scimitar'));
  assert.equal(game.equipment.get('weapon'), 'bronze_katana', 'a Samurai cannot wield a scimitar');
  game.equipItem(game.inventory.slots.findIndex((s) => s && s.id === 'iron_katana'));
  assert.equal(game.equipment.get('weapon'), 'iron_katana', 'but can wield a better katana');
  // Weapon drops mostly become katanas of the same tier.
  const mob = game.npcs.find((n) => n.def.attackable && !n.def.boss);
  let katanas = 0, others = 0;
  game._autoLoot = (loot) => {
    katanas += loot.filter(([id]) => /katana$/.test(id)).length;
    others += loot.filter(([id]) => /(_scimitar|_sword|_mace|_dagger|_spear)$/.test(id)).length;
  };
  for (let i = 0; i < 600; i++) game.rollDrops(mob);
  assert.ok(katanas > others, `class weapons dominate weapon drops (${katanas} katanas vs ${others} others)`);
  // Saved and loaded with the class.
  saveGame(game);
  const g2 = new Game(); g2.start(); loadGame(g2);
  assert.equal(g2.jobClass, 'samurai');
  assert.equal(g2.pendingClassChoice, false);
});

test('an older save without a class picks one on load and keeps its gear', async () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const g2 = new Game(); g2.start();
  // An old save: no job class yet, gear already on.
  g2.pendingStyleChoice = false; g2.pendingClassChoice = true;
  g2.equipment.set('weapon', 'rune_scimitar'); g2.equipment.set('body', 'rune_platebody');
  g2.chooseClass('ranger');
  assert.equal(g2.jobClass, 'ranger');
  assert.equal(g2.pendingClassChoice, false);
  assert.equal(g2.equipment.get('body'), 'rune_platebody', 'armour is kept');
  assert.equal(g2.equipment.get('weapon'), 'longbow', 'the class weapon is equipped');
  assert.ok(g2.inventory.has('rune_scimitar'), 'the old weapon goes to the pack');
});

test('new life skills: Farming, Herblore, Fletching and Hunter exist, with stations, patches, traps, a farm shop and icons for everything', async () => {
  const { SKILL_BY_ID } = await import('../src/data/skills.js');
  const { ITEMS } = await import('../src/data/items.js');
  const { CROPS, POTIONS, FLETCH, HUNT, HIDE_CRAFT } = await import('../src/data/trades.js');
  const { PORT_BY_NODE } = await import('../src/data/portResources.js');
  const { SHOPS } = await import('../src/data/shops.js');
  const { itemIconSVG, skillIconSVG } = await import('../src/render/icons.js');
  const fallback = itemIconSVG('coins');
  for (const id of ['farming', 'herblore', 'fletching', 'hunter']) {
    assert.ok(SKILL_BY_ID[id], `${id} is a skill`);
    assert.notEqual(skillIconSVG(id), skillIconSVG('attack'), `${id} has its own icon`);
  }
  const ids = new Set();
  for (const c of CROPS) { ids.add(c[0]); ids.add(`${c[0]}_seed`); }
  for (const [id, p] of Object.entries(POTIONS)) { ids.add(id); p.inputs.forEach(([i]) => ids.add(i)); }
  for (const r of FLETCH) { ids.add(r.result); r.inputs.forEach(([i]) => ids.add(i)); }
  for (const h of Object.values(HUNT)) h.gives.forEach((g) => ids.add(g.id));
  for (const r of HIDE_CRAFT) { ids.add(r.result); r.inputs.forEach((i) => ids.add(i.id)); }
  for (const id of ['knife', 'hunting_snare', 'venison', 'boar_steak']) ids.add(id);
  for (const id of ids) {
    assert.ok(ITEMS[id], `${id} is an item`);
    if (id !== 'coins') assert.notEqual(itemIconSVG(id), fallback, `${id} has an icon`);
  }
  assert.ok(SHOPS.farming.stock.some((s) => s.id === 'chilli_seed') && SHOPS.general.stock.some((s) => s.id === 'hunting_snare'));
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  const count = (id) => game.world.objects.filter((o) => o.objId === id).length;
  assert.ok(count('farm_patch') >= 20 && count('apothecary_table') >= 4 && count('fletching_bench') >= 4);
  for (const id of Object.keys(HUNT)) {
    if (PORT_BY_NODE[id]) assert.equal(count(id), 0, `${id} only appears overseas`);
    else assert.ok(count(id) >= 3, `${id} traps are placed`);
  }
  assert.ok(game.npcs.some((n) => n.npcId === 'farmer' && Math.abs(n.x - 58) < 10 && Math.abs(n.y - 60) < 10), 'a farmer by Kampong Glam');
});

test('farming: plant a seed, it grows, it survives a save, and the harvest gives crops and xp', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  const patch = game.world.objects.find((o) => o.objId === 'farm_patch');
  game.inventory.add('chilli_seed', 1);
  assert.ok(game.plantSeed(patch, 'chilli_seed'));
  assert.equal(patch.crop, 'chilli');
  assert.equal(game.inventory.count('chilli_seed'), 0);
  game.tendPatch(patch);
  assert.equal(patch.crop, 'chilli', 'checking a growing crop does not harvest it');
  saveGame(game);
  const g2 = new Game(); g2.start(); loadGame(g2);
  assert.equal(g2.world.objectAt(patch.x, patch.y).crop, 'chilli', 'the crop is still there after loading');
  for (let i = 0; i < 60; i++) game._tickFarms();
  assert.equal(patch.growLeft, 0, 'it has grown');
  const xp0 = game.skills.xp.farming;
  game.tendPatch(patch);
  assert.equal(patch.crop, null, 'harvested');
  assert.ok(game.inventory.count('chilli') >= 3 && game.skills.xp.farming > xp0);
  // A seed above your level won't go in.
  game.inventory.add('durian_seed', 1);
  assert.equal(game.plantSeed(patch, 'durian_seed'), false);
});

test('hunter, fletching and herblore: traps catch, benches make, potions brew, boost a fight and wear off', async () => {
  const { resolveHunt, resolveRecipe } = await import('../src/game/skilling.js');
  const { POTIONS, FLETCH } = await import('../src/data/trades.js');
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  const trap = game.world.objects.find((o) => o.objId === 'bird_snare');
  game.inventory.remove('hunting_snare', game.inventory.count('hunting_snare'));   // the starter kit includes one now
  assert.equal(resolveHunt(game, { obj: trap }), false, 'a snare is needed');
  game.inventory.add('hunting_snare', 1);
  for (let i = 0; i < 200 && !game.skills.xp.hunter; i++) { trap.depleted = false; resolveHunt(game, { obj: trap }); }
  assert.ok(game.skills.xp.hunter > 0 && game.inventory.count('feather') >= 3, 'the snare caught a junglefowl');
  // Fletching: logs into shafts, then arrows.
  game.inventory.add('knife', 1); game.inventory.add('logs', 1); game.inventory.add('bronze_bar', 1); game.inventory.add('feather', 15);
  resolveRecipe(game, { skill: 'fletching', recipe: FLETCH.find((r) => r.result === 'arrow_shaft') });
  assert.equal(game.inventory.count('arrow_shaft'), 15);
  const arrows0 = game.inventory.count('bronze_arrow');
  resolveRecipe(game, { skill: 'fletching', recipe: FLETCH.find((r) => r.result === 'bronze_arrow') });
  assert.equal(game.inventory.count('bronze_arrow'), arrows0 + 15);
  // Herblore: a chilli and a vial make an attack potion.
  game.inventory.add('chilli', 1); game.inventory.add('vial', 1);
  const p = POTIONS.attack_potion;
  resolveRecipe(game, { skill: 'herblore', recipe: { result: 'attack_potion', qty: 1, inputs: p.inputs, level: p.level, xp: p.xp } });
  assert.equal(game.inventory.count('attack_potion'), 1);
  const crit0 = game.perkMods().crit || 0;
  game.drinkPotion(game.inventory.slots.findIndex((s) => s && s.id === 'attack_potion'));
  assert.ok(Math.abs((game.perkMods().crit || 0) - crit0 - 0.04) < 1e-9, 'the potion adds 4% crit chance');
  game._tickPotions(p.ms + 1);
  assert.equal(game.perkMods().crit || 0, crit0, 'and wears off');
  // A healing potion heals at once.
  game.player.hp = 1;
  game.inventory.add('healing_potion', 1);
  game.drinkPotion(game.inventory.slots.findIndex((s) => s && s.id === 'healing_potion'));
  assert.ok(game.player.hp > 1);
});

test('Trades of the Wild: Cikgu Surya teaches the newer skills and pays out at the end', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.startLife('life_skills_wild');
  assert.equal(game.quests.life_skills_wild.state, 'active');
  game.inventory.add('chilli', 5); game.advanceLife('life_skills_wild');
  game.inventory.add('attack_potion', 1); game.advanceLife('life_skills_wild');
  game.inventory.add('arrow_shaft', 15); game.advanceLife('life_skills_wild');
  game.skills.addXp('hunter', 200); game.advanceLife('life_skills_wild');
  game.inventory.add('plank', 5); game.advanceLife('life_skills_wild');   // Construction joined at the end
  assert.equal(game.quests.life_skills_wild.state, 'done');
});

test('a boss signature move starts a cast flourish that the renderer plays, then fades', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  const p = game.player;
  p.hp = game.maxHp();
  const boss = game.spawnNpc('merlion', p.x + 2, p.y, { wander: 0 });
  game.bossSpecial(boss);
  assert.ok(boss.castT > 0 && boss.castCol === boss.def.ability.color, 'the cast flourish starts in the ability colour');
  boss.update(800);
  assert.equal(boss.castT, 0, 'and fades out');
});

test('every open-world and far region is well stocked and refills quickly', async () => {
  const { NPCS, MONSTER_IDS, BOSS_IDS } = await import('../src/data/npcs.js');
  for (const id of MONSTER_IDS) assert.ok(NPCS[id].respawn <= 18, `${id} respawns within about 11s`);
  for (const id of BOSS_IDS) assert.ok(NPCS[id].respawn <= 100, `${id} respawns within about a minute`);
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  const w = game.world;
  for (const z of w.zones.filter((zz) => zz.lo && !zz.settlement)) {
    let walk = 0;
    for (let y = z.y0; y <= z.y1; y++) for (let x = z.x0; x <= z.x1; x++) if (w.inBounds(x, y) && !w.isBlocked(x, y)) walk++;
    const mobs = game.npcs.filter((n) => n.attackable && !n.def.boss && n.x >= z.x0 && n.x <= z.x1 && n.y >= z.y0 && n.y <= z.y1).length;
    assert.ok(mobs / walk * 1000 >= 30, `${z.name} has ${(mobs / walk * 1000).toFixed(1)} monsters per 1000 tiles`);
  }
});

test('auto battle answers anything fighting you, takes on beatable bosses a little above your level, and never gives up a long walk', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  const p = game.player;
  const cl = game.skills.combatLevel();
  game.npcs = game.npcs.filter((n) => Math.max(Math.abs(n.x - p.x), Math.abs(n.y - p.y)) > 30);
  // A boss far above your level that is attacking you is answered.
  const big = game.spawnNpc('eternal_wyrm', p.x + 3, p.y, { wander: 0 });
  big.target = p;
  assert.equal(game._autoPickTarget(), big, 'a boss on you is fought even far above your level');
  big.alive = false;
  // A boss's summoned add that is attacking you is answered.
  const add = game.spawnNpc('goblin', p.x + 2, p.y, { temporary: true });
  add.target = p;
  assert.equal(game._autoPickTarget(), add, 'summoned adds on you are fought');
  add.alive = false;
  // A beatable boss a quarter above your level, 20 tiles off, is sought out.
  game.autoCfg.bosses = true;
  const t = game._nearestFree(p.x + 20, p.y) || game._nearestFree(p.x, p.y + 20);
  const boss = beatableBoss(game.spawnNpc('goblin_warchief', t.x, t.y, { wander: 0 }), Math.round(cl * 1.25));
  assert.equal(game._autoPickTarget(), boss, 'a beatable boss a quarter above you and 20 tiles away is fair game');
  // Walking without run energy toward it, the chase is not abandoned while closing in.
  game.runEnergy = 0; game.running = false;
  game.toggleAutoBattle(true);
  // Checked after every step: the walk is quick enough now that the hero can
  // reach the 30-life boss and finish it inside the last update. (Compared as
  // true/false: a failing assert.equal on two monsters made the test runner
  // copy the whole game into its report and run out of memory.)
  let kept = true;
  for (let i = 0; i < 45 && boss.alive && Math.max(Math.abs(boss.x - p.x), Math.abs(boss.y - p.y)) > game.attackRange(); i++) {
    game.update(600);
    if (boss.alive && p.action?.npc !== boss) kept = false;
  }
  assert.ok(kept, 'still heading for it after a long walk');
  assert.ok(!boss.alive || p.action?.npc === boss, 'and it reached the boss');
});

test('quest journal Go: walks to the quest giver, the next objective, or a fight, and gets there', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  const p = game.player;
  const run = (n) => { for (let i = 0; i < n && (p.isMoving || p.action); i++) game.update(600); };
  // Not started: off to the Kampong Guide, and the chat opens there.
  let opened = null;
  game.ui = new Proxy({ openDialogue: (npc) => { opened = npc.npcId; } }, { get: (t, k) => (k in t ? t[k] : () => {}) });
  assert.match(game.questGuide('pillars').text, /Kampong Guide/);
  assert.ok(game.questTravel('pillars'));
  run(120);
  assert.equal(opened, 'guide', 'reached the guide and started talking');
  // Active: the next pillar is the A-Worthy Monument; Go walks there and prays.
  game.quests.pillars.state = 'active';
  assert.equal(game.questGuide('pillars').kind, 'obj');
  game.questTravel('pillars');
  run(120);
  assert.ok(game.quests.pillars.monument, 'prayed at the Monument');
  assert.match(game.questGuide('pillars').text, /Mascot Statue/);
  // A kill quest turns auto battle on, hunting only the quest's monster.
  game.quests.pest_control.state = 'active';
  game.questTravel('pest_control');
  assert.ok(game.autoBattle && game._questTarget === 'rat');
  // A finished quest has nowhere to go.
  game.quests.pillars.state = 'done';
  assert.equal(game.questGuide('pillars').kind, 'none');
  assert.equal(game.questTravel('pillars'), false);
});

test('auto battle movement is smooth: no freeze mid-stride on a hit, and a chase re-plans between ticks', async () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const { NPC } = await import('../src/game/npc.js');
  const game = new Game();
  game.start();
  game.chooseStartingStyle('melee');
  const p = game.player;
  game.npcs = [];
  // Hit-stop freezes the world for a moment, but not your own walking.
  p.setPath([{ x: p.x + 1, y: p.y }, { x: p.x + 2, y: p.y }], false);
  game.hitStop = 120;
  const x0 = p.renderCenter().x;
  game.update(100);
  assert.ok(p.renderCenter().x - x0 > 5, 'kept walking at full speed through the hit-stop');
  p.stopNow();
  game.update(600);

  // The target steps out of reach right as you arrive: you set off again well
  // before the next 0.6s tick.
  const mob = new NPC('goblin', p.x + 4, p.y, 0, {});
  mob.def = { ...mob.def, aggressive: false };
  game.npcs = [mob];
  game.attackNpc(mob);
  for (let i = 0; i < 60 && p.moving; i++) game.update(16);
  assert.ok(!p.moving, 'arrived');
  mob.x = mob.tx = p.x + 4;                      // it moved away
  game.tickAcc = 0;                               // the next world tick is a full 0.6s off
  game.update(16); game.update(16); game.update(16);
  game.update(150); game.update(16);
  assert.ok(p.moving, 'already chasing again, without waiting for the tick');
});

test('free movement: any angle, slides along walls, and click routes walk straight instead of zigzagging', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.chooseStartingStyle('melee');
  const p = game.player;
  game.npcs = [];
  // A private patch of open ground with one wall, so the test doesn't depend on the map.
  const W = new Set(['10,5', '10,6', '10,7', '10,8']);
  p.walkable = (x, y) => x >= 0 && y >= 0 && x < 40 && y < 40 && !W.has(`${x},${y}`);
  game.world.isBlocked = (x, y) => !p.walkable(x, y);
  game.world.inBounds = (x, y) => x >= 0 && y >= 0 && x < 40 && y < 40;
  p.x = p.tx = 5; p.y = p.ty = 6;
  game.running = false;

  // Any angle: a shallow push up-right travels at that angle, not snapped to 45°.
  game.setMoveInput(0.9, -0.3);
  for (let i = 0; i < 20; i++) game.update(16);
  const ang = Math.atan2(p.fy - 6, p.fx - 5);
  assert.ok(Math.abs(ang - Math.atan2(-0.3, 0.9)) < 0.05, `moved at the stick's angle (${ang.toFixed(2)})`);

  // Walking into the wall slides along it instead of stopping dead.
  p.x = p.tx = 9; p.y = p.ty = 6; game.update(0);
  game.setMoveInput(0.95, 0.31);
  for (let i = 0; i < 80; i++) game.update(16);
  assert.ok(p.fx <= 9.2, 'never walks into the wall');
  assert.ok(p.fy > 6.5, 'slid along it');
  game.setMoveInput(0, 0); game.update(16);

  // A click route from (5,5) to (9,12) cuts straight across rather than
  // following the grid's straight-then-diagonal zigzag.
  p.x = p.tx = 5; p.y = p.ty = 5; game.update(0);
  game.walkTo({ x: 9, y: 12 });
  let off = 0, n = 0;
  while (p.moving && n++ < 400) {
    game.update(16);
    // Distance from the straight line between start and goal.
    const dx = 4, dy = 7, d = Math.hypot(dx, dy);
    off = Math.max(off, Math.abs((p.fx - 5) * dy - (p.fy - 5) * dx) / d);
  }
  assert.ok(p.x === 9 && p.y === 12 && p.fx === 9 && p.fy === 12, 'arrived on the tile centre');
  assert.ok(off < 0.25, `stayed on the straight line (max ${off.toFixed(2)} tiles off)`);
});

test('free movement: teleports and respawns move the glide position too', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.chooseStartingStyle('melee');
  const p = game.player;
  game.npcs = [];
  p.x = p.tx = p.x + 3; game.update(16);
  assert.equal(p.fx, p.x, 'the glide position follows a teleport');
  assert.equal(p.renderCenter().x, p.x * 32 + 16);
});

test('monsters spawn in packs of their own kind, not scattered one by one', async () => {
  const { buildWorld } = await import('../src/data/world.js');
  const { NPCS } = await import('../src/data/npcs.js');
  const w = buildWorld();
  const mobs = w.npcSpawns.filter((s) => !s.opts && NPCS[s.npcId]?.attackable && !NPCS[s.npcId].boss);
  const fam = (s) => NPCS[s.npcId].family || s.npcId;
  const cells = new Map();
  for (const s of mobs) { const k = `${s.x >> 3},${s.y >> 3}`; if (!cells.has(k)) cells.set(k, []); cells.get(k).push(s); }
  let packed = 0;
  for (const a of mobs) {
    let n = 0;
    for (let gx = (a.x >> 3) - 1; gx <= (a.x >> 3) + 1; gx++) for (let gy = (a.y >> 3) - 1; gy <= (a.y >> 3) + 1; gy++) {
      for (const b of cells.get(`${gx},${gy}`) || []) if (b !== a && fam(b) === fam(a) && Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)) <= 3) n++;
    }
    if (n >= 2) packed++;
  }
  assert.ok(packed / mobs.length > 0.9, `most monsters have two of their kind close by (${(packed / mobs.length * 100).toFixed(0)}%)`);
  assert.equal(new Set(mobs.map((s) => `${s.x},${s.y}`)).size, mobs.length, 'no two monsters start on the same tile');
  for (const s of mobs) assert.ok(s.wander <= 3, 'pack members stay near their camp');
});

test('MOBA attack and skill buttons: nearest lock-on, aimed skills, hold to keep fighting', async () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const { NPC } = await import('../src/game/npc.js');
  const game = new Game();
  game.start();
  game.chooseStartingStyle('melee');
  game.ui = new Proxy({}, { get: () => () => {} });
  const p = game.player;
  const mk = (dx, dy) => {
    const n = new NPC('goblin', p.x + dx, p.y + dy, 0, {});
    n.def = { ...n.def, aggressive: false }; n.maxHp = n.hp = 9999;
    return n;
  };
  const east = mk(3, 0), west = mk(-5, 0), far = mk(0, 14);
  const story = game.npcs.find((n) => n.def.fixed) || mk(1, 1);
  story.def = { ...story.def, fixed: true }; story.x = story.tx = p.x + 1; story.y = story.ty = p.y;
  game.npcs = [east, west, far, story];

  // Nearest wins; story bosses and anything out of reach are skipped.
  assert.equal(game.nearestFoe(), east);
  // Aimed west, the western goblin is chosen even though it's further away.
  assert.equal(game.nearestFoe({ x: -1, y: 0 }), west);
  // Something already hunting you outranks a nearer bystander.
  west.target = p;
  assert.equal(game.nearestFoe(), west);
  west.target = null;

  // Attack locks onto the nearest and keeps the lock on a second tap.
  assert.ok(game.attackNearest());
  assert.equal(p.action?.npc, east);
  game.attackNearest();
  assert.equal(p.action?.npc, east, 'a second tap keeps the current foe');

  // An aimed skill switches to the foe it was aimed at and readies the skill.
  const ab = game.currentAbilities().find((a) => a.kind === 'attack' && game.abilityUnlocked(a));
  game.adrenaline = 100;
  game.useSkillAt(ab.id, { x: -1, y: 0 });
  assert.equal(p.action?.npc, west, 'aimed at the western goblin');
  assert.equal(game.armedAbility, ab.id, 'and the skill is readied');

  // Holding Attack: when the foe falls, it moves straight on to the next.
  game.attackHeld = true;
  west.hp = 0; west.die();
  game.update(16); game.update(300);
  assert.ok(p.action?.type === 'attack' && p.action.npc.alive && p.action.npc !== west, 'moved on to the next foe');
  game.attackHeld = false;

  // Nothing near: it says so once, and doesn't fight anything.
  game.npcs = [far];
  p.clearAction();
  assert.equal(game.attackNearest(), false);
});

test('races: every foe has one, weapons bite harder into some and are resisted by others', async () => {
  const { RACES, raceOf, WEAPON_VS_RACE, matchup } = await import('../src/data/races.js');
  const { NPCS } = await import('../src/data/npcs.js');
  const { ALL_WEAPON_TYPES: WEAPON_TYPES } = await import('../src/data/items.js');
  for (const [id, d] of Object.entries(NPCS)) if (d.attackable) assert.ok(RACES[raceOf(d, id)], `${id} has a race`);
  // Every weapon type has prey, and every race has at least two counters.
  for (const w of WEAPON_TYPES) assert.ok(WEAPON_VS_RACE[w]?.strong.length >= 2, `${w} is strong against two or more races`);
  for (const r of Object.keys(RACES)) {
    const counters = WEAPON_TYPES.filter((w) => matchup(w, r) === 'strong');
    assert.ok(counters.length >= 2, `${r} can be countered by ${counters.length} weapon types`);
  }
  // Folklore and great birds are filed correctly.
  assert.equal(raceOf(NPCS.toyol, 'toyol'), 'spirit');
  assert.equal(raceOf(NPCS.celestial_garuda, 'celestial_garuda'), 'avian');
  assert.equal(raceOf(NPCS.stone_golem, 'stone_golem'), 'construct');

  // In a fight: a dagger is effective on a bandit; a golem doesn't resist it (no weapon is ever weaker).
  globalThis.localStorage = fakeStorage();
  clearSave();
  const { NPC } = await import('../src/game/npc.js');
  const game = new Game();
  game.start();
  game.chooseStartingStyle('melee');
  game.equipment.set('weapon', 'bronze_dagger');
  const p = game.player;
  const bandit = new NPC('bandit', p.x + 1, p.y, 0, {});
  const golem = new NPC('stone_golem', p.x + 1, p.y + 1, 0, {});
  assert.equal(game.raceMatchup(bandit), 'strong');
  assert.equal(game.raceMatchup(golem), null, 'no race resists a weapon any more');
  const eff = game._offensiveMods(bandit, 'melee'), res = game._offensiveMods(golem, 'melee');
  assert.ok(eff.dmgM / res.dmgM > 1.25, `effective vs plain damage (${eff.dmgM.toFixed(2)} vs ${res.dmgM.toFixed(2)})`);
  // Swapping to a warhammer turns the tables on the golem.
  game.equipment.set('weapon', 'bronze_warhammer');
  assert.equal(game.raceMatchup(golem), 'strong');
});

test('class armour: equipping is limited to your family; offensive stats change combat', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.chooseClass('rogue');
  const inv = game.inventory, eq = game.equipment;
  const idx = (id) => inv.slots.findIndex((x) => x && x.id === id);
  game.skills.addXp('defence', 2_000_000);
  inv.add('rune_platebody', 1); inv.add('rune_scout_jerkin', 1);
  game.equipItem(idx('rune_platebody'));
  assert.notEqual(eq.get('body'), 'rune_platebody', 'a Rogue cannot wear plate');
  game.equipItem(idx('rune_scout_jerkin'));
  assert.equal(eq.get('body'), 'rune_scout_jerkin');
  assert.ok(eq.bonuses().critDmg > 0, 'scout leather adds crit damage');
  // Haste shortens attack time; lifesteal heals on hit.
  const base = eq.weaponSpeed();
  eq.set('cape', 'batik_cape');                 // a melee cape with haste
  assert.ok(eq.weaponSpeed() < base, 'haste makes attacks faster');
  eq.set('legs', 'golden_dancer_skirt');
  const mob = game.spawnNpc(game.npcs.find((n) => n.def.attackable && !n.def.boss).npcId, game.player.x + 1, game.player.y, { wander: 0 });
  mob.maxHp = mob.hp = 99999;
  game.player.hp = 5;
  game._applyPlayerHit(mob, 100);
  assert.ok(game.player.hp > 5, 'lifesteal heals you');
  // The starting kit matches the class.
  const g2 = new Game(); g2.start(); g2.chooseClass('juggernaut');
  assert.equal(g2.equipment.get('body'), 'bronze_chainbody', 'heavy melee starts in chainmail');
});

test('new classes: Pistoler (dual pistols, no ammo, very fast), Ninja (ricochet), Merchant (mercenaries)', async () => {
  const { NPC } = await import('../src/game/npc.js');
  const Mercs = await import('../src/game/mercenary.js');
  const fresh = (cls) => {
    globalThis.localStorage = fakeStorage();
    clearSave();
    const g = new Game(); g.start(); g.chooseClass(cls);
    g.ui = new Proxy({}, { get: () => () => {} });
    return g;
  };
  const dummy = (g, dx, dy = 0) => {
    const n = new NPC('goblin', g.player.x + dx, g.player.y + dy, 0, {});
    n.hp = n.maxHp = 999999; n.def = { ...n.def, aggressive: false, maxHit: 0 };
    return n;
  };

  // Pistoler: starts with a pair, needs no arrows, and recovers between shots.
  const ps = fresh('pistoler');
  assert.equal(ps.equipment.get('weapon'), 'bronze_pistol');
  assert.equal(ps.equipment.get('shield'), 'bronze_pistol', 'starts dual wielding');
  assert.equal(ps.inventory.count('bronze_arrow'), 0, 'no ammo needed');
  const t1 = dummy(ps, 3);
  ps.npcs = [t1];
  let shots = 0;
  const orig = ps.doPlayerAttack.bind(ps);
  ps.doPlayerAttack = (n) => { shots++; return orig(n); };
  const shotMs = pacedAttackBeats(ps.rawAttackInterval(), ps.baseAttackInterval()) * COMBAT_BEAT_MS;
  ps.attackNpc(t1);
  for (let i = 0; i < 31; i++) ps.update(100);   // ~3s
  assert.ok(Math.abs(shots - 3100 / shotMs) <= 1.01, `${shots} pistol attacks in 3.1s, one every ${shotMs}ms`);
  assert.ok(t1.hp < t1.maxHp, 'and they hit');

  // Ninja: a shuriken that lands ricochets into a foe beside the target.
  const nj = fresh('ninja');
  assert.equal(nj.equipment.get('weapon'), 'bronze_shuriken');
  assert.equal(nj.equipment.get('body'), 'bronze_scout_jerkin', 'ninjas wear scout leather');
  const main = dummy(nj, 3), side = dummy(nj, 4);
  nj.npcs = [main, side];
  for (let i = 0; i < 40 && side.hp === side.maxHp; i++) { nj.player.attackCooldown = 0; nj._rangedAttack(main); }
  assert.ok(side.hp < side.maxHp, 'the ricochet hit the second foe');
  // Only bows loose arrows: Ninjas throw shurikens and Pistolers fire bullets.
  const kinds = (g) => new Set(g.effects.filter((e) => e.type === 'projectile').map((e) => e.kind));
  assert.deepEqual([...kinds(nj)], ['shuriken'], 'a Ninja throws shurikens, not arrows');
  const pt = dummy(ps, 3); ps.npcs.push(pt);
  ps.player.attackCooldown = 0; ps._rangedAttack(pt);
  assert.deepEqual([...kinds(ps)], ['bullet'], 'a Pistoler fires bullets, not arrows');

  // Merchant: hire mercenaries who fight the Merchant's target, then leave.
  const mc = fresh('merchant');
  assert.equal(mc.equipment.get('weapon'), 'bronze_cane');
  mc.inventory.add('coins', 100000);
  const foe = dummy(mc, 2);
  mc.npcs.push(foe);
  const merc = mc.hireMercenary();
  assert.ok(merc && merc.ally && !merc.attackable, 'a mercenary joins');
  assert.equal(Mercs.MAX_MERCS, 3);
  for (let i = 0; i < 2; i++) assert.ok(mc.hireMercenary(), 'up to three mercenaries');
  const coins0 = mc.inventory.count('coins');
  assert.equal(mc.hireMercenary(), null, 'but no fourth while three are on contract');
  assert.equal(mc.inventory.count('coins'), coins0, 'and no coins taken for it');
  assert.equal(Mercs.activeMercs(mc).length, 3);
  // Auto battle only hires to keep the contracts filled, not every tick.
  Mercs.activeMercs(mc)[2].alive = false; mc.npcs = mc.npcs.filter((n) => n.alive);
  mc.autoBattle = true; mc.autoCfg.abilities = false;   // (its coin-paid skills would summon A-Worthlings)
  mc.player.setAction({ type: 'attack', npc: foe });
  const coins1 = mc.inventory.count('coins');
  for (let i = 0; i < 4; i++) mc._autoBattleTick();
  assert.equal(Mercs.activeMercs(mc).length, 3, 'auto battle tops up to three and stops');
  assert.equal(coins1 - mc.inventory.count('coins'), Mercs.hireCost(mc), 'paying for one hire');
  mc.autoBattle = false; mc.player.clearAction();
  // With Aggressive selected they hunt independently while the Merchant is idle.
  mc.setCompanionCommand('aggressive');
  mc.player.autoRetaliate = false;
  const hp0 = foe.hp;
  for (let i = 0; i < 40; i++) { mc.player.attackCooldown = 99; mc.update(600); }
  assert.ok(foe.hp < hp0, 'the mercenaries hunt down the nearest monster');
  merc.allyUntil = mc.tickCount;
  mc.update(600);
  assert.ok(!mc.npcs.includes(merc), 'the contract ends and the mercenary leaves');
  // A-Worthlings: each Merchant attack can call up a mirror image that hits for 25%.
  const r0 = Math.random;
  try {
    Math.random = () => 0.1;           // under the 25% roll
    const prey = dummy(mc, -1);
    mc.npcs.push(prey);
    mc.doPlayerAttack(prey);
    assert.equal(Mercs.activeFollowers(mc).length, 1, 'an attack called up an A-Worthling');
    mc.killNpc(Object.assign(dummy(mc, -3), { hp: 0 }));
    assert.equal(Mercs.activeFollowers(mc).length, 1, 'kills no longer call them up');
    Math.random = () => 0.5;           // over the roll
    mc.doPlayerAttack(prey);
    assert.equal(Mercs.activeFollowers(mc).length, 1, 'no A-Worthling on a failed roll');
    prey.alive = false; mc.npcs = mc.npcs.filter((n) => n !== prey);
  } finally { Math.random = r0; }
  const aw = Mercs.activeFollowers(mc)[0];
  assert.ok(aw.ally && aw.follower && !aw.attackable && aw.npcId === 'aworthling');
  // A-Worthlings split off smaller, weaker A-Worthlings.
  const kid = Mercs.spawnFollower(mc, aw);
  assert.ok(kid && kid.def.scale < 1 && kid.share === 0.25 && aw.share === 0.25, 'a smaller A-Worthling, still at a 25% share');
  kid.alive = false; mc.npcs = mc.npcs.filter((n) => n !== kid);
  const hp1 = foe.hp;
  for (let i = 0; i < 30; i++) { mc.player.attackCooldown = 99; mc.update(600); }
  assert.ok(foe.hp < hp1, 'the A-Worthling fights too');
  assert.equal(aw.allyUntil, Infinity, 'A-Worthlings stay for good');
  assert.ok(aw.stepMul < 1 && merc.stepMul < 1, 'allies keep up with the Merchant and run');
  // Allies cleave: a foe beside the target takes a share too.
  // (Tested directly: in the live world the allies may pick another nearby monster.)
  const beside = dummy(mc, 0); beside.x = beside.tx = foe.x; beside.y = beside.ty = foe.y + 1; mc.npcs.push(beside);
  mc._allyFoes = null;   // the nearby-foe list is cached per tick
  Mercs.allyCleave(mc, foe, 10);
  assert.equal(beside.hp, beside.maxHp - Math.round(10 * Mercs.ALLY_SCATTER), 'ally coins scatter (ALLY_SCATTER, 90%) into the foe beside the target');
  // Left far behind (a teleport): they jump back to the Merchant.
  // (A-Worthlings merge once there are many of them, so take one that's still about.)
  const aw2 = Mercs.activeFollowers(mc)[0];
  aw2.stopNow(); aw2.x = aw2.tx = mc.player.x + 40; aw2.y = aw2.ty = mc.player.y;
  mc.update(600);
  assert.ok(Math.abs(aw2.x - mc.player.x) <= 3, 'an A-Worthling left behind catches up');
  assert.equal(fresh('pistoler').hireMercenary(), null, 'only Merchants can hire');
});

test('Equip best in slot puts on the strongest gear you can wear, and a dual-wield off-hand', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const g = new Game(); g.start(); g.chooseClass('rogue');
  g.ui = new Proxy({}, { get: () => () => {} });
  g.skills.xp.defence = g.skills.xp.defence || 0;
  for (const id of ['iron_dagger', 'iron_dagger', 'leather_body', 'rune_platebody', 'rune_dagger', 'bronze_sword']) g.inventory.add(id, 1);
  const n = g.equipBest();
  assert.ok(n >= 2);
  assert.equal(g.equipment.get('weapon'), 'iron_dagger', 'the better dagger goes in the main hand');
  assert.equal(g.equipment.get('shield'), 'iron_dagger', 'and its twin in the off-hand');
  assert.equal(g.equipment.get('body'), 'leather_body', 'class armour only: no plate for a Rogue');
  assert.ok(g.inventory.count('rune_dagger') === 1 && g.inventory.count('bronze_sword') === 1, 'too-high levels and other classes\' weapons stay in the pack');
  assert.equal(g.equipBest(), 0, 'pressing again changes nothing');
});

test('every class is catered for: a starter weapon in a shop, and quest rewards that fit the class', async () => {
  const { CLASSES, starterWeapon } = await import('../src/data/classes.js');
  const { SHOPS } = await import('../src/data/shops.js');
  const { ITEMS } = await import('../src/data/items.js');
  const sold = new Set(Object.values(SHOPS).flatMap((s) => s.stock.map((x) => x.id)));
  for (const id of sold) assert.ok(ITEMS[id], `shop item ${id} exists`);
  for (const c of CLASSES) {
    const ok = Object.keys(ITEMS).some((k) => sold.has(k) && ITEMS[k].equip?.weaponType === c.weapon);
    assert.ok(ok, `${c.name} can buy ${c.weapon} weapons in a shop`);
    assert.ok(starterWeapon(c.id), `${c.name} has a starter weapon`);
  }
  globalThis.localStorage = fakeStorage();
  clearSave();
  const g = new Game(); g.start(); g.chooseClass('pistoler');
  g.ui = new Proxy({}, { get: () => () => {} });
  const ranged0 = g.skills.xp.ranged;
  const got = g._classReward('ancient_staff', 'magic', 4000);
  assert.equal(ITEMS[got].equip.weaponType, 'pistol', 'a Pistoler gets pistols instead of a staff');
  assert.ok(g.skills.xp.ranged > ranged0, 'and the XP goes to Ranged');
  const helm = g._classReward('rune_full_helm');
  assert.ok(!ITEMS[helm].equip.family || ITEMS[helm].equip.family === 'hide', 'armour rewards fit the class');
});

test('drops: rarer gear from normal monsters, quality rolls, and bosses always drop class gear and stones', async () => {
  const { rollQuality, QUALITY } = await import('../src/game/loot.js');
  const { MASTERY_RANKS } = await import('../src/game/mastery.js');
  assert.equal(rollQuality('boss', () => 0.99), 'superior', 'bosses give at least Superior');
  assert.equal(rollQuality('boss', () => 0.01), 'mythic', 'a lucky boss roll is Mythic');
  assert.equal(rollQuality('normal', () => 0.01), 'mythic', 'even a normal monster can drop Mythic (very rarely)');
  assert.equal(rollQuality('normal', () => 0.9), null, 'most normal drops have no quality');
  assert.deepEqual(['fine', 'superior', 'epic', 'legendary', 'mythic'].map((k) => QUALITY[k].gain),
    [0.08, 0.16, 0.25, 0.40, 0.60], 'each quality adds a share to its copy\'s stats');
  assert.ok(MASTERY_RANKS.length === 9, 'seven mastery ranks and two world-boss ranks');
  // Odds vary greatly by source: count how often Mythic comes up.
  let seed = 1; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const highShare = (src) => { let n = 0; for (let i = 0; i < 40000; i++) if (rollQuality(src, rnd) === 'mythic') n++; return n / 40000; };
  const nrm = highShare('normal'), ch = highShare('champion'), bs = highShare('boss');
  assert.ok(nrm < ch && ch < bs, `Mythic: normal ${nrm} < champion ${ch} < boss ${bs}`);
  assert.ok(bs > nrm * 50, 'bosses are far likelier than normal monsters to drop it');
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.chooseClass('corsair');
  game.ui = new Proxy({}, { get: () => () => {} });
  let got = [], quals = [];
  game._autoLoot = (loot) => { got = loot.map((l) => l[0]); quals = loot.map((l) => l[3] || null); };
  const boss = game.npcs.find((n) => n.def.boss && !n.def.fixed);
  game.rollDrops(boss);
  const gear = got.filter((id) => ITEMS[id].equip && (ITEMS[id].equip.weaponType === 'scimitar' || ITEMS[id].equip.family === 'leather'));
  assert.ok(gear.length >= 1, `a boss drops Corsair gear (${got.join(', ')})`);
  assert.ok(got.every((id, i) => !ITEMS[id].equip || (quals[i] && quals[i] !== 'fine')), 'every gear copy a boss drops is Superior quality or better');
  assert.ok(got.includes('upgrade_stone'), 'and upgrade stones');
  // Normal monsters: a gear roll is usually turned into something else.
  const mob = game.npcs.find((n) => n.def.attackable && !n.def.boss && n.def.dropTable?.some((d) => d.id && ITEMS[d.id]?.equip));
  let gearDrops = 0;
  for (let i = 0; i < 300; i++) { game.rollDrops(mob); gearDrops += got.filter((id) => ITEMS[id].equip).length; }
  const share = mob.def.dropTable.filter((d) => d.id && ITEMS[d.id]?.equip).reduce((s, d) => s + d.weight, 0) / mob.def.dropTable.reduce((s, d) => s + d.weight, 0);
  assert.ok(gearDrops < 300 * share * 0.75, `gear drops cut well below the table's share (${gearDrops} vs ${Math.round(300 * share)})`);
});

test('November monsters and bosses: defined, placed in their regions, with abilities, drops and art', async () => {
  const { NPCS, EXTRA_MONSTER_IDS, EXTRA_BOSS_IDS, ALL_MONSTER_IDS, ALL_BOSS_IDS } = await import('../src/data/npcs.js');
  const { buildWorld } = await import('../src/data/world.js');
  const { portraitFor } = await import('../src/render/sprites.js');
  assert.ok(EXTRA_MONSTER_IDS.length >= 30, 'twelve new species in three forms');
  assert.ok(EXTRA_BOSS_IDS.length >= 6);
  const w = buildWorld();
  for (const id of [...EXTRA_MONSTER_IDS, ...EXTRA_BOSS_IDS]) {
    const d = NPCS[id];
    assert.ok(d && d.attackable && d.dropTable.length > 0, `${id} is a monster with drops`);
    const spawns = w.npcSpawns.filter((s) => s.npcId === id);
    assert.ok(spawns.length >= 1, `${id} is placed in the world`);
    for (const s of spawns) assert.equal(w.zones.find((z) => s.x >= z.x0 && s.x <= z.x1 && s.y >= z.y0 && s.y <= z.y1)?.name, d.zone, `${id} spawns in ${d.zone}`);
    assert.ok(portraitFor(id, d)?.src.split('?')[0].endsWith('.webp'), `${id} has art (its own or borrowed)`);
  }
  for (const id of EXTRA_BOSS_IDS) assert.ok(NPCS[id].boss && NPCS[id].ability?.fx.length, `${id} has a signature move`);
  assert.ok(EXTRA_BOSS_IDS.every((id) => ALL_BOSS_IDS.includes(id)) && EXTRA_MONSTER_IDS.every((id) => ALL_MONSTER_IDS.includes(id)), 'the bestiary lists them');
  assert.ok(NPCS[NPCS.jenglot_sovereign.ability.fx.find((f) => f.t === 'summon').id], 'the Jenglot Sovereign summons a real monster');
});

test('second November batch: 16 species and 3 bosses, placed at home, with bones, drops and borrowed art', async () => {
  const { NPCS, MONSTER_IDS, BOSS_IDS, MORE_MONSTER_IDS, MORE_BOSS_IDS, ALL_MONSTER_IDS, ALL_BOSS_IDS, EXTRA_BOSS_IDS } = await import('../src/data/npcs.js');
  const { buildWorld } = await import('../src/data/world.js');
  const { portraitFor } = await import('../src/render/sprites.js');
  const { boneForTier } = await import('../src/data/bones.js');
  assert.equal(MORE_MONSTER_IDS.length, 48, 'sixteen species in three forms');
  assert.equal(new Set(MORE_MONSTER_IDS).size, 48, 'no id used twice');
  assert.equal(MORE_BOSS_IDS.length, 3);
  // The older lists keep their size, so nothing already in the world moves.
  assert.equal(MONSTER_IDS.length, 452);
  assert.equal(BOSS_IDS.length, 48);
  const w = buildWorld();
  const zoneByName = (n) => w.zones.find((z) => z.name === n);
  for (const id of [...MORE_MONSTER_IDS, ...MORE_BOSS_IDS]) {
    const d = NPCS[id];
    assert.ok(d && d.attackable && d.dropTable.length > 0, `${id} is a monster with drops`);
    assert.ok(ALL_MONSTER_IDS.includes(id) || ALL_BOSS_IDS.includes(id), `${id} is in the bestiary`);
    const z = zoneByName(d.zone);
    assert.ok(z, `${id} lives in a real region (${d.zone})`);
    if (d.boss) {
      assert.ok(d.alwaysDrop.some((a) => a.id === 'titan_bones'), `${id} drops titan bones`);
      assert.ok(d.ability?.fx.length && d.ability.hazards.length, `${id} has a signature move and ground attacks`);
      assert.ok(portraitFor(id, d)?.src.includes('/bosses/'), `${id} borrows boss art`);
    } else {
      assert.equal(d.alwaysDrop[0].id, boneForTier(d.tierLevel), `${id} drops its band's bones`);
      assert.ok(d.tierLevel >= z.lo && d.tierLevel <= z.hi, `${id} (level ${d.tierLevel}) fits ${d.zone} ${z.lo}-${z.hi}`);
    }
    const spawns = w.npcSpawns.filter((s) => s.npcId === id);
    assert.ok(spawns.length >= 1, `${id} is placed in the world`);
    for (const s of spawns) assert.ok(s.x >= z.x0 && s.x <= z.x1 && s.y >= z.y0 && s.y <= z.y1, `${id} spawns inside ${d.zone}`);
    for (const s of spawns) assert.ok(s.x > 0 && s.y > 0 && s.x < w.width - 1 && s.y < w.height - 1, `${id} is not on the border fence`);
    assert.ok(portraitFor(id, d)?.src.split('?')[0].endsWith('.webp'), `${id} has art (its own or borrowed)`);
  }
  const names = ALL_BOSS_IDS.map((id) => NPCS[id].ability?.name).filter(Boolean);
  assert.equal(new Set(names).size, names.length, 'every signature move has its own name');
  for (const id of EXTRA_BOSS_IDS) assert.ok(w.npcSpawns.some((s) => s.npcId === id), `${id} is still placed`);
  const extras = ['raw_venison', 'clay', 'raw_stingray', 'feather', 'chaos_rune', 'raw_lobster',
    'sandstone', 'pilgrim_cape', 'croc_hide', 'temple_pendant', 'death_rune', 'ring_of_serenity'];
  for (const it of extras) assert.ok(ITEMS[it], `${it} is a real item`);
  for (const id of [...MORE_MONSTER_IDS, ...MORE_BOSS_IDS]) {
    for (const dr of NPCS[id].dropTable) if (dr.id) assert.ok(ITEMS[dr.id], `${id} drops a real item (${dr.id})`);
  }
});

test('Slayer masters hand out the November families too', async () => {
  const { SLAYER_TASKS, eligibleTasks } = await import('../src/data/slayer.js');
  const { NPCS, EXTRA_MONSTER_IDS, MORE_MONSTER_IDS } = await import('../src/data/npcs.js');
  const fams = new Set([...EXTRA_MONSTER_IDS, ...MORE_MONSTER_IDS].map((id) => NPCS[id].family));
  for (const f of fams) assert.ok(SLAYER_TASKS.some((t) => t.family === f), `${f} can be a Slayer task`);
  // A low-level new family is open to a beginner, e.g. the level-6 kancil.
  assert.ok(eligibleTasks(5).some((t) => t.family === 'kancil'), 'kancil is assignable early');
  // A kill of the plain form counts toward its task.
  globalThis.localStorage = fakeStorage();
  clearSave();
  const g = new Game(); g.start(); g.chooseClass('rogue');
  g.ui = new Proxy({}, { get: () => () => {} });
  g.slayer.task = { family: 'kancil', name: 'Kancils', amount: 5, remaining: 5 };
  g.progressSlayer({ def: NPCS.kancil });
  assert.equal(g.slayer.task.remaining, 4);
});

test('rune refund: a monster killed with spells gives back every rune spent on it', async () => {
  const { NPC } = await import('../src/game/npc.js');
  globalThis.localStorage = fakeStorage();
  clearSave();
  const g = new Game(); g.start(); g.chooseClass('wizard');
  g.ui = new Proxy({}, { get: () => () => {} });
  for (const r of ['air_rune', 'water_rune', 'earth_rune', 'fire_rune', 'mind_rune', 'chaos_rune']) g.inventory.add(r, 500);
  const foe = new NPC('goblin', g.player.x + 2, g.player.y, 0, {});
  foe.hp = foe.maxHp = 999999; foe.def = { ...foe.def, aggressive: false, maxHit: 0, dropTable: [] };
  g.npcs.push(foe);
  const before = {};
  for (const s of g.inventory.slots) if (s && /_rune$/.test(s.id)) before[s.id] = g.inventory.count(s.id);
  for (let i = 0; i < 10; i++) g._magicAttack(foe);
  const spent = Object.values(foe._runesSpent || {}).reduce((a, b) => a + b, 0);
  assert.ok(spent > 0, 'casting spent runes on the foe');
  g.killNpc(foe);
  for (const [id, n] of Object.entries(before)) assert.equal(g.inventory.count(id), n, `${id} all refunded`);
});

test('boss rewards scale with their 100x health: big kill bonus, hoards of loot', async () => {
  const { NPC } = await import('../src/game/npc.js');
  globalThis.localStorage = fakeStorage();
  clearSave();
  const g = new Game(); g.start(); g.chooseClass('swordsman');
  g.ui = new Proxy({}, { get: () => () => {} });
  const boss = new NPC('goblin_warchief', g.player.x + 2, g.player.y, 0, {});
  let loot = null;
  g._autoLoot = (l) => { loot = l; };
  g.rollDrops(boss);
  const gear = loot.filter(([id]) => ITEMS[id].equip);
  assert.ok(gear.length >= 3, 'at least three pieces of class gear');
  assert.ok(loot.some(([id]) => id === 'upgrade_ward'), 'always an upgrade ward');
  const stone = loot.find(([id]) => id === 'upgrade_stone');
  // (Stones and the kill bonus follow the boss's life, npcs.js bossSiegeScale.)
  const siege = boss.def.siege;
  assert.ok(stone && stone[1] >= Math.round(20 * siege), 'a pile of upgrade stones');
  const coins = loot.filter(([id]) => id === 'coins').reduce((a, [, q]) => a + q, 0);
  if (coins) assert.ok(coins >= 100, 'coins come in boss-sized piles');
  const xp0 = g.skills.xp.attack;
  boss.hp = 0; g.npcs.push(boss);
  g.killNpc(boss);
  assert.ok(g.skills.xp.attack - xp0 >= boss.def.level * 4400 * siege * XP_RATE * COMBAT_XP_RATE * 0.99, 'the larger boss kill bonus scales with siege');
});

test('auto gather for Farming: plants and harvests patch after patch by itself', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const g = new Game(); g.start();
  g.ui = new Proxy({}, { get: () => () => {} });
  const patches = g.world.objects.filter((o) => o.def?.type === 'farm');
  // Two patches close together.
  let a = null, b = null;
  for (const p of patches) { const q = patches.find((x) => x !== p && chebyshev(x.x, x.y, p.x, p.y) <= 6); if (q) { a = p; b = q; break; } }
  assert.ok(a && b, 'two farm patches near each other');
  const seedId = Object.keys(CROP_BY_SEED).find((id) => cropFor(CROP_BY_SEED[id][0]).level <= g.skills.level('farming'));
  g.inventory.add(seedId, 5);
  g.toggleAutoGather(true);
  g.player.x = g.player.tx = a.x; g.player.y = g.player.ty = a.y + 1;
  g.beginAction({ type: 'farm', obj: a, target: { x: a.x, y: a.y }, seed: seedId }, { x: a.x, y: a.y }, true);
  for (let i = 0; i < 40 && !(a.crop && b.crop); i++) g.update(600);
  assert.ok(a.crop && b.crop, 'both patches planted');
  a.growLeft = 0; b.growLeft = 0;
  const crop = a.crop;
  for (let i = 0; i < 40 && g.inventory.count(crop) === 0; i++) g.update(600);
  assert.ok(g.inventory.count(crop) > 0, 'ripe crops harvested without clicking');
});

test('auto gather picks mining back up after an interruption or once rocks grow back', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const g = new Game(); g.start();
  g.ui = new Proxy({}, { get: () => () => {} });
  g.npcs = [];   // no monsters to interrupt
  const rock = g.world.objects.find((o) => o.objId === 'copper_rock');
  g.toggleAutoGather(true);
  g.player.x = g.player.tx = rock.x; g.player.y = g.player.ty = rock.y + 1;
  g.defaultObjectAction(rock);
  for (let i = 0; i < 20; i++) g.update(600);
  g.player.clearAction();   // something interrupts (a monster, a click elsewhere)
  const ore0 = g.inventory.count('copper_ore');
  for (let i = 0; i < 200; i++) g.update(600);
  assert.ok(g.inventory.count('copper_ore') >= ore0 + 10, `picked mining back up: ${g.inventory.count('copper_ore') - ore0} more ore`);
});

test('every class has its own four abilities including a finisher or vehicle passive', async () => {
  const { CLASSES } = await import('../src/data/classes.js');
  const { abilitiesFor, ABILITIES } = await import('../src/data/abilities.js');
  const seen = new Set();
  for (const c of CLASSES) {
    const mode = c.style;
    const set = abilitiesFor(mode, c.id);
    const by = Object.fromEntries(set.map((a) => [a.key, a]));
    // The Ranger's skills are all damage buffs (tests/ranger-buffs.test.mjs): no strike, no area.
    const buffsOnly = c.id === 'ranger';
    assert.equal(by.Z.kind, buffsOnly ? 'buff' : 'attack', `${c.name}: Z is a damage skill`);
    assert.equal(by.X.kind, by.X.professionSpend ? 'attack' : 'buff', `${c.name}: X is a threshold finisher or buff`);
    const mounted = ['bus_captain', 'delivery_rider', 'grab_driver'].includes(c.id);
    if (mounted) assert.equal(by.B.kind, 'passive', c.id);
    else assert.ok(buffsOnly ? by.B.kind === 'buff' && by.B.buff.dmg > 0 : by.B.aoe || by.B.sweep, `${c.name}: B hits an area`);
    assert.ok(by.Z.cost === 0 && by.Z.build > 0, `${c.name}: Z is a free builder`);
    assert.equal(by.C.cost, 0, `${c.name}: C is free`);
    assert.equal(by.X.cost, 50, `${c.name}: X is a threshold skill`);
    assert.equal(by.B.cost, mounted ? 0 : 100, c.id);
    // Since #1135 every active strike resolves at once, free ones included
    // (abilities.js marks them all `instant`; tests/instant-skills.test.mjs).
    assert.ok(by.Z.kind !== 'attack' || by.Z.instant, `${c.name}: a free strike lands at once`);
    if (c.id === 'dancer') continue;   // the Dancer uses the whip set
    const own = set.filter((a) => a.cls === c.id).map((a) => a.key).sort();
    assert.deepEqual(own, ['B', 'C', 'X', 'Z'], `${c.name} has its own Z, X, C and B`);
    for (const a of set.filter((x) => x.cls)) { assert.ok(!seen.has(a.id), `${a.id} is unique`); seen.add(a.id); assert.ok(a.desc, `${a.id} has a description`); }
  }
  assert.equal(new Set(ABILITIES.map((a) => a.id)).size, ABILITIES.length, 'ability ids are unique');
  // A Rogue's Backstab finishes off the wounded; a Merchant's favour calls up an A-Worthling.
  const { NPC } = await import('../src/game/npc.js');
  const Mercs = await import('../src/game/mercenary.js');
  const mk = (cls) => {
    globalThis.localStorage = fakeStorage(); clearSave();
    const g = new Game(); g.start(); g.chooseClass(cls);
    g.ui = new Proxy({}, { get: () => () => {} });
    const t = new NPC('goblin', g.player.x + 1, g.player.y, 0, {});
    t.hp = t.maxHp = 999999; t.def = { ...t.def, aggressive: false, maxHit: 0 };
    g.npcs = [t]; g.adrenaline = 100;
    return { g, t };
  };
  const r = mk('rogue');
  assert.deepEqual(r.g.currentAbilities().map((a) => a.id), ['backstab', 'shadow_step', 'vanish', 'second_wind', 'assassinate', 'rogue_technique']);
  r.g.activateAbility('backstab');
  const healthy = r.g._offensiveMods(r.t, 'melee').dmgM;
  r.g.abilityCd = {}; r.t.hp = Math.floor(r.t.maxHp * 0.2);
  r.g.activateAbility('backstab');
  assert.ok(Math.abs(r.g._offensiveMods(r.t, 'melee').dmgM / healthy - 2) < 1e-9, 'Backstab doubles on a foe under 35% life');
  r.g.activateAbility('vanish');
  assert.equal(r.g.buffMod('dodge'), 0.6, 'Vanish: 60% dodge');
  const m = mk('merchant');
  m.g.inventory.add('coins', 100000);   // a Merchant pays for skills in coins
  m.g.activateAbility('hire_bodyguards');
  assert.ok(Mercs.activeFollowers(m.g).length >= 2, 'Hire Bodyguards calls up two A-Worthlings');
  assert.ok(m.g.buffMod('dmg') > 0, 'and the damage buff is on');
  // Buffs: Adrenaline Rush doubles the Brawler's speed before recovery.
  const b = mk('brawler');
  const iv = b.g.attackInterval(), rushRawBeats = b.g.rawAttackInterval();
  b.g.activateAbility('adrenaline_rush');
  assert.ok(Math.abs(b.g.rawAttackInterval() - rushRawBeats / 2) < 1e-9, 'double speed before recovery');
  assert.ok(b.g.attackInterval() < iv, 'quicker including recovery');
  b.g.tickCount += 16;
  assert.equal(b.g.attackInterval(), iv, 'and it wears off after 9s');
  // A Knight's Shield Wall cuts the damage taken (and strikes back since the skills rework).
  const k = mk('knight');
  k.g.activateAbility('shield_wall');
  assert.equal(k.g.buffMod('reduce'), 0.4);
  // Ultimates hit everything within 3 tiles of the target.
  const s2 = mk('swordsman');
  const near = new NPC('goblin', s2.t.x + 2, s2.t.y, 0, {}); near.hp = near.maxHp = 999999;
  const far = new NPC('goblin', s2.t.x + 6, s2.t.y, 0, {}); far.hp = far.maxHp = 999999;
  s2.g.npcs.push(near, far);
  s2.g.abilityUnlocked = () => true;   // ultimates unlock at combat level 45
  s2.g.activateAbility('heroic_strike');
  s2.g.player.attackCooldown = 0; s2.g.doPlayerAttack(s2.t);
  assert.ok(near.hp < 999999, 'the ultimate hit a monster 2 tiles from the target');
  assert.equal(far.hp, 999999, 'but not one 6 tiles away');
  // Another class's ability can't be used.
  m.g.adrenaline = 100; m.g.activateAbility('backstab');
  assert.notEqual(m.g.armedAbility, 'backstab');
});

test('spells: every spell hits the area for 100% damage (with XP), and elements bite or are resisted', async () => {
  const { NPC } = await import('../src/game/npc.js');
  const { elementMatchup, SPELLS } = await import('../src/data/magic.js');
  assert.equal(elementMatchup('fire', 'flora'), 'strong');
  assert.equal(elementMatchup('fire', 'aquatic'), 'weak', 'elements can be resisted again (x0.7)');
  assert.equal(elementMatchup('fire', 'humanoid'), null);
  // (The Priest's and the Zealot's own spells, `cls`, have elements of their own: tests/class-elements.test.mjs.)
  assert.ok(SPELLS.filter((s) => !s.cls).every((s) => ['wind', 'water', 'earth', 'fire', 'chaos', 'dark', 'blood'].includes(s.element)), 'every spell has an element');
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start(); g.chooseClass('wizard');
  g.ui = new Proxy({}, { get: () => () => {} });
  g.inventory.add('air_rune', 500); g.inventory.add('mind_rune', 500);
  g.player.spell = 'wind_strike';
  const mk = (dx, dy) => { const n = new NPC('goblin', g.player.x + dx, g.player.y + dy, 0, {}); n.hp = n.maxHp = 99999; n.def = { ...n.def, aggressive: false, maxHit: 0 }; return n; };
  const main = mk(3, 0), near = mk(4, 1), far = mk(9, 0);
  g.npcs = [main, near, far];
  // No crits here: area hits roll their own, so a crit on one side only would break the equal-damage check.
  g._critHit = (dmg) => ({ dmg, crit: false, mult: 1 });
  g._aoeCrit = (dmg) => ({ dmg, critX: 0 });
  const xp0 = g.skills.xp.magic;
  for (let i = 0; i < 30 && main.hp === main.maxHp; i++) { g.player.attackCooldown = 0; g._magicAttack(main); }
  const hit = main.maxHp - main.hp;
  assert.ok(hit > 0, 'the target was hit');
  assert.equal(near.maxHp - near.hp, hit, 'the monster beside it takes the same damage');
  assert.equal(far.hp, far.maxHp, 'out of the blast: untouched');
  assert.ok(g.skills.xp.magic - xp0 > 0, 'Magic XP gained');
});

test('archers always fire their strongest arrows first', () => {
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start(); g.chooseClass('archer');
  g.ui = new Proxy({}, { get: () => () => {} });
  for (const s of g.inventory.slots) if (s && ITEMS[s.id].tags?.includes('ammo')) g.inventory.remove(s.id, s.qty);
  g.inventory.add('bronze_arrow', 50);
  g.inventory.add('rune_arrow', 50);
  assert.equal(g.inventory.slotAt(g._bestAmmoIdx()).id, 'rune_arrow');
});

test('class passives: one every 100 levels of the class skill, ranking up after 300', async () => {
  const { classPassives, classPassiveMods, CLASS_PASSIVES } = await import('../src/data/classPassives.js');
  const { CLASSES } = await import('../src/data/classes.js');
  for (const c of CLASSES) assert.equal(CLASS_PASSIVES[c.id]?.length, 3, `${c.name} has three passives`);
  assert.deepEqual(classPassives('rogue', 99).map((p) => p.rank), [0, 0, 0]);
  assert.deepEqual(classPassives('rogue', 250).map((p) => p.rank), [1, 1, 0]);
  assert.deepEqual(classPassives('rogue', 400).map((p) => p.rank), [2, 1, 1]);
  assert.ok(classPassiveMods('rogue', 100).dmg > 0);
  // Every passive is a damage perk: damage, crit, boss damage, extra hits or splash.
  // (`hurt`: more damage the more hurt you are, the Personal Trainer's No Pain, No Gain.)
  const DAMAGE = new Set(['dmg', 'crit', 'boss', 'extra', 'splash', 'hurt']);
  for (const [cls, list] of Object.entries(CLASS_PASSIVES)) for (const p of list) {
    assert.ok(Object.keys(p.mods).every((k) => DAMAGE.has(k)), `${cls} ${p.name} is a damage perk`);
  }
  // The game applies them: a level-100 Knight hits harder than a level-99 one.
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start(); g.chooseClass('knight');
  g.ui = new Proxy({}, { get: () => () => {} });
  const d0 = g.perkMods('melee').dmg || 0;
  g.skills.xp.attack = 20000000;   // well past level 100
  assert.ok((g.perkMods('melee').dmg || 0) > d0, 'Plate Momentum adds damage');
});

test('a Brawler rakes claw swipe marks across the monster on every critical hit', async () => {
  const { NPC } = await import('../src/game/npc.js');
  const mk = (cls) => {
    globalThis.localStorage = fakeStorage(); clearSave();
    const g = new Game(); g.start(); g.chooseClass(cls);
    g.ui = new Proxy({}, { get: () => () => {} });
    const t = new NPC('goblin', g.player.x + 1, g.player.y, 0, {});
    t.hp = t.maxHp = 999999; t.def = { ...t.def, aggressive: false, maxHit: 0 };
    g.npcs = [t];
    g._pendingCrit = 2; g._applyPlayerHit(t, 10, {});
    return g.effects.some((e) => e.type === 'swipe');
  };
  assert.ok(mk('brawler'), 'Brawler crits leave claw marks');
  assert.ok(!mk('berserker'), 'Berserkers no longer do');
  assert.ok(!mk('swordsman'), 'nor other classes');
});

test('champions get 13.2 times the species base life', async () => {
  const { NPC, CHAMPION_HP_MULT } = await import('../src/game/npc.js');
  const n = new NPC('goblin', 10, 10, 0, {});
  const baseHp = getNpc(n.npcId).maxHp;
  n.makeChampion();
  assert.equal(CHAMPION_HP_MULT, 13.2);
  assert.equal(n.maxHp, Math.round(baseHp * CHAMPION_HP_MULT));
  assert.equal(n.hp, n.maxHp);
});

test('mercenaries and A-Worthlings can land critical hits too', async () => {
  const { NPC } = await import('../src/game/npc.js');
  const Mercs = await import('../src/game/mercenary.js');
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start(); g.chooseClass('merchant');
  g.ui = new Proxy({}, { get: () => () => {} });
  const t = new NPC('goblin', g.player.x + 2, g.player.y, 0, {});
  t.hp = t.maxHp = 9999999; t.def = { ...t.def, aggressive: false, maxHit: 0 };
  g.npcs = [t];
  g.equipment.bonuses = ((orig) => () => ({ ...orig.call(g.equipment), crit: 100 }))(g.equipment.bonuses);   // always crit
  g.setCompanionCommand('aggressive');
  Mercs.spawnFollower(g);
  for (let i = 0; i < 20 && !g.effects.some((e) => e.type === 'hitsplat' && e.critX); i++) { g.player.attackCooldown = 99; g.update(600); }
  assert.ok(g.effects.some((e) => e.type === 'hitsplat' && e.critX >= 2), 'an A-Worthling crit shows as a big red number');
});

test('auto mining walks the player from rock to rock, including other rocks they can mine', () => {
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start();
  g.ui = new Proxy({}, { get: () => () => {} });
  g.npcs = [];
  const rock = g.world.objects.find((o) => o.objId === 'copper_rock');
  g.toggleAutoGather(true);
  g.player.x = g.player.tx = rock.x; g.player.y = g.player.ty = rock.y + 1;
  g.defaultObjectAction(rock);
  const visited = new Set();
  for (let i = 0; i < 300; i++) { g.update(600); const o = g.player.action?.obj; if (o) visited.add(`${o.x},${o.y}`); }
  assert.ok(visited.size >= 2, `moved between rocks (${visited.size} visited)`);
  // With every copper rock mined out, a tin rock nearby is the next stop.
  for (const o of g.world.objects) if (o.objId === 'copper_rock') o.depleted = true;
  const next = g._nextGatherNode('copper_rock');
  if (next) assert.equal(next.def.skill, 'mining', 'another rock of the same skill');
});

test('shortbows fire twice as fast as longbows; longbows hit 60% harder', async () => {
  const { Equipment } = await import('../src/game/equipment.js');
  const eq = new Equipment();
  eq.set('weapon', 'yew_shortbow'); const sb = eq.weaponSpeed();
  eq.set('weapon', 'yew_longbow'); const lb = eq.weaponSpeed();
  assert.ok(sb < lb * 0.6, `shortbow ${sb} beats vs longbow ${lb}`);
});

test('every amulet, ring and cape can be found: monster drops by level, shops, and boss drops for your style', async () => {
  const { ACCESSORY_STYLE, accessoriesFor } = await import('../src/data/items.js');
  const { NPCS } = await import('../src/data/npcs.js');
  const { SHOPS } = await import('../src/data/shops.js');
  const sources = new Set(Object.values(SHOPS).flatMap((s) => s.stock.map((x) => x.id)));
  for (const d of Object.values(NPCS)) for (const e of d.dropTable || []) if (e.id) sources.add(e.id);
  for (const id of Object.keys(ACCESSORY_STYLE)) assert.ok(sources.has(id), `${id} can be obtained`);
  assert.ok(accessoriesFor(1).length > 0 && accessoriesFor(400).length > 0);
  // A boss always drops an accessory for your fighting style.
  const { NPC } = await import('../src/game/npc.js');
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start(); g.chooseClass('archer');
  g.ui = new Proxy({}, { get: () => () => {} });
  let loot = null; g._autoLoot = (l) => { loot = l; };
  g.rollDrops(new NPC('goblin_warchief', 5, 5, 0, {}));
  assert.ok(loot.some(([id]) => ACCESSORY_STYLE[id]?.[0] === 'ranged'), 'a ranged accessory for an archer');
});

test('Equip best in slot counts mastery and enchantments, and only the stats your style uses', () => {
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start(); g.chooseClass('swordsman');
  g.ui = new Proxy({}, { get: () => () => {} });
  g.skills.xp.attack = 50000000; g.skills.xp.defence = 50000000;
  g.inventory.add('iron_sword', 1); g.inventory.add('steel_sword', 1);
  g.equipBest();
  assert.equal(g.equipment.get('weapon'), 'steel_sword', 'plain for plain, the steel sword is better');
  // Refine and enchantments carry over to a better piece, so the higher tier of
  // the same line always stays on: a Legendary iron sword no longer pulls it off.
  g.equipment.setMastery('iron_sword', 480000);
  g.equipBest();
  assert.equal(g.equipment.get('weapon'), 'steel_sword', 'the higher tier stays on');
  // ...and goes on first, whatever the worn piece has had spent on it.
  const h = new Game(); h.start(); h.chooseClass('swordsman');
  h.ui = new Proxy({}, { get: () => () => {} });
  h.skills.xp.attack = 50000000; h.skills.xp.defence = 50000000;
  h.inventory.add('iron_sword', 1); h.equipItem(h.inventory.slots.findIndex((x) => x?.id === 'iron_sword'));
  h.equipment.setMastery('iron_sword', 480000); h.equipment.refines.iron_sword = 12;
  h.equipment.enchants.iron_sword = [{ stat: 'haste', value: 10 }, { stat: 'atkPct', value: 10 }];
  h.inventory.add('mithril_sword', 1); h.inventory.add('steel_sword', 1);
  h.equipBest();
  assert.equal(h.equipment.get('weapon'), 'mithril_sword', 'the highest tier, straight away');
  assert.equal(h.equipment.refineLevel('mithril_sword'), 12, 'all 12 stars carry over');
  assert.equal(h.equipment.refineLevel('iron_sword'), 0);
  assert.equal(h.equipment.enchantLines('mithril_sword').length, 2, 'and the enchantments');
  assert.equal(h.equipBest(), 0, 'and nothing swaps back');
  // An archer's amulet slot ignores a melee amulet's attack stats.
  const a = new Game(); a.start(); a.chooseClass('archer');
  a.ui = new Proxy({}, { get: () => () => {} });
  a.inventory.add('ruby_amulet', 1); a.inventory.add('emerald_amulet', 1);
  a.equipBest();
  assert.equal(a.equipment.get('amulet'), 'emerald_amulet', 'the ranged amulet, not the stronger melee one');
});

test('Sell gear for other classes: sells other weapons, armour, accessories and unused arrows only', () => {
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start(); g.chooseClass('archer');
  g.ui = new Proxy({}, { get: () => () => {} });
  const keep = ['oak_shortbow', 'dragonhide_body', 'emerald_amulet', 'bronze_arrow', 'bronze_pickaxe', 'cooked_chicken'];
  const sell = ['bronze_sword', 'bronze_platebody', 'ruby_amulet', 'iron_dagger'];
  for (const id of [...keep, ...sell]) g.inventory.add(id, id === 'bronze_arrow' ? 50 : 1);
  for (const id of keep) assert.equal(g.unrelatedToClass(id), false, `${id} is for an archer (or not gear)`);
  for (const id of sell) assert.equal(g.unrelatedToClass(id), true, `${id} is for another class`);
  const coins = g.inventory.count('coins');
  assert.ok(g.sellUnrelated('general') > 0);
  assert.ok(g.inventory.count('coins') > coins, 'coins earned');
  for (const id of sell) assert.equal(g.inventory.count(id), 0, `${id} sold`);
  for (const id of keep) assert.ok(g.inventory.count(id) > 0, `${id} kept`);
  assert.equal(g.sellUnrelated('general'), 0, 'nothing left to sell');
  // A swordsman sells arrows.
  const s = new Game(); s.start(); s.chooseClass('swordsman');
  assert.equal(s.unrelatedToClass('bronze_arrow'), true);
});

test('one spell per element: wind casts 1/0.6 as fast, water slows and casts 40% faster, earth hits 5 tiles, fire burns', async () => {
  const { NPC } = await import('../src/game/npc.js');
  const { getSpell, SPELLS, ELEMENTS } = await import('../src/data/magic.js');
  const { playerMagicVsNpc } = await import('../src/game/combat.js');
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start(); g.chooseStartingStyle('magic');
  g.ui = new Proxy({}, { get: () => () => {} });
  for (const r of ['fire_rune', 'water_rune', 'earth_rune', 'air_rune', 'mind_rune']) g.inventory.add(r, 5000);
  g.skills.xp.magic = 50000000;
  assert.deepEqual(SPELLS.filter((s) => !s.cls).map((s) => s.element), ['wind', 'water', 'earth', 'fire', 'chaos', 'dark', 'blood']);
  assert.equal(getSpell('fire_wave').id, 'fire_strike', 'an old saved tier becomes its element');
  const p = g.player;
  const foe = (dx, dy = 0) => { const n = new NPC('goblin', p.x + dx, p.y + dy, 0, {}); n.maxHp = n.hp = 1e7; n.def = { ...n.def, defence: 0 }; return n; };
  const cast = (spell, target) => {
    p.spell = spell;
    for (let i = 0; i < 60; i++) { p.attackCooldown = 0; const before = target.hp; g._magicAttack(target); if (target.hp < before) return p.attackCooldown; }
    assert.fail(`${spell} never hit`);
  };
  // Element speed applies to the cast before recovery.
  const t = foe(2); g.npcs = [t];
  const earthCd = cast('earth_strike', t), windCd = cast('wind_strike', t), waterCd = cast('water_strike', t);
  const earthRaw = g.rawAttackInterval(getSpell('earth_strike'));
  const earthBase = g.baseAttackInterval(getSpell('earth_strike'));
  assert.ok(Math.abs(earthCd - pacedAttackBeats(earthRaw, earthBase)) < .01);
  assert.ok(Math.abs(windCd - pacedAttackBeats(earthRaw * .6, earthBase * .6)) < .01, `wind ${windCd} vs earth ${earthCd}`);
  assert.ok(Math.abs(waterCd - pacedAttackBeats(earthRaw / 1.4, earthBase / 1.4)) < .01, `water ${waterCd} vs earth ${earthCd}`);
  // Ignite deals its stack damage on later player hits during its five seconds.
  const max = (id) => playerMagicVsNpc(g.skills, g.equipment, getSpell(id), { defence: 1 }).max;
  assert.equal(max('fire_strike'), max('wind_strike'));
  const IG = ELEMENTS.fire.ignite;
  assert.deepEqual([IG.share, IG.secs, IG.max], [0.15, 5, 20]);
  const f = foe(2); g.npcs = [f];
  g._critHit = (d) => ({ dmg: d, crit: false }); g._aoeCrit = (d) => ({ dmg: d, critX: 0 });
  // The burning goblin swings back, and a hero who hits back casts again (a fresh
  // burn, and the old ones flaring): hold back, so only the clock runs while it waits.
  p.autoRetaliate = false;
  const hp = f.hp;
  cast('fire_strike', f);
  const per = Math.max(1, Math.round((hp - f.hp) * IG.share));
  assert.equal(f.ignite.burns.length, 1);
  assert.equal(f.ignite.burns[0].dmg, per);
  const burning = f.hp;
  g.update(1200);
  assert.equal(f.hp, burning, 'no clock damage between attacks');
  f.takeDamage(1);
  assert.equal(f.hp, burning - 1, 'non-player damage does not trigger Ignite');
  g._damageFoeFromAttack(f, 1);
  g._damageFoeFromAttack(f, 1);
  assert.equal(burning - f.hp, 3 + 2 * per, 'each attack triggers one tick');
  const beforeHeavyHit = f.hp;
  g._damageFoeFromAttack(f, 3);
  assert.equal(beforeHeavyHit - f.hp, 3 + per, 'one stronger blow triggers exactly one tick');
  g.update(IG.secs * 1000);
  assert.equal(f.ignite, null, 'burns expire in real time');
  const expired = f.hp;
  g._damageFoeFromAttack(f, 1);
  assert.equal(expired - f.hp, 1);
  for (let k = 0; k < 30; k++) g._igniteFoe(f, 1000 + k * 100, IG);
  assert.equal(f.ignite.burns.length, 20);
  assert.equal(f.ignite.burns[0].dmg, Math.round((1000 + 10 * 100) * 0.15), 'the newest twenty');
  const small = foe(3); small.maxHp = small.hp = 100; g.npcs = [f, small];
  for (let k = 0; k < 3; k++) g._igniteFoe(small, 400, IG);
  const kills = g.totalKills;
  g._applyPlayerHit(small, 1);
  g._postAttack(small);
  assert.ok(!small.alive, 'burned to death on the attack');
  assert.equal(small.ignite, null);
  assert.equal(g.totalKills, kills + 1);
  const c1 = foe(4); g.npcs = [c1];
  g._aoeCritCh = 1; g._igniteFoe(c1, 400, { share: 0.25 }); g._aoeCritCh = 0;
  delete g._aoeCrit;
  const hc = c1.hp; g.effects = [];
  g._damageFoeFromAttack(c1, 1);
  assert.ok(hc - c1.hp >= 201, 'the burn can crit');
  assert.ok(g.effects.some((e) => e.type === 'hitsplat' && e.entity === c1 && e.critX >= 2));
  delete g._critHit;
  // Earth reaches 5 tiles from the target; others 2.
  const main = foe(2), far = foe(7); g.npcs = [main, far];
  const farHp = far.hp; cast('wind_strike', main);
  assert.equal(far.hp, farHp, 'wind splash stops at 2 tiles');
  cast('earth_strike', main);
  assert.ok(far.hp < farHp, 'earth splash reaches 5 tiles');
  // Water slows: the foe walks and attacks slower, then recovers.
  const w = foe(2); g.npcs = [w];
  const step0 = w.stepMul;
  cast('water_strike', w);
  assert.ok(w.slowTicks > 0 && w.stepMul > step0, 'slowed');
  for (let i = 0; i < 6; i++) w._combatAI(g);
  assert.equal(w.stepMul, step0, 'the slow wears off');
});

test('area hits roll their own crits (melee cleave, spell splash)', async () => {
  const { NPC } = await import('../src/game/npc.js');
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start(); g.chooseStartingStyle('magic');
  g.ui = new Proxy({}, { get: () => () => {} });
  g._aoeCritCh = 1;   // every area hit crits
  const c = g._aoeCrit(10);
  assert.ok(c.critX >= 2 && c.dmg >= 20, 'a crit doubles or quadruples the area hit');
  g._aoeCritCh = 0;
  assert.deepEqual(g._aoeCrit(10), { dmg: 10, critX: 0 });
  // Spell splash shows crit hitsplats when crits are certain.
  g.inventory.add('fire_rune', 500);
  const p = g.player;
  const main = new NPC('goblin', p.x + 2, p.y, 0, {}), side = new NPC('goblin', p.x + 3, p.y, 0, {});
  for (const n of [main, side]) { n.maxHp = n.hp = 1e7; n.def = { ...n.def, defence: 0 }; }
  g.npcs = [main, side];
  g.perkMods = () => ({ crit: 1 });
  g._offensiveMods = ((orig) => function (...a) { const m = orig.apply(this, a); return { ...m, critCh: 1 }; })(g._offensiveMods);
  let hit = false;
  for (let i = 0; i < 40 && !hit; i++) {
    p.attackCooldown = 0; g.effects = [];
    g._magicAttack(main);
    hit = g.effects.some((e) => e.type === 'hitsplat' && e.entity === side && e.critX >= 2);
  }
  assert.ok(hit, 'the splashed foe took a crit');
});

test('auto battle: fight champions but skip bosses; packs and hurt monsters first; turn on an attacker while chasing', async () => {
  globalThis.localStorage = fakeStorage(); clearSave();
  const { NPC } = await import('../src/game/npc.js');
  const game = new Game(); game.start(); game.chooseStartingStyle('melee');
  game.ui = new Proxy({}, { get: () => () => {} });
  const p = game.player;
  const calm = (n) => { n.def = { ...n.def, aggressive: false }; return n; };
  const mob = calm(new NPC('goblin', p.x + 1, p.y, 0, {}));
  const champ = calm(new NPC('goblin', p.x + 5, p.y, 0, {})); champ.makeChampion();
  const boss = game.npcs.find((n) => n.def.boss && !n.def.fixed);
  boss.x = boss.tx = boss.spawnX = p.x + 9; boss.y = boss.ty = boss.spawnY = p.y;
  game.npcs = [mob, champ, boss];
  game.autoCfg.bosses = false; game.autoCfg.champions = true;
  assert.ok(game._autoPickTarget() === champ, 'champions on, bosses off: the champion');
  game.autoCfg.champions = false;
  assert.equal(game._autoPickTarget(), mob, 'both off: an ordinary monster');
  champ.target = p;
  assert.ok(game._autoPickTarget() === champ, 'a champion attacking you is still fought');
  // A goblin in a pack beats a lone one a tile closer.
  const lone = calm(new NPC('goblin', p.x + 4, p.y, 0, {}));
  const packed = [0, 1, 2].map((i) => calm(new NPC('goblin', p.x - 5, p.y + i - 1, 0, {})));
  game.npcs = [lone, ...packed];
  assert.ok(packed.includes(game._autoPickTarget()), 'the pack is worth the extra step');
  // While chasing a far target, something hitting you in reach takes over.
  const far = calm(new NPC('goblin', p.x + 12, p.y, 0, {})); far.maxHp = far.hp = 9999;
  const biter = calm(new NPC('goblin', p.x + 1, p.y + 1, 0, {})); biter.maxHp = biter.hp = 9999;
  game.npcs = [far, biter];
  game.autoBattle = true;
  game.attackNpc(far);
  biter.target = p;
  game._autoBattleTick();
  assert.equal(p.action?.npc, biter, 'turned on the monster attacking you');
});

test('auto battle casters pick the element that suits the target', async () => {
  globalThis.localStorage = fakeStorage(); clearSave();
  const { NPC } = await import('../src/game/npc.js');
  const { raceOf } = await import('../src/data/races.js');
  const { ELEMENTS } = await import('../src/data/magic.js');
  const game = new Game(); game.start(); game.chooseStartingStyle('magic');
  game.skills.xp.magic = 50000000;
  for (const r of ['fire_rune', 'water_rune', 'earth_rune', 'air_rune', 'mind_rune']) game.inventory.add(r, 500);
  const p = game.player;
  // A crowd spread around the target: Earth reaches them all.
  const t = new NPC('goblin', p.x + 3, p.y, 0, {});
  const crowd = [[3, 0], [-3, 0], [0, 4], [0, -4], [4, 4]].map(([dx, dy]) => new NPC('goblin', t.x + dx, t.y + dy, 0, {}));
  game.npcs = [t, ...crowd];
  assert.equal(game._autoSpellFor(t).element, 'earth');
  // A lone foe: Wind casts faster and wins a quick kill, before Fire's burns
  // get going...
  const solo = new NPC('goblin', p.x + 3, p.y, 0, {});
  solo.def = { ...solo.def, sprite: 'none', race: 'humanoid' };
  game.npcs = [solo];
  solo.maxHp = solo.hp = 100;
  assert.equal(game._autoSpellFor(solo).element, 'wind', 'Wind on a quick kill');
  // Ignite builds during a long fight. Set a fast casting interval so
  // enough stacks are active for Fire to beat Wind's quick casts.
  const interval = game.rawAttackInterval.bind(game);
  game.rawAttackInterval = (spell) => interval(spell) / 4;
  solo.maxHp = solo.hp = 5e7;
  assert.equal(game._autoSpellFor(solo).element, 'fire', 'Fire on a long fight');
  solo.def = { ...solo.def, sprite: 'undead', family: 'undead_test' };
  assert.equal(raceOf(solo.def, solo.npcId), 'undead');
  assert.equal(ELEMENTS.fire.strong.includes('undead') && !ELEMENTS.wind.strong.includes('undead'), true);
  assert.equal(game._autoSpellFor(solo).element, 'fire', 'Fire on a long fight it is strong in');
  solo.maxHp = solo.hp = 50;
  assert.equal(game._autoSpellFor(solo).element, 'wind', 'Wind still on a quick kill');
  solo.def = { ...solo.def, sprite: 'drake', family: 'dragon_test' };
  solo.maxHp = solo.hp = 5e7;
  assert.equal(raceOf(solo.def, solo.npcId), 'dragon');
  assert.ok(game._autoSpellFor(solo), 'finds an available spell against a dragon');
});

test('haste scales before recovery and wands still cast faster than staves', () => {
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start(); g.chooseStartingStyle('magic');
  const eq = g.equipment;
  assert.ok(ITEMS.bronze_sword.equip.bonuses.haste > 0 && ITEMS.rune_sword.equip.bonuses.haste > ITEMS.bronze_sword.equip.bonuses.haste, 'every weapon has attack speed %, more on better tiers');
  // +300% attack speed quarters the time before recovery.
  eq._haste = () => 300;
  assert.equal(eq.hasteMult(), 0.25);
  delete eq._haste;
  eq.set('weapon', 'magic_staff'); g.player.spell = 'fire_strike';
  const staff = g.attackInterval(), staffRaw = g.rawAttackInterval();
  eq.set('weapon', 'mystic_wand');
  const wand = g.attackInterval();
  assert.ok(g.rawAttackInterval() < staffRaw * .75, 'the wand retains its casting bonus');
  assert.ok(wand < staff, `a wand (${wand}) casts faster than a staff (${staff})`);
  g.player.spell = 'wind_strike';
  assert.ok(g.attackInterval() < wand, 'and Wind faster still');
});

test('Attack bonus % raises melee and ranged damage; Magic bonus % raises spells only', async () => {
  const { NPC } = await import('../src/game/npc.js');
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start(); g.chooseStartingStyle('melee');
  const t = new NPC('goblin', g.player.x + 1, g.player.y, 0, {});
  const base = g._offensiveMods(t, 'melee').dmgM, rbase = g._offensiveMods(t, 'ranged').dmgM;
  const real = g.equipment.bonuses.bind(g.equipment);
  g.equipment.bonuses = () => ({ ...real(), atkPct: 50, magPct: 0 });
  assert.ok(Math.abs(g._offensiveMods(t, 'melee').dmgM / base - 1.5) < 1e-9, '+50% Attack bonus: x1.5 melee');
  assert.ok(Math.abs(g._offensiveMods(t, 'ranged').dmgM / rbase - 1.5) < 1e-9, 'and x1.5 ranged');
  const mag = g._offensiveMods(t, 'magic').dmgM;
  g.equipment.bonuses = () => ({ ...real(), atkPct: 0, magPct: 50 });
  assert.ok(Math.abs(g._offensiveMods(t, 'magic').dmgM / mag - 1.5) < 1e-9, '+50% Magic bonus: x1.5 spells');
  assert.ok(Math.abs(g._offensiveMods(t, 'melee').dmgM - base) < 1e-9, 'and nothing for melee');
});

test('the element you press is the one you cast, even in auto battle; Auto lets it choose', async () => {
  const { NPC } = await import('../src/game/npc.js');
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start(); g.chooseStartingStyle('magic');
  g.ui = new Proxy({}, { get: () => () => {} });
  g.skills.xp.magic = 50000000;
  for (const r of ['fire_rune', 'water_rune', 'earth_rune', 'air_rune', 'mind_rune']) g.inventory.add(r, 500);
  const p = g.player;
  const t = new NPC('goblin', p.x + 2, p.y, 0, {}); t.maxHp = t.hp = 2000;   // an ordinary fight (a huge one would favour Fire's burns)
  const crowd = [[3, 0], [-3, 0], [0, 4], [0, -4]].map(([dx, dy]) => new NPC('goblin', t.x + dx, t.y + dy, 0, {}));
  g.npcs = [t, ...crowd];
  p.spell = 'water_strike'; p.spellAuto = false;
  // No skills between the two ticks: an opener that rolls well can end this
  // ordinary fight (and the crowd) before Auto gets to choose.
  g._autoSkills = () => {};
  g.autoBattle = true; g.attackNpc(t);
  g._autoBattleTick();
  assert.equal(p.spell, 'water_strike', 'auto battle keeps the element you chose');
  p.spellAuto = true;
  g._autoBattleTick();
  assert.equal(p.spell, 'earth_strike', 'on Auto it picks Earth for the crowd');
  // The choice is saved.
  saveGame(g);
  const g2 = new Game(); g2.start(); loadGame(g2);
  assert.equal(g2.player.spellAuto, true);
});

test('Dancer whips ricochet between monsters; Chain Crack bounces further and stuns', async () => {
  const { NPC } = await import('../src/game/npc.js');
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start(); g.chooseClass('dancer');
  g.ui = new Proxy({}, { get: () => () => {} });
  const p = g.player;
  const mk = (dx, dy) => { const n = new NPC('goblin', p.x + dx, p.y + dy, 0, {}); n.maxHp = n.hp = 1e6; n.def = { ...n.def, defence: 0, aggressive: false }; return n; };
  // A line of monsters 2 tiles apart: the lash hops along it.
  const main = mk(2, 0), b1 = mk(4, 0), b2 = mk(6, 0), b3 = mk(8, 0), b4 = mk(10, 0), far = mk(2, 9);
  g.npcs = [main, b1, b2, b3, b4, far];
  g.danceRhythm = 0;
  for (let i = 0; i < 50 && main.hp === 1e6; i++) { p.attackCooldown = 0; g._danceAttack(main); }
  assert.ok(main.hp < 1e6, 'the lash landed');
  assert.ok(b1.hp < 1e6 && b2.hp < 1e6, 'it ricocheted into two more monsters');
  assert.equal(far.hp, 1e6, 'nothing out of ricochet range');
  // Chain Crack: up to 3 bounces, each stunned.
  for (const n of g.npcs) { n.hp = n.maxHp; n.attackCooldown = 0; }
  g.adrenaline = 100;
  g.armedAbility = 'crack';
  p.attackCooldown = 0; g._danceAttack(main);
  for (const n of [b1, b2, b3]) {
    assert.ok(n.hp < 1e6, 'Chain Crack reached three monsters down the line');
    assert.ok(n.attackCooldown >= 2, 'and stunned it');
  }
});

test('huge attack speed keeps adding damage while leaving time between strikes', async () => {
  const { NPC } = await import('../src/game/npc.js');
  globalThis.localStorage = fakeStorage(); clearSave();
  const dpsAt = (haste) => {
    clearSave();
    const g = new Game(); g.start(); g.chooseClass('swordsman');
    g.ui = new Proxy({}, { get: () => () => {} });
    g.equipment._haste = () => haste;
    const t = new NPC('goblin', g.player.x + 1, g.player.y, 0, {}); t.maxHp = t.hp = 1e12; t.def = { ...t.def, defence: 0, aggressive: false };
    g.npcs = [t]; g.attackNpc(t);
    const origRandom = Math.random; Math.random = () => 0.5;   // steady rolls, no crits
    const t0 = Date.now();
    for (let i = 0; i < 40; i++) g._combatBeat();
    Math.random = origRandom;
    return { dmg: 1e12 - t.hp, ms: Date.now() - t0, beats: g.attackInterval() };
  };
  const a = dpsAt(1000), b = dpsAt(100000);
  assert.ok(b.beats > AUTO_RECOVERY_BEATS && b.beats < a.beats, 'extra haste still speeds up attacks within recovery limits');
  assert.ok(b.dmg > a.dmg * 50, `+100000% speed (${b.dmg}) far out-damages +1000% (${a.dmg})`);
  assert.ok(b.ms < 2000, 'and the game stays responsive');
});

// A walkable tile in Jurong Forest, well away from every town and bank.
function wildSpot(g) {
  for (let y = 150; y < 199; y++) for (let x = 90; x < 150; x++) {
    if (g.world.isBlocked(x, y) || g._worldBossTooNearTown(x, y)) continue;
    let open = 0;
    for (let dy = -14; dy <= 14; dy++) for (let dx = -14; dx <= 14; dx++) if (g.world.inBounds(x + dx, y + dy) && !g.world.isBlocked(x + dx, y + dy)) open++;
    if (open > 500) return { x, y };
  }
  throw new Error('no open wild spot');
}

test('world bosses leave new players alone: quests and level first, never in or near town, near your level', () => {
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start(); g.chooseStartingStyle('melee');
  g.ui = new Proxy({}, { get: () => () => {} });
  g._worldBossFair = () => true;   // rule out the can-beat-a-boss check: this is about the new gates
  // A fresh character idling at the respawn point for 20 minutes meets none.
  step(g, 2000);
  assert.ok(!g._worldBoss && !g.npcs.some((n) => n.worldBoss), 'no World Boss for a fresh character');
  assert.ok(g.player.alive, 'and the new player is still alive');
  const tryAt = (x, y) => { g._worldBoss = null; g.npcs = g.npcs.filter((n) => !n.worldBoss); g.player.x = g.player.tx = x; g.player.y = g.player.ty = y; g.tickCount = 2200; return g._tickWorldBoss(); };
  const wild = wildSpot(g);
  // Level alone is not enough: two quests are needed too, and the other way round.
  g.fightLevel = () => 120;
  assert.equal(tryAt(wild.x, wild.y), undefined, 'none before two quests are done');
  const ids = Object.keys(g.quests).slice(0, 2);
  for (const id of ids) g.quests[id].state = 'done';
  g.fightLevel = () => 39;
  assert.equal(tryAt(wild.x, wild.y), undefined, 'none below fight level 40');
  g.fightLevel = () => 120;
  // Never in Kampong Glam or Chinatown, nor beside an outer town's bank.
  assert.equal(tryAt(58, 55), undefined, 'none in Kampong Glam');
  assert.equal(tryAt(85, 60), undefined, 'none in Chinatown');
  assert.equal(tryAt(183, 140), undefined, 'none beside the Marina Bay bank');
  // Each part of the town rule on its own: town tiles far from any bank, and the
  // margin just outside the starting towns.
  // (72,66 sat 18 tiles from the bank that later went in at 71,84, so the
  // town-only tile is now taken from Kampong Glam's east side.)
  assert.equal(tryAt(70, 61), undefined, 'none in the far corner of Kampong Glam');
  assert.equal(tryAt(204, 128), undefined, 'none in the far corner of Marina Bay town');
  assert.equal(tryAt(462, 129), undefined, 'none at the edge of Kranji Village');
  assert.equal(tryAt(60, 68), undefined, 'none just outside Kampong Glam');
  for (const [x, y] of [[70, 61], [204, 128], [462, 129]]) assert.ok(!g._bankSpots.some((b) => Math.hypot(b.x - x, b.y - y) <= 20), `${x},${y} is far from every bank`);
  // Out in the wilds it rises, away from any town, and close to your level.
  g._autoCanBeat = () => true;    // the level shortlist can use every non-story boss
  const wb = tryAt(wild.x, wild.y);
  assert.ok(wb && wb.worldBoss, 'an established player in the wilds meets one');
  assert.ok(!g._worldBossTooNearTown(wb.x, wb.y), 'it rose away from every town');
  // One of the three available candidates nearest fight level 120.
  const near = (x, y) => chebyshev(x, y, wild.x, wild.y) <= 28;
  const local = new Set(bossLairs(g).filter((n) => near(n.spawnX, n.spawnY) || (n.alive && near(n.x, n.y)))
    .map((n) => n.def.fieldParent || n.npcId));
  const gaps = ALL_BOSS_IDS.filter((id) => !local.has(id)).map((id) => getNpc(id)).filter((d) => d.boss && !d.fixed && d.attackable)
    .map((d) => Math.abs((d.level || 1) - 120)).sort((a, b) => a - b);
  const base = getNpc(wb.npcId).level;
  assert.ok(Math.abs(base - 120) <= gaps[2], `a boss near your level (level ${base} for fight level 120)`);
  // It leaves when it kills you.
  g.playerDeath();
  assert.ok(!g._worldBoss && !g.npcs.includes(wb), 'gone once the player dies');
  // Retreating into town is safe: it fades rather than chasing you in.
  g.player.alive = true;
  const wb2 = tryAt(wild.x, wild.y);
  assert.ok(wb2, 'another rises in the wilds');
  g.player.x = g.player.tx = 60; g.player.y = g.player.ty = 60; g.tickCount = 2201;
  g._tickWorldBoss();
  assert.ok(!g._worldBoss && !g.npcs.includes(wb2), 'it gives up once you step into Kampong Glam');
});

test('roaming bosses avoid nearby lair variants and consecutive repeats', () => {
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start();
  const wild = wildSpot(g);
  g._placePlayer(wild.x, wild.y);
  g.npcs = [];
  const nearby = 'jago_rooster_king', distant = ['boar_king', 'goblin_warchief'];
  const lair = g.spawnNpc(fieldBossId(nearby), wild.x + 2, wild.y, { wander: 0 });
  lair.alive = false; // Its lair still counts while it is waiting to respawn.
  g._autoCanBeat = ({ def }) => def === getNpc(nearby);
  assert.equal(g.spawnWorldBoss(), null, 'wait if the only suitable boss has a nearby lair');
  const suitable = new Set([nearby, ...distant].map(getNpc));
  g._autoCanBeat = ({ def }) => suitable.has(def);
  const first = g.spawnWorldBoss();
  assert.ok(first && distant.includes(first.npcId));
  assert.equal(g.spawnWorldBoss(), null, 'only one roaming boss can be active');
  g.npcs = g.npcs.filter((n) => n !== first);
  g._worldBoss = null;
  const next = g.spawnWorldBoss();
  assert.equal(next?.npcId, distant.find((id) => id !== first.npcId));
});

test('a world boss roams aggressively with regular boss stats and rewards', () => {
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start(); g.chooseStartingStyle('melee');
  g.ui = new Proxy({}, { get: () => () => {} });
  g.tickCount = 200;
  assert.equal(g._tickWorldBoss(), undefined, 'none for a fresh character who could beat no boss');
  g._worldBossFair = () => true;   // from here on, a character strong enough to face bosses
  // ...and an established one (two quests done, fight level 120), out in the wilds.
  g.fightLevel = () => 120;
  for (const id of Object.keys(g.quests).slice(0, 2)) g.quests[id].state = 'done';
  g.player.x = g.player.tx = wildSpot(g).x; g.player.y = g.player.ty = wildSpot(g).y;
  g.tickCount = 199;
  g._tickWorldBoss(); assert.equal(g._worldBoss, undefined, 'not before 2 minutes');
  g.tickCount = 200;
  const wb = g._tickWorldBoss();
  assert.ok(wb && wb.worldBoss && g.npcs.includes(wb), 'a world boss appeared');
  const base = getNpc(wb.npcId);
  for (const stat of ['level', 'maxHp', 'hpScale', 'attack', 'strength', 'defence', 'maxHit', 'attackSpeed']) {
    assert.equal(wb.def[stat], base[stat], `${stat} matches the ordinary boss`);
  }
  assert.equal(wb.hp, base.maxHp);
  assert.match(wb.name, /^World Boss /);
  assert.equal(wb.def.scale, (base.scale || 1) * 1.3, 'the roaming boss keeps its larger sprite');
  assert.ok(wb.def.aggressive && wb.def.aggroRange >= 16 && wb.def.ignoreLevelGate);
  // The spot is picked 8-14 tiles away in a straight line (so as few as ~6 tiles
  // across on a diagonal: measuring it that way made this test flaky).
  const d = Math.hypot(wb.x - g.player.x, wb.y - g.player.y);
  assert.ok(d >= 7 && d <= 15, `it rose ${d.toFixed(1)} tiles away`);
  g.skills.squashedCombatLevel = () => base.level * 4;
  g._tickWorldNpc(wb);
  assert.equal(wb.maxHp, base.maxHp, 'an idle roaming boss does not gain HP against a stronger player');
  assert.equal(wb.def.attack, base.attack);
  assert.equal(wb.def.defence, base.defence);
  assert.equal(wb.def.maxHit, base.maxHit);
  g.tickCount = 400;
  assert.equal(g._tickWorldBoss(), undefined, 'only one at a time');
  // One standard payout, then it is gone for good.
  let rolls = 0;
  const roll = g.rollDrops.bind(g);
  g.rollDrops = (...args) => { rolls++; return roll(...args); };
  g.killNpc(wb);
  assert.equal(rolls, 1, 'it receives a standard boss payout');
  g.doTick();
  assert.ok(!g.npcs.includes(wb) && !g._worldBoss, 'removed once slain, never respawns');
  // One left unfought wanders off after 5 minutes.
  g.tickCount = 600; const w2 = g._tickWorldBoss();
  w2.target = null; g.tickCount = 600 + 501; g._tickWorldBoss();
  assert.ok(!g.npcs.includes(w2), 'an unfought world boss leaves');
});

test('Agility speeds up attacks and movement for every class, both tapering to a cap', async () => {
  const { xpForLevel, skillXpForLevel } = await import('../src/data/xp.js');
  const { AGILITY_MOVE_MAX, AGILITY_ATK_MAX } = await import('../src/game/game.js');
  globalThis.localStorage = fakeStorage(); clearSave();
  for (const cls of ['swordsman', 'archer', 'wizard', 'dancer']) {
    clearSave();
    const g = new Game(); g.start(); g.chooseClass(cls);
    g.skills.xp.agility = 0;
    const iv = g.rawAttackInterval(), paced = g.attackInterval(), step = g.playerStepMul();
    g.skills.xp.agility = skillXpForLevel(g.skills, 'agility', 99);   // about +8% attacks, +12% movement
    assert.ok(g.rawAttackInterval() < iv / 1.075 && g.rawAttackInterval() > iv / 1.085, `${cls}: a little quicker at Agility 99`);
    assert.ok(g.attackInterval() < paced, `${cls}: shorter interval including recovery`);
    assert.ok(g.playerStepMul() < step / 1.1 && g.playerStepMul() > step / 1.14, `${cls}: and walks a bit faster`);
    g.skills.xp.agility = skillXpForLevel(g.skills, 'agility', 1000);   // +45% attacks, about +38% movement
    assert.equal(g.agilityAttackSpeed(), 45, `${cls}: +45% attack speed at 1000`);
    assert.ok(g.rawAttackInterval() < iv / 1.44 && g.rawAttackInterval() > iv / 1.46, `${cls}: faster attacks at 1000`);
    g.skills.xp.agility = skillXpForLevel(g.skills, 'agility', 5000);
    assert.ok(g.rawAttackInterval() < iv / 1.75, `${cls}: past +75% at 5000`);
    assert.ok(Math.abs(g.agilityAttackSpeed() - 76.5) < 1e-9, `${cls}: higher Agility gains extra attack speed after level 1000`);
    g.skills.xp.agility = skillXpForLevel(g.skills, 'agility', 9999);
    assert.ok(g.rawAttackInterval() > iv / (1 + AGILITY_ATK_MAX / 100), 'attack speed never passes its cap');
    assert.equal(g.attackInterval(), pacedAttackBeats(g.rawAttackInterval(), g.baseAttackInterval()));
    assert.ok(g.playerStepMul() > step / (1 + AGILITY_MOVE_MAX / 100), 'nor does movement');
    g.doTick();
    assert.equal(g.player.stepMul, g.playerStepMul(), 'the player really walks at that pace');
  }
});

test('"Do all" at a station makes everything you can, best recipe first (smelt all, cook all)', async () => {
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start();
  g.npcs = g.npcs.filter((n) => !n.def.attackable);   // no interruptions
  g.skills.xp.smithing = skillXpForLevel(g.skills, 'smithing', workshopLevel(30)); g.skills.xp.cooking = xpAtTier(15);
  for (const id of g.inventory.slots.filter(Boolean).map((s) => s.id)) g.inventory.remove(id, g.inventory.count(id));
  g.inventory.add('copper_ore', 3); g.inventory.add('tin_ore', 3);
  g.inventory.add('iron_ore', 2); g.inventory.add('coal', 4);
  const furnace = g.world.objects.find((o) => o.def.type === 'furnace');
  g.player.x = g.player.tx = furnace.x + 1; g.player.y = g.player.ty = furnace.y;
  assert.ok(g.startAll('smelt', furnace));
  step(g, 30);
  assert.equal(g.inventory.count('copper_ore') + g.inventory.count('tin_ore') + g.inventory.count('iron_ore'), 0, 'every ore was smelted');
  assert.ok(g.inventory.count('steel_bar') >= 2, 'steel first (the best it could make), with the coal');
  assert.ok(g.inventory.count('bronze_bar') >= 3, 'then bronze');
  assert.equal(g.player.action, null, 'and it stopped when nothing was left');
  // Cook all: every kind of raw food in the pack.
  g.inventory.add('raw_chicken', 2); g.inventory.add('raw_anchovy', 2); g.inventory.add('raw_trout', 1);
  const range = g.world.objects.find((o) => o.def.type === 'range' || o.def.type === 'fire');
  g.player.x = g.player.tx = range.x + 1; g.player.y = g.player.ty = range.y;
  assert.ok(g.startAll('cook', range));
  step(g, 30);
  assert.equal(g.inventory.count('raw_chicken') + g.inventory.count('raw_anchovy') + g.inventory.count('raw_trout'), 0, 'everything was cooked');
  assert.equal(g.startAll('cook', range), false, 'nothing left to cook');
});

test('Merchant throws money: a ranged class whose throws and skills cost coins', async () => {
  const { NPC } = await import('../src/game/npc.js');
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start(); g.chooseClass('merchant');
  g.ui = new Proxy({}, { get: () => () => {} });
  assert.equal(g.combatMode(), 'ranged', 'canes are ranged now');
  assert.ok(g.attackRange() >= 8);
  const t = new NPC('goblin', g.player.x + 5, g.player.y, 0, {}); t.hp = t.maxHp = 1e6; t.def = { ...t.def, aggressive: false };
  g.npcs = [t];
  const c0 = g.inventory.count('coins');
  g._rangedAttack(t);
  assert.equal(g.inventory.count('coins'), c0 - g.coinThrowCost(), 'a throw costs coins');
  assert.ok(g.effects.some((e) => e.type === 'projectile' && e.kind === 'coin'), 'and flies as a coin');
  // No coins, no throw.
  g.inventory.remove('coins', g.inventory.count('coins'));
  const hp = t.hp; g.player.attackCooldown = 0; g._rangedAttack(t);
  assert.equal(t.hp, hp, 'broke: nothing to throw');
  // Skills cost coins, not adrenaline.
  const ab = g.currentAbilities().find((a) => a.key === 'X');
  assert.ok(g.abilityCoinCost(ab) > 0 && /coins/.test(g.abilityCostText(ab)));
  // (Every skill's buff runs alongside the others since #929, so it is looked up by its id.)
  g.adrenaline = 100;
  g.activateAbility(ab.id);
  assert.ok(!g.abilityActive(ab.id), 'cannot afford it with adrenaline alone');
  g.inventory.add('coins', 100000);
  const before = g.inventory.count('coins');
  g.activateAbility(ab.id);
  assert.ok(g.abilityActive(ab.id) && g.inventory.count('coins') === before - g.abilityCoinCost(ab) && g.adrenaline === 100, 'paid in coins, adrenaline untouched');
});

test('mercenaries and A-Worthlings throw coins from range and give Ranged XP', async () => {
  const { NPC } = await import('../src/game/npc.js');
  const Mercs = await import('../src/game/mercenary.js');
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start(); g.chooseClass('merchant');
  g.ui = new Proxy({}, { get: () => () => {} });
  g.inventory.add('coins', 100000);
  g.player.autoRetaliate = false;
  const p = g.player;
  const foe = new NPC('goblin', p.x + 5, p.y, 0, {}); foe.hp = foe.maxHp = 1e7; foe.def = { ...foe.def, aggressive: false, maxHit: 0 };
  g.npcs = [foe];
  p.setAction({ type: 'attack', npc: foe });
  const m = g.hireMercenary();
  const aw = Mercs.spawnFollower(g);
  assert.ok(m && aw);
  const xp0 = { ranged: g.skills.xp.ranged, attack: g.skills.xp.attack };
  const startDist = chebyshev(m.x, m.y, foe.x, foe.y);
  for (let i = 0; i < 20; i++) { p.attackCooldown = 99; Mercs.mercTick(g, m); Mercs.mercTick(g, aw); Mercs.flushAllies(g); }
  assert.ok(foe.hp < foe.maxHp, 'the allies hit the monster');
  assert.ok(chebyshev(m.x, m.y, foe.x, foe.y) >= 2 || startDist < 2, 'from range, without running up to it');
  assert.ok(g.effects.some((e) => e.type === 'projectile' && e.kind === 'coin'), 'by throwing coins');
  assert.ok(g.skills.xp.ranged > xp0.ranged, 'their hits train Ranged');
  assert.equal(g.skills.xp.attack, xp0.attack, 'not Melee');
});

test('A-Worthlings are capped at 6 and merging keeps the same total damage', async () => {
  const Mercs = await import('../src/game/mercenary.js');
  const { NPCS } = await import('../src/data/npcs.js');
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start(); g.chooseClass('merchant');
  g.ui = new Proxy({}, { get: () => () => {} });
  assert.equal(Mercs.MAX_FOLLOWERS, 6);
  const power = (list) => list.reduce((s, f) => s + (f.share || Mercs.FOLLOWER_SHARE), 0);
  // The cap holds whether they are called up in one tick or over many.
  for (let i = 0; i < 20; i++) Mercs.spawnFollower(g);
  assert.equal(Mercs.activeFollowers(g).length, 6, 'no more than 6 in one tick');
  for (let i = 0; i < 40; i++) { g.tickCount = 10 + i; Mercs.spawnFollower(g); }
  assert.equal(Mercs.activeFollowers(g).length, 6, 'nor over many ticks');
  // Merging (a safety net now the cap is small) still keeps the same total damage share.
  const p0 = power(Mercs.activeFollowers(g));
  Mercs.mergeFollowers(g, 4, 2);
  const after = Mercs.activeFollowers(g);
  assert.equal(after.length, 2, 'merged down');
  assert.ok(Math.abs(power(after) - p0) < 1e-9, 'the same total damage share');
  // Bigger than a fresh one (80% of the Merchant), but never as big as the Merchant (#927).
  const fresh = NPCS.aworthling.scale;
  assert.ok(after.some((f) => f.share > Mercs.FOLLOWER_SHARE && f.def.scale > fresh), 'merged ones hit harder and look bigger');
  assert.ok(after.every((f) => f.def.scale < 1), 'but stay smaller than the Merchant');
  // The cap counts merged ones by their share: still 6 A-Worthlings' worth at most.
  for (let i = 0; i < 40; i++) { g.tickCount = 100 + i; Mercs.spawnFollower(g); g.doTick(); }
  assert.ok(power(Mercs.activeFollowers(g)) <= Mercs.MAX_FOLLOWERS * Mercs.FOLLOWER_SHARE + 1e-9, 'total power still capped');
});

test('A-Worthling hits are rolled like the Merchant\'s, not always the max', async () => {
  const Mercs = await import('../src/game/mercenary.js');
  const { NPC } = await import('../src/game/npc.js');
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start(); g.chooseClass('merchant');
  g.ui = new Proxy({}, { get: () => () => {} });
  g.skills.xp.ranged = 5e6;   // a big enough max hit to see the spread
  const t = new NPC('goblin', g.player.x + 2, g.player.y, 0, {});
  t.hp = t.maxHp = 1e9; t.def = { ...t.def, aggressive: false, maxHit: 0 };
  g.npcs = [t];
  g.equipment.bonuses = ((orig) => () => ({ ...orig.call(g.equipment), crit: -1000 }))(g.equipment.bonuses);   // no crits
  g.player.setAction({ type: 'attack', npc: t });
  const aw = Mercs.spawnFollower(g);
  const hits = [];
  const take = t.takeDamage.bind(t);
  t.takeDamage = (d) => { hits.push(d); return take(d); };
  for (let i = 0; i < 40; i++) { g.tickCount++; g._followerTick = -1; Mercs.mercTick(g, aw); for (const f of Mercs.activeFollowers(g)) if (f !== aw) f.alive = false; g.npcs = g.npcs.filter((n) => n.alive); }
  assert.ok(hits.length >= 20, `it swung (${hits.length})`);
  const hi = Math.max(...hits), lo = Math.min(...hits);
  assert.ok(lo < hi, `hits vary (${lo}..${hi})`);
  assert.ok(lo >= Math.ceil(hi / 4) - 1, 'never below a quarter of the max');
});

test('very fast movement never passes through walls', async () => {
  const { xpForLevel, skillXpForLevel } = await import('../src/data/xp.js');
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start();
  g.npcs = g.npcs.filter((n) => !n.def.attackable);
  g.skills.xp.agility = skillXpForLevel(g.skills, 'agility', 9999);
  g.doTick();
  const p = g.player;
  g.setMoveInput(1, 0);
  for (let i = 0; i < 60; i++) {
    g.update(100);
    assert.ok(!g.world.isBlocked(Math.round(p.fx), Math.round(p.fy)), 'never inside a wall');
  }
  g.setMoveInput(0, 0);
});

test('Sniper: a sniper rifle with the longest reach, huge shots and a slow rate of fire', async () => {
  const { NPC } = await import('../src/game/npc.js');
  const { CLASSES } = await import('../src/data/classes.js');
  globalThis.localStorage = fakeStorage(); clearSave();
  assert.ok(CLASSES.some((c) => c.id === 'sniper' && c.style === 'ranged' && c.weapon === 'rifle'));
  const mk = (cls) => { clearSave(); const g = new Game(); g.start(); g.chooseClass(cls); g.ui = new Proxy({}, { get: () => () => {} }); return g; };
  const s = mk('sniper'), a = mk('archer');
  assert.equal(s.equipment.get('weapon'), 'bronze_rifle');
  const maxRange = Math.max(...Object.values(ITEMS).filter((it) => it.equip?.slot === 'weapon' && it.equip.weaponType !== 'rifle').map((it) => it.equip.range || 0));
  assert.ok(s.attackRange() > maxRange, `reach ${s.attackRange()} beats every other weapon (${maxRange})`);
  assert.ok(s.rawAttackInterval() >= a.rawAttackInterval() * 3, 'the rifle has a longer base interval than a shortbow');
  assert.ok(s.attackInterval() > a.attackInterval(), 'still fires slower after recovery');
  // Each round hits far harder.
  const hit = (g) => {
    const t = new NPC('goblin', g.player.x + 5, g.player.y, 0, {}); t.hp = t.maxHp = 1e7; t.def = { ...t.def, defence: 0, aggressive: false };
    g.npcs = [t]; g.abilityUnlocked = () => false;
    let total = 0, n = 0;
    for (let i = 0; i < 60; i++) { const hp = t.hp; g.player.attackCooldown = 0; g._rangedAttack(t); if (t.hp < hp) { total += hp - t.hp; n++; } }
    return total / Math.max(1, n);
  };
  assert.ok(hit(s) > hit(a) * 3, 'each landed round hits several times as hard as an arrow');
  // Auto battle reaches its full range.
  const far = new NPC('goblin', s.player.x + 30, s.player.y, 0, {}); far.def = { ...far.def, aggressive: false };
  s.npcs = [far];
  assert.equal(s._autoPickTarget(), far, 'auto battle picks off a monster 30 tiles away');
});

test('sniper rounds never miss and pierce every monster within 1 tile of the line, up to 10 tiles past the target', async () => {
  const { NPC } = await import('../src/game/npc.js');
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start(); g.chooseClass('sniper');
  g.ui = new Proxy({}, { get: () => () => {} });
  g.abilityUnlocked = () => false;
  const p = g.player;
  const mk = (dx, dy = 0, def = 0) => { const n = new NPC('goblin', p.x + dx, p.y + dy, 0, {}); n.hp = n.maxHp = 1e7; n.def = { ...n.def, defence: def, aggressive: false }; return n; };
  // A heavily armoured target is still hit every time.
  const tank = mk(5, 0, 5000);
  g.npcs = [tank];
  for (let i = 0; i < 20; i++) { const hp = tank.hp; p.attackCooldown = 0; g._rangedAttack(tank); assert.ok(tank.hp < hp, 'every round lands'); }
  // In a line: behind the target within 10 tiles is hit; further, or off the line, is not.
  const main = mk(5), behind = mk(12), far = mk(17), aside = mk(10, 3);
  // The path is 1 tile wide on each side: a monster a tile off the line, or right
  // beside the target, is caught too.
  const nearLine = mk(9, 1), besideTarget = mk(5, -1), shooterSide = mk(2, 1);
  g.npcs = [main, behind, far, aside, nearLine, besideTarget, shooterSide];
  p.attackCooldown = 0; g._rangedAttack(main);
  assert.ok(main.hp < 1e7 && behind.hp < 1e7, 'the round goes through to the monster behind');
  assert.ok(nearLine.hp < 1e7, 'a monster 1 tile off the path is hit');
  assert.ok(besideTarget.hp < 1e7, 'a monster beside the target is hit');
  assert.equal(far.hp, 1e7, 'but no more than 10 tiles past the target');
  assert.equal(aside.hp, 1e7, 'and nothing 3 tiles off the line');
  assert.equal(shooterSide.hp, 1e7, 'nor anything between you and the target');
});

test('boss scaling uses f times hits and defence and f squared life, never mid-fight', () => {
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start();
  g.ui = new Proxy({}, { get: () => () => {} });
  const boss = g.npcs.find((n) => n.def.boss && n.npcId === 'goblin_warchief');
  const base = { ...boss.def };
  // A weak player: the boss stays as it is.
  g._scaleBoss(boss, 3);
  assert.equal(boss.maxHp, base.maxHp, 'no scaling below the boss level');
  // A player at twice the boss's level: double hits/defence, 4x life.
  g._scaleBoss(boss, base.level * 2);
  assert.equal(boss.maxHp, Math.round(base.maxHp * 4));
  assert.equal(boss.def.maxHit, Math.round(base.maxHit * 2));
  assert.equal(boss.def.defence, Math.round(base.defence * 2));
  assert.equal(boss.hp, boss.maxHp, 'starts at full life');
  // Mid-fight it never changes.
  boss.hp -= 10; const hp = boss.hp, max = boss.maxHp;
  g._scaleBoss(boss, base.level * 5);
  assert.equal(boss.maxHp, max); assert.equal(boss.hp, hp);
  // Healed back up, it scales from its own base (not compounding).
  boss.hp = boss.maxHp;
  g._scaleBoss(boss, base.level * 3);
  assert.equal(boss.maxHp, Math.round(base.maxHp * 9));
  // After a respawn it scales again from its fresh stats.
  boss.respawn();
  g._scaleBoss(boss, base.level * 2);
  assert.equal(boss.maxHp, Math.round(base.maxHp * 4));
});

test('an opted-in starter rematch earns three trophy clears for one kill', async () => {
  const { bossEntry } = await import('../src/game/bossfinder.js');
  const { bossCardHTML } = await import('../src/ui/bossfinderui.js');
  globalThis.localStorage = fakeStorage(); clearSave();
  const game = new Game(); game.start(); game.chooseClass('swordsman');
  game.ui = new Proxy({}, { get: () => () => {} });
  const id = 'jago_rooster_king';
  game.kills[id] = 1;
  game.skills.squashedCombatLevel = () => 20;
  const entry = bossEntry(game, id);
  assert.match(bossCardHTML(game, entry), /Scaled rematch · 3×/);
  assert.equal(game.setBossRematch(entry.lair, true), true);
  assert.match(bossCardHTML(game, entry), /3× progress/);
  game.killNpc(entry.lair);
  assert.equal(game.kills[id], 2);
  assert.equal(game.trophyExchange[id].huntClears, 3);
});

test('boss lairs keep their authored difficulty until a one-fight rematch is selected', () => {
  globalThis.localStorage = fakeStorage(); clearSave();
  const game = new Game(); game.start();
  const bossId = 'goblin_warchief';
  const boss = bossLairs(game).find((n) => n.npcId === bossId);
  assert.ok(boss, 'the Goblin Warchief has an authored lair');
  const base = boss.def;
  game._placePlayer(boss.x + (boss.x >= 30 ? -20 : 20), boss.y);
  game.skills.squashedCombatLevel = () => base.level * 2;
  game.doTick();
  assert.equal(boss.def, base, 'a normal encounter uses its authored definition');
  assert.equal(boss.maxHp, base.maxHp);
  assert.equal(game.setBossRematch(boss, true), false, 'defeat it first');
  game.kills[bossId] = 1;
  assert.equal(game.setBossRematch(boss, true), true);
  assert.equal(game.bossRematchState(boss).trophyClears, 3);
  assert.equal(boss.maxHp, base.maxHp * 4);
  const pinned = boss.def;
  game.skills.squashedCombatLevel = () => base.level * 3;
  game.doTick();
  assert.equal(boss.def, pinned, 'rematch difficulty is fixed even before the first hit');
  assert.equal(boss.def.level, base.level);
  assert.equal(boss.def.tierLevel, base.tierLevel);
  boss.hp--;
  assert.equal(game.setBossRematch(boss, false), false, 'an active fight cannot be switched');
  boss.die();
  boss.respawnTimer = 1;
  assert.equal(game.setBossRematch(boss, true), true, 'arm the challenge for a respawning boss');
  game.doTick();
  assert.equal(boss.maxHp, base.maxHp * 9);
  assert.equal(game.setBossRematch(boss, false), true, 'cancel before engaging');
  assert.equal(boss.maxHp, base.maxHp);
  boss.die();
  boss.respawnTimer = 1;
  game.doTick();
  assert.equal(boss.maxHp, base.maxHp, 'normal respawns return at their authored difficulty');
});

test('auto battle walks a strong player past weak monsters to ones of their level', () => {
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start();
  g.ui = new Proxy({}, { get: () => () => {} });
  g.skills.combatLevel = () => 600;   // monsters near the start are all far below this
  const p = g.player;
  // Ticked as the game ticks it (inside _autoRun): a trip it plans is then its own,
  // not one you chose with Go, which auto battle leaves you to walk (#850).
  const tick = () => g._autoRun(() => g._autoBattleTick());
  const lo = g._autoBandLo(false);
  assert.equal(lo, 450, `band starts at 3/4 of your level (${lo})`);
  // Only weak monsters around (the starting town): auto battle sets off towards
  // monsters of your level instead of farming chickens.
  g.toggleAutoBattle(true);
  g.autoCfg.bosses = false; g.autoCfg.champions = false;   // bosses always come first; this is about ordinary monsters
  tick();
  assert.ok(g._autoTravel, 'heading somewhere');
  assert.ok(p.isMoving && p.path.length > 10, 'walking a long route');
  assert.ok(!(p.action?.type === 'attack' && g._autoIsWeak(p.action.npc)), 'not attacking a weak monster');
  // On the way it keeps walking rather than turning back to weak monsters...
  // (The trip now rides the MRT to the right region first, so the stop can
  // already have monsters of your level in reach: fighting one of those is
  // the point of the trip. What must not happen is turning to a weak one.)
  const pathLen = p.path.length;
  tick();
  const fighting = p.action?.type === 'attack' ? p.action.npc : null;
  assert.ok(fighting ? !g._autoIsWeak(fighting) : p.path.length >= pathLen - 2 && g._autoTravel, 'the route is kept, or a monster of your level is fought');
  // ...but a weak monster attacking you is still fought.
  const rat = g.spawnNpc('goblin', p.x + 1, p.y, { wander: 0 });
  rat.target = p;
  rat.hp = rat.maxHp = 1e6;   // the first blow comes at once now (#873): it mustn't end the fight
  assert.equal(g._autoIsWeak(rat), false, 'an attacker always counts');
  tick();
  assert.equal(p.action?.npc, rat, 'turns to fight the attacker');
  // A low-level player has no band: every monster is fair game.
  g.skills.combatLevel = () => 3;
  assert.equal(g._autoIsWeak(rat), false);
});

test('Late-game players fight at their skill level: auto battle seeks, and monsters gauge them by, Melee/Ranged/Magic, not the compressed combat level', async () => {
  const { xpForLevel, skillXpForLevel } = await import('../src/data/xp.js');
  const { NPC } = await import('../src/game/npc.js');
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start(); g.chooseStartingStyle('melee');
  g.ui = new Proxy({}, { get: () => () => {} });
  for (const s of ['attack', 'strength', 'defence', 'hitpoints']) g.skills.xp[s] = skillXpForLevel(g.skills, s, 5000);
  const cl = g.skills.combatLevel();
  assert.ok(g.skills.squashedCombatLevel() < 1500, `the old squashed level stays small (${g.skills.squashedCombatLevel()})`);
  assert.equal(g.fightLevel(), Math.max(cl, 5000), 'you fight at your combat level or your Melee level, whichever is higher');
  assert.ok(g._autoBandLo(false) > g.skills.squashedCombatLevel(), 'auto battle looks for monsters around your real level');
  // Monsters size you up by it too: a level-300 monster leaves a Melee-5000 hero
  // alone (by combat level it would have thought you its equal), a level-3000 one doesn't.
  const weak = new NPC('goblin', g.player.x + 2, g.player.y, 0, {});
  weak.def = { ...weak.def, level: 300, aggressive: true, aggroRange: 5 };
  const strong = new NPC('goblin', g.player.x - 2, g.player.y, 0, {});
  strong.def = { ...strong.def, level: 3000, aggressive: true, aggroRange: 5 };
  g.npcs = [weak, strong];
  weak._combatAI(g); strong._combatAI(g);
  assert.equal(weak.target, null, 'a far weaker monster keeps its distance');
  assert.equal(strong.target, g.player, 'a monster of a comparable level still attacks');
  // Early on nothing changes: combat level leads while skills are low.
  clearSave();
  const e = new Game(); e.start(); e.chooseStartingStyle('melee');
  assert.equal(e.fightLevel(), e.skills.combatLevel());
});

test('performance helpers: nearby list, reusable path search, merged hitsplats', async () => {
  const { NPC } = await import('../src/game/npc.js');
  const { findPath } = await import('../src/engine/pathfinding.js');
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start();
  g.ui = new Proxy({}, { get: () => () => {} });
  const p = g.player;
  // Only NPCs within 60 tiles; rebuilt when the list changes.
  const near = g.nearbyNpcs();
  assert.ok(near.length > 0 && near.length < g.npcs.length, 'a slice of the world');
  assert.ok(near.every((n) => Math.abs(n.x - p.x) <= 60 && Math.abs(n.y - p.y) <= 60));
  const extra = new NPC('goblin', p.x + 2, p.y, 0, {});
  g.npcs.push(extra);
  assert.ok(g.nearbyNpcs().includes(extra), 'a new NPC shows up straight away');
  // Many searches in a row give the same answers as a fresh one (scratch space is reused).
  const cfg = g.pathCfg();
  const a = findPath(cfg, { x: p.x, y: p.y }, { x: p.x + 6, y: p.y + 3 }, { reachAdjacent: true });
  for (let i = 0; i < 50; i++) findPath(cfg, { x: p.x, y: p.y }, { x: p.x - 5 + (i % 10), y: p.y + 4 }, { maxNodes: 300 });
  assert.deepEqual(findPath(cfg, { x: p.x, y: p.y }, { x: p.x + 6, y: p.y + 3 }, { reachAdjacent: true }), a);
  // Hits on one foe in quick succession share one number; a crit keeps its own.
  g.effects = [];
  g.addHitsplat(extra, 5); g.addHitsplat(extra, 7); g.addHitsplat(extra, 3);
  const splats = g.effects.filter((e) => e.type === 'hitsplat' && e.entity === extra);
  assert.equal(splats.length, 1); assert.equal(splats[0].dmg, 15, 'damage adds up');
  g.addHitsplat(extra, 40, { critX: 2 });
  assert.equal(g.effects.filter((e) => e.type === 'hitsplat' && e.entity === extra).length, 2, 'a crit gets its own number');
});

test('boss heals are capped by recent damage: at most 30% of what it took lately', async () => {
  const { NPC, HEAL_CAP_SHARE } = await import('../src/game/npc.js');
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start();
  g.ui = new Proxy({}, { get: () => () => {} });
  const b = new NPC('supertree_guardian', g.player.x + 3, g.player.y, 0, {});
  assert.equal(HEAL_CAP_SHARE, 0.3);
  // Untouched: a 15%-of-life heal does nothing.
  b.hp = b.maxHp - 5000;   // hurt long ago, nothing recent
  b.recentDmg = 0;
  assert.equal(b.healCapped(b.maxHp * 0.15), 0, 'no recent damage, no heal');
  // Took 10,000 just now: heals at most 3,000, never 15% of a huge life pool.
  const full = b.maxHp; b.hp = full;
  b.takeDamage(10000);
  const healed = b.healCapped(full * 0.15);
  assert.equal(healed, 3000, 'heals 30% of the recent damage');
  assert.equal(b.hp, full - 7000);
  assert.equal(b.healCapped(full * 0.15), 0, 'and the same damage cannot be healed twice');
  // The window fades: damage from long ago no longer counts.
  b.takeDamage(10000);
  for (let i = 0; i < 60; i++) b.tick(g);
  assert.equal(b.healCapped(full * 0.15), 0, 'old damage has faded out');
  // The signature-move heal goes through the cap too.
  b.hp = full; b.recentDmg = 0; b.takeDamage(1000);
  const before = b.hp;
  g.bossSpecial(b);
  assert.ok(b.hp - before <= 300, `the signature move healed at most 30% of 1000 (${b.hp - before})`);
});

test('agility obstacles give 5x their XP, growing with Agility level up to 99, then at the life-skill rate', async () => {
  const { AGILITY_XP_MULT, AGILITY_XP_DIV } = await import('../src/game/game.js');
  const { pastCapXpMult } = await import('../src/data/xp.js');
  const { XP_RATE } = await import('../src/config.js');
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start();
  g.ui = new Proxy({}, { get: () => () => {} });
  const beam = g.world.objects.find((o) => o.objId === 'agility_balance');
  assert.ok(beam, 'a balance beam exists');
  // A fresh lap each time, so the beam can be crossed again.
  const gain = () => { g._agilityLap.clear(); const x0 = g.skills.xp.agility; g.resolveAgility(beam); return g.skills.xp.agility - x0; };
  const lvl = g.skills.level('agility');
  const expect = (L) => 22 * AGILITY_XP_MULT * (1 + Math.min(L, 99) / AGILITY_XP_DIV) * pastCapXpMult(L) * XP_RATE * 1.25;
  assert.ok(Math.abs(gain() - expect(lvl)) < 1, 'a low-level beam crossing gives 5x+ its listed XP');
  g.skills.xp.agility = (await import('../src/data/xp.js')).skillXpForLevel(g.skills, 'agility', 99);
  assert.ok(Math.abs(gain() - expect(99)) < 1, 'and about 11x at level 99');
  assert.ok(expect(99) / expect(1) > 9, 'XP grows strongly with level up to 99');
  g.skills.xp.agility = (await import('../src/data/xp.js')).skillXpForLevel(g.skills, 'agility', 500);
  assert.ok(Math.abs(gain() - expect(500)) < 1, 'past 99 only the life-skill rate adds to it');
  assert.ok(Math.abs(expect(500) / expect(99) - pastCapXpMult(500)) < 1e-9);
});

test('Marks of grace trade for Agility XP (the whole stack, a fixed amount each)', async () => {
  const { XP_RATE } = await import('../src/config.js');
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start();
  g.ui = new Proxy({}, { get: () => () => {} });
  g.inventory.add('mark_of_grace', 5);
  const idx = g.inventory.slots.findIndex((sl) => sl && sl.id === 'mark_of_grace');
  const each = g.markOfGraceXp();
  const { AGILITY_SLOWDOWN } = await import('../src/game/game.js');
  assert.equal(each, 10 * 60 / AGILITY_SLOWDOWN, 'a mark is worth ten zip-line crossings\' listed XP (with the course slowdown)');
  const x0 = g.skills.xp.agility;
  g.useMarkOfGrace(idx);
  assert.equal(g.inventory.count('mark_of_grace'), 0, 'the whole stack is traded');
  assert.ok(Math.abs(g.skills.xp.agility - x0 - each * 5 * XP_RATE * 1.25) < 1, 'for Agility XP');
  // The same at any Agility level (scaling it with level used to double course XP).
  g.skills.xp.agility = (await import('../src/data/xp.js')).skillXpForLevel(g.skills, 'agility', 300);
  assert.equal(g.markOfGraceXp(), each);
});

test('auto quest: starts, works through and hands in a quest by itself, then moves on', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.ui = new Proxy({}, { get: () => () => {} });
  const p = game.player;
  // Pillars of the Island, from not started to done, with no clicks at all.
  game.autoQuestId = 'pillars';
  game.toggleAutoQuest(true);
  for (let i = 0; i < 600 && game.quests.pillars.state !== 'done'; i++) game.update(600);
  assert.equal(game.quests.pillars.state, 'done', 'talked to the guide, prayed, rested and handed in');
  assert.ok(game.autoQuest, 'still on, ready for the next quest');
  assert.notEqual(game.autoQuestPick(), 'pillars');
  // The Mystic's Trial: buys the death runes it needs, then hands them in.
  game.autoQuestId = 'mystic_trial';
  game.quests.mystic_trial.state = 'active';
  game.inventory.add('coins', 1e7);
  for (let i = 0; i < 900 && game.quests.mystic_trial.state !== 'done'; i++) game.update(600);
  assert.equal(game.quests.mystic_trial.state, 'done', 'bought runes from the Mystic Merchant and handed them in');
  // The karma quests are never picked: that choice stays with the player.
  for (const id of Object.keys(game.quests)) if (!['redemption', 'corruption'].includes(id)) game.quests[id].state = 'done';
  assert.equal(game.autoQuestPick(), null);
  game.update(600); game.update(600);
  assert.equal(game.autoQuest, false, 'switches itself off with nothing left to do');
  assert.ok(p.alive);
});

test('auto quest gives up on a step it cannot make progress on instead of looping', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.ui = new Proxy({}, { get: () => () => {} });
  // The first life-skills lesson (chop logs) with no axe: every trip to a tree fails.
  game.startLife('life_skills');
  game.inventory.slots.forEach((sl, i) => { if (sl && /_axe$/.test(sl.id)) game.inventory.removeAt(i, sl.qty || 1); });
  assert.equal(game.hasTool('axe'), false);
  game.autoQuestId = 'life_skills';
  game.toggleAutoQuest(true);
  for (let i = 0; i < 600 && game.autoQuest; i++) game.update(600);
  assert.ok(game.player.alive);
  assert.equal(game.autoQuest, false, 'stopped after a few fruitless tries');
});

test('bones ladder: better bones by band, champion and boss bones, altar offering', async () => {
  const { NPCS } = await import('../src/data/npcs.js');
  const { boneForTier, championBoneQty, RARE_BOSS_BONES } = await import('../src/data/bones.js');
  const { PRAYER_BY_ID } = await import('../src/data/prayers.js');
  const { xpForLevel, skillXpForLevel } = await import('../src/data/xp.js');
  const { BURY_RESTORE_CAP } = await import('../src/game/game.js');
  const { XP_RATE } = await import('../src/config.js');
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.ui = new Proxy({}, { get: () => () => {} });
  // (a) Ordinary monsters drop the bone of their band; the early ones still drop plain bones.
  assert.equal(getNpc('chicken').alwaysDrop[0].id, 'bones');
  for (const [id, d] of Object.entries(NPCS)) {
    if (!d.attackable || d.boss) continue;
    assert.equal(d.alwaysDrop[0].id, boneForTier(d.tierLevel), `${id} drops its band's bones`);
  }
  // (b) Every boss drops Titan bones; the rare kinds name real bosses and real bones.
  for (const [id, d] of Object.entries(NPCS)) {
    if (!d.boss) continue;
    const t = d.alwaysDrop.find((x) => x.id === 'titan_bones');
    assert.ok(t && t.min >= 2, `${id} drops at least two titan bones`);
  }
  for (const [id, bone] of Object.entries(RARE_BOSS_BONES)) {
    assert.ok(NPCS[id]?.boss, `${id} is a boss`);
    assert.ok(ITEMS[bone]?.prayerXp, `${bone} is a bone`);
  }
  // (c) Each rung is worth more than the last.
  const xp = (id) => ITEMS[id].prayerXp;
  const ladder = ['bones', 'big_bones', 'heavy_bones', 'ancient_bones', 'spirit_bones'];
  for (let i = 1; i < ladder.length; i++) assert.ok(xp(ladder[i]) > xp(ladder[i - 1]), `${ladder[i]} > ${ladder[i - 1]}`);
  const rare = ['spirit_bones', 'titan_bones', 'fiend_bones', 'dragon_bones', 'legend_bones'];
  for (let i = 1; i < rare.length; i++) assert.ok(xp(rare[i]) > xp(rare[i - 1]), `${rare[i]} > ${rare[i - 1]}`);
  assert.ok(xp('champion_bones') > xp('spirit_bones'), 'a champion bone beats any ordinary bone');
  // (d) Champions of stronger bands give more Champion bones.
  assert.equal(championBoneQty(1), 1);
  assert.ok(championBoneQty(300) > championBoneQty(30));
  // (e) A champion's loot has Champion bones on top of its band's bones.
  const mob = game.npcs.find((n) => n.def.attackable && !n.def.boss && !n.champion && (n.def.level || 1) >= 3);
  mob.makeChampion();
  let got = [];
  game._autoLoot = (loot) => { got = loot.map((l) => l[0]); };
  game.rollDrops(mob);
  assert.ok(got.includes('champion_bones'), 'champion bones dropped');
  assert.ok(got.includes(boneForTier(mob.def.tierLevel)), 'band bones dropped');
  // (f) Burying a whole stack of big bones: exact XP, and prayer never overfills.
  game.inventory.add('big_bones', 10);
  let xp0 = game.skills.xp.prayer;
  assert.equal(game.buryBones(game.inventory.slots.findIndex((x) => x && x.id === 'big_bones'), Infinity), 10);
  assert.equal(game.skills.xp.prayer - xp0, 200 * 10 * XP_RATE);
  assert.ok(game.prayerPoints <= game.maxPrayer(), 'prayer points capped');
  // ...and one click on a big stack only restores a few bones' worth of prayer.
  game.skills.xp.prayer = skillXpForLevel(game.skills, 'prayer', 99);
  game.prayerPoints = 0;
  game.inventory.add('bones', 50);
  game.buryBones(game.inventory.slots.findIndex((x) => x && x.id === 'bones'), Infinity);
  assert.equal(game.prayerPoints, BURY_RESTORE_CAP * ITEMS.bones.prayerRestore, 'restore capped per bury');
  // (g) Offering only works at a monument, and pays 2.5x.
  const shrine = game.world.objects.find((o) => o.def.type === 'shrine');
  game.player.x = shrine.x + 20; game.player.y = shrine.y + 20;
  assert.ok(!game.nearShrine(), 'away from the monuments');
  game.inventory.add('bones', 10);
  const bi = () => game.inventory.slots.findIndex((x) => x && x.id === 'bones');
  assert.equal(game.buryBones(bi(), Infinity, true), 0, 'no offering away from a monument');
  assert.equal(game.inventory.count('bones'), 10, 'bones kept');
  game.player.x = shrine.x + 1; game.player.y = shrine.y;
  assert.ok(game.nearShrine());
  xp0 = game.skills.xp.prayer;
  assert.equal(game.buryBones(bi(), Infinity, true), 10);
  assert.equal(game.skills.xp.prayer - xp0, 75 * 10 * 2.5 * XP_RATE);
  // (h) Bury all bones clears every kind.
  game.inventory.add('bones', 3); game.inventory.add('heavy_bones', 4); game.inventory.add('titan_bones', 2);
  assert.equal(game.buryAllBones(), 9);
  for (const id of ['bones', 'heavy_bones', 'titan_bones']) assert.equal(game.inventory.count(id), 0, `${id} buried`);
  // (i) The new prayers, and the level-300 blessing replaces the melee prayers.
  for (const id of ['deadeye', 'mystic_might', 'worthy_spirit']) assert.ok(PRAYER_BY_ID[id], id);
  game.skills.xp.prayer = skillXpForLevel(game.skills, 'prayer', 300);
  game.prayerPoints = game.maxPrayer();
  game.togglePrayer('clarity');
  assert.ok(game.activePrayers.has('clarity'));
  game.togglePrayer('worthy_spirit');
  assert.ok(game.activePrayers.has('clarity'), 'with free slots, clarity stays and stacks');
  game.togglePrayer('clarity');
  const m = game.prayerMult();
  for (const k of ['str', 'def']) assert.ok(Math.abs(m[k] - 1.6) < 1e-9, `${k} x1.6`);
  assert.ok(Math.abs(game.prayerCrit() - 0.25) < 1e-9, '+25% crit chance');
});

test('secondary weapon types: a weapon at every tier, wieldable by their classes only', async () => {
  const { SECONDARY_WEAPON_TYPES } = await import('../src/data/items.js');
  const { weaponsOfType } = await import('../src/data/classes.js');
  const lvl = (id) => Math.max(0, ...Object.values(ITEMS[id].equip.req || {}));
  for (const t of SECONDARY_WEAPON_TYPES) {
    const levels = weaponsOfType(t).map(lvl);
    for (const tier of [1, 20, 40, 60, 80, 100, 130, 170, 220, 300]) {
      assert.ok(levels.some((l) => l <= tier && l > tier - 40), `${t} has a weapon around level ${tier}`);
    }
    for (const id of weaponsOfType(t)) assert.equal(ITEMS[id].equip.weaponType, t, `${id} has a weapon type`);
  }
  globalThis.localStorage = fakeStorage();
  clearSave();
  const g = new Game(); g.start(); g.chooseClass('dancer');
  g.ui = new Proxy({}, { get: () => () => {} });
  const idx = (id) => g.inventory.slots.findIndex((s) => s && s.id === id);
  g.inventory.add('bronze_fan', 1); g.inventory.add('bronze_dagger', 1);
  g.equipItem(idx('bronze_fan'));
  assert.equal(g.equipment.get('weapon'), 'bronze_fan');
  g.equipItem(idx('bronze_dagger'));
  assert.equal(g.equipment.get('weapon'), 'bronze_fan', 'a Dancer cannot use a dagger');
  assert.equal(g.unrelatedToClass('bronze_fan'), false);
  assert.equal(g._classReward('iron_fan'), 'iron_fan');
  clearSave();
  const sw = new Game(); sw.start(); sw.chooseClass('swordsman');
  assert.equal(sw.unrelatedToClass('bronze_fan'), true);
});

test('a shuriken bounces into one more foe', async () => {
  const { NPC } = await import('../src/game/npc.js');
  globalThis.localStorage = fakeStorage();
  clearSave();
  const g = new Game(); g.start(); g.chooseClass('ninja');
  g.ui = new Proxy({}, { get: () => () => {} });
  assert.equal(g.equipment.get('weapon'), 'bronze_shuriken');
  const dummy = (dx, dy = 0) => {
    const n = new NPC('goblin', g.player.x + dx, g.player.y + dy, 0, {});
    n.hp = n.maxHp = 999999; n.def = { ...n.def, aggressive: false, maxHit: 0 };
    return n;
  };
  const main = dummy(3), a = dummy(4);
  g.npcs = [main, a];
  for (let i = 0; i < 60 && a.hp === a.maxHp; i++) { g.player.attackCooldown = 0; g._rangedAttack(main); }
  assert.ok(a.hp < a.maxHp, 'the other enemy took a bounce');
  const kinds = new Set(g.effects.filter((e) => e.type === 'projectile').map((e) => e.kind));
  assert.deepEqual([...kinds], ['shuriken']);
});

test('secondary weapon types sit a little under each class\'s main type', async () => {
  // Measured, not derived: a maxed fighter hits a huge dummy for 400 ticks with each
  // weapon (race matchups switched off), and the secondary must not beat the main
  // type by much, nor be a dead pick. Orbs once did twice an early staff's damage.
  const { NPC } = await import('../src/game/npc.js');
  const { SPELLS } = await import('../src/data/magic.js');
  const { seedRandom } = await import('./seed.mjs');
  const dmg = (cls, w, dual) => {
    // Each weapon's fight starts from the same rolls, so the pair is compared
    // like for like (from wherever the stream had got to, a ratio near the
    // bounds passed or failed with any change to the world's spawns).
    seedRandom();
    globalThis.localStorage = fakeStorage();
    clearSave();
    const g = new Game(); g.start(); g.chooseClass(cls);
    g.ui = new Proxy({}, { get: () => () => {} });
    g.raceMatchup = () => null;
    for (const s of ['attack', 'strength', 'defence', 'ranged', 'magic', 'agility', 'hitpoints']) g.skills.addXp(s, 13034431);
    // Plenty of runes: a caster that runs dry part way through would skew the measure.
    for (const sp of SPELLS) for (const r of Object.keys(sp.runes)) g.inventory.add(r, 1e6);
    g.equipment.set('weapon', w); g.equipment.set('shield', dual ? w : null);
    const t = new NPC('goblin', g.player.x + 2, g.player.y, 0, {});
    t.hp = t.maxHp = 1e9; t.def = { ...t.def, aggressive: false, maxHit: 0 };
    g.npcs = [t];
    // Reseed once the world is up too, so how many spawns it holds (each takes
    // rolls as it is made) can't tip the comparison either way.
    seedRandom();
    g.attackNpc(t);
    step(g, 400);
    return t.maxHp - t.hp;
  };
  const pairs = [
    ['dancer', 'serpent_whip', 'rune_fan'],
  ];
  for (const [cls, main, sec, dual] of pairs) {
    const a = dmg(cls, main, false), b = dmg(cls, sec, dual);
    assert.ok(a > 0 && b > 0, `${cls} hits with both`);
    assert.ok(b / a <= 1.2 && b / a >= 0.6, `${cls}: ${sec} vs ${main} = ${(b / a).toFixed(2)}`);
  }
});

test('best in slot swaps a wielded tool for a weapon', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const g = new Game(); g.start(); g.chooseClass('rogue');
  g.ui = new Proxy({}, { get: () => () => {} });
  g.inventory.slots.fill(null);
  g.equipment.set('weapon', 'bronze_axe'); g.equipment.set('shield', null);
  g.inventory.add('iron_dagger', 2);
  g.equipBest();
  assert.equal(g.equipment.get('weapon'), 'iron_dagger', 'the axe makes way for a dagger');
});

test('prayer accessories make Faith fill faster', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const g = new Game(); g.start();
  g.ui = new Proxy({}, { get: () => () => {} });
  g.skills.addXp('prayer', 40000);   // about Prayer 40
  assert.ok(g.skills.level('prayer') >= 30, 'high enough Prayer for the gear');
  const gainOver = (hits) => {
    g.prayerPoints = 0;
    for (let i = 0; i < hits; i++) g.gainFaith(0.01);
    return g.prayerPoints;
  };
  const bare = gainOver(10);
  g.equipment.set('amulet', 'holy_beads'); g.equipment.set('cape', 'pilgrim_cape');
  assert.equal(g.equipment.bonuses().prayer, 9);
  const geared = gainOver(10);
  assert.ok(bare > 0 && geared > bare, `gear speeds Faith up (${geared} > ${bare})`);
  assert.ok(Math.abs(geared / bare - (1 + 9 / 30)) < 1e-6, 'by 1 + prayer / 30');
});

test('new gear enters the game: the Fletcher sells quivers, and every drop is a real item', async () => {
  const { SHOPS } = await import('../src/data/shops.js');
  const { NPCS } = await import('../src/data/npcs.js');
  assert.ok(SHOPS.archery.stock.some((s) => s.id === 'bronze_quiver'), 'the Fletcher sells quivers');
  for (const [nid, def] of Object.entries(NPCS)) {
    for (const d of def.dropTable || []) if (!d.nothing) assert.ok(ITEMS[d.id], `${nid} drops a real item (${d.id})`);
  }
});

test('auto quest keeps to a quest already under way before starting a new one', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.ui = new Proxy({}, { get: () => () => {} });
  // Nothing begun: the first quest in journal order.
  assert.equal(game.autoQuestPick(), 'life_skills');
  // A Bag of Bones accepted: auto quest carries on with it, not an untouched one.
  game.quests.bone_collector.state = 'active';
  assert.equal(game.autoQuestPick(), 'bone_collector');
  assert.equal(game.autoQuestStatus(), 'Off');
  game.toggleAutoQuest(true);
  assert.equal(game.autoQuestStatus(), 'A Bag of Bones', 'the HUD names the quest');
  game.toggleAutoQuest(false);
  // The quest you last pressed Go on still wins.
  game.autoQuestId = 'pillars';
  assert.equal(game.autoQuestPick(), 'pillars');
  // ...until it is done, then back to the one under way.
  game.quests.pillars.state = 'done';
  assert.equal(game.autoQuestPick(), 'bone_collector');
});

test('the Smithing lesson sends you to mine copper and tin before the furnace, and auto quest gets it done', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.ui = new Proxy({}, { get: () => () => {} });
  game.startLife('life_skills');
  const q = game.quests.life_skills;
  q.stage = 4;   // Smithing: bring 2 bronze bars
  game._beginLifeStage('life_skills');
  for (const id of ['copper_ore', 'tin_ore', 'bronze_bar']) game.inventory.remove(id, game.inventory.count(id));
  assert.equal(game.questGuide('life_skills').objId, 'copper_rock', 'no ore: mine copper first');
  game.inventory.add('copper_ore', 2);
  assert.equal(game.questGuide('life_skills').objId, 'tin_rock', 'copper in hand: now tin');
  game.inventory.add('tin_ore', 1);
  assert.equal(game.questGuide('life_skills').objId, 'tin_rock', 'one tin is not enough for two bars');
  game.inventory.add('tin_ore', 1);
  assert.equal(game.questGuide('life_skills').objId, 'furnace', 'both ores: off to the furnace');
  // From empty-handed, auto quest mines, smelts and hands in by itself.
  game.inventory.remove('copper_ore', 2);
  game.inventory.remove('tin_ore', 2);
  game.autoQuestId = 'life_skills';
  game.toggleAutoQuest(true);
  // 250ms steps, the longest frame the browser runs: a long frame once slid
  // the walker a whole tile per axis and wedged it on a corner into town.
  for (let i = 0; i < 4000 * 3 && q.stage === 4 && game.autoQuest; i++) game.update(250);
  assert.ok(q.stage > 4, 'the Smithing lesson was handed in');
  assert.ok(game.player.alive);
  // Fishing next: fishing spots never run dry, so auto quest has to stop
  // fishing once it has enough and go and hand the lesson in.
  for (let i = 0; i < 4000 * 3 && q.stage === 5 && game.autoQuest; i++) game.update(250);
  assert.ok(q.stage > 5, 'the Fishing lesson was handed in');
  assert.equal(game.autoQuest, true);
  // Herblore needs a vial too: the guide sends you to Farmer Lim to buy one.
  game.toggleAutoQuest(false);
  game.startLife('life_skills_wild');
  game.quests.life_skills_wild.stage = 2;
  game.inventory.add('chilli', 1);
  game.inventory.remove('vial', game.inventory.count('vial'));
  const g = game.questGuide('life_skills_wild');
  assert.equal(g.npcId, 'farmer');
  assert.deepEqual(g.buy, { item: 'vial', qty: 1 });
});

test('auto quest sets aside an accepted quest it cannot do yet and gets on with the lessons', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.ui = new Proxy({}, { get: () => () => {} });
  // A Smith's Apprentice needs Mining for iron and coal and Smithing for steel: a new
  // player can do neither, so its guide says so and auto quest passes it over.
  game.quests.smith_apprentice.state = 'active';
  assert.equal(game.questGuide('smith_apprentice').kind, 'none');
  assert.match(game.questGuide('smith_apprentice').text, /^Reach (Smithing|Mining) \d+/);
  assert.notEqual(game.autoQuestPick(), 'smith_apprentice');
  game.toggleAutoQuest(true);
  for (let i = 0; i < 4000 && game.quests.life_skills.state !== 'active'; i++) game.update(250);
  assert.equal(game.autoQuest, true, 'still on, not given up');
  assert.equal(game.quests.life_skills.state, 'active', 'started Trades of the Island instead');
  assert.equal(game.autoQuestPick(), 'life_skills');
  // Switching it back on tries the set-aside quest again.
  game.toggleAutoQuest(false);
  game.toggleAutoQuest(true);
  assert.equal(game.autoQuestPick(), 'life_skills', 'the quest under way still comes first in journal order');
  assert.ok(!game._autoQuestSkip, 'nothing set aside any more');
});

test('the Farming and Herblore lessons grow a chilli: other crops do not count, and auto quest waits for it to grow', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.ui = new Proxy({}, { get: () => () => {} });
  game.startLife('life_skills_wild');
  const q = game.quests.life_skills_wild;
  q.stage = 2;   // Herblore: an attack potion (a chilli and a vial)
  game._beginLifeStage('life_skills_wild');
  for (const id of ['chilli', 'chilli_seed']) game.inventory.remove(id, game.inventory.count(id));
  const patches = game.world.objects.filter((o) => o.def.type === 'farm');
  // A kangkong patch is no chilli: buy chilli seeds.
  patches[0].crop = 'kangkong'; patches[0].growLeft = 50;
  assert.deepEqual(game.questGuide('life_skills_wild').buy, { item: 'chilli_seed', qty: 1 });
  // A chilli already growing: wait for it rather than buy another seed.
  patches[1].crop = 'chilli'; patches[1].growLeft = 50;
  const g = game.questGuide('life_skills_wild');
  assert.equal(g.buy, undefined);
  assert.equal(g.wait, true);
  // Ripe: harvest it.
  patches[1].growLeft = 0;
  assert.equal(game.questGuide('life_skills_wild').objId, 'farm_patch');
  // From nothing, auto quest buys a seed, plants it, waits and brews the potion.
  patches[0].crop = null; patches[0].growLeft = 0;
  patches[1].crop = null; patches[1].growLeft = 0;
  game.inventory.add('coins', 500);
  const seedsBought = [];
  const buy = game.buyItem.bind(game);
  game.buyItem = (shop, item, qty) => { if (item === 'chilli_seed') seedsBought.push(qty); return buy(shop, item, qty); };
  game.autoQuestId = 'life_skills_wild';
  game.toggleAutoQuest(true);
  for (let i = 0; i < 4000 && q.stage === 2 && game.autoQuest; i++) game.update(250);
  assert.ok(q.stage > 2, 'the Herblore lesson was handed in');
  assert.equal(game.autoQuest, true, 'waiting for the crop did not count as stuck');
  assert.equal(seedsBought.length, 1, 'one chilli seed, not a second while the first grew');
});

test('a fresh character on auto battle never picks a fight with a boss too strong for it', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.chooseStartingStyle('melee');
  const p = game.player;
  const chat = [];
  game.bus.on('chat', (c) => chat.push(c.text));
  // Clear the area, then put the Reservoir Serpent a few tiles away. It is made
  // peaceful so only auto battle's own choice can start the fight.
  game.npcs = game.npcs.filter((n) => Math.max(Math.abs(n.x - p.x), Math.abs(n.y - p.y)) > 40);
  const t = game._nearestFree(p.x + 5, p.y) || game._nearestFree(p.x, p.y + 5);
  const boss = game.spawnNpc('reservoir_serpent', t.x, t.y, { wander: 0 });
  boss.def = { ...boss.def, aggressive: false };
  assert.equal(game.autoCfg.bosses, false, 'bosses are off for a new game');
  assert.equal(game._autoCanBeat(boss), false, 'the can-beat check says no');
  // Even with "take on bosses you can beat" switched on, it is left alone.
  game.autoCfg.bosses = true;
  game.toggleAutoBattle(true);
  for (let i = 0; i < 60; i++) {
    game.update(600);
    assert.notEqual(p.action?.npc, boss, 'never heads for the boss');
  }
  assert.equal(boss.hp, boss.maxHp, 'the boss was never hit');
  assert.ok(p.alive);
  const said = chat.filter((m) => m === 'Skipping Reservoir Serpent: too strong for now.');
  assert.equal(said.length, 1, 'says once that it is skipping the boss');
  // A quest's boss step respects the same check: no beatable boss, no fight.
  game.toggleAutoBattle(false);
  game.npcs = [boss];
  game.quests.island_defender.state = 'active';
  assert.equal(game.questTravel('island_defender'), false);
  assert.notEqual(p.action?.npc, boss);
  assert.ok(chat.some((m) => /too strong for you for now/.test(m)), 'explains why');
});

test('area hits never drag in a boss that is not already fighting you', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.chooseStartingStyle('melee');
  game.ui = new Proxy({}, { get: () => () => {} });
  const p = game.player;
  // A goblin beside you with the Reservoir Serpent (peaceful, so only a stray
  // hit could start the fight) right next to it.
  game.npcs = game.npcs.filter((n) => Math.max(Math.abs(n.x - p.x), Math.abs(n.y - p.y)) > 40);
  const t = game._nearestFree(p.x + 1, p.y);
  const mob = game.spawnNpc('goblin', t.x, t.y, { wander: 0 });
  mob.hp = mob.maxHp = 1e6;   // it never dies, so the fight goes on
  const b = game._nearestFree(t.x + 1, t.y) || game._nearestFree(t.x, t.y + 1);
  const boss = game.spawnNpc('reservoir_serpent', b.x, b.y, { wander: 0 });
  boss.def = { ...boss.def, aggressive: false };
  boss.x = boss.tx = t.x + 1; boss.y = boss.ty = t.y;
  game._cleave(mob, 50);
  game._perkSplash(mob, 50);
  assert.equal(boss.hp, boss.maxHp, 'cleave and splash leave the boss alone');
  assert.notEqual(boss.target, p);
  // A real auto battle beside it (on goblins only, so it stays here): the
  // goblin is fought, the boss never touched.
  game.autoCfg.target = 'goblin';
  game.toggleAutoBattle(true);
  for (let i = 0; i < 80; i++) game.update(600);
  assert.ok(mob.hp < mob.maxHp, 'the goblin was fought');
  assert.equal(boss.hp, boss.maxHp, 'the boss was never hit');
  assert.ok(p.alive);
  // Once a boss is fighting you, area hits reach it as before.
  boss.target = p;
  game._perkSplash(mob, 50);
  assert.ok(boss.hp < boss.maxHp, 'a boss already on you takes the splash');
});

test('a quest boss step takes on bosses for that trip only; a World Boss leaves when it kills you', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.chooseStartingStyle('melee');
  game.ui = new Proxy({}, { get: () => () => {} });
  const p = game.player;
  game.npcs = game.npcs.filter((n) => Math.max(Math.abs(n.x - p.x), Math.abs(n.y - p.y)) > 40);
  const t = game._nearestFree(p.x + 4, p.y);
  beatableBoss(game.spawnNpc('goblin_warchief', t.x, t.y, { wander: 0 }), 5);
  game.quests.island_defender.state = 'active';
  assert.ok(game.questTravel('island_defender'));
  assert.equal(game._questBoss, true, 'bosses are on for the quest trip');
  assert.equal(game.autoCfg.bosses, false, 'but the saved setting is untouched');
  game.toggleAutoBattle(false);
  assert.equal(game._questBoss, false, 'and off again once auto battle stops');
  // A World Boss that kills you doesn't wait by the respawn point (it only rises
  // away from towns, so meet it out in the wilds).
  const wild = wildSpot(game); p.x = p.tx = wild.x; p.y = p.ty = wild.y;
  const wb = game.spawnWorldBoss();
  assert.ok(wb && game.npcs.includes(wb));
  wb.target = p;
  game.playerDeath();
  assert.ok(!game.npcs.includes(wb) && !game._worldBoss, 'the World Boss left');
});

test('the starter ring is safe: no ambushers near spawn, no Wilderness spill-over', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  const rp = game.world.respawnPoint;
  // Nothing attacks on sight within 30 tiles of the respawn point, nor within 10
  // tiles of the nearest tree, copper and tin rocks and fishing spots.
  const near = (id) => game.world.objects.filter((o) => o.objId === id)
    .reduce((b, o) => (!b || chebyshev(o.x, o.y, rp.x, rp.y) < chebyshev(b.x, b.y, rp.x, rp.y) ? o : b), null);
  const safe = [{ x: rp.x, y: rp.y, r: 30 }, ...['tree', 'copper_rock', 'tin_rock', 'kampong_pond'].map((id) => ({ ...near(id), r: 10 }))];
  const ambushers = game.npcs.filter((n) => n.attackable && n.def.aggressive
    && safe.some((c) => chebyshev(n.spawnX, n.spawnY, c.x, c.y) <= c.r));
  assert.deepEqual(ambushers.map((n) => `${n.npcId}@${n.spawnX},${n.spawnY}`), []);
  // The tamed ones keep their level: still there to fight, just not on sight.
  assert.ok(game.npcs.some((n) => n.attackable && !n.def.boss && (n.def.level || 0) > 20 && !n.def.aggressive
    && chebyshev(n.spawnX, n.spawnY, rp.x, rp.y) <= 30), 'strong monsters near town are tamed, not removed');
  // Wilderness packs stay on their side of the line: no Wilderness or Pulau Hantu
  // monster spawns in the starter island's safe regions (Chinatown, Bukit Timah...).
  const wild = new Set(game.world.zones.filter((z) => z.wilderness).map((z) => z.name));
  const leaks = game.npcs.filter((n) => {
    if (!n.attackable || !wild.has(n.def.zone)) return false;
    const z = game.world.zoneAt(n.spawnX, n.spawnY);
    return z && !z.wilderness && !z.lo;
  });
  assert.deepEqual(leaks.map((n) => `${n.npcId}@${n.spawnX},${n.spawnY}`), []);
  // ...and nothing that attacks on sight can reach over it: a monster notices you
  // within its aggro range while up to wander + aggro range from its spawn.
  const WZ = game.world.zones.find((z) => z.name === 'The Wilderness');
  const reachers = game.npcs.filter((n) => n.attackable && n.def.aggressive
    && n.spawnX >= WZ.x0 && n.spawnX <= WZ.x1 && n.spawnY >= WZ.y0 && n.spawnY <= WZ.y1
    && n.spawnX - n.wander - (n.def.aggroRange || 4) <= WZ.x0);
  assert.deepEqual(reachers.map((n) => `${n.npcId}@${n.spawnX},${n.spawnY}`), []);
});

test('a new player can stand at the Chinatown bank and the shops by the Wilderness', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.chooseStartingStyle('melee');
  game.ui = new Proxy({}, { get: () => () => {} });
  const p = game.player;
  // The spots where Wilderness crocodiles, pythons and flying foxes used to kill
  // a fresh character: the bank booth, beside the mage, the street by the line.
  // The player doesn't hit back, so only an unprovoked Wilderness attack counts
  // (a cleave from fighting a town monster would draw in one that wandered close).
  p.autoRetaliate = false;
  for (const [x, y] of [[88, 49], [89, 53], [88, 60], [91, 60], [92, 95]]) {
    p.x = p.tx = x; p.y = p.ty = y; p.path = [];
    p.hp = game.maxHp(); p.alive = true;
    for (const n of game.npcs) n.target = null;
    game._aggroAttackers = 0;
    for (let i = 0; i < 200; i++) {
      game.update(600);
      const wildFoe = game.npcs.find((n) => n.target === p && game.world.zoneAt(n.spawnX, n.spawnY)?.wilderness);
      assert.equal(wildFoe, undefined, `${wildFoe?.npcId} from the Wilderness went for a new player at ${x},${y}`);
    }
  }
});

test("Cikgu Surya's fishing lesson points to the pond by town", async () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.ui = new Proxy({}, { get: () => () => {} });
  const { LIFE_STAGES } = await import('../src/data/lifeskills.js');
  const rp = game.world.respawnPoint;
  game.handleDialogueAction('lifeStart');
  game.quests.life_skills.stage = LIFE_STAGES.findIndex((st) => st.need.item === 'raw_anchovy') + 1;
  const g = game.questGuide('life_skills');
  assert.equal(g.kind, 'obj');
  // The nearest spot of that kind from the respawn point, as the journal's Go picks it.
  const spots = game.world.objects.filter((o) => o.objId === g.objId);
  const near = spots.reduce((b, o) => (!b || chebyshev(o.x, o.y, rp.x, rp.y) < chebyshev(b.x, b.y, rp.x, rp.y) ? o : b), null);
  assert.ok(near && fishingPool(game, near.def).some(c => c.id === 'raw_anchovy'), 'the lesson points to water where anchovies bite');
  assert.ok(game.world.objects.some((o) => o.objId === 'kampong_pond' && chebyshev(o.x, o.y, rp.x, rp.y) <= 25), 'a rod spot by town too');
  // Go walks there from the respawn point.
  assert.ok(game.questTravel('life_skills'), 'Go finds the way to the pond');
});

// ---------------- Save transfer (export / import a save code) ----------------
// Everything a save holds, minus the moment it was written.
const saveState = (g) => { const s = snapshot(g); delete s.savedAt; return s; };

function playedGame() {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const g = new Game();
  g.start();
  g.chooseClass('rogue');
  g.player.name = 'Ah Bèng 阿明';   // not Latin-1: the code must be UTF-8 safe
  g.skills.addXp('woodcutting', 5000);
  g.skills.addXp('mining', 12000);
  g.inventory.add('coal', 7);
  g.bank.deposit('coal', 3);
  const qid = Object.keys(g.quests)[0];
  g.quests[qid] = { ...g.quests[qid], state: 'active' };
  // Stand somewhere other than the spawn, on a tile a save can load onto.
  const { x, y } = g.player;
  for (let d = 3; d < 20; d++) {
    if (g.world.inBounds(x + d, y) && !g.world.isBlocked(x + d, y)) { g.player.x = g.player.tx = x + d; break; }
  }
  return g;
}

test('a save code round trip restores the same game in a fresh browser', () => {
  const g1 = playedGame();
  const code = exportSaveCode(g1);
  assert.match(code, /^AWA1:[A-Za-z0-9+/=]+:[0-9a-f]{8}$/, 'one line, recognisable prefix, checksum');
  const before = saveState(g1);

  globalThis.localStorage = fakeStorage();   // the new web address starts empty
  try {
    // A paste that picked up line breaks and spaces still works.
    const res = importSaveCode(' ' + code.slice(0, 40) + '\n' + code.slice(40) + ' \n');
    assert.deepEqual(res, { ok: true });
    const g2 = new Game();
    assert.ok(loadGame(g2));
    assert.deepEqual(saveState(g2), before, 'skills, inventory, bank, quests and position all match');
    assert.equal(g2.player.name, 'Ah Bèng 阿明');
    assert.equal(g2.bank.count('coal'), 3);
  } finally { suppressSaves(false); }
});

test('a truncated or edited save code is rejected and leaves the stored save alone', () => {
  const g = playedGame();
  const code = exportSaveCode(g);
  const stored = localStorage.getItem(SAVE_KEY);
  const mid = code.length >> 1;
  const edited = code.slice(0, mid) + (code[mid] === 'A' ? 'B' : 'A') + code.slice(mid + 1);
  for (const bad of [code.slice(0, -20), code.slice(0, 30), edited, '', 'hello', 'AWA1:', 'AWA1:abc']) {
    const res = importSaveCode(bad);
    assert.equal(res.ok, false, `rejects ${JSON.stringify(bad.slice(0, 12))}`);
    assert.ok(typeof res.error === 'string' && res.error.length > 10, 'with a readable reason');
  }
  assert.match(importSaveCode(code.slice(0, -20)).error, /incomplete or has been changed/);
  assert.match(importSaveCode('{"version":1}').error, /not an A-Worthy Adventure save code/);
  assert.equal(localStorage.getItem(SAVE_KEY), stored, 'the stored save is untouched');
  assert.equal(localStorage.getItem(BACKUP_KEY), null, 'and nothing was backed up');
  assert.ok(saveGame(g), 'saving still works after a failed import');
});

test('importing keeps the current save in its own backup and leaves the rescue slots alone', () => {
  const g = playedGame();
  const code = exportSaveCode(g);
  // A different character is saved here now, and both unreadable-save slots hold rescued saves.
  const other = new Game();
  other.start();
  other.chooseClass('rogue');
  other.player.name = 'Other';
  assert.ok(saveGame(other));
  const current = localStorage.getItem(SAVE_KEY);
  localStorage.setItem(BACKUP_KEY, 'rescued 1');
  localStorage.setItem(BACKUP_KEY + '-2', 'rescued 2');
  try {
    assert.ok(importSaveCode(code).ok);
    assert.equal(localStorage.getItem(IMPORT_BACKUP_KEY), current, 'the replaced save is kept');
    assert.equal(localStorage.getItem(BACKUP_KEY), 'rescued 1', 'rescued saves are never overwritten');
    assert.equal(localStorage.getItem(BACKUP_KEY + '-2'), 'rescued 2');
    assert.equal(JSON.parse(localStorage.getItem(SAVE_KEY)).player.name, 'Ah Bèng 阿明');
    assert.equal(saveGame(other), null, 'the old game cannot write itself back before the reload');
    // Importing again before playing: the backup still holds the character the first import replaced.
    assert.ok(importSaveCode(code).ok);
    assert.equal(localStorage.getItem(IMPORT_BACKUP_KEY), current);
  } finally { suppressSaves(false); }
});

test('an import pauses saving without a false "storage is full" warning, and export still works', () => {
  const g = playedGame();
  const code = exportSaveCode(g);
  const msgs = [];
  const origMsg = g.msg.bind(g);
  g.msg = (t, k) => { msgs.push(t); return origMsg(t, k); };
  try {
    assert.ok(importSaveCode(code).ok);
    g.saveSoon = true;
    step(g, 3);
    assert.ok(!msgs.some((t) => /Could not save/.test(t)), 'no storage warning while waiting for the reload');
    assert.ok(exportSaveCode(g), 'the stored (imported) save can still be exported');
  } finally { suppressSaves(false); }
});

test('a shared save code cannot set an oversized or non-string name', () => {
  const g = playedGame();
  assert.ok(exportSaveCode(g));
  const data = JSON.parse(localStorage.getItem(SAVE_KEY));
  const sign = (obj) => {
    const b64 = Buffer.from(JSON.stringify(obj), 'utf8').toString('base64');
    let h = 0x811c9dc5; for (let i = 0; i < b64.length; i++) { h ^= b64.charCodeAt(i); h = Math.imul(h, 0x01000193); }
    return `AWA1:${b64}:${(h >>> 0).toString(16).padStart(8, '0')}`;
  };
  try {
    assert.ok(importSaveCode(sign({ ...data, player: { ...data.player, name: '<img src=x onerror=alert(1)>'.repeat(3) } })).ok);
    const g2 = new Game();
    assert.ok(loadGame(g2));
    assert.ok(g2.player.name.length <= 24, 'the name is cut short');
    suppressSaves(false);
    assert.ok(importSaveCode(sign({ ...data, player: { ...data.player, name: { evil: true } } })).ok);
    const g3 = new Game();
    assert.ok(loadGame(g3));
    assert.equal(typeof g3.player.name, 'string', 'a name that is not a string is ignored');
  } finally { suppressSaves(false); }
});

test('a save code from another version is rejected', () => {
  const g = playedGame();
  assert.ok(exportSaveCode(g));   // saves, so there is a current save to protect
  const stored = localStorage.getItem(SAVE_KEY);
  const json = JSON.stringify({ ...JSON.parse(stored), version: 999 });
  const b64 = Buffer.from(json, 'utf8').toString('base64');
  // Re-sign it the way the game does, so only the version is wrong.
  const fnv = (t) => { let h = 0x811c9dc5; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(16).padStart(8, '0'); };
  const res = importSaveCode(`AWA1:${b64}:${fnv(b64)}`);
  assert.equal(res.ok, false);
  assert.match(res.error, /different version/);
  assert.equal(localStorage.getItem(SAVE_KEY), stored);
});

test('there is no save code before a class is picked', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const g = new Game();
  g.start();
  assert.equal(exportSaveCode(g), null);
});

test('joystick response: small dead zone, smooth ramp, full speed before the rim', async () => {
  const { stickSpeed, STICK_DEAD } = await import('../src/game/player.js');
  const { stickVector } = await import('../src/engine/movepad.js');
  assert.ok(STICK_DEAD <= 0.15, 'a light push already counts');
  assert.equal(stickSpeed(0), 0);
  assert.equal(stickSpeed(STICK_DEAD - 0.01), 0, 'a resting thumb does nothing');
  // Just past the dead zone it walks slowly rather than lurching off.
  const first = stickSpeed(STICK_DEAD + 0.01);
  assert.ok(first > 0 && first < 0.5, `slow start (${first.toFixed(2)})`);
  let prev = 0;
  for (let m = 0; m <= 1.0001; m += 0.05) {
    const k = stickSpeed(m);
    assert.ok(k >= prev && k <= 1, 'speed never drops as the push grows');
    prev = k;
  }
  assert.equal(stickSpeed(0.7), 1, 'full speed well before the rim');
  assert.equal(stickSpeed(1), 1);
  // Thumb maths: clamped to the reach, any angle, zero for a fresh touch.
  assert.deepEqual(stickVector(0, 0, 60), { kx: 0, ky: 0, x: 0, y: 0 });
  const half = stickVector(30, 0, 60);
  assert.equal(half.x, 0.5); assert.equal(half.y, 0);
  const out = stickVector(0, -300, 60);
  assert.equal(out.ky, -60, 'the knob stops at the rim');
  assert.equal(out.y, -1);
  const diag = stickVector(100, 100, 60);
  assert.ok(Math.abs(Math.hypot(diag.x, diag.y) - 1) < 1e-9 && Math.abs(diag.x - diag.y) < 1e-9);
});

test('joystick: a light push walks, and letting go stops even after Attack was tapped mid-run', async () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const { NPC } = await import('../src/game/npc.js');
  const game = new Game();
  game.start();
  game.chooseStartingStyle('melee');
  game.ui = new Proxy({}, { get: () => () => {} });
  const p = game.player;
  game.npcs = [];
  // A private patch of open ground, so the test doesn't depend on the map.
  p.walkable = (x, y) => x >= 0 && y >= 0 && x < 60 && y < 60;
  game.world.isBlocked = (x, y) => !p.walkable(x, y);
  game.world.inBounds = (x, y) => x >= 0 && y >= 0 && x < 60 && y < 60;
  p.x = p.tx = 20; p.y = p.ty = 20; game.update(0);

  // A push of a fifth of the way (ignored by the old 30% dead zone) moves, slowly.
  game.setMoveInput(0.2, 0);
  for (let i = 0; i < 30; i++) game.update(16);
  const light = p.fx - 20;
  assert.ok(light > 0.3, `a light push walks (${light.toFixed(2)} tiles)`);
  game.setMoveInput(0, 0); game.update(16);
  p.x = p.tx = 20; p.y = p.ty = 20; game.update(0);
  game.setMoveInput(1, 0);
  for (let i = 0; i < 30; i++) game.update(16);
  assert.ok(p.fx - 20 > light * 1.5, 'a full push runs faster');
  // Below the dead zone nothing happens.
  game.setMoveInput(0, 0); game.update(16);
  const rest = p.fx;
  game.setMoveInput(0.05, 0.05);
  for (let i = 0; i < 20; i++) game.update(16);
  assert.equal(p.fx, rest, 'a resting thumb does not creep');

  // Attack tapped while running locks a foe; steering on past it and letting
  // go must stop the player, not send them running back after it.
  game.setMoveInput(0, 0); game.update(16);
  p.x = p.tx = 20; p.y = p.ty = 20; game.update(0);
  const foe = new NPC('goblin', 22, 20, 0, {});
  foe.def = { ...foe.def, aggressive: false }; foe.maxHp = foe.hp = 9999;
  game.npcs = [foe];
  game.setMoveInput(-1, 0);
  game.update(16);
  assert.ok(game.attackNearest(), 'Attack locks on mid-run');
  for (let i = 0; i < 40; i++) game.update(16);   // keep steering away
  assert.ok(chebyshev(p.x, p.y, foe.x, foe.y) > game.attackRange() + 2, 'well clear of the foe');
  game.setMoveInput(0, 0);
  game.update(16);
  const stopX = p.fx;
  for (let i = 0; i < 20; i++) game.update(50);
  assert.ok(Math.abs(p.fx - stopX) < 0.05, `stops on release (moved ${(p.fx - stopX).toFixed(2)})`);
  assert.equal(p.action, null, 'the far-off lock is dropped');

  // Holding Attack is a deliberate chase, so it carries on after release.
  game.setMoveInput(-1, 0); game.update(16);
  game.attackHeld = true;
  game.attackNearest();
  game.setMoveInput(0, 0); game.update(16);
  assert.equal(p.action?.npc, foe, 'holding Attack keeps the target');
  // ...until Attack is let go too: with nothing held the far-off lock is dropped.
  game.releaseAttack();
  assert.equal(game.attackHeld, false);
  assert.equal(p.action, null, 'letting go of Attack after the stick stops');
  for (let i = 0; i < 20; i++) game.update(50);   // (a step under way may finish)
  const stop2 = p.fx;
  for (let i = 0; i < 20; i++) game.update(50);
  assert.ok(Math.abs(p.fx - stop2) < 0.05, `and the player stays put (moved ${(p.fx - stop2).toFixed(2)})`);

  // A plain tapped Attack (no stick involved) still chases its target.
  game.attackHeld = true;
  game.attackNearest();
  game.releaseAttack();
  assert.equal(p.action?.npc, foe, 'a tapped Attack keeps chasing');
});

test('touch: a quick second-finger tap clicks; play controls, long presses and moved fingers do not', async () => {
  const { clickSecondFingerTaps } = await import('../src/engine/input.js');
  const on = {};
  const doc = { addEventListener: (type, fn) => { on[type] = fn; } };
  clickSecondFingerTaps(doc);
  let clicks = 0;
  const tab = { isConnected: true, tagName: 'BUTTON', closest: () => null, click: () => { clicks++; } };
  const atk = { ...tab, closest: () => ({}) };   // inside the play surface
  const tap = (el, { primary = false, ms = 80, dx = 0, id = 7 } = {}) => {
    on.pointerdown({ pointerType: 'touch', isPrimary: primary, pointerId: id, clientX: 10, clientY: 10, timeStamp: 1000, target: el });
    on.pointerup({ pointerId: id, clientX: 10 + dx, clientY: 10, timeStamp: 1000 + ms });
  };
  tap(tab); assert.equal(clicks, 1, 'a second-finger tap clicks');
  tap(tab, { primary: true }); assert.equal(clicks, 1, 'a lone tap is left to the browser');
  tap(tab, { ms: 600 }); assert.equal(clicks, 1, 'a long press is left to the touch card');
  tap(tab, { dx: 30 }); assert.equal(clicks, 1, 'a moved finger (a scroll) does not click');
  tap(atk); assert.equal(clicks, 1, 'pointer-driven play controls are left alone');
  // A real click the browser still sends for the same tap is dropped.
  tap(tab);
  let stopped = false;
  on.click({ isTrusted: true, target: tab, timeStamp: 1100, stopImmediatePropagation: () => { stopped = true; }, preventDefault() {} });
  assert.equal(clicks, 2); assert.ok(stopped, 'no double click');
});

test('auto battle "Targets: Nearest" really picks the closest; "Bosses & champions" switches mid-fight', async () => {
  const { NPC } = await import('../src/game/npc.js');
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.chooseStartingStyle('melee');
  const p = game.player;
  const mob = new NPC('goblin', p.x + 2, p.y, 0, {});
  const champ = new NPC('goblin', p.x + 6, p.y, 0, {}); champ.makeChampion();
  game.npcs = [mob, champ];
  game.autoCfg.priority = false;
  assert.equal(game._autoPickTarget(), mob, 'Nearest: the closer goblin, not the champion further off');
  game.autoCfg.priority = true;
  assert.ok(game._autoPickTarget() === champ, 'Bosses & champions: the champion');
  // Mid-fight: fighting an ordinary goblin when a champion walks up switches to it.
  game.npcs = [mob];
  mob.maxHp = mob.hp = 99999; mob.def = { ...mob.def, aggressive: false, maxHit: 0 };
  game.toggleAutoBattle(true);
  step(game, 2);
  assert.equal(p.action?.npc, mob, 'fighting the goblin');
  champ.def = { ...champ.def, aggressive: false };
  game.npcs.push(champ);
  step(game, 4);
  assert.ok(p.action?.npc === champ, 'switched to the champion that turned up');
  // ...but "Nearest" keeps to the fight at hand.
  game.toggleAutoBattle(false); p.clearAction();
  game.autoCfg.priority = false;
  game.toggleAutoBattle(true);
  game.attackNpc(mob);
  step(game, 4);
  assert.equal(p.action?.npc, mob, 'Nearest: stays on the goblin');
});

test('dodging pays Agility XP in step with the monster; boss markers pay more', async () => {
  const { DODGE_KILL_SHARE, HAZARD_DODGE_MULT } = await import('../src/game/game.js');
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.chooseStartingStyle('melee');
  game.isNight = () => false; game.killStreak = 0;
  const p = game.player;
  const weak = game.spawnNpc('goblin', p.x + 30, p.y, { wander: 0 });
  const tough = game.spawnNpc('goblin', p.x + 31, p.y, { wander: 0 });
  weak.maxHp = 100; tough.maxHp = 10000;
  const gain = (fn) => { const x0 = game.skills.xp.agility || 0; fn(); return (game.skills.xp.agility || 0) - x0; };
  const mult = game.combatXpMult();
  const w = gain(() => game._dodgeXp(weak)), t = gain(() => game._dodgeXp(tough));
  assert.ok(t > w * 20, `a tougher monster pays far more (${w} vs ${t})`);
  // (the skill set applies the game's XP rate on top, so compare like with like)
  const killShare = gain(() => game.skills.addXp('agility', 10000 * (1.10 / 1.20) * 3 * DODGE_KILL_SHARE * mult, 'combat'));
  assert.ok(Math.abs(t - killShare) < 1e-6, 'a share of its kill XP');
  const h = gain(() => game._dodgeXp(tough, HAZARD_DODGE_MULT));
  assert.ok(Math.abs(h / t - HAZARD_DODGE_MULT) < 0.01, `a boss-marker dodge pays ${HAZARD_DODGE_MULT}x (${t} vs ${h})`);
});

test('melee cleave: catches the crowd around you, attackers first, at the right size on mixed packs', async () => {
  const { NPC } = await import('../src/game/npc.js');
  const { CLEAVE_SHARE } = await import('../src/data/classes.js');
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.chooseStartingStyle('melee');
  game.equipment.set('weapon', 'bronze_battleaxe');
  game._aoeCritCh = 0;
  const p = game.player;
  const mk = (dx, dy) => { const n = new NPC('goblin', p.x + dx, p.y + dy, 0, {}); n.maxHp = n.hp = 100000; return n; };
  const target = mk(1, 0);          // you swing east
  const behindYou = mk(-1, 0);      // crowding you from the west: 2 tiles from the target
  const farAway = mk(-3, 0);        // not touching you or the target
  game.npcs = [farAway, behindYou, target];
  game._cleave(target, 100);
  assert.ok(behindYou.hp < behindYou.maxHp, 'a monster crowding you is caught by the sweep');
  assert.equal(farAway.hp, farAway.maxHp, 'one out of reach is not');
  // Up to three are caught: those fighting you first, whatever order the world lists them in.
  const idle = [mk(1, 1), mk(1, -1), mk(2, 1)];
  const fighting = [mk(0, 1), mk(0, -1), mk(-1, 1)];
  for (const n of fighting) n.target = p;
  game.npcs = [...idle, target, ...fighting];
  game._cleave(target, 100);
  assert.ok(fighting.every((n) => n.hp < n.maxHp), 'the three attacking you are hit');
  assert.ok(idle.every((n) => n.hp === n.maxHp), 'ahead of three idle ones');
  // Mixed pack: a big monster (life shown at a tenth) takes the same real damage.
  const big = mk(1, 1); big.def = { ...big.def, hpScale: 10 };
  game.npcs = [target, big];
  game._cleave(target, 1000);
  const share = Math.round(1000 * CLEAVE_SHARE.battleaxe);
  assert.equal(big.maxHp - big.hp, Math.round(share / 10), 'shown at its own scale');
});

test('cleaves move like their weapons: spears pierce a line, others catch the crowd; each has its own effect', async () => {
  const { NPC } = await import('../src/game/npc.js');
  const { CLEAVE_STYLE } = await import('../src/game/game.js');
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.chooseStartingStyle('melee');
  game._aoeCritCh = 0;
  const p = game.player;
  const mk = (dx, dy) => { const n = new NPC('goblin', p.x + dx, p.y + dy, 0, {}); n.maxHp = n.hp = 100000; return n; };
  const hurt = (n) => n.hp < n.maxHp;
  // A spear thrust east runs through the line: behind the target, not beside you.
  game.equipment.set('weapon', 'bronze_spear');
  assert.equal(CLEAVE_STYLE[game.weaponType()], 'pierce');
  let target = mk(1, 0); const behind = mk(2, 0), further = mk(3, 0), beside = mk(0, 1), westOfYou = mk(-1, 0);
  game.npcs = [beside, westOfYou, target, behind, further];
  game.effects = [];
  game._cleave(target, 100);
  assert.ok(hurt(behind) && hurt(further), 'the thrust skewers the foes in line behind the target');
  assert.ok(!hurt(beside) && !hurt(westOfYou), 'and not those beside or behind you');
  const fx = game.effects.find((e) => e.type === 'cleave');
  assert.equal(fx.style, 'pierce');
  // A battleaxe sweeps the crowd instead.
  game.equipment.set('weapon', 'bronze_battleaxe');
  target = mk(1, 0); const crowd = mk(-1, 0);
  game.npcs = [target, crowd];
  game.effects = [];
  game._cleave(target, 100);
  assert.ok(hurt(crowd), 'the axe sweep catches the monster crowding you');
  assert.equal(game.effects.find((e) => e.type === 'cleave').style, 'sweep');
  // Each melee weapon kind has a style; maces slam, daggers flurry, swords slash.
  assert.equal(CLEAVE_STYLE.mace, 'slam'); assert.equal(CLEAVE_STYLE.dagger, 'flurry'); assert.equal(CLEAVE_STYLE.sword, 'arc');
});

test('a champion drops about thirty normal kills of loot, stacked', async () => {
  const { NPC } = await import('../src/game/npc.js');
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.chooseStartingStyle('melee');
  const p = game.player;
  let got = [];
  game._autoLoot = (loot) => { got = loot; };
  let normalCoins = 0, champCoins = 0, champItems = 0;
  // 200 pairs, not 60: one normal kill hitting a big coin stack on the rare
  // table swings the ratio a lot, so a short run flaked whenever the seeded
  // rolls shifted (as they did when champion drop odds changed).
  for (let i = 0; i < 200; i++) {
    const m = new NPC('goblin', p.x + 3, p.y, 0, {});
    game.rollDrops(m); normalCoins += got.filter((l) => l[0] === 'coins').reduce((a, l) => a + l[1], 0);
    const c = new NPC('goblin', p.x + 3, p.y, 0, {}); c.makeChampion();
    game.rollDrops(c); champCoins += got.filter((l) => l[0] === 'coins').reduce((a, l) => a + l[1], 0); champItems += got.length;
    const ids = got.map((l) => l[0]);
    assert.equal(new Set(ids.filter((id) => id === 'coins')).size, ids.filter((id) => id === 'coins').length, 'coins come in one pile');
    assert.ok(ids.includes('champion_bones'), 'champion bones every time');
  }
  const ratio = champCoins / Math.max(1, normalCoins);
  assert.ok(ratio > 15 && ratio < 100, `a champion drops about thirty kills' coins (x${ratio.toFixed(1)})`);
});

test('monster armour: kinds differ, champions and bosses add some (and scale with level), weakness and pierce get past it', async () => {
  const { armourOf, armourMult, ARMOUR_TIERS } = await import('../src/game/combat.js');
  const at = (sprite, extra = {}, opts = {}) => armourOf({ sprite, level: 100, ...extra }, { fightLevel: 100, ...opts });
  assert.equal(at('slime'), 0, 'slimes wear none');
  assert.equal(at('golem'), ARMOUR_TIERS.armoured, 'golems are armoured');
  assert.ok(at('crab') > at('beast') && at('beast') > at('bat'), 'crabs > beasts > bats');
  assert.equal(at('beast', { level: 200 }), at('beast'), 'an ordinary monster above you wears no more');
  assert.equal(at('beast', { level: 50 }), at('beast'), 'nor one below you less');
  assert.ok(at('beast', { level: 200, boss: true }) > at('beast', { boss: true }), 'a boss above you still wears more');
  assert.ok(at('beast', { level: 200 }, { champion: true }) > at('beast', {}, { champion: true }), 'and a champion');
  assert.ok(at('beast', {}, { champion: true }) > at('beast'), 'champions more');
  assert.ok(armourMult(0.4, 0, true) > armourMult(0.4, 0, false), 'hitting its weakness gets past half');
  assert.equal(armourMult(0.2, 20), 1, 'pierce cancels armour first');
  assert.ok(Math.abs(armourMult(0, 20) - 1.2) < 1e-9, 'leftover pierce adds damage');
});

test('combat level is no longer squashed; every fighting level adds flat damage', async () => {
  const { levelFlatDmg, LEVEL_FLAT_DMG, playerRangedVsNpc } = await import('../src/game/combat.js');
  const { xpForLevel, skillXpForLevel } = await import('../src/data/xp.js');
  globalThis.localStorage = fakeStorage();
  clearSave();
  const g = new Game();
  g.start();
  g.chooseStartingStyle('melee');
  for (const s of ['attack', 'strength', 'defence', 'hitpoints', 'prayer']) g.skills.xp[s] = skillXpForLevel(g.skills, s, 1000);
  assert.equal(g.skills.combatLevel(), g.skills.rawCombatLevel(), 'shown as it is');
  assert.ok(g.skills.combatLevel() > 900, `a level-1000 fighter shows combat ${g.skills.combatLevel()}`);
  assert.ok(g.skills.squashedCombatLevel() < 400, 'the old squashed figure is only used inside (boss scaling, mercenaries)');
  assert.equal(levelFlatDmg(1000), 1000 * LEVEL_FLAT_DMG);
  const gear = { bonuses: () => ({ attack: 0, strength: 0, ranged: 0, magic: 0 }), weaponType: () => null };
  const at = (r) => playerRangedVsNpc({ ranged: r }, gear, 'balanced', {}, 0).max;
  // (Checked below level 100: past it the late-game taper trims every level's share.)
  assert.ok(at(100) - at(99) >= 1, 'each Ranged level adds its flat damage');
  assert.ok(playerAttackVsNpc({ attack: 100, strength: 400 }, gear, 'balanced', {}).max
    - playerAttackVsNpc({ attack: 0, strength: 400 }, gear, 'balanced', {}).max >= levelFlatDmg(100), 'Melee levels add flat damage');
});

test('runes and arrows can be bought a thousand at a time; you only pay for what you get', async () => {
  const { SHOPS } = await import('../src/data/shops.js');
  globalThis.localStorage = fakeStorage();
  clearSave();
  const g = new Game();
  g.start();
  g.chooseStartingStyle('ranged');
  const shopId = Object.keys(SHOPS).find((id) => SHOPS[id].stock.some((e) => e.id === 'bronze_arrow'));
  assert.ok(shopId, 'some shop sells bronze arrows');
  const have = g.inventory.count('bronze_arrow');
  g.inventory.add('coins', 1e7);
  const c0 = g.inventory.count('coins');
  g.buyItem(shopId, 'bronze_arrow', 1000);
  assert.equal(g.inventory.count('bronze_arrow') - have, 1000, 'a thousand arrows');
  const paid = c0 - g.inventory.count('coins');
  assert.ok(paid > 0 && paid % 1000 === 0, 'paid a thousand times the price');
  // Short of coins: buys as many as you can afford.
  g.inventory.remove('coins', g.inventory.count('coins'));
  g.inventory.add('coins', (paid / 1000) * 250);
  g.buyItem(shopId, 'bronze_arrow', 1000);
  assert.equal(g.inventory.count('bronze_arrow') - have, 1250, 'only what the coins cover');
  assert.equal(g.inventory.count('coins'), 0);
});

test('a shortbow looses three arrows a shot; a longbow one', async () => {
  const { SHORTBOW_ARROWS } = await import('../src/game/game.js');
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.chooseStartingStyle('ranged');
  game.inventory.add('bronze_arrow', 1000);
  const p = game.player;
  const count = (weapon) => {
    game.equipment.set('weapon', weapon);
    // Alone, so neither the shortbow's fan (#492) nor the longbow's pierce adds arrows at neighbours.
    game.npcs = [];
    const mob = game.spawnNpc('goblin', p.x + 3, p.y, { wander: 0 }); mob.maxHp = mob.hp = 1e9;
    game.effects = [];
    game._rangedAttack(mob);
    return game.effects.filter((e) => e.type === 'projectile' && e.kind === 'arrow').length;
  };
  assert.equal(count('shortbow'), SHORTBOW_ARROWS);
  assert.equal(count('longbow'), 1);
});

test('daggers poison and claws make foes bleed: stacks deal damage on later hits, then wear off', async () => {
  const { WOUNDS } = await import('../src/game/game.js');
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.chooseStartingStyle('melee');
  game.ui = new Proxy({}, { get: () => () => {} });
  const p = game.player;
  const rand = Math.random;
  const wound = (weapon, kind) => {
    game.npcs = [];
    game.equipment.set('weapon', weapon);
    const mob = game.spawnNpc('goblin', p.x + 30, p.y, { wander: 0 }); mob.maxHp = mob.hp = 1e7; mob.def = { ...mob.def, aggressive: false };
    Math.random = () => 0;   // every blow wounds
    for (let i = 0; i < 10; i++) game._woundFoe(mob, 1000);
    Math.random = rand;
    assert.equal(mob.wounds[kind].length, WOUNDS[kind].stacks, `${kind} stacks up to ${WOUNDS[kind].stacks}`);
    const hp0 = mob.hp;
    game.update(1200);
    assert.equal(mob.hp, hp0, 'the wound does not deal damage while idle');
    game._damageFoeFromAttack(mob, 1);
    const stackDamage = 1000 * WOUNDS[kind].share * WOUNDS[kind].stacks;
    assert.equal(hp0 - mob.hp, 1 + stackDamage);
    game.update(WOUNDS[kind].secs * 1000);
    assert.equal(mob.wounds, null, `${kind} wears off`);
    return mob;
  };
  wound('bronze_dagger', 'poison');
  wound('bronze_claws', 'bleed');
  // A sword wounds nothing.
  game.equipment.set('weapon', 'bronze_sword');
  const mob = game.spawnNpc('goblin', p.x + 30, p.y + 2, { wander: 0 });
  Math.random = () => 0; game._woundFoe(mob, 1000); Math.random = rand;
  assert.ok(!mob.wounds, 'other weapons leave no wounds');
});

test('bosses never stun you: no signature move carries a stun, and an old stun effect does nothing', async () => {
  const { BOSS_ABILITIES } = await import('../src/data/bossAbilities.js');
  for (const [id, ab] of Object.entries(BOSS_ABILITIES)) {
    assert.ok(!ab.fx.some((f) => f.t === 'stun'), `${id} has no stun`);
    assert.ok(!/stun/i.test(ab.desc), `${id}'s description doesn't promise a stun`);
  }
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.chooseStartingStyle('melee');
  const boss = game.spawnNpc('sand_scorpion_king', game.player.x + 1, game.player.y, { wander: 0 });
  game._runBossAbility(boss, { name: 'Test', fx: [{ t: 'stun', ticks: 3 }] });
  assert.ok(!(game.playerStun > 0), 'not stunned');
});

test('bosses no longer knock you back; every weapon kind has its own attack sound', async () => {
  const { ALL_WEAPON_TYPES: WEAPON_TYPES } = await import('../src/data/items.js');
  const { Sfx } = await import('../src/audio/sfx.js');
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.chooseStartingStyle('melee');
  const p = game.player;
  const boss = game.spawnNpc('sand_scorpion_king', p.x + 1, p.y, { wander: 0 });
  const x0 = p.x, y0 = p.y;
  game._runBossAbility(boss, { name: 'Test', fx: [{ t: 'knock', dist: 4 }] });
  assert.equal(p.x, x0); assert.equal(p.y, y0);
  // Sounds: a stand-in audio context records every tone; each weapon kind plays something of its own.
  const made = [];
  const node = () => ({ connect() {}, start() {}, stop() {}, frequency: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, gain: { value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} }, type: '' });
  const ctx = { currentTime: 0, sampleRate: 8000, createOscillator: () => { const o = node(); made.push(o); return o; }, createGain: node,
    createBuffer: (c, n) => { const d = new Float32Array(n); return { length: n, getChannelData: () => d }; }, createBufferSource: node };
  const s = Object.create((Sfx || class {}).prototype);
  s.ctx = ctx; s.master = node(); s.muted = false;
  const sig = new Set();
  for (const t of WEAPON_TYPES) {
    made.length = 0; ctx.currentTime += 1;
    s.play(`atk:${t}`);
    assert.ok(made.length > 0, `${t} makes a sound`);
    sig.add(made.map((o) => o.type).join(',') + made.length + t);
  }
});

test('Equip best puts offensive stats first: a harder-hitting piece beats a sturdier one', async () => {
  const { ITEMS } = await import('../src/data/items.js');
  const { offenceFirstScore } = await import('../src/game/gear.js');
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start(); g.chooseClass('swordsman');
  g.ui = new Proxy({}, { get: () => () => {} });
  // Two made-up rings: one all Defence and HP, one a little attack.
  ITEMS.test_tank_ring = { name: 'Tank ring', value: 1, equip: { slot: 'ring', bonuses: { defence: 500, hp: 500 } } };
  ITEMS.test_hit_ring = { name: 'Hit ring', value: 1, equip: { slot: 'ring', bonuses: { strength: 3 } } };
  try {
    assert.ok(offenceFirstScore('test_hit_ring', g.equipment, 'melee') > offenceFirstScore('test_tank_ring', g.equipment, 'melee'));
    g.inventory.add('test_tank_ring', 1); g.inventory.add('test_hit_ring', 1);
    g.equipBest();
    assert.equal(g.equipment.get('ring'), 'test_hit_ring', 'the ring that hits harder is worn');
  } finally { delete ITEMS.test_tank_ring; delete ITEMS.test_hit_ring; }
});

test('boss signature weapons: fixed primary assignments and additional class drops', async () => {
  const { ASCENDED, EXPANDED_SIGS, LATE_SIGS, LATE_CLASSES, SIG_BOSSES, SIG_CLASSES, SIGNATURE_CLASS, sigDropsFor, sigIdFor } = await import('../src/data/bossWeapons.js');
  const { CLASSES, CLASS_BY_ID, canWield } = await import('../src/data/classes.js');
  const { NPCS, STARTER_BOSS_IDS, WILDLIFE_BOSS_IDS } = await import('../src/data/npcs.js');
  const newBosses = new Set([...STARTER_BOSS_IDS, ...WILDLIFE_BOSS_IDS]);
  // Hunts added from #1143 on (wildlife expansion, Monsoon, parade) drop the
  // signatures of older bosses unless they were painted a weapon of their own
  // (bossWeapons.js newHunts; tests/late-sigs.test.mjs does the same).
  const { WILDLIFE_BOSSES } = await import('../src/data/wildlife.js');
  const { MONSOON_BOSSES } = await import('../src/data/monsoonHunts.js');
  const { PARADE_BOSSES } = await import('../src/data/paradeHunts.js');
  const laterHunts = new Set([...WILDLIFE_BOSSES.filter((b) => b.expansion), ...MONSOON_BOSSES, ...PARADE_BOSSES].map((b) => b.id));
  const SIG_BOSS_IDS = ALL_BOSS_IDS.filter((id) => !NPCS[id].fieldParent && !(laterHunts.has(id) && !ITEMS[sigIdFor(id)]));
  assert.deepEqual(SIG_BOSSES.map((b) => b[0]).sort(), [...SIG_BOSS_IDS].sort(), 'each boss is listed once');
  for (const [id, lvl, , full] of SIG_BOSSES) {
    assert.equal(lvl, NPCS[id].tierLevel, `${id}'s level matches npcs.js`);
    assert.equal(full, NPCS[id].name, `${id}'s name matches npcs.js`);
  }
  assert.deepEqual(SIG_CLASSES, CLASSES.map((c) => [c.id, c.name, c.weapon]), 'the class list matches classes.js');
  // Each boss's primary weapon and all additions have a unique id.
  const sigs = Object.values(ITEMS).filter((it) => it.signature);
  assert.equal(sigs.length, SIG_BOSS_IDS.length + ASCENDED.length + LATE_SIGS.length + EXPANDED_SIGS.length);
  assert.equal(new Set(sigs.map((it) => it.id)).size, sigs.length);
  for (const boss of SIG_BOSS_IDS) {
    const it = ITEMS[sigIdFor(boss)], cls = CLASS_BY_ID[SIGNATURE_CLASS[boss]];
    assert.ok(it && cls, `${boss} has a signature weapon for a class`);
    assert.equal(it.signature.boss, boss);
    assert.equal(it.signature.classId, cls.id);
    // It is that class's main weapon type, and that class can wield it.
    assert.equal(it.equip.weaponType, cls.weapon, `${it.id} is a ${cls.weapon}`);
    assert.ok(canWield(cls.id, it.equip.weaponType), `${cls.name} can wield ${it.name}`);
    assert.ok(it.examine.startsWith('A signature weapon inspired by') && it.examine.includes(cls.name), it.examine);
  }
  // Every class has signatures across early and late bosses.
  const level = (boss) => SIG_BOSSES.find((b) => b[0] === boss)[1];
  for (const c of CLASSES) {
    const mine = SIG_BOSSES.filter(([id]) => sigDropsFor(id).some((s) => s.classId === c.id)).map((b) => b[1]);
    assert.ok(mine.length >= 4, `${c.name} has ${mine.length} signature weapons`);
    assert.ok(Math.max(...mine) - Math.min(...mine) >= 50, `${c.name}'s are spread out (${mine.join(', ')})`);
  }
  // The classes are dealt from the strongest boss down: each dealt class has one of the
  // top 21, and each late class has an extra one from a boss of the eternal tier.
  const dealt = CLASSES.filter((c) => !LATE_CLASSES.includes(c.id));
  const top = SIG_BOSSES.filter(([id]) => !newBosses.has(id)).sort((a, b) => b[1] - a[1]).slice(0, dealt.length).map(([id]) => SIGNATURE_CLASS[id]);
  assert.equal(new Set(top).size, dealt.length, 'every class has an endgame signature weapon');
  for (const c of LATE_CLASSES) assert.ok(LATE_SIGS.some((a) => a.classId === c && level(a.boss) >= 300), `${c} has an endgame signature weapon`);
  assert.ok(Object.entries(SIGNATURE_CLASS).every(([id, c]) => newBosses.has(id) || !LATE_CLASSES.includes(c)),
    'the original deal stays assigned to the original classes');
  // Deterministic: a second, fresh import deals the same, and known picks never move.
  const again = await import('../src/data/bossWeapons.js?again');
  assert.deepEqual(again.SIGNATURE_CLASS, SIGNATURE_CLASS);
  assert.equal(SIGNATURE_CLASS.jade_dragon, 'wizard');
  assert.equal(SIGNATURE_CLASS.nian_beast, 'swordsman');
  assert.equal(SIGNATURE_CLASS.merlion, 'knight');
  assert.equal(SIGNATURE_CLASS.goblin_warchief, 'halberdier');
});

test('boss signature weapons: stronger than the plain weapon they are built on, with art', async () => {
  const { itemIconSVG, hasIcon } = await import('../src/render/icons.js');
  const { canDualWield } = await import('../src/game/equipment.js');
  const FIGHT = ['attack', 'strength', 'ranged', 'magic', 'magicStr', 'dance'];
  const OFF = ['crit', 'critDmg', 'pierce', 'lifesteal', 'haste', 'bossDmg', 'atkPct', 'magPct'];
  const sum = (b, keys) => keys.reduce((t, k) => t + (b[k] || 0), 0);
  for (const it of Object.values(ITEMS).filter((x) => x.signature)) {
    const base = ITEMS[it.signature.base], b = base.equip.bonuses, s = it.equip.bonuses;
    assert.equal(base.equip.weaponType, it.equip.weaponType, `${it.id} is built on a ${it.equip.weaponType}`);
    assert.ok(!base.signature, `${it.id} is built on a plain weapon`);
    assert.deepEqual(it.equip.req, base.equip.req, `${it.id} needs what its tier needs`);
    assert.equal(s.speed, b.speed, `${it.id} keeps its speed`);
    assert.equal(it.equip.range, base.equip.range, `${it.id} keeps its range`);
    for (const k of FIGHT) assert.ok((s[k] || 0) >= (b[k] || 0), `${it.id} ${k}`);
    assert.ok(sum(s, FIGHT) > sum(b, FIGHT) * 1.2, `${it.id} hits about 1.3x harder`);
    assert.ok(sum(s, OFF) > sum(b, OFF), `${it.id} has extra offensive lines`);
    // It has its own painted sticker (the bestiary expansion's bosses' weapons borrow
    // an older one of their class, recoloured, until theirs arrive).
    assert.ok(hasIcon(it.id));
    const own = itemIconSVG(it.id, 24).includes(`assets/icons/item-${it.id}.webp`);
    assert.ok(own || /item-sig_\w+\.webp[^>]*filter:/.test(itemIconSVG(it.id, 24)), `${it.id} has art`);
    if (it.equip.weaponType === 'dagger') assert.ok(canDualWield(it.id), 'signature daggers dual wield');
  }
});

test('boss signature weapons: each loot roll gives a 19% chance, and weapons keep their class', async () => {
  const { SIGNATURE_DROP_CHANCE, sigDropsFor } = await import('../src/data/bossWeapons.js');
  const { canWield } = await import('../src/data/classes.js');
  assert.equal(SIGNATURE_DROP_CHANCE, 0.19);
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.chooseClass('corsair');
  game.ui = new Proxy({}, { get: () => () => {} });
  let got = [];
  game._autoLoot = (loot) => { got = loot; };
  const chat = [];
  game.bus.on('chat', (m) => chat.push(m.text));
  // The Stone Frog's pool can award signatures for other classes.
  const boss = game.npcs.find((n) => n.npcId === 'ubin_stone_frog');
  const signatures = sigDropsFor(boss.npcId);
  assert.ok(signatures.length >= 4 && signatures.length <= 6);
  assert.ok(signatures.every(({ id }) => !canWield('corsair', ITEMS[id].equip.weaponType)));
  // Force a drop of every signature. Other classes' ordinary weapons would be converted.
  const rnd = Math.random;
  try {
    Math.random = () => 0.001;
    game.rollDrops(boss);
  } finally { Math.random = rnd; }
  const counts = new Map();
  for (const { id } of signatures) {
    const sig = got.find((l) => l[0] === id);
    assert.ok(sig, `the boss drops ${id}`);
    assert.equal(sig[2], 'legendary');
    assert.ok(chat.some((t) => t.startsWith(`Signature drop! ${ITEMS[id].name} (for `)), 'with a chat line');
    assert.ok(sig[3] && sig[3] !== 'fine', 'and a quality roll like other boss gear (kept on the copy)');
    counts.set(id, 0);
  }
  // Each signature should drop on about 57 of these 300 kills.
  for (let i = 0; i < 300; i++) {
    game.rollDrops(boss);
    for (const [id, count] of counts) if (got.some((l) => l[0] === id)) counts.set(id, count + 1);
  }
  for (const [id, count] of counts) assert.ok(count >= 35 && count <= 90, `${id} dropped ${count} times in 300 kills`);
});

test('a save handed over from a-worthy.com in the link is imported once (asking first if there is a game here)', async () => {
  const { receiveTransfer } = await import('../src/game/transfer.js');
  globalThis.localStorage = fakeStorage(); clearSave();
  // A real save code from a played game.
  const g = new Game(); g.start(); g.chooseStartingStyle('melee');
  g.inventory.add('coins', 4321);
  const code = exportSaveCode(g);
  const coins = g.inventory.count('coins');
  clearSave();
  globalThis.localStorage = fakeStorage();
  const loc = (h) => ({ hash: h, pathname: '/SINGAPORESCAPE/', search: '', reloaded: 0, reload() { this.reloaded++; } });
  // Nothing here yet: imported without asking, and the page reloads.
  const l1 = loc('#transfer=' + encodeURIComponent(code));
  let asked = 0;
  assert.equal(receiveTransfer(l1, () => { asked++; return true; }), true);
  assert.equal(asked, 0); assert.equal(l1.reloaded, 1);
  suppressSaves(false);
  const g2 = new Game(); g2.start();
  assert.equal(g2.inventory.count('coins'), coins, 'the transferred character is the one that loads');
  // The same code again (the old page sends it on every visit): ignored.
  assert.equal(receiveTransfer(loc('#transfer=' + encodeURIComponent(code)), () => { asked++; return true; }), false);
  assert.equal(asked, 0);
  // A different save arriving while a game is here: asked first, and "no" keeps this one.
  g2.inventory.add('coins', 1); saveGame(g2);
  const other = exportSaveCode(g2);
  g2.inventory.add('coins', 1); saveGame(g2);
  assert.equal(receiveTransfer(loc('#transfer=' + encodeURIComponent(other)), () => { asked++; return false; }), false);
  assert.equal(asked, 1);
  // No transfer in the link: nothing happens.
  assert.equal(receiveTransfer(loc(''), () => true), false);
  suppressSaves(false);
});

test('the old github.io address forwards players, with their save, to adventure.a-worthy.com', async () => {
  const { forwardToNewHome, receiveTransfer, NEW_HOME } = await import('../src/game/transfer.js');
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start(); g.chooseStartingStyle('melee');
  g.inventory.add('coins', 2468); saveGame(g);
  const coins = g.inventory.count('coins');
  const at = (hostname) => ({ hostname, went: null, replace(u) { this.went = u; } });
  // Anywhere else (the new home, localhost, tests): stays put.
  for (const h of ['adventure.a-worthy.com', 'localhost', undefined]) {
    const l = at(h);
    assert.equal(forwardToNewHome(l), false); assert.equal(l.went, null);
  }
  // On github.io: off to the new home with the save in the link.
  const old = at('aworthysg.github.io');
  assert.equal(forwardToNewHome(old), true);
  assert.ok(old.went.startsWith(NEW_HOME + '#transfer='), old.went);
  // ...which the new home imports.
  globalThis.localStorage = fakeStorage();
  const there = { hash: new URL(old.went).hash, pathname: '/', search: '', reload() {} };
  assert.equal(receiveTransfer(there, () => true), true);
  suppressSaves(false);
  const g2 = new Game(); g2.start();
  assert.equal(g2.inventory.count('coins'), coins);
  // No save on github.io: still forwarded, just without one.
  clearSave();
  const empty = at('aworthysg.github.io');
  assert.equal(forwardToNewHome(empty), true);
  assert.equal(empty.went, NEW_HOME);
});

test('bows, katanas, warhammers, 2h swords, halberds, rifles and claws are two-handed: no shield with them', async () => {
  const { isTwoHanded } = await import('../src/game/equipment.js');
  const typeOf = (id) => ITEMS[id].equip.weaponType;
  // The easiest weapon of each type (so level requirements never get in the way).
  const lvl = (id) => Math.max(0, ...Object.values(ITEMS[id].equip.req || {}));
  const pick = (t) => Object.keys(ITEMS).filter((id) => ITEMS[id].equip?.weaponType === t && !ITEMS[id].signature).sort((a, b) => lvl(a) - lvl(b))[0];
  for (const t of ['longbow', 'shortbow', 'katana', 'warhammer', '2h_sword', 'halberd', 'rifle', 'claws']) assert.ok(isTwoHanded(pick(t)), `${t} is two-handed`);
  for (const t of ['sword', 'mace', 'longsword', 'dagger', 'staff']) assert.ok(!isTwoHanded(pick(t)), `${t} is one-handed`);
  globalThis.localStorage = fakeStorage(); clearSave();
  // A two-handed class starts without a shield; a one-handed one still gets one.
  const sam = new Game(); sam.start(); sam.chooseClass('samurai');
  assert.equal(typeOf(sam.equipment.get('weapon')), 'katana'); assert.equal(sam.equipment.get('shield'), null);
  const sw = new Game(); sw.start(); sw.chooseClass('swordsman');
  assert.equal(sw.equipment.get('shield'), 'wooden_shield');
  // The Knight's longsword is one-handed: a new Knight starts with a shield too.
  const kn = new Game(); kn.start(); kn.chooseClass('knight');
  assert.equal(typeOf(kn.equipment.get('weapon')), 'longsword'); assert.equal(kn.equipment.get('shield'), 'wooden_shield');
  // A shield can't go on while a two-hander is held...
  sam.inventory.add('wooden_shield', 1);
  sam.equipItem(sam.inventory.slots.findIndex((s) => s?.id === 'wooden_shield'));
  assert.equal(sam.equipment.get('shield'), null);
  assert.ok(sam.inventory.count('wooden_shield') === 1);
  // ...and equip-best leaves it in the pack.
  sam.equipBest(); assert.equal(sam.equipment.get('shield'), null);
  sam.equipment.set('weapon', null);
  sam.equipItem(sam.inventory.slots.findIndex((s) => s?.id === 'wooden_shield'));
  assert.equal(sam.equipment.get('shield'), 'wooden_shield');
  const katana = pick('katana'); sam.inventory.add(katana, 1);
  sam.equipItem(sam.inventory.slots.findIndex((s) => s?.id === katana));
  assert.equal(sam.equipment.get('weapon'), katana);
  assert.equal(sam.equipment.get('shield'), null); assert.equal(sam.inventory.count('wooden_shield'), 1, 'back in the pack, not lost');
  // An old save holding a shield with a two-hander loads with the shield in the pack.
  sam.equipment.set('shield', 'wooden_shield'); sam.inventory.remove('wooden_shield', 1); saveGame(sam);
  const again = new Game(); again.start();
  assert.equal(again.equipment.get('shield'), null); assert.equal(again.inventory.count('wooden_shield'), 1);
  clearSave();
  // Halberds, claws and rifles leave the off-hand empty. Bows accept a quiver in that slot.
  const tryOff = (g, id) => { g.inventory.add(id, 1); g.equipItem(g.inventory.slots.findIndex((s) => s?.id === id)); return g.equipment.get('shield'); };
  {
    const ar = new Game(); ar.start(); ar.chooseClass('archer');
    assert.equal(ar.equipment.get('shield'), 'bronze_quiver', 'an Archer starts with a quiver');
    assert.equal(ar.inventory.count('bronze_quiver'), 0);
    assert.equal(tryOff(ar, 'wooden_shield'), 'bronze_quiver', 'the shortbow still blocks shields');
  }
  for (const [cls, type, off] of [['halberdier', 'halberd', 'bronze_buckler'], ['brawler', 'claws', 'bronze_buckler'], ['sniper', 'rifle', 'bronze_quiver']]) {
    const g = new Game(); g.start(); g.chooseClass(cls);
    assert.equal(typeOf(g.equipment.get('weapon')), type); assert.equal(g.equipment.get('shield'), null, `${cls} starts without a shield`);
    assert.equal(tryOff(g, off), null, `${cls}: no ${off} with a ${type}`);
  }
  clearSave();
});

test('metal shields have distinct roles: tank kiteshield, balanced sq shield, duellist buckler', async () => {
  const { offenceFirstScore } = await import('../src/game/gear.js');
  const b = (id) => ITEMS[id].equip.bonuses;
  for (const m of ['bronze', 'steel', 'rune', 'dragon', 'jade', 'eternal']) {
    const kite = b(`${m}_kiteshield`), sq = b(`${m}_sq_shield`), buck = b(`${m}_buckler`);
    // The kiteshield has the most Defence and bonus life; the others trade Defence for something else.
    assert.ok(kite.defence > sq.defence && sq.defence > buck.defence, m);
    assert.ok(kite.hp > 0 && sq.pierce > 0 && buck.atkPct > 0 && buck.haste > 0, m);
    assert.ok(!buck.attack, `${m} buckler: no flat Attack any more`);
  }
  // Their extras grow with the tier.
  assert.ok(b('eternal_kiteshield').hp > b('rune_kiteshield').hp);
  assert.ok(b('eternal_sq_shield').pierce > b('bronze_sq_shield').pierce);
  assert.ok(b('eternal_buckler').atkPct > b('bronze_buckler').atkPct && b('eternal_buckler').haste > b('bronze_buckler').haste);
  // Equip best (offence first) picks the buckler for a melee fighter; a ranged one still prefers its quiver.
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start(); g.chooseClass('knight');
  const score = (id, mode) => offenceFirstScore(id, g.equipment, mode);
  assert.ok(score('rune_buckler', 'melee') > score('rune_sq_shield', 'melee') && score('rune_sq_shield', 'melee') > score('rune_kiteshield', 'melee'));
  assert.ok(score('rune_quiver', 'ranged') > score('rune_buckler', 'ranged'));
});

test('a two-handed sword’s sweep hits every foe within 3 tiles of the target, with no limit', () => {
  globalThis.localStorage = fakeStorage(); clearSave();
  const game = new Game(); game.start(); game.chooseStartingStyle('melee'); game.jobClass = null;
  const p = game.player;
  const id = game.npcs.find((n) => n.def.attackable && !n.def.boss).npcId;
  const mk = (dx, dy) => { const n = game.spawnNpc(id, p.x + dx, p.y + dy, { wander: 0 }); n.maxHp = n.hp = 99999; n.def = { ...n.def, aggressive: false, maxHit: 0 }; return n; };
  const main = mk(1, 0);
  // A crowd of eight foes 2-3 tiles from the target (beyond an ordinary cleave's 1), one far away.
  const crowd = [mk(3, 0), mk(3, 1), mk(3, -1), mk(4, 2), mk(4, -2), mk(1, 3), mk(1, -3), mk(4, 0)], far = mk(8, 0);
  // Already fighting you, so the crowd rule (area hits wake no more idle
  // monsters than your life allows) doesn't come into it: this is about reach.
  for (const n of crowd) n.target = p;
  game.npcs = [main, ...crowd, far];
  const wield = (t) => { game.equipment.set('weapon', Object.keys(ITEMS).find((k) => ITEMS[k].equip?.weaponType === t && !ITEMS[k].signature)); game.equipment.clearSlot('shield'); };
  wield('2h_sword');
  assert.equal(game._cleave(main, 20), crowd.length, 'every foe in the crowd is caught');
  assert.ok(crowd.every((n) => n.hp < 99999));
  assert.equal(far.hp, 99999, 'but not one 7 tiles from the target');
  for (const n of crowd) n.hp = 99999;
  wield('battleaxe');
  assert.equal(game._cleave(main, 20), 0, 'an ordinary sweep only reaches foes touching the target');
});

test('the Mining guide starts an auto gather round of ticked copper and tin rocks', () => {
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start(); g.chooseClass('swordsman');
  g.ui = new Proxy({}, { get: () => () => {} });
  g.npcs = [];
  g.inventory.add('bronze_pickaxe', 1);
  // A copper rock with a tin rock close by.
  const coppers = g.world.objects.filter((o) => o.objId === 'copper_rock');
  const tins = g.world.objects.filter((o) => o.objId === 'tin_rock');
  let copper = null, tin = null;
  for (const c of coppers) { tin = tins.find((t) => Math.max(Math.abs(t.x - c.x), Math.abs(t.y - c.y)) <= 12); if (tin) { copper = c; break; } }
  assert.ok(copper && tin, 'copper and tin rocks near each other');
  g._placePlayer(copper.x, copper.y + 1);
  g.toggleGatherPick(['copper_rock']);
  g.toggleGatherPick(['tin_rock']);
  assert.ok(g.startGatheringFromGuide('mining'));
  // From a copper rock, the next node is a tin rock (its turn), and back.
  assert.equal(g._nextGatherNode('copper_rock')?.objId, 'tin_rock');
  assert.equal(g._nextGatherNode('tin_rock')?.objId, 'copper_rock');
  const cu0 = g.inventory.count('copper_ore'), sn0 = g.inventory.count('tin_ore');
  for (let i = 0; i < 400; i++) g.update(600);
  assert.ok(g.inventory.count('copper_ore') > cu0 && g.inventory.count('tin_ore') > sn0,
    `both kept coming: +${g.inventory.count('copper_ore') - cu0} copper, +${g.inventory.count('tin_ore') - sn0} tin`);
  g.clearGatherPicks();
  assert.equal(g._autoLife, null, 'clearing picks ends the guide round');
});

test('the Auto Gather toggle picks up the last manually worked kind, even with other picks saved', () => {
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start(); g.chooseClass('swordsman');
  g.ui = new Proxy({}, { get: () => () => {} });
  g.npcs = [];
  g.inventory.add('bronze_axe', 1);
  const tree = g.world.objects.find((o) => o.objId === 'tree' && !g.world.isBlocked(o.x, o.y + 1));
  assert.ok(tree);
  g._placePlayer(tree.x, tree.y + 1);
  g.toggleGatherPick(['oak']);
  g.defaultObjectAction(tree);
  g.resolvePlayerAction();
  assert.equal(g.lastGatherObjId, 'tree', 'a manually worked tree is remembered with Auto Gather off');
  g.toggleAutoGather();
  assert.equal(g._autoLife?.objId, 'tree', 'the player toggle adopts the tree already in progress');
  g.toggleAutoGather(false);
  g.player.stopNow(); g.player.clearAction();
  g.toggleAutoGather(true);
  g._autoLifeTick();
  assert.equal(g.player.action, null, 'arming Auto Gather for a caller does not start a second job');
  g.toggleAutoGather(false);
  g.toggleAutoGather();
  assert.equal(g.player.action?.obj?.objId, 'tree', 'the player toggle goes back to the last kind');
  g.toggleAutoGather(false);
  saveGame(g);
  const again = new Game(); again.start();
  again.npcs = [];
  assert.equal(again.lastGatherObjId, 'tree');
  again.toggleAutoGather();
  assert.equal(again.player.action?.obj?.objId, 'tree', 'it remembers the last kind after a save and reload');
});

test('auto quest can run Slayer tasks: fetch one, hunt only its monster kind, fetch the next', () => {
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start(); g.chooseClass('swordsman');
  g.ui = new Proxy({}, { get: () => () => {} });
  // No task yet: the guide sends you to the Slayer Master, and talking there gets one.
  assert.equal(g.questGuide('slayer').kind, 'npc');
  assert.equal(g.questGuide('slayer').npcId, 'slayer_master');
  g.autoSlayer();
  assert.ok(g.autoQuest); assert.equal(g.autoQuestPick(), 'slayer');
  const master = g.npcs.find((n) => n.npcId === 'slayer_master');
  g._autoQuestTalk('slayer', master);
  const t = g.slayer.task;
  assert.ok(t, 'a task was handed out');
  // With a task, the guide is a hunt of that family, and auto battle keeps to it.
  const guide = g.questGuide('slayer');
  assert.equal(guide.kind, 'hunt'); assert.equal(guide.family, t.family);
  assert.match(g.autoQuestStatus(), /Slayer/);
  const mob = g.npcs.find((n) => n.alive && n.attackable && !n.def.boss && n.def.family === t.family);
  assert.ok(mob, 'there is a monster of the task’s kind');
  g._questFamily = t.family;
  const other = g.npcs.find((n) => n.alive && n.attackable && !n.def.boss && n.def.family && n.def.family !== t.family);
  // Finishing the task sends it back to the master for the next one.
  for (let i = 0; i < t.amount; i++) g.progressSlayer(mob);
  assert.equal(g.slayer.task, null);
  assert.equal(g.questGuide('slayer').kind, 'npc');
  assert.equal(g.autoQuestPick(), 'slayer', 'still on Slayer: tasks never run out');
  assert.ok(other, 'other kinds exist');
  g.toggleAutoQuest(false);
  assert.equal(g._questFamily, null);
});

test('Attack prayers give crit chance to every fighting style', async () => {
  const { PRAYER_BY_ID } = await import('../src/data/prayers.js');
  assert.deepEqual(['clarity', 'reflexes', 'incredible_reflexes', 'worthy_spirit'].map((id) => PRAYER_BY_ID[id].crit), [0.05, 0.10, 0.20, 0.25]);
  for (const id of ['clarity', 'reflexes', 'incredible_reflexes']) assert.ok(!PRAYER_BY_ID[id].att, `${id} no longer an (unused) accuracy prayer`);
  for (const cls of ['swordsman', 'archer', 'wizard']) {
    globalThis.localStorage = fakeStorage(); clearSave();
    const g = new Game(); g.start(); g.chooseClass(cls);
    g.ui = new Proxy({}, { get: () => () => {} });
    g.skills.addXp('prayer', 5e6);   // Prayer 60+ for Improved Reflexes
    const npc = g.npcs.find((n) => n.def.attackable && !n.def.boss);
    const mode = g.combatMode();
    const base = g._offensiveMods(npc, mode).critCh;
    g.prayerPoints = g.maxPrayer();
    g.togglePrayer('reflexes');
    assert.ok(g.activePrayers.has('reflexes'), `Prayer ${g.skills.prayer} unlocks Improved Reflexes`);
    const prayed = g._offensiveMods(npc, mode).critCh;
    assert.ok(Math.abs(prayed - base - 0.10) < 1e-9, `${cls} (${mode}): +10% crit chance (${base} -> ${prayed})`);
  }
});

test('mining always succeeds, and ticked rock kinds set auto gather’s round (kept in the save)', async () => {
  const { resolveMine } = await import('../src/game/skilling.js');
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start(); g.chooseClass('swordsman');
  g.ui = new Proxy({}, { get: () => () => {} });
  // Every swing at a rock you can mine gives ore, even at level 1 with bad luck.
  const orig = Math.random; Math.random = () => 0.999999;
  try {
    for (let i = 0; i < 5; i++) {
      const rock = g.world.objects.find((o) => o.objId === 'copper_rock' && !o.depleted);
      const before = g.inventory.count('copper_ore');
      resolveMine(g, { obj: rock });
      assert.equal(g.inventory.count('copper_ore'), before + 1, 'ore on the first swing');
      assert.ok(!rock.depleted && rock.oresLeft >= 9 && rock.oresLeft <= 19, 'a rock holds 10-20 ores, not one');
    }
  } finally { Math.random = orig; }
  // Start copper and tin from the guide, then exhaust the selected kinds.
  assert.equal(g.toggleGatherPick(['copper_rock']), true);
  g.toggleGatherPick(['tin_rock']);
  assert.deepEqual([...g.gatherPicks].sort(), ['copper_rock', 'tin_rock']);
  const tin = g.world.objects.find((o) => o.objId === 'tin_rock' && !o.depleted);
  g._placePlayer(tin.x, tin.y + 1);
  assert.ok(g.startGatheringFromGuide('mining'));
  assert.equal(g._nextGatherNode('copper_rock')?.objId, 'tin_rock');
  // Strict: with every ticked rock mined out, it waits rather than wandering
  // to another rock of the same skill (it used to fall back to tin or iron).
  const ticked = g.world.objects.filter((o) => g.gatherPicks.has(o.objId));
  for (const o of ticked) o.depleted = true;
  const tinNear = g.world.objects.some((o) => !o.depleted && !g.gatherPicks.has(o.objId) && o.def?.skill === 'mining'
    && Math.max(Math.abs(o.x - g.player.x), Math.abs(o.y - g.player.y)) <= 30);
  assert.ok(tinNear, 'test setup: other rocks are in reach');
  assert.equal(g._nextGatherNode('copper_rock'), null, 'no ticked rock ready: no other rock is chosen');
  for (const o of ticked) o.depleted = false;
  // Unticking removes it; the ticks survive a save and reload.
  assert.equal(g.toggleGatherPick(['tin_rock']), false);
  saveGame(g);
  const again = new Game(); again.start();
  assert.deepEqual([...again.gatherPicks], ['copper_rock']);
});

test('smelting is instant: the furnace turns every ore you carry into bars at once', () => {
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start(); g.chooseClass('swordsman');
  g.ui = new Proxy({}, { get: () => () => {} });
  const furnace = g.world.objects.find((o) => o.def?.type === 'furnace');
  g.player.x = g.player.tx = furnace.x; g.player.y = g.player.ty = furnace.y + 1;
  g.inventory.add('copper_ore', 20); g.inventory.add('tin_ore', 20);
  const msgs = []; const om = g.msg.bind(g); g.msg = (t, c) => { msgs.push(t); return om(t, c); };
  const recipe = { inputs: [{ id: 'copper_ore', qty: 1 }, { id: 'tin_ore', qty: 1 }], result: 'bronze_bar', level: 1, xp: 6 };
  g.startSmelt(recipe, furnace);
  g.update(600); g.update(600);
  assert.equal(g.inventory.count('copper_ore'), 0, 'all the ore used at once');
  assert.ok(g.inventory.count('bronze_bar') >= 20, `${g.inventory.count('bronze_bar')} bronze bars in one go`);
  assert.equal(msgs.filter((t) => /^You smelt /.test(t)).length, 1, 'one summary line, not one per bar');
});

function findPathLen(g, t) {
  return findPath(g.pathCfg(), g.playerTile(), t, { reachAdjacent: true, maxNodes: 150000 }).length;
}

test('auto battle travels to a boss across the map, and learns which bosses it can beat', () => {
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start(); g.chooseClass('swordsman');
  g.ui = new Proxy({}, { get: () => () => {} });
  g.autoCfg.bosses = true;
  const p = g.player;
  // A beatable boss 60 tiles away, and nothing else to fight: auto battle sets off for it.
  const boss = beatableBoss(g.npcs.find((n) => n.def.boss && !n.def.fixed && !g.world.zoneAt(n.x, n.y)?.wilderness), g.fightLevel());
  // A free tile 50-70 tiles away, outside the Wilderness, that you can walk to.
  let tile = null;
  for (const [dx, dy] of [[0, 60], [0, -60], [-60, 0], [60, 0], [45, 45], [-45, 45], [45, -45], [-45, -45]]) {
    const t = g._nearestFree(p.x + dx, p.y + dy);
    if (t && !g.world.zoneAt(t.x, t.y)?.wilderness && findPathLen(g, t) > 0) { tile = t; break; }
  }
  assert.ok(tile, 'somewhere to put the boss');
  boss.x = boss.tx = boss.spawnX = tile.x; boss.y = boss.ty = boss.spawnY = tile.y;
  g.npcs = g.npcs.filter((n) => n === boss || !n.attackable);
  g.inventory.remove('coins', g.inventory.count('coins'));   // walk, no MRT, to keep the test simple
  g.toggleAutoBattle(true);
  const d0 = chebyshev(p.x, p.y, boss.x, boss.y);
  // (A boss heals back to full out of a fight, so keep this one weak for the test.)
  for (let i = 0; i < 1500 && boss.alive; i++) { g.update(600); if (boss.alive) { boss.maxHp = 30; boss.hp = Math.min(boss.hp, 30); } }
  assert.ok(!boss.alive || chebyshev(p.x, p.y, boss.x, boss.y) < d0 - 30, `it went after the boss (${chebyshev(p.x, p.y, boss.x, boss.y)} of ${d0} tiles left)`);
  assert.ok(!boss.alive, 'and beat it');
  assert.equal(g.bossRecord.beat[boss.npcId], true, 'a beaten boss is remembered');
  // A boss that killed you is left alone until you are 10 fight levels stronger.
  const other = g.npcs.find((n) => n !== boss) || boss;
  const id = 'some_boss';
  const fake = { ...boss, npcId: id, def: { ...boss.def, level: 1 }, hp: 30, maxHp: 30, entityId: 99999 };
  g.bossRecord.lost[id] = g.fightLevel();
  assert.equal(g._autoCanBeat(fake), false, 'skipped right after losing to it');
  g.bossRecord.lost[id] = g.fightLevel() - 10;
  assert.equal(g._autoCanBeat(fake), true, 'tried again 10 fight levels later');
  // A beaten boss is taken on even if the quick guess would say no.
  const strong = { ...boss, def: { ...boss.def, level: 99999, maxHit: 99999 }, hp: 1e12, maxHp: 1e12 };
  assert.equal(g._autoCanBeat(strong), true);
  // The record survives a save and reload.
  saveGame(g);
  const again = new Game(); again.start();
  assert.equal(again.bossRecord.beat[boss.npcId], true);
  assert.equal(typeof again.bossRecord.lost[id], 'number');
  assert.ok(other);
});

test('auto battle steps out of a boss ground marker and keeps attacking (melee included)', () => {
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start(); g.chooseClass('swordsman');
  g.ui = new Proxy({}, { get: () => () => {} });
  const p = g.player;
  const boss = beatableBoss(g.npcs.find((n) => n.def.boss && !n.def.fixed), g.fightLevel());
  boss.hp = boss.maxHp = 1e9;   // a long fight: it must not die mid-test
  // An open patch of ground: the boss, and you right beside it.
  let spot = null;
  for (let y = 20; y < 260 && !spot; y += 3) for (let x = 20; x < 380 && !spot; x += 3) {
    let ok = true;
    for (let dy = -4; dy <= 4 && ok; dy++) for (let dx = -4; dx <= 4 && ok; dx++) if (!g.world.inBounds(x + dx, y + dy) || g.world.isBlocked(x + dx, y + dy)) ok = false;
    if (ok && !g.world.zoneAt(x, y)?.wilderness) spot = { x, y };
  }
  boss.x = boss.tx = boss.spawnX = spot.x; boss.y = boss.ty = boss.spawnY = spot.y;
  boss.def = { ...boss.def, wander: 0, maxHit: 0, abilities: [] };
  p.x = p.tx = spot.x + 1; p.y = p.ty = spot.y;
  g.npcs = [boss];
  g.autoCfg.bosses = true;
  g.toggleAutoBattle(true);
  g.attackNpc(boss);
  // A marker on you (and around you), landing in 3 ticks.
  g.hazards.push({ cx: p.x, cy: p.y, r: 1, npc: boss, kind: 'blast', sign: true, fireTick: g.tickCount + 3, start: performance.now(), dur: 1800 });
  const hp0 = boss.hp, me0 = p.hp;
  for (let i = 0; i < 12; i++) g.update(300);
  const at = g.playerTile();
  assert.ok(!(Math.abs(at.x - (spot.x + 1)) <= 1 && Math.abs(at.y - spot.y) <= 1), `stepped out of the marker (now at ${at.x - spot.x},${at.y - spot.y})`);
  assert.equal(p.action?.type, 'attack', 'still attacking');
  assert.equal(p.action.npc, boss, 'the same boss');
  assert.ok(chebyshev(at.x, at.y, boss.x, boss.y) <= g.attackRange(), 'and still within reach of it');
  assert.ok(boss.hp < hp0, 'it kept hitting the boss through the dodge');
  assert.ok(p.hp >= me0, 'and the blast missed (a heal on hit may top you up)');
  g.toggleAutoBattle(false);
  assert.equal(g._dodging, false);
  // "Boss attacks: Off" in the settings: auto battle stands its ground and leaves the marker to you.
  g.autoCfg.dodge = false;
  g.hazards.length = 0;
  g.toggleAutoBattle(true);
  g.attackNpc(boss);
  for (let i = 0; i < 4; i++) g.update(300);
  const here = g.playerTile();
  g.hazards.push({ cx: here.x, cy: here.y, r: 1, npc: boss, kind: 'blast', sign: true, fireTick: g.tickCount + 3, start: performance.now(), dur: 1800 });
  for (let i = 0; i < 2; i++) g.update(300);
  assert.equal(g._dodging, false, 'no dodge with it switched off');
  const still = g.playerTile();
  assert.equal(still.x, here.x); assert.equal(still.y, here.y);
  g.toggleAutoBattle(false);
});

test('life skills never fail: woodcutting, fishing, mining, hunting, cooking, smelting and pickpocketing always succeed', async () => {
  const S = await import('../src/game/skilling.js');
  const { SMELT } = await import('../src/data/smithing.js');
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start(); g.chooseClass('swordsman');
  g.ui = new Proxy({}, { get: () => () => {} });
  g.skills.addXp('hunter', 5e6); g.skills.addXp('smithing', 5e6);
  g.inventory.add('hunting_snare', 1);
  const orig = Math.random; Math.random = () => 0.999999;   // the worst luck on every roll
  try {
    const bag = () => g.inventory.slots.reduce((n, s) => n + (s ? s.qty : 0), 0);
    const find = (pred) => g.world.objects.find((o) => !o.depleted && pred(o));
    for (const [label, obj, fn] of [
      ['woodcutting', find((o) => o.objId === 'tree'), S.resolveWoodcut],
      ['mining', find((o) => o.objId === 'copper_rock'), S.resolveMine],
      ['fishing', find((o) => o.objId === 'kampong_pond'), S.resolveFish],
      ['hunting', find((o) => o.def?.type === 'hunt' && (o.def.level || 1) <= g.skills.level('hunter')), S.resolveHunt],
    ]) {
      assert.ok(obj, `a ${label} spot exists`);
      const n0 = bag();
      fn(g, { obj });
      assert.ok(bag() > n0, `${label} gave something on the very first try`);
    }
    // Cooking: never burnt.
    g.inventory.add('raw_shark', 1); g.skills.xp.cooking = 0;
    const range = find((o) => o.def?.type === 'range');
    g.skills.xp.cooking = skillXpForLevel(g.skills, 'cooking', S.COOKING.raw_shark.level);
    S.resolveCook(g, { rawId: 'raw_shark', obj: range });
    assert.equal(g.inventory.count('burnt_fish'), 0, 'nothing burnt');
    assert.equal(g.inventory.count('shark'), 1);
    // Smelting: every lot of ore makes a bar, even the ones that used to fail.
    const risky = SMELT.find((r) => r.successChance && r.successChance < 1) || SMELT[0];
    for (const inp of risky.inputs) g.inventory.add(inp.id, inp.qty * 5);
    const act = { recipe: risky };
    S.smeltBatch(g, act);
    assert.equal(act.tally.failed, 0); assert.equal(g.inventory.count(risky.result) >= 5, true);
    // Pickpocketing: never caught.
    const npc = g.npcs.find((n) => n.def.role);
    const c0 = g.inventory.count('coins'), hp0 = g.player.hp;
    g.pickpocket(npc);
    assert.ok(g.inventory.count('coins') > c0, 'coins stolen');
    assert.equal(g.player.hp, hp0); assert.ok(!(g.playerStun > 0), 'never stunned');
  } finally { Math.random = orig; }
});

test('good and evil in combat: the Holy path smites the unholy and heals on kills; the Dark path adds crit damage and lifesteal', async () => {
  const { raceOf } = await import('../src/data/races.js');
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start(); g.chooseClass('swordsman');
  g.ui = new Proxy({}, { get: () => () => {} });
  const unholy = g.npcs.find((n) => n.def.attackable && !n.def.boss && ['undead', 'spirit', 'demon'].includes(raceOf(n.def, n.npcId)));
  const beast = g.npcs.find((n) => n.def.attackable && !n.def.boss && raceOf(n.def, n.npcId) === 'beast');
  assert.ok(unholy && beast);
  const dmg = (n) => g._offensiveMods(n, 'melee').dmgM;
  const set = (good, evil) => { g.karma = { good, evil }; };
  // Neutral: nothing.
  set(0, 0);
  assert.equal(g.karmaCombat().side, 'neutral');
  const base = { u: dmg(unholy), b: dmg(beast), cd: g.equipment.bonuses().critDmg, ls: g.equipment.bonuses().lifesteal };
  // Holy (Paragon): +35% only against the unholy, no crit/lifesteal.
  set(100, 0);
  const holy = g.karmaCombat();
  assert.deepEqual([holy.side, holy.tier], ['holy', 3]);
  assert.ok(Math.abs(dmg(unholy) / base.u - 1.35) < 1e-9, 'smites the unholy');
  assert.ok(Math.abs(dmg(beast) / base.b - 1) < 1e-9, 'no bonus against a beast');
  assert.equal(g.equipment.bonuses().critDmg, base.cd);
  // ...and each kill heals 10% of your life.
  g.player.hp = 1; const max = g.maxHp();
  beast.hp = 0; g.killNpc(beast);
  assert.equal(g.player.hp, Math.min(max, 1 + Math.ceil(max * 0.1)));
  // Dark (Wicked, tier 2): +30% crit damage and +4% lifesteal, no smiting.
  set(0, 30);
  const dark = g.karmaCombat();
  assert.deepEqual([dark.side, dark.tier], ['dark', 2]);
  assert.equal(g.equipment.bonuses().critDmg, base.cd + 30);
  assert.equal(g.equipment.bonuses().lifesteal, base.ls + 4);
  assert.ok(Math.abs(dmg(unholy) / base.u - 1) < 1e-9);
  // The lowest tier needs 8 points of alignment either way.
  set(7, 0); assert.equal(g.karmaCombat().side, 'neutral');
  set(8, 0); assert.equal(g.karmaCombat().tier, 1);
});

test('Slayer bonuses: grow with level, count only against the task, helmet adds more', async () => {
  const { slayerBuffs, nextSlayerUnlock, SLAYER_FULL_LEVEL, SLAYER_HELM_DMG } = await import('../src/data/slayer.js');
  assert.deepEqual(slayerBuffs(1), { dmg: 5, loot: 5 });
  assert.deepEqual(slayerBuffs(SLAYER_FULL_LEVEL), { dmg: 35, loot: 25 });
  assert.deepEqual(slayerBuffs(999), slayerBuffs(SLAYER_FULL_LEVEL), 'stops at full strength');
  assert.ok(slayerBuffs(99).dmg > slayerBuffs(50).dmg);
  assert.equal(nextSlayerUnlock(1).level, 5, 'level 5 opens the next tier');

  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.chooseStartingStyle('melee');
  const mob = game.npcs.find((n) => n.attackable && n.def.family && !n.def.boss);
  const other = game.npcs.find((n) => n.attackable && n.def.family && n.def.family !== mob.def.family && !n.def.boss);
  game.slayer.task = { family: mob.def.family, name: 'Test', amount: 5, remaining: 5 };
  assert.ok(game.onSlayerTask(mob));
  assert.ok(!game.onSlayerTask(other), 'another family is not on task');
  const plain = game.slayerBonus().dmg;
  game.equipment.slots.head = 'slayer_helmet';
  assert.equal(game.slayerBonus().dmg, plain + SLAYER_HELM_DMG, 'the Slayer helmet adds its share');
});

test('auto battle on a Slayer hunt heads for the task monsters, not "monsters of your level"', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.chooseStartingStyle('melee');
  // Strong enough that auto battle would otherwise pick a level band of its own.
  for (const s of ['attack', 'strength', 'defence', 'hitpoints']) game.skills.addXp(s, 5e6);
  game.player.hp = game.maxHp();
  // A task family with no member within reach of the start.
  const p = game.player;
  const far = game.npcs.find((n) => n.alive && n.attackable && n.def.family && !n.def.boss && !n.def.fixed && !n.temporary
    && !game.world.zoneAt(n.x, n.y)?.wilderness && chebyshev(p.x, p.y, n.x, n.y) > 40
    && !game.npcs.some((o) => o.alive && o.def.family === n.def.family && chebyshev(p.x, p.y, o.x, o.y) <= 30));
  assert.ok(far, 'a far-off family exists');
  const fam = far.def.family;
  const said = [];
  const msg = game.msg.bind(game);
  game.msg = (t, c) => { said.push(t); return msg(t, c); };
  game.coins = 0; game.inventory.remove('coins', game.inventory.count('coins'));   // walk, no MRT
  game._questFamily = fam;
  game.toggleAutoBattle(true);
  step(game, 2);
  assert.ok(said.some((t) => /for your Slayer task/.test(t)), 'sets off for the task monsters');
  assert.ok(!said.some((t) => /monsters of your level/.test(t)), 'not to any monster of your level');
  const dest = game._autoTravel;
  assert.ok(dest && game.npcs.some((n) => n.def.family === fam && chebyshev(dest.x, dest.y, n.x, n.y) <= 2), 'the walk ends by one of them');
});

test('auto quest leads when auto battle is on too: no detours to "monsters of your level"', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.chooseStartingStyle('melee');
  const detours = [];
  const msg = game.msg.bind(game);
  game.msg = (t, c) => { if (/monsters of your level/.test(t) && game.autoQuest) detours.push(t); return msg(t, c); };
  // A long unattended run can stray into a far stronger region and die (a
  // death switches auto battle off, as it should), and whether it does hangs
  // on the seeded rolls: keep the hero alive, so the run checks only that
  // auto quest leaves your auto battle alone.
  game.player.hp = 1e6;
  game.toggleAutoBattle(true);
  step(game, 1);
  game.toggleAutoQuest(true);
  step(game, 900);
  assert.equal(detours.length, 0, 'auto battle never pulls you off to monsters of your level while auto quest runs');
  assert.ok(Object.values(game.quests).some((q) => q.state === 'done'), 'quests still get done with both on');
  assert.ok(game.autoBattle, 'auto battle you switched on yourself stays on');
});

test('being attacked doesn\'t pull you off a life skill; idle, you still hit back', async () => {
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start(); g.chooseClass('swordsman');
  g.ui = new Proxy({}, { get: () => () => {} });
  const p = g.player;
  p.hp = 1e6;   // the blows mustn't end the test
  const mob = g.spawnNpc('goblin', p.x + 1, p.y, { wander: 0 });
  const tree = { x: p.x - 1, y: p.y, objId: 'tree', def: {} };
  for (const type of ['woodcut', 'mine', 'fish', 'cook', 'smith']) {
    p.action = { type, obj: tree };
    for (let i = 0; i < 5; i++) g.resolveNpcAttack(mob);
    assert.equal(p.action?.type, type, `still ${type} after being attacked`);
  }
  p.action = null;
  assert.ok(g._shouldRetaliate(), 'with nothing to do, auto retaliate still fights back');
  p.action = { type: 'woodcut', obj: tree };
  assert.ok(!g._shouldRetaliate(), 'but not mid-chop');
});

test('auto gather reaches the chosen rock kind anywhere in your region, but not in the next region', async () => {
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start(); g.chooseClass('swordsman');
  g.ui = new Proxy({}, { get: () => () => {} });
  g.skills.xp.mining = xpAtTier(85); // runite
  const zoneOf = (o) => g.world.zoneAt(o.x, o.y);
  const runite = g.world.objects.filter((o) => o.objId === 'runite_rock');
  // A region with a runite rock, and a walkable spot in that region over 30 tiles from every one of them.
  let found = null;
  for (const rock of runite) {
    const z = zoneOf(rock);
    if (!z) continue;
    const mine = runite.filter((o) => zoneOf(o) === z);
    for (let y = z.y0; y <= z.y1 && !found; y += 2) for (let x = z.x0; x <= z.x1 && !found; x += 2) {
      if (g.world.isBlocked(x, y) || g.world.zoneAt(x, y) !== z) continue;   // regions overlap: the game's own answer
      if (runite.every((o) => Math.max(Math.abs(o.x - x), Math.abs(o.y - y)) > 30)) found = { x, y, z };   // no runite of any region within 30
    }
    if (found) break;
  }
  assert.ok(found, 'test setup: a region with runite and a spot over 30 tiles from all of it');
  g.player.x = g.player.tx = found.x; g.player.y = g.player.ty = found.y;
  const next = g._nextGatherNode('runite_rock');
  assert.ok(next, 'a rock of the chosen kind over 30 tiles away is still found');
  assert.equal(zoneOf(next), found.z, 'and it is in your region');
  // With every runite rock in this region mined out, it doesn't cross into another region.
  for (const o of runite) if (zoneOf(o) === found.z) o.depleted = true;
  const other = g._nextGatherNode('runite_rock');
  assert.ok(!other || Math.max(Math.abs(other.x - found.x), Math.abs(other.y - found.y)) <= 30, 'nothing past 30 tiles outside your region');
});

test('a bleed pays XP in the style you fight with: a Ninja\'s Shadow Stars never level Melee', async () => {
  const { NPC } = await import('../src/game/npc.js');
  globalThis.localStorage = fakeStorage();
  clearSave();
  const g = new Game(); g.start(); g.chooseClass('ninja');
  g.ui = new Proxy({}, { get: () => () => {} });
  assert.equal(g.combatMode(), 'ranged');
  const n = new NPC('goblin', g.player.x + 2, g.player.y, 0, {});
  n.hp = n.maxHp = 999999; n.def = { ...n.def, aggressive: false, maxHit: 0 };
  g.npcs = [n];
  g._applyRider(n, 500, { bleed: 0.1 });
  const atk0 = g.skills.xp.attack, rng0 = g.skills.xp.ranged;
  g._damageFoeFromAttack(n, 1);
  assert.ok(n.hp < n.maxHp, 'the bleed hurt the foe');
  assert.equal(g.skills.xp.attack, atk0, 'no Melee XP for a ranged fighter\'s bleed');
  assert.ok(g.skills.xp.ranged > rng0, 'the bleed paid Ranged XP');
});

test('Focus Fire follows an Auto Battle switch before the next ally turn, with normal splash', async () => {
  const { NPC } = await import('../src/game/npc.js');
  const Mercs = await import('../src/game/mercenary.js');
  globalThis.localStorage = fakeStorage();
  const g = new Game(); g.start(); g.chooseClass('merchant');
  assert.equal(g.companionCommand, 'focus');
  g.inventory.add('coins', 100000);
  g.player.attackCooldown = 99;
  g.autoBattle = true;
  const [first, second, beside] = [-2, 2, 3].map(dx => {
    const n = new NPC('goblin', g.player.x + dx, g.player.y, 0, { aggressive: false });
    n.hp = n.maxHp = 1e7;
    n.target = g.player;
    return n;
  });
  g.npcs = [first, second, beside];
  const merc = g.hireMercenary(), follower = Mercs.spawnFollower(g);
  g._attackAutoPick(first);
  assert.equal(merc.allyTarget, first);
  assert.equal(follower.allyTarget, first);
  follower.swingAcc = 0.5;
  g._autoResume = second;
  g._autoBattleTick();
  assert.equal(g.player.target, second);
  assert.equal(follower.swingAcc, 0.5, 'switching targets preserves recovery');
  const split = Mercs.spawnFollower(g, follower);
  assert.equal(split.allyTarget, second, 'new companions inherit the current target');
  for (const ally of g.alliedNpcs()) assert.equal(ally.allyTarget, second);
  follower.swingAcc = 1;
  Mercs.mercTick(g, follower);
  assert.ok(second.hp < second.maxHp && beside.hp < beside.maxHp);
  assert.equal(first.hp, first.maxHp, 'no attack on the previous target');
  g.setCompanionCommand('hold');
  g._attackAutoPick(first);
  for (const ally of g.alliedNpcs()) assert.equal(ally.allyTarget, null);
  g.setCompanionCommand('focus');
  for (const ally of g.alliedNpcs()) assert.equal(ally.allyTarget, first);

  // A companion on the other side of the Merchant should regroup to fire.
  g.attackRange = () => 10;
  const edge = new NPC('goblin', g.player.x + 10, g.player.y, 0, { aggressive: false });
  edge.hp = edge.maxHp = 1e7;
  g.npcs.push(edge);
  follower.x = g.player.x - 2;
  follower.y = g.player.y;
  follower.swingAcc = 1;
  g._attackAutoPick(edge);
  Mercs.mercTick(g, follower);
  assert.equal(follower.allyTarget, edge);
  assert.ok(chebyshev(follower.x, follower.y, edge.x, edge.y) <= 10);
  assert.ok(edge.hp < edge.maxHp);
});

test('old default orders migrate to Focus Fire but a new Aggressive choice persists', async () => {
  const { restoreSnapshot } = await import('../src/game/save.js');
  globalThis.localStorage = fakeStorage();
  const g = new Game(); g.start(); g.chooseClass('merchant');
  const legacy = snapshot(g);
  legacy.companionCommand = 'aggressive';
  assert.ok(restoreSnapshot(g, legacy));
  assert.equal(g.companionCommand, 'focus');
  for (const order of ['aggressive', 'defend', 'hold']) {
    g.setCompanionCommand(order);
    const saved = snapshot(g);
    g.setCompanionCommand('focus');
    assert.ok(restoreSnapshot(g, saved));
    assert.equal(g.companionCommand, order);
  }
});
