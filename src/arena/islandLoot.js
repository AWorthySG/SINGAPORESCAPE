// The island vault is independent of character saves and solo inventory.
// Only ids and quantities cross the wire. Existing game art lives on the client.
export const RELICS = ['fang', 'scale', 'orchid'];
export const LOOT_KEYS = [...RELICS, 'token'];
export const RELIC_COST = 8;
export const LOOT = {
  fang: { name: 'Tiger fang', bonus: '+10% damage', icon: 'tiger_fang' },
  scale: { name: 'Hydra scale', bonus: '+15 max HP', icon: 'naga_scale' },
  orchid: { name: 'Moon orchid', bonus: '+30% healing', icon: 'moon_orchid' },
  token: { name: 'Raid token', bonus: 'Trade or spend on relics', icon: 'silver_token' },
};
export const emptyOffer = () => ({ fang: 0, scale: 0, orchid: 0, token: 0 });
export const hasOffer = items => LOOT_KEYS.some(key => items[key] > 0);
