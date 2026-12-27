export const SHADOW_RGB = '34,48,74';

// A narrow crease where the feet meet the ground sits inside a soft skirt
// of shade. Bake both together once, even for a whole pack of creatures.
let footprint;
function contactStamp() {
  const cv = document.createElement('canvas');
  cv.width = 96; cv.height = 48;
  const g = cv.getContext('2d');
  if (!g?.createRadialGradient || !g.setTransform) return null;
  function oval(rx, ry, centre, shoulder) {
    g.setTransform(rx, 0, 0, ry, 48, 24);
    const shade = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    shade.addColorStop(0, `rgba(${SHADOW_RGB},${centre})`);
    shade.addColorStop(.48, `rgba(${SHADOW_RGB},${shoulder})`);
    shade.addColorStop(1, `rgba(${SHADOW_RGB},0)`);
    g.fillStyle = shade;
    g.fillRect(-1, -1, 2, 2);
  }
  oval(48, 24, .29, .15);
  oval(33, 9, .32, .21);
  return cv;
}

// Reuse the same stamp under a shopfront or street fixture. Submit the
// shadow in the same sprite run so a busy street doesn't break batching.
export function drawContactShade(ctx, cx, cy, rx, ry, sprites = null) {
  if (!globalThis.document?.createElement || !ctx.drawImage) return false;
  if (footprint === undefined) footprint = contactStamp();
  if (!footprint) return false;
  if (!sprites?.draw(footprint, cx - rx, cy - ry, rx * 2, ry * 2)) {
    ctx.drawImage(footprint, cx - rx, cy - ry, rx * 2, ry * 2);
  }
  return true;
}
