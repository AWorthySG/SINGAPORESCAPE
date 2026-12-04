import { TOWN_EXPANSION_RESIDENTS, TOWN_RESIDENTS } from '../data/townResidents.js';

// Add these after the seeded world so existing townsfolk, resources and
// encounters keep their original placement on both maps.
export function installTownResidents(game, expansion = false) {
  for (const [id, { at: [x, y], routine }] of Object.entries(TOWN_RESIDENTS)) {
    if (Object.hasOwn(TOWN_EXPANSION_RESIDENTS, id) !== expansion) continue;
    const tile = game.world.authoredTile({ x, y });
    game.spawnNpc(id, tile.x, tile.y, { wander: routine === 'villager' ? 3 : 0 });
  }
}
