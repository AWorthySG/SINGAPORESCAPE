import { showResumeNotice } from './ui/journeyui.js';
import { installWorldView } from './ui/worldView.js';
import { Game } from './game/game.js';
import { captureWorldListeners, restoreWorld, reopenView } from './ui/returnWorld.js';
import { warmIsland, launchIsland } from './data/launchIsland.js';
import { UI } from './ui/ui.js';
import { Renderer } from './render/renderer.js';
import { installTouchTargeting } from './ui/targetTouch.js';
import { computerControls } from './ui/computerControls.js';
import { Input, guardTouchZoom, guardPageShift, clickSecondFingerTaps } from './engine/input.js';
import { MovePad } from './engine/movepad.js';
import { Sfx } from './audio/sfx.js';
import { isUnderwater } from './audio/spatial.js';
import { isTownZone } from './audio/ambience.js';
import { bossBarOpponent } from './ui/bossbar.js';
import { now } from './core/utils.js';
import { LoopController, MAX_FRAME_DELTA_MS, clearGameTimer, gameNow, requestGameFrame, setGameInterval, useLoopController } from './core/loop-controller.js';
import { TILE } from './config.js';
import { PerformanceStats } from './core/performanceStats.js';
import { trimArtCaches, artCacheStats, retireArtOnTimer } from './render/artCache.js';
import { routeStats } from './engine/navigation.js';
import { beginBackgroundSaves, saveGame, savesAreSuppressed, saveSwitchCheckpoint, suppressSaves,
  switchSavePending, watchForImports } from './game/save.js';
import { handOff, welcomeBack } from './ui/awayPlay.js';
import { canHandOff, initAutoAway, installAutoAway } from './ui/autoAway.js';
import { installScreenWake } from './ui/screenAwake.js';
import { BackgroundProgress, hasBackgroundWork } from './game/background.js';
import { createBackgroundCatchup } from './ui/backgroundCatchup.js';
import { handsOn } from './game/playbalance.js';
import { receiveTransfer, forwardToNewHome } from './game/transfer.js';
import { browserEdition, privateEdition } from './core/privateEdition.js';
import { initPwa, installAppNavigation } from './pwa.js';
import { SharedIsland } from './game/sharedIsland.js';
import { recoverTrade } from './game/tradeCheckpoint.js';
import { installIslandPanel } from './ui/islandPanel.js';
import { installIslandPhone } from './ui/islandPhone.js';
import { installPassport } from './ui/passport.js';
import { installHunterGuide } from './ui/hunterGuide.js';
import { mountInstallOffer } from './ui/installation.js';
import { TitleScreen } from './ui/title.js';
import { installCinematicUI } from './ui/cinematicui.js';
import { ACCOUNT_KEY, cloud } from './game/cloud.js';
import { ACCOUNT_OWNER_KEY } from './game/accountsave.js';
import { initAccountUi, requireAccount } from './ui/accountui.js';
import { installLinks } from './ui/links.js';
import { handleGameShortcut, keyboardBlocked } from './ui/keyboard.js';
import { MobileBattleBudget, mobileBattleEnabled } from './render/mobileBattle.js';
import { FxGovernor, judgeFrames } from './render/governor.js';
import { depthRequested } from './render/depthview.js';
import { applyGraphics, autoLean, coastGather, initialGraphics, GRAPHICS_KEY, PhonePacing, worldRate } from './render/phonePerformance.js';
import { DesktopFrames, desktopOptions, desktopQualityChosen, saveDesktopOptions } from './render/desktopPerformance.js';
import { computerType, deviceProfile, phoneDevice } from './render/deviceProfile.js';
import { showDesktopPerformance } from './ui/deskPerformance.js';
import { canvasDpr, easedDensity } from './render/resolution.js';
import { bossFxDue, preloadBossFx, bossFxAsked } from './render/fxart.js';
import { clearNamePillCache } from './render/namepill.js';
import { clearWayfindingArtCache } from './render/wayfindingArt.js';
import { warmLevelNews } from './game/levelnews.js';
import { warmDiscovery } from './game/discovery.js';

const VIEW_TILES = 15;        // tiles shown across the shorter side of the screen, at most
const VIEW_TILES_LONG = 24;   // ...and along the longer side

const MENU_UPDATE_MS = 50;    // keep simulation time moving behind quiet menus
const QUIET_FRAME_MS = 50;    // full simulation and draw when the visible world is resting
const INPUT_DRAW_MS = 500;   // keep the world responsive while the player is interacting
const phoneControls = window.matchMedia('(pointer: coarse)');
const BATTERY_KEY = 'singaporescape:battery-frames';
const BACKGROUND_KEY = 'singaporescape:background-progress';
const canvas = document.getElementById('game-canvas');
// Opaque context: the world covers the whole canvas, so the browser can skip
// alpha-blending it against the page every frame.
const ctx = canvas.getContext('2d', { alpha: false });

// On the old github.io address: hand the player over to the new one, and don't
// start a game here meanwhile (this await never finishes; the page is leaving).
if (!browserEdition && forwardToNewHome()) await new Promise(() => {});
// Remove transferred save codes from the address bar while signing in.
// Apply them only once the correct player's device save has been selected.
const transferHash = location.hash.startsWith('#transfer=') ? location.hash : '';
if (transferHash) history.replaceState(null, '', location.pathname + location.search);
// Artwork is cacheable. Opening a session always needs the account service.
const workerRegistered = privateEdition ? Promise.resolve(false) : initPwa();
warmIsland();

const loop = new LoopController();
useLoopController(loop);
retireArtOnTimer();   // (art retires on the game's timer too, not only after a drawn frame)
loop.start();
if (!loop.active) await loop.whenActive();

// Set up the title while the world and save are being prepared.
const desktop = !phoneDevice(window);
// Resolve the optional battery hint alongside sign-in. Input and touch
// layout still use the actual pointer, independent of the graphics profile.
const detectedDevice = desktop ? computerType(window) : 'phone';
const cadence = new DesktopFrames();
const observeRefresh = elapsed => cadence.refresh(elapsed);
const smoothKey = 'singaporescape:smoothness:' + (desktop ? 'computer' : 'phone');
const highRefreshKey = 'singaporescape:phone-high-refresh';
const graphicsKey = desktop ? GRAPHICS_KEY + ':desktop' : GRAPHICS_KEY;
const batteryKey = desktop ? BATTERY_KEY + ':desktop' : BATTERY_KEY;
const graphics = initialGraphics(!desktop, graphicsKey, desktop);
const desktopModules = desktop ? import('./ui/deskTools.js').catch(error => {
  console.error('Desktop tools unavailable', error);
  return null;
}) : null;
const lowGfx = graphics === 'low' || graphics === 'battery';
const title = new TitleScreen(document.getElementById('splash'), { lowFx: lowGfx });
// Its own pictures are asked for at once: the connection is free while the world is built.
title.warm();
const cloudSync = cloud();
if (!browserEdition) await recoverTrade(cloudSync);
// No world, player input, autosave or debug handle exists until the server
// verifies the account and the player has resolved any save conflict.
await requireAccount();
let leavingSession = false;
function returnToLogin() {
  if (leavingSession) return;
  leavingSession = true;
  suppressSaves();
  loop.stop();
  cloudSync.setPaused(true);
  document.body.inert = true;
  document.body.classList.add('account-required', 'title-on');
  document.getElementById('game-root')?.setAttribute('hidden', '');
  location.reload();
}
function sessionCurrent() {
  return !leavingSession && cloudSync.canPlay && cloudSync.currentSession();
}
cloudSync.onChange(c => { if (!c.signedIn) returnToLogin(); });
window.addEventListener('storage', event => {
  if ((event.key === null || event.key === ACCOUNT_KEY || event.key === ACCOUNT_OWNER_KEY) &&
      !sessionCurrent()) returnToLogin();
});
window.addEventListener('pageshow', () => { if (!sessionCurrent()) returnToLogin(); });
// Re-arm long sessions in pieces below the browser's maximum timer delay.
function expireSession() {
  if (leavingSession) return;
  if (!cloudSync.canPlay) cloudSync._signedOut();
  else setTimeout(expireSession, Math.min(86400000, cloudSync.expiresAt - Date.now()));
}
if (!browserEdition) expireSession();
if (!sessionCurrent()) { returnToLogin(); await new Promise(() => {}); }
if (transferHash && receiveTransfer({ hash: transferHash, pathname: location.pathname,
  search: location.search, reload: () => location.reload() })) await new Promise(() => {});
// Let the title paint before world generation.
await new Promise((resolve) => requestGameFrame(() => requestGameFrame(resolve)));
if (!sessionCurrent()) { returnToLogin(); await new Promise(() => {}); }
let island = await launchIsland();
if (!sessionCurrent()) { returnToLogin(); await new Promise(() => {}); }
// The world is built in slices, a frame apart, so the title keeps moving.
// (A page left idle or hidden gets no frames: then a plain timer carries on.)
const game = await Game.create({ layout: 'singapore', island },
  () => new Promise((resolve) => { requestGameFrame(resolve); setTimeout(resolve, 100); }));
if (!sessionCurrent()) { returnToLogin(); await new Promise(() => {}); }
let simulation = captureWorldListeners(game);
game.preparedIsland = !!island;
island = null;
try { game.experimentalWebGPU = !!navigator.gpu && localStorage.getItem('awa-gpu-effects') === '1'; } catch { /* Optional. */ }
game.ownsDeviceSave = () => cloudSync.currentSession();
if (!loop.active) await loop.whenActive();

game.deviceProfile = deviceProfile(await detectedDevice);
game.desktopDisplay = desktop ? desktopOptions(game.deviceProfile.defaults) : null;
game.computerControls = desktop ? computerControls() : null;
game.maxSmoothness = game.highRefresh = false;
try {
  game.maxSmoothness = localStorage.getItem(smoothKey) === '1';
  game.highRefresh = !desktop && localStorage.getItem(highRefreshKey) === '1';
} catch { /* Both are off by default. */ }
try { game.manualBatteryLimit = (localStorage.getItem(batteryKey) ?? localStorage.getItem(BATTERY_KEY)) === '1'; } catch { /* storage blocked */ }
applyGraphics(game, graphics);
game.backgroundEnabled = true;
try { game.backgroundEnabled = localStorage.getItem(BACKGROUND_KEY) !== '0'; } catch { /* storage blocked */ }
const stats = game.performanceStats = new PerformanceStats();
stats.observeAssets();
const ui = new UI(game);
ui.playLoop = loop;
loop.onPress = event => {
  if (!title.active && !ui.modal && (event.target === canvas ||
    (event.type === 'keydown' && !keyboardBlocked(ui, game)))) stats.press(event.timeStamp, now());
};
ui.noteControllerInput = () => loop._input();
if (!privateEdition) ui.continueOnServer = () => handOff(game, cloudSync, loop);
ui.setBackgroundEnabled = (on) => {
  game.backgroundEnabled = on;
  try { localStorage.setItem(BACKGROUND_KEY, on ? '1' : '0'); } catch { /* just this visit */ }
};
const returningToPlay = !privateEdition && initAutoAway(game, ui, cloudSync);
installScreenWake(game, ui, loop, title);
installLinks(ui);   // names in the chat, quests and Codex open their entry (links.js)
installCinematicUI(game);   // first-visit title cards and boss letterboxing (cinematicui.js)
const renderer = new Renderer(game, canvas, ctx);
const input = new Input(canvas);
const movepad = new MovePad(game, undefined, () => !title.active && !keyboardBlocked(ui, game));
ui.releaseMovementKeys = () => {
  ui.releaseControllerMovement?.();
  movepad.reset();
};
guardTouchZoom();
guardPageShift();   // taps landing off-target after the iPhone keyboard (see input.js)
clickSecondFingerTaps();

game.ui = ui;
ui.readWayfindingAt = (x, y, faceOnly = false) => {
  const sign = renderer.wayfindingAt(x, y, faceOnly);
  if (sign) { ui.openWayfinding(sign); return true; }
  return false;
};
game.input = input;
const enterWorldView = installWorldView(renderer, ui, movepad, redraw);
installTouchTargeting(game, ui, input, title);
game.audio = new Sfx(game.bus);
// The ambience beds follow the region you're in and the hour.
game.audio.ambienceSource = () => ({ zone: game.currentZoneName, night: 1 - game.daylightFactor() });
game.audio.musicSource = () => title.active ? 'Singapore' : game.currentZoneName;
// Routine combat sounds sit a little lower while auto battle runs the fight.
game.audio.autoSource = () => game.autoBattle;
// On the low graphics tier (Low, Battery saver, or Automatic stepped down) the
// sounds keep fewer voices and skip the echo, as lowAudioTier() phones already do.
game.audio.lowTierSource = () => game.lowFx || game.desktopEco || game.autoRenderStep >= 1;
// Where the hero listens from (spatial.js): sounds with a place pan and fade by
// it, and the region and a dive set the echo and the underwater muffle.
game.audio.listenerSource = (ear) => {
  const p = game.player;
  ear.x = p.x; ear.y = p.y;
  ear.halfW = (game.camera?.viewW || 768) / 2 / TILE;
  ear.zone = title.active ? null : game.currentZoneName;
  ear.under = isUnderwater(p);
};
// What the music reacts to (adaptiveMusic.js), read about eight times a second:
// a fight (the boss bar's foe counts too), a boss, how much life is left, an
// open conversation, and night in town.
game.audio.moodSource = (out) => {
  const p = game.player;
  out.alive = !title.active && !!p.alive;
  const foe = out.alive ? bossBarOpponent(game) : null;
  out.fighting = out.alive && (!!foe || game._inCombat());
  out.boss = !!(foe && (foe.def?.boss || foe.worldBoss));
  out.hp = p.hp / Math.max(1, game.maxHp());
  out.dialogue = ui.modal?.kind === 'dialogue';
  out.night = 1 - game.daylightFactor();
  out.town = isTownZone(game.currentZoneName);
};
// Web Audio needs a user gesture to start; unlock on the first interaction.
const unlockAudio = () => game.audio.unlock();
window.addEventListener('pointerdown', unlockAudio);
window.addEventListener('keydown', unlockAudio);

// Settings > Show performance (ui/perfhud.js): a small readout of frame times
// and what fills each frame, for a screenshot of what is slow on a phone. Off
// (the default) it costs nothing: its module isn't even loaded, and the frame
// loop only checks that it isn't there. Kept on this device, like Graphics.
const PERF_KEY = 'singaporescape:perf';
let perfHud = null;
function showPerf(on) {
  ui.perfOn = on;
  if (!on) { perfHud?.remove(); perfHud = null; return; }
  import('./ui/perfhud.js').then((m) => {
    if (ui.perfOn && !perfHud) {
      perfHud = new m.PerfHud(game, canvas, () => autoScale, () => renderer._islandFrame,
        () => renderer.island.groundSpriteCount, () => renderer.island, () => renderer.depth, () => renderer.three?.performanceView());

    }
  }).catch(() => {});
}
// Measure only openings already marked by the menu, across the next paint.
let opening = 0;
ui.measureMenuOpen = (name, visible) => {
  const id = ++opening, at = now();
  if (desktop) perfHud?.menuOpen(name, visible, at);
  requestGameFrame(() => requestGameFrame(() => {
    const ms = now() - at;
    if (id === opening && !document.hidden && ms < 2000 && visible()) { stats.menu = { name, ms }; stats.hitches.note('Menus', ms); }
  }));
};
ui.perfOn = false;
ui.setPerf = (on) => {
  try { localStorage.setItem(PERF_KEY, on ? '1' : '0'); } catch { /* storage blocked: just this visit */ }
  showPerf(on);
};
try { if (localStorage.getItem(PERF_KEY) === '1') showPerf(true); } catch { /* ignore */ }

// Register tracked activities before the HUD restores saved pins.
installPassport(ui);
installHunterGuide(ui);
ui.init();
// A slow font load can leave fallback letters baked into HUD bitmaps.
// Let play start on time and repaint the cached labels once Nunito is ready.
const hudFont = '900 12px Nunito';
if (document.fonts && !document.fonts.check(hudFont)) {
  document.fonts.load(hudFont).then(() => requestGameFrame(() => {
    clearNamePillCache();
    clearWayfindingArtCache();
    ui.refreshCanvasFonts();
  })).catch(() => {});
}
game.start();
function showAwayReport(liveReturn = false) {
  const report = cloudSync.awayReport;
  if (!report) return false;
  cloudSync.awayReport = null;
  if (!liveReturn) reopenView(ui, cloudSync.account.username);
  welcomeBack(game, report);
  return true;
}
if (!title.active) showAwayReport();
// Immersive HUD is a character preference restored by game.start().
ui._refreshDisplaySettings?.();
if (desktopModules) {
  const tools = await desktopModules;
  if (tools) tools.installDesktop(ui);
  else game.msg('Desktop tools could not load. Reopen the game to retry.', 'system');
}
ui.startStarterHud();
title.attach(game);
// Worked out while the title waits: the lists the first level-up reads
// (levelnews.js), and the minimap's flat ground, which its first painting,
// as the title goes, otherwise stops to make.
warmLevelNews();
globalThis.requestIdleCallback?.(() => ui._minimapTerrain(), { timeout: 5000 });
// ...and the Encyclopedia's drop and item lists, a little per idle moment (discovery.js).
warmDiscovery(undefined, game);
// Painted effects load when their scene first uses them.
// The boss effects (ground warnings, cast glows: ~2 MB) wait for a boss to be
// near or to make its entrance; the frame loop looks once a tick until then.
let bossFxTick = -1;
// Accounts: background cloud uploads, the Account button on the title, the cloud toast.
cloudSync.setPaused(!loop.active);
cloudSync.attach(game);
initAccountUi(document.getElementById('splash'));
// Postcard mode: the camera button that frames the view as a shareable postcard.
import('./ui/photomode.js').then((m) => m.initPhotoMode(game, canvas)).catch(() => {});

// Input wiring.
// Plain clicks always reach the local game's combat, travel and resources.
function inspectVisitor(x, y) {
  if (ui.modal || game.pvpScene || game.story?.scene || game.photoMode || game.sharedIsland?.state !== 'online') return false;
  const id = renderer.islandPlayerAt(x, y);
  if (!id) return false;
  ui.openSharedIsland(id);
  return true;
}
// Clicks and the action keys count as hands-on play, which refills Focus (playbalance.js).
input.onLeftClick((x, y, event) => {
  if (title.active) return;
  if (event?.shiftKey && inspectVisitor(x, y)) return;
  // Only a real mouse press has a matching mouseup. Forwarded window
  // dismissals below stay one-shot and cannot leave a gesture waiting.
  handsOn(game); game.onLeftClick(x, y, event?.type === 'touchstart', event?.type === 'mousedown');
});
input.onRightClick((x, y) => {
  if (title.active || inspectVisitor(x, y)) return;
  handsOn(game); game.onRightClick(x, y);
});
// A tap on the game around an open window closes it and still reaches the game
// as a tap (windowease.js; a press on the joystick there starts walking).
ui.onWorldTap = (cx, cy) => {
  if (title.active) return;
  const r = canvas.getBoundingClientRect();
  handsOn(game); game.onLeftClick(cx - r.left, cy - r.top);
};
input.onKey((e) => {
  // On the title screen the keys belong to it: Enter goes in (as does Space or
  // Enter on its focused button), and nothing reaches the game behind it.
  if (title.active) {
    if (!e.defaultPrevented && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey &&
        e.key === 'Enter' && !e.target?.closest?.('button, a, input, select, textarea')) hideSplash();
    return;
  }
  handleGameShortcut(e, game, ui);
});

const governor = new FxGovernor();
const wantsDepthView = () => depthRequested(game) && !game.depthPaused;
const pacing = new PhonePacing();
const mobileBattle = desktop ? null : new MobileBattleBudget();
function setTrim(adaptive) {
  const profile = game.graphicsProfile;
  game.performanceDepth = profile === 'performance' || (profile === 'automatic' && game.autoRenderStep >= 1);
  const unattended = profile === 'automatic' && game._autoLife && game.player.action && !game.player.target;
  renderer.mobileLevel = mobileBattle && mobileBattleEnabled(game) ? mobileBattle.level : 0;
  ui.mobileBattleLevel = renderer.mobileLevel;
  game.fxTrim = !!(renderer.mobileLevel || game.desktopEco || game.performanceDepth || profile === 'balanced' || profile === 'battery' || unattended || adaptive || (profile === 'automatic' && stats.hitches.easing('detail')));
}
function sceneScale() {
  const preset = game.graphicsProfile;
  const factor = preset === 'battery' ? .85 : preset === 'balanced' ? .9
    : preset === 'automatic' && game.autoRenderStep >= 2 ? game.autoResolution : 1;
  // Automatic lowers resolution only once its view is flat and lean (phonePerformance.js).
  governor.lockScale(preset === 'automatic' && !autoLean(game));
  return Math.min(factor, governor.scale);
}
setTrim(governor.setDepthView(wantsDepthView()));

// Resize handling with device-pixel-ratio scaling for crisp rendering, within
// a pixel budget (resolution.js). `autoScale` adapts if frames keep running slow.
let autoScale = sceneScale();
let leanCanvas = false;   // Automatic's flat step caps the canvas at 1x, as Low does
let easedCanvas = false;   // ...and its first step eases a High density canvas (resolution.js)
let densityChosen = desktop && desktopQualityChosen();
let sceneNeedsRedraw = true;
let viewportChanged = false;
let lastBackdrop = false;
let lastWorldDraw = null;
function redraw() { sceneNeedsRedraw = true; loop.invalidate(); }
ui.onDirectInput = () => {
  if (!loop.active || title.active) return;
  stats.press(null, now());
  sceneNeedsRedraw = true;
  loop.requestInputFrame();
};
function resetPresentation() {
  mobileBattle?.reset();
  cadence.reset();
  governor.pause();
  pacing.reset();
  applyGraphics(game, game.graphicsProfile);
  lastWorldDraw = null;
  perfHud?.resetFrameGap();
  redraw();
}
ui.resetPerformanceLearning = () => {
  pacing.forget(game);
  resetPresentation();
  ui._refreshDisplaySettings?.();
};
ui.setGraphics = (preset) => {
  if (!desktop && ['ultra', 'performance', 'balanced', 'battery'].includes(preset)) {
    game.highRefresh = preset === 'ultra';
    try { localStorage.setItem(highRefreshKey, game.highRefresh ? '1' : '0'); } catch { /* session only */ }
  }
  applyGraphics(game, preset);
  try { localStorage.setItem(graphicsKey, game.graphicsProfile); } catch { /* session only */ }
  viewportChanged = true;
  resetPresentation();
};
ui.setBatteryFrameRate = (on) => {
  game.manualBatteryLimit = on;
  game.batteryFrameRate = on || game.graphicsProfile === 'battery';
  try { localStorage.setItem(batteryKey, on ? '1' : '0'); } catch { /* just this visit */ }
  resetPresentation();
};
ui.setFramePreference = (name, enabled) => {
  if (name !== 'maxSmoothness' && (name !== 'highRefresh' || desktop)) return;
  game[name] = enabled;
  const key = name === 'maxSmoothness' ? smoothKey : highRefreshKey;
  try { localStorage.setItem(key, enabled ? '1' : '0'); } catch { /* session only */ }
  resetPresentation();
  ui._refreshDisplaySettings?.();
};
ui.setDeviceProfile = (choice, restore = false) => {
  const profile = deviceProfile(game.deviceProfile.detected, choice);
  game.deviceProfile = profile;
  if (desktop) {
    Object.assign(game.desktopDisplay, profile.defaults);
    saveDesktopOptions(null);
    densityChosen = false;
  }
  // An explicit reset also restores opt-in settings. Merely correcting a
  // laptop detection should never turn on background play behind your back.
  if (restore) {
    ui.setBackgroundEnabled(true);
    if (game.maxSmoothness) ui.setFramePreference('maxSmoothness', false);
    if (game.highRefresh) ui.setFramePreference('highRefresh', false);
    if (!desktop && game.immersiveHud === false) {
      game.immersiveHud = true;
      game.saveSoon = true;
      ui.immersiveHud?.wake();
    }
  }
  ui.setBatteryFrameRate(false);
  ui.setGraphics('automatic');
  ui._refreshDisplaySettings?.();
};
ui.readDesktopPerformance = () => ({
  ...(renderer.three ? { world3d: renderer.three.performanceView() } : {
    textureMode: renderer.island.groundTextureMode,
    gpuMs: renderer.island.gpuMs, effectMode: renderer.island.effectMode, effectCount: renderer.island.effectCount,
  }),
  figures: cadence.figures, displayHz: cadence.displayHz, target: game.worldFrameTarget,
  metrics: stats.read(cadence.figures?.count || 0), art: artCacheStats(), routes: routeStats,
  width: canvas.width, height: canvas.height, scale: autoScale,
  drawn: renderer.three?.visibleActors?.length ?? renderer._npcsInView?.length ?? 0, gpu: !!(renderer.three || renderer._islandFrame),
  batched: renderer._islandFrame ? renderer.island.batchedSprites : 0,
});
ui.openDesktopPerformance = () => showDesktopPerformance(ui);
if (desktop) {
  ui.changeDesktopDisplay = changes => {
    Object.assign(game.desktopDisplay, changes);
    saveDesktopOptions(changes);
    densityChosen = desktopQualityChosen();
    viewportChanged = true;
    resetPresentation();
    ui._refreshDisplaySettings?.();
  };
}
function resize() {
  viewportChanged = false;
  const w = window.innerWidth, h = window.innerHeight;
  leanCanvas = autoLean(game);
  easedCanvas = easedDensity(game, densityChosen);
  const dpr = canvasDpr({ deviceDpr: window.devicePixelRatio, w, h, lowFx: game.lowFx || leanCanvas, scale: autoScale,
    ultra: game.graphicsProfile === 'ultra', desktopQuality: game.desktopDisplay?.quality, eased: easedCanvas });
  const width = Math.floor(w * dpr), height = Math.floor(h * dpr);
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;
  redraw();
  // Zoom the world in so it never looks far away: at most VIEW_TILES tiles across
  // the shorter side and VIEW_TILES_LONG along the longer one.
  // Don't force the vertical view to shrink on a very wide monitor.
  // Up to 21:9 use the normal zoom, beyond that reveal more at the sides.
  const span = desktop ? Math.min(Math.max(w, h), Math.min(w, h) * 21 / 9) : Math.max(w, h);
  const zoom = Math.max(1, Math.min(2.2, Math.max(Math.min(w, h) / (VIEW_TILES * TILE), span / (VIEW_TILES_LONG * TILE))));
  ctx.setTransform(dpr * zoom, 0, 0, dpr * zoom, 0, 0);
  game.camera.resize(w, h, zoom, dpr);
}
// Safari animates its toolbars over several resize events. Hold the previous
// backing store through height-only transitions and settle at the final size.
// Rotation, split view, resume and fullscreen transitions take effect at once.
let resizeTimer, turnTimer, viewWidth = window.innerWidth;
const gameRoot = document.getElementById('game-root');
function settleRotation() {
  clearTimeout(turnTimer);
  gameRoot.classList.add('viewport-turn');
  turnTimer = setTimeout(() => {
    gameRoot.classList.remove('viewport-turn');
    refreshViewport();
  }, 250);
  refreshViewport();
}
function refreshViewport(awayMs) {
  clearTimeout(resizeTimer);
  viewWidth = window.innerWidth;
  cadence.clearWindow();
  viewportChanged = true;
  if (mobileBattle) {
    if (awayMs > 5000) mobileBattle.reset();
    else mobileBattle.interrupt();
  }
  if (typeof awayMs === 'number') pacing.resume(game, awayMs);
  else pacing.reset();
  lastWorldDraw = null;
  redraw();
}
window.addEventListener('resize', () => {
  if (!phoneControls.matches || window.innerWidth !== viewWidth) return refreshViewport();
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(refreshViewport, 100);
});
document.addEventListener('fullscreenchange', refreshViewport);
window.addEventListener('pageshow', refreshViewport);
if (window.screen?.orientation?.addEventListener) window.screen.orientation.addEventListener('change', settleRotation);
else window.addEventListener('orientationchange', settleRotation);
resize();
game.bus.on('terrainBackendChanged', redraw);
// The world can have no pending frame under a stationary menu. Switching
// automation on changes wantsWorldFrame(), so wake it before the menu
// timer hands the clock back to animation frames.
for (const event of ['autobattle', 'autogather', 'autoquest']) {
  game.bus.on(event, () => {
    if (!loop.active || title.active || game.backgroundProgress) return;
    game.passiveGather = false;
    sceneNeedsRedraw = true;
    loop.requestInputFrame();
  });
}
game.bus.on('travel-arrived', () => {
  const arrival = game.player.renderCenter();
  game.camera.follow(arrival.x, arrival.y, 1, game.world);
  redraw();
});

// An open menu can show a still backdrop unless an action, fight or route
// is still in progress. Its controls and previews have their own demand frames.
function wantsWorldFrame() {
  if (title.active) return !title.ready || !title.worldHidden || title.enterPopping || title.leaving;
  if (game.story.scene?.paused || game.pvpScene || ui.modal?.sportsRound) return false;
  if (!ui.modal || game.photoMode || game.maxSmoothness) return true;
  const player = game.player;
  return !!(player.action || player.isMoving || player.path?.length || player.stick ||
    game.autoBattle || game.autoQuest || game._autoLife || game.waves.active || game.story.scene || game._inCombat());
}

function hasGameplayActivity(ticked) {
  if (title.active) return !title.ready || title.enterPopping || title.leaving;
  if (game.story.scene) return !game.story.scene.paused;
  const player = game.player;
  if (player.action || player.isMoving || player.path?.length || game.waves.active ||
      (!player.alive && player.respawnTimer > 0)) return true;
  // Check incoming aggression and a confirmed resource restock on game ticks.
  // Ambient animation and enabled automation without work leave the idle clock alone.
  if (!ticked) return false;
  if (worldInCombat) return true;
  const wait = game._gatherWaitingNode;
  return wait?.job && wait.job === game._autoLife && wait.node.respawnTimer > 0 &&
    game.autoGatherPause()?.code === 'depleted';
}

let lastUpdate = null;
let lastWorldAt = null;
let menuUpdate = null;
let worldInCombat = false;
function updateWorld(time) {
  if (background.running) return;
  // A sports round runs its own input clock. Hold the local scene and
  // reset both anchors so the round isn't replayed as unattended work.
  if (ui.modal?.sportsRound) { lastUpdate = lastWorldAt = null; return; }
  // A desktop switch can suspend animation frames without a blur or
  // visibility event. Pay that gap once, using the same bounded replay.
  const wall = Date.now();
  if (lastWorldAt != null && wall - lastWorldAt > 2000 && hasBackgroundWork(game)) {
    pausePresentation(lastWorldAt);
    returning.focus = wall;
    background.start(lastWorldAt);
    if (background.running) {
      background.leave();
      return;
    }
    resumePresentation();
  }
  lastWorldAt = wall;
  const dt = lastUpdate == null ? 0 : Math.min(MAX_FRAME_DELTA_MS, Math.max(0, time - lastUpdate));
  lastUpdate = time;
  const tick = game.tickCount;
  game.update(dt);   // Game.update owns playMs on both clocks.
  const ticked = game.tickCount !== tick;
  if (ticked) worldInCombat = game._inCombat();
  if (hasGameplayActivity(ticked)) loop.noteActivity();
}
ui.onWorldViewChange = () => {
  if (ui.modal && menuUpdate == null) {
    menuUpdate = setGameInterval(() => {
      if (background.running || title.active || game.story.scene?.paused || game.pvpScene) return;
      if (wantsWorldFrame()) {
        if (lastUpdate == null || gameNow() - lastUpdate >= MENU_UPDATE_MS) redraw();
        return;
      }
      updateWorld(gameNow());
      if (wantsWorldFrame()) redraw();
      else renderer.warmTravelPreview();
    }, MENU_UPDATE_MS);
  } else if (!ui.modal && menuUpdate != null) {
    clearGameTimer(menuUpdate);
    menuUpdate = null;
  }
  redraw();
};
game.bus.on('storyscene', redraw);
// Entering a PvP match drops any held movement key; coming back lays the
// canvas out afresh (the window may have turned or resized meanwhile).
game.bus.on('pvpscene', (on) => {
  movepad.reset?.();
  // A live arena has its own drawing and input schedule. Do not carry a
  // reduced overworld cadence into its animation callbacks.
  if (on && !desktop && loop.refreshLimit > 30 && loop.refreshLimit < 60) {
    loop.nativeRefresh = false;
    loop.refreshLimit = 0;
    loop.requestInputFrame();
  }
  if (!on) refreshViewport();
});
ui.noteActivity = () => loop.noteActivity();   // a match in progress keeps the page awake

let playFrom = -1;
let nextQuietDraw = 0, lastActiveWorld = 0;
let previousActiveDraw = false;
function frame(gameTime, dt, elapsed, stamp) {
  if (background.running) return;
  // A PvP match draws its own battleground over the world (pvpScene.js).
  // The world is neither updated nor drawn until the player comes back.
  if (game.pvpScene) { lastUpdate = lastWorldAt = null; return; }
  ui.pollController?.(movepad, !title.active);
  const animated = wantsWorldFrame();
  const player = game.player;
  // On a phone harvesting safely at 15 or 30 FPS, keep input polling live
  // and leave both the world update and its bookkeeping for the next draw.
  if (!desktop && animated && !title.active && !sceneNeedsRedraw && !worldInCombat && lastUpdate != null &&
      pacing.waiting(stamp ?? gameTime) && coastGather(game, gameTime - loop.lastInputAt, gameTime - lastUpdate)) return;
  // DOM input and audio cues run independently. Combine tiny simulation
  // slices while a safe, stationary world is covered by the activity panel.
  if (animated && ui.modal?.lifePlay && !game.maxSmoothness && !sceneNeedsRedraw &&
      !title.active && !game.photoMode && !worldInCombat && !player.target && !player.stick &&
      !player.isMoving && !player.path?.length && player.alive && !game.hazards.length &&
      !game.waves.active && !game.story.scene && !game.cine.intro &&
      lastUpdate != null && gameTime - lastUpdate < 30) return;
  const quiet = !game.maxSmoothness && animated && !title.active && !ui.modal && !game.photoMode && gameTime - loop.lastInputAt >= INPUT_DRAW_MS
    && !player.action && !player.isMoving && !player.path?.length && !player.stick && player.alive
    && !worldInCombat && !game.autoBattle && !game.autoQuest && !game._autoLife && !game.waves.active
    && !game.story.scene && !game.cine.intro && !game.shakeT && !game.hazards.length && !game.effects.length;
  if (quiet && !sceneNeedsRedraw && gameTime + 1 < nextQuietDraw) return;
  nextQuietDraw = quiet ? gameTime + QUIET_FRAME_MS : 0;
  // Idle frames deliberately run slowly and are excluded from sampling.
  // Give back the temporary battle budget after a sustained quiet spell.
  if (!quiet) lastActiveWorld = gameTime;
  else if (mobileBattle?.level && gameTime - lastActiveWorld > 4500) mobileBattle.reset();
  const t = now();
  // Only frames of play count toward the trim and the resolution, and not the
  // first few seconds of it (governor.js judgeFrames): the title's loading and
  // the first area being made ready run slow on any phone, and a phone judged
  // by them started play at a lower resolution it didn't need.
  if (title.active) playFrom = -1; else if (animated && playFrom < 0) playFrom = gameTime;
  const judge = judgeFrames(playFrom >= 0 && animated && !quiet, gameTime - playFrom);
  // One bad frame must not stop the loop: the game (and its autosave) would
  // freeze for good. Log the first error and carry on with the next frame.
  try {
    setTrim(governor.setDepthView(wantsDepthView()));
    // Apply a quality change just before drawing, so reallocating the canvas
    // never clears the frame the player is about to see.
    if (viewportChanged || autoScale !== sceneScale() || leanCanvas !== autoLean(game) || easedCanvas !== easedDensity(game, densityChosen)) {
      autoScale = sceneScale();
      resize();
    }
    // The small rolling dashboard samples active draws. The live overlay
    // additionally times the rest of the frame when explicitly enabled.
    const ph = perfHud;
    const returningFrame = stats.lastReturn && (stats.lastReturn.firstDrawMs == null || t - stats.lastReturn.t <= 3000);
    const timing = !!ph || judge || returningFrame;
    const p0 = timing ? now() : 0;
    game.cine.held = title.active;   // region title cards wait for the title screen to go (cinematics.js)
    // While gathering unattended, combine tiny update slices. Always pass
    // actual elapsed time, and wake immediately on input or danger.
    const coasting = desktop && game.passiveGather && !worldInCombat && !player.target && !player.stick &&
      !game.hazards.length && gameTime - loop.lastInputAt > 1200 && lastUpdate != null && gameTime - lastUpdate < 30;
    if (animated && !title.active && !coasting) updateWorld(gameTime);
    else if (title.active || game.story.scene?.paused) lastUpdate = lastWorldAt = null;
    // The browser may have suspended frames without dispatching blur. In
    // that case updateWorld itself can start replay on this very frame.
    if (background.running) return;
    const p1 = timing ? now() : 0;
    const loadingTitle = title.active && !title.ready;
    if (animated) title.frame(dt);   // on the title: tours the camera, runs the loading bar

    // The frame the loading ends shows the Enter button: when the painted
    // title covers the world, the last loading view is drawn once the button
    // has popped in (title.enterPopping), so it isn't held back by a draw of
    // a world no one can see yet, the first of the newly arrived pictures.
    const enterShows = loadingTitle && title.ready && title.worldHidden;
    const holdWorld = enterShows || (title.worldHidden && title.enterPopping);
    // Throttle only the covered world. Timers, HUD, direct input and
    // simulation continue at their own rate. Combat telegraphs take priority.
    const safeToSlow = !title.active && !game.photoMode && !worldInCombat && !player.target &&
      !player.stick && !game.hazards.length && !game.waves.active && !game.story.scene && !game.cine.intro;
    const backdrop = !game.maxSmoothness && safeToSlow && !!(ui.modal || (phoneControls.matches && ui.el.sidepanel?.classList.contains('sheet-full')));
    if (backdrop !== lastBackdrop) {
      lastBackdrop = backdrop;
      lastWorldDraw = null;
      governor.pause();
      perfHud?.resetFrameGap();
    }
    if (title.active || quiet) game.passiveGather = false;
    // Activity scenes redraw on input. A safe, stationary world behind
    // them needs only occasional updates. Keep combat and travel responsive.
    const activity = backdrop && ui.modal?.lifePlay && !player.isMoving && !player.path?.length;
    const rate = title.active || quiet ? 0 : activity ? 10 : desktop
      ? cadence.rate(game, backdrop, gameTime - loop.lastInputAt, safeToSlow)
      : worldRate(game, backdrop, cadence.hz, gameTime - loop.lastInputAt, safeToSlow, cadence.displayHz);
    const conserving = backdrop || !!game.passiveGather;
    const measuring = (desktop || game.highRefresh) && !title.active && !quiet && !conserving && animated;
    // A 60 Hz outer limiter followed by a 45 Hz draw limiter produces
    // alternating gaps on 90 Hz phones. Schedule these frames directly on
    // display callbacks. Direct input can still borrow the next refresh.
    const matchedPhone = !desktop && rate > 30 && rate < 60;
    loop.nativeRefresh = matchedPhone || (measuring && (rate === 0 || rate > 30 && rate !== 60));
    loop.refreshLimit = matchedPhone || rate > 60 ? rate : 0;
    loop.onRefresh = judge && !conserving && !game.photoMode ? observeRefresh : null;
    if (game.worldFrameTarget !== rate) {
      cadence.clearWindow();
      lastWorldDraw = null;
      perfHud?.resetFrameGap();
      if (rate <= 15 || game.worldFrameTarget <= 15) governor.pause();
    }
    game.worldFrameTarget = rate;
    // Use the browser's presentation timestamp for pacing. A busy HUD can
    // delay JS without changing which refresh this image is meant for.
    const renderDue = pacing.due(stamp ?? gameTime, rate >= 60 ? 0 : rate, sceneNeedsRedraw || matchedPhone);
    let drewWorld = false, p2 = 0, p3 = 0;
    const drawInterval = lastWorldDraw == null ? 0 : gameTime - lastWorldDraw;
    if (enterShows) sceneNeedsRedraw = true;
    // Keep the opening view cached for the fade, including the last loading
    // frame and any resize that cleared the canvas behind the title.
    // (While loading under the painted title, only when a draw can ask for
    // pictures it hasn't yet: title.js loadingDrawDue.)
    else if (renderDue && !holdWorld && ((loadingTitle ? title.loadingDrawDue() : !title.worldHidden) || sceneNeedsRedraw)) {
      if (timing) p2 = now();
      renderer.render(gameTime, t, animated && !quiet && !conserving);
      if (timing || stats.pending != null || stats.lastReturn?.firstDrawMs === null) p3 = now();
      if (stats.pending != null) stats.presented(p3);
      trimArtCaches(gameTime, game.lowFx || game.desktopEco || game.autoRenderStep >= 1,
        game.graphicsProfile === 'automatic' && stats.hitches.easing('memory', t));
      sceneNeedsRedraw = false;
      drewWorld = true;
      lastWorldDraw = gameTime;
    }
    // The minimap is out of sight behind the title: its first painting waits
    // until the loading is done and the Enter button is in.
    if (!loadingTitle && !holdWorld && (!animated || drewWorld)) ui.renderMinimap();
    if (drewWorld && !title.active) {
      if (returningFrame || stats.lastReturn?.firstDrawMs === null) {
        stats.returnDraw(p3, drawInterval, p3 - Math.max(t, stats.lastReturn.t));
      }
      // Keep the intentionally lower gathering cadence separate from normal
      // play. Never use it to train the automatic resolution controller.
      if (game.passiveGather && !backdrop && drawInterval > 0) {
        stats.gathering(drawInterval, now() - t);
      }
    }
    if (!title.active && game.tickCount !== bossFxTick && !bossFxAsked()) { bossFxTick = game.tickCount; if (bossFxDue(game)) preloadBossFx(); }
    // Let decoration go before lowering resolution, and recover both only
    // after the game's work and its frame intervals have settled.
    const activeDraw = judge && !conserving && !game.photoMode;
    if (activeDraw && drewWorld) {
      const work = now() - t;
      let loadingSpike = false;
      if (drawInterval > 0 && drawInterval <= 1000) {
        loadingSpike = stats.hitches.sample(game, renderer.three?.visibleActors?.length ?? renderer._npcsInView?.length ?? 0, drawInterval, p1 - p0, p3 - p2, worldInCombat, p3);
        // Both ends of a trend interval must be active, including when
        // unlimited refresh and a deliberately quiet backdrop share rate 0.
        stats.frame(p1 - p0, p3 - p2, previousActiveDraw && !returningFrame ? drawInterval : 0, rate);
      }
      // The WebGL world has a separate pixel budget. In 2.5D only trim
      // optional drawing. Do not train on an open panel or a resume frame.
      if (mobileBattle && mobileBattleEnabled(game)) {
        if (!loadingSpike && previousActiveDraw && !returningFrame && !game.ui?.modal &&
            !game.story?.scene && !game.cine?.intro) {
          const crowd = renderer.three?.crowd ?? (renderer._combatBusy ? 1 : 0);
          const pressure = game.heatLevel >= 2 || crowd >= 2 && game.autoRenderStep >= 1 ? 2 : crowd ? 1 : 0;
          mobileBattle.sample(drawInterval, work, rate, pressure);
        } else mobileBattle.interrupt();
      }
      // Only compare consecutive gameplay draws. The 3D scene switches
      // shaders after presentation, without invoking a camera change.
      const scene = renderer.three;
      if (scene?.autoLite) {
        const continuous = previousActiveDraw && !returningFrame && !loadingSpike &&
          !ui.modal && !game.story?.scene && !game.cine?.intro;
        scene.battleFrame(game.world, continuous ? drawInterval : 0, work, rate, scene.battleLoad);
      }
      cadence.record(game, gameTime, drawInterval, work, loadingSpike);
      if (!loadingSpike) {
        pacing.sample(game, gameTime, work, drawInterval, worldInCombat, gameTime - loop.lastInputAt < INPUT_DRAW_MS);
        setTrim(governor.frame(work, t, rate ? drawInterval : elapsed));
      }
    } else if (drewWorld && renderer.three?.autoLite) {
      const scene = renderer.three;
      scene.quality.interrupt();
      // An idle player may never produce another full-rate sample. Give
      // detail back when the fight is over, even if they stand still.
      if (scene.compact && !game.townRaid && !backdrop &&
          ((quiet && gameTime - lastActiveWorld > 4500) || game.passiveGather)) scene.resetQuality();
    }
    if (drewWorld) previousActiveDraw = activeDraw && !returningFrame;
    if (ph) {
      if (!animated || title.active || quiet || backdrop) ph.resetFrameGap();
      else if (drewWorld) ph.frame(t, p1 - p0, p3 - p2);   // leave the readout's own work out of the timing
    }
  } catch (err) {
    if (!frameErrorLogged) { frameErrorLogged = true; console.error('Frame error (the game keeps running):', err); }
  }
}
let frameErrorLogged = false;
// Save locally before the cloud reads the snapshot. The background timer
// runs the simulation independently of sound, drawing and UI timers.
let endBackgroundSaves;
let awayFrame = null;
let returning = null;
function checkpoint(deferUpload = false, urgent = false) {
  if (game.pendingStyleChoice || cloudSync.tradePending || savesAreSuppressed()) return;
  game.collectLoot(true);
  const afterSave = () => {
    if (!loop.active && !deferUpload && sessionCurrent()) cloudSync.flushOnLeave();
  };
  if (!urgent && !document.hidden && (loop.active || loop.reason === 'blur')) {
    saveSwitchCheckpoint(game, { blur: !loop.active, afterSave });
  } else if (saveGame(game)) afterSave();
}
function resumePresentation(replayMs = 0, replayWorkMs = 0) {
  catchup.hide();
  if (awayFrame != null) cancelAnimationFrame(awayFrame);
  awayFrame = null;
  lastUpdate = lastWorldAt = null;
  ui.releaseReplayDraws();
  endBackgroundSaves?.();
  endBackgroundSaves = null;
  game.audio.setPaused(false);
  cloudSync.setPaused(savesAreSuppressed());
  // Restore the interactive cadence after the last slice. The frozen clock
  // still carries pre-switch inactivity, which otherwise starts Auto at 15 FPS.
  if (!returning || !loop.active) return;
  const end = Date.now(), focus = returning.focus ?? end;
  const awayMs = Math.max(0, focus - returning.left);
  stats.returned({ awayMs, replayMs, replayWorkMs, waitMs: Math.max(0, end - focus), source: returning.source });
  returning = null;
  loop.lastInputAt = loop.now();
  loop.noteActivity();
  game.passiveGather = false;
  worldInCombat = game._inCombat();
  playFrom = -1;
  nextQuietDraw = 0;
  renderer._lastT = 0;
  refreshViewport(awayMs);
  loop.requestInputFrame();
}
const catchup = createBackgroundCatchup(() => background.finish(), fast => background.setFast(fast));
const background = new BackgroundProgress(game, {
  loop,
  canPlay: () => !title.active && sessionCurrent() && !cloudSync.choice && !savesAreSuppressed() && !!endBackgroundSaves?.isCurrent(),
  checkpoint,
  onStart() { ui.holdReplayDraws(); },
  onPending(ms) { catchup.show(ms); },
  // Keep a visible second screen useful without running a full render loop.
  // Hidden or minimised windows never request these once-a-second snapshots.
  onPulse() {
    if (document.hidden || awayFrame != null) return;
    awayFrame = requestAnimationFrame(() => {
      awayFrame = null;
      if (document.hidden || loop.active || !background.running || !sessionCurrent()) return;
      renderer.render(gameNow(), now(), false);
      ui.renderHp();
      ui.renderBackgroundControls();
      ui.renderMinimap();
    });
  },
  onFinish(replayed, replayWork) {
    if (loop.active) {
      resumePresentation(replayed, replayWork);
      redraw();
    }
    else {
      ui.releaseReplayDraws();
      cloudSync.setPaused(true);
    }
  },
});
function pausePresentation(left = Date.now()) {
  returning = { left, source: 'local' };
  stats.pending = null;
  opening++;
  if (loop.reason === 'idle') ui.controllerIdle?.();
  catchup.hide();
  game.releaseAttack();
  game.audio.setPaused(true);
  cloudSync.setPaused(true);
  governor.pause();
  cadence.clearWindow();
  perfHud?.resetFrameGap();
  checkpoint(!title.active && (loop.reason === 'hidden' || loop.reason === 'blur') &&
    navigator.onLine !== false && !cloudSync.choice && !background.pending && canHandOff(game));
  ui.refreshScreenWake?.();
  endBackgroundSaves ??= beginBackgroundSaves(() => ui.showSaveReplacedElsewhere());
}
loop.onPause = () => pausePresentation();
loop.onBackgroundChange = (away) => {
  if (away) {
    background.start(lastWorldAt ?? Date.now());
    lastWorldAt = null;
    // For signed-in players keep the usual throttled uploads of autosaves.
    if (background.running && cloudSync.signedIn) cloudSync.setPaused(false);
  } else {
    if (loop.active && returning) returning.focus ??= Date.now();
    background.leave();
  }
};
// Blur can precede a hide, freeze or navigation without another onPause.
// Do not rely on an idle callback, worker or publish lock surviving it.
function flushSwitchCheckpoint() {
  if (switchSavePending(game)) checkpoint(false, true);
}
document.addEventListener('visibilitychange', () => { if (document.hidden) flushSwitchCheckpoint(); });
document.addEventListener('freeze', flushSwitchCheckpoint);
window.addEventListener('pagehide', (event) => {
  if (!event.persisted) background.finish();
  flushSwitchCheckpoint();
});
loop.onResume = () => {
  ui.refreshScreenWake?.();
  if (!sessionCurrent()) { returnToLogin(); return; }
  if (!background.running && (returning || endBackgroundSaves)) resumePresentation();
};
async function returnFromServer() {
  if (endBackgroundSaves && !endBackgroundSaves.matches()) return false;
  const [claimed, prepared] = await Promise.all([cloudSync.resumeParked(), launchIsland()]);
  if (!claimed || !sessionCurrent() || (endBackgroundSaves && !endBackgroundSaves.matches())) return false;
  // The claim already covers elapsed server time. Reset the local replay
  // cursor before restarting the loop, even when the page lost focus again.
  endBackgroundSaves?.();
  endBackgroundSaves = null;
  lastUpdate = lastWorldAt = null;
  background.finish();
  simulation = restoreWorld(game, prepared, simulation);
  if (!sessionCurrent()) return false;
  worldInCombat = false;
  resetPresentation();
  suppressSaves(false);
  if (!document.hasFocus() || document.hidden) endBackgroundSaves = beginBackgroundSaves(() => ui.showSaveReplacedElsewhere());
  showAwayReport(true);
  return true;
}
if (!privateEdition) installAutoAway(game, cloudSync, loop, background, title, sessionCurrent, () => !!endBackgroundSaves?.isCurrent(), returnFromServer,
  ({ awayMs, waitMs }) => {
    const focus = Date.now() - waitMs;
    returning = { left: focus - (awayMs ?? 0), focus, source: 'server' };
  });
loop.onFrameTasks = ms => {
  if (!title.active && !background.running) stats.callbacks(ms);
};
loop.onFrame = frame;
loop.wantsFrame = wantsWorldFrame;
loop.invalidate();
// A save imported in another tab: this tab's game would autosave the old
// character back over it, so it stops saving and asks for a reload.
watchForImports(() => {
  cloudSync.setPaused(true);
  ui.showSaveReplacedElsewhere();
});

// Title / splash screen dismissal.
const splash = document.getElementById('splash');
const splashEnter = document.getElementById('splash-enter');
const removeInstallOffer = (browserEdition || !privateEdition) && title.active ? mountInstallOffer(splash, desktop) : null;
let watchingPack = false;
function startContentPack() {
  // Keep the pack off the critical path for the title and the first playable frame.
  workerRegistered.then((ready) => {
    if (!ready || watchingPack) return;
    watchingPack = true;
    // The game clock suspends this timer while hidden or idle. Returning to
    // the tab and getting back online are handled by the same Settings widget.
    loop.setInterval(() => ui.startContentPack(), 30 * 60_000);
    return ui.startContentPack();
  }).catch(() => {});
}
if (!title.active) startContentPack();
function hideSplash() {
  if (!title.ready || title.leaving || splash?.querySelector('.install-guide[open]')) return;
  if (!sessionCurrent()) { returnToLogin(); return; }
  game.audio.unlock();
  // Hand the camera back and open the class picker when needed.
  title.exit(() => {
    removeInstallOffer?.();
    if (game.pendingStyleChoice || game.pendingClassChoice) ui.openStyleChoice();
    else if (!showAwayReport()) showResumeNotice(ui);
    ui.refreshScreenWake?.();
    startContentPack();
  });
  redraw();
}
splashEnter && splashEnter.addEventListener('click', hideSplash);
if (returningToPlay && title.active && game.jobClass && !game.pendingStyleChoice && !game.pendingClassChoice) {
  title.later(() => { if (sessionCurrent() && title.active) hideSplash(); });
}
splash && splash.addEventListener('click', (e) => { if (e.target === splash) hideSplash(); });

game.sharedIsland = new SharedIsland(game, cloudSync, () => !browserEdition && !title.active && !leavingSession &&
  (!game.world.country || game.world.country === 'Malaysia' || game.world.country === 'Indonesia') &&
  cloudSync.canPlay && !cloudSync.choice && !cloudSync._handingOff && !document.body.inert && !gameRoot.inert &&
  !background.running && !game.backgroundProgress && (!game.pvpScene || game.pvpScene.format === 'island-raid' ||
    game.pvpScene.format === 'island-exchange') &&
  !game.arenaDuel && !game.story?.scene &&
  game.player.alive && !!game.jobClass && !game.pendingClassChoice && !game.pendingStyleChoice &&
  !game.world.zoneAt(game.player.x, game.player.y)?.instance);
if (!browserEdition) installIslandPanel(ui, game.sharedIsland);
installIslandPhone(ui);
installAppNavigation(ui, title, cloudSync, sessionCurrent, hideSplash);
// Begin preparing the selected presentation while the title is up. A
// returning character's portrait and the class picker share its context.
ui.redrawLaunchPortrait=()=>title.redrawCharacter?.();
enterWorldView();

// Expose for debugging in the console.
window.SS = { game, ui, renderer, movepad, title, loop };
