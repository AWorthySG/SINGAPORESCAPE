// A visible cue for each visitor. The same names appear in the encounter
// guide and over the warning tiles.
const moves = {
  crumb: ['Cookie crumbs', 'single'], puff: ['Snowball toss', 'single'],
  mint: ['Mint spiral', 'nova'], cocoa: ['Cocoa splash', 'blast'],
  parcel: ['Surprise spring', 'tracking'], waffle: ['Butter pat', 'single'],
  pandan: ['Candle flare', 'nova'], bauble: ['Cracked glass', 'blast'],
  post: ['Express delivery', 'tracking'], truffle: ['Cocoa dust', 'nova'],
  jelly: ['Jelly bounce', 'blast'], holly: ['Berry pounce', 'tracking'],
  drum: ['Drum roll', 'nova'], globe: ['Pocket blizzard', 'blast'],
  dancer: ['Pirouette', 'nova'], rocker: ['Rocking gallop', 'tracking'],
  tinsel: ['Garland loop', 'blast'], wreath: ['Evergreen swoop', 'tracking'],
  lantern: ['Candle drift', 'single'], choir: ['High note', 'nova'],
  train: ['Steam whistle', 'blast'], kite: ['Kite dive', 'tracking'],
  sleigh: ['Sleigh skid', 'tracking'], comet: ['Starfall', 'blast'],
};
export function paradeMove(id) {
  const [name, pattern] = moves[id.slice('parade_'.length)];
  return { name, pattern, delay: pattern === 'tracking' ? 5 : 4 };
}

export const PARADE_ABILITIES = {
  parade_marzipan: {
    name: 'Icing on the Path', color: '#ffae7a', hazards: ['line', 'blast'],
    desc: 'The Mayor pipes a straight stripe of icing, then drops a gumdrop. Step sideways and leave the marked patch.',
    fx: [{ t: 'strike', mul: .8 }],
  },
  parade_clockwork: {
    name: 'Cymbal Crash', color: '#ffbf42', hazards: ['twin', 'nova', 'line'],
    desc: 'Two cymbals snap shut. Slip between the markings and back away when the drum sounds.',
    fx: [{ t: 'strike', mul: .58, hits: 2 }],
  },
  parade_aurora: {
    name: 'Ribbon of Frost', color: '#81fbe8', hazards: ['ring', 'chase', 'cross'],
    desc: 'A ribbon of light chills your feet. Move inside the ring, keep walking, then step off the cross.',
    fx: [{ t: 'strike', mul: .85 }, { t: 'dot', kind: 'chill', per: .11, ticks: 4 }],
  },
  parade_midnight: {
    name: 'Twelve Chimes', color: '#d7a4ff', hazards: ['meteors', 'cross', 'rain', 'ring'],
    desc: 'Three notes of the midnight bell draw life. Watch the falling stars and step inside the final ring.',
    fx: [{ t: 'strike', mul: .45, hits: 3, steal: .12 }],
  },
};

export const PARADE_MECHANICS = {
  parade_marzipan: { type: 'cast', name: 'Royal Icing', castTicks: 12, finalCastTicks: 10, opening: { ticks: 10, damage: 1.35 } },
  parade_clockwork: { type: 'adds', name: 'March of the Toys', id: 'parade_drum', n: 2, addScale: .3, opening: { ticks: 9, damage: 1.3 } },
  parade_aurora: { type: 'circle', name: 'Northern Lights', waves: 2, finalWaves: 3, opening: { ticks: 10, damage: 1.4 } },
  parade_midnight: { type: 'cast', name: 'The Last Second', castTicks: 7, finalCastTicks: 5, opening: { ticks: 9, damage: 1.4 } },
};
