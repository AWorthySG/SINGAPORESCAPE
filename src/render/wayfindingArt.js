import { ArtCache } from './artCache.js';

const FONT = '900 12px Nunito,"Trebuchet MS",sans-serif';
const SHOP_FONT = '800 12px Nunito,"Trebuchet MS",sans-serif';
const STATION_FONT = '700 12px Arial,sans-serif';
const STATION_CHIP_FONT = '700 9px Arial,sans-serif';
const STATION_WIDTH = 122, STATION_INSET = 6, STATION_GAP = 4;
const STATION_CHIP_H = 12, STATION_LINE_H = 12;
const MAX_WIDTH = 140, MAX_LINES = 3;
const INSET = 8, ICON_WIDTH = 16, ARROW_WIDTH = 15, LINE_HEIGHT = 13;
const BEARINGS = ['East', 'South-east', 'South', 'South-west', 'West', 'North-west', 'North', 'North-east'];
const ARROWS = '→↘↓↙←↖↑↗';
const STYLES = {
  oak: { light: '#f0cd91', dark: '#d3a366', edge: '#694432', grain: '#966341', text: '#35291e', trim: '#fbe1ad' },
  coast: { light: '#cfe8d8', dark: '#8fc5b6', edge: '#375c57', grain: '#448a80', text: '#173d3e', trim: '#e8f4de' },
  warning: { light: '#f8ce8c', dark: '#e9a870', edge: '#783b30', grain: '#aa5035', text: '#552422', trim: '#ffdfab' },
  mrt: { light: '#447784', dark: '#315a64', edge: '#2a444e', grain: '#8eb7b5', text: '#fffbec', trim: '#f5d89b' },
  ferry: { light: '#427b81', dark: '#32626d', edge: '#2b4852', grain: '#8cbdaf', text: '#fffbeb', trim: '#f0d8a4' },
};

const theme = (material, motif, light, dark, edge, grain, text, trim) => ({
  material, motif, palette: { light, dark, edge, grain, text, trim },
});
const REGIONS = {
  'Kampong Glam': theme('shophouse', 'dome', '#fff5dd', '#e7d9b9', '#294941', '#517d69', '#243a34', '#e9c681'),
  Chinatown: theme('timber', 'lantern', '#a94b40', '#813b36', '#4b302d', '#e2967c', '#fff0cc', '#e6b977'),
  'Marina Bay': theme('enamel', 'skyline', '#447584', '#316071', '#293e52', '#82a7b8', '#fff9eb', '#c1e0de'),
  'Gardens by the Bay': theme('enamel', 'supertree', '#586688', '#445477', '#343d5a', '#9da5be', '#fff7eb', '#b6d8ab'),
  'Sentosa Beach': theme('timber', 'palm', '#e7ddbb', '#b8d6c3', '#45645b', '#6c9c88', '#253f3b', '#fff1cb'),
  'Southern Islands': theme('timber', 'wave', '#cce8dc', '#9dcabe', '#42635c', '#6eab98', '#224a46', '#f5e7bd'),
  'Lazarus Island': theme('timber', 'shell', '#f0e4b8', '#c8d9bb', '#597269', '#7f9d86', '#27483e', '#fff1cb'),
  'Sisters’ Islands': theme('enamel', 'wave', '#5c9397', '#3f747e', '#31565f', '#86b9b7', '#fffae7', '#cde8ce'),
  'Kusu Island': theme('tile', 'turtle', '#ead7a6', '#d8b98a', '#795f44', '#aa805b', '#46392e', '#ecedc2'),
  'Pulau Semakau': theme('timber', 'mangrove', '#d8dec4', '#aabc9e', '#596c57', '#7d9477', '#263f37', '#ebdfae'),
  'Bukit Timah': theme('timber', 'ridge', '#cfbb93', '#ad976e', '#574934', '#8a734c', '#332d24', '#f6dfaf'),
  'MacRitchie Reservoir': theme('timber', 'water', '#beddce', '#88b7ab', '#466d66', '#678f83', '#183b3a', '#e4ebcf'),
  'Sungei Buloh Wetlands': theme('timber', 'mangrove', '#bbc79d', '#9ba375', '#4d604a', '#758259', '#273a2c', '#e3dfb1'),
  'Jurong Forest': theme('timber', 'leaf', '#c6d7ac', '#99b285', '#4f684b', '#718c63', '#243a29', '#eae3b8'),
  'Kranji Farmlands': theme('timber', 'rice', '#e9d9a5', '#c8ac73', '#786749', '#9b8955', '#453627', '#f9e9b6'),
  'Mandai Rainforest': theme('timber', 'fern', '#709376', '#496e59', '#324a3e', '#99b38b', '#fff4d9', '#ced8a2'),
  'Transit Road, Nee Soon Camp': theme('enamel', 'route', '#6f818d', '#51636e', '#344249', '#96a9af', '#fff8dd', '#e6cc85'),
  'Punggol Waterway': theme('enamel', 'bridge', '#4d8180', '#356b75', '#2c5057', '#8eb8b6', '#effbf1', '#b3d8c7'),
  'Coney Island': theme('timber', 'casuarina', '#d5ccaa', '#ada78b', '#66634c', '#8c9474', '#3b4333', '#eae1be'),
  'Pulau Ubin': theme('timber', 'stilt', '#ded1a6', '#bcad7d', '#665740', '#9c8659', '#463725', '#f8dfa5'),
  'Changi Coast': theme('enamel', 'beacon', '#d9e8dd', '#a3c5bf', '#47686d', '#729897', '#22434b', '#fce2af'),
  'Pulau Hantu': theme('stone', 'moon', '#b6aabf', '#968aa1', '#544b60', '#7d7288', '#312c40', '#e1d1dd'),
  'Wraith Run, Pulau Hantu': theme('stone', 'moon', '#71687e', '#5a566f', '#3a354a', '#9587a1', '#fff2dc', '#bdb0cb'),
  'Tekong Badlands': theme('stone', 'badlands', '#d7b693', '#bc987c', '#76564c', '#a77d66', '#482f2a', '#f2d6a6'),
  'Tuas Docklands': theme('enamel', 'hook', '#46788a', '#365768', '#2d4654', '#7199a5', '#fff7e2', '#e1be7e'),
  'Temasek Ruins': theme('stone', 'ruin', '#d6c2a0', '#b9a282', '#755c48', '#9e8364', '#45342b', '#eedeb5'),
  'The Wilderness': theme('timber', 'warning', '#d5af88', '#ac836b', '#693e35', '#9b6147', '#4d2924', '#f2cc9c'),
  'The Shadow Rift': theme('stone', 'rift', '#7b7191', '#5e5378', '#3d334c', '#a490b2', '#fff0e4', '#c7a6d6'),
  'The Celestial Peaks': theme('frost', 'peaks', '#d9ebf1', '#acc9dc', '#4b7089', '#7da1b6', '#263f59', '#f8fffe'),
  'The Endless Gate': theme('stone', 'portal', '#6a697e', '#53596e', '#3a3b53', '#8e91a9', '#fff3e9', '#dad0ef'),
};
const REGION_ALIASES = {
  Wilderness: 'The Wilderness', 'Celestial Peaks': 'The Celestial Peaks', 'Shadow Rift': 'The Shadow Rift',
  "St John's Island": 'Southern Islands', "Sisters' Islands": 'Sisters’ Islands',
};
const LEVEL = /:\s*(?:lvl|level)\.?\s*(\d+\+?)$/i;
const WORKSHOP_GLYPHS = [
  [/^workshops?\b/i, 'workshop'], [/^lumber\b|^sawmill\b/i, 'lumber'],
  [/^forge\b|^smithing\b/i, 'forge'], [/^enchant\w*\b/i, 'enchant'],
];

// Sign objects live as long as the island. Keep canvases for recently
// visited neighbourhoods, even if every sign has been seen in one trip.
const cache = new ArtCache(96);
export function clearWayfindingArtCache() { cache.clear(); }

function signStyle(obj, info) {
  if (obj.def?.type === 'ferry') return { material: 'enamel', palette: STYLES.ferry, motif: 'ferry' };
  const main = info.rows[0];
  const name = main.name.replace(/^\s*⚠\uFE0F?\s*/u, '').replace(LEVEL, '').trim();
  const key = REGION_ALIASES[name] || name;
  const named = Object.hasOwn(REGIONS, key) ? REGIONS[key] : null;
  const welcome = info.rows.length === 1 && !main.bearing;
  const local = REGIONS[info.region];
  const workshop = WORKSHOP_GLYPHS.find(([pattern]) => pattern.test(name))?.[1];
  const region = ((info.warning || welcome) && named) || local || named || (workshop && REGIONS['Kampong Glam']);
  if (/^shell shallows\b/i.test(info.label)) return { ...(region || { material: 'timber', palette: STYLES.coast }), motif: 'shell' };
  if (/^sailing landing\b/i.test(info.label)) return { ...(region || { material: 'timber', palette: STYLES.coast }), motif: 'ferry' };
  const skill = obj.art?.match(/^obj-sign-(mining|woodcutting|fishing|hunter)$/)?.[1];
  if (region?.material === 'shophouse') return { ...region, motif: skill || workshop || region.motif };
  if (region) return skill ? { ...region, motif: skill } : region;
  if (info.warning) return { material: 'timber', palette: STYLES.warning, motif: 'warning' };
  return { material: 'timber', palette: skill === 'fishing' ? STYLES.coast : STYLES.oak, motif: skill || info.kind };
}

function fitLine(ctx, text, width) {
  if (ctx.measureText(text).width <= width) return text;
  let cut = text;
  while (cut && ctx.measureText(`${cut}…`).width > width) cut = cut.slice(0, -1);
  return `${cut.trimEnd()}…`;
}

function wrap(ctx, text, width, rows) {
  const lines = [], words = text.split(/\s+/);
  let line = words.shift() || '';
  for (const word of words) {
    const next = `${line} ${word}`;
    if (ctx.measureText(next).width <= width || lines.length + 1 === rows) line = next;
    else { lines.push(fitLine(ctx, line, width)); line = word; }
  }
  lines.push(fitLine(ctx, line, width));
  return lines;
}

function layoutSign(ctx, obj, info, { motif, material }) {
  const source = obj.def?.type === 'ferry' ? [{ name: info.label }] : info.rows;
  const level = source[0].name.match(LEVEL)?.[1];
  const maxRows = MAX_LINES - Number(!!level);
  const rows = source.slice(0, maxRows).map(({ name, bearing }) => {
    const text = name.replace(/^\s*⚠\uFE0F?\s*/u, '').replace(LEVEL, '');
    const compass = BEARINGS.indexOf(bearing);
    const arrow = text ? ARROWS.indexOf(text.charAt(0)) : -1;
    return { name: arrow >= 0 ? text.slice(1).trimStart() : text, arrow: compass >= 0 ? compass : arrow };
  });
  const shops = material === 'shophouse';
  const arrows = rows.some(({ arrow }) => arrow >= 0);
  const lead = shops ? 26 : INSET + (motif ? ICON_WIDTH : 0);
  const end = shops ? (arrows ? 25 : 9) : INSET + (arrows ? ARROW_WIDTH : 0);
  const lines = [];
  for (const [i, { name, arrow }] of rows.entries()) {
    const room = maxRows - lines.length - (rows.length - i - 1);
    wrap(ctx, name, MAX_WIDTH - lead - end, room).forEach((text, j) => lines.push({ text, arrow: j === 0 ? arrow : -1, joint: i > 0 && j === 0 }));
  }
  if (level) lines.push({ text: `Lv ${level}`, level: true });
  const textWidth = Math.max(0, ...lines.map(({ text }) => ctx.measureText(text).width));
  const w = Math.min(MAX_WIDTH, Math.max(53, Math.ceil(textWidth + lead + end)));
  const boardH = 9 + LINE_HEIGHT * lines.length;
  return { w, boardH, h: boardH + (shops ? 11 : 7), lead, lines, arrows };
}

function layoutStation(ctx, label, badges = []) {
  ctx.font = STATION_CHIP_FONT;
  const chips = badges.map(badge => ({ ...badge, width: Math.ceil(ctx.measureText(badge.code).width) + 8 }));
  const chipsWidth = chips.length ? chips.reduce((width, chip) => width + chip.width, 0) + (chips.length - 1) * STATION_GAP : 12;
  ctx.font = STATION_FONT;
  const innerWidth = STATION_WIDTH - 2 * STATION_INSET;
  const stacked = chips.length > 0 && chipsWidth + STATION_GAP + ctx.measureText(label).width > innerWidth;
  const lead = STATION_INSET + (stacked ? 0 : chipsWidth + STATION_GAP);
  const lines = wrap(ctx, label, STATION_WIDTH - lead - STATION_INSET, 2);
  const textWidth = Math.ceil(Math.max(...lines.map(text => ctx.measureText(text).width)));
  const w = Math.max(60, lead + textWidth + STATION_INSET, chipsWidth + 2 * STATION_INSET);
  const boardH = 8 + lines.length * STATION_LINE_H + (stacked ? STATION_CHIP_H + 2 : 0);
  return { w, boardH, h: boardH + 6, chips, stacked, lead, lines };
}

function polygon(ctx, points) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
}

// Simple emblems stay recognisable at the same size as the painted lettering.
const REGIONAL_MOTIFS = {
  dome: [[[-5, 4], [-5, 1], [-3, 1], [-2, -2], [0, -4], [2, -2], [3, 1], [5, 1], [5, 4], [-5, 4]], [[0, -4], [0, -6]]],
  workshop: [[[-4, 4], [3, -3]], [[0, -3], [2, -5], [5, -2], [3, 0], [0, -3]], [[-4, -5], [4, 4]], [[-5, -3], [-2, -5]]],
  lumber: [[[-5, 2], [-4, 0], [-2, 0], [-1, 2], [-2, 4], [-4, 4], [-5, 2]], [[-1, 2], [0, 0], [3, 0], [4, 2], [3, 4], [0, 4], [-1, 2]], [[-3, -1], [-2, -4], [1, -4], [2, -1]]],
  forge: [[[-5, 0], [5, 0], [3, 2], [1, 2], [1, 4], [-1, 4], [-1, 2], [-3, 2], [-5, 0]], [[1, -5], [1, -2]], [[-3, -3], [-2, -2]], [[4, -3], [3, -2]]],
  enchant: [[[0, -5], [2, -1], [5, 0], [2, 1], [0, 5], [-2, 1], [-5, 0], [-2, -1], [0, -5]]],
  lantern: [[[-2, -4], [-4, -2], [-4, 1], [-2, 3], [2, 3], [4, 1], [4, -2], [2, -4], [-2, -4]], [[0, -6], [0, -4]], [[0, -3], [0, 5]]],
  skyline: [[[-6, 4], [6, 4]], [[-5, 4], [-5, -1], [-3, -1], [-3, 4]], [[-1, 4], [-1, -3], [1, -3], [1, 4]], [[3, 4], [3, -3], [5, -3], [5, 4]], [[-2, -4], [5, -4], [6, -5]]],
  supertree: [[[-5, -4], [0, -2], [5, -4], [2.5, 1], [1, 3], [1, 5]], [[-5, -4], [-2.5, 1], [-1, 3], [-1, 5]], [[0, -2], [0, 3]]],
  palm: [[[-1, 5], [0, 1], [1, -2]], [[-5, 0], [-4, -3], [1, -2], [1, -5]], [[1, -2], [4, -3], [6, -1]]],
  wave: [[[-6, 1], [-4, -1], [-2, -1], [0, 1], [2, 1], [4, -1], [6, -1]], [[-6, 4], [-4, 2], [-2, 2], [0, 4], [2, 4], [4, 2], [6, 2]]],
  turtle: [[[-5, 0], [-3, -3], [2, -3], [4, -1], [6, 0], [4, 1], [2, 3], [-3, 3], [-5, 0]], [[-3, -1], [0, 0], [2, -2]], [[0, 0], [2, 2]]],
  ridge: [[[-6, 4], [-2, -3], [0, -1], [2, -4], [6, 4]], [[-6, 4], [6, 4]]],
  water: [[[0, -6], [-3, -1], [-3, 2], [-1, 4], [1, 4], [3, 2], [3, -1], [0, -6]], [[-1, 2], [0, 2.7]]],
  mangrove: [[[-5, 5], [-1, 1], [-1, -3], [1, -3], [1, 1], [5, 5]], [[-4, 4], [0, 3], [4, 4]], [[-4, -2], [-3, -5], [3, -5], [4, -2]]],
  leaf: [[[0, 5], [-4, 1], [-4, -3], [0, -4], [5, -5], [4, 0], [2, 3], [-2, 3]], [[-4, 5], [3, -2]]],
  rice: [[[1, 5], [0, -5]], [[0, -2], [-3, -4]], [[0, -1], [3, -4]], [[0, 1], [-3, -1]], [[1, 2], [4, -1]]],
  fern: [[[-3, 5], [0, 1], [3, -5]], [[0, 1], [-4, 1]], [[0, 1], [4, 1]], [[1, -1], [-2, -3]], [[1, -1], [5, -1]], [[2, -3], [0, -5]]],
  route: [[[-6, 4], [-2, -4]], [[6, 4], [2, -4]], [[0, 4], [0, 1]], [[0, -1], [0, -4]]],
  bridge: [[[-6, 3], [6, 3]], [[-5, 3], [-5, 0], [0, -3], [5, 0], [5, 3]], [[-2, 2], [-2, -1]], [[2, 2], [2, -1]]],
  casuarina: [[[0, 5], [0, -5]], [[-5, 0], [-2, -2], [0, -4], [2, -2], [5, 0]], [[-4, 3], [-2, 0], [0, -1], [2, 0], [4, 3]]],
  stilt: [[[-5, -1], [0, -5], [5, -1]], [[-4, -1], [4, -1], [4, 2], [-4, 2], [-4, -1]], [[-3, 2], [-3, 5]], [[3, 2], [3, 5]]],
  beacon: [[[-3, 5], [-2, -2], [2, -2], [3, 5], [-3, 5]], [[-3, -2], [0, -5], [3, -2]], [[-4, 0], [-6, -1]], [[4, 0], [6, -1]]],
  moon: [[[2, -5], [-1, -5], [-4, -2], [-4, 2], [-2, 4], [2, 4], [5, 2], [2, 2], [0, 0], [0, -2], [2, -5]]],
  badlands: [[[-6, 4], [-4, 0], [-3, 0], [-2, -4], [2, -4], [3, 1], [5, 1], [6, 4], [-6, 4]]],
  hook: [[[1, -5], [1, -1], [2.5, 0], [2.5, 2], [1, 4], [-2, 4], [-4, 2], [-4, 0]], [[-2, -5], [4, -5]]],
  ruin: [[[-5, 4], [5, 4]], [[-4, 4], [-4, -2], [-2, -2], [-2, -4], [3, -4], [3, -1], [4, -1], [4, 4]], [[0, 4], [0, 0], [2, 0], [2, 4]]],
  rift: [[[1, -6], [-2, -2], [1, -1], [-1, 2], [2, 3], [0, 6]], [[-2, -2], [-5, -1]], [[2, 3], [5, 1]]],
  peaks: [[[-6, 4], [-2, -2], [0, 1], [2, -4], [6, 4], [-6, 4]], [[-4, -6], [-4, -2]], [[-6, -4], [-2, -4]]],
  portal: [[[-5, 5], [-5, -1], [-3, -4], [0, -5], [3, -4], [5, -1], [5, 5]], [[-2, 5], [-2, 0], [0, -2], [2, 0], [2, 5]]],
};

function paintMotif(ctx, motif, x, y, palette) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = palette.text;
  ctx.strokeStyle = palette.edge;
  ctx.lineWidth = .75;
  const local = REGIONAL_MOTIFS[motif];
  if (local) {
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath();
    for (const [first, ...points] of local) {
      ctx.moveTo(...first);
      for (const point of points) ctx.lineTo(...point);
    }
    ctx.lineWidth = 2.4; ctx.strokeStyle = palette.trim; ctx.stroke();
    ctx.lineWidth = 1.2; ctx.strokeStyle = palette.text; ctx.stroke();
  } else if (motif === 'shell') {
    ctx.beginPath();
    ctx.moveTo(-2, 4);
    ctx.bezierCurveTo(-4, 3, -7, -1, -5, -3);
    ctx.quadraticCurveTo(-4, -4, -3, -3.5);
    ctx.quadraticCurveTo(-2, -6, 0, -4.5);
    ctx.quadraticCurveTo(2, -6, 3, -3.5);
    ctx.quadraticCurveTo(4.5, -4.5, 5.5, -2);
    ctx.quadraticCurveTo(6, 0, 2, 4);
    ctx.closePath();
    ctx.fillStyle = '#f0bd92';
    ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#ac6d5e';
    ctx.beginPath();
    for (const dx of [-3, 0, 3]) { ctx.moveTo(0, 3); ctx.lineTo(dx, -2.7); }
    ctx.stroke();
  } else if (motif === 'warning') {
    polygon(ctx, [[0, -6], [6, 5], [-6, 5]]);
    ctx.fillStyle = '#fef1d1'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = palette.text;
    ctx.fillRect(-.6, -2.5, 1.2, 4); ctx.fillRect(-.6, 2.4, 1.2, 1.2);
  } else if (motif === 'mrt') {
    ctx.fillRect(-4, -4, 8, 8);
    ctx.fillStyle = palette.edge;
    ctx.fillRect(-2.8, -2.7, 5.6, 3.1);
    ctx.fillStyle = palette.trim;
    ctx.fillRect(-3, 2, 1, 1); ctx.fillRect(2, 2, 1, 1);
  } else if (motif === 'ferry' || motif === 'fishing') {
    polygon(ctx, [[-6, 0], [6, 0], [3, 4], [-3, 4]]);
    ctx.fill(); ctx.fillRect(-3, -3, 6, 3); ctx.fillRect(0, -5, 1.2, 2);
  } else if (motif === 'mining') {
    polygon(ctx, [[-5, -1], [-2, -5], [3, -4], [5, 0], [2, 4], [-3, 4]]);
    ctx.fill();
  } else if (motif === 'woodcutting') {
    polygon(ctx, [[0, -6], [4, -1], [2, -1], [5, 3], [1, 3], [1, 5], [-1, 5], [-1, 3], [-5, 3], [-2, -1], [-4, -1]]);
    ctx.fill();
  } else if (motif === 'hunter') {
    ctx.beginPath();
    ctx.ellipse(0, 2, 3.1, 2.3, 0, 0, Math.PI * 2);
    ctx.fill();
    for (const dx of [-3.5, 0, 3.5]) {
      ctx.beginPath(); ctx.arc(dx, -2.5, 1.4, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}

function paintArrow(ctx, x, y, direction, tint) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(direction * Math.PI / 4);
  polygon(ctx, [[5, 0], [.5, -3.6], [.5, -1.3], [-5, -1.3], [-5, 1.3], [.5, 1.3], [.5, 3.6]]);
  ctx.fillStyle = tint;
  ctx.fill();
  ctx.restore();
}

function paintShophouseSign(ctx, { w, h, boardH, lead, lines, arrows }, { palette, motif }, warning) {
  const mid = Math.round(w / 2), bottom = boardH - 1;
  // A single cast post mounts the tile plate to a low stone foot.
  ctx.fillStyle = 'rgba(34,46,38,.22)';
  ctx.beginPath(); ctx.ellipse(mid + 2, h - 1.8, 9, 1.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#29473f'; ctx.fillRect(mid - 2.8, bottom - 2, 5.6, 11);
  ctx.fillStyle = '#769180'; ctx.fillRect(mid - 1.5, bottom - 1, 1.2, 9);
  ctx.fillStyle = '#ad8060'; ctx.fillRect(mid - 3.5, bottom + 3.8, 7, 1.3);
  polygon(ctx, [[mid - 5.7, h - 3.2], [mid + 5.7, h - 3.2], [mid + 7, h - 1], [mid - 7, h - 1]]);
  ctx.fillStyle = '#6e796b'; ctx.fill();
  ctx.fillStyle = '#a5a78f'; ctx.fillRect(mid - 5.4, h - 3.2, 10.8, .9);

  polygon(ctx, [[5, 1.6], [w - 5, 1.6], [w - 1.8, 4.5], [w - 1.8, bottom - 3],
    [w - 5, bottom], [5, bottom], [1.8, bottom - 3], [1.8, 4.5]]);
  ctx.fillStyle = palette.grain; ctx.fill();
  ctx.strokeStyle = palette.edge; ctx.lineWidth = 1.25; ctx.stroke();
  const face = ctx.createLinearGradient(0, 4, 0, bottom - 2);
  face.addColorStop(0, palette.light); face.addColorStop(1, palette.dark);
  ctx.fillStyle = face; ctx.fillRect(4.6, 4.5, w - 9.2, bottom - 8.2);
  ctx.fillStyle = '#b7d1a8'; ctx.fillRect(5.5, 2.7, w - 11, .8);
  ctx.fillStyle = palette.edge; ctx.fillRect(5, bottom - 1.75, w - 10, .8);

  // The pictogram is inset into a painted ceramic tile. The arrow has its
  // own enamel strip so it cannot be mistaken for part of a destination.
  ctx.fillStyle = '#d4d8ad'; ctx.fillRect(5.3, 4.75, 16.2, bottom - 8.6);
  ctx.fillStyle = '#9baf86'; ctx.fillRect(21.1, 5.25, .8, bottom - 9.6);
  if (arrows) {
    ctx.fillStyle = palette.edge; ctx.fillRect(w - 20.5, 4.75, 15.2, bottom - 8.6);
    ctx.fillStyle = '#8fac89'; ctx.fillRect(w - 21.25, 5.25, .75, bottom - 9.6);
  }
  if (warning) { ctx.fillStyle = '#b86d49'; ctx.fillRect(23, bottom - 3, w - 47, 1.2); }
  for (const x of [5.1, w - 5.1]) {
    ctx.fillStyle = palette.trim;
    ctx.beginPath(); ctx.arc(x, bottom - 3.2, 1, 0, Math.PI * 2); ctx.fill();
  }
  paintMotif(ctx, motif, 13.3, 12.6, { ...palette, text: '#476154', trim: '#f6ecc9' });

  ctx.font = SHOP_FONT;
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  for (const [i, { text, arrow, level, joint }] of lines.entries()) {
    const y = 6 + LINE_HEIGHT * (i + .5);
    if (joint) {
      ctx.fillStyle = '#bfb18a';
      ctx.fillRect(lead - 1, y - LINE_HEIGHT / 2, w - lead - (arrows ? 25 : 8), .7);
    }
    ctx.fillStyle = level ? '#863e29' : palette.text;
    ctx.fillText(text, lead, y);
    if (arrow >= 0) paintArrow(ctx, w - 13, y, arrow, '#fff0c8');
  }
}

function paintSign(ctx, { w, h, boardH, lead, lines }, { palette, motif, material }, warning) {
  const bottom = boardH - 1;
  const stone = material === 'stone' || material === 'frost';
  const frost = material === 'frost';
  const tile = material === 'tile', metal = material === 'enamel';
  const face = stone
    ? [[6, 3], [w * .26, 2], [w * .48, frost ? 1 : 2.5], [w - 6, 3], [w - 2, 7], [w - 3, bottom - 4], [w - 8, bottom], [6, bottom - .4], [2, bottom - 5], [2, 7]]
    : [[6, 2], [w - 5, 2], [w - 2, 5], [w - 2, bottom - 3], [w - 6, bottom], [5, bottom], [2, bottom - 4], [2, 6]];
  const post = stone ? 3.9 : metal ? 2 : 2.8;
  for (const x of [Math.round(w * .22), Math.round(w * .78)]) {
    ctx.fillStyle = 'rgba(44, 39, 31, .19)';
    ctx.beginPath(); ctx.ellipse(x + 2, h - 2.3, 6.5, 1.75, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = stone || metal ? palette.edge : '#644430';
    polygon(ctx, [[x - post, 1], [x + post, 1], [x + post, h - 3.3], [x - post, h - 1]]);
    ctx.fill();
    ctx.fillStyle = stone || metal ? palette.grain : '#ad7a50';
    ctx.fillRect(x - post + 1, 1.5, post - .3, h - 5);
  }
  polygon(ctx, face);
  const finish = ctx.createLinearGradient(0, 2, 0, bottom);
  finish.addColorStop(0, palette.light); finish.addColorStop(1, palette.dark);
  ctx.fillStyle = finish; ctx.fill();
  ctx.lineWidth = 1.3; ctx.strokeStyle = palette.edge; ctx.stroke();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = palette.trim;
  ctx.fillRect(5, stone ? 4 : 3, w - 10, stone ? 1.5 : 1);
  if (frost) {
    // The top edge catches frost. Keep the inscription itself clear.
    polygon(ctx, [[4, 4], [18, 4], [15, 6], [11, 5.4], [7, 8], [5, 7]]); ctx.fill();
    polygon(ctx, [[w - 20, 4], [w - 4, 4], [w - 4, 7], [w - 8, 6], [w - 10, 8], [w - 13, 5.5]]); ctx.fill();
  }
  ctx.fillStyle = palette.edge; ctx.globalAlpha = .22;
  ctx.fillRect(2, bottom - 1.7, w - 4, stone ? 2.2 : 1.8);
  if (stone) {
    ctx.strokeStyle = palette.grain; ctx.lineWidth = .85; ctx.globalAlpha = .62;
    ctx.beginPath();
    for (const x of [5, w - 7]) {
      ctx.moveTo(x, bottom - 3); ctx.lineTo(x + 2, bottom - 7); ctx.lineTo(x + .5, bottom - 10);
    }
    ctx.stroke();
  } else if (tile || metal) {
    ctx.strokeStyle = palette.trim; ctx.lineWidth = .75; ctx.globalAlpha = .64;
    ctx.strokeRect(3.75, 4.5, w - 7.5, bottom - 7.5);
  } else {
    // Plank joins and broken grain follow the direction of the timber.
    for (let i = 1; i < lines.length; i++) ctx.fillRect(4, 6 + i * LINE_HEIGHT, w - 8, .85);
    ctx.strokeStyle = palette.grain; ctx.lineWidth = .6; ctx.globalAlpha = .25;
    ctx.beginPath();
    for (let i = 0; i < lines.length + 3; i++) {
      const x = (i * 29 + 13) % (w - 17) + 5, y = 5 + (i * 7) % (boardH - 9);
      ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 5, y + .5, x + 9 + i % 3, y - .3);
    }
    ctx.stroke();
  }
  ctx.restore();
  if (warning) {
    ctx.fillStyle = '#9c543e';
    ctx.fillRect(6, bottom - 2.5, w - 12, 1.5);
  }
  if (!stone) for (const x of [5.2, w - 5.2]) {
    ctx.fillStyle = tile || metal ? palette.trim : palette.edge;
    if (tile) polygon(ctx, [[x, 4], [x + 1.7, 5.7], [x, 7.4], [x - 1.7, 5.7]]);
    else { ctx.beginPath(); ctx.arc(x, 5.8, .95, 0, Math.PI * 2); }
    ctx.fill();
  }
  if (motif) paintMotif(ctx, motif, 14, 6 + LINE_HEIGHT / 2, palette);
  ctx.font = FONT;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  for (const [i, { text, arrow, level }] of lines.entries()) {
    const y = 6 + LINE_HEIGHT * (i + .5);
    if (level) {
      const width = ctx.measureText(text).width;
      ctx.fillStyle = '#f8e1b2';
      ctx.fillRect(lead - 3, y - 6.5, width + 7, 12);
      ctx.fillStyle = '#663627';
    } else ctx.fillStyle = palette.text;
    ctx.fillText(text, lead, y);
    if (arrow >= 0) paintArrow(ctx, w - 12, y, arrow, palette.text);
  }
}

function paintStation(ctx, { w, h, boardH, chips, stacked, lead, lines }) {
  // The station's glass roof slopes down from left to right. Keep the two
  // metal brackets close to its crown, with a longer foot on the right.
  for (const [x, foot] of [[w / 2 - 10, h - 2], [w / 2 + 9, h]]) {
    ctx.fillStyle = '#23383e';
    ctx.fillRect(x - 1.6, boardH - 4, 3.2, foot - boardH + 4);
    ctx.fillRect(x - 3, foot - 1.5, 6, 1.5);
    ctx.fillStyle = '#9db4b1';
    ctx.fillRect(x - .8, boardH - 1, 1, foot - boardH);
  }
  polygon(ctx, [[4, 1], [w - 4, 1], [w - 1.25, 3.5], [w - 1.25, boardH - 3.5],
    [w - 4, boardH - 1], [4, boardH - 1], [1.25, boardH - 3.5], [1.25, 3.5]]);
  const glaze = ctx.createLinearGradient(0, 1, 0, boardH - 1);
  glaze.addColorStop(0, '#333e48');
  glaze.addColorStop(1, '#1e2831');
  ctx.fillStyle = glaze; ctx.fill();
  ctx.lineWidth = 1.1; ctx.strokeStyle = '#253640'; ctx.stroke();
  ctx.fillStyle = '#9eaeb7'; ctx.fillRect(4, 2.5, w - 8, .75);
  ctx.fillStyle = '#667b87'; ctx.fillRect(4, boardH - 3.15, w - 8, .65);

  const chipY = stacked ? 10 : boardH / 2;
  if (chips.length) {
    ctx.font = STATION_CHIP_FONT;
    ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
    let x = STATION_INSET;
    for (const { code, colour, text, width } of chips) {
      ctx.fillStyle = colour; ctx.fillRect(x, chipY - STATION_CHIP_H / 2, width, STATION_CHIP_H);
      ctx.strokeStyle = '#c5d1d9'; ctx.lineWidth = .6; ctx.strokeRect(x, chipY - STATION_CHIP_H / 2, width, STATION_CHIP_H);
      ctx.fillStyle = text; ctx.fillText(code, x + width / 2, chipY + .35);
      x += width + STATION_GAP;
    }
  } else paintMotif(ctx, 'mrt', STATION_INSET + 6, chipY, STYLES.mrt);

  ctx.font = STATION_FONT;
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  ctx.fillStyle = '#fff';
  const first = 4 + STATION_LINE_H / 2 + (stacked ? STATION_CHIP_H + 2 : 0);
  for (const [i, text] of lines.entries()) ctx.fillText(text, lead, first + STATION_LINE_H * i);
}

/** Cached painted sign in world pixels; boardH excludes the supports. */
export function wayfindingSign(ctx, obj, info) {
  if (!info?.rows?.length) return null;
  const doc = ctx?.canvas?.ownerDocument || globalThis.document;
  const ratio = doc?.defaultView?.devicePixelRatio || globalThis.devicePixelRatio || 1;
  const scale = Math.max(1, Math.min(2, Math.ceil(ratio)));
  const old = cache.get(obj);
  if (old?.scale === scale && old.info === info) return old.art;
  const img = doc?.createElement?.('canvas');
  const paint = img?.getContext?.('2d');
  if (!paint) return null;
  const station = obj.def?.type === 'transport';
  const style = station ? null : signStyle(obj, info);
  const shops = style?.material === 'shophouse';
  paint.font = shops ? SHOP_FONT : FONT;
  const box = station ? layoutStation(paint, info.label, info.station?.badges) : layoutSign(paint, obj, info, style);
  img.width = box.w * scale;
  img.height = box.h * scale;
  paint.scale(scale, scale);
  if (station) paintStation(paint, box);
  else if (shops) paintShophouseSign(paint, box, style, info.warning);
  else paintSign(paint, box, style, info.warning);
  const { w, h, boardH } = box;
  const art = { img, w, h, boardH, foot: 13 };
  cache.set(obj, { scale, info, art });
  return art;
}
