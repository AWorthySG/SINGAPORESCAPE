import { spaceResources } from './resourcelevels.js';

export const TEXTILE_METHODS = [
  { id: 'stamp', name: 'Stamp wax', use: 'A carved block repeats one motif.' },
  { id: 'canting', name: 'Draw with a canting', use: 'A fine wax pen traces narrow outlines.' },
  { id: 'brush', name: 'Brush on wax', use: 'A brush protects broad areas of cloth.' },
  { id: 'dip', name: 'Dip in dye', use: 'A dye bath colours the cloth that the wax leaves bare.' },
];

const stamp = { method: 'stamp', clue: 'Repeat the same motif at even intervals.' };
const canting = { method: 'canting', clue: 'Keep the slim outline clear of dye.' };
const brush = { method: 'brush', clue: 'Keep a broad patch of cloth clear of dye.' };
const dip = { method: 'dip', clue: 'Give the exposed cloth its next colour.' };

export const TEXTILE_SWATCHES = {
  chilli: { ...stamp, clue: 'Repeat an identical wax flower across the cloth.' },
  pandan: { ...canting, clue: 'Keep each fine leaf vein clear of dye.' },
  sireh: { ...stamp, clue: 'Repeat the same wax star between the leaves.' },
  butterfly: { ...dip, clue: 'Colour the bare cotton between the waxed petals.' },
  ginger: { ...brush, clue: 'Keep the wide flower petals clear of the darker dye.' },
  mangosteen: { ...canting, clue: 'Preserve a fine outline around the fruit.' },
  orchid: { ...stamp, clue: 'Repeat the same wax orchid along the scarf.' },
  roselle: { ...dip, clue: 'Fill the spaces around the waxed roselle petals with crimson dye.' },
  cloudleaf: { ...canting, clue: 'Trace the fine cloudleaf veins before the dye bath.' },
};

// The market supplies one practice cloth. Chinatown has room for larger pieces and several dye baths.
export const TEXTILE_PROJECTS = spaceResources([
  { id: 'market_sampler', name: 'Market wax-resist sampler', level: 1, xp: 4, free: true, coins: 0, dyes: [],
    art: 'chilli', hue: 0, colours: ['#934b49', '#f8e2a4', '#cd7158'], motif: 'flower', steps: [stamp, dip] },
  { id: 'kampong_panel', name: 'Kampong floral panel', level: 25, xp: 400, coins: 24, dyes: [['chilli', 1], ['pandan_leaves', 2]],
    art: 'chilli', hue: -15, colours: ['#b3484c', '#f5dd9f', '#385f4e'], motif: 'flower', steps: [stamp, canting, dip] },
  { id: 'peranakan_tiles', name: 'Peranakan tile hanging', level: 50, xp: 640, coins: 24, dyes: [['sireh_leaf', 2], ['pandan_leaves', 1]],
    art: 'sireh', hue: -17, colours: ['#3a6767', '#ebdba7', '#c07963'], motif: 'tile', steps: [canting, dip, stamp, dip] },
  { id: 'straits_evening', name: 'Straits evening batik', level: 75, xp: 1230, coins: 32, dyes: [['butterfly_pea', 2], ['sireh_leaf', 2]],
    art: 'pandan', hue: 102, colours: ['#414d88', '#e6d7ed', '#78a396'], motif: 'wave', steps: [brush, dip, canting, stamp, dip] },
  { id: 'heritage_hanging', name: 'Heritage gallery hanging', level: 99, xp: 2080, coins: 40, dyes: [['mangosteen', 3], ['butterfly_pea', 2]],
    art: 'sireh', hue: 55, colours: ['#5b4267', '#f2dfa2', '#cb7781'], motif: 'star', steps: [canting, dip, brush, stamp, dip, canting, dip] },
  // Past tier 99: bigger cloths in the endgame crops' colours, paying more a step (as the newest rocks and trees do).
  { id: 'garden_city_hanging', name: 'Garden city hanging', level: 150, xp: 5800, coins: 48, dyes: [['torch_ginger', 12], ['black_nutmeg', 8]],
    art: 'pandan', hue: 40, colours: ['#3f5e3c', '#f4dca0', '#d1665f'], motif: 'flower', steps: [stamp, dip, canting, brush, dip, stamp, canting, dip] },
  { id: 'starlit_sarong', name: 'Starlit sarong', level: 200, xp: 13000, coins: 56, dyes: [['starbloom', 4], ['butterfly_pea', 6]],
    art: 'sireh', hue: 120, colours: ['#2f3f7a', '#e8e2f6', '#9aa8e8'], motif: 'star', steps: [canting, dip, stamp, brush, dip, canting, stamp, brush, dip] },
  { id: 'moon_orchid_batik', name: 'Moon orchid batik', level: 300, xp: 32000, coins: 64, dyes: [['moon_orchid', 3], ['mangosteen', 5]],
    art: 'chilli', hue: 200, colours: ['#4b3f6b', '#f1e6f8', '#c9a4d8'], motif: 'wave', steps: [brush, dip, canting, stamp, dip, brush, canting, dip, stamp, dip] },
  { id: 'eternal_lotus_hanging', name: 'Eternal lotus hanging', level: 500, xp: 41000, coins: 80, dyes: [['eternal_lotus', 5], ['starbloom', 7]],
    art: 'sireh', hue: 20, colours: ['#6b4a2a', '#f8e7b0', '#e2a75c'], motif: 'tile', steps: [canting, dip, stamp, brush, dip, canting, stamp, dip, brush, canting, stamp, dip] },
]);
