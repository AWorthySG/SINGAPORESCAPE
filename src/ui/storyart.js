// Shared artwork for a story, its giver in Places and the shop they run.
import { districtArtwork } from '../data/districtVisuals.js';
import { townPortrait } from '../render/sprites.js';

const esc = value => String(value ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// The Journal itself defers images when closed. Its visible rows and
// the open guide should draw immediately, like the other game icons.
export function storyPortrait(id, size) {
  const art = townPortrait(id);
  if (!art) return '';
  const tint = art.filter ? ` style="filter:${esc(art.filter)}"` : '';
  return `<img class="ds-face" src="${esc(art.src)}" alt="" width="${size}" height="${size}"${tint}>`;
}

const remote = new Set(['The Celestial Peaks', 'The Shadow Rift', 'The Wilderness']);

// Landscape paintings fill the frame. A district without a panorama uses
// its painted cutout on the same tinted paper as its Journal stamp.
export function storyScene(region, base = globalThis.document?.baseURI) {
  const art = districtArtwork(region);
  if (!art) return '';
  const slug = region.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const image = art.scenery || (remote.has(region) ? art.src : `assets/places/street-district-${slug}.webp`);
  // Custom-property URLs resolve against the *consuming* stylesheet, which
  // lives in styles/. Resolve here so subdirectory installs work as well.
  const src = base ? new URL(image, base).href : image;
  return `--ds-ink:${art.ink};--ds-paper:${art.paper};--ds-image:url('${esc(src.replaceAll("'", '%27'))}');--ds-fit:${art.scenery ? 'cover' : 'contain'}`;
}
