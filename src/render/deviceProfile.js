// Pick once per launch. A resized browser, a second pointer or a phone
// rotating halfway through a fight should never change the drawing policy.
const PROFILE_KEY = 'singaporescape:device-profile';
const COMPUTER_DEFAULTS = {
  desktop: { rate: 'auto', power: 'quality', quality: 'crisp' },
  laptop: { rate: '60', power: 'adaptive', quality: 'auto' },
};

export function phoneDevice(win) {
  const nav = win.navigator;
  const ua = nav.userAgent || '';
  if (nav.userAgentData?.mobile || /Android|iPhone|iPad|iPod|Windows Phone|Mobile|Tablet/i.test(ua)) return true;
  // Desktop-mode Safari on iPad reports itself as a Mac.
  const touch = nav.maxTouchPoints > 1;
  if (touch && (nav.platform === 'MacIntel' || /Macintosh/.test(ua))) return true;
  if (/Windows|CrOS/i.test(ua)) return false;
  const { width, height } = win.screen;
  return (touch || win.matchMedia('(pointer: coarse)').matches) &&
    Math.min(width, height) <= 1024 && !win.matchMedia('(any-pointer: fine)').matches;
}

// Phones short of memory stutter as the baked-art caches fill: the browser
// stops to collect garbage and evicts textures mid-fight. A browser that says
// how much memory the device has (Chrome) is taken at its word, 4 GB or less
// being short; where it doesn't (Safari, Firefox), a phone or tablet is. Read
// once per launch, like the device profile. (Workers ask too: no screen there,
// so only their deviceMemory counts.)
export function lowMemoryDevice(win) {
  const nav = win?.navigator;
  if (!nav) return false;
  if (typeof nav.deviceMemory === 'number' && nav.deviceMemory > 0) return nav.deviceMemory <= 4;
  if (!win.screen || typeof win.matchMedia !== 'function') return false;
  try { return phoneDevice(win); } catch { return false; }
}

// A phone itself, not a tablet: a short side under 600 CSS px. However far
// its camera zooms in, a phone draws a monster's moving parts at most about
// 240px tall, so they are decoded at half their painted size there
// (rigink.js); a tablet's bigger view draws them up to about 330px.
export function handsetDevice(win) {
  try { return phoneDevice(win) && Math.min(win.screen.width, win.screen.height) < 600; } catch { return false; }
}

// Signs that a device will struggle with full detail, for Automatic graphics'
// first launch (autoStart.js). Only Chrome says how much memory and how many
// cores a phone has. A phone with 2 GB or less is an entry-level one (two
// signs); one short of memory (lowMemoryDevice) with four cores or fewer is
// an older one (one sign). Most phones report 4 GB and eight cores whatever
// their speed, and Safari reports neither, so the benchmark decides those.
// Data Saver asks for a lighter visit on any device (one sign).
export function slowDeviceHints(win) {
  const nav = win?.navigator;
  if (!nav) return 0;
  let signs = nav.connection?.saveData ? 1 : 0;
  let phone = false;
  try { phone = !!win.screen && typeof win.matchMedia === 'function' && phoneDevice(win); } catch { /* no screen */ }
  const memory = nav.deviceMemory;
  if (!phone || !(typeof memory === 'number' && memory > 0) || !lowMemoryDevice(win)) return signs;
  if (memory <= 2) signs += 2;
  else if (nav.hardwareConcurrency > 0 && nav.hardwareConcurrency <= 4) signs++;
  return signs;
}

// Browsers have no definitive laptop flag. A real battery reading is a
// stronger signal than screen dimensions, especially with an external monitor.
export async function computerType(win) {
  const { width, height } = win.screen;
  const long = Math.max(width, height), short = Math.min(width, height);
  const compact = long > 0 && (long <= 1680 || (win.devicePixelRatio >= 1.5 && long <= 1800 && short <= 1200));
  const fallback = compact || win.navigator.maxTouchPoints > 1 ? 'laptop' : 'desktop';
  if (!win.navigator.getBattery) return fallback;
  let timer;
  try {
    const battery = await Promise.race([
      win.navigator.getBattery(),
      new Promise(resolve => { timer = win.setTimeout(resolve, 350); }),
    ]);
    // A full battery that is always charging is also the desktop stub.
    if (battery && (battery.charging === false || battery.level < 1 ||
        (Number.isFinite(battery.chargingTime) && battery.chargingTime > 0))) return 'laptop';
  } catch { /* Unsupported in some privacy modes. */ }
  finally { win.clearTimeout(timer); }
  return fallback;
}

export function deviceProfile(detected, choice) {
  if (choice === undefined) {
    try { choice = localStorage.getItem(PROFILE_KEY); } catch { /* automatic */ }
  } else {
    try { localStorage.setItem(PROFILE_KEY, choice); } catch { /* session only */ }
  }
  if (detected === 'phone' || !Object.hasOwn(COMPUTER_DEFAULTS, choice)) choice = 'auto';
  const active = choice === 'auto' ? detected : choice;
  return { detected, choice, active, defaults: COMPUTER_DEFAULTS[active] || null };
}
