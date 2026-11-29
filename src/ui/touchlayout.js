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

export function installTouchLayout(ui) {
  let value;
  try { value = JSON.parse(localStorage.getItem(KEY)); } catch { /* the device's default positions */ }
  let layouts = readTouchLayouts(value);
  const root = document.getElementById('game-root');
  const media = window.matchMedia('(orientation: landscape)');
  const modeNow = () => media.matches ? 'landscape' : 'portrait';
  const apply = () => {
    const layout = layouts[modeNow()];
    root.classList.toggle('custom-touch-layout', !!layout);
    if (!layout) return;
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
  apply();

  ui.openTouchLayout = () => {
    let mode = modeNow();
    ui.openModal('Touch layout', (body) => {
      const edit = () => {
        const draft = structuredClone(layouts[mode] || BASE[mode]);
        const panel = document.createElement('div');
        panel.className = 'field-panel touch-layout';
        panel.innerHTML = `<div class="field-actions layout-orientation"><button type="button">Portrait</button><button type="button">Landscape</button></div>
          <div class="layout-preview ${mode}" aria-label="Drag the controls to move them"></div>
          <div class="field-list layout-fields"></div>
          <div class="field-actions"><button type="button" class="field-primary">Save ${mode} layout</button><button type="button" class="layout-reset">Reset ${mode}</button></div>`;
        const preview = panel.querySelector('.layout-preview');
        const fields = panel.querySelector('.layout-fields');
        [...panel.querySelectorAll('.layout-orientation button')].forEach((button, index) => {
          button.setAttribute('aria-pressed', String(MODES[index] === mode));
          button.onclick = () => { mode = MODES[index]; edit(); };
        });
        for (const key of CONTROLS) {
          const name = key === 'stick' ? 'Joystick' : 'Quick Actions';
          const control = document.createElement('span');
          control.className = `layout-control ${key}`;
          control.textContent = name;
          preview.append(control);
          const field = document.createElement('fieldset');
          field.innerHTML = `<legend>${name}</legend><label>Horizontal <input type="range" min="0" max="100"></label>
            <label>Vertical <input type="range" min="0" max="100"></label>
            <label>Size <input type="range" min="${limits[key][0]}" max="${limits[key][1]}"></label>`;
          const inputs = [...field.querySelectorAll('input')];
          const axes = ['x', 'y', 'size'];
          const draw = () => {
            const { x, y, size } = draft[key];
            control.style.left = `clamp(${size * 0.23}px, ${x}%, calc(100% - ${size * 0.23}px))`;
            control.style.top = `clamp(${size * 0.23}px, ${y}%, calc(100% - ${size * 0.23}px))`;
            control.style.width = `${size * 0.48}px`;
            control.style.height = `${size * 0.48}px`;
            inputs.forEach((input, i) => { input.value = draft[key][axes[i]]; });
          };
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
          draw();
        }
        panel.querySelector('.field-primary').onclick = () => { layouts[mode] = draft; save(); ui.closeModal(); };
        panel.querySelector('.layout-reset').onclick = () => { delete layouts[mode]; save(); edit(); };
        body.replaceChildren(panel);
      };
      edit();
    });
    ui.modal.kind = 'touch-layout';
  };
}
