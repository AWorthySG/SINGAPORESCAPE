// The HUD's life pill: a heart, "HP" and the exact amount centred inside a
// bar that fills with your remaining life; its pale trail shows damage just
// taken. ui.js renderHp calls renderHpBar; headless (the tests) there is no element.
import { formatNumber } from '../core/utils.js';
import { hpBand } from '../render/playerhp.js';

const BANDS = ['', 'mid', 'low'];

/** "1,234 / 2,000" */
export const hpText = (hp, max) => `${formatNumber(Math.max(0, Math.round(hp)))} / ${formatNumber(Math.round(max))}`;

/** The bar's element, made the first time (null without a page). */
function barEl(ui) {
  if (ui._hpBar !== undefined) return ui._hpBar;
  if (typeof document === 'undefined') return (ui._hpBar = null);
  const root = document.getElementById('centre-hud');
  if (!root) return (ui._hpBar = null);
  const el = document.createElement('div');
  el.id = 'hp-bar';
  el.setAttribute('role', 'meter');
  el.setAttribute('aria-label', 'Hitpoints');
  el.setAttribute('aria-valuemin', '0');
  el.title = 'Hitpoints';
  el.innerHTML = '<span class="hpb-heart" aria-hidden="true"><span class="hpb-track"></span></span><b class="hpb-label" aria-hidden="true">HP</b>'
    + '<b class="hpb-num"></b><b class="hpb-ward" title="Grace ward: soaks the blows you take"></b>'
    + '<span class="hpb-bar" aria-hidden="true"><i class="hpb-trail"></i><i class="hpb-fill"></i></span>';
  root.prepend(el);
  ui._hpBar = el;
  ui._hpBarParts = { fill: el.querySelector('.hpb-fill'), trail: el.querySelector('.hpb-trail'), num: el.querySelector('.hpb-num'), ward: el.querySelector('.hpb-ward') };
  return el;
}

/** Draw the HUD life pill for `hp` of `max` (only what changed is written), and
 *  a Priest's Grace ward (`ward` life it will soak) as "+N" beside the number. */
export function renderHpBar(ui, hp, max, alive = true, ward = 0) {
  const el = barEl(ui);
  if (!el) return;
  const frac = max > 0 ? Math.max(0, Math.min(1, hp / max)) : 1;
  const key = `${hp}|${max}|${alive}|${ward}`;
  if (key === ui._hpBarKey) return;
  ui._hpBarKey = key;
  const { fill, trail, num } = ui._hpBarParts;
  // The trail eases down after the fill (its CSS transition), so a loss
  // shows; a heal moves both at once. Ward-only changes leave the trail alone.
  const previous = ui._hpBarFrac;
  if (frac !== previous) {
    el.classList.toggle('heal', previous === undefined || frac > previous);
    ui._hpBarFrac = frac;
    const width = `${(frac * 100).toFixed(1)}%`;
    fill.style.width = width;
    trail.style.width = width;
  }
  const text = hpText(hp, max), wardText = ward > 0 ? `+${formatNumber(Math.round(ward))}` : '';
  num.textContent = text;
  ui._hpBarParts.ward.textContent = wardText;
  el.classList.toggle('warded', ward > 0);
  // Past ten characters ("369 / 369 +12", "1,234 / 1,234") the words would crowd
  // the pill, so "HP" steps aside (vitals.css).
  el.classList.toggle('tight', text.length + wardText.length > 10);
  el.setAttribute('aria-valuemax', String(Math.round(max)));
  el.setAttribute('aria-valuenow', String(Math.max(0, Math.round(hp))));
  const band = BANDS[hpBand(frac)];
  el.classList.toggle('mid', band === 'mid');
  el.classList.toggle('low', band === 'low' && alive);
}
