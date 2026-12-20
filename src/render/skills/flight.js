// One set of silhouettes and trails for world combat, the skill viewer and
// the Arena. Callers supply the release point and the target in scene units.
import { weaponTypeOf } from '../../data/classes.js';
import { shotLift } from '../airdepth.js';
import { drawArrowContact } from '../arrowcontact.js';
import { arrowLook, drawArrowFlight } from '../arrowflight.js';
import { drawClassShot } from '../classfx.js';
import { filteredArt } from '../filteredart.js';
import { drawSpellBolt, fxGlow, fxRing, isProfessionShot, spellPose } from '../fxdepth.js';
import { itemIconImage } from '../icons.js';
import { drawProfessionShot } from '../professionShots.js';
import { drawRoundFlight } from '../roundFx.js';
import { drawWindShot } from '../windfx.js';

export { rangedKind } from '../../data/rangedShots.js';

function outline(ctx, accent, width, alpha) {
  if (!accent) return;
  const opacity = ctx.globalAlpha;
  ctx.strokeStyle = accent.colour;
  ctx.lineWidth = width;
  ctx.globalAlpha = opacity * alpha;
  ctx.stroke();
  ctx.globalAlpha = opacity;
}

function coin(ctx, t, calm, accent) {
  const flip = calm ? 1 : Math.abs(Math.cos(t * 30));
  ctx.beginPath();
  ctx.ellipse(0, 0, 4.5 * Math.max(.25, flip), 4.5, 0, 0, Math.PI * 2);
  outline(ctx, accent, 3.6, .46);
  ctx.fillStyle = '#f5b82e'; ctx.strokeStyle = '#22304A'; ctx.lineWidth = 1;
  ctx.fill(); ctx.stroke();
  if (flip > .5) {
    ctx.fillStyle = '#ffe9a6'; ctx.beginPath(); ctx.arc(-1, -1, 1.4, 0, Math.PI * 2); ctx.fill();
  }
}

function thrown(ctx, shot, t, calm, accent) {
  const img = shot.thrown && itemIconImage(shot.thrown);
  const ring = (weaponTypeOf(shot.thrown) || shot.gun) === 'chakram';
  ctx.rotate(calm ? 0 : t * 28);
  ctx.scale(1.3, 1.3);
  ctx.beginPath();
  if (ring) {
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.moveTo(3.7, 0); ctx.arc(0, 0, 3.7, 0, Math.PI * 2, true);
  } else {
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4, r = i % 2 ? 1.8 : 6;
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
  }
  ctx.closePath();
  outline(ctx, accent, 3.2, .52);
  if (img?.complete && img.naturalWidth) {
    const pic = filteredArt(img, img.tint);
    if (img.tint && !pic) ctx.filter = img.tint;
    ctx.drawImage(pic || img, -9, -9, 18, 18);
  } else {
    ctx.fillStyle = shot.color || '#cfd8e6'; ctx.fill();
    ctx.strokeStyle = '#22304A'; ctx.lineWidth = 1; ctx.stroke();
    if (!ring) { ctx.fillStyle = '#22304A'; ctx.beginPath(); ctx.arc(0, 0, 1.1, 0, Math.PI * 2); ctx.fill(); }
  }
}

// Reconstruct the wake from the flight clock. A preview can seek backwards
// and a moving target can change the arc without leaving old particles behind.
const trailPoint = {};
const trailX = new Float32Array(7), trailY = new Float32Array(7);
function drawWake(ctx, shot, t, ox, oy, accent, spell) {
  const active = shot.skillFlight ?? !!shot.ability;
  if (spell && !active && !shot.crit) return;
  const form = spell ? shot.form || shot.el : shot.kind;
  // These spells have their own beam, ground circle, falling sword or gust.
  if (form === 'radiance' || form === 'sanctuary' || form === 'judgement' || form === 'wind') return;
  const dx = shot.ex - shot.x, dy = shot.ey - shot.y, distance = Math.hypot(dx, dy);
  if (distance < 1) return;
  const span = Math.min(t, .44, (active ? 51 : 29) / distance);
  const strength = Math.min(1, span * distance / 20, (1 - t) * 8);
  if (strength <= 0) return;
  const coin = form === 'coin', blade = form === 'shuriken';
  const fork = form === 'lightning' || form === 'chaos';
  const fire = form === 'fire' || form === 'holyfire' || form === 'wrath';
  const drops = form === 'water' || form === 'poison' || form === 'pearls' || form === 'kopi';
  const colour = coin ? '#ffb61f' : blade ? accent?.colour || '#85caff' : shot.color || '#bf90fa';
  const light = coin || fire ? '#fff4ae' : accent?.light || '#faffff';
  const nx = -dy / distance, ny = dx / distance;
  for (let i = 0; i <= 6; ++i) {
    const u = t - span * (1 - i / 6);
    if (spell) {
      spellPose(shot, u, trailPoint);
      trailX[i] = trailPoint.x - ox;
      trailY[i] = trailPoint.y - oy;
    } else {
      trailX[i] = shot.x + dx * u - ox;
      trailY[i] = shot.y + dy * u - oy - shotLift(shot, u);
    }
  }
  ctx.save();
  ctx.globalAlpha *= strength * (active ? 1 : .56);
  // Bolts braid around their existing core. Thrown blades part the air on
  // both sides, while a coin leaves a single line of glinting gold.
  ctx.beginPath();
  const lanes = active && !coin && !fork ? 2 : 1;
  for (let lane = 0; lane < lanes; ++lane) {
    let px = trailX[0], py = trailY[0];
    ctx.moveTo(px, py);
    for (let i = 1; i <= 6; ++i) {
      const wave = fork ? (i % 2 ? 1 : -.7) : blade ? 1 : coin ? 0 : Math.sin(i * .88 - t * 8);
      const side = wave * Math.sin(i * Math.PI / 6) * strength * (lane ? -7 : 7);
      const x = trailX[i] + nx * side, y = trailY[i] + ny * side;
      if (fork) ctx.lineTo(x, y);
      else ctx.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2);
      px = x; py = y;
    }
    if (!fork) ctx.lineTo(px, py);
  }
  ctx.lineJoin = 'round';
  ctx.strokeStyle = colour; ctx.lineWidth = active ? 2.6 : 1.8; ctx.stroke();
  ctx.strokeStyle = light; ctx.lineWidth = active ? 1 : .65; ctx.stroke();
  fxGlow(ctx, trailX[5], trailY[5], 15, 14, colour, .44);
  if (active) {
    // Three small flecks peel away. Embers rise in screen space, even
    // during a vertical cast. Liquid spells leave hollow bubbles.
    ctx.beginPath();
    for (let i = 1; i <= 5; i += 2) {
      const side = (i === 3 ? -1 : 1) * (11 - i) * strength;
      const x = trailX[i] + nx * side, y = trailY[i] + ny * side - (fire ? 7 - i : 0);
      const r = 1.15 + .72 * Math.sin(i * 2.3 + t * 9);
      if (drops) {
        ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, Math.PI * 2);
      } else {
        ctx.moveTo(x, y - r * 1.8); ctx.lineTo(x + r, y);
        ctx.lineTo(x, y + r * 1.8); ctx.lineTo(x - r, y); ctx.closePath();
      }
    }
    if (drops) ctx.stroke();
    else { ctx.fillStyle = light; ctx.fill(); }
  }
  ctx.restore();
}

/** t measures travel only. Live effects can also have a contact phase. */
export function drawFlight(ctx, shot, t, options = {}) {
  const count = shot.burst || 1;
  // Spread overlapping rounds along the same path. The final round
  // reaches the target at the original contact time, even when scrubbing.
  if (count <= 1 || options.calm || t >= 1) return drawShot(ctx, shot, t, options);
  const spacing = Math.min(.24, .55 / (count - 1));
  const travel = 1 - spacing * (count - 1);
  for (let i = 0; i < count; i++) {
    const phase = (t - spacing * i) / travel;
    if (phase >= 0 && phase < 1) drawShot(ctx, shot, phase, options);
  }
}

function drawShot(ctx, shot, t, {
  ox = 0, oy = 0, detail = true, calm = false, accent, rodTip, hand, targetTracked = false,
  pose, game,
} = {}) {
  // In the world the camera already sampled this pose to get its depth
  // row. The viewer and duel board work directly in the actor's units.
  if (shot.kind === 'bolt' || pose) {
    const at = pose ?? spellPose(shot, t);
    const view = game ?? { lowFx: !detail, reduceMotion: calm };
    if (detail && !calm) drawWake(ctx, shot, t, ox, oy, accent, true);
    if (drawClassShot(ctx, shot, t, ox, oy, view, accent, at)) return;
    if (shot.el === 'wind') return drawWindShot(ctx, shot, t, ox, oy, detail, calm, accent);
    drawSpellBolt(ctx, shot, at, t, ox, oy, detail, calm);
    if (accent) {
      const r = shot.crit ? 9.3 : 6.2;
      fxRing(ctx, at.x - ox, at.y - oy, r, r * .9, accent.colour, 1.35, .56, false);
    }
    return;
  }
  if (shot.kind === 'arrow') {
    if (shot.contact && shot.life != null && shot.life <= shot.contact) {
      drawArrowContact(ctx, shot, shot.ex - ox, shot.ey - oy, arrowLook(shot), calm || !detail);
    } else if (shot.fan || shot.fanOffset) {
      // Fan across the direction of flight so north/south volleys are
      // readable too. The world has a shot per arrow, the Arena one per bow.
      const dx = shot.ex - shot.x, dy = shot.ey - shot.y;
      const distance = Math.hypot(dx, dy) || 1;
      const gap = Math.sin(Math.PI * t) * Math.min(8, distance * .13) / distance;
      const side = shot.fanOffset || 0;
      for (let i = shot.fan ? -1 : side; i <= (shot.fan ? 1 : side); i++) {
        drawArrowFlight(ctx, shot, t, ox + dy * gap * i, oy - dx * gap * i, detail, calm, accent, i);
      }
    } else drawArrowFlight(ctx, shot, t, ox, oy, detail, calm, accent);
    return;
  }
  if (isProfessionShot(shot)) {
    // A scrubbed frame has no ticking lifetime. Keep the synthetic clock
    // local so seeking back and forth never freezes it at the first sample.
    if (shot.life == null) {
      const contact = shot.contact || 0;
      const maxLife = Math.max(shot.maxLife || 0, contact + 1);
      shot = { ...shot, maxLife, life: maxLife - t * (maxLife - contact) };
      if (shot.kind === 'rod_hook') {
        shot.rodX ??= shot.x;
        shot.rodY ??= shot.y;
      }
    }
    drawProfessionShot(ctx, shot, ox, oy, { rodTip, hand, calm, accents: detail, targetTracked });
    return;
  }
  const x = shot.x + (shot.ex - shot.x) * t - ox;
  const y = shot.y + (shot.ey - shot.y) * t - oy;
  if (shot.kind === 'bullet') {
    drawRoundFlight(ctx, shot, t, x, y, detail, calm, accent);
  } else if (shot.kind === 'coin' || shot.kind === 'shuriken') {
    if (detail && !calm) drawWake(ctx, shot, t, ox, oy, accent, false);
    ctx.save();
    ctx.translate(x, y - shotLift(shot, t));
    if (shot.kind === 'coin') coin(ctx, t, calm, accent);
    else thrown(ctx, shot, t, calm, accent);
    ctx.restore();
  }
}
