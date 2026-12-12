const KEY = 'ss_touch_layout_v1';
const MODES = ['portrait', 'landscape'];
const CONTROLS = ['stick', 'quick'];
const BASE = {
  portrait: { stick: { x: 18, y: 83, size: 96 }, quick: { x: 69, y: 43, size: 44 } },
  landscape: { stick: { x: 13, y: 77, size: 88 }, quick: { x: 66, y: 42, size: 44 } },
};
const limits = { stick: [72, 144], quick: [44, 68] };
const clamp = (value, min, max, fallback) => Number.isFinite(value) ? Math.max(min, Math.min(max, Math.round(value))) : fallback;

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
  }
  return layouts;
}

// A single set of bounds for the editor and live HUD. Combat reserves the
// entire skill arc, including buttons that are only present during a fight.
export function touchFrame(mode, width, height, safe = {}) {
  const portrait = mode === 'portrait', short = !portrait && height <= 500;
  const left = 10 + (safe.left || 0), right = width - 10 - (safe.right || 0);
  const top = 8 + (safe.top || 0);
  const dock = portrait ? (safe.dock || 111) + (safe.bottom || 0) : 0;
  const bottom = height - (portrait ? dock + 10 : 12 + (safe.bottom || 0));
  const stick = short ? 92 : clamp(width / 4, 92, 114);
  const map = short ? clamp(width * .17, 74, 94) : clamp(width * .23, 98, 144);
  const twoColumns = portrait && width <= 363;
  const autoWidth = short ? 275 : twoColumns ? 99 : width < 390 ? 140 : width < 410 ? 171 : 182;
  const autoHeight = short ? 52 : twoColumns ? 130 : width < 390 ? 91 : 82;
  const zones = [
    { name: 'Map', left: right - 154, right, top, bottom: top + map + 72 },
    { name: 'Combat', left: right - (short ? 248 : 197), right, top: bottom - 239, bottom },
    { name: 'Auto', left, right: left + autoWidth, top: bottom - stick - 8 - autoHeight, bottom: bottom - stick - 8 },
  ];
  if (dock) zones.push({ name: 'HP and menu', left: 0, right: width, top: height - dock, bottom: height });
  const centre = (x, y, size) => ({ x: 100 * x / width, y: 100 * y / height, size });
  const defaults = {
    stick: centre(left + stick / 2, bottom - stick / 2, stick),
    quick: centre(right - 22 - (portrait ? 0 : short ? map + 66 : 58), top + 22 + (short ? 0 : map + 80), 44),
  };
  return { width, height, left, right, top, bottom, zones, defaults };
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
    const { cx, cy, size } = best || { cx: key === 'stick' ? left + 36 : right - 22,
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
  const frameFor = (mode) => {
    const w = root.clientWidth || window.innerWidth, h = root.clientHeight || window.innerHeight;
    if (mode !== modeNow()) return touchFrame(mode, h, w);
    const css = getComputedStyle(root);
    const px = (key) => parseFloat(css.getPropertyValue('--' + key)) || 0;
    const frame = touchFrame(mode, w, h, {
      left: px('sa-l'), right: px('sa-r'), top: px('sa-t'), bottom: px('sa-b'),
      dock: 3 * px('pb-pad') + px('pb-vit') + px('pb-adr') + px('pb-tabs'),
    });
    if (!layouts[mode] && window.matchMedia('(pointer: coarse)').matches) {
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
  const apply = () => {
    const mode = modeNow();
    root.classList.toggle('custom-touch-layout', !!layouts[mode]);
    if (!layouts[mode]) return;
    const layout = fitTouchLayout(layouts[mode], frameFor(mode));
    for (const key of CONTROLS) {
      root.style.setProperty(`--ctl-${key}-x`, `${layout[key].x}%`);
      root.style.setProperty(`--ctl-${key}-y`, `${layout[key].y}%`);
      root.style.setProperty(`--ctl-${key}-size`, `${layout[key].size}px`);
    }
    root.classList.toggle('custom-quick-up', layout.quick.y > 54);
  };
  const save = () => {
    try { localStorage.setItem(KEY, JSON.stringify(layouts)); } catch { /* usable for this visit */ }
    apply();
  };
  media.addEventListener('change', apply);
  window.addEventListener('resize', apply);
  apply();

  ui.openTouchLayout = () => {
    let mode = modeNow();
    ui.openModal('Touch layout', (body) => {
      const edit = () => {
        const frame = frameFor(mode);
        const draft = fitTouchLayout(layouts[mode] || frame.defaults, frame);
        const panel = document.createElement('div');
        panel.className = 'field-panel touch-layout';
        panel.innerHTML = `<div class="field-actions layout-orientation"><button type="button">Portrait</button><button type="button">Landscape</button></div>
          <p>Drag the controls or use the sliders. Shaded areas are reserved.</p>
          <div class="layout-preview ${mode}" aria-hidden="true"></div>
          <div class="field-list layout-fields"></div>
          <div class="field-actions"><button type="button" class="field-primary">Save ${mode} layout</button><button type="button" class="layout-reset">Reset ${mode}</button></div>`;
        const preview = panel.querySelector('.layout-preview');
        preview.style.aspectRatio = `${frame.width} / ${frame.height}`;
        for (const box of frame.zones) {
          const area = document.createElement('span');
          area.className = 'layout-reserved';
          area.textContent = box.name;
          area.style.left = `${100 * box.left / frame.width}%`;
          area.style.top = `${100 * box.top / frame.height}%`;
          area.style.width = `${100 * (box.right - box.left) / frame.width}%`;
          area.style.height = `${100 * (box.bottom - box.top) / frame.height}%`;
          preview.append(area);
        }
        const fields = panel.querySelector('.layout-fields');
        [...panel.querySelectorAll('.layout-orientation button')].forEach((button, index) => {
          button.setAttribute('aria-pressed', String(MODES[index] === mode));
          button.onclick = () => { mode = MODES[index]; edit(); };
        });
        const controls = {};
        const draw = () => {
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
        draw();
        panel.querySelector('.field-primary').onclick = () => { layouts[mode] = fitTouchLayout(draft, frame); save(); ui.closeModal(); };
        panel.querySelector('.layout-reset').onclick = () => { delete layouts[mode]; save(); edit(); };
        body.replaceChildren(panel);
      };
      edit();
    });
    ui.modal.kind = 'touch-layout';
  };
}
