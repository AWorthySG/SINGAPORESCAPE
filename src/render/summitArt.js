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
  const [setting, face, carving] = design;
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
    enamel(c, setting[0], damage?.[0].broken ? bronze : gold, setting[1], !opts.low && !opts.trim);
    // One inset stone per crossed HP threshold, even in a still frame.
    for (let i = 1; i < stage; i++) {
      c.save();
      c.translate(5 + 3.5 * i, 1);
      c.scale(.75, 1);
      c.rotate(Math.PI / 4);
      c.fillStyle = ink;
      c.fillRect(-1.7, -1.7, 3.4, 3.4);
      c.fillStyle = i === 1 ? boss.color : '#ff5238';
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
