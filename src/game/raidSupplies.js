import { EXPEDITION_TIERS } from '../data/expeditions.js';
import { questPayout } from '../data/questRewards.js';
import { SETTLEMENT_RAIDS, TOWN_RAIDS } from '../data/townRaids.js';
import { PORT_BY_TOWN, PORT_EXTRAS } from '../data/portResources.js';
import { awardQuestPayout } from './questRewards.js';

// Normal hauls. The two arrival ports give ingredients a beginner can use
// immediately at a kueh steamer or kopi counter.
const cargo = {
  johor_bahru: [['coconut', 6], ['glutinous_rice', 6]],
  melaka: [['palm_sap', 4], ['straits_spice', 2]],
  george_town: [['nutmeg', 1], ['lemongrass', 4]],
  batam: [['coffee_cherries', 8], ['sugarcane', 4]],
  tanjung_pinang: [['sea_salt_flakes', 6], ['sailcloth_offcut', 4]],
  pekanbaru: [['cacao_pod', 2], ['tapioca', 2]],
};

export const RAID_COIN_BONUS = 20;
export const PILLAGE_COIN_BONUS = 50;

export function raidCargo(place, tier, secured = 0, pillage = false) {
  if (!SETTLEMENT_RAIDS.includes(place) || !Number.isInteger(tier) || !EXPEDITION_TIERS[tier]) return [];
  const port = place.port ? TOWN_RAIDS.find(t => t.id === place.port) : place;
  const { drop, count = 1 } = PORT_BY_TOWN[port.id];
  const multiplier = (tier + 1) * (secured === 3 ? 2 : 1);
  const goods = new Map([...cargo[port.id], [drop, count]]);
  if (pillage) {
    const [timber, ore] = place.country === 'Malaysia'
      ? ['resak_logs', 'jonker_cassiterite'] : ['kempas_logs', 'barelang_malachite'];
    goods.set(timber, (goods.get(timber) || 0) + 5);
    goods.set(ore, (goods.get(ore) || 0) + 4);
  }
  const haul = Array.from(goods, ([id, quantity]) => [id, quantity * multiplier]);
  if (Number.isInteger(secured) && secured > 0 && secured <= 3) {
    const local = PORT_EXTRAS.find(r => r.country === place.country && r.location === port.name);
    // One usable recipe batch for each objective. A perfect run doubles
    // the original manifest, independently of the new local harvest.
    haul.push([local.drop, (local.count || 1) * secured * (tier + 1)]);
  }
  return haul;
}

const countries = new Set(TOWN_RAIDS.map(town => town.country));
const title = 'Supplies Across the Straits';

export function raidSupplyReward(chapterIndex) {
  if (!Number.isInteger(chapterIndex) || chapterIndex < 0 || chapterIndex >= countries.size) return null;
  const chapter = chapterIndex + 1;
  return questPayout({ coins: 3000 * chapter, xp: { combat: 1500 * chapter, sailing: 750 * chapter } });
}

// Only the new win that stamps a shipment can advance the quest. An old
// raid record can validate a saved stamp, but never create one by itself.
export function raidSupplyState(game) {
  const saved = game.raidSupplies;
  const claimed = Array.isArray(saved?.claimed)
    ? [...new Set(saved.claimed.filter(country => countries.has(country)))] : [];
  const complete = claimed.length === countries.size;
  const active = !complete && (saved?.active === true || claimed.length > 0);
  const town = active && TOWN_RAIDS.find(t => t.id === saved.pending);
  const pending = town && !claimed.includes(town.country) && game.expeditions?.[town.id]?.[0]?.wins > 0
    ? town.id : null;
  return { active, claimed, pending, complete };
}

export function startRaidSupplies(game) {
  const state = raidSupplyState(game);
  if (state.active || state.complete || !game.jobClass || !game.player?.alive) return false;
  game.raidSupplies = { ...state, active: true };
  game.saveSoon = true;
  game.msg(title + ' · Win a town raid in Malaysia or Indonesia, then return to Singapore.', 'system');
  game.bus.emit('quest');
  return true;
}

export function claimRaidSupplies(game) {
  const { claimed, pending } = raidSupplyState(game);
  if (!pending || game.world.country || !game.jobClass || !game.player?.alive) return false;
  const town = TOWN_RAIDS.find(t => t.id === pending);
  claimed.push(town.country);
  const chapter = claimed.length, complete = chapter === countries.size;
  // Clear the stamp before any inventory, XP or Journal listeners can
  // re-enter. The cargo is the player's to keep or use, even before hand-in.
  game.raidSupplies = { active: !complete, claimed, pending: null, complete };
  const gains = awardQuestPayout(game, raidSupplyReward(chapter - 1));
  const next = complete ? 'Both routes open!' : 'Next stop, ' + [...countries].find(c => !claimed.includes(c)) + '.';
  game.msg(`${title} · ${town.name} shipment received. ${gains}. ${next}`, 'level');
  game.bus.emit('quest');
  return gains;
}
