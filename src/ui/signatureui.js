import { gearSignature } from '../data/items.js';

const esc = (text) => String(text ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** Describe a signature weapon's effects without including them in its base stats. */
export function signatureAbilitiesHTML(item, { folded = false } = {}) {
  const passive = gearSignature(item)?.passive;
  const special = item.spec?.signature && item.spec;
  if (!passive && !special) return '';
  const passiveHTML = passive ? `<div><b>Passive while wielded · ${esc(passive.name)}</b><div>${esc(passive.desc)}</div></div>` : '';
  const cost = special && Number.isFinite(special.cost) ? ` · ${special.cost}% Special energy` : '';
  const specialHTML = special ? `<div><b>Special · ${esc(special.name)}</b>${cost}<div>${esc(special.desc)}</div></div>` : '';
  const effects = `<div class="sig-effects">${passiveHTML}${specialHTML}</div>`;
  if (folded) return `<details class="sig-abilities"><summary>Weapon abilities</summary>${effects}</details>`;
  return `<div class="sig-abilities">${effects}</div>`;
}
