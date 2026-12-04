import { drawPictureTool } from './heroanim.js';
import { drawHeldItem, equippedOffhand, heldMotion } from './heldWeapons.js';

// The cutouts have painted sleeves and hands. Attach each item to the marked
// grip so a swing, stance or tool swap can't detach it from the sprite.
export const PROFESSION_GRIPS = {
  hawker: [[0.92, 0.68], [0.32, 0.68]],
  fisher: [[0.87, 0.68], [0.32, 0.69]],
  tailor: [[0.90, 0.68], [0.26, 0.70]],
  delivery_rider: [[0.91, 0.72], [0.23, 0.72]],
  tuition_teacher: [[0.90, 0.71], [0.25, 0.72]],
  civil_servant: [[0.90, 0.71], [0.23, 0.71]],
};

export function drawProfessionLoadout(ctx, opts, pic, width, height, feet) {
  const [main, back] = PROFESSION_GRIPS[opts.jobClass];
  const x = (u) => (u - 0.5) * width, y = (v) => feet - (1 - v) * height;
  const anim = opts.anim;
  const work = anim?.kind === 'skill' ? Math.min(1, anim.ch.mix) : 0;
  if (work > 0.02) drawPictureTool(ctx, anim, { x: x(main[0]), y: y(main[1]) });
  if (work >= 0.99) return;
  ctx.save();
  ctx.globalAlpha *= 1 - work;
  const offId = equippedOffhand(opts, opts.weaponId);
  for (const [i, id, [u, v]] of [[1, offId, back], [0, opts.weaponId, main]]) {
    if (!id) continue;
    const off = i === 1;
    const motion = heldMotion(id, opts, off ? 'off' : 'main');
    if (!drawHeldItem(ctx, id, x(u), y(v), motion.angle, { off, facing: motion.facing, finish: opts.finish, anim, motion })) continue;
    // Redraw the centre of the painted mitten on top of the handle.
    ctx.save();
    ctx.beginPath(); ctx.arc(x(u), y(v), Math.max(1, height * 0.042), 0, Math.PI * 2); ctx.clip();
    ctx.drawImage(pic, -width / 2, feet - height, width, height);
    ctx.restore();
  }
  ctx.restore();
}
