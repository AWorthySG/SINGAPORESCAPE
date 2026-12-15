// Achievement / collection-log definitions. Each has a test(game) predicate and
// an optional progress(game) label. Unlocks are tracked + persisted by the game.
import { SKILL_IDS } from './skills.js';
import { ALL_MONSTER_IDS, ALL_BOSS_IDS } from './npcs.js';
import { RAIL_BY_NAME } from './transport.js';

const own = (g, id) => g.inventory.count(id) > 0 || g.bank.count(id) > 0;
const coins = (g) => g.inventory.count('coins') + g.bank.count('coins');
const anyLvl = (g, n) => SKILL_IDS.some((id) => g.skills.level(id) >= n);
// Monster Codex: a creature counts as discovered once you've defeated one.
const CODEX = new Set([...ALL_MONSTER_IDS, ...ALL_BOSS_IDS]);
const codexSeen = (g) => { let n = 0; for (const id in g.kills || {}) if (CODEX.has(id) && g.kills[id] > 0) n++; return n; };
const questsDone = (g) => Object.values(g.quests).filter((q) => q && q.state === 'done').length;
const angMoKio = ['ang_mo_kio', 'mayflower', 'bright_hill', 'yio_chu_kang'];
const trailVisits = g => angMoKio.filter(id => g.stationsFound?.has(id)).length;
const oldRegions = g => {
  let count = 0;
  for (const name of g.zonesVisited) {
    if (!RAIL_BY_NAME.has(name) || ['Chinatown', 'Marina Bay', 'Gardens by the Bay'].includes(name)) count++;
  }
  return count;
};
const UNIQUES = ['merlion_blade', 'warlord_cape', 'merlion_amulet', 'boar_tusk', 'tiger_fang', 'leviathan_trident', 'garuda_wings', 'hydra_leather', 'treant_shield', 'megalodon_jaw', 'phantom_robe', 'djinn_lamp', 'revenant_cape'];
const DRAGON_GEAR = ['dragon_scimitar', 'dragon_2h_sword', 'dragon_longsword', 'dragon_battleaxe', 'dragon_platebody', 'dragon_platelegs', 'dragon_kiteshield', 'dragon_dagger', 'dragon_full_helm'];

export const ACHIEVEMENTS = [
  { id: 'first_blood', cat: 'Combat', name: 'First Blood', desc: 'Defeat your first monster.', test: (g) => g.totalKills >= 1, progress: (g) => `${Math.min(g.totalKills, 1)}/1` },
  { id: 'slayer_25', cat: 'Combat', name: 'Slayer', desc: 'Defeat 25 monsters.', test: (g) => g.totalKills >= 25, progress: (g) => `${Math.min(g.totalKills, 25)}/25` },
  { id: 'slayer_250', cat: 'Combat', name: 'Monster Hunter', desc: 'Defeat 250 monsters.', test: (g) => g.totalKills >= 250, progress: (g) => `${Math.min(g.totalKills, 250)}/250` },
  { id: 'boss_slayer', cat: 'Combat', name: 'Boss Slayer', desc: 'Defeat a boss.', test: (g) => g.bossKills >= 1, progress: (g) => `${Math.min(g.bossKills, 1)}/1` },
  { id: 'boss_hunter', cat: 'Combat', name: 'Boss Hunter', desc: 'Defeat 5 bosses.', test: (g) => g.bossKills >= 5, progress: (g) => `${Math.min(g.bossKills, 5)}/5` },
  { id: 'boss_master', cat: 'Combat', name: 'Boss Master', desc: 'Defeat 15 bosses.', test: (g) => g.bossKills >= 15, progress: (g) => `${Math.min(g.bossKills, 15)}/15` },
  { id: 'apprentice', cat: 'Skills', name: 'Apprentice', desc: 'Reach level 25 in any skill.', test: (g) => anyLvl(g, 25) },
  { id: 'expert', cat: 'Skills', name: 'Expert', desc: 'Reach level 50 in any skill.', test: (g) => anyLvl(g, 50) },
  { id: 'master', cat: 'Skills', name: 'Master', desc: 'Reach level 99 in any skill.', test: (g) => anyLvl(g, 99) },
  { id: 'high_master', cat: 'Skills', name: 'High Master', desc: 'Reach level 500 in any skill.', test: (g) => anyLvl(g, 500) },
  { id: 'legend', cat: 'Skills', name: 'Legend', desc: 'Reach level 999 in any skill.', test: (g) => anyLvl(g, 999) },
  { id: 'renaissance', cat: 'Skills', name: 'Renaissance', desc: 'Reach 300 total level.', test: (g) => g.skills.totalLevel() >= 300, progress: (g) => `${g.skills.totalLevel()}/300` },
  { id: 'grandmaster', cat: 'Skills', name: 'Grandmaster', desc: 'Reach 600 total level.', test: (g) => g.skills.totalLevel() >= 600, progress: (g) => `${g.skills.totalLevel()}/600` },
  { id: 'pocket_money', cat: 'Wealth', name: 'Pocket Money', desc: 'Hold 1,000 coins.', test: (g) => coins(g) >= 1000 },
  { id: 'well_off', cat: 'Wealth', name: 'Well Off', desc: 'Hold 100,000 coins.', test: (g) => coins(g) >= 100000 },
  { id: 'millionaire', cat: 'Wealth', name: 'Millionaire', desc: 'Hold 1,000,000 coins.', test: (g) => coins(g) >= 1000000 },
  { id: 'wilderness', cat: 'Explore', name: 'Into the Wild', desc: 'Enter the Wilderness.', test: (g) => g.zonesVisited.has('The Wilderness') },
  { id: 'explorer', cat: 'Explore', name: 'Explorer', desc: 'Visit six regions.', test: (g) => g.zonesVisited.size >= 6, progress: (g) => `${Math.min(g.zonesVisited.size, 6)}/6` },
  { id: 'globetrotter', cat: 'Explore', name: 'Globetrotter', desc: 'Visit 13 regions of the open world.', test: (g) => oldRegions(g) >= 13, progress: (g) => `${Math.min(oldRegions(g), 13)}/13` },
  { id: 'ang_mo_kio_trail', cat: 'Explore', name: 'Around Ang Mo Kio', desc: 'Visit Ang Mo Kio, Mayflower, Bright Hill and Yio Chu Kang.', test: g => trailVisits(g) === angMoKio.length, progress: g => `${trailVisits(g)}/${angMoKio.length}` },
  { id: 'badlands', cat: 'Explore', name: 'Into the Badlands', desc: 'Set foot in the Tekong Badlands.', test: (g) => g.zonesVisited.has('Tekong Badlands') },
  { id: 'rift_walker', cat: 'Explore', name: 'Rift Walker', desc: 'Enter the Shadow Rift.', test: (g) => g.zonesVisited.has('The Shadow Rift') },
  { id: 'cartographer', cat: 'Explore', name: 'Cartographer', desc: 'Visit 17 regions of the open world.', test: (g) => oldRegions(g) >= 17, progress: (g) => `${Math.min(oldRegions(g), 17)}/17` },
  { id: 'wyrm_slayer', cat: 'Combat', name: 'Wyrm Slayer', desc: 'Defeat The Eternal Wyrm.', test: (g) => (g.kills?.eternal_wyrm || 0) > 0 },
  { id: 'eternal_arms', cat: 'Combat', name: 'Eternal Arms', desc: 'Wield an Eternal weapon.', test: (g) => /^eternal_/.test(g.equipment.get('weapon') || '') },
  { id: 'helper', cat: 'Quests', name: 'Lend a Hand', desc: 'Complete a quest.', test: (g) => questsDone(g) >= 1 },
  { id: 'quester', cat: 'Quests', name: 'Quester', desc: 'Complete every quest.', test: (g) => questsDone(g) >= Object.keys(g.quests).length },
  { id: 'armed', cat: 'Collection', name: 'Armed and Ready', desc: 'Own a rune scimitar.', test: (g) => own(g, 'rune_scimitar') },
  { id: 'dragonkin', cat: 'Collection', name: 'Dragonkin', desc: 'Own a piece of Dragon equipment.', test: (g) => DRAGON_GEAR.some((id) => own(g, id)) },
  { id: 'legendary', cat: 'Collection', name: 'Legendary Loot', desc: 'Own a boss unique item.', test: (g) => UNIQUES.some((id) => own(g, id)) },
  { id: 'pillars', cat: 'Quests', name: 'Pillars of the Island', desc: 'Earn the Sigil of the Twin Pillars.', test: (g) => own(g, 'worthy_sigil') },
  { id: 'defender', cat: 'Quests', name: 'Island Defender', desc: 'Complete the Island Defender quest.', test: (g) => g.quests.island_defender && g.quests.island_defender.state === 'done' },
  { id: 'first_task', cat: 'Slayer', name: 'Apprentice Slayer', desc: 'Complete your first Slayer task.', test: (g) => (g.slayer?.completed || 0) >= 1 },
  { id: 'task_master', cat: 'Slayer', name: 'Task Master', desc: 'Complete 10 Slayer tasks.', test: (g) => (g.slayer?.completed || 0) >= 10, progress: (g) => `${Math.min(g.slayer?.completed || 0, 10)}/10` },
  { id: 'slayer_50', cat: 'Slayer', name: 'Seasoned Slayer', desc: 'Reach Slayer level 50.', test: (g) => g.skills.level('slayer') >= 50 },
  { id: 'slayer_helm', cat: 'Collection', name: 'Helm of the Hunt', desc: 'Own a Slayer helmet.', test: (g) => own(g, 'slayer_helmet') },
  { id: 'angler', cat: 'Skills', name: 'Master Angler', desc: 'Catch a shark.', test: (g) => own(g, 'raw_shark') || own(g, 'shark') },
  { id: 'lumberjack', cat: 'Skills', name: 'Lumberjack', desc: 'Chop magic logs.', test: (g) => own(g, 'magic_logs') },
  { id: 'busy_bee', cat: 'Skills', name: 'Busy Bee', desc: 'Harvest honey from a hive.', test: (g) => (g.collection?.log?.apiaries && Object.keys(g.collection.log.apiaries).length > 0) || own(g, 'wildflower_honey') },
  { id: 'queen_bee', cat: 'Skills', name: 'Queen Bee', desc: 'Harvest the eternal lotus honey of the palace apiary.', test: (g) => (g.collection?.log?.apiaries?.eternal_lotus_honey || 0) > 0 },
  { id: 'early_bird', cat: 'Skills', name: 'Early Bird', desc: 'Collect from an animal pen.', test: (g) => Object.keys(g.collection?.log?.kampong || {}).length > 0 },
  { id: 'qilin_friend', cat: 'Skills', name: 'Qilin Friend', desc: 'Collect cloud fleece from the qilin calves.', test: (g) => (g.collection?.log?.kampong?.cloud_fleece || 0) > 0 },
  { id: 'wave_10', cat: 'Combat', name: 'Through the Gate', desc: 'Reach wave 10 of the Endless Gate.', test: (g) => (g.waves?.best || 0) >= 10, progress: (g) => `${Math.min(g.waves?.best || 0, 10)}/10` },
  { id: 'wave_25', cat: 'Combat', name: 'Endless', desc: 'Reach wave 25 of the Endless Gate.', test: (g) => (g.waves?.best || 0) >= 25, progress: (g) => `${Math.min(g.waves?.best || 0, 25)}/25` },
  { id: 'codex_10', cat: 'Codex', name: 'Field Notes', desc: 'Discover 10 creatures in the Monster Codex.', test: (g) => codexSeen(g) >= 10, progress: (g) => `${Math.min(codexSeen(g), 10)}/10` },
  { id: 'codex_50', cat: 'Codex', name: 'Naturalist', desc: 'Discover 50 creatures in the Monster Codex.', test: (g) => codexSeen(g) >= 50, progress: (g) => `${Math.min(codexSeen(g), 50)}/50` },
  { id: 'codex_150', cat: 'Codex', name: 'Creature Scholar', desc: 'Discover 150 creatures in the Monster Codex.', test: (g) => codexSeen(g) >= 150, progress: (g) => `${Math.min(codexSeen(g), 150)}/150` },
  { id: 'codex_all', cat: 'Codex', name: 'Living Encyclopaedia', desc: 'Discover every creature in the Monster Codex.', test: (g) => codexSeen(g) >= CODEX.size, progress: (g) => `${codexSeen(g)}/${CODEX.size}` },
  // The Collection log (src/game/collection.js) and pets (src/game/pets.js).
  { id: 'col_page', cat: 'Collection', name: 'Collector', desc: 'Complete a page of the Collection log.', test: (g) => (g.collection?.pagesDone() || 0) >= 1 },
  { id: 'col_10', cat: 'Collection', name: 'Curator', desc: 'Complete 10 pages of the Collection log.', test: (g) => (g.collection?.pagesDone() || 0) >= 10, progress: (g) => `${Math.min(g.collection?.pagesDone() || 0, 10)}/10` },
  { id: 'pet_first', cat: 'Collection', name: 'Best Friend', desc: 'Find a pet.', test: (g) => Object.keys(g.pets?.owned || {}).length >= 1 },
  // Enchanting (src/game/enchanting.js): a glyph on what you wear, then a kind at its full power.
  { id: 'glyph_first', cat: 'Skills', name: 'Spellbound', desc: 'Have a glyph at work: bound onto gear you wear, or from a charm.', test: (g) => !!g.enchanting?.summary().length },
  { id: 'glyph_full', cat: 'Skills', name: 'Brimming', desc: 'Bring a glyph kind to its full power with what you wear.', test: (g) => !!g.enchanting?.summary().some((x) => x.capped) },
  { id: 'pet_5', cat: 'Collection', name: 'Menagerie', desc: 'Find 5 different pets.', test: (g) => Object.keys(g.pets?.owned || {}).length >= 5, progress: (g) => `${Math.min(Object.keys(g.pets?.owned || {}).length, 5)}/5` },
];

// Coin reward granted the first time each achievement is unlocked.
export const ACH_REWARDS = {
  ang_mo_kio_trail: 500,
  first_blood: 100, slayer_25: 500, slayer_250: 5000, boss_slayer: 1000, boss_hunter: 5000, boss_master: 20000,
  apprentice: 500, expert: 2000, master: 25000, high_master: 100000, legend: 1000000, renaissance: 3000, grandmaster: 15000,
  pocket_money: 200, well_off: 5000, millionaire: 50000,
  wilderness: 300, explorer: 2000, globetrotter: 10000, badlands: 1000, rift_walker: 3000, cartographer: 30000, wyrm_slayer: 100000, eternal_arms: 50000,
  helper: 300, quester: 10000, pillars: 1000, defender: 3000,
  armed: 500, dragonkin: 5000, legendary: 5000, slayer_helm: 3000,
  first_task: 300, task_master: 3000, slayer_50: 5000,
  angler: 500, lumberjack: 1000, busy_bee: 300, queen_bee: 50000,
  angler: 500, lumberjack: 1000, early_bird: 300, qilin_friend: 50000,
  wave_10: 5000, wave_25: 25000,
  codex_10: 500, codex_50: 5000, codex_150: 25000, codex_all: 250000,
  col_page: 5000, col_10: 50000, pet_first: 10000, pet_5: 100000,
  glyph_first: 2000, glyph_full: 50000,
};
export const rewardFor = (id) => ACH_REWARDS[id] || 250;
