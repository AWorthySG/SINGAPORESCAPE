// Device-local preferences. Preserve the original three preset keys on upgrade.
export const GRAPHICS_KEY = 'singaporescape:gfx';
export const GRAPHICS_PRESETS = {
  automatic: 'Automatic',
  ultra: 'Ultra',
  high: 'High',
  balanced: 'Balanced',
  performance: 'Performance 2.5D',
  low: 'Low',
  battery: 'Battery saver',
};

export function initialGraphics(touch) {
  try {
    const value = localStorage.getItem(GRAPHICS_KEY);
    if (Object.hasOwn(GRAPHICS_PRESETS, value)) return value;
  } catch { /* Private browsing can block storage. */ }
  return touch ? 'automatic' : 'high';
}
