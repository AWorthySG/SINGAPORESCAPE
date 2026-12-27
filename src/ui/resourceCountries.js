import { TOWN_RAIDS } from '../data/townRaids.js';
import { PORT_REEFS, worksiteArt, worksiteKey, portArtKey } from '../data/portArchitecture.js';
import { PORT_BY_NODE, PORT_RESOURCES, PORT_EXTRAS } from '../data/portResources.js';
import { DISTRICTS, TOWN_WATERS, COAST_WATERS } from '../data/portSites.js';

export const RESOURCE_COUNTRIES = ['Singapore', 'Malaysia', 'Indonesia'];
export const resourceCountry = game => game?.world?.country || 'Singapore';

// Countries load independently. The guide needs the location of a shared
// resource even before the first journey, without generating another map.
const sites = new Map();
function mark(id, country, place) {
  if (!sites.has(id)) sites.set(id, {});
  const list = sites.get(id)[country] ||= [];
  if (!list.includes(place)) list.push(place);
}

for (const { id, name, country } of TOWN_RAIDS) {
  const { grove, timber, ore, crop } = DISTRICTS[id];
  const [water, title] = TOWN_WATERS[id];
  mark(water, country, title);
  for (const node of ['tree', 'bamboo', timber]) mark(node, country, grove + ' Grove');
  for (const node of ['tin_rock', 'copper_rock', 'iron_rock', ore]) mark(node, country, grove + ' Quarry');
  for (const node of ['bird_snare', 'surplus_tray', 'kelong_dig', 'clay_rock', 'mint_verge',
    'coffee_garden', 'coconut_garden', crop, 'pickpocket']) mark(node, country, name);
  if (['johor_bahru', 'george_town', 'tanjung_pinang'].includes(id)) mark('shell_shallows', country, name);
  for (const resource of PORT_RESOURCES) {
    if (resource.country !== country || PORT_EXTRAS.includes(resource)) continue;
    const type = resource.node.type;
    mark(resource.id, country, type === 'tree' ? grove + ' Grove' : type === 'rock' ? grove + ' Quarry' : name);
  }
}
for (const { id, country, location } of PORT_EXTRAS) mark(id, country, location);
for (const [country, waters] of Object.entries(COAST_WATERS)) {
  for (const [id, title] of Object.entries(waters)) mark(id, country, title);
  for (const id of PORT_REEFS) mark(id, country, 'Coastal reefs');
}

export function resourceCountries(id) {
  const port = PORT_BY_NODE[id];
  if (port) return [port.country];
  return RESOURCE_COUNTRIES.filter(country => country === 'Singapore' || sites.get(id)?.[country]);
}

export function resourcePlaces(id, country) {
  return sites.get(id)?.[country] || [];
}

// Use the same art keys as overseasWorld. A shared source keeps its
// Singapore ID even when the player is looking at another country's site.
export function resourceSiteArt(id, country, type) {
  if (!sites.get(id)?.[country]) return null;
  if (type === 'fishing') return worksiteKey(country + '_fish');
  if (id === 'surplus_tray') {
    const town = TOWN_RAIDS.find(t => t.country === country);
    if (town) return portArtKey(town.id, id);
  }
  return worksiteArt(country, id);
}

export function resourceCountryTabs(current, counts) {
  const buttons = ['all', ...RESOURCE_COUNTRIES].map(country => {
    const label = country === 'all' ? 'All' : country;
    return `<button type="button" data-resource-country="${country}" aria-pressed="${country === current}">
      ${label} <span>${counts[country] || 0}</span></button>`;
  });
  return `<div class="sg-country-nav"><div class="sg-country-tabs" role="group" aria-label="Filter by country">${buttons.join('')}</div></div>`;
}
