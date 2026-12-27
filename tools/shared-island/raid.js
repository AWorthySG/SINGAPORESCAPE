// Leave the island room's API unchanged. The browser rehearsal imports
// these same rules and has no access to the party or reward store.
export { createRaid, advanceRaid, actRaid, publicRaid } from '../../src/arena/partyBattle.js';
