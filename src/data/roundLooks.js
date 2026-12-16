// Match the tips, bands and inlays on the inventory stickers. The same
// colours and motif names are available to the HUD and the world renderer.
const PLAIN = { shape: 'plain', motif: 'Plain gold', colour: '#ffe28a', edge: '#55371c', light: '#fff7d6' };
const LOOKS = {
  bronze_rounds:     { shape: 'ring',     motif: 'Copper ring',     colour: '#ff873b', edge: '#782b1d', light: '#ffe197' },
  iron_rounds:       { shape: 'rivet',    motif: 'Iron rivet',      colour: '#b29baf', edge: '#352b46', light: '#fff0dd' },
  steel_rounds:      { shape: 'fin',      motif: 'Silver fins',     colour: '#c9e7ff', edge: '#20315c', light: '#ffffff' },
  mithril_rounds:    { shape: 'crescent', motif: 'Violet crescent', colour: '#9280ff', edge: '#382078', light: '#f4e9ff' },
  adamant_rounds:    { shape: 'chevron',  motif: 'Green chevrons',  colour: '#82ed35', edge: '#0b5427', light: '#ffffac' },
  rune_rounds:       { shape: 'diamond',  motif: 'Turquoise rune',  colour: '#16e5e9', edge: '#064964', light: '#edffff' },
  obsidian_rounds:   { shape: 'shard',    motif: 'Purple shards',   colour: '#b53cda', edge: '#2e0d54', light: '#ffb4fb' },
  orichalcum_rounds: { shape: 'spiral',   motif: 'Scarlet spiral',  colour: '#ff4159', edge: '#791229', light: '#ffbe49' },
  jade_rounds:       { shape: 'leaf',     motif: 'Gold-tipped leaf', colour: '#2bdb90', edge: '#035741', light: '#ffda59' },
  starmetal_rounds:  { shape: 'star',     motif: 'Golden star',     colour: '#9460ff', edge: '#41157c', light: '#fff890' },
  celestial_rounds:  { shape: 'prism',    motif: 'Icy prism',       colour: '#74d4ff', edge: '#6542a9', light: '#ffb5ff' },
  eternal_rounds:    { shape: 'sun',      motif: 'Golden sun',      colour: '#ffb219', edge: '#a84609', light: '#fffaba' },
  empyrean_rounds:   { shape: 'wing',     motif: 'Orchid wings',    colour: '#de6df4', edge: '#541970', light: '#ffdf83' },
  incendiary_rounds: { shape: 'flame',    motif: 'Flame',           colour: '#ff4922', edge: '#921824', light: '#fff155' },
  frost_rounds:      { shape: 'snow',     motif: 'Snowflake',       colour: '#42b8ff', edge: '#064897', light: '#efffff' },
  shock_rounds:      { shape: 'bolt',     motif: 'Lightning bolt',  colour: '#ffe826', edge: '#ad5206', light: '#fffed6' },
};

// Share material colours and trail patterns. The flight renderer supplies
// the different silhouettes. Resolve these aliases once instead of per frame.
for (const [id, look] of Object.entries(LOOKS)) {
  LOOKS[id.replace(/_rounds$/, '_pistol_rounds')] = look;
}

export function roundLook(roundId) {
  return Object.hasOwn(LOOKS, roundId) ? LOOKS[roundId] : PLAIN;
}
