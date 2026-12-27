import { MIN_WORLD_ZOOM, MAX_LENS_ZOOM, boundedZoom } from '../engine/camera.js';
import { keyboardBlocked } from './keyboard.js';

// World scale belongs to this screen, not the online character, the minimap
// or the 3D preset's distance. Switching view never overwrites the other one.
const preference = 'aw-adventure-world-zoom-';
const percent = value => Math.round(value * 100);
function read(mode, max) {
  try {
    const value = Number(localStorage.getItem(preference + mode));
    if (value > 0) return boundedZoom(value, max);
  } catch { /* This session can still zoom. */ }
  return 1;
}

// A click always reaches the next 10% stop even after a fractional wheel
// or pinch. Keep a precise scale for gestures to avoid a jump at low speed.
export function zoomStep(value, direction) {
  const tick = percent(value) / 10;
  return (direction > 0 ? Math.floor(tick) + 1 : Math.ceil(tick) - 1) / 10;
}

function makeSlider(ui, parent, detailed) {
  const box = document.createElement('div');
  box.className = 'world-zoom-slider' + (detailed ? ' set-wide' : '');
  box.innerHTML = '<div class="wz-head"><strong>World zoom</strong><button type="button" title="Reset world zoom to 100%">Reset</button></div>' +
    '<input type="range" aria-label="World zoom" step="1">' +
    '<div class="wz-labels"><span>Wider</span><b>100%</b><span>Closer</span></div>';
  const input = box.querySelector('input'), output = box.querySelector('b');
  const reset = box.querySelector('button');
  reset.setAttribute('aria-label', 'Reset world zoom to 100%');
  input.min = percent(MIN_WORLD_ZOOM);
  input.oninput = () => ui.worldZoom.set(input.valueAsNumber / 100);
  reset.onclick = () => ui.worldZoom.set(1);
  const note = detailed && box.appendChild(document.createElement('p'));
  const draw = () => {
    const camera = ui.game.camera, n = percent(camera.worldZoom);
    const max = String(percent(camera.maxWorldZoom));
    if (input.max !== max) input.max = max;
    if (input.valueAsNumber !== n) input.value = String(n);
    if (output.textContent !== n + '%') output.textContent = n + '%';
    input.setAttribute('aria-valuetext', n + '%');
    input.style.setProperty('--zoom-fill', ((n - input.min) / (max - input.min) * 100) + '%');
    if (note) {
      const text = camera.view3d
        ? 'Widen the 3D view without moving or tilting the camera. The interface stays the same size.'
        : 'See more of the 2.5D world at the same tilt. The interface stays the same size.';
      if (note.textContent !== text) note.textContent = text;
    }
  };
  parent.appendChild(box);
  draw();
  return { input, draw };
}

export function addZoomSetting(ui, parent, index) {
  ui.zoomSetting = makeSlider(ui, parent, true);
  index('World zoom', ui.zoomSetting.input);
}

export function installWorldZoom(ui, menu, redraw) {
  const game = ui.game, camera = game.camera;
  camera.setUserZoom(read('2d'));
  camera.lensZoom = read('3d', MAX_LENS_ZOOM);
  const bar = document.getElementById('world-zoom');
  const smaller = bar.querySelector('[data-zoom=out]'), larger = bar.querySelector('[data-zoom=in]');
  const reset = bar.querySelector('[data-zoom=reset]'), output = reset.querySelector('span');
  const slider = makeSlider(ui, menu, false);
  menu.querySelector('.camera-guide').after(slider.input.parentElement);
  let lastMode, lastPercent, timer;
  const pending = new Map();
  function save() {
    clearTimeout(timer);
    try {
      for (const [mode, value] of pending) localStorage.setItem(preference + mode, String(value));
    } catch { /* Storage disabled or full. Keep the change in memory. */ }
    pending.clear();
  }
  window.addEventListener('pagehide', save);
  document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });

  function refresh() {
    const value = camera.worldZoom, n = percent(value), spatial = !!camera.view3d;
    smaller.disabled = n <= percent(MIN_WORLD_ZOOM);
    larger.disabled = n >= percent(camera.maxWorldZoom);
    if (lastPercent === n && lastMode === spatial) return;
    lastPercent = n;
    lastMode = spatial;
    output.textContent = n + '%';
    reset.setAttribute('aria-label', 'World zoom ' + n + '%. Reset to 100%');
    reset.title = 'World zoom ' + n + '% · Reset to 100%';
    slider.draw();
    ui.zoomSetting?.draw();
  }

  function set(value) {
    if (!Number.isFinite(value) || game.photoMode || game.pvpScene) return;
    const old = camera.worldZoom;
    camera.setWorldZoom(value);
    if (old === camera.worldZoom) return;
    if (!camera.view3d) camera.panBy(0, 0, game.world);
    pending.set(camera.view3d ? '3d' : '2d', camera.worldZoom);
    clearTimeout(timer);
    timer = setTimeout(save, 240);
    refresh();
    redraw();
  }
  const step = direction => set(zoomStep(camera.worldZoom, direction));
  const scale = factor => { if (factor > 0) set(camera.worldZoom * factor); };
  smaller.onclick = () => step(-1);
  larger.onclick = () => step(1);
  reset.onclick = () => set(1);
  game.input.pinchWorld = scale;
  // A tablet can acquire a mouse after launch, without loading the desktop
  // panel tools. Keep mouse and trackpad wheel input on the playfield itself.
  game.input.canvas.addEventListener('wheel', event => {
    if (event.defaultPrevented || !event.deltaY || event.ctrlKey || event.metaKey || event.altKey ||
        !game.input.cameraGesture?.() || keyboardBlocked(ui, game)) return;
    event.preventDefault();
    const units = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1;
    const delta = Math.max(-150, Math.min(150, event.deltaY * units));
    scale(Math.exp(-delta / 1000));
  }, { passive: false });
  ui.worldZoom = { set, scale, step, refresh };
  refresh();
}
