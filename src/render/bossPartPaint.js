// Scars are painted on a private composition of this frame only. A shared
// sticker, light map or cached limb must never acquire another foe's damage.
import { SOURCE } from '../game/bossPartRules.js';

const ink = '#152139', rim = '#fff9db', tau = Math.PI * 2;
const chips = {
  plate:  [[-.86,-.61, -.14,-.19, -.36,.19, .49,.86], [-.14,-.19, .39,-.25, .71,-.74], [-.36,.19, -.83,.39]],
  glass:  [[-.78,.68, -.21,.22, .1,-.13, .39,-.92], [-.73,-.6, .1,-.13, .62,.61], [-.15,.89, -.21,.22, -.98,.06], [.1,-.13, .96,-.09]],
  bone:   [[-.88,.29, -.36,.08, -.18,.35, .19,-.23, .42,-.03, .89,-.29], [.19,-.23, -.04,-.73]],
  wood:   [[-.54,-.81, -.24,-.14, -.32,.09, .08,.83], [-.1,-.79, .21,-.2, .11,.02, .54,.79], [.45,-.47, .53,.02]],
  hide:   [[-.76,.47, -.23,.17, -.36,.05, .52,-.64], [-.39,.73, .05,.44, -.03,.35, .74,-.24]],
  leaf:   [[-.67,.64, .56,-.76], [-.18,.07, -.7,-.04], [.1,-.22, .72,-.33], [.08,-.2, -.07,-.66]],
  feather:[[-.67,.74, -.04,.1, .47,-.84], [-.27,.34, -.26,-.42], [-.02,.08, .75,-.05], [.17,-.29, .58,-.48]],
  fire:   [[-.66,.59, -.26,.22, -.39,-.34, .06,-.04, .27,-.8], [.06,-.04, .39,.17, .63,-.23], [-.26,.22, .13,.72]],
  spark:  [[.29,-.94, -.54,.12, .2,.05, -.32,.9], [.02,-.43, -.51,-.57], [.2,.05, .77,.37]],
  water:  [[-.9,-.13, -.46,.04, -.12,-.21, .2,.06, .76,-.22], [-.62,.33, -.26,.56, .17,.27, .55,.42]],
  mist:   [[-.73,-.3, -.21,-.62, .4,-.32, .3,.21, -.07,.28], [.85,.08, .43,.71, -.31,.61, -.6,.19]],
};

function fracture(c, m, spent) {
  const paths = chips[m.material] || chips.plate;
  // Recess and a broken light-catching lip, with a different silhouette
  // for fissures, sheared fibres, shattered crystal and leaking energy.
  c.rotate(m.angle + (m.index - 1) * .32);
  c.scale(m.rx, m.ry);
  const shade = c.createRadialGradient(0, 0, .08, 0, 0, 1.18);
  shade.addColorStop(0, 'rgba(13,20,38,.87)');
  shade.addColorStop(.61, 'rgba(32,35,57,.54)');
  shade.addColorStop(1, 'rgba(20,27,39,0)');
  c.fillStyle = shade; c.fillRect(-1.2, -1.2, 2.4, 2.4);
  c.lineCap = c.lineJoin = 'round';
  const trace = (dy, colour, width) => {
    c.beginPath();
    for (const line of paths) {
      c.moveTo(line[0], line[1] + dy);
      for (let i = 2; i < line.length; i += 2) c.lineTo(line[i], line[i+1] + dy);
    }
    c.strokeStyle = colour; c.lineWidth = width; c.stroke();
  };
  trace(.09, spent ? '#98abbf' : m.colour, .28);
  trace(-.04, ink, .22);
  if (m.index === SOURCE && !spent) trace(-.045, rim, .066);
}

// The caller supplies a transparent canvas containing only the current
// creature. Neither the ground nor anything behind it can be recoloured.
export function paintPartDamage(c, art, quiet) {
  c.save();
  c.globalCompositeOperation = 'source-atop';
  for (const m of art.marks) if (m.broken) {
    c.save(); c.translate(m.x, m.y);
    fracture(c, m, m.index === SOURCE && art.plan.spent);
    c.restore();
  }
  if (art.active != null) {
    const m = art.marks[art.active];
    c.translate(m.x, m.y); c.rotate(m.angle); c.scale(m.rx, m.ry);
    const tint = c.createRadialGradient(0, 0, .12, 0, 0, 1.2);
    tint.addColorStop(0, quiet || m.age < 0 || m.age >= 135 ? 'rgba(255,252,185,.47)' : '#fffdf1');
    tint.addColorStop(.65, m.colour + 'a0');
    tint.addColorStop(1, m.colour + '00');
    c.fillStyle = tint; c.fillRect(-1.2, -1.2, 2.4, 2.4);
  }
  c.restore();
}

// A broken ring keeps the art in the middle readable. The inner stroke
// fills clockwise with actual directed break progress, even in calm mode.
function sight(c, m, quiet) {
  const kick = quiet || m.age < 0 ? 0 : Math.max(0, 1 - m.age / 190);
  const x = Math.max(3.3, m.rx + .75) + kick, y = Math.max(3.3, m.ry + .75) + kick;
  c.save(); c.translate(m.x, m.y); c.rotate(m.angle);
  c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath();
  for (let i = 0; i < 4; i++) {
    const a = i * tau / 4;
    c.moveTo(x * Math.cos(a + .29), y * Math.sin(a + .29));
    c.ellipse(0, 0, x, y, 0, a + .29, a + tau / 4 - .29);
  }
  c.lineWidth = 1.55; c.strokeStyle = ink; c.stroke();
  c.lineWidth = .83; c.strokeStyle = kick ? '#ffffff' : '#fff5ab'; c.stroke();
  c.beginPath();
  c.moveTo(-1.56, -y - 2.2); c.lineTo(1.56, -y - 2.2); c.lineTo(0, -y + .12); c.closePath();
  c.lineWidth = .86; c.strokeStyle = ink; c.stroke();
  c.fillStyle = '#ffcc45'; c.fill();
  if (m.part.damage > 0) {
    c.beginPath();
    c.ellipse(0, 0, x - .87, y - .87, 0, -tau / 4, tau * (m.part.damage / m.part.need - .25));
    c.strokeStyle = ink; c.lineWidth = 1.12; c.stroke();
    c.strokeStyle = '#62ffdd'; c.lineWidth = .65; c.stroke();
  }
  c.restore();
}

function fragment(c, type) {
  c.beginPath();
  switch (type) {
    case 'water': case 'mist':
      c.arc(0, 0, .73, 0, tau); break;
    case 'feather': case 'leaf': case 'hide':
      c.moveTo(-1.4, .25); c.quadraticCurveTo(-.45, -1.12, 1.34, -.27);
      c.quadraticCurveTo(.1, .8, -1.4, .25); break;
    case 'spark': case 'fire':
      c.moveTo(0, -1.7); c.lineTo(.34, -.24); c.lineTo(.92, .14);
      c.lineTo(0, 1.28); c.lineTo(-.52, -.04); break;
    case 'wood': case 'bone': case 'glass':
      c.moveTo(-.44, -.93); c.lineTo(.62, -.64); c.lineTo(-.1, 1.6); break;
    default:
      c.moveTo(-.87, -.51); c.lineTo(.38, -.94); c.lineTo(.83, .44); c.lineTo(-.28, .86);
  }
  c.closePath(); c.stroke(); c.fill();
}

// Ballistic chips, drifting feathers and rising vapour all start at the
// actual moving wound. There is no permanent particle emitter on the boss.
function burst(c, m, low) {
  const u = m.age / 540;
  const type = m.material;
  const lift = type === 'fire' || type === 'mist' || type === 'spark';
  const drift = type === 'leaf' || type === 'feather' || type === 'hide';
  const n = low ? 4 : 8;
  c.save(); c.translate(m.x, m.y);
  c.globalAlpha *= Math.min(1, (1 - u) * 2.3);
  c.strokeStyle = ink; c.lineWidth = .48; c.lineJoin = 'round';
  for (let i = 0; i < n; i++) {
    const a = i * tau / n + m.index * .73;
    const r = (.45 + u * (i % 2 ? 2 : 2.8));
    const x = Math.cos(a) * r * m.rx * (lift ? .58 : 1);
    const y = Math.sin(a) * r * m.ry * .81 - 6 * u;
    const s = (.64 + i % 3 * .15) * (1 - .46 * u);
    c.save();
    c.translate(x + (drift ? Math.sin(a + u * 9) * 1.7 : 0), y + (lift ? -8 * u : (drift ? 6 : 12) * u * u));
    c.rotate(a + (lift ? .3 : 4) * u); c.scale(s, s);
    c.fillStyle = i % 3 === 1 ? rim : m.colour;
    fragment(c, type);
    c.restore();
  }
  c.restore();
}

export function paintPartCues(c, opts) {
  const art = opts.partArt;
  const quiet = opts.calm || opts.still;
  if (!quiet) for (const m of art.marks) if (m.broken && m.age < 540) burst(c, m, opts.low || opts.trim);
  if (art.active != null) sight(c, art.marks[art.active], quiet);
}
