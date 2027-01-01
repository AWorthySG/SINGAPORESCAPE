// Encounters already know their participants. Compact just the changed
// suffix and retain observers on everyone else. Plain rosters are also
// used by previews and small stand-alone encounters.
export function removeNpcs(game, gone) {
  if (!gone.size) return;
  if (game._npcIndex) game._npcIndex.sync().remove(gone);
  else game.npcs = game.npcs.filter(n => !gone.has(n));
}
