import { RAIL_STATIONS, STATION_BY_ID } from '../data/transport.js';

// Each line has a home key and an eight-bar progression. Branches keep
// their parent’s key, but take a different path back to the tonic.
const C = [48, 55, 60, 64, 69], Am = [45, 55, 60, 64, 67], F = [41, 53, 60, 64, 69];
const Dm = [50, 57, 60, 65, 67], G = [43, 55, 60, 62, 69], Em = [40, 55, 60, 64, 67];
const garden = [C, Am, F, G, Em, F, G, C];
const river = [F, C, Am, G, F, Dm, G, C];
const street = [Am, F, C, Em, Dm, Am, G, C];
const lines = {
  NS: [0, garden], EW: [2, river], CG: [2, garden],
  NE: [-2, street], CC: [3, garden], DT: [-3, river], DE: [-3, street],
  TE: [5, river], JS: [-1, garden], JE: [-1, street], JW: [-1, river],
  CR: [4, street], CP: [4, garden],
};

// Instrument, picking pattern and pulse follow the streets above the station.
const arrangements = {
  garden: ['flute', 'still', 50], waterfront: ['keys', 'tide', 48],
  estate: ['mallet', 'gentle', 52], heritage: ['pluck', 'still', 49],
  city: ['keys', 'rolling', 54], market: ['pluck', 'rolling', 55],
  campus: ['bell', 'gentle', 51], industrial: ['mallet', 'tide', 53],
  airport: ['bell', 'still', 48], sport: ['mallet', 'rolling', 56],
};

// Short pentatonic calls leave the fourth bar clear for the accompaniment.
// A second call answers more softly before the final held note.
const calls = [
  [[[0.5, 67, 1.2], [2, 72, 1.6]], [[1, 76, 2.1]], [[0.5, 74, 1.5], [2.5, 72, 1]]],
  [[[1, 76, 2.2]], [[0.5, 74, 1.4], [2, 69, 1.5]], [[1, 67, 2.4]]],
  [[[0.75, 69, 1.5], [2.5, 67, 1]], [[0.5, 64, 2.4]], [[1.5, 67, 1.9]]],
  [[[0.5, 72, 2.2]], [[1, 67, 1.2], [2.5, 69, 1]], [[0.75, 74, 2.1]]],
  [[[1.25, 64, 1.6]], [[0.5, 67, 1.2], [2, 72, 1.4]], [[0.5, 69, 2.6]]],
  [[[0.5, 76, 0.7], [1.5, 79, 1.6]], [[1, 74, 1.9]], [[0.5, 76, 0.9], [2, 72, 1.6]]],
  [[[0.75, 74, 1.5], [2.5, 69, 1.2]], [[1.25, 72, 1.8]], [[0.5, 67, 2.5]]],
  [[[0.5, 67, 0.9], [1.75, 69, 1.7]], [[1, 72, 1.5], [2.75, 74, 1]], [[1, 76, 2]]],
];

function neighbourhoodScore({ name, codes, line, theme }) {
  const [shift, progression] = lines[line];
  const [lead, pattern, bpm] = arrangements[theme];
  // The code keeps each pair of phrases stable when another station opens.
  // Reserve the sixth set of answers for infill stops such as Brickland.
  const number = parseInt(codes[0].slice(2), 10) - 1;
  const call = number % calls.length;
  const group = codes[0].endsWith('A') ? 5 : Math.floor(number / calls.length);
  const answer = (call * 3 + group + 1) % calls.length;
  const play = (phrase, volume) => calls[phrase].map(bar => bar.map(([beat, note, length], i) =>
    [beat, note + shift, length, volume - i * 0.07]));
  return {
    title: 'Postcard from ' + name, lead, pattern, bpm,
    chords: progression.map(chord => chord.map(pitch => pitch + shift)),
    melody: [...play(call, 0.49), [], ...play(answer, 0.42), [[0.75, 72 + shift, 2.5, 0.37]]],
  };
}

// Chinatown, Marina Bay and Gardens by the Bay keep their original scores.
export const RAIL_THEMES = Object.fromEntries(RAIL_STATIONS
  .filter(station => !STATION_BY_ID[station.id])
  .map(station => [station.name, neighbourhoodScore(station)]));
