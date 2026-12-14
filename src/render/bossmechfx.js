// Boss telegraphs and their aftermath share the same floor coordinates.
import { TILE } from '../config.js';
import { inHazard } from '../game/bossmech.js';
import { levelAt, rampAt, tileLift } from '../game/relief.js';
import { hazardIn, hazardPulse, creatureRise, worldCreatureScale } from './creatureanim.js';
import { fxFade, fxGlow, fxProgress, fxRing, fxWave } from './fxdepth.js';
import { clamp01, easeOut, smooth } from './motionkit.js';
import { applyScreen, projectFlat } from './projection.js';
import { drawHazardArt, drawHealBeamArt, drawHealerBeacon, drawInterruptBadge, drawSafeArt } from './hazardart.js';
import { fxImage } from './fxart.js';
import { textStamp, drawStamp, stampRes, stampWidth, STAMP_LOOKS } from './namepill.js';
import { reliefTouches, traceGroundTile, RELIEF_SPILL } from './relief.js';

const INK = '#22304A';
const TAU = Math.PI * 2;
const BLAST = '#ff9b62';
const CAST_FRAME_W = 60, CAST_FRAME_H = 12;
// The whole cue, including the interrupt badge at its highest point.
export const BOSS_CAST_EXTENT = { above: 41, below: 11 };

// The cast's name over its bar, stamped from a cached picture (namepill.js)
// at the scale it is drawn at, like the danger mark's "!" below.
function castName(ctx, text) {
  const m = ctx.getTransform?.();
  return textStamp(STAMP_LOOKS.cast, text, stampRes(m ? Math.hypot(m.a, m.b) : 2));
}

export function bossCastHalfWidth(ctx, text) {
  return Math.max(CAST_FRAME_W / 2, stampWidth(ctx, castName(ctx, text)) / 2 + 2);
}

/** A triangle means danger on the ground or above a creature. */
export function drawDangerMark(ctx, x, y, size = 10) {
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y - size);
  ctx.lineTo(x + size, y + size * 0.7);
  ctx.lineTo(x - size, y + size * 0.7);
  ctx.closePath();
  ctx.strokeStyle = '#FFF8E9'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#FBE3B0'; ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke();
  // The "!" is stamped from a cached picture (namepill.js): setting a font on
  // the game's canvas would have the page's styles worked out mid-frame.
  const m = ctx.getTransform?.();
  drawStamp(ctx, textStamp(STAMP_LOOKS.danger, '!', stampRes(m ? Math.hypot(m.a, m.b) : 2)), x, y);
  ctx.restore();
}

export function drawBossCast(ctx, m, cx, y, timeMs, detail, calm = !detail) {
  const k = clamp01((timeMs - m.start) / m.dur);
  const frame = fxImage('fx-cast-bar');
  const w = frame ? 50 : 54, h = frame ? 6 : 8;
  const x = cx - w / 2, fillY = y + (8 - h) / 2;
  ctx.save();
  if (frame) ctx.drawImage(frame, cx - CAST_FRAME_W / 2, y - 2, CAST_FRAME_W, CAST_FRAME_H);
  else {
    ctx.fillStyle = '#fff'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.fillRect(x - 2, y - 2, w + 4, h + 4); ctx.strokeRect(x - 2, y - 2, w + 4, h + 4);
  }
  ctx.fillStyle = k > 0.75 ? '#e04a3a' : '#9a6ae8';
  ctx.fillRect(x, fillY, w * k, h);
  if (detail) {
    ctx.fillStyle = '#ffffff66'; ctx.fillRect(x, fillY, w * k, 2);
    ctx.fillStyle = '#22304a55'; ctx.fillRect(x, fillY + h - 2, w * k, 2);
    const edge = Math.min(2.5, w * k);
    ctx.fillStyle = '#fff4cb'; ctx.fillRect(x + w * k - edge, fillY + 1, edge, h - 2);
  }
  drawStamp(ctx, castName(ctx, m.md.name), cx, y - 3);
  // The painted interrupt badge over the name: hit it now with a skill.
  if (m.type === 'cast') drawInterruptBadge(ctx, cx, y - 15, timeMs, calm || !detail);
  ctx.restore();
}

const _from = {}, _to = {};
export function drawHealingBeam(ctx, n, cx, cy, ox, oy, timeMs, pj, detail, calm) {
  const boss = n.mechHealer, b = boss.renderCenter();
  const bOff = boss.renderOffset?.();
  const lift = creatureRise(boss.def, worldCreatureScale(boss.def));
  let x = cx, y = cy - 6, bx = b.x - ox + (bOff?.x ?? 0), by = b.y - oy - 6 - lift + (bOff?.y ?? 0);
  ctx.save();
  if (pj) {
    // Project both ends independently so the tether reaches each character
    // even when the healer stands further up or down the hill.
    const fromRow = n.renderCenter().y - oy + 12, toRow = b.y - oy + 12;
    const a = projectFlat(pj, cx, fromRow, _from);
    const end = projectFlat(pj, bx, toRow, _to);
    x = a.x; y = a.y + (y - fromRow) * a.s;
    bx = end.x; by = end.y + (by - toRow) * end.s;
    applyScreen(ctx, pj);
  }
  // The painted beam once it has loaded (hazardart.js); the drawn one until then.
  if (drawHealBeamArt(ctx, x, y, bx, by, timeMs, detail, calm)) {
    if (detail) fxGlow(ctx, bx, by, 19, 15, '#72ffb1', 0.57);
    ctx.restore();
    return;
  }
  const dx = bx - x, dy = by - y, len = Math.hypot(dx, dy) || 1;
  const bend = detail && !calm ? Math.sin(timeMs * 0.012) * Math.min(7, len * 0.09) : 0;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + dx * 0.5 - dy / len * bend, y + dy * 0.5 + dx / len * bend, bx, by);
  ctx.strokeStyle = '#214c41'; ctx.lineWidth = detail ? 6 : 4; ctx.globalAlpha = 0.68; ctx.stroke();
  ctx.strokeStyle = '#64de9b'; ctx.lineWidth = detail ? 4 : 2; ctx.globalAlpha = 0.95; ctx.stroke();
  if (detail) {
    fxGlow(ctx, bx, by, 19, 15, '#72ffb1', 0.57);
    ctx.setLineDash([7, 6]); ctx.lineDashOffset = calm ? 0 : -timeMs * 0.038;
    ctx.strokeStyle = '#e6fff0'; ctx.lineWidth = 1.35; ctx.stroke();
  }
  ctx.restore();
}

/** Keep a healer identifiable when the tether crosses another creature. */
export function drawHealerMark(ctx, x, y, selected = false) {
  if (drawHealerBeacon(ctx, x, y, selected)) return;
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, 7, 0, TAU);
  ctx.fillStyle = '#245a43'; ctx.fill();
  ctx.strokeStyle = selected ? '#ffbd75' : '#f5ffe5'; ctx.lineWidth = selected ? 2.3 : 1.6; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 3.5, y); ctx.lineTo(x + 3.5, y);
  ctx.moveTo(x, y - 3.5); ctx.lineTo(x, y + 3.5);
  ctx.strokeStyle = '#f5ffe5'; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.stroke();
  ctx.restore();
}

/** The green circle in a safe-circle hazard (drawn over its red). */
export function drawSafeZone(ctx, h, ox, oy, timeMs, tile, detail = true, calm = false) {
  const s = h.safe;
  const cx = (s.cx + 0.5) * tile - ox, cy = (s.cy + 0.5) * tile - oy, r = (s.r + 0.5) * tile;
  if (drawSafeArt(ctx, h, ox, oy, tile)) return;   // painted, with its tick (hazardart.js)
  const pulse = calm ? 0.5 : 0.5 + Math.sin(timeMs * 0.008) * 0.5;
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = `rgba(95,224,138,${(0.45 + pulse * 0.15).toFixed(3)})`;
  ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = '#FFF8E9'; ctx.stroke();
  ctx.lineWidth = 2; ctx.strokeStyle = '#22543C'; ctx.stroke();
  if (detail) fxRing(ctx, cx, cy, r * 0.84, r * 0.84, '#e2ffc4', 1.5, 0.56, true);
  ctx.font = '900 12px Nunito,"Trebuchet MS",sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = 3; ctx.strokeStyle = '#fff'; ctx.fillStyle = '#1f6a3a';
  ctx.strokeText('SAFE', cx, cy); ctx.fillText('SAFE', cx, cy);
  ctx.restore();
}

/** The outline always shows the exact marked tiles. Only the fill counts up. */
export function drawBossTelegraph(ctx, h, ox, oy, timeMs, detail, calm) {
  const age = timeMs - h.start, k = clamp01(age / h.dur);
  const x = (h.cx - h.r) * TILE - ox, y = (h.cy - h.r) * TILE - oy, w = (h.r * 2 + 1) * TILE;
  const pulse = calm ? 0.5 : hazardPulse(age, h.dur);
  const cx = x + w / 2, cy = y + w / 2;
  ctx.save();
  ctx.globalAlpha = calm ? 1 : hazardIn(age);
  ctx.fillStyle = `rgba(213,35,65,${0.29 + pulse * 0.08})`;
  ctx.fillRect(x, y, w, w);
  const iw = w * k;
  ctx.fillStyle = `rgba(176,28,47,${0.24 + k * 0.24})`;
  ctx.fillRect(cx - iw / 2, cy - iw / 2, iw, iw);
  if (detail) {
    const edge = Math.min(8, w * 0.12);
    ctx.fillStyle = '#54253644';
    ctx.fillRect(x + 2, y + w - edge, w - 4, edge - 2);
    ctx.fillRect(x + w - edge, y + 2, edge - 2, w - edge - 2);
    if (h.sign !== false) fxGlow(ctx, cx, cy, w * 0.44, w * 0.44, '#ff7751', 0.28 * smooth(k), 'source-over');
  }
  // Cream and navy stay legible on grass, paving and water.
  ctx.strokeStyle = '#FFF8E9'; ctx.lineWidth = 3.5;
  ctx.strokeRect(x + 2, y + 2, w - 4, w - 4);
  ctx.setLineDash([6, 4]); ctx.lineDashOffset = calm ? 0 : -timeMs * 0.02;
  ctx.strokeStyle = INK; ctx.lineWidth = 2;
  ctx.strokeRect(x + 2, y + 2, w - 4, w - 4);
  ctx.setLineDash([]);
  if (h.safe) drawSafeZone(ctx, h, ox, oy, timeMs, TILE, detail, calm);
  const centreSafe = h.safe && Math.hypot(h.cx - h.safe.cx, h.cy - h.safe.cy) <= h.safe.r + 0.5;
  if (h.sign !== false && !centreSafe) drawDangerMark(ctx, cx, cy, 8 + pulse);
  ctx.restore();
}

function warningOnRelief(rel, h) {
  const x0 = Math.max(0, h.cx - h.r), y0 = Math.max(0, h.cy - h.r);
  const x1 = Math.min(rel.w - 1, h.cx + h.r), y1 = Math.min(rel.h - 1, h.cy + h.r);
  const end = Math.min(rel.h - 1, y1 + RELIEF_SPILL);
  if (!reliefTouches(rel, x0, y0, x1 + 1, end + 1)) return false;
  for (let y = y0; y <= end; y++) {
    for (let x = x0; x <= x1; x++) {
      if (levelAt(rel, x, y) || rampAt(rel, x, y)) return true;
    }
  }
  return false;
}

/** Use the gameplay footprint where one flat warning picture would straddle
 * different heights. Draw danger and refuge as two paths on the ground. */
function drawReliefTelegraph(ctx, h, ox, oy, timeMs, detail, calm, rel, slopes) {
  const x0 = Math.max(0, h.cx - h.r), y0 = Math.max(0, h.cy - h.r);
  const x1 = Math.min(rel.w - 1, h.cx + h.r), y1 = Math.min(rel.h - 1, h.cy + h.r);
  const age = timeMs - h.start, k = clamp01(age / h.dur);
  const pulse = calm ? 0.5 : hazardPulse(age, h.dur);
  ctx.save();
  ctx.globalAlpha = calm ? 1 : hazardIn(age);
  ctx.beginPath();
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      if (inHazard(h, x, y)) traceGroundTile(ctx, rel, x, y, ox, oy, 1, slopes, true);
    }
  }
  ctx.fillStyle = `rgba(213,35,65,${0.32 + k * 0.19 + pulse * 0.06})`;
  ctx.fill();
  if (detail || h.r === 0) {
    ctx.strokeStyle = 'rgba(255,248,233,.62)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
  if (h.safe) {
    const s = h.safe;
    ctx.beginPath();
    for (let y = Math.max(y0, s.cy - s.r); y <= Math.min(y1, s.cy + s.r); y++) {
      for (let x = Math.max(x0, s.cx - s.r); x <= Math.min(x1, s.cx + s.r); x++) {
        traceGroundTile(ctx, rel, x, y, ox, oy, 1, slopes, true);
      }
    }
    ctx.fillStyle = 'rgba(95,224,138,.70)'; ctx.fill();
    ctx.strokeStyle = '#FFF8E9'; ctx.lineWidth = 1.5; ctx.stroke();
    const cx = (s.cx + 0.5) * TILE - ox, cy = (s.cy + 0.5) * TILE - oy - tileLift(rel, s.cx, s.cy);
    ctx.font = '900 12px Nunito,"Trebuchet MS",sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 3; ctx.strokeStyle = '#fff'; ctx.fillStyle = '#1f6a3a';
    ctx.strokeText('SAFE', cx, cy); ctx.fillText('SAFE', cx, cy);
  }
  if (h.sign !== false && inHazard(h, h.cx, h.cy)) {
    const cx = (h.cx + 0.5) * TILE - ox, cy = (h.cy + 0.5) * TILE - oy - tileLift(rel, h.cx, h.cy);
    drawDangerMark(ctx, cx, cy, 8 + pulse);
  }
  ctx.restore();
}

/**
 * Every pending boss warning: each attack's pieces (pushed together, so they
 * sit side by side in the list, sharing boss, kind and start) painted as one
 * marking where the art has loaded (hazardart.js: a lane, a cross, a ring, or
 * circles and tiles), else square by square on the canvas. `up` stretches the
 * upright badges back up in the depth view (1 / the ground's squash).
 */
export function drawBossHazards(ctx, list, ox, oy, timeMs, detail, calm, up = 1, relief = null, slopes = false) {
  for (let i = 0; i < list.length;) {
    const h = list[i];
    let j = i + 1;
    while (j < list.length && list[j].npc === h.npc && list[j].kind === h.kind && list[j].start === h.start) j++;
    let raised = false;
    for (let q = i; relief && q < j && !raised; q++) raised = warningOnRelief(relief, list[q]);
    if (raised) {
      for (let q = i; q < j; q++) drawReliefTelegraph(ctx, list[q], ox, oy, timeMs, detail, calm, relief, slopes);
    } else if (drawHazardArt(ctx, list, i, j, ox, oy, timeMs, calm, up, detail)) {
      for (let q = i; q < j; q++) if (list[q].safe) drawSafeZone(ctx, list[q], ox, oy, timeMs, TILE, detail, calm);
    } else for (let q = i; q < j; q++) drawBossTelegraph(ctx, list[q], ox, oy, timeMs, detail, calm);
    i = j;
  }
}

/** The shockwave is painted into the terrain, so the camera tilts it with the floor. */
export function drawBossShockwave(ctx, e, ox, oy, detail, calm = false) {
  const x = e.x - ox, y = e.y - oy, t = fxProgress(e);
  ctx.save();
  if (e.safe) {
    const sx = (e.safe.cx + 0.5) * TILE - ox, sy = (e.safe.cy + 0.5) * TILE - oy, r = (e.safe.r + 0.5) * TILE;
    const pad = e.r * 1.22 + 5;
    ctx.beginPath(); ctx.rect(x - pad, y - pad, 2 * pad, 2 * pad);
    ctx.moveTo(sx + r, sy); ctx.arc(sx, sy, r, 0, TAU);
    ctx.clip('evenodd');
  }
  if (calm) fxRing(ctx, x, y, e.r, e.r, e.color || BLAST, 2.3, fxFade(t) * .72, false);
  else fxWave(ctx, x, y, e.r, 1, e.color || BLAST, t, detail);
  ctx.restore();
}

/** Short airborne shards sit above the wave, on the same depth as their base. */
export function drawBossBlastSparks(ctx, e, ox, oy, pj, calm) {
  if (calm) return;   // the steady rim already shows the area in Reduce Motion
  const t = fxProgress(e), spread = easeOut(t), a = fxFade(t);
  const n = e.r <= TILE ? 4 : 7, h = 24 * Math.sin(Math.PI * t);
  const col = e.color || BLAST;
  ctx.save();
  for (let i = 0; i < n; i++) {
    const ang = i / n * TAU + (e.x + e.y) * 0.008;
    const r = e.r * (0.32 + spread * (0.36 + (i % 3) * 0.09));
    const wx = e.x + Math.cos(ang) * r, wy = e.y + Math.sin(ang) * r;
    if (e.safe && Math.hypot(wx - (e.safe.cx + 0.5) * TILE, wy - (e.safe.cy + 0.5) * TILE) < (e.safe.r + 0.5) * TILE) continue;
    const x = wx - ox, y = wy - oy, height = h * (0.65 + (i % 3) * 0.18);
    if (pj) {
      const p = projectFlat(pj, x, y, _from);
      applyScreen(ctx, pj);
      ctx.translate(p.x, p.y); ctx.scale(p.s, p.s);
    } else ctx.translate(x, y);
    ctx.globalAlpha = a * 0.85; ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 0.75;
    ctx.beginPath(); ctx.moveTo(-3, -height + 3); ctx.lineTo(0, -height - 4); ctx.lineTo(2.5, -height + 1);
    ctx.lineTo(1, -height + 4); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff3cd'; ctx.fillRect(-0.95, -height - 1.5, 1.1, 3);
    if (!pj) ctx.translate(-x, -y);
  }
  ctx.restore();
}
