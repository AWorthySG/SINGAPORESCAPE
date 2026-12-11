const FONT = '900 12px Nunito,"Trebuchet MS",sans-serif';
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

let cache = new WeakMap();
export function clearWayfindingArtCache() { cache = new WeakMap(); }

function signStyle(obj, info) {
  if (info.warning || /^\s*⚠/u.test(obj.sign || '')) return { palette: STYLES.warning, motif: 'warning' };
  if (info.kind === 'mrt' || info.kind === 'ferry') return { palette: STYLES[info.kind], motif: info.kind };
  if (/^shell shallows\b/i.test(info.label)) return { palette: STYLES.coast, motif: 'shell' };
  if (/^sailing landing\b/i.test(info.label)) return { palette: STYLES.coast, motif: 'ferry' };
  const skill = obj.art?.match(/^obj-sign-(mining|woodcutting|fishing|hunter)$/)?.[1];
  return { palette: skill === 'fishing' ? STYLES.coast : STYLES.oak, motif: skill };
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

function layoutSign(ctx, obj, info, motif) {
  const transport = obj.def?.type === 'transport' || obj.def?.type === 'ferry';
  const rows = (transport ? [{ name: info.label }] : info.rows).slice(0, MAX_LINES).map(({ name, bearing }) => {
    const text = name.replace(/^\s*⚠\uFE0F?\s*/u, '');
    const compass = BEARINGS.indexOf(bearing);
    const arrow = text ? ARROWS.indexOf(text.charAt(0)) : -1;
    return { name: arrow >= 0 ? text.slice(1).trimStart() : text, arrow: compass >= 0 ? compass : arrow };
  });
  const lead = INSET + (motif ? ICON_WIDTH : 0);
  const end = INSET + (rows.some(({ arrow }) => arrow >= 0) ? ARROW_WIDTH : 0);
  const lines = [];
  for (const [i, { name, arrow }] of rows.entries()) {
    const room = MAX_LINES - lines.length - (rows.length - i - 1);
    wrap(ctx, name, MAX_WIDTH - lead - end, room).forEach((text, j) => lines.push({ text, arrow: j === 0 ? arrow : -1 }));
  }
  const textWidth = Math.max(0, ...lines.map(({ text }) => ctx.measureText(text).width));
  const w = Math.min(MAX_WIDTH, Math.max(53, Math.ceil(textWidth + lead + end)));
  const boardH = 9 + LINE_HEIGHT * lines.length;
  return { w, boardH, h: boardH + 7, lead, lines };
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

function paintMotif(ctx, motif, x, y, palette) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = palette.text;
  ctx.strokeStyle = palette.edge;
  ctx.lineWidth = .75;
  if (motif === 'shell') {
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

function paintSign(ctx, { w, h, boardH, lead, lines }, palette, motif) {
  const bottom = boardH - 1;
  const face = [[6, 2], [w - 5, 2], [w - 2, 5], [w - 3, bottom - 3], [w - 6, bottom], [5, bottom - .3], [2, bottom - 4], [2, 6]];
  // Weathered timber supports and their small contact shadows.
  for (const x of [Math.round(w * .22), Math.round(w * .78)]) {
    ctx.fillStyle = 'rgba(44, 39, 31, .19)';
    ctx.beginPath(); ctx.ellipse(x + 2, h - 2.3, 6.5, 1.75, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#644430';
    polygon(ctx, [[x - 2.8, 1], [x + 2.8, 1], [x + 2.8, h - 3.3], [x - 2.8, h - 1]]);
    ctx.fill();
    ctx.fillStyle = '#ad7a50'; ctx.fillRect(x - 1.7, 1.5, 2.5, h - 5);
  }
  polygon(ctx, face);
  const finish = ctx.createLinearGradient(0, 2, 0, bottom);
  finish.addColorStop(0, palette.light); finish.addColorStop(1, palette.dark);
  ctx.fillStyle = finish; ctx.fill();
  ctx.lineWidth = 1.3; ctx.strokeStyle = palette.edge; ctx.stroke();
  ctx.save();
  ctx.clip();
  // Rough top bevel, seams between planks, and short broken grain marks.
  ctx.fillStyle = palette.trim;
  ctx.fillRect(5, 3, w - 10, 1);
  ctx.fillStyle = palette.edge; ctx.globalAlpha = .22;
  ctx.fillRect(2, bottom - 1.7, w - 4, 1.8);
  for (let i = 1; i < lines.length; i++) ctx.fillRect(4, 6 + i * LINE_HEIGHT, w - 8, .85);
  ctx.strokeStyle = palette.grain; ctx.lineWidth = .6; ctx.globalAlpha = .25;
  ctx.beginPath();
  for (let i = 0; i < lines.length + 3; i++) {
    const x = (i * 29 + 13) % (w - 17) + 5, y = 5 + (i * 7) % (boardH - 9);
    ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 5, y + .5, x + 9 + i % 3, y - .3);
  }
  ctx.stroke();
  ctx.restore();
  for (const x of [5.2, w - 5.2]) {
    ctx.fillStyle = palette.edge;
    ctx.beginPath(); ctx.arc(x, 5.8, .95, 0, Math.PI * 2); ctx.fill();
  }
  if (motif) paintMotif(ctx, motif, 14, 6 + LINE_HEIGHT / 2, palette);
  ctx.font = FONT;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  for (const [i, { text, arrow }] of lines.entries()) {
    const y = 6 + LINE_HEIGHT * (i + .5);
    ctx.fillStyle = palette.text;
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
  paint.font = FONT;
  const box = station ? layoutStation(paint, info.label, info.station?.badges) : layoutSign(paint, obj, info, style.motif);
  img.width = box.w * scale;
  img.height = box.h * scale;
  paint.scale(scale, scale);
  if (station) paintStation(paint, box);
  else paintSign(paint, box, style.palette, style.motif);
  const { w, h, boardH } = box;
  const art = { img, w, h, boardH, foot: 13 };
  cache.set(obj, { scale, info, art });
  return art;
}
