// Paint the Summit bosses' effects on the ground behind their feet. The
// head, break targets and area above the sprite stay clear at every phase.
const ink = '#19273e';
const paths = new Map();
function path(d) {
  let p = paths.get(d);
  if (!p) { p = new Path2D(d); paths.set(d, p); }
  return p;
}

// Each brush shape has a body and a smaller lit face. Its origin is the
// contact point with the ground, nine units out from the boss's centre.
const spray = [
  'M-4 0 Q0 0 2 -4 C3 -7 7 -8 8 -4 Q5 -6 5 -3 Q7 -4 9 -3 Q7 -3 6 -1 Q4 2 -4 0Z',
  'M-1 0 Q2 -1 3 -4 Q4 -7 7 -5 Q4 -6 4 -3 Q4 -1 -1 0Z M4 0 Q5 -2 7 -2 Q6 0 4 0Z',
];
const shale = [
  'M-4 0 L-1 -5 L2 -6 L3 -2 L5 -4 L8 -3 L6 0 L1 1Z M4 -6 L5 -8 L7 -7 L6 -5Z',
  'M-1 -5 L2 -6 L1 -2 L-3 0Z M5 -4 L8 -3 L5 -2 L3 -2Z M4 -6 L5 -8 L6 -7Z',
];
const leaf = [
  'M-4 0 Q-1 -1 1 -5 Q3 -8 7 -8 Q7 -4 3 -2 Q6 -3 9 -2 Q6 2 1 0Z',
  'M-2 0 Q1 -1 2 -4 L6 -7 Q4 -3 -2 0Z M2 0 Q5 -2 8 -2 Q6 0 2 0Z',
];
const petals = [
  'M-2 -1 C-4 -6 1 -7 2 -3 C6 -9 10 -4 5 -2 C9 -1 5 2 1 0Z M6 -7 Q5 -10 9 -9 Q9 -7 6 -7Z',
  'M-1 -4 Q2 -3 1 0Z M2 -1 Q4 -5 7 -4 Q4 -4 2 -1Z M2 -1 Q4 -2 6 -1Z M6 -7 L8 -9 L7 -7Z',
];
const fire = [
  'M-4 0 Q0 -1 -1 -5 L1 -4 C3 -5 2 -7 5 -9 Q4 -6 6 -5 L7 -6 Q8 -3 5 -2 L8 -2 Q6 1 1 1Z',
  'M-1 0 Q2 -1 2 -3 L3 -2 L4 -6 Q7 -3 4 -1 L6 -1 Q3 1 -1 0Z',
];
const wind = [
  'M-4 0 Q4 0 6 -4 Q8 -7 4 -6 Q9 -9 9 -5 Q9 0 -4 0Z M-2 -2 Q2 -3 4 -7 Q4 -3 -2 -2Z',
  'M1 -1 Q8 -3 8 -6 Q9 -3 1 -1Z M-1 -2 L3 -5 Q2 -3 -1 -2Z',
];
const arc = [
  'M-4 0 L2 -4 L1 -6 L9 -9 L4 -5 L6 -3Z M3 0 L7 -2 L9 -1Z',
  'M-2 0 L4 -4 L3 -5 L7 -8 L2 -6 L3 -4Z M4 0 L7 -2 L8 -1Z',
];
const mist = [
  'M-5 0 Q-2 -3 1 -2 C6 -2 2 -8 8 -8 C5 -6 9 -3 4 -2 Q7 -3 9 -1 Q5 -2 3 0 Q1 1 -5 0Z',
  'M-3 0 Q-1 -2 2 -2 Q6 -2 6 -6 Q6 -2 3 -1Z',
];
const plumage = [
  'M-3 0 Q1 -1 2 -5 L2 -3 Q6 -4 8 -9 Q8 -5 5 -3 L8 -4 Q7 -1 3 -1 L5 0 Q3 1 -3 0Z',
  'M-1 0 Q4 -2 7 -6 Q5 -2 -1 0Z M3 -1 L7 -3 L5 -1Z',
];

// Separate silhouettes keep related hunts recognisable even when still.
export const SUMMIT_WAKES = {
  granite_tusker: [shale, shale, '#dffaff'],
  kelp_cavalier: [leaf, spray, '#cdfd9d'],
  orchid_mirage: [petals, wind, '#fff3c5'],
  monsoon_herald: [wind, arc, '#c8f7ff'],
  banyan_matriarch: [leaf, leaf, '#e7ff96'],
  pepper_viper: [fire, leaf, '#ffde74'],
  harvest_moon: [wind, petals, '#fff8c2'],
  glass_tide: [spray, shale, '#e9ffff'],
  ashen_huntsman: [mist, fire, '#ffd4ca'],
  railstorm: [shale, arc, '#ffe4a2'],
  rain_tree_stag: [spray, leaf, '#e8ffa0'],
  moonlit_siren: [mist, spray, '#e0faff'],
  obsidian_smith: [shale, fire, '#ffcd6c'],
  brass_widow: [arc, mist, '#fff2ad'],
  hungry_typhoon: [wind, spray, '#e4ffff'],
  beacon_keeper: [fire, mist, '#fff9dc'],
  quarry_king: [shale, wind, '#ffda70'],
  ink_emperor: [spray, mist, '#e9cfff'],
  twelve_oaks: [leaf, wind, '#fff6a9'],
  titan_of_the_strait: [arc, spray, '#8bfff9'],
  eclipse_hydra: [mist, arc, '#fbd7ff'],
  sunken_crown: [spray, plumage, '#ffea91'],
  ruby_garuda: [plumage, fire, '#ffdf89'],
  last_astrologer: [arc, wind, '#fff6b8'],
  void_jaws: [mist, shale, '#c8d5ff'],
  thousand_lamps: [fire, petals, '#fff4b0'],
  seven_suns: [fire, plumage, '#fff499'],
  starfall_lion: [plumage, arc, '#d8fdff'],
  keeper_of_midnight: [mist, mist, '#dfa4ff'],
  dragon_of_first_light: [fire, arc, '#ffffda'],
  jade_bellkeeper: [shale, leaf, '#fff9a8'],
  lantern_maw: [spray, fire, '#fff2ae'],
  cinnabar_kiln: [fire, shale, '#ffc45c'],
  orchid_duchess: [petals, plumage, '#ffefc9'],
  black_squall: [wind, mist, '#c3e8ff'],
  crown_of_currents: [spray, spray, '#dbfff8'],
  pearl_diviner: [spray, petals, '#fff7ed'],
  iron_rain: [arc, shale, '#e2eeff'],
  banyan_wraith: [leaf, mist, '#eaffaf'],
  chainbreaker: [arc, fire, '#fff5b8'],
  silk_of_night: [mist, wind, '#ffe5ff'],
  equinox_merlion: [spray, arc, '#fffadf'],
};

export function drawSummitWake(c, boss, opts, t) {
  const shape = SUMMIT_WAKES[boss.id];
  if (!shape || opts.pet || typeof Path2D === 'undefined') return;
  const quiet = opts.calm || opts.still || opts.low || opts.trim;
  const marks = opts.partArt?.marks;
  const phase = Math.max(0, Math.min(3, (opts.entity?.phaseNumber || 1) - 1));
  const faded = marks?.[2]?.broken;
  const cast = !quiet && !faded && opts.castK > 0 ? Math.sin(opts.castK * Math.PI) : 0;
  const time = quiet ? 0 : t * .003;
  c.save();
  c.lineJoin = 'round';
  c.lineWidth = .85;
  c.strokeStyle = ink;
  for (let i = 0; i < 2; i++) {
    const [body, light] = shape[i];
    const pulse = quiet ? 0 : Math.sin(time + i * 2.4);
    const height = (.68 + phase * .09 + pulse * .07 + cast * .32) * (marks?.[i]?.broken ? .52 : 1);
    c.save();
    c.scale(i ? 1 : -1, 1);
    c.translate(9.4 + i * .45, 12.8 - i * .45);
    c.globalAlpha *= faded ? .46 : .82;
    c.save();
    c.scale(.92 + cast * .08, height);
    c.stroke(path(body));
    c.fillStyle = !i && boss.id === 'equinox_merlion' ? '#83caff' : boss.color;
    c.fill(path(body));
    c.fillStyle = cast > .7 ? '#fff' : shape[2];
    c.fill(path(light));
    c.restore();
    // One glint per crossed health threshold, clear of the target ring.
    c.fillStyle = shape[2];
    for (let j = 0; j < phase; j++) {
      const x = 8.7 - j * 1.65, y = -height * (4 + j * 2.9) - .4 * pulse;
      c.beginPath();
      c.moveTo(x, y - 1.18); c.lineTo(x + .74, y); c.lineTo(x, y + 1.18); c.lineTo(x - .74, y);
      c.closePath(); c.stroke(); c.fill();
    }
    c.restore();
  }
  c.restore();
}

// Each field form grows a different feature out of its species silhouette.
// Work in the 34-unit painting's coordinates, before its world-size correction.
// The parts on top cover each root and keep faces, weapons and feet readable.
// Entries hold the base colour, reflected light, silhouette and lit facets.
export const SUMMIT_TRAITS = {
  __proto__: null,
  kilnback_beetle: ['#e84b24', '#ffe669',
    'M-12 -1 Q-17 -8 -13 -14 L-11 -10 Q-10 -16 -5 -17 Q-7 -14 -4 -12 L-1 -15 Q1 -11 -2 -6 Z',
    'M-12 -4 Q-14 -8 -13 -10 L-11 -8 L-8 -13 Q-8 -9 -5 -10 L-5 -5 Z'],
  copper_kite: ['#c76335', '#ffc56b',
    'M1 -12 Q-7 -9 -13 -16 Q-13 -12 -10 -10 L-15 -11 Q-12 -6 -8 -6 L-11 -4 Q-3 -4 2 -7 Z',
    'M-11 -13 Q-7 -10 -2 -10 Q-7 -8 -11 -13 M-12 -9 Q-8 -8 -4 -8 Q-8 -6 -12 -9'],
  brassclaw: ['#b37a39', '#ffe987',
    'M-11 1 L-14 -4 L-11 -6 L-13 -9 L-10 -12 L-7 -10 L-5 -14 H-2 L-1 -9 L2 -10 L4 -4 Z',
    'M-11 -5 L-8 -8 L-5 -7 L-4 -4 L-7 -5 L-9 -3 Z M-4 -12 H-3 L-2 -9 H-5 Z'],
  cauldron_toad: ['#189982', '#a0ffbb',
    'M-12 0 C-19 -6 -13 -11 -9 -9 C-12 -15 -3 -16 -4 -10 Q1 -11 2 -6 L-3 -1 Z',
    'M-14 -5 Q-14 -9 -10 -8 Q-12 -7 -14 -5 M-8 -10 Q-9 -13 -6 -12 L-8 -10 Z'],
  ember_thread: ['#db422e', '#ffb444',
    'M0 -11 C-7 -10 -14 -14 -12 -19 C-18 -16 -15 -11 -12 -9 L-17 -10 Q-13 -4 -3 -5 Z',
    'M-14 -16 Q-14 -11 -6 -9 Q-13 -9 -14 -16 M-13 -8 L-6 -7 Q-11 -6 -13 -8'],
  smogwing: ['#77619c', '#d1b9ec',
    'M7 3 Q17 0 14 -5 C10 -11 20 -13 19 -8 Q16 -10 17 -6 Q22 3 13 5 Z',
    'M15 -6 Q13 -11 17 -10 Q15 -9 16 -6 Q18 -2 15 0 Q16 -3 15 -6 Z', true],
  prism_owl: ['#67aedc', '#d5ffff',
    'M-3 -7 L-11 -12 L-8 -12 L-10 -19 L-3 -16 L0 -11 L7 -12 L14 -19 L13 -13 L16 -14 L11 -6 Z',
    'M-8 -17 L-4 -15 L-1 -10 Z M12 -16 L9 -9 L8 -12 Z'],
  bluecoat_mantis: ['#2473be', '#79dcff',
    'M-2 1 Q-16 -6 -15 -12 Q-10 -12 -7 -9 L-9 -15 Q-2 -13 2 -4 Z',
    'M-13 -10 Q-8 -9 -5 -4 Z M-7 -13 Q-3 -11 -1 -6 Z'],
  nectar_shade: ['#d8539e', '#ffd5b9',
    'M-5 -7 Q-12 -4 -16 -10 Q-18 -15 -12 -14 Q-15 -20 -10 -20 Q-7 -20 -6 -16 Q-2 -20 0 -16 Q2 -13 -5 -7 Z',
    'M-9 -11 L-14 -12 Q-12 -14 -9 -11 M-9 -12 L-11 -18 Q-8 -17 -9 -12 M-8 -11 L-5 -16 Q-3 -14 -8 -11'],
  mossback: ['#468445', '#baec66',
    'M-6 4 Q-6 -2 -10 -5 L-5 -4 Q-9 -8 -7 -11 Q-2 -11 -1 -6 Q0 -10 5 -11 L4 -7 L8 -8 Q7 -1 2 3 Z',
    'M-3 -1 L-6 -9 Q-2 -7 -3 -1 M0 -2 Q0 -7 3 -9 Z M1 -1 Q3 -5 6 -6 Z'],
  glasshorn_stag: ['#5dbee5', '#d8feff',
    'M2 -12 L-7 -17 L-9 -22 L-4 -19 L-2 -22 L1 -15 L5 -14 L8 -22 L10 -19 L14 -22 L12 -16 L7 -12 Z',
    'M-7 -20 L-1 -16 L-6 -17 Z M-2 -20 L0 -16 L-2 -17 Z M12 -20 L8 -15 L11 -17 Z'],
  nightjar_lynx: ['#774ca3', '#e3afff',
    'M1 -4 Q-6 -9 -6 -17 L-3 -14 L-2 -18 Q-1 -12 5 -10 Q10 -11 13 -17 L13 -14 L16 -16 Q15 -9 9 -5 Z',
    'M-4 -13 L1 -9 Q-3 -9 -4 -13 M13 -12 L9 -9 Q12 -9 13 -12'],
  stormglass_ray: ['#338db8', '#e1ffb7',
    'M-14 -1 L-19 -9 L-15 -8 L-17 -15 L-12 -13 L-13 -19 L-5 -10 L-10 -11 L-7 -6 Z',
    'M-14 -13 L-9 -11 L-14 -12 L-12 -6 L-16 -8 L-14 -5 L-17 -8 L-14 -8 Z'],
  anchorback: ['#597482', '#f8c687',
    'M-5 -2 L-10 -10 Q-15 -7 -17 -14 L-13 -13 L-14 -12 Q-8 -11 -8 -16 L-10 -16 L-7 -19 Q-4 -16 -7 -12 L1 -5 Z',
    'M-9 -11 L-7 -12 L-3 -6 Z M-16 -13 Q-13 -10 -11 -12 Q-13 -9 -16 -13'],
  tideweaver: ['#27b6b1', '#d6fff4',
    'M3 1 C-6 -2 -7 11 -14 7 C-18 4 -14 0 -11 3 Q-14 4 -12 5 C-9 7 -9 -6 4 -3 Z',
    'M-14 6 C-8 11 -8 -2 0 -1 C-7 0 -8 12 -14 6'],
  shard_lancer: ['#618dcc', '#dbffff',
    'M-2 -9 L5 -16 L5 -13 L12 -17 L11 -13 L19 -13 L11 -7 Z',
    'M1 -10 L10 -15 L8 -12 Z M7 -10 L16 -12 L11 -10 Z'],
  bronze_oath: ['#aa4f2d', '#ffc15b',
    'M1 -12 C-3 -22 -17 -21 -16 -9 Q-14 -12 -12 -11 L-13 -8 Q-8 -14 0 -8 Z',
    'M-14 -13 Q-11 -19 -5 -16 Q-11 -16 -14 -13 M-9 -13 Q-6 -15 -3 -13 Z'],
  kiln_sentinel: ['#b3d5f9', '#326cb6',
    'M-12 0 L-13 -10 L-9 -8 L-8 -14 L-4 -12 L-1 -17 L4 -11 L1 -3 Z',
    'M-12 -8 L-8 -6 L-7 -11 L-3 -9 L-1 -14 L2 -11 L-1 -12 L-2 -7 L-6 -9 L-7 -4 Z'],
  comet_hare: ['#ed709a', '#fff0bf',
    'M-5 4 Q-18 5 -19 -6 L-15 -3 Q-19 -8 -16 -12 Q-14 -5 -6 -6 L-9 -3 L-3 0 Z',
    'M-16 -8 Q-14 -4 -10 -4 L-12 -2 L-7 1 Q-15 -1 -16 -8'],
  dawncarver: ['#ef9529', '#fff594',
    'M1 -3 Q-3 -10 0 -16 L3 -12 Q4 -16 10 -18 L8 -14 Q12 -16 15 -15 Q9 -12 9 -5 Z',
    'M0 -13 L3 -7 Q0 -9 0 -13 M4 -10 L8 -16 Q5 -15 4 -10 M6 -10 L12 -14 L9 -11 Z'],
  cloudspinner: ['#5a8ad9', '#d9f8ff',
    'M0 -5 Q1 -15 7 -18 Q12 -20 14 -15 Q16 -10 10 -11 C15 -15 5 -19 4 -7 Z',
    'M2 -9 Q4 -18 11 -17 Q5 -16 2 -9 M12 -16 Q15 -14 12 -12 Z', true],
  solstice_koi: ['#df6634', '#ffe46a',
    'M-5 -10 Q-16 -10 -16 -17 L-11 -15 L-12 -20 Q-6 -19 -3 -16 L-4 -20 Q3 -20 6 -12 Z',
    'M-14 -15 Q-10 -15 -7 -12 Z M-10 -18 L-4 -13 Q-9 -14 -10 -18 M-2 -18 Q3 -17 3 -13 Z'],
  moonwake_drake: ['#6ea0d7', '#e6faff',
    'M-8 -8 Q-16 -12 -12 -19 Q-10 -14 -3 -15 Q6 -15 9 -20 Q10 -13 3 -9 Z',
    'M-11 -15 Q-2 -11 7 -16 Q-2 -9 -11 -15'],
  zenith_firebird: ['#ffb647', '#fffeeb',
    'M-7 5 Q-21 0 -18 -11 L-15 -7 Q-16 -13 -11 -18 Q-12 -11 -6 -12 L-4 -8 Q-14 -5 -7 5 Z',
    'M-12 -14 Q-12 -10 -8 -10 Q-15 -7 -12 0 Q-17 -6 -12 -14 M-17 -8 Q-16 -3 -13 0 Q-17 -2 -17 -8'],
};

export function drawSummitTraits(c, trait, rig, t, opts) {
  if (typeof Path2D === 'undefined') return;
  opts?.sprites?.flush();
  c.save();
  const body = rig?.body?.(t, opts);
  if (body) c.transform(body.sx, 0, -body.lean, body.sy, 13.5 * body.lean, 13.5 * (1 - body.sy) + body.dy);
  const shape = path(trait[2]), facet = path(trait[3]);
  c.lineJoin = 'round';
  c.lineWidth = 1.45;
  c.strokeStyle = ink;
  for (let side = 0; side < (trait[4] ? 2 : 1); side++) {
    if (side) c.scale(-1, 1);
    c.stroke(shape);
    c.fillStyle = trait[0];
    c.fill(shape);
    c.fillStyle = trait[1];
    c.fill(facet);
  }
  c.restore();
}
