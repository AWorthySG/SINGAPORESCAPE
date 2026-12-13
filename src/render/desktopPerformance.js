// Presentation preferences belong to this device. They are never uploaded
// with the character, and don't change the simulation clock.
export const DESKTOP_RATES = ['auto', '30', '60', '90', '120', '144', 'unlimited'];
export const DESKTOP_POWER = ['adaptive', 'quality', 'saver'];
const STORAGE_KEY = 'singaporescape:desktop-display-v1';

export function desktopOptions() {
  let stored;
  try { stored = JSON.parse(localStorage.getItem(STORAGE_KEY)); } catch { /* device storage unavailable */ }
  return {
    rate: DESKTOP_RATES.includes(stored?.rate) ? stored.rate : 'auto',
    power: DESKTOP_POWER.includes(stored?.power) ? stored.power : 'adaptive',
    quality: ['auto', 'crisp', 'light'].includes(stored?.quality) ? stored.quality : 'auto',
  };
}

export function saveDesktopOptions(options) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(options)); } catch { /* session only */ }
}
