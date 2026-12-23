// Enamel and gilt crests behind the summit bosses. The lower tips tuck
// underneath the head or shoulders. The sprite, damage marks and aim
// indicator are painted over them, so none of the ornaments are targets.
const ink = '#19273e', bronze = '#d88334', gold = '#ffd46a', ivory = '#fff6d3';

// Right half of the setting, mirrored at the hinge. Each pair describes
// the silhouette and the incised edge on its face.
const tusk = ['M1 3 Q12 4 15 -2 Q14 6 6 7 L3 10 Z', 'M6 5 Q11 4 13 2'];
const frond = ['M1 3 Q5 -1 13 -2 L10 1 L15 1 Q11 6 7 6 L5 9 Z', 'M4 5 Q7 2 11 0 M8 3 L11 3'];
const wing = ['M1 3 Q6 2 16 -3 Q15 0 12 2 L14 2 Q12 5 8 5 L10 6 L5 8 Z', 'M5 4 L12 1 M6 5 L10 4'];
const fork = ['M2 3 Q8 2 8 -2 L10 1 L13 -3 L13 1 L16 0 Q14 4 10 4 L5 8 Z', 'M5 4 L10 2 L12 1'];
const swell = ['M2 2 Q6 4 10 0 C14 -4 18 3 13 4 Q14 1 11 3 Q8 6 5 7 Z', 'M6 4 Q9 3 11 1'];
const steel = ['M2 2 L7 0 L13 0 L15 2 L11 3 L12 5 L7 5 L5 8 Z', 'M6 3 L9 1.6 L12 1.6'];
const flare = ['M2 2 Q6 3 9 -2 L9 1 Q12 1 15 -3 Q15 2 11 4 L13 4 Q10 7 6 7 Z', 'M5 5 Q10 4 12 1'];
const lace = ['M2 3 L11 -2 Q10 2 15 3 Q10 4 9 8 L5 6 Z', 'M4 3 L12 3 M7 2 L9 6'];
const scroll = ['M1 3 L5 1 C16 -5 17 5 11 5 Q8 5 10 2 C7 2 8 7 5 8 Z', 'M5 3 Q12 -1 12 2'];
const shard = ['M2 2 L13 -2 L10 2 L16 1 L11 5 L7 5 L5 9 Z', 'M6 2 L10 .5 M8 4 L12 3'];
const palm = ['M1 3 Q4 -2 9 -3 L8 0 Q11 -2 15 0 L12 2 L16 4 Q11 6 7 4 L5 8 Z', 'M5 3 Q9 1 13 3 M6 2 L8 -1'];
const pennant = ['M2 2 L7 0 L14 0 L12 3 L15 6 L8 5 L5 8 Z', 'M6 3 L10 2 L11 4'];

// Four-phase fights need room for a third stone on either shoulder. The
// three pairs of coordinates follow the curve of each setting as it opens.
const chimes = ['M1 3 Q7 3 12 -2 L16 -3 L15 1 L16 4 L13 6 L11 4 L9 8 L6 6 L4 9 Z',
  'M5 4 Q10 3 14 -1 M12 3 L14 4 M8 5 L9 6', [6, 3.8, 9.6, 2.6, 13.2, .8]];
const teeth = ['M2 2 Q9 3 16 -3 L15 3 L12 7 L12 3 L8 8 L8 5 L4 8 Z',
  'M5 3 Q11 3 15 0 M10 3 L9 5 M14 2 L13 4', [6, 3.4, 9.6, 2.9, 13.2, 1]];
const kilnRoof = ['M1 3 L8 -2 L8 0 Q13 1 16 -3 L15 2 L12 4 L14 6 L8 5 L4 8 Z',
  'M5 3 L7 1 Q11 3 14 .5 M7 4 L11 4', [6, 2.3, 9.6, 2.7, 13.2, 1.4]];
const plumage = ['M2 3 Q6 -4 9 -3 L9 0 C14 -6 18 -3 15 1 Q17 6 11 5 Q10 9 5 7 Z',
  'M5 5 C14 -5 17 -1 12 2 Q10 4 5 5 M6 2 L8 -1 M9 5 L13 4', [6, 2.1, 9.6, 2.5, 13.2, -.1]];
const gale = ['M1 2 L9 -2 L8 0 L16 -3 L13 1 L16 2 L9 5 L11 7 L4 6 Z',
  'M5 2 L10 1 L8 3 L13 2 M5 4 L8 5', [5.8, 2.8, 9.4, 1.9, 12.8, .5]];
const fins = ['M1 3 Q7 -2 12 -2 L11 0 L16 -1 L14 2 L16 4 L11 5 L12 7 Q6 7 3 5 Z',
  'M6 3 L10 0 M7 4 L13 2 M6 5 L10 5', [6, 2.4, 9.6, 1.4, 13.2, 2]];
const shell = ['M1 3 Q5 -4 9 -1 C10 -5 16 -5 14 0 C18 1 16 6 12 5 Q11 9 6 7 Z',
  'M5 4 L8 1 M6 5 L12 -1 M8 5 L14 3', [6, 2.5, 9.6, 1.7, 13.2, 2.3]];
const rivets = ['M1 3 L4 0 H7 V-2 H11 V0 H13 V-3 H16 V3 L13 5 H9 L7 7 H4 Z',
  'M5 2 H14 V0 M6 4 H11 M9 0 V1', [5.8, 2.7, 9.4, 1.6, 13.2, 2]];
const roots = ['M1 3 C5 -4 11 2 14 -3 Q17 -1 15 2 L16 6 L13 4 L11 8 L10 4 Q9 9 5 9 L6 5 Z',
  'M5 3 Q13 3 14 0 M8 3 L7 6 M12 2 L11 5', [5.9, 2.7, 9.5, 2.4, 13.1, 1.2]];
const links = ['M1 3 L6 0 H9 L12 -3 H16 L15 0 L16 2 L12 5 H9 L7 7 H4 Z',
  'M5 3 Q3 6 7 5 L10 3 Q12 0 8 1 Z M9 4 L13 1 L14 -1', [5.9, 3.7, 9.6, 2.4, 13.3, .4]];
const ribbons = ['M1 3 C6 -5 10 5 16 -3 L15 1 L16 3 Q13 6 9 5 Q11 8 15 7 Q9 12 5 6 Z',
  'M5 2 Q10 5 14 1 M7 5 Q8 8 11 8', [6, 2.5, 9.6, 3, 13.2, 2.1]];
const horizon = ['M1 3 L7 -2 L8 0 L12 -4 L12 0 L16 -2 Q16 5 10 5 Q7 5 5 8 Z',
  'M5 3 C9 -1 12 6 14 1 M8 4 L10 3 M10 0 L11 -1', [6, 2.3, 9.6, 1.5, 13.2, 2]];

// Each individual centrepiece has a different outline and inner engraving.
// Keep broad shapes so they still read at phone scale.
const crests = {
  granite_tusker: [tusk, 'M-5 3 L-4 -1 L0 -4 L4 -1 L5 3 L0 5 Z', 'M-3 -1 L0 1 L3 -1 M0 1 V4'],
  kelp_cavalier: [frond, 'M-4 -2 Q-1 -2 0 -4 Q1 -2 4 -2 V1 Q4 4 0 6 Q-4 4 -4 1 Z', 'M-2 0 L0 2 L2 0 M0 -2 V2'],
  orchid_mirage: [lace, 'M0 -2 C-3 -7 -6 -3 -4 0 C-8 2 -3 5 -1 3 Q0 7 2 3 C7 4 7 -2 4 0 C6 -4 2 -5 0 -2 Z', 'M-3 -1 L0 1 L3 -1 M0 1 V3'],
  monsoon_herald: [wing, 'M0 -4 L4 -4 L1 0 H4 L-2 6 L-1 2 H-4 Z', 'M1 -2 L-1 0'],
  banyan_matriarch: [palm, 'M-2 4 L-1 1 C-7 2 -6 -3 -3 -2 Q0 -7 3 -2 C7 -3 7 2 1 1 L3 5 L0 4 L-3 5 Z', 'M0 3 V-2 M0 1 L-3 -1 M0 0 L2 -1'],
  pepper_viper: [tusk, 'M-2 -4 Q-3 -2 0 -2 C6 -4 5 4 -3 5 Q0 2 -2 1 Q-5 0 -2 -4 Z', 'M-2 -1 L0 0 L2 -1 M2 1 Q1 3 0 3'],
  harvest_moon: [frond, 'M2 -4 C-6 -5 -6 5 0 5 Q4 5 5 1 C1 4 -3 -1 2 -4 Z', 'M-3 -1 Q-4 2 -1 3'],
  glass_tide: [swell, 'M-5 -1 L-3 -3 H3 L5 -1 L0 5 Z', 'M-4 -1 H4 M-2 -2 L0 4 L2 -2'],
  ashen_huntsman: [flare, 'M-5 -3 L-1 -1 H1 L5 -3 L4 2 L0 5 L-4 2 Z', 'M-3 0 L-1 1 M3 0 L1 1 M-1 3 H1'],
  railstorm: [steel, 'M-4 3 L-3 -3 H3 L4 3 L2 3 L4 5 H-4 L-2 3 Z', 'M-2 -1 H2 M-2 1 H-1 M1 1 H2'],
  rain_tree_stag: [fork, 'M0 -4 C2 -2 6 3 0 5 C-6 3 -2 -2 0 -4 Z', 'M-1 0 Q-2 2 0 3'],
  moonlit_siren: [swell, 'M-2 5 C-3 2 -7 -1 -4 -2 Q-2 -5 0 -3 Q2 -5 4 -2 C7 -1 3 2 2 5 Z', 'M-3 -1 L0 4 L3 -1 M0 3 V-2'],
  obsidian_smith: [steel, 'M-5 -2 H-1 V-3 H4 V0 L2 1 V3 L4 5 H-3 L-1 3 V1 Q-4 1 -5 -2 Z', 'M-2 -1 H2 M0 2 H1'],
  brass_widow: [lace, 'M-4 -3 H4 L2 0 L4 4 H-4 L-2 0 Z', 'M-2 -2 L0 0 L2 -2 M-2 3 L0 1 L2 3'],
  hungry_typhoon: [scroll, 'M-5 0 Q-3 -5 2 -3 L1 -2 Q6 -2 5 2 L3 1 Q1 6 -4 4 L-2 3 Q-6 3 -5 0 Z', 'M-3 0 C0 -3 4 0 1 2 Q-2 3 -1 0'],
  beacon_keeper: [flare, 'M-2 5 L-1 0 H-3 L-2 -2 L0 -4 L2 -2 L3 0 H1 L2 5 Z', 'M-1 -1 H1 M-1 2 L1 1'],
  quarry_king: [steel, 'M-5 3 L-2 -2 L0 0 L2 -4 L6 3 L0 5 Z', 'M0 2 L2 -2 L3 0 M-4 2 L-2 0'],
  ink_emperor: [scroll, 'M0 -4 Q8 0 3 4 L1 2 L0 6 L-1 2 L-3 4 Q-8 0 0 -4 Z', 'M-2 0 L0 2 L2 0'],
  twelve_oaks: [palm, 'M-4 -1 Q0 -4 1 -4 V-3 Q5 -2 4 0 L3 0 Q3 3 0 5 Q-3 3 -3 0 H-4 Z', 'M-3 0 H3 M-1 1 Q-1 2 0 3'],
  titan_of_the_strait: [pennant, 'M-1 -1 C-4 -4 4 -4 1 -1 H3 V0 H1 V3 L4 1 L3 0 L6 0 L5 3 L4 2 L0 6 L-4 2 L-5 3 L-6 0 H-3 L-4 1 L-1 3 V0 H-3 V-1 Z', 'M0 0 V3'],
  eclipse_hydra: [tusk, 'M-5 1 L-7 0 L-4 -1 C-2 -6 2 -6 4 -1 L7 0 L5 1 Q0 8 -5 1 Z', 'M-4 0 H4 M-2 -1 Q0 -4 2 -1'],
  sunken_crown: [swell, 'M-5 -2 L-2 0 L0 -4 L2 0 L5 -2 L3 4 H-3 Z', 'M-3 2 H3 M0 -1 V1'],
  ruby_garuda: [wing, 'M-4 -1 L0 -4 L4 -1 L2 3 L0 5 L-2 3 Z', 'M-3 -1 L0 -2 L3 -1 L0 3 Z'],
  last_astrologer: [pennant, 'M0 -5 L1 -1 L5 0 L1 1 L0 5 L-1 1 L-5 0 L-1 -1 Z', 'M0 -2 V2 M-2 0 H2'],
  void_jaws: [shard, 'M-5 -2 Q0 -4 5 -2 L3 4 L1 0 L0 2 L-1 0 L-3 4 Z', 'M-3 -1 Q0 -2 3 -1'],
  thousand_lamps: [scroll, 'M0 -4 L2 -2 Q6 0 2 3 H1 V5 H-1 V3 H-2 Q-6 0 -2 -2 Z', 'M-2 -2 H2 M-2 2 H2 M0 -1 V1'],
  seven_suns: [flare, 'M-3 3 Q-5 0 -3 -2 L-2 0 Q0 -1 0 -5 Q2 -4 2 -1 L4 -2 Q5 3 0 5 Z', 'M-1 3 L0 0 L1 3'],
  starfall_lion: [wing, 'M0 -4 L1 -1 H5 L2 1 L3 5 L0 3 L-3 5 L-2 1 L-5 -1 H-1 Z', 'M0 -2 V1 M-2 0 L0 1 L2 0'],
  keeper_of_midnight: [shard, 'M-4 -1 Q0 -5 4 -1 Q6 3 0 5 Q-6 3 -4 -1 Z', 'M-2 -1 L0 -2 L2 -1 M0 -1 V1 L2 2'],
  dragon_of_first_light: [fork, 'M-5 3 L-3 1 L-5 -2 L-1 -1 L0 -5 L1 -1 L5 -2 L3 1 L5 3 Z', 'M-3 2 Q0 -2 3 2 M-1 2 H1'],
  jade_bellkeeper: [chimes, 'M-5 3 Q-3 1 -3 -1 Q-3 -3 -1 -3 Q0 -6 1 -3 Q3 -3 3 -1 Q3 1 5 3 H2 Q0 6 -2 3 Z',
    'M-3 1 H3 M-1 -2 L-2 0 M0 3 V4'],
  lantern_maw: [teeth, 'M-5 1 Q-4 -3 -1 -3 Q1 -6 4 -3 L2 -2 L5 1 L3 5 L2 2 H-2 L-3 5 Z',
    'M-3 1 Q0 -3 3 1 M0 -2 V0'],
  cinnabar_kiln: [kilnRoof, 'M-4 -3 H4 L3 -1 Q7 2 3 5 H-3 Q-7 2 -3 -1 Z',
    'M-3 -1 H3 M-2 3 Q-2 1 0 0 Q3 2 1 3 M0 3 V2'],
  orchid_duchess: [plumage, 'M0 -2 Q0 -5 2 -5 Q4 -4 3 -1 Q7 -2 5 1 L2 2 Q3 4 0 6 Q-3 4 -2 2 L-5 1 Q-7 -2 -3 -1 Q-4 -4 -2 -5 Q0 -5 0 -2 Z',
    'M-2 -2 Q0 1 2 -2 M-3 0 L0 2 L3 0 M0 2 V4'],
  black_squall: [gale, 'M-5 -4 L-1 -2 H1 L5 -4 V1 L3 1 L4 3 L0 5 L-4 3 L-3 1 H-5 Z',
    'M-3 -1 L-1 0 M3 -1 L1 0 M-1 2 H1 L0 3 Z'],
  crown_of_currents: [fins, 'M-6 -2 L-3 0 L-3 -4 L0 -1 L3 -4 L3 0 L6 -2 L4 3 L0 5 L-4 3 Z',
    'M-4 1 Q-2 3 0 1 Q2 3 4 1 M-1 3 L0 4 L1 3'],
  pearl_diviner: [shell, 'M-3 0 C-5 -6 5 -6 3 0 L6 -1 Q5 4 0 5 Q-5 4 -6 -1 Z',
    'M-2 -1 Q-2 -3 0 -3 M-4 0 Q0 4 4 0 M0 2 V4'],
  iron_rain: [rivets, 'M-4 -3 H4 L5 1 L2 4 L0 6 L-2 4 L-5 1 Z',
    'M-3 -1 H3 L0 3 Z M0 0 V2 M-4 1 L-2 2 M4 1 L2 2'],
  banyan_wraith: [roots, 'M-5 -3 Q-2 -2 0 -5 Q2 -2 5 -3 L4 2 L2 1 L3 5 L0 3 L-3 5 L-2 1 L-4 2 Z',
    'M-3 -1 L-1 0 M3 -1 L1 0 M0 -3 V2'],
  chainbreaker: [links, 'M-4 1 Q-6 -4 0 -4 Q6 -4 4 1 L2 2 V5 H-2 V2 Z',
    'M-3 -1 L-1 0 L-3 1 Z M3 -1 L1 0 L3 1 Z M0 2 V4'],
  silk_of_night: [ribbons, 'M-5 -2 Q-1 0 0 -5 Q1 0 5 -2 L3 1 Q0 3 4 5 Q0 6 -2 3 Z',
    'M-3 0 Q0 2 2 0 M0 -2 V0 M-1 2 L1 4'],
  equinox_merlion: [horizon, 'M-5 0 L-3 -1 L-4 -4 L-1 -3 L0 -5 L1 -3 L4 -4 L3 -1 L5 0 L3 2 L4 4 L0 5 L-4 4 L-3 2 Z',
    'M0 -3 C5 1 -5 0 0 4 M-2 -1 V0 M2 1 V2'],
};

const paths = new Map();
function path(d) {
  let p = paths.get(d);
  if (!p) { p = new Path2D(d); paths.set(d, p); }
  return p;
}

function enamel(c, outline, colour, carving, detail) {
  const face = path(outline);
  c.strokeStyle = ink; c.lineWidth = 1.25; c.stroke(face);
  c.fillStyle = colour; c.fill(face);
  if (detail) {
    // An offset pale bevel over a dark cut gives the enamel a raised lip.
    const edge = path(carving);
    c.strokeStyle = '#502c40'; c.lineWidth = .8; c.stroke(edge);
    c.translate(0, -.34);
    c.strokeStyle = ivory; c.lineWidth = .45; c.stroke(edge);
    c.translate(0, .34);
  }
}

export function drawSummitRegalia(c, boss, opts, t) {
  const design = crests[boss?.id];
  if (!design || opts.pet || typeof Path2D === 'undefined') return;
  const [setting, face, carving] = design, sockets = setting[2];
  const quiet = opts.calm || opts.still || opts.low || opts.trim;
  const damage = opts.partArt?.marks;
  const stage = opts.entity?.phaseNumber || 1;
  const spent = damage?.[2].broken;
  const cast = !quiet && !spent && opts.castK > 0 ? Math.sin(opts.castK * Math.PI) : 0;
  const lift = quiet ? 0 : .24 * Math.sin(t * .0028) + .65 * cast;
  c.save();
  c.lineCap = c.lineJoin = 'round';
  c.translate(0, -22.2 - lift + (damage?.[0].broken ? .95 : 0));
  // Two hinged shoulders fan out as a spell gathers and fold in on a break.
  for (let side = -1; side <= 1; side += 2) {
    c.save();
    c.scale(side, 1);
    c.rotate((damage?.[1].broken ? .19 : 0) - cast * .12 - (stage - 1) * .085);
    const moon = boss.id === 'equinox_merlion' && side < 0;
    enamel(c, setting[0], damage?.[0].broken ? bronze : moon ? '#a7c4ff' : gold, setting[1], !opts.low && !opts.trim);
    // One inset stone per crossed HP threshold, even in a still frame.
    for (let i = 1; i < stage; i++) {
      c.save();
      if (sockets) c.translate(sockets[i * 2 - 2], sockets[i * 2 - 1]);
      else c.translate(5 + 3.5 * i, 1);
      c.scale(.75, 1);
      c.rotate(Math.PI / 4);
      c.fillStyle = ink;
      c.fillRect(-1.7, -1.7, 3.4, 3.4);
      c.fillStyle = i === 1 ? boss.color : i === 2 ? '#ff5238' : ivory;
      c.fillRect(-1, -1, 2, 2);
      c.restore();
    }
    c.restore();
  }
  c.fillStyle = ink;
  c.fill(path('M-3 2 H3 L2 11 H-2 Z'));
  c.fillStyle = gold;
  c.fill(path('M-2 2 H2 L1 10 H-1 Z'));
  enamel(c, face, spent ? '#83939e' : boss.color, carving, true);
  if (!quiet && cast > 0) {
    c.globalAlpha *= cast * .5;
    c.fillStyle = ivory;
    c.fill(path(face));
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
