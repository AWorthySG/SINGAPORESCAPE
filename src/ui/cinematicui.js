// The page's half of the cinematic moments (game/cinematics.js decides when):
//
// - The grand title card: the first time ever you walk into a region, its name
//   in large sticker lettering with its tagline and monster levels, fading in
//   and out over the card's length. Later visits keep the painted postcard the
//   renderer draws. Drawn on the page (not the canvas) so the lettering is crisp
//   and the layout can keep to a phone's safe areas and clear of its HUD column.
// - The letterbox: during a boss's entrance two bars slide in from the top and
//   bottom of the screen and away again.
//
// Both sit just above the world canvas and under every piece of HUD, and never
// take a tap (pointer-events: none), so play carries on through them. Headless
// (the tests) there is no page and nothing is installed.
import { BOSS_INTRO_MS } from '../game/cinematics.js';
import { clearGameTimer, setGameTimeout } from '../core/loop-controller.js';

const LETTERBOX_OUT_MS = 340;   // the bars start sliding away this long before the entrance ends

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/** Put the overlay on the page and listen for the game's moments. */
export function installCinematicUI(game, root = typeof document !== 'undefined' ? document.getElementById('game-root') : null) {
  if (!root || !game?.bus || !game.cine) return null;
  const layer = document.createElement('div');
  layer.id = 'cine-layer';
  layer.setAttribute('aria-hidden', 'true');
  layer.innerHTML = '<div class="cine-bar cine-top"></div><div class="cine-bar cine-bottom"></div>'
    + '<div id="cine-title"><div class="cine-kicker">A new place to explore</div><div class="cine-name"></div>'
    + '<div class="cine-rule"><span></span><i></i><span></span></div><div class="cine-line"></div><div class="cine-levels"></div></div>';
  // Straight after the canvas: above the world, below the HUD that follows it.
  const canvas = root.querySelector('#game-canvas');
  if (canvas) canvas.after(layer); else root.prepend(layer);
  const card = layer.querySelector('#cine-title');
  game.cine.domTitle = true;   // the renderer leaves the grand card to us

  let cardTimer = 0, barTimer = 0;
  game.bus.on('titleCard', (tc) => {
    if (!tc?.grand) return;
    card.querySelector('.cine-name').innerHTML = esc(tc.name);
    card.querySelector('.cine-line').innerHTML = esc(tc.line || '');
    card.querySelector('.cine-levels').innerHTML = esc(tc.levels || '');
    card.classList.toggle('no-line', !tc.line);
    card.style.setProperty('--cine-dur', `${tc.dur}ms`);
    // Restart the animation even if a card was already showing.
    card.classList.remove('show');
    void card.offsetWidth;
    card.classList.add('show');
    clearGameTimer(cardTimer);
    cardTimer = setGameTimeout(() => card.classList.remove('show'), tc.dur);
  });
  game.bus.on('bossIntro', () => {
    card.classList.remove('show');   // the boss takes the stage
    layer.classList.add('letterbox');
    clearGameTimer(barTimer);
    barTimer = setGameTimeout(() => layer.classList.remove('letterbox'), BOSS_INTRO_MS - LETTERBOX_OUT_MS);
  });
  game.bus.on('bossIntroEnd', () => { clearGameTimer(barTimer); layer.classList.remove('letterbox'); });
  return layer;
}
