import { NEIGHBOURHOOD_PROFESSIONS } from './neighbourhoodProfessions.js';
// Effects use this paint on their edges and sparks. The bright centre keeps a
// slash readable over scenery and leaves elemental spell colours recognisable.
const COLOURS = {
  rogue: '#388f91',
  swordsman: '#649cd7',
  corsair: '#55c9e2',
  paladin: '#eab546',
  knight: '#6678d9',
  berserker: '#c95e4b',
  juggernaut: '#858997',
  gladiator: '#ce993f',
  lancer: '#9cc9f7',
  brawler: '#ee8d7b',
  samurai: '#bc4e76',
  halberdier: '#a97852',
  monk: '#75c29d',
  merchant: '#a2689e',
  archer: '#a4c663',
  ranger: '#4caa72',
  pistoler: '#38b7ad',
  sniper: '#a0a66e',
  ninja: '#8967c8',
  wizard: '#9d96f0',
  sorcerer: '#c05ecf',
  priest: '#f1d9ae',
  zealot: '#ee763e',
  dancer: '#e687ba',
  hawker: '#c34c40', fisher: '#487b86', tailor: '#bd5372',
  delivery_rider: '#209f9d', tuition_teacher: '#8562b7', civil_servant: '#5485bd',
  policeman: '#4677a8', ns_regular: '#768f47', unemployed: '#b88a36',
  firefighter: '#d64c35', staff_nurse: '#37ab93', estate_technician: '#98a929',
  bus_captain: '#85476c', barber: '#a6497c', florist: '#c673a1', wildlife_rescuer: '#6c8762',
  social_influencer: '#e8569a', financial_advisor: '#2f7d5c',
  property_agent: '#e3a92b', middle_manager: '#6b7a99',
  startup_founder: '#5d7194', personal_trainer: '#f07c2a',
  ...Object.fromEntries(NEIGHBOURHOOD_PROFESSIONS.map(({ id, colour }) => [id, colour])),
  grab_driver: '#009758',
};

function paint(colour) {
  const channels = [1, 3, 5].map((i) => Number.parseInt(colour.slice(i, i + 2), 16));
  const light = channels.map((value) => Math.round(value + (255 - value) * 0.55).toString(16).padStart(2, '0')).join('');
  return Object.freeze({ colour, light: `#${light}`, rgb: channels.join(',') });
}

export const CLASS_ACCENTS = Object.freeze(Object.fromEntries(Object.entries(COLOURS).map(([id, colour]) => [id, paint(colour)])));
export const classAccent = (id) => Object.hasOwn(CLASS_ACCENTS, id) ? CLASS_ACCENTS[id] : null;
