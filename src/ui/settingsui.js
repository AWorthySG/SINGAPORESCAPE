// The Settings tab in the dock's new look (December 2026, after the Combat
// and Journal tabs): one section at a time behind cream pill tabs, a petrol
// summary banner, a painted picture on each section's card and a short note
// under a setting. ui.js _buildSettingsPanel still builds every row and its
// handler; this only adds the pieces around them. styles/settingspanel.css
// dresses the lot.
import { glyphArtHTML, tabIconSVG } from '../render/icons.js';
import { setText } from './uifx.js';

/** Each section's picture: painted art where there is some, else an emoji
 *  (the picture takes itself away if it can't load, and the emoji shows). */
export const SETTINGS_SECTION_ART = {
  Account: ['ui-account', '&#128100;'],
  Sound: ['skill-music', '&#127925;'],     // the Music skill's kompang drum
  Display: ['ui-photo', '&#128247;'],      // the postcard camera
  Gameplay: ['ui-gameplay', '&#127918;'],
  Help: ['ui-help', ''],
};

import { GRAPHICS_PRESETS as GRAPHICS_PRESET_NAMES, PROFILE_HELP } from '../render/phonePerformance.js';
export { GRAPHICS_PRESET_NAMES };

const DEVICE_NAMES = { desktop: 'Desktop', laptop: 'Laptop', phone: 'Phone' };

export function deviceProfileControl(ui, group, index) {
  const game = ui.game;
  const el = group.appendChild(document.createElement('div'));
  el.className = 'set-row graphics-control';
  el.innerHTML = (game.desktopDisplay
    ? '<label class="set-lbl" for="device-profile">Device profile</label><select id="device-profile" aria-describedby="device-help"></select>'
    : '<span class="set-lbl">Device profile</span><span class="set-val">Auto · Phone</span>')
    + '<span id="device-help" class="set-desc" role="status"></span>';
  const picker = el.querySelector('select');
  if (picker) {
    picker.add(new Option('Auto · ' + DEVICE_NAMES[game.deviceProfile.detected], 'auto'));
    for (const id of ['laptop', 'desktop']) picker.add(new Option(DEVICE_NAMES[id], id));
    picker.addEventListener('change', () => ui.setDeviceProfile(picker.value));
  } else el.tabIndex = -1;
  index('Device profile', picker || el);
  const restore = group.appendChild(document.createElement('button'));
  restore.className = 'set-act set-wide';
  restore.type = 'button';
  restore.textContent = 'Restore recommendations';
  restore.addEventListener('click', () => ui.setDeviceProfile(game.deviceProfile.choice, true));
  index(restore.textContent, restore);
  return () => {
    const { active, choice, defaults } = game.deviceProfile;
    if (picker) picker.value = choice;
    const custom = [];
    if (game.graphicsProfile !== 'automatic') custom.push('graphics');
    if (game.maxSmoothness) custom.push('Maximum Smoothness');
    if (game.highRefresh) custom.push('high refresh rate');
    if (game.manualBatteryLimit) custom.push('battery limit');
    if (!game.backgroundEnabled) custom.push('background progress');
    if (!defaults && game.immersiveHud === false) custom.push('immersive HUD');
    if (defaults) {
      for (const [key, label] of [['rate', 'frame limit'], ['power', 'power use'], ['quality', 'resolution']]) {
        if (game.desktopDisplay[key] !== defaults[key]) custom.push(label);
      }
    }
    const summary = active === 'phone' ? 'Automatic graphics and immersive HUD.'
      : active === 'desktop' ? 'High density, full speed and automatic frame limit.'
      : 'Up to 60 FPS, adaptive power and automatic resolution.';
    setText(el.querySelector('.set-desc'), custom.length
      ? 'Custom settings override this profile for ' + custom.join(', ') + '.'
      : summary + ' Background progress is on.');
    restore.disabled = !custom.length;
  };
}

/** A native picker gives all profiles a single tap target on touch devices. */
export function graphicsControl(game, change) {
  const el = document.createElement('div');
  el.className = 'set-row graphics-control';
  el.innerHTML = '<label class="set-lbl" for="graphics-profile">Graphics</label>'
    + '<select id="graphics-profile" aria-describedby="graphics-help"></select>'
    + '<span class="set-desc" id="graphics-help" aria-live="polite"></span>';
  const picker = el.querySelector('select');
  const mobile = !game.desktopDisplay && {
    automatic: 'Adaptive', battery: 'Endurance · 30 FPS', performance: 'Performance · 60 FPS',
    balanced: 'Balanced · 45–60 FPS', ultra: 'Ultra · up to 120 FPS',
  };
  for (const [id, name] of Object.entries(GRAPHICS_PRESET_NAMES)) {
    const option = document.createElement('option');
    option.value = id;
    option.textContent = mobile?.[id] || name;
    picker.appendChild(option);
  }
  el.refresh = () => {
    picker.value = graphicsPreset(game);
    const customLimit = game.highRefresh || (game.desktopDisplay && game.desktopDisplay.rate !== 'auto');
    const description = customLimit && ['ultra','high','balanced','performance'].includes(picker.value)
      ? { ultra: 'Sharpest artwork and full effects.', high: 'Full artwork and effects.',
        balanced: 'Depth and nearby animations with lighter scenery.', performance: 'Lighter lighting, terrain and effects with the angled camera.' }[picker.value]
      : !game.desktopDisplay && picker.value === 'ultra' ? 'Sharpest artwork and full effects. Enable High refresh rate to go above 60 FPS.'
      : PROFILE_HELP[picker.value];
    setText(el.querySelector('.set-desc'), description);
  };
  picker.addEventListener('change', () => change(picker.value));
  el.refresh();
  return el;
}

// A complete alternative name should outrank a partial name elsewhere
// (for example, “offline” should find the pack ahead of the spell “Let’s Take This Offline”).
const SETTING_ALIASES = {
  'Install A-Worthy Adventure': ['install app', 'add to home screen', 'pwa', 'iphone', 'android', 'desktop installation guide'],
  'Device profile': ['detect device', 'automatic settings', 'desktop', 'laptop', 'phone', 'recommended settings'],
  'Frame limit': ['fps', 'framerate', 'refresh', '165 hz', '144 hz', '120 hz', 'unlimited'],
  'High refresh rate': ['fps', 'framerate', '90 hz', '120 hz', 'promotion', 'mobile performance'],
  'Maximum Smoothness': ['smooth', 'idle fps', 'gathering fps', 'menu fps', 'frame rate'],
  'Power use': ['laptop', 'battery', 'background', 'afk'],
  'World resolution': ['retina', 'screen', 'sharpness'],
  'Performance dashboard': ['optimise automatically', 'optimize', 'speed', 'fps'],
  'Session statistics': ['xp rate', 'xp per hour', 'session tracker', 'target level'],
  'HUD layout': ['presets', 'move hud', 'scale', 'transparency', 'minimap'],
  'Arrange windows': ['dock', 'split screen', 'float', 'pin'],
  'Desktop action bar': ['hotbar', 'shortcut bar', '12 slots'],
  'Downloadable content pack': ['download', 'automatic download', 'offline', 'artwork', 'assets', 'update download', 'preload', 'cache'],
  'Bigger menu text': ['text size', 'font size', 'large text', 'accessibility'],
  'Touch layout': ['joystick', 'button positions', 'mobile controls', 'phone controls', 'left handed', 'sensitivity', 'dead zone', 'tap to move', 'tap to walk'],
  'Swipe between tabs': ['touch', 'gestures', 'mobile menu'],
  'Game controller': ['gamepad', 'bluetooth', 'joystick', 'd-pad'],
  'Keyboard shortcuts (?)': ['hotkeys', 'key bindings', 'rebind controls'],
  'Minimal HUD': ['hide panels', 'hide interface'],
  'Immersive HUD': ['fade hud', 'walking interface'],
  'Colour-blind friendly': ['colour blind', 'colorblind', 'accessibility'],
  'Reduce motion': ['reduced animation', 'flashes', 'accessibility'],
  '30 FPS battery mode': ['power', 'frame rate', 'limit fps'],
  'Automatic server handoff': ['continue offline', 'close app', 'away play', 'automatic progress'],
  'Background progress': ['background play', 'switch apps', 'switch tabs', 'pause when away', 'background combat'],
  'Show performance': ['fps', 'frame times'],
  Vibration: ['haptics', 'buzz'],
  Graphics: ['endurance', 'battery', 'performance', 'graphics quality', 'low graphics', 'high graphics', 'performance 2 5d', 'automatic', 'adaptive', 'balanced', 'ultra', 'battery saver'],
  Sound: ['mute', 'audio'],
};

export function settingCommand(label, page) {
  const aliases = SETTING_ALIASES[label] || [];
  const words = [...aliases, page, 'settings', label].join(' ');
  return { kind: 'setting', id: label, label, words, aliases, page, icon: { tab: 'settings' } };
}

export function graphicsPreset(game) {
  if (Object.hasOwn(GRAPHICS_PRESET_NAMES, game.graphicsProfile)) return game.graphicsProfile;
  if (game.lowFx) return 'low';
  return game.performanceDepth ? 'performance' : 'high';
}

/** A short line under a setting, by its label. Rows without one show just
 *  the label (Vibration keeps its own small print, .set-hint). */
export const SETTING_NOTES = {
  'Swipe between tabs': 'Swipe left or right inside an open menu. Swipe up or down to scroll.',
  'Game controller': 'Use a connected gamepad for movement and combat on this device.',
  Sound: 'Every sound in the game',
  Music: 'Background music',
  Ambience: 'The sounds of the world around you',
  Graphics: 'Choose a graphics profile for this device.',
  'High refresh rate': 'Allow more than 60 FPS when your screen and browser support it. Uses more battery.',
  'Maximum Smoothness': 'Keep the active frame target while idle, gathering or in menus. Uses more power. Battery and frame limits still apply.',
  '30 FPS battery mode': 'Draw the world up to 30 times a second to reduce power use.',
  'Automatic server handoff': 'Try to transfer work when the app is hidden. For a planned break, use Continue on server and wait for confirmation.',
  'Keep screen awake': 'Prevent dimming during play where supported. Uses more battery.',
  'Background progress': 'Keep this tab open to play while idle or on another desktop. Sound pauses and visible windows refresh slowly. Missed time catches up on return. You can still die.',
  'Depth view': 'Tilt the camera to see further across the world',
  'Camera angle': 'How far the depth view leans back',
  'Minimal HUD': 'Hide panels while exploring. Tap or hover at the edge to bring them back.',
  'XP display': 'How XP gains show on screen',
  'World labels': 'Smart shows only what matters now',
  'Bigger menu text': 'Larger words in the menus',
  'Colour-blind friendly': 'Colours and marks that are easier to tell apart',
  'Reduce motion': 'Fewer flashes, pulses and shakes',
  'Screen shake': 'On big hits and crits',
  'Immersive HUD': 'Dim the log and tracker on quiet walks. Touch or combat restores them.',
  'Show performance': 'Show frame times and hitches during active play',
  'Tap outside a window to close it': 'Off: only the ✕ closes a window',
  Tips: 'Short hints as you play',
};

/** The picture at the start of a section's heading (aria-hidden). */
export function sectionArt(label) {
  const [name, glyph] = SETTINGS_SECTION_ART[label] || ['tab-settings', '&#9881;'];
  const ic = document.createElement('span');
  ic.className = 'set-sec-ic';
  ic.setAttribute('aria-hidden', 'true');
  ic.innerHTML = glyphArtHTML(name, glyph, 40);
  return ic;
}

/** The note under a setting's label, or nothing. */
export const noteHTML = (label) => (SETTING_NOTES[label] ? '<span class="set-desc"></span>' : '');
export function fillNote(row, label) {
  const note = SETTING_NOTES[label];
  if (note) row.querySelector('.set-desc').textContent = note;
}

/** Show one section: its card, and its pill lit. The other cards stay built
 *  (their switches keep working), just hidden. */
export function showSettingsPage(panel, page) {
  for (const c of panel.children) {
    if (c.classList.contains('set-group')) {
      const hide = c.dataset.page !== page;
      if (c.hidden !== hide) c.hidden = hide;
    } else if (c.classList.contains('set-jump')) {
      for (const b of c.children) {
        const on = b.dataset.page === page ? 'true' : 'false';
        if (b.getAttribute('aria-pressed') !== on) b.setAttribute('aria-pressed', on);
      }
    }
  }
}

const packSizeFormat = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 1 });
function packSize(bytes) {
  const unit = bytes >= 1e9 ? 'GB' : 'MB';
  return `${packSizeFormat.format(bytes / (unit === 'GB' ? 1e9 : 1e6))} ${unit}`;
}

const AUTO_PACK_KEY = 'singaporescape:content-pack-auto';
const AUTO_PACK_RECHECK_MS = 5 * 60_000;
const PACK_RETRIES = [15_000, 60_000, 180_000];
const CORE_STORED = 'Core artwork installed. Free up storage to finish the full download.';
// A light device leaves its first 20 s in the world to the district's own
// art, then starts in a quiet moment (see packQuiet), checking every few seconds.
const LIGHT_PACK_SETTLE_MS = 20_000;
const LIGHT_PACK_POLL_MS = 3_000;

/** The pack a player gets before choosing one in Settings. Phones and tablets
 *  (a phone profile, a coarse pointer or a compact screen), cellular or slower
 *  than 4G links, Data Saver and devices with 4 GB of memory or less are
 *  "light": they get the Essential pack (hero, controls and terrain, about
 *  8 MB) in idle moments, and nothing automatic on 2G. A computer on a fast
 *  link keeps the full automatic download. Read once per launch. */
export function packDefaults(win = globalThis, game) {
  const nav = win.navigator || {}, link = nav.connection || {};
  const media = (query) => { try { return !!win.matchMedia?.(query)?.matches; } catch { return false; } };
  const screen = Math.min(win.screen?.width || Infinity, win.screen?.height || Infinity);
  const reasons = [];
  if (game?.deviceProfile?.detected === 'phone' || media('(pointer: coarse)') || screen <= 540) reasons.push('phone');
  if (link.type === 'cellular') reasons.push('cellular');
  if (['slow-2g', '2g', '3g'].includes(link.effectiveType)) reasons.push('slow');
  if (link.saveData) reasons.push('data saver');
  if (nav.deviceMemory > 0 && nav.deviceMemory <= 4) reasons.push('memory');
  const light = reasons.length > 0;
  return { light, reasons, tier: light ? 'core' : 'full', auto: !['slow-2g', '2g'].includes(link.effectiveType) };
}

/** Is the player in the world yet (past the class picker, the intro and any
 *  story scene)? A light device's first 20 s count from then. */
export function packInWorld(game) {
  return !(game?.pendingClassChoice || game?.pendingStyleChoice || game?.cine?.intro || game?.story?.scene);
}

/** A quiet moment for a light device's pack: in the world, out of combat and
 *  not lining up a fight or a wave. Walking and skilling are fine; the pack
 *  yields to them between files (contentpack.js packPacer). */
export function packQuiet(game) {
  if (!game?.player) return true;
  const p = game.player;
  return packInWorld(game) && !(p.target || game.autoBattle || game.waves?.active || game._inCombat?.());
}

/** The widget outlives a Settings rebuild so an in-flight download stays controllable. */
export function contentPackSettings(loadApi = () => import('../contentpack.js'), game) {
  const el = document.createElement('section');
  el.className = 'set-content-pack';
  el.setAttribute('aria-labelledby', 'set-pack-title');
  el.innerHTML = '<h3 id="set-pack-title" tabindex="-1">Downloadable content pack</h3>'
    + '<p>Install the hero, controls and terrain first. Nearby districts come next. You can play while the rest downloads.</p>'
    + '<label class="set-pack-auto"><input type="checkbox" checked>Download on entry and keep updated while I play</label>'
    + '<label class="set-pack-tier">Graphics pack<select aria-label="Graphics pack"><option value="core">Essential · hero and terrain</option><option value="world">World · scenery and creatures</option><option value="full">Full · all artwork and sound</option></select></label>'
    + '<p>Other artwork streams as you play. Switching replaces the installed pack after the new download finishes.</p>'
    + '<p class="set-pack-size"></p><p class="set-pack-space"></p><p class="set-pack-status" role="status"></p>'
    + '<p class="set-pack-phase" hidden></p>'
    + '<progress aria-label="Content pack installation" max="1" hidden></progress>'
    + '<p class="set-pack-progress" aria-hidden="true" hidden></p>'
    + '<div class="set-pack-actions"><button type="button" class="set-pack-primary" hidden></button>'
    + '<button type="button" class="set-pack-cancel" hidden>Cancel</button>'
    + '<button type="button" class="set-pack-remove" hidden>Remove download</button>'
    + '<button type="button" class="set-pack-pause" hidden>Pause</button></div>'
    + '<div class="set-pack-keep set-pack-actions" hidden>'
    + '<p role="status"></p><button type="button" hidden>Request persistent storage</button></div>';
  const [primary, cancel, remove, pause, persist] = el.querySelectorAll('button');
  const title = el.querySelector('h3'), size = el.querySelector('.set-pack-size');
  const detail = el.querySelector('.set-pack-status'), progress = el.querySelector('progress');
  const progressText = el.querySelector('.set-pack-progress');
  const phase = el.querySelector('.set-pack-phase'), space = el.querySelector('.set-pack-space');
  const keep = el.querySelector('.set-pack-keep'), retention = keep.querySelector('p');
  const auto = el.querySelector('input');
  const quality = el.querySelector('.set-pack-tier select');
  const key = 'awa-artwork-pack';
  // Only the defaults depend on the device: a choice saved here always wins.
  const defaults = packDefaults(globalThis, game);
  let tier = defaults.tier, tierChosen = false;
  try {
    const saved = localStorage.getItem(key);
    if (['core', 'world', 'full'].includes(saved)) { tier = saved; tierChosen = true; }
  } catch { /* Use the default pack. */ }
  if (quality) {
    quality.value = tier;
    quality.onchange = () => {
      if (operation) return;
      tier = quality.value;
      tierChosen = true;
      try { localStorage.setItem(key, tier); } catch { /* This session only. */ }
      checkedAt = 0;
      autoRequested = autoAllowed();
      el.refresh(true);
    };
  }
  const current = () => offer && status?.version === offer.version && (status.tier || 'full') === tier;
  const autoSaved = (value) => (value === '0' ? false : value === '1' ? true : defaults.auto);
  auto.checked = defaults.auto;
  try { auto.checked = autoSaved(localStorage.getItem(AUTO_PACK_KEY)); } catch { /* Keep the default for this session. */ }
  let started = false, autoRequested = false, autoInstalling = false;
  let api, status, offer, abort, operation = '', failure = '', message = '', checkedAt = 0;
  let retryTimer, retries = 0, quietTimer, inWorldAt = 0;
  let freeBytes, persistenceRequested = false, storageTick = 0;

  function showStorage() {
    const info = [];
    if (offer && !current()) {
      info.push(`${packSize(offer.bytes)} for this pack`);
      if (status?.installed) info.push('We keep the previous version until the update finishes.');
    }
    if (freeBytes != null) info.push(`About ${packSize(freeBytes)} available to this site`);
    setText(space, info.join(' · '));
  }

  async function refreshStorage() {
    const tick = ++storageTick;
    try {
      const estimate = await navigator.storage?.estimate?.();
      if (tick !== storageTick) return;
      const left = estimate?.quota - estimate?.usage;
      freeBytes = Number.isFinite(left) ? Math.max(0, left) : undefined;
      showStorage();
    } catch { /* A browser may withhold its storage estimate. */ }
    try {
      if (!navigator.storage?.persist || persistenceRequested) return;
      const protectedStorage = await navigator.storage.persisted?.();
      if (tick !== storageTick || persistenceRequested) return;
      keep.hidden = false;
      persist.hidden = !!protectedStorage;
      setText(retention, protectedStorage ? 'Persistent storage is enabled for this site.'
        : 'Ask your browser to keep game files when device storage runs low.');
    } catch { /* Persistence is optional. */ }
  }

  persist?.addEventListener('click', async () => {
    persistenceRequested = true;
    persist.disabled = true;
    let allowed = false;
    try { allowed = await navigator.storage.persist(); } catch { /* Browser policy may decline. */ }
    persist.hidden = true;
    setText(retention, allowed ? 'Persistent storage is enabled for this site.'
      : 'Your browser kept its usual storage policy. Downloads will still work.');
  });

  function autoAllowed() {
    return auto.checked && !document.hidden && navigator.onLine !== false && !navigator.connection?.saveData;
  }

  function cancelRetry() {
    clearTimeout(retryTimer);
    retryTimer = undefined;
  }

  // Network handovers do not always fire an offline event. Retry a few
  // times, then leave the next check to the normal maintenance interval.
  function retryLater() {
    if (!autoAllowed() || retries >= PACK_RETRIES.length) return;
    cancelRetry();
    retryTimer = setTimeout(() => {
      retryTimer = undefined;
      if (autoAllowed()) requestAuto(true);
      else checkedAt = 0; // Recheck on return if a timer fired in the background.
    }, PACK_RETRIES[retries++]);
    message += ' We’ll retry automatically.';
  }

  function requestAuto(force = false) {
    if (!autoAllowed()) return;
    // Share a check already in progress. Coalesce the burst of focus, visible
    // and online events a phone can deliver after the screen unlocks.
    if (operation === 'check') { autoRequested = true; return; }
    if (operation || (!force && checkedAt && Date.now() - checkedAt < AUTO_PACK_RECHECK_MS)) return;
    if (waitForQuiet(force)) return;
    autoRequested = true;
    return el.refresh(true);
  }

  // A light device lets its first 20 s in the world load the district's own
  // art, then starts out of combat in an idle moment. One timer at most.
  function waitForQuiet(force) {
    if (!defaults.light) return false;
    const now = Date.now();
    if (!packInWorld(game)) inWorldAt = 0;
    else inWorldAt ||= now;
    const settle = inWorldAt ? inWorldAt + LIGHT_PACK_SETTLE_MS - now : LIGHT_PACK_POLL_MS;
    if (settle <= 0 && packQuiet(game)) return false;
    quietTimer ??= setTimeout(() => {
      quietTimer = undefined;
      const go = () => requestAuto(force);
      if (typeof requestIdleCallback === 'function') requestIdleCallback(go, { timeout: 2000 });
      else go();
    }, Math.max(settle, LIGHT_PACK_POLL_MS));
    return true;
  }

  el.startAutoDownload = () => {
    if (started) return requestAuto();
    started = true;
    if (packInWorld(game)) inWorldAt = Date.now();
    const resume = () => {
      if (autoAllowed()) return requestAuto();
      // Release the cross-tab lock while a home-screen app is suspended.
      // Without Web Locks, let the browser suspend the transfer itself.
      if (autoInstalling && (navigator.locks?.request || navigator.connection?.saveData || navigator.onLine === false)) {
        abort?.abort('pause');
      }
      paint();
    };
    window.addEventListener('online', resume);
    window.addEventListener('offline', resume);
    window.addEventListener('pageshow', resume);
    window.addEventListener('focus', resume);
    document.addEventListener?.('visibilitychange', resume);
    navigator.serviceWorker?.addEventListener?.('controllerchange', resume);
    navigator.connection?.addEventListener?.('change', resume);
    window.addEventListener('storage', (event) => {
      if (event.key !== AUTO_PACK_KEY) return;
      auto.checked = autoSaved(event.newValue);
      if (!auto.checked) {
        autoRequested = false;
        cancelRetry();
        if (autoInstalling) abort?.abort();
      }
      paint();
      if (auto.checked) return requestAuto(true);
    });
    return requestAuto(true);
  };

  function setAuto(enabled) {
    auto.checked = enabled;
    if (!enabled) { autoRequested = false; cancelRetry(); }
    retries = 0;
    try { localStorage.setItem(AUTO_PACK_KEY, enabled ? '1' : '0'); } catch { /* Session only. */ }
  }

  function paint() {
    const active = document.activeElement;
    const installed = status?.installed;
    const update = installed && offer && !current();
    if (quality) quality.disabled = !!operation;
    const canDownload = offer && (!installed || update);
    const canCheck = failure === 'check' || (status?.supported && !offer);
    if (game) {
      game.packSummary = operation === 'download' ? 'Downloading' : operation === 'check' ? 'Checking'
        : failure ? 'Needs attention' : update ? 'Update available' : installed && offer ? 'Up to date'
        : status?.coreVersion && status.coreVersion === offer?.version ? 'Core installed'
        : installed ? 'Installed' : status && !status.supported ? 'Unavailable' : 'Not downloaded';
    }
    const sizes = [];
    if (installed) sizes.push(`${({ core: 'Essential', world: 'World', full: 'Full' })[status.tier || 'full']} · ${packSize(status.bytes)} downloaded`);
    if (canDownload && offer.coreBytes && tier !== 'core') sizes.push(`${packSize(offer.coreBytes)} core`);
    if (canDownload) sizes.push(`${packSize(offer.bytes)} total`);
    setText(size, sizes.join(' · '));
    showStorage();
    const saving = !operation && !failure && canDownload && auto.checked && navigator.connection?.saveData;
    setText(detail, saving ? 'Data Saver is on. You can still download manually.' : message);
    detail.classList.toggle('failed', !!failure);
    primary.hidden = !!operation || (!canDownload && !canCheck);
    setText(primary, failure === 'check' ? 'Retry check' : canCheck ? 'Check download size'
      : failure === 'download' ? 'Retry download' : status?.partial ? 'Resume download' : update ? 'Update download' : 'Download');
    cancel.hidden = operation !== 'download';
    if (pause) pause.hidden = cancel.hidden || !navigator.locks?.request;
    remove.hidden = !!operation || !(installed || status?.partial);
    setText(remove, installed ? 'Remove download' : 'Remove partial download');
    phase.hidden = progress.hidden = progressText.hidden = cancel.hidden;
    if (el.contains(active) && active.hidden) {
      const next = [cancel, primary, remove].find((button) => !button.hidden);
      (next || title).focus({ preventScroll: true });
    }
  }

  el.refresh = async (force = false) => {
    if (operation || (!force && Date.now() - checkedAt < 60000)) return;
    if (autoRequested) cancelRetry();
    checkedAt = Date.now();
    operation = 'check';
    failure = '';
    message = 'Checking download size…';
    paint();
    try {
      api ||= await loadApi();
      status = await api.contentPackStatus();
      // Keep a pack already on the device (an earlier default) rather than
      // replace it with this device's default; a choice in Settings still wins.
      if (!tierChosen && status.installed) {
        tier = status.tier || 'full';
        if (quality) quality.value = tier;
      }
      if (status.supported) refreshStorage();
      offer = status.supported ? await api.contentPackOffer() : null;
      if (offer) {
        if (tier === 'core' && offer.coreBytes) offer.bytes = offer.coreBytes;
        if (tier === 'world' && offer.worldBytes) offer.bytes = offer.worldBytes;
      }
      if (current()) retries = 0;
      message = !status.supported ? 'Downloads are unavailable in this browser.'
        : status.coreVersion && status.coreVersion === offer?.version ? CORE_STORED
        : status.partial && !current() ? 'Download interrupted. Matching artwork will be reused.'
        : !status.installed || !offer ? ''
          : current() ? 'Your artwork is up to date.' : 'An artwork update is available.';
    } catch {
      offer = null;
      failure = 'check';
      if (!autoAllowed()) checkedAt = 0;
      message = 'Could not check the download. Try again when you’re online.';
      if (autoRequested) retryLater();
    } finally {
      operation = '';
      paint();
    }
    if (autoRequested) {
      autoRequested = false;
      if (offer && !current()) {
        if (status.coreVersion === offer.version && freeBytes != null && freeBytes < offer.bytes - offer.coreBytes) return;
        if (autoAllowed()) return download(true);
        checkedAt = 0; // Deferred when the tab hid or Data Saver came on.
      }
    }
  };

  // The stored state after an interrupted download, or the last one known.
  const latestStatus = () => Promise.resolve().then(() => api.contentPackStatus()).catch(() => status);

  async function download(automatic = false) {
    if (operation) return;
    if (!offer) return el.refresh(true);
    cancelRetry();
    abort = new AbortController();
    autoInstalling = automatic;
    operation = 'download';
    failure = '';
    message = status?.partial ? 'Resuming artwork download…'
      : automatic ? 'Installing artwork in the background…' : 'Installing artwork…';
    cancel.disabled = false;
    if (pause) pause.disabled = false;
    progress.max = offer.coreBytes || offer.bytes || 1;
    progress.value = 0;
    setText(phase, offer.coreBytes ? 'Preparing core artwork' : 'Preparing artwork');
    setText(progressText, `${packSize(0)} of ${packSize(progress.max)}`);
    paint();
    let nextProgressAt = 0, showingCore = !!offer.coreBytes;
    try {
      status = await api.installContentPack({ tier, automatic, game, expectedVersion: offer.version, signal: abort.signal,
        // A light device holds its next part while the player fights.
        quiet: defaults.light && game ? () => packQuiet(game) : null,
        onProgress: ({ bytesDone, bytes, coreDone, coreBytes, reusedBytes }) => {
        const now = performance.now();
        const core = !!coreBytes && coreDone < coreBytes;
        if (core === showingCore && bytesDone < bytes && now < nextProgressAt) return;
        showingCore = core;
        nextProgressAt = now + (automatic ? 400 : 100);
        progress.max = (core ? coreBytes : bytes) || 1;
        progress.value = core ? coreDone : bytesDone;
        const percent = Math.floor(100 * progress.value / progress.max);
        if (game) game.packSummary = `${core ? 'Core' : 'Artwork'} ${percent}%`;
        setText(phase, core ? 'Installing core artwork' : coreBytes ? 'Core installed · Preparing full pack' : 'Preparing artwork');
        setText(progressText, `${percent}% · ${packSize(progress.value)} of ${packSize(progress.max)}`
          + (reusedBytes ? ` · ${packSize(reusedBytes)} reused` : ''));
      } });
      if (status.coreVersion && status.coreVersion === offer.version) {
        message = CORE_STORED;
        return;
      }
      offer = { version: status.version, bytes: status.bytes };
      checkedAt = Date.now();
      retries = 0;
      message = 'Download complete.';
    } catch (error) {
      const paused = abort.signal.reason === 'pause';
      if (paused || error?.name === 'AbortError') {
        status = await latestStatus();
        message = paused ? auto.checked ? 'Artwork download paused. It will resume when you’re back online in the game.'
          : 'Download paused. Resume here or turn automatic updates back on.'
          : 'Download cancelled.';
        checkedAt = 0;
      } else if (error?.name === 'VersionError') {
        offer = null;
        failure = 'check';
        message = 'The artwork changed during the update. Check again for the latest version.';
        if (automatic) retryLater();
      } else {
        failure = 'download';
        if (!autoAllowed()) checkedAt = 0;
        message = error?.name === 'QuotaExceededError' ? 'Browser storage is full. Free some space and retry.'
          : 'Could not finish the download.';
        if (error?.name === 'NetworkError' || error?.name === 'TypeError') {
          status = await latestStatus();
          if (automatic) retryLater();
        }
      }
    } finally {
      const resumeNow = abort.signal.reason === 'pause' && autoAllowed();
      abort = null;
      autoInstalling = false;
      operation = '';
      refreshStorage();
      paint();
      // A quick return can precede the end of the abort and lock release.
      if (resumeNow) requestAuto(true);
    }
  }
  function cancelDownload(paused = false) {
    setAuto(false);
    abort?.abort(paused ? 'pause' : undefined);
    cancel.disabled = true;
    if (pause) pause.disabled = true;
    message = paused ? 'Pausing download…' : 'Cancelling download…';
    paint();
  }
  primary.addEventListener('click', () => download());
  cancel.addEventListener('click', () => cancelDownload());
  pause?.addEventListener('click', () => cancelDownload(true));
  auto.addEventListener('change', () => {
    if (!auto.checked && autoInstalling) return cancelDownload();
    setAuto(auto.checked);
    paint();
    if (auto.checked) return requestAuto(true);
  });
  remove.addEventListener('click', async () => {
    if (operation || !(status?.installed || status?.partial)) return;
    setAuto(false);
    operation = 'remove';
    failure = '';
    message = 'Removing downloaded artwork…';
    paint();
    try {
      status = await api.removeContentPack();
      refreshStorage();
      message = 'Download removed.';
    } catch {
      failure = 'remove';
      message = 'Could not remove the download. Try again.';
    } finally {
      operation = '';
      paint();
    }
  });
  return el;
}

/** The petrol banner under the pills: the tab's picture, a line on saving,
 *  and pills for sound and graphics. A tap anywhere in the panel redraws the
 *  pills (only what changed), as the switches that move them are all in it. */
export function settingsBanner(game, panel) {
  const el = document.createElement('div');
  el.className = 'set-banner';
  el.innerHTML = `<span class="sb-art" aria-hidden="true">${tabIconSVG('settings', 44)}</span>`
    + '<span class="sb-main"><b>Settings</b><span>Saves as you play</span></span>'
    + '<span class="sb-pills"><button type="button" class="sb-pill sb-sound"></button><button type="button" class="sb-pill sb-gfx"></button><button type="button" class="sb-pill sb-layout">Touch layout</button></span>';
  const sound = el.querySelector('.sb-sound'), gfx = el.querySelector('.sb-gfx');
  el.refresh = () => {
    const on = !(game.audio && game.audio.muted), preset = graphicsPreset(game);
    setText(sound, on ? 'Sound on' : 'Muted');
    sound.classList.toggle('on', on);
    setText(gfx, `Graphics: ${GRAPHICS_PRESET_NAMES[preset]}`);
    gfx.classList.toggle('on', preset !== 'low');
  };
  el.refresh();
  // The panel outlives its contents (rebuilt on an accessibility change), so
  // it listens once and asks whichever banner is current.
  panel.setBanner = el;
  if (!panel.setBannerWired) {
    panel.setBannerWired = true;
    panel.addEventListener('click', () => panel.setBanner?.refresh());
  }
  return el;
}
