import { drawWorldPicture, worldArtBox } from './sprites.js';

const INK = '#22304a';
const benchFit = {};

function chestHardware(ctx, complete) {
  if (!drawWorldPicture(ctx, 'obj-home_chest', 0, 15)) return;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  if (!complete) {
    // The old strap hangs loose from one corner of the lid.
    ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-14, -8); ctx.lineTo(-18, -3); ctx.lineTo(-17, 3); ctx.stroke();
    ctx.strokeStyle = '#a89581'; ctx.lineWidth = .8; ctx.stroke();
    return;
  }
  // The new bronze straps follow the top of the chest's painted lid.
  ctx.strokeStyle = INK; ctx.lineWidth = 3.8;
  ctx.beginPath(); ctx.moveTo(-13, -8); ctx.lineTo(-6, -14);
  ctx.moveTo(6, -6); ctx.lineTo(13, -12); ctx.stroke();
  ctx.strokeStyle = '#df9b50'; ctx.lineWidth = 2.6; ctx.stroke();
  ctx.fillStyle = '#ffe49a';
  ctx.fillRect(-12, -10, 1.5, 1.4);
  ctx.fillRect(6.5, -8, 1.5, 1.4);
}

function teaTray(ctx, cloth) {
  // A folded cloth and the two teas sit on the existing bench seat.
  ctx.fillStyle = cloth;
  ctx.fillRect(-11, 1, 22, 5);
  ctx.fillStyle = '#d7aa75';
  ctx.fillRect(-7, 1, 14, 3);
  for (const x of [-4, 3]) {
    ctx.fillStyle = INK;
    ctx.fillRect(x - 2.5, -5, 5, 7);
    ctx.fillStyle = '#c98242';
    ctx.fillRect(x - 1.6, -3.8, 3.2, 4.9);
    ctx.fillStyle = '#fff0c7';
    ctx.fillRect(x - 1.7, -4.7, 3.4, 1.8);
  }
}

/** Visible quest results sit on existing scenery or at a render-only anchor. */
export function drawTownErrandScene(ctx, prop, x, y) {
  ctx.translate(x, y);
  if (prop.scene === 'pagoda-gathering') {
    drawWorldPicture(ctx, 'obj-lantern_post', 6, 15);
    ctx.translate(-11, 15);
    ctx.scale(.7, .7);
    drawWorldPicture(ctx, 'obj-kopitiam_stool', 0, 0);
    return;
  }
  if (prop.scene === 'jetty-chest') return chestHardware(ctx, prop.complete);
  if (prop.mounted ? !worldArtBox(prop.mounted, 0, benchFit) : !drawWorldPicture(ctx, 'obj-bay_bench', 0, 15)) return;
  if (prop.scene === 'garden-tea') {
    ctx.save();
    ctx.translate(17, 14);
    ctx.scale(.55, .55);
    drawWorldPicture(ctx, 'obj-bougainvillea_pot', 0, 0);
    ctx.restore();
  }
  teaTray(ctx, prop.scene === 'garden-tea' ? '#4e9c8d' : '#b35e57');
}
