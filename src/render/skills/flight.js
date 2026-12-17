// One set of silhouettes and trails for world combat, the skill viewer and
// the Arena. Callers supply the release point and the target in scene units.
import { weaponTypeOf } from '../../data/classes.js';
import { shotLift } from '../airdepth.js';
import { drawArrowContact } from '../arrowcontact.js';
import { arrowLook, drawArrowFlight } from '../arrowflight.js';
import { drawClassShot } from '../classfx.js';
import { filteredArt } from '../filteredart.js';
import { drawSpellBolt, fxRing, isProfessionShot, spellPose } from '../fxdepth.js';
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
        drawArrowFlight(ctx, shot, t, ox + dy * gap * i, oy - dx * gap * i, detail, calm, accent);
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
    ctx.save();
    ctx.translate(x, y - shotLift(shot, t));
    if (shot.kind === 'coin') coin(ctx, t, calm, accent);
    else thrown(ctx, shot, t, calm, accent);
    ctx.restore();
  }
}
