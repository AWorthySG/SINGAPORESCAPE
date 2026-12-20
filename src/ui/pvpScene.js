// The PvP battleground as a scene of its own. When a match starts the game
// "travels" there: a short card fades over the world, the world is set aside
// (src/game/pvpScene.js: no ticks, no drawing, world HUD hidden by the
// #game-root.pvp-scene flag) and the match board fills the whole game view,
// its HUD and controls laid over the field. Leaving plays the card back and
// returns the player to the world exactly as they left it.
//
// The lobby (liveLobby.js) mounts the board into `scene.host` and writes its
// connection status, waiting card and results into `scene.status` and
// `scene.panel`. Without a document (headless tests) only the world side and
// the HUD flag run.
import { enterPvpScene, leavePvpScene } from '../game/pvpScene.js';
import { getLiveMap } from '../arena/liveMap.js';
import { LIVE_MODES } from '../arena/liveCombat.js';
import { hudFlag } from './hudflags.js';
import { motionReduced } from './uifx.js';

const FADE_MS = 280, HOLD_MS = 620, CALM_MS = 120;

function node(doc, tag, cls, text) {
  const e = doc.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
}

/** What the travel card says: the map's name and the match on it. */
export function sceneTitle({ practice = false, format = '1v1', map = 'battleground' } = {}) {
  return {
    place: getLiveMap(map).name,
    line: (practice ? 'Practice' : 'Live') + ' · ' + (LIVE_MODES[format]?.name || '1 vs 1'),
  };
}

/** Open the scene, or return the one already open. `onLeave` runs when the
 *  player asks to leave from the scene's own Settings menu. */
export function openPvpScene(ui, info = {}) {
  if (ui.pvpScene && !ui.pvpScene.closed) return ui.pvpScene;
  const game = ui.game;
  enterPvpScene(game, info);
  const doc = globalThis.document;
  const dom = typeof doc?.createElement === 'function' && !!doc.getElementById?.('game-root');
  const calm = motionReduced();
  const timers = new Set();
  const later = (fn, ms) => {
    const id = setTimeout(() => { timers.delete(id); fn(); }, ms);
    timers.add(id);
  };
  const title = sceneTitle(info);
  const scene = { closed: false, host: null, status: null, panel: null };
  ui.pvpScene = scene;
  let root = null, veil = null, heading = null, lead = null, menu = null, menuButton = null, watch = null;

  function showVeil(text, place, line, then) {
    if (!veil) { then?.(); return; }
    lead.textContent = text;
    heading.textContent = place;
    veil.querySelector('.pvp-veil-line').textContent = line;
    veil.hidden = false;
    veil.classList.remove('pvp-veil-out');
    // One frame at opacity 0 first, so the fade in actually runs.
    void veil.offsetWidth;
    veil.classList.add('pvp-veil-in');
    later(() => then?.(), calm ? CALM_MS : FADE_MS);
  }
  function hideVeil(hold) {
    if (!veil) return;
    later(() => {
      veil.classList.remove('pvp-veil-in');
      veil.classList.add('pvp-veil-out');
      later(() => { if (veil.classList.contains('pvp-veil-out')) veil.hidden = true; }, calm ? CALM_MS : FADE_MS);
    }, hold);
  }

  function toggleMenu(open = menu.hidden) {
    menu.hidden = !open;
    menuButton.setAttribute('aria-expanded', String(open));
    if (open) menu.querySelector('button, input')?.focus({ preventScroll: true });
  }

  if (dom) {
    const gameRoot = doc.getElementById('game-root');
    root = node(doc, 'section', 'pvp-scene');
    root.id = 'pvp-scene';
    root.tabIndex = -1;
    root.setAttribute('aria-label', 'Battleground · ' + title.place + ' · ' + title.line);
    root.innerHTML = `
      <div class="pvp-stage"></div>
      <div class="pvp-corner">
        <button type="button" class="pvp-menu-btn" aria-expanded="false" aria-controls="pvp-menu" title="Settings and leaving the match">
          <img src="assets/icons/tab-settings.webp" width="28" height="28" alt="" draggable="false"><b>Settings</b></button>
      </div>
      <div class="pvp-menu" id="pvp-menu" role="group" aria-label="Match settings" hidden>
        <b class="pvp-menu-head"></b>
        <label class="live-switch"><input type="checkbox" role="switch" data-set="sound"><span class="live-switch-track"></span><span class="live-switch-text">Sound</span></label>
        <label class="live-switch"><input type="checkbox" role="switch" data-set="music"><span class="live-switch-track"></span><span class="live-switch-text">Music</span></label>
        <button type="button" class="arena-btn quiet pvp-leave">${info.practice ? 'Leave practice' : 'Leave match · forfeit'}</button>
      </div>
      <p class="arena-status pvp-status" role="status"></p>
      <div class="pvp-panel" hidden><div class="pvp-cards"></div></div>
      <div class="pvp-veil" aria-hidden="true" hidden>
        <div class="pvp-card"><span class="pvp-veil-lead"></span><h2></h2><b class="pvp-veil-line"></b><i class="pvp-load"><i></i></i></div>
      </div>`;
    gameRoot.appendChild(root);
    scene.host = root.querySelector('.pvp-stage');
    scene.panel = root.querySelector('.pvp-cards');
    scene.status = root.querySelector('.pvp-status');
    veil = root.querySelector('.pvp-veil');
    heading = veil.querySelector('h2');
    lead = veil.querySelector('.pvp-veil-lead');
    menu = root.querySelector('.pvp-menu');
    menuButton = root.querySelector('.pvp-menu-btn');
    menu.querySelector('.pvp-menu-head').textContent = title.place + ' · ' + title.line;
    const audio = () => game.audio;
    const sound = menu.querySelector('[data-set="sound"]'), music = menu.querySelector('[data-set="music"]');
    const sync = () => {
      sound.checked = !(audio()?.muted);
      music.checked = !!audio()?.musicOn;
      music.disabled = !audio();
    };
    sync();
    sound.addEventListener('change', () => { const a = audio(); if (a) { a.unlock?.(); a.toggle?.(); } sync(); });
    music.addEventListener('change', () => { const a = audio(); if (a) { a.unlock?.(); a.toggleMusic?.(); } sync(); });
    menuButton.addEventListener('click', () => toggleMenu());
    menu.querySelector('.pvp-leave').addEventListener('click', () => { toggleMenu(false); info.onLeave?.(); });
    root.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !menu.hidden) { e.preventDefault(); e.stopPropagation(); toggleMenu(false); menuButton.focus(); }
    });
    root.addEventListener('pointerdown', (e) => {
      if (!menu.hidden && !menu.contains(e.target) && !menuButton.contains(e.target)) toggleMenu(false);
    });
    // The board's score strip sets how far down the HUD and the corner
    // button sit on narrow screens (styles/pvp-scene.css reads --pvp-head).
    if (typeof ResizeObserver === 'function') {
      watch = new ResizeObserver(() => {
        const strip = scene.host.querySelector('.lb-score');
        root.style.setProperty('--pvp-head', (strip ? Math.ceil(strip.getBoundingClientRect().height) : 0) + 'px');
      });
      watch.observe(scene.host);
    }
    showVeil('Travelling to', title.place, title.line, () => {
      if (scene.closed) return;
      // The card covers everything now: hide the world and its HUD under it.
      hudFlag('pvp-scene', true);
      root.classList.add('pvp-on');
      root.focus({ preventScroll: true });
      hideVeil(calm ? 0 : HOLD_MS);
    });
  } else hudFlag('pvp-scene', true);

  /** Show or hide the centre panel (waiting card, results). */
  scene.showPanel = (open) => {
    const panel = root?.querySelector('.pvp-panel');
    if (panel) panel.hidden = !open;
    if (open) scene.panel?.querySelector('button')?.focus({ preventScroll: true });
  };

  /** Put a (new) match board on the field, clearing any earlier results. */
  scene.mount = (board) => {
    root?.querySelector('.pvp-still')?.remove();
    scene.showPanel(false);
    scene.host?.replaceChildren(board);
  };

  /** Keep the battleground's last frame behind the results once the board
   *  (and its canvas) has gone. */
  scene.freeze = () => {
    const live = scene.host?.querySelector('.lb-field canvas:not(.lb-minimap)');
    if (!live?.width || !root) return;
    const still = node(doc, 'canvas', 'pvp-still');
    still.width = live.width;
    still.height = live.height;
    try { still.getContext('2d')?.drawImage(live, 0, 0); } catch { return; }
    root.querySelector('.pvp-still')?.remove();
    root.insertBefore(still, root.firstChild);
  };

  /** Travel back to the world, then run `after` (reopen the lobby, say). */
  scene.close = (after) => {
    if (scene.closed) return;
    scene.closed = true;
    const finish = () => {
      for (const id of timers) clearTimeout(id);
      timers.clear();
      watch?.disconnect();
      leavePvpScene(game);
      hudFlag('pvp-scene', false);
      if (ui.pvpScene === scene) ui.pvpScene = null;
      root?.remove();
      root = null;
      after?.();
      ui.onWorldReturn?.();
    };
    if (!veil) { finish(); return; }
    showVeil('Returning to', 'Your world', 'Right where you left off', () => {
      // Bring the world and its HUD back under the card, then lift it off.
      leavePvpScene(game);
      hudFlag('pvp-scene', false);
      root.classList.remove('pvp-on');
      root.querySelector('.pvp-stage')?.replaceChildren();
      root.querySelector('.pvp-still')?.remove();
      root.querySelector('.pvp-panel').hidden = true;
      menu.hidden = true;
      root.classList.add('pvp-leaving');
      hideVeil(calm ? 0 : 160);
      later(finish, (calm ? CALM_MS : FADE_MS) + (calm ? 0 : 160) + 20);
    });
  };

  /** Keep the page's idle clock awake while a match runs (main.js). */
  scene.awake = () => ui.noteActivity?.();
  return scene;
}
