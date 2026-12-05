import { drawPictureTool } from './heroanim.js';
import { heroLit } from './herolight.js';
import { drawHeldItem, equippedOffhand, heldMotion } from './heldWeapons.js';
import { heroCarry, heroWalk } from './motionkit.js';

// [elbow x, elbow y, grip x, grip y] in the original cutout. The sleeve and
// equipped tool turn through one transform about that painted elbow.
const GRIPS = {
  hawker: [[.9154, .5809, .9185, .6851], [.279, .5831, .3166, .6785]],
  fisher: [[.8701, .5885, .8701, .6802], [.2749, .5928, .3202, .6823]],
  tailor: [[.9104, .5915, .8996, .6851], [.2043, .5872, .2545, .6894]],
  delivery_rider: [[.9259, .6392, .9091, .7155], [.1953, .6412, .2323, .7134]],
  tuition_teacher: [[.9178, .6458, .911, .7146], [.2192, .6479, .2432, .7167]],
  civil_servant: [[.9253, .6407, .9039, .7166], [.1708, .6386, .2349, .7187]],
};
export const PROFESSION_RIG_CLASSES = Object.keys(GRIPS);
export const PROFESSION_RIG_PARTS = ['body', 'head', 'near', 'far', 'left', 'right'];
// The portrait and these three layers were repainted together for the Fisher's outfit.
export const FISHER_OUTFIT_REV = '?v=shorts-slippers';
const FISHER_OUTFIT_PARTS = new Set(['body', 'left', 'right']);
export function professionRigSrc(id, part) {
  const revision = id === 'fisher' && FISHER_OUTFIT_PARTS.has(part) ? FISHER_OUTFIT_REV : '';
  return `assets/creatures/hero/rig/${id}-${part}.webp${revision}`;
}
const cached = new Map();

// [wind-up peak, contact, cock of the tool arm, drive, off-arm reaction].
const SWINGS = {
  hawker: [.25, .53, .36, -.87, .29],
  fisher: [.32, .50, .72, -.98, .31],
  tailor: [.28, .46, .38, -.64, .35],
  delivery_rider: [.27, .58, .43, -.91, .15],
  tuition_teacher: [.36, .58, .31, -.66, .26],
  civil_servant: [.32, .55, .25, -.78, .42],
};
const smooth = (u) => { const x = Math.max(0, Math.min(1, u)); return x * x * (3 - 2 * x); };

export function professionRigPose(id, gait = {}, time = 0, swing = -1, calm = false) {
  const step = heroWalk(gait, calm);
  const [ready, contact, cock, drive, react] = SWINGS[id];
  const active = swing >= 0 && swing <= 1;
  const wind = active ? smooth(swing / ready) * (1 - smooth((swing - ready) / (contact - ready))) : 0;
  const hit = active ? smooth((swing - ready) / (contact - ready)) * (1 - smooth((swing - contact) / (1 - contact))) : 0;
  const motion = calm ? .45 : 1;
  return { ...step,
    breath: (calm ? 0 : .3 * Math.sin(time * .0032) * (1 - (gait.move || 0))) - step.rise,
    nearAngle: (cock * wind + drive * hit + step.step * .13) * motion,
    farAngle: (react * hit - step.step * .16) * motion,
  };
}

function layersFor(id) {
  if (cached.has(id)) return cached.get(id);
  const layers = Object.fromEntries(PROFESSION_RIG_PARTS.map((part) => {
    const image = new Image();
    image.src = professionRigSrc(id, part);
    return [part, image];
  }));
  cached.set(id, layers);
  return layers;
}

export function drawProfessionRig(ctx, opts, feet = 15) {
  const id = opts.jobClass;
  if (!GRIPS[id] || typeof Image === 'undefined') return false;
  const art = layersFor(id);
  if (Object.values(art).some((img) => !img.complete || !img.naturalWidth)) return false;
  const { naturalWidth, naturalHeight } = art.body;
  const k = Math.min(56 / naturalHeight, 60 / naturalWidth);
  const w = naturalWidth * k, h = naturalHeight * k;
  const x = (u) => (u - .5) * w, y = (v) => feet - (1 - v) * h;
  const anim = opts.anim, calm = opts.calm || anim?.calm;
  const work = anim?.kind === 'skill' || anim?.theft ? Math.min(1, anim.ch.mix || 0) : 0;
  const swing = anim?.kind === 'combat' ? anim.u : opts.swingK ?? -1;
  const pose = professionRigPose(id, opts.gait, opts.time || 0, swing, calm);
  const paint = (part, dx = 0, dy = 0) => ctx.drawImage(heroLit(art[part]), -w / 2 + dx, feet - h + dy, w, h);
  const offhand = equippedOffhand(opts, opts.weaponId);
  const drawArm = (off) => {
    const part = off ? 'far' : 'near';
    const [ax, ay, gx, gy] = GRIPS[id][Number(off)];
    const px = x(ax), py = y(ay), hx = x(gx) - px, hy = y(gy) - py;
    const idle = off ? pose.farAngle : pose.nearAngle;
    const workAngle = Math.max(-.8, Math.min(.5, (1 - (anim?.ch?.[off ? 'off' : 'hand'] || 0)) * .45));
    ctx.save(); ctx.translate(px, py); ctx.rotate(idle * (1 - work) + work * workAngle);
    paint(part, -px, -py);
    const item = off ? offhand : opts.weaponId;
    if (item && work < .99) {
      ctx.save(); ctx.globalAlpha *= 1 - work;
      const motion = heldMotion(item, opts, off ? 'off' : 'main');
      if (drawHeldItem(ctx, item, hx, hy, motion.angle * .55, { off, facing: motion.facing, finish: opts.finish, anim, motion, rodTip: opts.rodTip })) {
        // Close the painted thumb around the held item. The hand is part of
        // this same moving layer, including when the character faces left.
        ctx.beginPath(); ctx.arc(hx, hy, h * .039, 0, Math.PI * 2); ctx.clip();
        paint(part, -px, -py);
      }
      ctx.restore();
    }
    if (!off && work > .01) drawPictureTool(ctx, anim, { x: hx, y: hy });
    ctx.restore();
  };
  paint('left', pose.backX, -pose.liftB);
  paint('right', pose.frontX, -pose.liftF);
  ctx.save(); heroCarry(ctx, pose); ctx.translate(0, pose.breath);
  drawArm(true);
  paint('body');
  paint('head');
  drawArm(false);
  ctx.restore();
  return true;
}
