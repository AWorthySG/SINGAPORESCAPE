// Prints the ids a class job (src/data/classQuests/) may use, so content can be
// written against real people, shops, items, monsters and places.
//
//   node tools/classQuests/list-ids.mjs              # every section
//   node tools/classQuests/list-ids.mjs people shops # only these sections
//   node tools/classQuests/list-ids.mjs items laksa  # items whose id or name has "laksa"
//
// Sections: classes, skills, people, shops, monsters, families, objects, places,
// items. "people" and "shops" build the live (Singapore) map to find out where
// everyone stands, which takes a few seconds.
import { CLASS_GROUPS, combatSkillFor, LIFE_SKILL_IDS, CLASS_QUESTS_BY_CLASS, PLACES } from '../../src/data/classQuests/index.js';
import { CLASS_BY_ID } from '../../src/data/classes.js';
import { NPCS } from '../../src/data/npcs.js';
import { SHOPS } from '../../src/data/shops.js';
import { ITEMS } from '../../src/data/items.js';
import { OBJECTS } from '../../src/data/objects.js';
import { SKILL_BY_ID } from '../../src/data/skills.js';

const args = process.argv.slice(2);
const want = (s) => !args.length || args.includes(s);
const head = (s) => console.log(`\n== ${s} ==`);

if (want('classes')) {
  head('classes (file -> class id: style, fighting skill, quests written)');
  for (const [file, ids] of Object.entries(CLASS_GROUPS)) {
    console.log(`${file}.js`);
    for (const id of ids) console.log(`  ${id}: ${CLASS_BY_ID[id].style}, ${combatSkillFor(id)}, ${(CLASS_QUESTS_BY_CLASS[id] || []).length}/3`);
  }
}

if (want('skills')) {
  head('life skills (a class job pays XP in one of these)');
  console.log([...LIFE_SKILL_IDS].map((id) => `${id} (${SKILL_BY_ID[id].name})`).join(', '));
}

let world = null;
function liveWorld() {
  if (world) return world;
  const data = new Map();
  globalThis.localStorage = { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v), removeItem: (k) => data.delete(k) };
  return import('../../src/game/game.js').then(({ Game }) => {
    const g = new Game({ layout: 'singapore' });
    g.start();
    world = g;
    return g;
  });
}
const zoneOf = (g, n) => g.world.zoneAt(n.spawnX ?? n.x, n.spawnY ?? n.y)?.name || '?';

if (want('people')) {
  const g = await liveWorld();
  head('people (giver / talk / give `to`: id, name, place)');
  for (const [id, d] of Object.entries(NPCS)) {
    if (d.dialogue !== 'region' || d.attackable) continue;
    const at = g.npcs.filter((n) => n.npcId === id).map((n) => zoneOf(g, n));
    console.log(`  ${id}: ${d.name} - ${at.join(', ') || 'not placed'}`);
  }
}

if (want('shops')) {
  const g = await liveWorld();
  head('shops (give via { shop }: npc id -> places; stock)');
  for (const [id, d] of Object.entries(NPCS)) {
    if (d.role !== 'shop') continue;
    const at = [...new Set(g.npcs.filter((n) => n.npcId === id).map((n) => zoneOf(g, n)))];
    console.log(`  ${id} (${at.join(', ')})\n    ${SHOPS[d.shop]?.stock.map((s) => s.id).join(' ')}`);
  }
}

if (want('monsters')) {
  head('monsters (kill / foe `npc`: id level family) - prefer `family` for kills, it scales with you');
  const list = Object.entries(NPCS).filter(([id, d]) => d.attackable && !d.boss && d.level && !id.startsWith('wildform_'))
    .sort((a, b) => a[1].level - b[1].level);
  console.log(list.map(([id, d]) => `${id}:${d.level}${d.family ? ':' + d.family : ''}`).join(' '));
}

if (want('families')) {
  head('families (kill `family`: name lowest-highest level, kinds) - wide families suit every level');
  const f = {};
  for (const [id, d] of Object.entries(NPCS)) if (d.attackable && !d.boss && d.level && d.family && !id.startsWith('wildform_')) (f[d.family] ||= []).push(d.level);
  console.log(Object.entries(f).sort((a, b) => Math.min(...a[1]) - Math.min(...b[1]))
    .map(([k, v]) => `${k}:${Math.min(...v)}-${Math.max(...v)}:${v.length}`).join(' '));
}

if (want('objects')) {
  head('objects (give via { obj }: gather or work at it)');
  console.log(Object.entries(OBJECTS).filter(([, d]) => d.skill || d.station || d.verb).map(([id, d]) => `${id}${d.skill ? ':' + d.skill : ''}`).join(' '));
}

if (want('places')) {
  head('places (step `zone` / foe `where`)');
  console.log(PLACES.join(' | '));
}

if (want('items')) {
  const q = args[args.indexOf('items') + 1]?.toLowerCase();
  head(`items${q ? ` matching "${q}"` : ''} (id: name)`);
  const rows = Object.entries(ITEMS).filter(([id, it]) => !q || id.includes(q) || it.name.toLowerCase().includes(q));
  console.log(rows.map(([id, it]) => `${id}: ${it.name}`).join('\n'));
}
