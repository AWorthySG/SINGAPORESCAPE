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
