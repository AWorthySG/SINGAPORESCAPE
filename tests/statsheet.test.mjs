// The Stats tab (src/game/statsheet.js): its numbers must be the ones combat
// really uses. Where the game has a function for a stat the sheet calls it;
// where the attack code works a number out inline (the max hit after every
// damage bonus, the crit chance), these tests make a real attack and catch the
// values it used, so the sheet can't quietly drift from the combat code.
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { Game } from '../src/game/game.js';
import { clearSave } from '../src/game/save.js';
import { COMBAT_BEAT_MS } from '../src/config.js';
import { AUTO_RECOVERY_BEATS, pacedAttackBeats } from '../src/game/attackPace.js';
import { xpForLevel } from '../src/data/xp.js';
import { extraStrikeBonus, rollExtraStrikes } from '../src/data/perks.js';
import { currentDps } from '../src/game/gearscore.js';
import { GLYPH_FX, glyphPower } from '../src/data/enchanting.js';
import { enchantValue } from '../src/game/mastery.js';
import { statSheet, maxHitNow, critNow, damageMult, speedNow, currentSpell, hitRateNow, dpsNow } from '../src/game/statsheet.js';
import { NPC } from '../src/game/npc.js';
import { statsPanelHTML } from '../src/ui/statspanel.js';
import { UI } from '../src/ui/ui.js';

function fakeStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}

function newGame(style, classId) {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const g = new Game();
  g.start();
  if (classId) g.chooseClass(classId); else g.chooseStartingStyle(style);
  return g;
}

/** A monster with life to spare, so one attack can't kill it. */
function dummy(g, pick = (n) => !n.def.boss && !n.champion) {
  const npc = g.npcs.find((n) => n.alive && n.attackable && !n.ally && pick(n));
  npc.hp = npc.maxHp = 1e9;
  return npc;
}

/** Make one real attack with every roll at its top (so each blow hits its max
 *  and nothing random like a crit, an extra strike or poison fires), catching
 *  each blow's damage before crits and the crit chance the attack used. */
function attackOnce(g, npc) {
  const pre = [], landed = [];
  const crit = g._critHit, apply = g._applyPlayerHit;
  g._critHit = function (dmg, critCh) { pre.push({ dmg, critCh }); return crit.call(this, dmg, critCh); };
  g._applyPlayerHit = function (n, dmg, opts) { if (n === npc) landed.push(dmg); return apply.call(this, n, dmg, opts); };
  const rnd = Math.random;
  Math.random = () => 0.9999999;
  try { g.doPlayerAttack(npc); } finally { Math.random = rnd; delete g._critHit; delete g._applyPlayerHit; }
  return { pre, landed };
}

/** Pile on bonuses from every kind of source, so the comparison isn't trivial. */
function buffUp(g) {
  for (const s of ['attack', 'ranged', 'magic', 'agility', 'prayer', 'hitpoints', 'crafting', 'mining', 'woodcutting', 'firemaking', 'hunter', 'cooking', 'smithing'])
    g.skills.addXp(s, 3_000_000);
  g.attrs.str = 4; g.attrs.dex = 3; g.attrs.int = 2;
  g.potions.super_strength = 60000;
  g.potions.super_attack = 60000;
  g.prayerPoints = g.maxPrayer();
  g.activePrayers.add('superhuman');
  g.activePrayers.add('reflexes');
  g.buff = { id: 'test', name: 'Test buff', dmg: 0.2, crit: 0.05, haste: 30, until: g.tickCount + 100 };
}

for (const style of ['melee', 'ranged', 'magic']) {
  test(`stat sheet max hit and crit chance match a real ${style} attack`, () => {
    const g = newGame(style);
    buffUp(g);
    for (const npc of [dummy(g), dummy(g, (n) => n.def.boss)].filter(Boolean)) {
      const want = maxHitNow(g, { npc });
      const { pre, landed } = attackOnce(g, npc);
      assert.ok(pre.length >= 1, 'the attack landed');
      // A dual wielder's off-hand rolls its own crit too: its blow comes last.
      const main = want.off ? pre.slice(0, -1) : pre;
      for (const p of main) assert.equal(p.dmg, want.max, `${style} max hit vs ${npc.def.name || npc.npcId}`);
      assert.equal(main.length, want.arrows, 'one blow per arrow of the spread');
      assert.ok(Math.abs(pre[0].critCh - critNow(g).total) < 1e-12, `${style} crit chance`);
      if (want.off) assert.equal(landed[landed.length - 1], want.off, 'the off-hand blow');
    }
  });
}

test('extra strikes combine all sources before making at most one fractional roll', () => {
  for (const [perk, pct, hits] of [[0, 0, 0], [0.7, 30, 1], [3.9, 10, 4], [0, 400, 4]]) {
    assert.equal(rollExtraStrikes(extraStrikeBonus(perk, pct), () => assert.fail('no remainder')), hits);
  }
  let calls = 0;
  const bonus = extraStrikeBonus(3.75, 75);
  assert.equal(rollExtraStrikes(bonus, () => { calls++; return 0.4999; }), 5);
  assert.equal(calls, 1);
  assert.equal(rollExtraStrikes(bonus, () => 0.5), 4);
  assert.equal(rollExtraStrikes(extraStrikeBonus(0, 99.9), () => 0.999), 0);
});

test('400% adds four main attacks, keeping the shortbow spread and a single off-hand blow', () => {
  for (const [style, main, off] of [['melee', 5, 1], ['ranged', 15, 0], ['dance', 5, 0]]) {
    const g = style === 'dance' ? newGame(null, 'dancer') : newGame(style);
    g.equipment.extra = () => ({ extra: 400 });
    const rate = hitRateNow(g);
    assert.equal(rate.main, main, style);
    assert.equal(rate.off, off, style);
    assert.equal(attackOnce(g, dummy(g)).landed.length, main + off, style);
  }
});

test('450% repeats spell damage four times on a failed remainder roll and charges runes once', () => {
  const g = newGame('magic'), npc = dummy(g);
  let casts = 0;
  g._hasRunes = () => true;
  g._consumeRunes = () => { casts++; };
  const base = currentDps(g);
  g.equipment.extra = () => ({ extra: 450 });
  assert.equal(hitRateNow(g).perSwing, 5.5);
  assert.ok(Math.abs(currentDps(g) / base - 5.5) < 1e-9);
  const row = statSheet(g).sections[0].rows.find(r => r.id === 'extra');
  assert.equal(row.text, '450%');
  assert.match(row.label, /4 guaranteed spell echoes.*50% chance/);
  const damage = [], apply = g._damageFoeFromAttack;
  g._damageFoeFromAttack = function (target, d) {
    if (target === npc) damage.push(d);
    return apply.call(this, target, d);
  };
  attackOnce(g, npc);
  assert.equal(casts, 1);
  assert.deepEqual(damage, Array(5).fill(damage[0]));
});

test('stat sheet: dual wielding shows the off-hand blow the attack makes', () => {
  const g = newGame('melee');
  assert.ok(g.equipment.isDualWielding(), 'the melee start kit is two scimitars');
  const npc = dummy(g);
  const want = maxHitNow(g, { npc });
  assert.ok(want.off > 0);
  const { landed } = attackOnce(g, npc);
  assert.deepEqual(landed, [want.max, want.off]);
  // The sheet's row is against no foe in particular, so it leaves out the foe's armour
  // and your pierce (scout leather pierces armour now, which the target above counts).
  assert.ok(statSheet(g).sections[0].rows.some((r) => r.id === 'offhand' && r.text === String(maxHitNow(g).off)));
});

test('stat sheet keeps capped level crit and an off-hand enchant separate', () => {
  const g = newGame('melee');
  const id = g.equipment.get('weapon');
  assert.ok(g.equipment.twinWorn(id));
  g.skills.xp.attack = xpForLevel(300);
  g.equipment.offEnchants[id] = ['crit', 'critDmg', 'pierce'].map((stat) => ({ stat, value: enchantValue(id, stat) }));
  const main = g.equipment.bonuses('main'), off = g.equipment.bonuses('off');
  const rows = statSheet(g).sections[0].rows;
  const at = (id) => rows.find((r) => r.id === id);
  const seen = attackOnce(g, dummy(g)).pre;
  const pct = (v) => `${Math.round(v * 10) / 10}%`;
  assert.equal(at('crit').label, 'Crit chance % (main hand)');
  assert.equal(at('crit').text, pct(seen[0].critCh * 100));
  assert.ok(at('crit').parts.some(([name, value]) => name === 'Fighting level' && value === '+30%'));
  assert.ok(at('crit').parts.some(([name, value]) => name === 'Off-hand total' && value === pct(seen.at(-1).critCh * 100)));
  for (const [id, stat] of [['critdmg', 'critDmg'], ['pierce', 'pierce']]) {
    const text = (v) => `${v ? '+' : ''}${pct(v)}`;
    assert.equal(at(id).text, text(main[stat]));
    assert.ok(at(id).parts.some(([name, value]) => name === 'Off-hand total' && value === text(off[stat])));
  }
});

test('Stats converts each hand’s excess chance once and shows the damage multipliers', () => {
  const g = newGame('melee'), eq = g.equipment;
  const base = eq.bonuses.bind(eq);
  const rest = critNow(g).total * 100 - base('main').crit;
  eq.bonuses = hand => ({ ...base(hand), crit: (hand === 'off' ? 125 : 150) - rest, critDmg: 10 });
  const rows = statSheet(g).sections[0].rows;
  const at = id => rows.find(r => r.id === id);
  assert.equal(at('crit').text, '100%');
  assert.equal(at('critOverflow').text, '+50%');
  assert.ok(at('critOverflow').parts.some(([key, text]) => key === 'Off-hand total' && text === '+25%'));
  assert.equal(at('critdmg').text, '+60%');
  assert.ok(at('critdmg').parts.some(([, text]) => text === '×2.6 / ×4.6'));
  assert.ok(at('critdmg').parts.some(([, text]) => text === '×2.35 / ×4.35'));
  const { main, off, rate } = dpsNow(g);
  const avg = max => (Math.max(1, Math.floor(max / 4)) + max) / 2;
  assert.ok(Math.abs(main - avg(rate.mh.max) * 3.1) < 1e-9);
  assert.ok(Math.abs(off - avg(rate.mh.off) * 2.85) < 1e-9);
});

test('Sunder glyph pierce appears in the stat sheet and the damage preview uses it', () => {
  const g = newGame(null, 'swordsman');
  const npc = dummy(g);
  const before = damageMult(g, 'melee', { npc }).m;
  const id = g.equipment.get('weapon');
  g.enchanting.glyphs[id] = [{ k: 'sunder', t: 6, e: 0 }];
  g.enchanting._fx = null;
  g.buff = { id: 'test', name: 'Pierce buff', pierce: 10, until: g.tickCount + 10 };
  const shown = damageMult(g, 'melee', { npc }).m;
  const actual = g._offensiveMods(npc, 'melee').dmgM;
  assert.ok(shown > before);
  assert.ok(Math.abs(shown - actual) < 1e-12);
  const pierce = statSheet(g).sections[0].rows.find((r) => r.id === 'pierce');
  const glyph = GLYPH_FX.sunder.per * glyphPower(6);
  const sum = g.equipment.bonuses('main').pierce + glyph + 10;
  assert.equal(pierce.text, `+${Math.round(sum * 10) / 10}%`);
  assert.ok(pierce.parts.some(([name, value]) => name === 'Sunder glyphs' && value === `+${glyph}%`));
  assert.ok(pierce.parts.some(([name, value]) => name === 'Class buff' && value === '+10%'));
});

test('stat sheet: a Monk\'s punch and palm strike, Chi included, match real blows', () => {
  const g = newGame(null, 'monk');
  assert.equal(g.equipment.get('shield'), 'bronze_monk_gloves', 'monk gloves in the off-hand');
  buffUp(g);
  const npc = dummy(g);
  g.chi = 6; g.chiAt = g.tickCount;   // some Chi built up
  const want = maxHitNow(g, { npc });
  assert.ok(want.parts.some(([label]) => /^Chi 6\/10/.test(label)), 'the sheet counts the Chi');
  const { landed } = attackOnce(g, npc);
  assert.deepEqual(landed, [want.max, want.off], 'the punch, then the palm strike');
  assert.ok(statSheet(g).sections[1].rows.some((r) => r.id === 'dodge'), 'a Monk sees its dodge chance');
});

test('stat sheet: a Zealot\'s Fervour and a Priest smiting the undead match real spells', async () => {
  const { raceOf } = await import('../src/data/races.js');
  const z = newGame(null, 'zealot');
  buffUp(z);
  z.player.hp = Math.round(z.maxHp() / 2);   // half its life gone: Fervour adds about 15%
  const zn = dummy(z);
  const zw = maxHitNow(z, { npc: zn });
  assert.ok(zw.parts.some(([label]) => /^Fervour/.test(label)), 'the sheet counts the Fervour');
  assert.equal(attackOnce(z, zn).pre[0].dmg, zw.max, 'the Zealot\'s spell');
  const p = newGame(null, 'priest');
  buffUp(p);
  const undead = dummy(p, (n) => !n.def.boss && !n.champion && raceOf(n.def, n.npcId) === 'undead');
  const pw = maxHitNow(p, { npc: undead });
  assert.ok(pw.parts.some(([label]) => /Smiting the unholy/.test(label)), 'the sheet counts the smiting');
  assert.equal(attackOnce(p, undead).pre[0].dmg, pw.max, 'the Priest\'s spell on the undead');
  assert.ok(statSheet(p).sections[0].rows.some((r) => r.id === 'lifesteal' && r.parts.some(([label]) => /Priest/.test(label))), 'its healing spells show as lifesteal');
});

test('stat sheet: Dancer whip max hit matches a real lash', () => {
  const g = newGame(null, 'dancer');
  assert.equal(g.combatMode(), 'dance');
  buffUp(g);
  const npc = dummy(g);
  const want = maxHitNow(g, { npc });
  const { pre } = attackOnce(g, npc);
  assert.equal(pre[0].dmg, want.max);
  assert.ok(Math.abs(pre[0].critCh - critNow(g).total) < 1e-12);
  assert.ok(statSheet(g).sections[1].rows.some((r) => r.id === 'dodge'), 'a Dancer sees their dodge chance');
});

test('stat sheet: attack interval and max life are the game\'s own', () => {
  for (const style of ['melee', 'ranged', 'magic']) {
    const g = newGame(style);
    buffUp(g);
    const sp = speedNow(g);
    assert.equal(sp.beats, g.attackInterval(style === 'magic' ? currentSpell(g) : null));
    assert.equal(sp.secs, sp.beats * COMBAT_BEAT_MS / 1000);
    assert.equal(maxHitNow(g).beats, sp.beats);
    assert.ok(sp.recovery >= AUTO_RECOVERY_BEATS * COMBAT_BEAT_MS / 1000 - 1e-9);
    const sheet = statSheet(g);
    const life = sheet.sections[1].rows.find((r) => r.id === 'maxhp');
    assert.equal(life.text.replace(/,/g, ''), String(g.maxHp()));
  }
});

test('stat sheet: potions, prayers and a class buff change the numbers and show as effects', () => {
  const g = newGame('melee');
  g.skills.addXp('prayer', 3_000_000);
  const before = { max: maxHitNow(g).max, crit: critNow(g).total, gap: speedNow(g).secs };
  g.potions.super_strength = 60000;
  g.potions.super_attack = 60000;
  assert.ok(maxHitNow(g).max > before.max, 'a strength potion raises the max hit');
  assert.ok(critNow(g).total > before.crit, 'an attack potion raises crit chance');
  g.prayerPoints = g.maxPrayer();
  g.togglePrayer('clarity');
  const withPotions = critNow(g).total;
  assert.ok(Math.abs(withPotions - (before.crit + 0.08 + 0.05)) < 1e-9, 'potion and prayer crit add up');
  g.buff = { id: 'test', name: 'Test buff', haste: 50, until: g.tickCount + 10 };
  assert.ok(speedNow(g).secs < before.gap, 'a haste buff shortens the time between attacks');
  const names = statSheet(g).effects.map((e) => e.name);
  for (const n of ['Super strength', 'Super attack', 'Clarity of Thought', 'Test buff']) assert.ok(names.includes(n), n);
  const fx = statSheet(g).effects.find((e) => e.name === 'Super strength');
  assert.equal(fx.left, 60000);
});

test('Stats tab renders headlessly without throwing', () => {
  for (const [style, cls] of [['melee'], ['ranged'], ['magic'], [null, 'dancer']]) {
    const g = newGame(style, cls);
    buffUp(g);
    g.assignSlayerTask();
    const html = statsPanelHTML(statSheet(g), new Set(['crit']));
    for (const s of ['Max hit', 'Crit chance %', 'Max life', 'Movement speed bonus %', 'Active effects', 'Super strength']) assert.ok(html.includes(s), s);
    assert.ok(/data-row="crit"[^>]*open/.test(html), 'an open breakdown stays open');
    assert.ok(!/NaN|undefined/.test(html), 'no broken numbers');
    // The UI's own render, with a stub panel element (no DOM in the tests).
    // The panel's scroll is left alone: reading or setting it laid the page
    // out there and then, mid-tap (the browser keeps it through the redraw).
    let scrollUsed = 0;
    const panel = { classList: { contains: () => false }, get scrollTop() { scrollUsed++; return 120; }, set scrollTop(v) { scrollUsed++; } };
    const el = { innerHTML: '', closest: () => panel, querySelectorAll: () => [] };
    const ui = { game: g, el: { statsPanel: el }, _updateStats() {} };
    UI.prototype.renderStatsPanel.call(ui);
    assert.ok(el.innerHTML.includes('Max hit'));
    assert.equal(scrollUsed, 0);
  }
});

test('Stats highlights canonical values before the detail sections and groups effects by source', () => {
  const g = newGame('melee');
  g.potions.super_strength = 60000;
  g.potions.super_magic = 60000;
  g.activePrayers.add('thick_skin');
  g.braceTicks = 5;
  g.assignSlayerTask();
  const sheet = statSheet(g);
  const html = statsPanelHTML(sheet);
  const visible = html.slice(0, html.indexOf('data-sec="offence"'));
  for (const id of ['maxhit', 'interval', 'maxhp', 'reduce']) {
    const row = sheet.sections.flatMap((section) => section.rows).find((entry) => entry.id === id);
    assert.ok(visible.includes(`data-stat="${id}"`));
    assert.ok(visible.includes(`<dd>${row.text}</dd>`));
  }
  for (const id of ['offence', 'defence', 'utility', 'effects']) {
    assert.ok(html.includes(`data-stats-disclosure="section:${id}">`), 'detail categories start collapsed');
  }
  const sourceGroups = Object.groupBy(sheet.effects, (effect) => effect.kind);
  assert.deepEqual(sourceGroups.consumable.map(({ name }) => name), ['Super strength', 'Super magic']);
  assert.ok(sourceGroups.blessing.some(({ name }) => name === 'Thick Skin'));
  assert.ok(sourceGroups.combat.some(({ name }) => name === 'Brace'));
  assert.ok(sourceGroups.slayer.some(({ name }) => name === 'Slayer task'));
  assert.match(html, /Food &amp; potions[\s\S]*Super strength[\s\S]*1m 00s[\s\S]*Super magic[\s\S]*Inactive · Magic only/);
});

test('region quest perks and the trophy hall are named in the Stats tab, not counted as gear', () => {
  const g = newGame('melee');
  const rows = () => statSheet(g).sections.flatMap((s) => s.rows);
  const gear = (row) => row?.parts.find(([l]) => l === 'Gear')?.[1] ?? null;
  const gear0 = gear(rows().find((r) => r.id === 'atkpct'));
  g.quests.rq_jurong = { ...(g.quests.rq_jurong || {}), state: 'done' };   // its perk: +2% damage
  g.equipment._bonusMemo = null; g._outsideCache = null;
  const dmg = rows().find((r) => r.id === 'atkpct');
  assert.ok(dmg?.parts.some(([l, v]) => l === 'Region quests' && v === '+2%'), JSON.stringify(dmg?.parts));
  assert.equal(gear(dmg), gear0, 'the quest perk is not gear');
  g.home.trophyBoss = () => 5;   // a trophy hall tier's boss damage
  g._outsideCache = null; g.equipment._bonusMemo = null;
  const boss = rows().find((r) => r.id === 'boss');
  assert.ok(boss?.parts.some(([l, v]) => l === 'Trophy hall' && v === '+5%'), JSON.stringify(boss?.parts));
  assert.ok(!boss.parts.some(([l]) => l === 'Gear'), 'no gear line made of the trophy hall');
});

/** Give the player a known speed before recovery. Count each real hit on
 *  the target once and compare that count to the damage numbers. */
function countHits(g, rawPerSec, secs = 10) {
  g.ui = new Proxy({}, { get: () => () => {} });
  const beats = 1000 / (rawPerSec * COMBAT_BEAT_MS);
  g.rawAttackInterval = () => beats;
  g._hasRunes = () => true; g._consumeRunes = () => {};
  const t = new NPC('goblin', g.player.x + 1, g.player.y, 0, {});
  t.maxHp = t.hp = 1e12; t.def = { ...t.def, defence: 0, aggressive: false };
  let landed = 0;
  const apply = g._applyPlayerHit, splats = new Set();
  g._applyPlayerHit = function (n, dmg, opts = {}) { if (n === t && !opts.aoe) landed++; return apply.call(this, n, dmg, opts); };
  const push = g.effects.push;
  g.effects.push = function (...a) { for (const e of a) if (e.type === 'hitsplat' && e.entity === t && e.dmg > 0 && !e.aoe) splats.add(e); return push.apply(this, a); };
  const rnd = Math.random; Math.random = () => 0.5;   // steady rolls: no crits, no extra strikes
  g.npcs = [t]; g.attackNpc(t);   // (a fresh attack may swing at once)
  const n = Math.round(secs * 1000 / COMBAT_BEAT_MS);
  try { for (let i = 0; i < n; i++) g._combatBeat(); } finally { Math.random = rnd; }
  let shown = 0;
  for (const e of splats) shown += e.hits;
  return { landed, shown, secs: n * COMBAT_BEAT_MS / 1000 };
}

test('stat sheet tracks real hits over 10s including recovery, arrows and off-hand strikes', () => {
  for (const [style, rates] of [['melee', [3, 27, 100]], [null, [3, 27, 100]], ['ranged', [3, 27]], ['magic', [3, 27, 100]]]) {
    for (const rate of rates) {
      const g = style ? newGame(style) : newGame(null, 'swordsman');
      const label = `${style || 'swordsman'} at ${rate}/s before recovery`;
      const { landed, shown, secs } = countHits(g, rate);
      const hr = hitRateNow(g);
      assert.equal(hr.extra, 0, `${label}: no extra-strike chance to blur the count`);
      if (style === 'melee') assert.equal(hr.off, 1, 'the melee kit dual wields');
      if (style === 'ranged') assert.equal(hr.arrows, 3, 'the archer\'s shortbow looses three arrows');
      const beats = pacedAttackBeats(1000 / (rate * COMBAT_BEAT_MS), g.baseAttackInterval());
      assert.equal(hr.sp.beats, beats, label);
      assert.ok(Math.abs(hr.sp.perSec - 1000 / (beats * COMBAT_BEAT_MS)) < 1e-9, `${label}: the swing rate`);
      const want = hr.perSec * secs;
      assert.ok(Math.abs(landed - want) <= hr.perSwing * 1.01 + want * 0.01, `${label}: ${landed} hits landed, the sheet says ${want}`);
      // Every hit is in a damage number's count (its ×N badge), none twice.
      assert.ok(Math.abs(shown - landed) < 1e-6, `${label}: numbers count ${shown} hits of ${landed}`);
      if (rate === 100) assert.ok(g.attackInterval() > AUTO_RECOVERY_BEATS, 'very high haste still leaves recovery time');
    }
  }
});

test('stat sheet: damage per second is hits per second times the average hit, crits included', () => {
  const g = newGame('melee');
  buffUp(g);
  const d = dpsNow(g), hr = d.rate, mh = maxHitNow(g);
  assert.ok(d.main >= (Math.floor(mh.max / 4) + mh.max) / 2, 'at least the average roll');
  assert.ok(d.main <= mh.max * 4, 'and no more than a crit of the max');
  assert.ok(Math.abs(d.perSec - hr.sp.perSec * (d.main * hr.main + d.off * hr.off)) < 1e-6);
  const rows = statSheet(g).sections[0].rows;
  for (const id of ['aps', 'hps', 'dps']) assert.ok(rows.some((r) => r.id === id), id);
  assert.equal(rows.find((r) => r.id === 'hps').label, 'Hits per second');
  assert.ok(Number(rows.find((r) => r.id === 'hps').text) > Number(rows.find((r) => r.id === 'aps').text), 'two hands land more hits than swings');
});
