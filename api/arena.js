// POST /api/arena: ghost duels between signed-in players.
// See api/_lib/arena.js for the logic and docs/accounts.md for the API.
import { makeArenaHandler } from './_lib/arena.js';

export default makeArenaHandler();
