// Class skills have an offensive effect in every slot, and a rotation with
// skills should outdamage basic attacks over a sustained fight.
import './seed.mjs';   // seeded Math.random: no test fails on an unlucky roll
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { Game, SHORTBOW_ARROWS, SHORTBOW_ARROW_DMG } from '../src/game/game.js';
import { PROFESSION_BY_ID } from '../src/data/professions.js';
import { NPC } from '../src/game/npc.js';
import { clearSave } from '../src/game/save.js';
import { ABILITIES, ABILITY_BY_ID, abilitiesFor, CLASS_TECHNIQUES, SUNDER_TICKS } from '../src/data/abilities.js';
import { abilityTiming } from '../src/game/skillTiming.js';
import { autoAttackPower } from '../src/game/attackPace.js';
import { canDualWield } from '../src/game/equipment.js';
import { CLASSES, starterWeapon } from '../src/data/classes.js';
import { ELEMENTS, spellsFor } from '../src/data/magic.js';
import { skillXpForLevel } from '../src/data/xp.js';
import { activeStrikeDamage, expectedCritMultiplier, hitRollMin, OFFHAND_SHARE, rollGuaranteed,
  rollHit, scaleSkillRoll, skillDamageBoost, ultimateHitScale } from '../src/game/combat.js';
import { setupClass, dummyDps, pickTargets } from '../tools/balance/classlab.mjs';
import { fakeStorage } from '../tools/balance/common.mjs';
import { TICK_MS } from '../src/config.js';

// Skill cooldowns run on the frame clock and scale with Haste (#1205).
const cdTicks = (g, id) => g.abilityTiming(ABILITY_BY_ID[id]).cdMs / TICK_MS;
const tick = (g) => { g.tickCount++; g._tickCombatResources(); g._advanceSkillClocks(TICK_MS); };

// Authored cooldowns before the two global reductions, including custom skills.
const PREVIOUS_BY_KEY = { Z: 2, X: 15, C: 19, V: 60, B: 24 };
const PREVIOUS_OVERRIDES = {
  crack: 3, brace: 6, parry: 9, grog: 22, lay_on_hands: 30, hold_fast: 11, earthshaker: 3,
  unbreakable: 11, victory_rush: 22, set_spear: 8, adrenaline_rush: 16, meditate: 22,
  stand_firm: 11, deflecting_palms: 9, dive_roll: 15, hex: 3, soul_siphon: 11,
  sanctuary: 11, rekindle: 22, wok_lid: 9, steady_footing: 11, double_lining: 11,
  wet_weather_gear: 11, service_counter: 9, patrol_guard: 10, take_shelter: 12,
  protective_gear: 11, safety_check: 10, brake_check: 10, cape_flick: 11, field_gloves: 10,
  sponsored_content: 11, diversify: 10, viewing_by_appointment: 10, out_of_office: 11,
  pivot: 11, protein_shake: 11,
};
const previousCd = (a) => PREVIOUS_OVERRIDES[a.id] ?? PREVIOUS_BY_KEY[a.key];

test('first skills have a 4s cooldown and other active skills retain the global reductions', () => {
  const expectedByAuthoredCd = {
    6: 4, 8: 5, 9: 5, 10: 6, 11: 7, 12: 8,
    15: 9, 16: 10, 19: 11, 22: 14, 24: 14, 30: 18, 60: 36,
  };
  for (const a of ABILITIES) {
    if (a.kind === 'passive') {
      assert.equal(a.key, 'B');
      assert.equal(a.cd, 0, a.id);
      assert.equal(a.cost, 0, a.id);
      continue;
    }
    if (a.key === 'Z') {
      assert.equal(a.cd * TICK_MS, 4000, a.id);
      if (a.kind === 'attack') {
        assert.equal(activeStrikeDamage(60, { ability: a }), 230, a.id);
        assert.equal(scaleSkillRoll(30, a), 100, a.id);
      } else assert.equal(a.id, 'aimed_shot');
      continue;
    }
    const original = previousCd(a);
    const previous = original - Math.max(1, Math.round(original / 5));
    assert.equal(a.cd, expectedByAuthoredCd[original], a.id);
    assert.ok(a.cd < previous, a.id);
    if (a.key === 'B') assert.equal(a.cost, 100, `${a.id} spends the whole bar`);
  }
});

test('every active ultimate and every non-magic class skill is instant, even without haste', () => {
  for (const ab of Object.values(ABILITY_BY_ID)) {
    const cast = ab.mode === 'magic' && ab.kind === 'attack' && ab.key === 'X';
    assert.equal(abilityTiming(ab).castMs, cast ? 450 : 0, ab.id);
    assert.equal(abilityTiming(ab, 100).castMs, cast ? 300 : 0, ab.id);
    if (ab.key === 'Z') assert.equal(abilityTiming(ab, 100).cdMs, 4000, ab.id);
  }
});

/** Does this skill deal or add damage? */
const offensive = (a) => (a.kind === 'attack' && (a.dmgMul || a.hits)) || !!a.strike || !!a.counter
  || !!(a.buff && (a.buff.dmg || a.buff.thorns || a.buff.pierce || a.buff.mirror));

test('every class has an offensive part in every slot: strikes on buffs, strike-back on guards', () => {
  for (const c of CLASSES) {
    const set = abilitiesFor(c.style, c.id).filter((a) => a.key !== 'V');
    assert.deepEqual(set.map((a) => a.key), ['Z', 'X', 'C', 'B'], `${c.name}: four skills`);
    for (const a of set) {
      if (a.kind === 'passive') assert.ok(a.ride?.speed > 1, a.id);
      else assert.ok(offensive(a), `${c.name}: ${a.name} (${a.key}) has an offensive edge`);
    }
    // Both ranged damage buffs empower subsequent attacks with no opener.
    const x = set.find((a) => a.key === 'X');
    if (c.id === 'ninja') { assert.ok(x.buff.mirror && !x.strike); continue; }
    if (c.id === 'ranger') { assert.ok(!x.strike, 'the Ranger\'s Steady Aim is a buff, no strike'); continue; }
    if (PROFESSION_BY_ID[c.id]) {
      assert.ok(x.kind === 'attack' && x.instant && x.professionSpend > 0, `${c.name}: ${x.name} strikes and spends the class resource`);
    } else assert.ok(x.strike && (x.strike.dmgMul || x.strike.hits), `${c.name}: ${x.name} strikes`);
  }
  for (const a of ABILITIES.filter((x) => x.kind === 'guard')) {
    assert.ok(a.counter > 0 || a.strike, `${a.id} counters or strikes immediately`);
  }
});

test('direct skills exceed one basic main-hand hit even before crits and other effects', () => {
  const minimum = { Z: 1.45, X: 1.5, C: 1.25, B: 2.8 };
  for (const a of ABILITIES) {
    const strike = a.kind === 'attack' ? a : a.strike;
    if (!strike) continue;
    const hits = a.mode === 'magic' ? 1 : strike.hits || 1;
    assert.ok(strike.dmgMul * hits + 1e-9 >= minimum[a.key], `${a.id} has a stronger base strike`);
    // Descriptions are plain words since #1027; the skill bar's detail line shows
    // the multiplier (ui.js skillStrikeDetails). One that still names one names the real one.
    assert.ok(!/\d(\.\d+)?x\b/.test(a.desc) || a.desc.includes(`${strike.dmgMul}x`), `${a.id} names no stale damage per hit`);
  }
});

test('every class’s direct skills beat a max basic roll even at minimum damage', (t) => {
  t.mock.method(Math, 'random', () => 0);
  for (const { id, style } of CLASSES) {
    for (const ab of abilitiesFor(style, id)) {
      const strike = ab.kind === 'attack' ? ab : ab.strike;
      if (!strike) continue;
      const hits = style === 'magic' ? 1 : strike.hits || 1;
      const chaos = style === 'magic' ? ELEMENTS.chaos.chaos : null;
      for (const basic of [1, 20, 5000]) {
        const max = Math.max(1, Math.round(basic * strike.dmgMul));
        const raw = strike.guaranteed ? rollGuaranteed(max) : rollHit(max);
        const lowest = Math.max(1, Math.round(raw * (chaos?.min ?? 1)));
        const boost = skillDamageBoost(max, basic, hits, strike.guaranteed, chaos);
        assert.ok((lowest + boost) * hits > basic * (chaos?.max ?? 1), `${id}/${ab.id} at ${basic} base damage`);
      }
    }
  }
});

test('the active hit bonus applies after the damage floor and applies once to a combined hit', () => {
  const ability = ABILITY_BY_ID.heroic_strike;
  const spec = { signature: true };
  const minimum = Math.ceil(100 / 2) + skillDamageBoost(100, 100, 1, true);
  assert.equal(minimum, 101);
  assert.equal(ability.postRollMult, 4.5);
  assert.equal(activeStrikeDamage(minimum, { ability }), 116 * 4.5);
  assert.equal(activeStrikeDamage(minimum, { spec }), 116);
  assert.equal(activeStrikeDamage(minimum, { ability, spec }), 116 * 4.5);
  const first = ABILITY_BY_ID.riposte;
  assert.equal(activeStrikeDamage(minimum, { ability: first, spec }), Math.round(116 * 4 / 1.2));
  assert.equal(activeStrikeDamage(0, { ability: first }), 0);
  assert.equal(scaleSkillRoll(30, ability), 135, 'the off hand gets only the skill multiplier');
  assert.equal(activeStrikeDamage(100, {}), 100, 'an ordinary hit stays at base damage');
  assert.equal(activeStrikeDamage(100, { spec: { dmg: 1.5 } }), 100, 'an ordinary weapon special also stays at base damage');
  assert.equal(activeStrikeDamage(1, { ability }), 9, 'the minimum increase precedes the skill multiplier');
  assert.equal(activeStrikeDamage(0, { ability }), 0);
});

// Compare complete main-target casts at equal stats, empty job meters and
// full enemy life. Use the midpoint of each roll before expected crits.
function castDamage({ id, style, weapon }, skill, extra, chance) {
  const strike = skill.kind === 'attack' ? skill : skill.strike;
  if (!strike) return 0;
  assert.ok(strike.postRollMult > 1, skill.id);
  const magic = style === 'magic', bow = weapon === 'shortbow';
  const arrows = bow ? SHORTBOW_ARROWS : 1;
  const blows = magic ? 1 : ((strike.hits || 1) + extra) * arrows;
  const base = 1000 * (bow ? SHORTBOW_ARROW_DMG : 1);
  const basic = base * autoAttackPower(1);
  const off = canDualWield(starterWeapon(id), id) ? basic * OFFHAND_SHARE : 0;
  const offGap = off ? off - (weapon === 'pistol' ? 1 : hitRollMin(off)) : 0;
  const max = Math.round(base * strike.dmgMul * ultimateHitScale(strike, extra));
  const mean = (max + (strike.guaranteed ? Math.ceil(max / 2) : hitRollMin(max))) / 2;
  const boost = skillDamageBoost(max, basic * arrows + offGap, blows, strike.guaranteed);
  const hit = activeStrikeDamage(mean + boost, { ability: strike });
  const crit = expectedCritMultiplier(strike.crit ? Math.max(1, chance) : chance);
  const second = off ? scaleSkillRoll((off + hitRollMin(off)) / 2, strike) * expectedCritMultiplier(chance) : 0;
  return hit * crit * (magic ? 1 + extra : blows) + second;
}

test('every class has its strongest direct burst on B or, for permanent rides, X', () => {
  for (const cls of CLASSES) {
    const skills = [...abilitiesFor(cls.style, cls.id), CLASS_TECHNIQUES[cls.id]];
    const ultimate = skills.find(s => s.key === 'B');
    if (cls.id === 'ranger') {
      assert.equal(ultimate.id, 'deadeye');
      assert.equal(ultimate.buff.crit, 1);
      for (const skill of skills.filter(s => s !== ultimate && s.buff)) {
        assert.ok(ultimate.buff.dmg > (skill.buff.dmg || 0), skill.id);
        assert.ok(ultimate.buff.crit > (skill.buff.crit || 0), skill.id);
      }
      continue;
    }
    const ride = ['bus_captain', 'delivery_rider', 'grab_driver'].includes(cls.id);
    assert.equal(ultimate.kind === 'passive', ride, cls.id);
    const finisher = ride ? skills.find(s => s.key === 'X') : ultimate;
    for (const extra of [0, 4]) for (const chance of [0, 1.5]) {
      const burst = castDamage(cls, finisher, extra, chance);
      for (const other of skills) {
        if (other === finisher) continue;
        const damage = castDamage(cls, other, extra, chance);
        assert.ok(burst > damage, `${cls.id} at +${extra} attacks, ${chance * 100}% crit: ${finisher.id} ${burst} vs ${other.id} ${damage}`);
      }
    }
  }
});

function mk(cls) {
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start(); g.chooseClass(cls);
  g.ui = new Proxy({}, { get: () => () => {} });
  g.msg = () => {};
  const t = new NPC('goblin', g.player.x + 1, g.player.y, 0, {});
  t.hp = t.maxHp = 999999; t.def = { ...t.def, aggressive: false, maxHit: 0 };
  g.npcs = [t]; g.adrenaline = 100;
  return { g, t };
}

test('first active skills recover at 4000ms between ticks while finishers and healing keep their timings', () => {
  const { g, t } = mk('fisher');
  g.attackNpc(t, { swingNow: false });
  g.player.attackCooldown = 99;
  g.activateAbility('flick_cast');
  assert.ok(t.hp < t.maxHp, 'the basic hits immediately');
  assert.equal(g.armedAbility, null);
  assert.equal(g.abilityCd.flick_cast, cdTicks(g, 'flick_cast'));
  assert.equal(g.abilityDuration.flick_cast, 4000);
  g._advanceSkillClocks(3999);
  assert.ok(g.abilityCd.flick_cast > 0);
  g._advanceSkillClocks(1);
  assert.ok(!g.abilityCd.flick_cast);

  const hp = t.hp;
  g.activateAbility('reel_in');
  assert.ok(t.hp < hp, 'instant skill deals damage now');
  const reel = cdTicks(g, 'reel_in');
  assert.equal(g.abilityCd.reel_in, reel);
  for (let i = 0; i < Math.ceil(reel) - 1; i++) tick(g);
  assert.ok(g.abilityCd.reel_in > 0 && g.abilityCd.reel_in <= 1);
  const remaining = t.hp;
  g.adrenaline = 100;
  g.activateAbility('reel_in');
  assert.equal(t.hp, remaining, 'cannot cast while the last tick remains');
  tick(g);
  g.activateAbility('reel_in');
  assert.ok(t.hp < remaining, 'can cast again after the last tick');

  g.player.hp = Math.floor(g.maxHp() / 2);
  g.activateAbility('second_wind');
  assert.equal(g.abilityCd.second_wind, cdTicks(g, 'second_wind'));
});

test('Auto Battle leaves a queued manual ability alone until it fires on the first ready tick', () => {
  const { g, t } = mk('fisher');
  g.attackNpc(t);
  g.autoCfg.abilities = true;
  g.abilityCd.flick_cast = 2;
  g.activateAbilityKey('z');
  assert.equal(g.queuedAbility?.id, 'flick_cast');
  assert.equal(g._autoAbility(() => true), false);
  g._autoSkills(t);
  assert.equal(g.queuedAbility?.id, 'flick_cast');
  assert.equal(g.armedAbility, null);

  const hp = t.hp;
  tick(g);
  assert.equal(t.hp, hp);
  assert.equal(g.armedAbility, null);
  tick(g);
  assert.equal(g.queuedAbility, null);
  assert.ok(t.hp < hp);
  assert.equal(g.armedAbility, null);
  assert.equal(g._takeAbility(t), null, 'the next attack cannot repeat the cast');
  assert.equal(g.abilityCd.flick_cast, cdTicks(g, 'flick_cast'));
});

test('a buffered guard starts at full duration and stops showing as active when it ends', () => {
  const { g } = mk('swordsman');
  const parry = ABILITY_BY_ID.parry;
  g.abilityCd.parry = 1;
  g.requestAbility(parry);
  assert.equal(g.abilityActive(parry.id), false);
  tick(g);
  assert.equal(g.braceTicks, parry.guardTicks);
  assert.equal(g.abilityActive(parry.id), true);
  for (let i = 0; i < parry.guardTicks; i++) {
    g.tickCount++;
    g._tickCombatResources();
  }
  assert.ok(g.abilityCd.parry > 0);
  assert.equal(g.abilityActive(parry.id), false);
});

test('both threshold and free buffs strike immediately when in reach', () => {
  // Knight: Shield Wall bashes the foe straight away (and stuns it), then the buff runs.
  const k = mk('knight');
  k.g.attackNpc(k.t); k.g.player.attackCooldown = 99;
  const hp0k = k.t.hp;
  k.g.activateAbility('shield_wall');
  assert.ok(k.t.hp < hp0k, 'Shield Wall hit the foe at once');
  assert.equal(k.g.buffMod('thorns'), 0.58, 'and its thorns are up');
  assert.ok(k.g.abilityCd.shield_wall > 0 && k.g.adrenaline === 100, 'free (the old bar mk() filled is untouched: no adrenaline since #929) and on cooldown');
  // Vanish applies its guaranteed critical during activation.
  const r = mk('rogue');
  r.g.attackNpc(r.t, { swingNow: false }); r.g.player.attackCooldown = 99;
  const hp0 = r.t.hp;
  r.g.activateAbility('vanish');
  assert.ok(r.t.hp < hp0);
  assert.ok(r.g.effects.some(e => e.type === 'hitsplat' && e.entity === r.t && e.critX > 1));
  assert.equal(r.g._offensiveMods(r.t, 'melee').ability, null, 'only once');
});

test('riders: a bleed, an armour break, and guards and thorny buffs strike back', () => {
  // Berserker's Great Cleave leaves a sure bleed.
  const b = mk('berserker');
  b.g.activateAbility('axe_cleave');
  b.g.player.attackCooldown = 0; b.g.doPlayerAttack(b.t);
  assert.ok(b.t.wounds?.bleed?.length >= 1, 'the foe is bleeding');
  // Dragonbane cracks armour: more damage from you for SUNDER_TICKS ticks.
  const k = mk('knight');
  k.g.abilityUnlocked = () => true;
  const base = k.g._offensiveMods(k.t, 'melee').dmgM;
  k.g.activateAbility('dragonbane');
  k.g.player.attackCooldown = 0; k.g.doPlayerAttack(k.t);
  assert.ok(k.t.sunderUntil === k.g.tickCount + SUNDER_TICKS && k.t.sunder === 0.15, 'armour broken');
  assert.ok(Math.abs(k.g._offensiveMods(k.t, 'melee').dmgM / base - 1.15) < 1e-9, '+15% damage while it lasts');
  k.g.tickCount += SUNDER_TICKS + 1;
  assert.ok(Math.abs(k.g._offensiveMods(k.t, 'melee').dmgM / base - 1) < 1e-9, 'and it wears off');
  // Parry halves the blow and cuts back 60% of it as it came.
  const s = mk('swordsman');
  const foe = s.t; foe.def = { ...foe.def, maxHit: 200 }; foe.maxHp = foe.hp = 999999;
  s.g.player.hp = s.g.maxHp(); s.g.skills.xp.defence = 0;
  s.g.activateAbility('parry');
  let back = 0;
  for (let i = 0; i < 30 && back === 0; i++) { s.g.player.hp = s.g.maxHp(); s.g.resolveNpcAttack(foe, { heavy: true }); back = 999999 - foe.hp; }
  assert.ok(back > 0, `Parry struck back (${back})`);
  // Mana Shield shocks attackers too.
  const w = mk('wizard');
  w.t.def = { ...w.t.def, maxHit: 200 };
  w.g.activateAbility('mana_shield');
  assert.equal(w.g.buffMod('thorns'), 0.52);
  for (let i = 0; i < 30 && w.t.hp === 999999; i++) { w.g.player.hp = w.g.maxHp(); w.g.resolveNpcAttack(w.t, { heavy: true }); }
  assert.ok(w.t.hp < 999999, 'Mana Shield shocked the attacker');
});

// Every skill's buff runs alongside the others since #929 (before, a class buff
// replaced the last), and auto battle puts each back up once it has run out.
test('auto battle: guards still answer a telegraphed blow; a short defensive buff runs alongside the threshold buff', () => {
  const k = mk('knight');
  k.g.autoCfg.abilities = true; k.g.abilityUnlocked = () => true;
  k.g.attackNpc(k.t);
  k.g.autoBattle = true;
  k.g.activateAbility('shield_wall');
  k.t.target = k.g.player; k.t.windup = 2;
  k.g._autoSkills(k.t);
  assert.ok(k.g.braceTicks > 0 && k.g.abilityCd.hold_fast > 0, 'Hold Fast against the wind-up, Shield Wall or not');
  assert.ok(k.g.abilityActive('shield_wall'), 'the guard leaves the buff alone');
  // Berserker: Blood Frenzy (a defensive buff) goes up beside Berserk Rage, healthy or not...
  const b = mk('berserker');
  b.g.autoCfg.abilities = true; b.g.abilityUnlocked = () => true;
  b.g.attackNpc(b.t);
  b.g.autoBattle = true;
  b.g.activateAbility('berserk_rage');
  b.t.target = b.g.player; b.t.windup = 2;
  b.g._autoSkills(b.t);
  // Auto Battle may open with the cast of an ultimate (#1205), and no later
  // skill interrupts a cast. Let it release, then take the next turn.
  if (b.g.casting) {
    b.g._advanceSkillClocks(b.g.casting.remaining);
    b.g._autoSkills(b.t);
  }
  assert.ok(b.g.abilityActive('berserk_rage'), 'the rage keeps running');
  assert.ok(b.g.abilityActive('blood_frenzy'), 'and the lifesteal buff runs beside it');
  // ...and once it runs out, it goes back up as soon as it is ready.
  b.g.tickCount = b.g.stackBuffs.blood_frenzy.until;
  b.g.abilityCd.blood_frenzy = 0;
  b.g._autoSkills(b.t);
  assert.ok(b.g.abilityActive('blood_frenzy'), 'put back up when it ran out');
  assert.ok(b.g.abilityActive('berserk_rage'), 'the rage still running beside it');
});

test('using skills deals more damage than basic attacks alone across combat styles', () => {
  const level = 100, ticks = 150;
  const [meleeTarget, rangedTarget, magicTarget] = pickTargets(level);
  for (const [cls, target] of [
    ['corsair', meleeTarget], ['swordsman', meleeTarget], ['dancer', meleeTarget],
    ['ninja', rangedTarget], ['ranger', rangedTarget], ['fisher', rangedTarget],
    ['wizard', magicTarget], ['tuition_teacher', magicTarget],
  ]) {
    const dps = (abilities) => {
      const game = setupClass(cls, level);
      game.autoCfg.abilities = abilities;
      return dummyDps(cls, level, [target], [[1, 0]], ticks, { game, boss: true });
    };
    const basic = dps(false), rotation = dps(true);
    assert.ok(rotation > basic, `${cls}: ${rotation.toFixed(1)} DPS with skills vs ${basic.toFixed(1)} basic DPS`);
  }
});

test('minimum skill rolls win through the live attack paths, including an Archer’s last arrow', (context) => {
  const chaosSpell = spellsFor('wizard').find((spell) => spell.element === 'chaos');
  for (const [cls, id] of [['corsair', 'cutlass_flurry'], ['archer', 'arrow_rain'], ['wizard', 'elemental_bolt'], ['dancer', 'crack']]) {
    const damage = (useSkill) => {
      const { g, t: foe } = mk(cls);
      if (cls === 'archer') {
        g.inventory.clear();
        g.equipment.setAmmo('bronze_arrow', 1);   // the last arrow, loaded (bows fire from the ammo slot)
        g._spendArrow = () => g.equipment.changeAmmo(-1);
      } else if (cls === 'wizard') {
        g.player.spell = chaosSpell.id;
        g.skills.xp.magic = skillXpForLevel(g.skills, 'magic', chaosSpell.level);
        g._hasRunes = () => true;
        g._consumeRunes = () => {};
      }
      g.abilityUnlocked = () => true;
      g._critHit = (dmg) => ({ dmg, crit: false });
      let total = 0;
      g._applyPlayerHit = (npc, dmg) => { if (npc === foe) total += dmg; };
      g.player.setAction({ type: 'attack', npc: foe });
      const random = context.mock.method(Math, 'random', () => useSkill ? 0 : .999999);
      try {
        if (useSkill) {
          g.activateAbility(id);
          assert.equal(g.casting, null, 'first skills and ultimates release without a cast');
        } else g.doPlayerAttack(foe);
      } finally {
        random.mock.restore();
      }
      return total;
    };
    const basic = damage(false), skill = damage(true);
    assert.ok(basic > 0 && skill > basic, `${id}: ${skill} minimum skill damage vs ${basic} maximum basic damage`);
  }
});
