import { INSETS } from '../game/weaponGrowth.js';

// In grip space, pointing up the weapon. The preview uses these same facets.
export function drawWeaponInlay(ctx, form, x, y, angle = 0, scale = 1) {
  const gem = form && INSETS[form.path];
  if (!gem) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  ctx.lineJoin = 'round';
  const shape = (p, fill, line = 0, stroke = '#282038') => {
    ctx.beginPath();
    ctx.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (line) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = line;
      ctx.stroke();
    }
  };
  if (form.rank >= 3) {
    shape([-2, 0, -3.9, -4.7, -1.4, -3, 0, -6.3, 1.4, -3, 3.9, -4.7, 2, 0], '#eb932e', .72);
    shape([-1.5, -2, 0, -5.5, 1.5, -2], '#fff4a8');
  }
  if (form.rank >= 2) {
    for (const s of [-1, 1]) {
      shape([0, .7, s * 5, -2, s * 4, .9, s * 3, 1, s * 3, 2.2, 0, 3.2], '#ffcb59', .7);
      shape([0, 1.6, s * 4.4, -1.25, s * 3.5, .3], gem.colour);
    }
  }
  shape([0, -3.4, 2.8, -.5, 1.8, 2, 0, 3.5, -1.8, 2, -2.8, -.5], '#ffe87a', .72);
  shape([0, -2.5, 2, -.45, 0, 2.45, -2, -.45], gem.colour, .34);
  shape([0, -2.3, 1.65, -.46, -.55, .3, -1.7, -.45], gem.light);
  shape([-.34, -1.7, .26, -.92, -.6, -.45, -1, -.86], '#fff');
  ctx.restore();
}
