import { chebyshev } from '../core/utils.js';
import { SETTLEMENT_RAIDS, raidSettlement } from '../data/townRaids.js';
import { OVERSEAS_RESIDENTS } from '../data/overseasResidents.js';
import { WATCH_NAMES, WATCH_ROLES, watchId } from '../data/raidWatch.js';

const standings = [
  { name: 'Welcomed', bounty: 0 },
  { name: 'Wary', bounty: 180 },
  { name: 'Wanted', bounty: 450 },
  { name: 'Notorious', bounty: 900 },
];
const local = place => SETTLEMENT_RAIDS.find(p => p.id === (place?.id ?? place));
const alive = n => n.alive && n.hp > 0;

// Only stable local IDs cross the save boundary. Never use imported prose
// as a speaker's name, or put a named patrol's identity on a reserve.
function witnessName(place, id) {
  if (!place || typeof id !== 'string') return '';
  const person = OVERSEAS_RESIDENTS[id];
  if (person?.settlement === place.id) return person.name;
  const index = WATCH_ROLES.findIndex(role => watchId(place.id, role) === id);
  return WATCH_NAMES[place.id]?.[index] || '';
}

function survivor(raid) {
  for (const npc of raid.incidents.witnesses) if (alive(npc)) return npc.npcId;
  return '';
}

export function settlementMemory(g, place) {
  const town = local(place);
  const row = town && g.settlementMemory?.[town.id];
  const heat = Number.isInteger(row?.heat) && standings[row.heat] ? row.heat : 0;
  const raid = g.townRaid;
  const witness = raid?.incidents && raid.place === town ? survivor(raid) : row?.witness;
  return { heat, ...standings[heat], witness: heat ? witnessName(town, witness) : '' };
}

export function readSettlementMemory(raw, raid = null) {
  const records = {};
  for (const place of SETTLEMENT_RAIDS) {
    const row = raw?.[place.id];
    if (!Number.isInteger(row?.heat) || row.heat < 1 || row.heat >= standings.length) continue;
    // An autosave can land after a witness falls but before the player leaves.
    const witness = raid?.incidents && raid.place === place ? survivor(raid) : row.witness;
    records[place.id] = { heat: row.heat, witness: witnessName(place, witness) ? witness : '' };
  }
  return records;
}

function remember(g, place, heat, witness) {
  const records = g.settlementMemory ??= {};
  const previous = records[place.id];
  if (previous?.heat === heat && previous.witness === witness) return;
  if (heat) records[place.id] = { heat, witness };
  else delete records[place.id];
  g.saveSoon = true;
  if (previous?.heat === heat) return;
  const { name, bounty } = standings[heat];
  g.msg(place.name + ' · ' + name + (bounty ? ' · Bounty ' + bounty + ' coins' : ' · Bounty cleared'), 'system');
}

export function recordIncident(g, raid, actor) {
  if (!raid?.pillage || raid !== g.townRaid || raid.paid || raid.memoryClosed) return;
  const victim = raid.residents.includes(actor);
  const building = actor.siegeBuilding || actor;
  if (victim ? !alive(actor) : !raid.buildings.includes(building) || building.siege?.hp !== 0) return;
  const report = raid.incidents ??= {
    startingHeat: settlementMemory(g, raid.place).heat, victims: new Set(), witnesses: new Set(),
  };
  if (victim) report.victims.add(actor);
  const distance = npc => chebyshev(npc.x, npc.y, actor.x, actor.y);
  const nearby = [...raid.residents, ...raid.watch].filter(n => alive(n) && !n.reinforcement && distance(n) <= 8);
  for (const npc of nearby.sort((a, b) => distance(a) - distance(b))) report.witnesses.add(npc);
  // A call for help or ruined property leaves evidence. Losing every
  // witness changes the account, never the bounty. Repeated hits add nothing.
  const severe = report.victims.size >= 2 || raid.razed * 2 >= raid.buildings.length;
  remember(g, raid.place, Math.min(3, report.startingHeat + (severe ? 2 : 1)), survivor(raid));
}

export function finishReputation(g, raid) {
  if (!raid || raid.memoryClosed || raid !== g.townRaid) return;
  raid.memoryClosed = true;
  const row = g.settlementMemory?.[raid.place.id];
  if (!row) return;
  if (raid.incidents) remember(g, raid.place, row.heat, survivor(raid));
  else if (raid.paid && !raid.pillage) remember(g, raid.place, row.heat - 1, row.witness);
}

export function restitutionIssue(g, place) {
  const town = local(place);
  const { bounty } = settlementMemory(g, town);
  if (!bounty) return 'There is no bounty here.';
  const centre = raidSettlement(g.world, town);
  if (!centre || g.world.country !== town.country || chebyshev(g.player.x, g.player.y, centre.x, centre.y) > 20) {
    return 'Come within 20 tiles of ' + town.name + ' to pay.';
  }
  if (!g.player.alive || !(g.player.hp > 0) || g.townRaid || g.backgroundProgress || g.pvpScene ||
      g.arenaDuel || g.waves?.active || g.casting || g._inCombat() || g.hasNpcAttacker?.()) {
    return 'Finish your fight before paying.';
  }
  return g.inventory.count('coins') < bounty ? 'Carry ' + bounty + ' coins in your bag to pay.' : '';
}

export function payRestitution(g, place) {
  if (restitutionIssue(g, place)) return false;
  const town = local(place);
  const { bounty } = settlementMemory(g, town);
  // Clear the entry before the inventory notifies any listeners.
  remember(g, town, 0, '');
  g.inventory.remove('coins', bounty);
  g.bus.emit('quest');
  return true;
}
