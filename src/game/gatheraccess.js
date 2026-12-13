import { aOrAn } from '../core/utils.js';
import { SKILL_BY_ID } from '../data/skills.js';
import { FISH_TOOL_NAME, GEM_TABLE } from './skilling.js';
import { toolTooHighMsg } from './tools.js';

const SOURCE_SKILLS = {
  tree: 'woodcutting', rock: 'mining', fishing: 'fishing', hunt: 'hunter',
  dive: 'diving', dig: 'archaeology', forage: 'foraging', garden: 'farming', reclaim: 'freeganism', stall: 'thieving',
};
const REQUIRED_TOOLS = { tree: 'axe', rock: 'pickaxe', hunt: 'snare' };
const TOOL_NAMES = { axe: 'axe', pickaxe: 'pickaxe', snare: 'hunting snare' };
const WAIT_TEXT = {
  tree: 'Waiting for regrowth',
  rock: 'Waiting for the rock to replenish',
  hunt: 'Waiting for the trap to reset',
  forage: 'Waiting for regrowth',
  garden: 'Waiting for regrowth',
  reclaim: 'Waiting for more items to be shared',
  stall: 'Waiting for the stall to restock',
};

const unavailable = { code: 'unavailable', message: 'Gathering spot unavailable' };
const capacity = { code: 'capacity', message: 'No room in inventory' };

/** Eligibility for one look through the nodes. Pass a world object to check its
 *  presence and supply, or a definition to check only how it can be worked.
 *  A null result means the player can work it. Walking safety is checked by
 *  the caller. Ignore depletion when deciding whether a spot is worth waiting for. */
export function gatherAccess(game) {
  const tools = new Map(), levels = new Map();
  const room = (id, qty = 1) => game.inventory.canAdd(id, qty) > 0;
  return (source, { ignoreDepleted = false } = {}) => {
    const node = source?.def ? source : null;
    const def = node?.def || source;
    const type = def?.type, skill = SOURCE_SKILLS[type];
    if (!skill || (node && game.world.objectAt(node.x, node.y) !== node)) return unavailable;
    if (node?.depleted && !ignoreDepleted) return { code: 'depleted', skill, message: WAIT_TEXT[type] || 'Waiting for the gathering spot to recover' };

    if (!levels.has(skill)) levels.set(skill, game.skills.level(skill));
    const level = levels.get(skill);
    // Fishing can use any catch within reach of your skill. Dives and digs
    // use only their first catch; the listed gear and trowel are optional.
    const catches = type === 'fishing' ? def.catches : type === 'dive' || type === 'dig' ? def.catches?.slice(0, 1) : null;
    const usesCatches = type === 'fishing' || type === 'dive' || type === 'dig';
    if (usesCatches && !catches?.length) return unavailable;
    const needed = catches ? Math.min(...catches.map((catchDef) => catchDef.level)) : def.level || 1;
    const tool = type === 'fishing' ? def.tool || 'net' : REQUIRED_TOOLS[type];
    if (tool && !tools.has(tool)) {
      const toolName = TOOL_NAMES[tool] || FISH_TOOL_NAME[tool] || tool;
      tools.set(tool, game.hasTool(tool) ? null : {
        code: 'tool', skill, tool, toolName, message: toolTooHighMsg(game, tool) || `Need ${aOrAn(toolName)}`,
      });
    }
    const missingTool = tools.get(tool);
    if (type === 'fishing' && missingTool) return missingTool;
    if (level < needed) return { code: 'level', skill, level: needed, message: `Needs ${SKILL_BY_ID[skill].name} ${needed}` };
    if (missingTool) return missingTool;

    if (catches) return catches.some((c) => level >= c.level && room(c.id)) ? null : capacity;
    switch (type) {
      case 'tree': return room(def.gives) ? null : capacity;
      case 'rock': return (def.gemRock ? GEM_TABLE.some((gem) => room(gem.id)) : room(def.gives)) ? null : capacity;
      case 'hunt': return def.gives.some((g) => !room(g.id, g.max || 1)) ? capacity : null;
      case 'forage': case 'garden': case 'reclaim': return room(def.gives) && room(def.fibre) ? null : capacity;
      default: return null;   // stall loot is added directly by the resolver
    }
  };
}
