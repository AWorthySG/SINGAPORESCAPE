// Glyphs in a fight (Enchanting, src/game/enchanting.js): what a set of
// glyphs adds, measured headlessly with the real combat code, beside what the
// other upgrades add. For each level and class it builds the balance lab's
// "typical" character (bossfight.mjs kitOut: quality, mastery, refine stars and
// enchant lines as a player has them at that level) and its "modest" one (the
// same gear, plainer), then the typical one again with a full set of glyphs of
// the tier its level allows (weapon Ember + Storm, ring Ember, amulet Storm,
// gloves Frost; body, legs and shield Ward, head and cape Renewal, boots Thorns).
//
//   kill/s   damage a second into real monsters near the level (a fresh one
//            the moment one dies), and kills a minute (time to kill): most die
//            in a blow or two, so a burn or a spark has little time to work
//   long     damage a second into one huge-life foe (a boss-length fight);
//            "upgrades" is the same for the typical build over the modest one
//            (what quality, mastery, refining and enchant lines add), for scale
//   boss     a real boss fight near the level (its mechanics and specials
//            live, auto battle fighting it, food in the bag): seconds, eats, deaths
//   hurt     life lost a minute standing in a pack of three real monsters
//            near the level without fighting back (Ward, Renewal and Thorns
//            at work), as a share of max life
//
//   node tools/balance/enchanting.mjs                       # levels 30, 99, 200, 500
//   node tools/balance/enchanting.mjs --levels 99 --classes swordsman --ticks 400
//
// tests/enchanting.test.mjs runs a small slice of this so the gain stays bounded.
import { parseArgs, printTable, seedRandom } from './common.mjs';
import { kitOut, bossesNear } from './bossfight.mjs';
import { killDps, dummyDps, pickTargets, resetFight } from './classlab.mjs';
import { getNpc } from '../../src/data/npcs.js';
import { GLYPH_TIERS } from '../../src/data/enchanting.js';
import { setEnchantRand } from '../../src/game/enchanting.js';
import { mulberry32 } from '../../src/game/pets.js';
import { chebyshev } from '../../src/core/utils.js';
import { xpForLevel } from '../../src/data/xp.js';

/** The best glyph tier Enchanting level L can bind. */
export const tierAt = (L) => GLYPH_TIERS.reduce((b, T) => (T.level <= L ? T.t : b), 1);
// Which kind goes in which slot (a weapon's second kind once it has two sockets).
export const SET = { weapon: ['ember', 'storm'], ring: ['ember'], amulet: ['storm'], hands: ['frost'],
  body: ['ward'], legs: ['ward'], shield: ['ward'], head: ['renewal'], cape: ['renewal'], feet: ['thorns'] };

/** Bind the full set onto what `g` wears, at tier `t` (empowered `e`), with Enchanting at level L. */
export function glyphUp(g, L, t = tierAt(L), e = 0) {
  g.skills.xp.enchanting = xpForLevel(L);
  const en = g.enchanting, eq = g.equipment;
  en.glyphs = {};
  for (const [slot, kinds] of Object.entries(SET)) {
    const id = eq.get(slot);
    if (!id || (slot === 'shield' && eq.get('weapon') === id)) continue;
    const side = slot === 'shield' && eq.isDualWielding() ? null : true;   // a dual wielder's off-hand weapon takes offence glyphs
    const ks = side ? kinds : ['frost'];
    en.glyphs[id] = ks.slice(0, slot === 'weapon' && L >= 60 ? 2 : 1).map((k) => ({ k, t, e }));
  }
  en._fx = null;
  return g;
}

const ROLL_SEED = 0x51ab1e;
/** A character for one run: the lab's build, glyphs or not, dice seeded. */
function character(cls, L, { build = 'typical', glyphs = false, e = 0 } = {}) {
  const g = kitOut(cls, L, build);
  setEnchantRand(mulberry32(ROLL_SEED));
  if (glyphs) glyphUp(g, L, tierAt(L), e);
  return g;
}

/** Kill speed against the level's three lab targets: { dps, kpm } averaged. */
export function killRate(cls, L, opts = {}, ticks = 300) {
  const ids = pickTargets(L);
  let dps = 0, kpm = 0;
  for (const id of ids) {
    const g = character(cls, L, opts);
    seedRandom(20261112);
    const r = killDps(cls, L, id, ticks, { game: g });
    dps += r.dps; kpm += r.killsPerMin;
  }
  return { dps: dps / ids.length, kpm: kpm / ids.length };
}

/** Damage a second into one frozen huge-life foe near the level (a long fight: burns and sparks in full). */
export function bigDps(cls, L, opts = {}, ticks = 300) {
  const g = character(cls, L, opts);
  seedRandom(20261112);
  return dummyDps(cls, L, [pickTargets(L)[0]], [[1, 0]], ticks, { game: g, boss: true });
}

/** Life lost a minute (share of max life) in a pack of three monsters near the level, not fighting back. */
export function hurtRate(cls, L, opts = {}, ticks = 200) {
  const g = resetFight(character(cls, L, opts)), p = g.player;
  seedRandom(20261112);
  g.autoCfg.burst = false;
  const ids = pickTargets(L);
  g.npcs = g.npcs.filter((n) => chebyshev(n.x, n.y, p.x, p.y) > 30);
  const foes = ids.map((id, i) => g.spawnNpc(id, p.x + 1 + i % 2, p.y + (i - 1), { wander: 0 }));
  for (const f of foes) { f.target = p; f.hp = f.maxHp = f.maxHp * 1000; }   // they don't die of thorns before the minute is up
  g.attackNpc = () => {}; g._shouldRetaliate = () => false;   // no fighting back: only the guard is measured
  const max = g.maxHp();
  let lost = 0, last = p.hp;
  for (let i = 0; i < ticks && p.alive; i++) {
    p.clearAction();
    g.update(600);
    if (p.hp < last) lost += last - p.hp;
    last = p.hp;
    if (p.hp < max * 0.4) { p.hp = max; last = max; }   // topped up (food), so a death never ends the count early
  }
  return lost / max / (ticks * 0.6 / 60);
}

/** A real boss fight near the level (bossfight.mjs's, with or without glyphs). */
export function bossRun(cls, L, opts = {}, { maxTicks = 1500, food = 'arowana_feast', foodN = 14 } = {}) {
  const g = character(cls, L, opts), p = g.player;
  const fl = g.fightLevel(), bossId = bossesNear(fl, 1)[0];
  seedRandom(20261112);
  g.autoCfg.burst = true; g.autoCfg.bosses = true;
  g.npcs = g.npcs.filter((n) => chebyshev(n.x, n.y, p.x, p.y) > 30);
  for (let i = 0; i < foodN && g.inventory.add(food, 1); i++);
  const t = g._nearestFree(p.x + 3, p.y);
  const boss = g.spawnNpc(bossId, t.x, t.y, { wander: 0 });
  g.update(600);
  let eats = 0;
  const eat = g.eatItem.bind(g);
  g.eatItem = (i) => { eats++; eat(i); };
  g.toggleAutoBattle(true);
  g.attackNpc(boss);
  let ticks = 0;
  while (ticks < maxTicks) { g.update(600); ticks++; if (!boss.alive || boss.hp <= 0 || !p.alive) break; }
  return { bossId, bossLevel: getNpc(bossId).level, secs: ticks * 0.6, killed: !boss.alive || boss.hp <= 0, died: !p.alive, eats };
}

if (process.argv[1]?.endsWith('enchanting.mjs')) {
  const a = parseArgs();
  const LEVELS = String(a.levels || '30,99,200,500').split(',').map(Number);
  const CLS = String(a.classes || 'swordsman,archer,wizard').split(',');
  const TICKS = Number(a.ticks) || 300;
  const rows = [];
  for (const L of LEVELS) for (const cls of CLS) {
    const modest = killRate(cls, L, { build: 'modest' }, TICKS), plain = killRate(cls, L, {}, TICKS), gly = killRate(cls, L, { glyphs: true }, TICKS);
    const bigM = bigDps(cls, L, { build: 'modest' }, TICKS), big0 = bigDps(cls, L, {}, TICKS), big1 = bigDps(cls, L, { glyphs: true }, TICKS);
    const hurt0 = hurtRate(cls, L), hurt1 = hurtRate(cls, L, { glyphs: true });
    const b0 = a.boss === false || a.noboss ? null : bossRun(cls, L), b1 = b0 && bossRun(cls, L, { glyphs: true });
    const pc = (x) => `${x >= 0 ? '+' : ''}${Math.round(x * 100)}%`;
    rows.push({ L, cls, tier: GLYPH_TIERS[tierAt(L) - 1].n,
      ups: pc(big0 / bigM - 1), dps: pc(gly.dps / plain.dps - 1), long: pc(big1 / big0 - 1), kpm: `${plain.kpm.toFixed(1)}→${gly.kpm.toFixed(1)}`,
      hurt: `${Math.round(hurt0 * 100)}%→${Math.round(hurt1 * 100)}%`,
      boss: b0 ? `${b0.bossId} ${b0.killed ? Math.round(b0.secs) + 's' : b0.died ? 'died' : 'time'}→${b1.killed ? Math.round(b1.secs) + 's' : b1.died ? 'died' : 'time'} (eats ${b0.eats}→${b1.eats})` : '-' });
    console.error(`L${L} ${cls} done`);
  }
  printTable(rows, [
    { key: 'L', label: 'lvl', w: 4 }, { key: 'cls', label: 'class', w: 10, left: true }, { key: 'tier', label: 'tier', w: 4 },
    { key: 'ups', label: 'upgrades (long)', w: 16 }, { key: 'dps', label: 'kill dps', w: 9 }, { key: 'long', label: 'long dps', w: 9 }, { key: 'kpm', label: 'kills/min', w: 12 },
    { key: 'hurt', label: 'life lost/min', w: 14 }, { key: 'boss', label: 'boss fight', w: 44, left: true },
  ]);
}
