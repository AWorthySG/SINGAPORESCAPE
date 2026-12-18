import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CLASSES, ARMOUR_FAMILY, classGatheringRate, classProductionXpRate, starterWeapon, equivalentWeapon, canWield, sigBarred } from '../src/data/classes.js';
import { heroAnimFrame, sampleHeroClip, weaponClipId } from '../src/render/heroanim.js';
import { heldArtPoint, heldMotion } from '../src/render/heldWeapons.js';
import { impactKind } from '../src/render/combatfx.js';
import { FISHER_BLEED, PROFESSIONS } from '../src/data/professions.js';
import { CRAFT } from '../src/data/crafting.js';
import { SMITH } from '../src/data/smithing.js';
import { recipeSpecialtyRate, specialtyRate } from '../src/game/lifespecialties.js';
import { ORCHIDS } from '../src/data/orchids.js';
import { ITEMS } from '../src/data/items.js';
import { ASCENDED_LEVEL, SIG_BOSSES, SIGNATURE_DROP_CHANCE, authoredSigDropsFor, sigDropsFor } from '../src/data/bossWeapons.js';
import { ALL_BOSS_IDS, getNpc } from '../src/data/npcs.js';
import { buildWorld } from '../src/data/world.js';
import { WILDLIFE } from '../src/data/wildlife.js';
import { itemSources } from '../src/game/skillguide.js';
import { trophyPool } from '../src/game/bossexchange.js';
import { NPC } from '../src/game/npc.js';
import { Game } from '../src/game/game.js';
import { loadGame, saveGame, snapshot } from '../src/game/save.js';
import { SAVE_KEY } from '../src/config.js';
import { xpForLevel, skillXpForLevel } from '../src/data/xp.js';
import { classRows } from '../src/data/compendium.js';
import { beginProfessionStrike, professionHit, professionPoints, tickProfession } from '../src/game/professionCombat.js';

const fresh = (id) => {
  const game = new Game({ wildTrees: false });
  game.newGame();
  game.chooseClass(id);
  return game;
};
// Ultimates and magic X skills take a short cast before release (#1205).
const release = (game) => { if (game.casting) game._advanceSkillClocks(game.casting.remaining); };
const dummy = (game, id = 'goblin', dx = 1, dy = 0) => {
  const foe = new NPC(id, game.player.x + dx, game.player.y + dy, 0, {});
  foe.hp = foe.maxHp = 1000000;
  return foe;
};

for (const { id, style, weapon, secondary } of PROFESSIONS) {
  test(`${id} has a playable starter kit and Auto Battle spends its resource`, () => {
    const g = fresh(id), foe = dummy(g);
    const base = starterWeapon(id);
    assert.equal(g.equipment.get('weapon'), base);
    assert.equal(g.combatMode(), style);
    assert.equal(ITEMS[equivalentWeapon('rune_sword', weapon)].equip.weaponType, weapon);
    assert.ok(canWield(id, secondary));
    const ability = (key) => g.currentAbilities().find((a) => a.key === key);
    for (const key of ['Z', 'X', 'C', 'B']) assert.equal(ability(key).cls, id);
    g.player.action = { type: 'attack', npc: foe };
    const initialHp = foe.hp;
    const arrows = g.inventory.count('bronze_arrow');
    for (let i = 0; i < 3; i++) {
      g.activateAbility(ability('Z').id);
      g.tickCount += 2;
      g.abilityCd[ability('Z').id] = 0;
    }
    assert.ok(foe.hp < initialHp, 'landed basic attacks');
    assert.ok(professionPoints(g) >= 3, 'built resource on live attacks');
    assert.equal(g.inventory.count('bronze_arrow'), arrows, 'casting rods need no arrows');
    g.adrenaline = 50;
    g.autoCfg.abilities = true;
    if (id === 'event_photographer') {
      // Test Flash frames a target to the east. Step sideways before Hold That Pose.
      g.player.y++;
      g.player.fy = g.player.y;
      assert.equal(g.classPlaystyleStatus(foe)?.readyKey, 'X');
    }
    g._autoSkills(foe);
    if (id === 'fisher') {
      assert.ok(!g.abilityCd[ability('X').id], 'auto waits briefly to tighten the line');
      g.tickCount += 4;
      g._autoSkills(foe);
    }
    release(g);
    assert.ok(g.abilityCd[ability('X').id] > 0, 'auto rotation used the threshold');
    assert.ok(professionPoints(g) < 3, 'using the threshold spent the saved resource');
    if (id === 'tailor') assert.ok(foe.sunder > 0.1, 'stitches enhanced the armour break');
    assert.equal(g.effects.some((e) => e.type === 'projectile' && e.skillFlight), style === 'ranged' || style === 'magic',
      'ranged and magic job skills release their tool during Auto Battle');
  });
}

test('Auto Battle uses a ready finisher with zero stacks and a damaging utility at full life', () => {
  const g = fresh('tuition_teacher'), foe = dummy(g);
  g.npcs = [foe];
  g.player.setAction({ type: 'attack', npc: foe });
  g.player.hp = g.maxHp();
  g.adrenaline = 50;
  assert.equal(professionPoints(g, foe), 0);
  g._autoSkills(foe);
  release(g);
  assert.ok(g.abilityCd.pop_quiz > 0);
  assert.ok(!g.abilityCd.study_break, 'the finisher goes first');
  const beforeHeal = foe.hp;
  g._autoSkills(foe);
  assert.ok(g.abilityCd.study_break > 0);
  assert.ok(foe.hp < beforeHeal, 'the full-life heal also strikes immediately');
  const beforeBasic = foe.hp;
  g._autoSkills(foe);
  assert.ok(g.abilityCd.worked_example > 0, 'the basic follows the utility');
  assert.ok(foe.hp < beforeBasic);
  assert.ok(!g.armedAbility && !g._strikeAb);
});

test('the new classes keep their own weapon families and have starter, craftable and endgame options', () => {
  for (const [classId, type, armour, stat, clip, recipe, specialty] of [
    ['policeman', 'patrol_baton', 'plate', 'Strength', 'baton_swing', SMITH, 'finish-lap'],
    ['ns_regular', 'service_carbine', 'hide', 'Dexterity', 'carbine', SMITH, 'make-gadget'],
    ['unemployed', 'folding_umbrella', 'leather', 'Strength', 'umbrella_sweep', CRAFT, 'excavate'],
    ['firefighter', 'rescue_hose', 'hide', 'Dexterity', 'hose_brace', CRAFT],
    ['staff_nurse', 'first_aid_kit', 'robes', 'Intelligence', 'treatment_toss', CRAFT, 'brew-healing'],
    ['estate_technician', 'service_spanner', 'leather', 'Strength', 'spanner_swing', SMITH, 'saw-plank'],
    ['bus_captain', 'steering_wheel', 'plate', 'Strength', 'wheel_turn', CRAFT, 'finish-lap'],
    ['barber', 'barber_shears', 'leather', 'Strength', 'shears_thrust', SMITH, 'make-woollens'],
    ['florist', 'flower_basket', 'robes', 'Intelligence', 'flower_cast', CRAFT, 'tend-orchids'],
    ['wildlife_rescuer', 'rescue_net', 'hide', 'Dexterity', 'net_throw', CRAFT],
  ]) {
    const cls = CLASSES.find(({ id }) => id === classId);
    assert.equal(starterWeapon(classId), `bronze_${type}`);
    assert.equal(ARMOUR_FAMILY[classId], armour);
    assert.equal(new Map(classRows().map(([name, damageStat]) => [name, damageStat])).get(cls.name), stat);
    assert.equal(weaponClipId(type), clip);
    assert.ok(recipe.some(({ result }) => result === `eternal_${type}`));
    assert.equal(ITEMS[`aworthy_${type}`].equip.weaponType, type);
    assert.ok(CLASSES.every(({ id }) => canWield(id, type) === (id === classId)));
    const signatures = Object.values(ITEMS).filter((it) => it.signature?.classId === classId);
    assert.ok(signatures.length >= 6);
    assert.ok(signatures.some(({ signature }) => signature.ascended));
    if (specialty) assert.equal(specialtyRate({ jobClass: classId }, specialty), 1.25);
  }
});

test('Dexterity and Strength improve gathering speed and production XP for their own skills', () => {
  for (const { id, style } of CLASSES) {
    const dex = style === 'ranged' || style === 'dance' ? 1.5 : 1;
    const str = style === 'melee' ? 1.5 : 1;
    const hunter = id === 'ranger' || id === 'wildlife_rescuer' ? 1.75 : dex;
    for (const [skill, rate] of Object.entries({ fishing: dex, hunter, foraging: dex, mining: str, woodcutting: str })) {
      assert.equal(classGatheringRate(id, skill), rate, `${id} ${skill} speed`);
      assert.equal(classProductionXpRate(id, skill), 1, `${id} ${skill} XP`);
    }
    for (const [skill, rate] of Object.entries({ fletching: dex, crafting: dex, smithing: str, construction: str })) {
      assert.equal(classProductionXpRate(id, skill), rate, `${id} ${skill} XP`);
      assert.equal(classGatheringRate(id, skill), 1, `${id} ${skill} speed`);
    }
  }
  assert.equal(classGatheringRate('fisher', 'diving'), 1.5);

  const base = fresh('wizard').skills;
  for (const [id, skills] of [['dancer', ['crafting', 'fletching']], ['swordsman', ['smithing', 'construction']]]) {
    const trained = fresh(id).skills;
    for (const skill of skills) {
      const ratio = trained.xpAtLevel(skill, 100, 'resource') / base.xpAtLevel(skill, 100, 'resource');
      assert.ok(Math.abs(ratio - 1.5) < 1e-9, `${id} ${skill} resource XP`);
      assert.equal(trained.xpAtLevel(skill, 100), base.xpAtLevel(skill, 100));
    }
  }
});

test('Barber, Florist and Wildlife Rescuer gain their bonuses through the normal life-skill paths', () => {
  const barber = fresh('barber'), florist = fresh('florist'), ordinary = fresh('swordsman');
  assert.equal(recipeSpecialtyRate(barber, 'crafting', 'angora_shawl'), 1.25);
  assert.equal(recipeSpecialtyRate(barber, 'crafting', 'gold_ring'), 1);
  const orchid = ORCHIDS[0].id;
  assert.equal(florist.orchids.potXp(orchid), ordinary.orchids.potXp(orchid) * 1.25);
  assert.equal(florist.orchids.cutXp(orchid), ordinary.orchids.cutXp(orchid) * 1.25);
  assert.equal(classGatheringRate('wildlife_rescuer', 'hunter'), 1.75);
  assert.equal(classGatheringRate('wildlife_rescuer', 'foraging'), 1.5);
});

test('Firefighter has a Diving specialty and starts with an ammo-free rescue hose', () => {
  const game = fresh('firefighter'), target = dummy(game);
  assert.equal(classGatheringRate('firefighter', 'diving'), 1.25);
  assert.equal(classGatheringRate('firefighter', 'fishing'), 1.5);
  assert.equal(game.equipment.ammo, null);
  assert.equal(game.inventory.count('bronze_arrow'), 0);
  game.doPlayerAttack(target);
  assert.equal(professionPoints(game), 1);
  assert.ok(game.effects.some(({ kind }) => kind === 'water_jet'));
});

test('Policeman builds Composure through hits and guarded heavy blows', () => {
  const game = fresh('policeman'), foe = dummy(game);
  game.player.action = { type: 'attack', npc: foe };
  game.doPlayerAttack(foe);
  assert.equal(professionPoints(game), 1);
  game.activateAbility('patrol_guard');
  assert.equal(professionPoints(game), 2, 'the instant guard strike adds one extra Composure');
  game.resolveNpcAttack(foe, { heavy: true });
  assert.equal(professionPoints(game), 4, 'guarding the heavy blow adds two more');
});

test('Delivery Rider trains Melee and spends on Strength while Dancer trains Agility', () => {
  const rider = fresh('delivery_rider'), dancer = fresh('dancer');
  const classes = new Map(classRows().map(([name, stat]) => [name, stat]));
  assert.equal(classes.get('Delivery Rider'), 'Strength');
  assert.equal(classes.get('Tuition Teacher'), 'Intelligence');
  assert.equal(classes.get('Fisher'), 'Dexterity');
  assert.equal(classes.get('Dancer'), 'Dexterity');
  assert.deepEqual(CLASSES.filter((cls) => cls.style === 'dance').map((cls) => cls.id), ['dancer']);
  assert.equal(rider.combatMode(), 'melee');
  assert.equal(ARMOUR_FAMILY.delivery_rider, 'leather');
  const bag = ITEMS[rider.equipment.get('weapon')].equip;
  assert.ok(bag.req.attack && bag.bonuses.strength > 0 && !bag.bonuses.dance && !bag.req.agility);
  assert.ok(canWield('delivery_rider', 'toya') && !canWield('delivery_rider', 'fan'));

  const xp = { ...rider.skills.xp };
  rider.doPlayerAttack(dummy(rider));
  assert.ok(rider.skills.xp.attack > xp.attack);
  assert.equal(rider.skills.xp.agility, xp.agility);
  rider.spendAllStats();
  assert.equal(rider.attrs.str, rider.statPoints());
  assert.equal(rider.attrs.dex, 0);

  const dancerXp = { ...dancer.skills.xp };
  dancer.doPlayerAttack(dummy(dancer));
  assert.ok(dancer.skills.xp.agility > dancerXp.agility);
  assert.equal(dancer.skills.xp.attack, dancerXp.attack);
  dancer.spendAllStats();
  assert.equal(dancer.attrs.dex, dancer.statPoints());
  assert.equal(dancer.attrs.str, 0);
});

test('old Riders receive matching Melee progress and keep their gear investment', (t) => {
  const old = fresh('delivery_rider');
  old.skills.xp.agility = skillXpForLevel(old.skills, 'agility', 80);
  old.skills.xp.defence = skillXpForLevel(old.skills, 'defence', 75);
  old.attrs = { str: 1, int: 1, dex: 6 };
  old.equipment.set('weapon', 'rune_fan', 'epic');
  old.equipment.set('body', 'golden_dancer_top', 'superior');
  old.equipment.refines.rune_fan = 15;
  old.equipment.enchants.rune_fan = [{ stat: 'pierce', value: 3 }];
  old.equipment.setMastery('rune_fan', 10000);

  const legacy = snapshot(old);
  delete legacy.deliveryRiderMelee;
  const storage = globalThis.localStorage;
  let saved = JSON.stringify(legacy);
  globalThis.localStorage = { getItem: (key) => key === SAVE_KEY ? saved : null, setItem: (_key, value) => { saved = value; } };
  t.after(() => {
    if (storage === undefined) delete globalThis.localStorage;
    else globalThis.localStorage = storage;
  });

  const rider = new Game({ wildTrees: false });
  assert.ok(loadGame(rider));
  assert.equal(rider.combatMode(), 'melee');
  assert.equal(rider.skills.attack, 80);
  assert.equal(rider.skills.agility, 80);
  assert.deepEqual(rider.attrs, { str: 1, int: 1, dex: 0 });
  assert.equal(rider.equipment.get('weapon'), 'rune_toya');
  assert.equal(rider.equipment.qualityIn('weapon'), 'epic');
  assert.equal(rider.equipment.refineLevel('rune_toya'), 15);
  assert.deepEqual(rider.equipment.enchantLines('rune_toya'), [{ stat: 'pierce', value: 3 }]);
  assert.equal(rider.equipment.masteryXp('rune_toya'), 10000);
  assert.equal(ITEMS[rider.equipment.get('body')].equip.family, 'leather');
  assert.equal(rider.equipment.qualityIn('body'), 'superior');
  assert.equal(rider.bank.count('rune_fan'), 1);
  assert.equal(rider.bank.count('golden_dancer_top'), 1);

  rider.attrs.dex = 2;
  assert.ok(saveGame(rider));
  assert.ok(loadGame(rider));
  assert.equal(rider.attrs.dex, 2, 'the one-time migration does not reset future allocations');
  assert.equal(rider.bank.count('rune_fan'), 1);
});

test('Target-bound resources cannot carry to a new foe', () => {
  const bus = { emit() {} };
  const first = { alive: true, hp: 15 }, second = { alive: true, hp: 15 };
  for (const jobClass of ['fisher', 'tailor', 'ns_regular', 'wildlife_rescuer']) {
    const g = { jobClass, tickCount: 1, bus };
    beginProfessionStrike(g, first, null);
    professionHit(g, first);
    professionHit(g, first);
    assert.equal(professionPoints(g), 1, 'second hit of the same swing is ignored');
    assert.equal(professionPoints(g, second), 0, 'Auto Battle cannot use the first foe’s points for the second');
    beginProfessionStrike(g, second, null);
    assert.equal(professionPoints(g), 0);
    professionHit(g, second);
    second.hp = 0;
    assert.equal(professionPoints(g), 0, 'defeated targets lose the resource');
    second.hp = 15;
  }
});

function fishingArena() {
  const game = fresh('fisher');
  const { width, height } = game.world;
  const place = (dx, dy = 0, id = 'goblin') => dummy(game, id, dx, dy);
  const terrain = (isBlocked) => { game.pathCfg = () => ({ width, height, isBlocked }); };
  const distance = ({ x, y }) => Math.max(Math.abs(x - game.player.x), Math.abs(y - game.player.y));
  terrain(() => false);
  return { game, place, terrain, distance };
}

test('a basic casting rod hit splashes and reels nearby foes while gaining one Tension', (t) => {
  const { game, place, distance } = fishingArena();
  const target = place(5), sides = [place(5, 1), place(6), place(6, 1)];
  const fourth = place(7), far = place(5, 3), idleBoss = place(5, -1, 'chilli_crab');
  game.npcs = [target, fourth, far, idleBoss, ...sides];
  for (const foe of [...sides, fourth, far]) foe.target = game.player;
  t.mock.method(Math, 'random', () => 0.8);

  game.doPlayerAttack(target);

  const directDamage = target.maxHp - target.hp;
  assert.ok(directDamage > 0, 'the main target takes a direct hit');
  assert.equal(professionPoints(game, target), 1, 'the splash does not build extra Tension');
  for (const foe of sides) assert.equal(foe.maxHp - foe.hp, Math.max(1, Math.round(directDamage * 0.4)));
  for (const foe of [fourth, far, idleBoss]) {
    assert.equal(foe.hp, foe.maxHp, 'foes beyond the splash cap or radius and idle bosses are left alone');
    assert.equal(foe.moving, false);
  }
  for (const foe of [target, ...sides]) {
    assert.equal(distance(foe.stepTile()), distance(foe) - 1, 'each surviving struck foe reels one step inward');
    assert.ok(foe.knockDX < 0, 'the impact slides towards the caster');
    foe.update(foe.moveDuration);
  }
  const after = distance(target);
  game.tickCount++;
  game.doPlayerAttack(target);
  assert.equal(distance(target.stepTile()), after - 1, 'the next basic attack reels the same foe again');
});

test('Flick Cast deals more damage than a basic casting rod hit to the target and nearby foes', (t) => {
  t.mock.method(Math, 'random', () => 0.8);
  const hit = (useSkill) => {
    const { game, place } = fishingArena();
    game.skills.xp.ranged = skillXpForLevel(game.skills, 'ranged', 60);
    game.equipment.set('weapon', equivalentWeapon('dragon_sword', 'casting_rod'));
    const target = place(5), side = place(5, 1);
    game.npcs = [target, side];
    side.target = game.player;
    game.player.action = { type: 'attack', npc: target };
    if (useSkill) game.activateAbility('flick_cast');
    else game.doPlayerAttack(target);
    return [target.maxHp - target.hp, side.maxHp - side.hp];
  };
  const [basicDirect, basicSplash] = hit(false);
  const [skillDirect, skillSplash] = hit(true);
  assert.ok(skillDirect > basicDirect, 'the skill strengthens the direct hit');
  assert.ok(skillSplash > basicSplash, 'the skill strengthens the splash too');
});

test('the casting rod deals damage with no pull through a wall or on anchored enemies', (t) => {
  const { game, place, terrain } = fishingArena();
  const { x, y } = game.player;
  const blocked = place(5), boss = place(2, 0, 'chilli_crab'), champion = place(2, 1), fixed = place(2, -1);
  champion.makeChampion();
  fixed.def = { ...fixed.def, fixed: true };
  terrain((tx, ty) => tx === x + 3 || tx < x - 3 || tx > x + 8 || Math.abs(ty - y) > 3);
  t.mock.method(Math, 'random', () => 0.8);

  for (const foe of [blocked, boss, champion, fixed]) {
    game.npcs = [foe];
    game.doPlayerAttack(foe);
    assert.ok(foe.hp < foe.maxHp, `${foe.name} still takes damage`);
    assert.equal(foe.moving, false, `${foe.name} cannot be reeled`);
  }
});

test('a Fisher crossbow leaves basic attacks single-target and can still Reel In with Tension', (t) => {
  const { game, place, distance } = fishingArena();
  game.equipment.set('weapon', 'bronze_crossbow');
  const target = place(5), side = place(6);
  game.npcs = [target, side];
  game.player.action = { type: 'attack', npc: target };
  t.mock.method(Math, 'random', () => 0.8);

  game.doPlayerAttack(target);
  game.tickCount++;
  game.doPlayerAttack(target);
  assert.ok(target.hp < target.maxHp);
  assert.equal(target.moving, false, 'the crossbow has no passive pull');
  assert.equal(side.hp, side.maxHp, 'the crossbow has no passive splash');
  assert.equal(professionPoints(game, target), 2);
  game.adrenaline = 100;
  game.activateAbility('reel_in');
  assert.equal(distance(target.stepTile()), distance(target) - 1, 'spending Tension still reels the primary foe');
  assert.equal(side.hp, side.maxHp);
});

test('Delivery Rider movement adds Momentum between attacks against the same foe', () => {
  const g = { jobClass: 'delivery_rider', tickCount: 1, player: { x: 10, y: 10 }, bus: { emit() {} } };
  const npc = {};
  beginProfessionStrike(g, npc, null);
  professionHit(g, npc);
  g.tickCount++; g.player.x++;
  beginProfessionStrike(g, npc, null);
  professionHit(g, npc);
  assert.equal(professionPoints(g), 3);
  g.tickCount += 20;
  tickProfession(g);
  assert.equal(professionPoints(g), 0);
});

test('Civil Servant weapons use the briefcase name and swing with their existing item IDs', () => {
  const starter = starterWeapon('civil_servant');
  assert.equal(starter, 'bronze_clipboard');
  assert.equal(weaponClipId('clipboard'), 'briefcase_swing');
  for (const id of [starter, 'eternal_clipboard', 'sig_sergeant_ketam', 'aworthy_clipboard']) {
    assert.ok(canWield('civil_servant', ITEMS[id].equip.weaponType), id);
  }
  for (const item of Object.values(ITEMS).filter(({ equip }) => equip?.weaponType === 'clipboard')) {
    assert.match(item.name, /briefcase/i);
  }
});

test('Civil Servant gains Resolve when a heavy blow meets a guard', () => {
  const g = fresh('civil_servant'), foe = dummy(g);
  g.activateAbility('service_counter');
  g.resolveNpcAttack(foe, { heavy: true });
  assert.equal(professionPoints(g), 2);
  g.resolveNpcAttack(foe, { heavy: true });
  assert.equal(professionPoints(g), 2, 'no extra Resolve from the same tick');
});

test('saves keep the profession and its gear without saving temporary points', () => {
  const values = new Map();
  globalThis.localStorage = { getItem: (k) => values.get(k), setItem: (k, v) => values.set(k, v), removeItem: (k) => values.delete(k) };
  try {
    const g = fresh('hawker');
    const foe = dummy(g);
    beginProfessionStrike(g, foe, null);
    professionHit(g, foe);
    saveGame(g);
    const restored = new Game({ wildTrees: false });
    assert.ok(loadGame(restored));
    assert.equal(restored.jobClass, 'hawker');
    assert.equal(restored.equipment.get('weapon'), 'bronze_wok');
    assert.equal(professionPoints(restored), 0);
    restored.chooseClass('civil_servant');
    assert.equal(restored.jobClass, 'hawker', 'class still cannot be re-picked');
  } finally { delete globalThis.localStorage; }
});


const liveSignatureSources = (id) => SIG_BOSSES.filter(([boss]) => sigDropsFor(boss).some((drop) => drop.id === id));

test('profession signatures drop for any class and stay available through the Trophy Exchange', () => {
  const item = 'sig_chilli_crab_hawker';
  const [[boss]] = liveSignatureSources(item);
  const g = fresh('hawker'), foe = dummy(g, boss);
  let loot = [];
  g._autoLoot = (items) => { loot = items; };
  const rng = Math.random;
  try {
    Math.random = () => 0.01;
    g.rollDrops(foe);
    assert.ok(loot.some(([id]) => id === item));
    g.jobClass = 'rogue';
    g.rollDrops(foe);
    assert.ok(loot.some(([id]) => id === item));
    assert.ok(sigBarred(g.jobClass, item), 'the off-class weapon can be collected and traded');
  } finally { Math.random = rng; }
  assert.ok(itemSources(item).some((s) => s.signature && s.npcId === boss && s.classId === 'hawker'));
  assert.ok(trophyPool(boss).includes(item));
});

test('every profession has eight signature bosses on the map, from early encounters to endgame', () => {
  // A game's map: the world's spawns and the hunt lairs placed when it starts (regionalHunts.js).
  const bosses = new Set(fresh('rogue').world.npcSpawns.map(({ npcId }) => npcId).filter((id) => getNpc(id).boss));
  for (const { id, weapon } of PROFESSIONS) {
    const gear = Object.values(ITEMS).filter((item) => item.signature?.classId === id);
    const routes = SIG_BOSSES.filter(([boss]) => sigDropsFor(boss).some((drop) => drop.classId === id));
    // Eight, or nine when a starter boss shares its design too (as late-sigs allows).
    assert.ok(routes.length === 8 || (routes.length === 9 && routes.filter(([, level]) => level <= 30).length >= 2), `${id}: ${routes.length}`);
    assert.ok(routes.some(([, level]) => level < 70), id);
    assert.ok(routes.some(([, level]) => level >= ASCENDED_LEVEL), id);
    assert.ok(gear.some(({ signature }) => signature.ascended), id);
    for (const item of gear) {
      const origin = item.signature.boss;
      assert.equal(item.equip.weaponType, weapon, item.id);
      assert.ok(item.signature.passive && item.spec?.signature, item.id);
      assert.ok(authoredSigDropsFor(origin).some((drop) => drop.id === item.id && drop.classId === id), item.id);
      const sources = liveSignatureSources(item.id);
      assert.ok(sources.length, `${item.id} still drops`);
      const listed = itemSources(item.id);
      for (const [boss] of sources) {
        assert.ok(bosses.has(boss), boss);
        assert.ok(listed.some((s) => s.signature && s.npcId === boss && s.chance === SIGNATURE_DROP_CHANCE), item.id);
        assert.ok(trophyPool(boss).includes(item.id), item.id);
      }
    }
  }
});

test('the new starter signatures keep their identity when another class defeats the boss', (t) => {
  const game = fresh('rogue');
  let loot = [];
  game._autoLoot = (drops) => { loot = drops; };
  t.mock.method(Math, 'random', () => 0.01);
  for (const [origin, cls] of [
    ['sergeant_ketam', 'ns_regular'], ['datin_berang', 'firefighter'],
    ['gagak_hawker_boss', 'estate_technician'], ['jago_rooster_king', 'florist'],
    ['kenyalang_ubin', 'wildlife_rescuer'],
  ]) {
    const id = `sig_${origin}_${cls}`;
    const [[boss]] = liveSignatureSources(id);
    game.rollDrops(dummy(game, boss));
    assert.ok(loot.some(([item]) => item === id), id);
    assert.equal(ITEMS[id].signature.boss, origin);
    assert.equal(ITEMS[id].signature.classId, cls);
    assert.ok(sigBarred(game.jobClass, id));
  }
});

test('ordinary profession weapons and tackle boxes drop at their tier, while high tiers are crafted', (t) => {
  const { npcSpawns } = buildWorld();
  const monsters = new Set(npcSpawns.map(({ npcId }) => npcId).filter((id) => !getNpc(id).boss));
  const weaponTypes = new Set(PROFESSIONS.map(({ weapon }) => weapon));
  // A region's own gear (the Rhu surf rod) is made from its wildlife's
  // materials and dropped by that wildlife, not by the tiers' monsters and
  // bosses: tests/regional-content.test.mjs checks it.
  const regional = new Set(WILDLIFE.map(({ gear }) => gear).filter(Boolean));
  // Sidegrades (crafted alternatives and the Monsoon bosses' tackle) have sources of their own.
  const weaponsAndBoxes = Object.values(ITEMS).filter((item) => !item.signature && !item.aworthy && !item.bossReward && !item.fieldBase
    && !item.sidegrade && !regional.has(item.id) && (weaponTypes.has(item.equip?.weaponType) || item.equip?.tackleBox));

  for (const { id, highTier } of weaponsAndBoxes) {
    const sources = itemSources(id).filter((s) => s.kind === 'drop' && s.chance > 0);
    if (highTier) {
      // Crafted, and since #1072 also a rare drop from monsters at or above its level.
      const need = Math.max(...Object.values(ITEMS[id].equip.req || { level: 0 }));
      assert.ok(sources.every((s) => s.level >= need), `${id} drops only at its level`);
      assert.ok(CRAFT.some((recipe) => recipe.result === id), `${id} has a crafting recipe`);
      continue;
    }
    assert.ok(sources.some((s) => monsters.has(s.npcId)), `${id} drops from a monster on the map`);
    // All bosses are above the Bronze and Iron tiers (monster gear runs a tier later since #1101).
    if (!/^(bronze|iron)_/.test(id)) assert.ok(sources.some((s) => ALL_BOSS_IDS.includes(s.npcId)), `${id} drops from a boss`);
  }

  const game = fresh('fisher'), monster = dummy(game, 'goblin');
  // (A goblin's tackle box is a tier up from bronze since #1101.)
  const tackle = monster.def.dropTable.find((d) => ITEMS[d.id]?.equip?.tackleBox);
  assert.ok(tackle);
  let loot = [];
  game._autoLoot = (drops) => { loot = drops; };
  monster.def = { ...monster.def, dropTable: [tackle] };
  // A champion is made from the spawn's own stats when it has them (npc.js): give those the same table.
  if (monster._normalMonsterBase) monster._normalMonsterBase = { ...monster._normalMonsterBase, dropTable: [tackle] };
  t.mock.method(Math, 'random', () => 0.8);
  game.rollDrops(monster);
  assert.ok(loot.some(([id]) => id === tackle.id));
  monster.makeChampion();
  game.rollDrops(monster);
  assert.ok(loot.some(([id]) => id === tackle.id), 'the champion uses the same gear table');
});

test('Barbed Hook stacks on each direct hit, refreshes at 30, and expires', () => {
  const { game, place } = fishingArena();
  const target = place(3), splash = place(3, 1);
  game.npcs = [target, splash];
  game.doPlayerAttack(target);
  assert.equal(target.wounds.fisherBleed.length, 1);
  assert.equal(splash.wounds?.fisherBleed, undefined);

  for (let i = 0; i < 30; i++) game._applyPlayerHit(target, 100);
  assert.equal(target.wounds.fisherBleed.length, FISHER_BLEED.stacks);
  for (const stack of target.wounds.fisherBleed) stack.until = game.playMs + 1000;
  const hp = target.hp;
  game._applyPlayerHit(target, 100);
  assert.ok(target.wounds.fisherBleed.every(({ until }) => until === game.playMs + FISHER_BLEED.secs * 1000));
  assert.equal(hp - target.hp, 100 + 30, 'all 30 active stacks tick on the hit');
  game._applyPlayerHit(target, 0);
  assert.equal(target.wounds.fisherBleed.length, FISHER_BLEED.stacks);

  const after = target.hp;
  game.update(FISHER_BLEED.secs * 1000);
  assert.equal(target.hp, after, 'the stacks expire without another tick');
  assert.equal(target.wounds, null);
});

test('Barber shears travel points-first and land with a piercing impact', () => {
  const weapon = 'barber_shears', clip = weaponClipId(weapon), id = starterWeapon('barber');
  const frame = (u) => sampleHeroClip(clip, u, { jobClass: 'barber', kind: 'combat', weapon });
  const tip = (u) => {
    const motion = heldMotion(id, { jobClass: 'barber', anim: frame(u) });
    return heldArtPoint(id, Math.sin(motion.turn) * motion.length, Math.cos(motion.turn) * motion.length, motion.angle, .93, .04);
  };
  const wind = tip(.27), strike = tip(frame(0).hits[0]);
  assert.ok(strike[0] > wind[0] + 8, 'the points drive out in front');
  assert.ok(Math.abs(strike[1] - wind[1]) < .1, 'the points stay at the same height through the thrust');
  assert.equal(frame(0).trail.kind, 'line');
  assert.equal(impactKind(weapon), 'pierce');

  const game = fresh('barber'), foe = dummy(game, 'goblin', 2);
  game.npcs = [foe];
  game.doPlayerAttack(foe);
  assert.ok(game.effects.some((effect) => effect.type === 'slash' && effect.thrust && Math.abs(effect.ang) < .01));
});

test('ordinary profession attacks still use their own projectiles and poses', (t) => {
  const g = fresh('tuition_teacher'), enemy = dummy(g, 'goblin', 3);
  g.npcs = [enemy];
  t.mock.method(g, '_critHit', (dmg) => ({ dmg: Math.max(1, dmg), crit: false }));
  g.doPlayerAttack(enemy);
  const shot = g.effects.find((e) => e.type === 'projectile');
  assert.equal(shot?.kind, 'marking_pen');
  assert.ok(!shot.ability && !shot.crit);
  assert.ok(shot.contact > 0);
  assert.equal(heroAnimFrame(g, 1000).id, 'workbook_cast');
});

test('profession skills deal damage immediately and play the named follow-through, including the Fisher’s hook', () => {
  for (const [cls, ability, pose, shot] of [
    ['fisher', 'reel_in', 'rod_reel', 'rod_hook'], ['tailor', 'running_stitch', 'spool_stitch', 'sewing_needle'],
    ['tuition_teacher', 'worked_example', 'workbook_example', 'quiz_paper'],
    ['tuition_teacher', 'full_marks', 'workbook_marks', 'quiz_paper'],
    ['tailor', 'seam_ripper', 'spool_rip', 'sewing_needle'],
  ]) {
    const g = fresh(cls), enemy = dummy(g, 'goblin', 3);
    g.npcs = [enemy];
    g.skills.combatLevel = () => 60;
    g.adrenaline = 100;
    g.player.action = { type: 'attack', npc: enemy };
    const serial = g.player.attackSerial;
    g.activateAbility(ability);
    release(g);
    assert.ok(g.abilityCd[ability] > 0 && enemy.hp < enemy.maxHp, ability);
    assert.deepEqual(g.effects.filter(e => e.type === 'projectile').map(e => e.kind), [shot], ability);
    assert.equal(g.player.attackSerial, serial + 1, ability);
    assert.equal(heroAnimFrame(g, 1000).id, pose, ability);
  }
});

test('at three Revision, Pop Quiz damages a second foe immediately and sends a paper on from the first', (t) => {
  for (const points of [2, 3]) {
    const game = fresh('tuition_teacher'), target = dummy(game, 'goblin', 3), side = dummy(game, 'goblin', 3, 1);
    game.npcs = [target, side];
    side.target = game.player;
    game.player.action = { type: 'attack', npc: target };
    // Isolate the extra Revision hit from the spell's own area damage.
    t.mock.method(game, '_spellSplash', () => 0);
    game.professionCombat = { points, until: game.tickCount + 4 };
    game.activateAbility('pop_quiz');
    release(game);
    assert.ok(target.hp < target.maxHp);
    assert.equal(side.hp < side.maxHp, points >= 3);
    const papers = game.effects.filter(e => e.kind === 'quiz_paper');
    assert.equal(papers.length, points >= 3 ? 2 : 1);
    assert.ok(papers[0].fromCaster);
    if (points >= 3) {
      const [first, second] = papers;
      assert.ok(!second.fromCaster);
      assert.equal(second.follows, first);
      assert.equal(second.x, first.ex);
      assert.equal(second.ex, side.renderCenter().x);
      assert.equal(second.shotDelay, first.maxLife - first.contact);
    }
  }
});
