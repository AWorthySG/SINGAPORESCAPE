import { requestGameFrame } from '../core/loop-controller.js';
import { thumbPad, positionThumbPad } from './thumbPad.js';

const KEY = 'ss_touch_layout_v1';
const MODES = ['portrait', 'landscape'];
const CONTROLS = ['stick', 'quick'];
const BASE = {
  portrait: { stick: { x: 18, y: 83, size: 96 }, quick: { x: 69, y: 43, size: 44 } },
  landscape: { stick: { x: 13, y: 77, size: 88 }, quick: { x: 66, y: 42, size: 44 } },
};
const limits = { stick: [72, 144], quick: [44, 68] };
const clamp = (value, min, max, fallback) => Number.isFinite(value) ? Math.max(min, Math.min(max, Math.round(value))) : fallback;
const preferences = (layout) => ({
  leftHanded: layout?.leftHanded === true,
  tapToMove: layout?.tapToMove !== false,
  ...(layout?.freeLook === false ? { freeLook: false } : {}),
  ...(layout?.doubleAction === false ? { doubleAction: false } : {}),
  ...(layout?.lockBoss === true ? { lockBoss: true } : {}),
  ...(layout?.fixedStick === true ? { fixedStick: true } : {}),
  ...(layout?.followCombat === false ? { followCombat: false } : {}),
  combatLift: clamp(layout?.combatLift, 0, 112, 0),
  sensitivity: clamp(layout?.sensitivity, 65, 160, 110),
  deadZone: clamp(layout?.deadZone, 4, 30, 10),
});

export function readTouchLayouts(value) {
  const layouts = {};
  for (const mode of MODES) {
    if (!value?.[mode]) continue;
    layouts[mode] = Object.fromEntries(CONTROLS.map((key) => {
      const ctrl = value[mode][key] || {};
      const fallback = BASE[mode][key];
      return [key, { x: clamp(ctrl.x, 0, 100, fallback.x), y: clamp(ctrl.y, 0, 100, fallback.y),
        size: clamp(ctrl.size, ...limits[key], fallback.size) }];
    }));
    Object.assign(layouts[mode], preferences(value[mode]));
  }
  return layouts;
}

// Geometry shared by the real strip and the editor. Measure the usable
// span, not the advertised phone size. Safari can subtract both a notch
// and a home indicator from an already short landscape viewport.
function landscapeHeader(span, height) {
  const narrow = span < 646 || height < 304;
  const map = narrow ? 50 : 56;
  const travel = narrow ? 54 : 64;
  const menu = narrow ? 46 : 52;
  const rail = map + travel + menu + 18;
  const head = narrow ? 202 : clamp(span * .32, 230, 264);
  const low = height < 304;
  const tiny = height < 278;
  const split = span - head - rail - 8 < 164;
  // With a second target row the space above Auto is no longer free.
  const sideOrder = tiny || (split && height < 344);
  return { head, rail, map, menu, travel, low, tiny, split, sideOrder };
}

// A single set of bounds for the editor and live HUD. Combat reserves the
// entire skill arc, including buttons that are only present during a fight.
export function touchFrame(mode, width, height, safe = {}) {
  const portrait = mode === 'portrait', short = !portrait && height <= 500;
  const left = 10 + (safe.left || 0), right = width - 10 - (safe.right || 0);
  const top = 8 + (safe.top || 0);
  const compact = !!safe.compact;
  const dock = portrait ? (compact ? 60 : safe.dock || 111) + (safe.bottom || 0) : 0;
  const bottom = height - (portrait ? dock + 10 : 12 + (safe.bottom || 0));
  const available = height - (safe.top || 0) - (safe.bottom || 0);
  const header = compact && !portrait ? landscapeHeader(right - left, available) : null;
  const stick = header?.low ? 80 : short || header ? 92 : clamp(width / 4, 92, 114);
  const pad = thumbPad(mode, available, compact);
  const map = short ? clamp(width * .17, 74, 94) : clamp(width * .23, 98, 144);
  const twoColumns = portrait && width <= 363;
  const autoWidth = compact ? 50 : short ? 275 : twoColumns ? 99 : width < 390 ? 140 : width < 410 ? 171 : 182;
  const autoHeight = compact ? 46 : short ? 52 : twoColumns ? 130 : width < 390 ? 91 : 82;
  const zones = [
    { name: 'Map', left: right - (header?.rail ?? (compact ? 72 : 154)), right, top,
      bottom: top + (header?.map ?? (compact ? 116 : map + 72)) },
    { name: 'Combat', left: right - pad.width, right, top: bottom - pad.height, bottom },
    { name: 'Auto', left, right: left + autoWidth, top: bottom - stick - 8 - autoHeight, bottom: bottom - stick - 8 },
  ];
  if (safe.leftHanded) {
    // Mirror the lower controls, keeping the minimap in the same corner.
    for (const box of zones.slice(1)) {
      const offset = box.left - left;
      box.left = left + right - box.right;
      box.right = right - offset;
    }
  }
  if (compact && safe.merchant) {
    const offset = header?.sideOrder ? 112 : 0;
    const edge = bottom - stick - (header?.sideOrder ? 9 : 62);
    zones.push({ name: 'Companions', left: safe.leftHanded ? right - offset - 106 : left + offset,
      right: safe.leftHanded ? right - offset : left + offset + 106, top: edge - 44, bottom: edge });
  }
  if (compact) {
    // Keep a saved launcher clear of the incoming fight, even while idle.
    zones.push({ name: 'Target', left, right: right - (header?.rail ?? 78), top, bottom: top + 56 });
    if (header) {
      const { map, rail, low, tiny, split } = header;
      const cueLeft = safe.leftHanded ? left : right - rail + 6;
      const cueTop = top + map + 6;
      if (safe.waves) {
        const width = Math.max(0, Math.min(246, right - left - stick - pad.width - 24 - (tiny ? 120 : 0)));
        const start = safe.leftHanded ? left + pad.width + 12 : right - pad.width - 12 - width;
        zones.push({ name: 'Gate', left: start, right: start + width, top: bottom - 54, bottom });
      }
      if (tiny) {
        const width = safe.waves ? 112 : Math.max(0, Math.min(162, right - left - pad.width - 98));
        const side = safe.leftHanded ? right - 90 - width : left + 90;
        zones.push({ name: 'Parry', left: side, right: side + width, top: bottom - 44, bottom });
      } else {
        zones.push({ name: 'Parry', left: cueLeft, right: cueLeft + rail - 6, top: cueTop, bottom: cueTop + (low ? 44 : 52) });
      }
      if (split) {
        const width = Math.min(300, right - left - rail - 6);
        const side = safe.leftHanded ? right - width : left;
        zones.push({ name: 'Target details', left: side, right: side + width, top: top + 56, bottom: top + 112 });
      }
      const mid = (left + right) / 2, radius = Math.min(80, (right - left) * .1);
      zones.push({ name: 'Character', left: mid - radius, right: mid + radius,
        top: top + available * .31, bottom: top + available * .66 });
    }
  }
  if (!compact && !portrait && right - left >= 490) zones.push({ name: 'Vitals', left, right: right - 214, top, bottom: top + 76 });
  if (dock) zones.push({ name: 'HP and menu', left: 0, right: width, top: height - dock, bottom: height });
  const centre = (x, y, size) => ({ x: 100 * x / width, y: 100 * y / height, size });
  const defaults = {
    stick: centre(safe.leftHanded ? right - stick / 2 : left + stick / 2, bottom - stick / 2, stick),
    quick: compact ? centre(safe.leftHanded ? right - 78 : left + 78, bottom - stick - 31, 44)
      : centre(right - 22 - (portrait ? 0 : short ? map + 66 : 58), top + 22 + (short ? 0 : map + 80), 44),
  };
  // In a short landscape viewport the travel buttons sit beside the map.
  const clearance = top + (header ? header.map + (header.tiny ? 8 : header.low ? 56 : 64)
    : compact ? 122 : short ? (pad.height === 172 ? 130 : 148) : map + 88);
  const maxLift = Math.max(0, Math.min(112, bottom - pad.height - clearance));
  return { width, height, left, right, top, bottom, zones, defaults, maxLift, pad, header, leftHanded: !!safe.leftHanded };
}

// Move the whole fan, including the food slot and cancel target. Keep its
// collision box in step so saved controls can be re-fitted after rotation.
function placeCombat(frame, requested) {
  const combat = frame.zones.find(box => box.name === 'Combat');
  const lift = clamp(requested, 0, frame.maxLift, 0);
  combat.bottom = frame.bottom - lift;
  combat.top = combat.bottom - frame.pad.height;
  return lift;
}

/** Snap to the nearest unoccupied space, checking each edge of the fixed
 *  controls. A resize can leave less room than when the layout was saved. */
export function fitTouchLayout(layout, frame) {
  const { width, height, left, right, top, bottom } = frame;
  const blocked = [...frame.zones];
  const result = {};
  for (const key of CONTROLS) {
    const ctrl = layout[key], x = width * ctrl.x / 100, y = height * ctrl.y / 100;
    let best;
    for (let size = ctrl.size; size >= limits[key][0] && !best; size--) {
      const half = size / 2, gap = half + 6;
      const xs = [Math.min(right - half, Math.max(left + half, x))];
      const ys = [Math.min(bottom - half, Math.max(top + half, y))];
      for (const box of blocked) {
        xs.push(box.left - gap, box.right + gap);
        ys.push(box.top - gap, box.bottom + gap);
      }
      for (const cx of xs) for (const cy of ys) {
        if (cx < left + half || cx > right - half || cy < top + half || cy > bottom - half) continue;
        if (blocked.some((b) => cx + gap > b.left && cx - gap < b.right && cy + gap > b.top && cy - gap < b.bottom)) continue;
        const distance = (cx - x) ** 2 + (cy - y) ** 2;
        if (!best || distance < best.distance) best = { cx, cy, size, distance };
      }
    }
    // Extremely small split-screen windows can have no free space at all.
    const { cx, cy, size } = best || { cx: key === 'stick' ? (frame.leftHanded ? right - 36 : left + 36) : right - 22,
      cy: key === 'stick' ? bottom - 36 : top + 22, size: limits[key][0] };
    result[key] = { x: cx * 100 / width, y: cy * 100 / height, size };
    blocked.push({ left: cx - size / 2, right: cx + size / 2, top: cy - size / 2, bottom: cy + size / 2 });
  }
  return result;
}

export function installTouchLayout(ui) {
  let value;
  try { value = JSON.parse(localStorage.getItem(KEY)); } catch { /* the device's default positions */ }
  let layouts = readTouchLayouts(value);
  const root = document.getElementById('game-root');
  const media = window.matchMedia('(orientation: landscape)');
  const modeNow = () => media.matches ? 'landscape' : 'portrait';
  const frameFor = (mode, leftHanded = !!layouts[mode]?.leftHanded) => {
    const w = root.clientWidth || window.innerWidth, h = root.clientHeight || window.innerHeight;
    const merchant = ui.game.jobClass === 'merchant', waves = !!ui.game.waves?.active;
    if (mode !== modeNow()) return touchFrame(mode, h, w, { leftHanded, merchant, waves, compact: ui.compactTouchFrame?.(mode, h, w) });
    const css = getComputedStyle(root);
    const px = (key) => parseFloat(css.getPropertyValue('--' + key)) || 0;
    const frame = touchFrame(mode, w, h, {
      leftHanded, merchant, waves, compact: !!ui.phoneField?.active,
      left: px('sa-l'), right: px('sa-r'), top: px('sa-t'), bottom: px('sa-b'),
      dock: 3 * px('pb-pad') + px('pb-vit') + px('pb-adr') + px('pb-tabs'),
    });
    if (!ui.phoneField?.active && !layouts[mode] && !leftHanded && window.matchMedia('(pointer: coarse)').matches) {
      for (const [key, id] of [['stick', 'joystick'], ['quick', 'quickbar']]) {
        const r = document.getElementById(id)?.getBoundingClientRect();
        if (r?.width && r.height) frame.defaults[key] = {
          x: (r.left + r.width / 2) * 100 / w, y: (r.top + r.height / 2) * 100 / h,
          size: clamp(r.width, ...limits[key], frame.defaults[key].size),
        };
      }
    }
    return frame;
  };
  // A HUD preset may mirror the controls without replacing the player's
  // joystick sensitivity or saved thumb positions in either orientation.
  let handOverride, slots, lastHeader;
  // Only change root styles when the geometry actually changes. The
  // normal combat loop never measures or repositions the controls.
  function placeHeader(frame) {
    const head = frame?.header;
    const shape = head && [head.map, head.menu, head.travel, head.head, head.low, head.tiny, head.split, head.sideOrder].join('/');
    if (shape === lastHeader) return;
    lastHeader = shape;
    for (const key of ['map', 'menu', 'travel', 'head', 'rail']) {
      const prop = '--land-' + key;
      if (head) root.style.setProperty(prop, head[key] + 'px');
      else root.style.removeProperty(prop);
    }
    for (const key of ['low', 'tiny', 'split']) root.classList.toggle('field-' + key, !!head?.[key]);
    root.classList.toggle('field-side-order', !!head?.sideOrder);
  }
  ui.positionTouchPad = () => { if (slots) positionThumbPad(slots); };
  const apply = () => {
    const mode = modeNow();
    ui.game.touchControls = preferences(layouts[mode]);
    ui.game.phoneCombatCamera = ui.game.touchControls.followCombat !== false;
    const mirrored = typeof handOverride === 'boolean' && ui.game.touchControls.leftHanded !== handOverride;
    if (mirrored) ui.game.touchControls.leftHanded = handOverride;
    root.classList.toggle('left-handed', ui.game.touchControls.leftHanded);
    root.classList.toggle('custom-touch-layout', !!layouts[mode] || mirrored);
    if (!ui._touchLayout?.matches) { placeHeader(null); return; }
    const frame = frameFor(mode, ui.game.touchControls.leftHanded);
    placeHeader(frame);
    if (slots !== frame.pad.slots) {
      slots = frame.pad.slots;
      ui.positionTouchPad();
    }
    if (!layouts[mode] && !mirrored) return;
    const lift = placeCombat(frame, ui.game.touchControls.combatLift);
    root.style.setProperty('--ctl-combat-lift', lift + 'px');
    const source = layouts[mode] || frame.defaults;
    const layout = fitTouchLayout(mirrored && layouts[mode]
      ? { ...source, stick: { ...source.stick, x: 100 - source.stick.x } } : source, frame);
    for (const key of CONTROLS) {
      root.style.setProperty(`--ctl-${key}-x`, `${layout[key].x}%`);
      root.style.setProperty(`--ctl-${key}-y`, `${layout[key].y}%`);
      root.style.setProperty(`--ctl-${key}-size`, `${layout[key].size}px`);
    }
    root.classList.toggle('custom-quick-up', layout.quick.y > 54);
  };
  ui.savedTouchHand = mode => !!layouts[mode]?.leftHanded;
  ui.setHudHandedness = left => {
    if (handOverride === left) return;
    handOverride = left;
    apply();
  };
  const save = () => {
    try { localStorage.setItem(KEY, JSON.stringify(layouts)); } catch { /* usable for this visit */ }
    apply();
  };
  // Safari changes the visible height repeatedly as its bars slide.
  let queued = false;
  const refit = () => {
    if (queued) return;
    queued = true;
    requestGameFrame(() => {
      try {
        ui.syncTouchHud?.();
        apply();
      } finally {
        queued = false;
      }
      ui.lane?.placeSoon?.();
    });
  };
  ui.refitTouchLayout = refit;
  media.addEventListener?.('change', refit);
  ui._touchLayout?.addEventListener?.('change', refit);
  window.addEventListener('resize', refit);
  window.visualViewport?.addEventListener?.('resize', refit);
  window.addEventListener('pageshow', refit);
  document.addEventListener('fullscreenchange', refit);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refit(); });
  // The canvas has its own resize loop. Watch its containing block so a
  // delayed Safari safe-area / dynamic viewport update also refits the HUD.
  if (root && typeof ResizeObserver === 'function') new ResizeObserver(refit).observe(root);
  apply();

  ui.openTouchLayout = () => {
    let mode = modeNow();
    ui.openModal('Touch layout', (body) => {
      const edit = (preset) => {
        const options = preset || preferences(layouts[mode]);
        const frame = frameFor(mode, options.leftHanded);
        placeCombat(frame, options.combatLift);
        const draft = fitTouchLayout(preset ? frame.defaults : layouts[mode] || frame.defaults, frame);
        const panel = document.createElement('div');
        panel.className = 'field-panel touch-layout';
        panel.innerHTML = `<div class="field-actions layout-orientation"><button type="button">Portrait</button><button type="button">Landscape</button></div>
          <div class="field-actions layout-hands"><button type="button">Right-handed</button><button type="button">Left-handed</button></div>
          <p>Steer with your ${options.leftHanded ? 'right' : 'left'} thumb. Tap a target with your other thumb, then use Attack or Interact.</p>
          <label class="layout-move"><input type="checkbox" ${options.tapToMove ? 'checked' : ''}> Tap ground to run there</label>
          <label class="layout-move"><input type="checkbox" class="layout-look" ${options.freeLook !== false ? 'checked' : ''}> Drag open ground to look around</label>
          <label class="layout-move"><input type="checkbox" class="layout-act" ${options.doubleAction !== false ? 'checked' : ''}> Double-tap to attack or interact</label>
          <label class="layout-move"><input type="checkbox" class="layout-floating" ${options.fixedStick ? '' : 'checked'}> Centre the joystick under my thumb</label>
          <label class="layout-move"><input type="checkbox" class="layout-boss" ${options.lockBoss ? 'checked' : ''}> Lock selected bosses while moving and attacking</label>
          <label class="layout-move"><input type="checkbox" class="layout-camera" ${options.followCombat === false ? '' : 'checked'}> Follow combat targets and widen the view for bosses</label>
          <p>Tap Target to cycle enemies or drag towards one and release to choose. Tap Dodge to step with the stick or away from a foe. Drag Dodge to preview a landing. A red ring warns of danger. Slide back to cancel either drag.</p>
          <p>Dodge moves up to two tiles and takes 3.5 seconds to recharge. You can still take damage. Dodging turns Auto Battle off. Gold skill rings count down your combo window. Mint means the bonus condition is met.</p>
          <p>Lit skill rings show the next combo choices. The ring counts down and the label shows the reward. Select a skill yourself to continue the combo.</p>
          <p>Drag Move or Quick Actions anywhere there is space. Slide Combat up or down to bring the buttons within reach.</p>
          <div class="layout-preview ${mode}" aria-hidden="true"></div>
          <div class="field-list layout-fields">
            <fieldset class="layout-feel layout-combat"><legend>Combat buttons</legend>
              <label>Raise by <input type="range" min="0" max="${frame.maxLift}" ${frame.maxLift ? '' : 'disabled'}><output></output></label>
              <small>${frame.maxLift ? 'Attack, skills, food and targeting move together.' : 'There is no spare height in this view.'}</small>
            </fieldset>
            <fieldset class="layout-feel"><legend>Joystick response</legend>
              <label>Sensitivity <input type="range" min="65" max="160" step="5" data-setting="sensitivity"><output></output></label>
              <label>Dead zone <input type="range" min="4" max="30" data-setting="deadZone"><output></output></label>
              <small>Push lightly to walk, farther to run. With a floating stick, drag open ground near it to steer. Pinch the world to zoom.</small>
            </fieldset>
          </div>
          <div class="field-actions"><button type="button" class="field-primary">Save ${mode} layout</button><button type="button" class="layout-reset">Reset ${mode}</button></div>`;
        const preview = panel.querySelector('.layout-preview');
        preview.style.aspectRatio = `${frame.width} / ${frame.height}`;
        for (const box of frame.zones) {
          const area = document.createElement('span');
          area.className = 'layout-reserved';
          if (box.name === 'Combat') area.classList.add('combat');
          area.textContent = box.name;
          area.style.left = `${100 * box.left / frame.width}%`;
          area.style.top = `${100 * box.top / frame.height}%`;
          area.style.width = `${100 * (box.right - box.left) / frame.width}%`;
          area.style.height = `${100 * (box.bottom - box.top) / frame.height}%`;
          preview.append(area);
        }
        const fields = panel.querySelector('.layout-fields');
        panel.querySelector('.layout-move input').onchange = e => { options.tapToMove = e.target.checked; };
        panel.querySelector('.layout-look').onchange = e => { options.freeLook = e.target.checked; };
        panel.querySelector('.layout-act').onchange = e => { options.doubleAction = e.target.checked; };
        panel.querySelector('.layout-floating').onchange = e => { options.fixedStick = !e.target.checked; };
        panel.querySelector('.layout-boss').onchange = e => { options.lockBoss = e.target.checked; };
        panel.querySelector('.layout-camera').onchange = e => { options.followCombat = e.target.checked; };
        panel.querySelectorAll('.layout-hands button').forEach((button, index) => {
          const leftHanded = index === 1;
          button.setAttribute('aria-pressed', String(options.leftHanded === leftHanded));
          button.onclick = () => { if (options.leftHanded !== leftHanded) edit({ ...options, leftHanded }); };
        });
        for (const input of fields.querySelectorAll('[data-setting]')) {
          const key = input.dataset.setting;
          input.value = options[key];
          input.oninput = () => {
            options[key] = input.valueAsNumber;
            input.nextElementSibling.textContent = input.value + '%';
            input.setAttribute('aria-valuetext', input.value + '%');
          };
          input.oninput();
        }
        [...panel.querySelectorAll('.layout-orientation button')].forEach((button, index) => {
          button.setAttribute('aria-pressed', String(MODES[index] === mode));
          button.onclick = () => { mode = MODES[index]; edit(); };
        });
        const controls = {};
        const combatPreview = preview.querySelector('.combat');
        const combat = frame.zones.find(box => box.name === 'Combat');
        const slider = fields.querySelector('.layout-combat input');
        const draw = () => {
          const lift = placeCombat(frame, options.combatLift);
          combatPreview.style.top = `${100 * combat.top / frame.height}%`;
          slider.value = lift;
          slider.setAttribute('aria-valuetext', lift + 'px');
          slider.nextElementSibling.textContent = lift + 'px';
          const fitted = fitTouchLayout(draft, frame);
          for (const key of CONTROLS) {
            const { x, y, size } = fitted[key];
            const { control, inputs } = controls[key];
            control.style.left = `${x}%`;
            control.style.top = `${y}%`;
            control.style.width = `${100 * size / frame.width}%`;
            control.style.height = `${100 * size / frame.height}%`;
            inputs.forEach((input, i) => {
              input.value = Math.round([draft[key].x, draft[key].y, draft[key].size][i]);
              input.setAttribute('aria-valuetext', [`${Math.round(x)}%`, `${Math.round(y)}%`, `${size}px`][i]);
            });
          }
        };
        for (const key of CONTROLS) {
          const name = key === 'stick' ? 'Joystick' : 'Quick Actions';
          const control = document.createElement('span');
          control.className = `layout-control ${key}`;
          control.textContent = key === 'stick' ? 'Move' : name;
          preview.append(control);
          const field = document.createElement('fieldset');
          field.innerHTML = `<legend>${name}</legend><label>Horizontal <input type="range" min="0" max="100"></label>
            <label>Vertical <input type="range" min="0" max="100"></label>
            <label>Size <input type="range" min="${limits[key][0]}" max="${limits[key][1]}"></label>`;
          const inputs = [...field.querySelectorAll('input')];
          const axes = ['x', 'y', 'size'];
          controls[key] = { control, inputs };
          inputs.forEach((input, i) => { input.oninput = () => { draft[key][axes[i]] = input.valueAsNumber; draw(); }; });
          control.onpointerdown = (e) => { if (e.button === 0) control.setPointerCapture(e.pointerId); };
          control.onpointermove = (e) => {
            if (!control.hasPointerCapture(e.pointerId)) return;
            const r = preview.getBoundingClientRect();
            draft[key].x = clamp((e.clientX - r.left) * 100 / r.width, 0, 100, 50);
            draft[key].y = clamp((e.clientY - r.top) * 100 / r.height, 0, 100, 50);
            draw();
          };
          fields.append(field);
        }
        slider.oninput = () => { options.combatLift = slider.valueAsNumber; draw(); };
        let origin;
        combatPreview.onpointerdown = (event) => {
          if (event.button !== 0 || !event.isPrimary || !frame.maxLift) return;
          origin = { y: event.clientY, lift: slider.valueAsNumber, scale: frame.height / preview.getBoundingClientRect().height };
          combatPreview.setPointerCapture(event.pointerId);
        };
        combatPreview.onpointermove = (event) => {
          if (!combatPreview.hasPointerCapture(event.pointerId)) return;
          options.combatLift = clamp(origin.lift + (origin.y - event.clientY) * origin.scale, 0, frame.maxLift, 0);
          draw();
        };
        draw();
        panel.querySelector('.field-primary').onclick = () => {
          layouts[mode] = { ...fitTouchLayout(draft, frame), ...options };
          save();
          ui.closeModal();
        };
        panel.querySelector('.layout-reset').onclick = () => { delete layouts[mode]; save(); edit(); };
        body.replaceChildren(panel);
      };
      edit();
    });
    ui.modal.kind = 'touch-layout';
  };
}
