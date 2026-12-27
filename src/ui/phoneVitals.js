// The usable span changes on rotation, split screen and phones with a camera
// cutout. Never remeasure the entire HUD when an enemy or a buff changes.
import { heroArtSrc } from '../render/sprites.js';

export function phoneHeaderLayout(width, left = 0, right = 0) {
  const room = width - left - right - 20; // 10px HUD gutters
  // Allow 240px for life, 270px for the map controls, two 8px gaps,
  // and room for the target card's narrow layout including its warnings.
  if (room >= 826) return 'wide';
  if (room >= 728) return 'compact';
  return room >= 490 ? 'stack' : '';
}

export function installPhoneVitals(ui) {
  const landscape = ui._touchLandscape, hp = ui._hpBar;
  if (!landscape || !hp) return;
  const root = document.getElementById('game-root');
  const dock = document.getElementById('minimap-dock');
  let current, toggle;
  const portrait = () => {
    if (!landscape.matches || ui.phoneField?.active || current === ui.game.jobClass) return;
    current = ui.game.jobClass;
    const url = heroArtSrc(current);
    // Resolve the art relative to the game, including subdirectory installs.
    if (url) hp.style.setProperty('--pv-hero', 'url("' + new URL(url, document.baseURI).href + '")');
    else hp.style.removeProperty('--pv-hero');
  };
  const close = () => {
    if (!toggle || !dock.classList.contains('travel-open')) return;
    dock.classList.remove('travel-open');
    dock.parentElement.classList.remove('travel-open');
    toggle.setAttribute('aria-expanded', 'false');
    document.removeEventListener('pointerdown', outside, true);
    document.removeEventListener('keydown', escape);
    dock.removeEventListener('click', choose);
    ui.lane?.placeSoon?.();
  };
  const outside = e => { if (!dock.contains(e.target)) close(); };
  const escape = e => {
    if (e.key === 'Escape') { close(); toggle.focus(); }
  };
  const choose = e => { if (e.target.closest('button') !== toggle && !e.target.closest('#world-zoom')) close(); };
  const addTravel = () => {
    // Keep the original region caption, Map, teleport and destination
    // controls. Only the space they occupy changes during combat.
    toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.id = 'phone-travel';
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-controls', 'map-btn world-zoom active-route task-return world-event-hud');
    toggle.setAttribute('aria-describedby', 'minimap-region');
    toggle.textContent = 'Travel';
    toggle.addEventListener('click', () => {
      if (dock.classList.contains('travel-open')) return close();
      dock.classList.add('travel-open');
      dock.parentElement.classList.add('travel-open');
      toggle.setAttribute('aria-expanded', 'true');
      document.addEventListener('pointerdown', outside, true);
      document.addEventListener('keydown', escape);
      dock.addEventListener('click', choose);
      ui.lane?.placeSoon?.();
    });
    ui.el.minimapRegion.after(toggle);
  };
  const fit = () => {
    close();
    let layout = '';
    // Compact has one independent Travel opener and a smaller header. Do
    // not leave the original header's sizing or second opener active.
    if (landscape.matches && !ui.phoneField?.active) {
      const css = getComputedStyle(root);
      layout = phoneHeaderLayout(root.clientWidth, parseFloat(css.getPropertyValue('--sa-l')) || 0,
        parseFloat(css.getPropertyValue('--sa-r')) || 0);
      portrait();
      if (dock && ui.el.minimapRegion && !toggle) addTravel();
    }
    if (!layout) delete root.dataset.phoneVitals;
    else if (root.dataset.phoneVitals !== layout) root.dataset.phoneVitals = layout;
  };
  ui.refitPhoneVitals = fit;
  landscape.addEventListener?.('change', fit);
  window.addEventListener('resize', fit);
  ui.bus.on('equipment', portrait);
  fit();
}
