// The small, mostly flat-coloured ground atlas is generated as players
// travel. Encode its settled image once in a worker. Both target formats
// use one 16-byte block per 4×4 texels. Actors, labels and combat cues
// never go through this lossy path.
const pixels = new Uint8Array(64);
const palette = new Uint8Array(12);
const alpha = new Uint8Array(8);
const clamp = n => Math.min(255, Math.max(0, n));
const error = (i, r, g, b) => (pixels[i] - r) ** 2 + (pixels[i + 1] - g) ** 2 + (pixels[i + 2] - b) ** 2;
const rgb565 = i => (pixels[i] >> 3) << 11 | (pixels[i + 1] >> 2) << 5 | pixels[i + 2] >> 3;

// Both formats store one three-bit alpha selector per texel, in different
// orders. Endpoint alpha remains exact on fully transparent and solid edges.
function writeAlpha(out, offset, etc, low, high) {
  if (low === high) {
    out[offset] = low;
    return 0;
  }
  if (etc) {
    // EAC modifier table zero has a span of 29. The larger multiplier
    // clamps transparent gutters and solid paving to the correct extremes.
    const factor = Math.ceil((high - low) / 29);
    const base = Math.round((low + high + factor) / 2);
    out[offset] = base;
    out[offset + 1] = factor << 4;
    const modifiers = [-3, -6, -9, -15, 2, 5, 8, 14];
    for (let j = 0; j < 8; j++) alpha[j] = clamp(base + modifiers[j] * factor);
  } else {
    out[offset] = alpha[0] = high;
    out[offset + 1] = alpha[1] = low;
    for (let j = 2; j < 8; j++) alpha[j] = Math.round(((8 - j) * high + (j - 1) * low) / 7);
  }
  let code = 0, bits = 0, write = offset + 2, loss = 0;
  for (let p = 0; p < 16; p++) {
    const a = pixels[4 * (etc ? (p % 4) * 4 + (p >> 2) : p) + 3];
    let index = 0, delta = Infinity;
    for (let j = 0; j < 8; j++) {
      const diff = Math.abs(a - alpha[j]);
      if (diff < delta) { index = j; delta = diff; }
    }
    loss += delta * delta;
    code = etc ? (code << 3) | index : code | (index << bits);
    bits += 3;
    if (bits >= 8) {
      bits -= 8;
      out[write++] = etc ? code >> bits : code;
      code = etc ? code & ((1 << bits) - 1) : code >> 8;
    }
  }
  return loss;
}

function bcColour(out, offset) {
  let low = Infinity, high = -1, a = 0, b = 0;
  for (let i = 0; i < 64; i += 4) {
    if (!pixels[i + 3]) continue;
    const light = pixels[i] * 3 + pixels[i + 1] * 6 + pixels[i + 2];
    if (light < low) { low = light; a = rgb565(i); }
    if (light > high) { high = light; b = rgb565(i); }
  }
  if (a < b) { const next = b; b = a; a = next; }
  out[offset] = a; out[offset + 1] = a >> 8;
  out[offset + 2] = b; out[offset + 3] = b >> 8;
  for (let k = 0; k < 3; k++) {
    const mask = k === 1 ? 63 : 31;
    const shift = k === 0 ? 11 : k === 1 ? 5 : 0;
    const u = palette[k] = Math.round(((a >> shift) & mask) * 255 / mask);
    const v = palette[k + 3] = Math.round(((b >> shift) & mask) * 255 / mask);
    palette[k + 6] = Math.round((2 * u + v) / 3);
    palette[k + 9] = Math.round((u + 2 * v) / 3);
  }
  let loss = 0;
  for (let p = 0; p < 16; p++) {
    const i = p * 4;
    let best = Infinity, index = 0;
    for (let j = 0; j < 4; j++) {
      const e = error(i, palette[3 * j], palette[3 * j + 1], palette[3 * j + 2]);
      if (e < best) { best = e; index = j; }
    }
    loss += best * (pixels[i + 3] / 255) ** 2;
    out[offset + 4 + (p >> 2)] |= index << ((p % 4) * 2);
  }
  return loss;
}

// ETC2's individual mode uses two 2×4 colour bases and independent
// modifier tables. Transparent pixels have no vote in the base colour.
const steps = [2, 8, 5, 17, 9, 29, 13, 42, 18, 60, 24, 80, 33, 106, 47, 183];
function etcColour(out, offset) {
  let loss = 0, switches = 0;
  for (let side = 0; side < 2; side++) {
    let r = 0, g = 0, b = 0, weight = 0;
    for (let p = 0; p < 8; p++) {
      const i = ((p >> 1) * 4 + side * 2 + (p & 1)) * 4;
      const a = pixels[i + 3];
      r += pixels[i] * a; g += pixels[i + 1] * a; b += pixels[i + 2] * a;
      weight += a;
    }
    if (!weight) continue;
    r = Math.round(r / (17 * weight)); g = Math.round(g / (17 * weight)); b = Math.round(b / (17 * weight));
    const shift = side ? 0 : 4;
    out[offset] |= r << shift;
    out[offset + 1] |= g << shift;
    out[offset + 2] |= b << shift;
    let best = Infinity, chosen = 0, flags = 0;
    for (let t = 0; t < 8; t++) {
      for (let j = 0; j < 4; j++) {
        const d = steps[2 * t + (j & 1)] * (j < 2 ? 1 : -1);
        palette[3 * j] = clamp(r * 17 + d);
        palette[3 * j + 1] = clamp(g * 17 + d);
        palette[3 * j + 2] = clamp(b * 17 + d);
      }
      let estimate = 0, bits = 0;
      for (let p = 0; p < 8 && estimate < best; p++) {
        const x = side * 2 + (p & 1), y = p >> 1, i = (y * 4 + x) * 4;
        if (!pixels[i + 3]) continue;
        let nearest = Infinity, index = 0;
        for (let j = 0; j < 4; j++) {
          const e = error(i, palette[3 * j], palette[3 * j + 1], palette[3 * j + 2]);
          if (e < nearest) { nearest = e; index = j; }
        }
        estimate += nearest * (pixels[i + 3] / 255) ** 2;
        bits |= ((index & 1) | ((index & 2) << 15)) << (x * 4 + y);
      }
      if (estimate < best) { best = estimate; chosen = t; flags = bits; }
    }
    loss += best;
    out[offset + 3] |= chosen << (side ? 2 : 5);
    switches |= flags;
  }
  for (let j = 0; j < 4; j++) out[offset + 4 + j] = switches >>> (24 - 8 * j);
  return loss;
}

function encode(image, etc) {
  const { width, height } = image;
  if (width !== 512 || height !== 512) return null;
  const surface = new OffscreenCanvas(width, height);
  const ctx = surface.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(image, 0, 0);
  const source = ctx.getImageData(0, 0, width, height).data;
  const out = new Uint8Array(width * height);
  let offset = 0, loss = 0, used = 0;
  for (let y = 0; y < height; y += 4) for (let x = 0; x < width; x += 4, offset += 16) {
    let low = 255, high = 0;
    for (let row = 0; row < 4; row++) {
      let src = ((y + row) * width + x) * 4;
      for (let n = 0; n < 16; n++) {
        const value = pixels[row * 16 + n] = source[src++];
        if ((n & 3) === 3) {
          if (value) used++;
          low = Math.min(low, value); high = Math.max(high, value);
        }
      }
    }
    if (!high) continue;
    loss += writeAlpha(out, offset, etc, low, high);
    loss += etc ? etcColour(out, offset + 8) : bcColour(out, offset + 8);
  }
  // Reject a poor fit rather than hiding the detail of new floor paintings.
  return used && loss <= used * 4 * 12 ** 2 ? out : null;
}

self.onmessage = ({ data: { image, codec } }) => {
  let encoded;
  try { encoded = encode(image, codec === 'ETC2'); }
  finally { image.close(); }
  self.postMessage(encoded, encoded ? [encoded.buffer] : []);
};
