import { GRAPHICS_PRESETS } from '../render/phonePerformance.js';
import { DESKTOP_RATES, DESKTOP_POWER } from '../render/desktopPerformance.js';

const choices = [
  ['rate', 'Frame limit', DESKTOP_RATES.map(key => [key, key === 'auto' ? 'Match profile' : key === 'unlimited' ? 'Unlimited' : key + ' FPS']),
    'Match profile lets Automatic graphics choose a steady rate up to 165 FPS. The display and browser can impose a lower limit.'],
  ['power', 'Power use', DESKTOP_POWER.map((key,i) => [key, ['Adaptive', 'Full speed', 'Save power'][i]]),
    'Adaptive slows unattended gathering. Full speed keeps your normal limit. Save power also limits active play to 30 FPS.'],
  ['quality', 'World resolution', [['auto', 'Automatic'], ['crisp', 'High density'], ['light', 'Lightweight']],
    'Use High density for sharper art on Retina and large monitors. Lightweight reduces drawing work. Menu text stays sharp.'],
];

export function desktopControls(ui, group, index) {
  const selectList = [];
  for (const [key, name, values, hint] of choices) {
    const row = document.createElement('div');
    row.className = 'set-row graphics-control desk-preference';
    const label = document.createElement('label');
    label.textContent = name;
    label.className = 'set-lbl';
    const control = document.createElement('select');
    control.id = label.htmlFor = 'desk-pref-' + key;
    for (const [value, title] of values) control.add(new Option(title, value));
    const note = document.createElement('span');
    note.className = 'set-desc';
    note.id = control.id + '-hint';
    control.setAttribute('aria-describedby', note.id);
    row.append(label, control, note);
    group.appendChild(row);
    index(name, control);
    control.addEventListener('change', () => ui.changeDesktopDisplay({ [key]: control.value }));
    selectList.push(() => {
      const g = ui.game;
      control.value = g.desktopDisplay[key];
      const capped = g.batteryFrameRate || g.desktopDisplay.power === 'saver';
      note.textContent = key === 'rate' && capped ? 'Power settings currently limit world drawing to 30 FPS.'
        : key === 'power' && g.maxSmoothness && control.value === 'adaptive'
          ? 'Maximum Smoothness keeps your active frame target during unattended gathering.' : hint;
    });
  }
  const refresh = () => selectList.forEach(fn => fn());
  refresh();
  return refresh;
}

// The readout uses the most recent active gameplay, not the deliberately
// slow backdrop underneath the dashboard itself.
export function showDesktopPerformance(ui) {
  const game = ui.game;
  const paint = body => {
    body.innerHTML = `<section class="desk-performance">
      <header><div><strong data-health></strong><small>Recent active play · up to 5 seconds</small></div><b data-fps></b></header>
      <dl></dl><p data-advice></p>
      <div class="dp-buttons"><button type="button" data-auto>Optimise automatically</button>
      <button type="button" data-overlay></button></div>
      <p class="dp-note" role="status"></p></section>`;
    const panel = body.querySelector('.desk-performance');
    const row = (label, value) => {
      const dt = document.createElement('dt'), dd = document.createElement('dd');
      dt.textContent = label; dd.textContent = value;
      panel.querySelector('dl').append(dt, dd);
    };
    const overlay = panel.querySelector('[data-overlay]');
    const labelOverlay = () => overlay.textContent = ui.perfOn ? 'Hide live overlay' : 'Show live overlay';
    labelOverlay();
    overlay.onclick = () => { ui.setPerf(!ui.perfOn); labelOverlay(); };
    const summary = ui.readDesktopPerformance();
    const f = summary.figures;
    const enough = f?.duration > 900;
    const uneven = enough && (f.p95 > Math.max(36, f.ms * 1.7) || f.stalls >= 2 || f.fps < 27);
    panel.querySelector('[data-health]').textContent = !enough ? 'Waiting for play' : uneven ? 'Uneven frames' : 'Steady frames';
    panel.querySelector('[data-fps]').textContent = enough ? f.fps + ' FPS' : '—';
    if (enough) {
      row('Average frame', f.ms.toFixed(1) + ' ms');
      row('95% of frames within', f.p95.toFixed(1) + ' ms');
      row('Hitches over 80 ms', f.stalls);
    }
    row('Graphics', GRAPHICS_PRESETS[game.graphicsProfile]);
    const memory = game.performanceMemory;
    if (memory && !game.batteryFrameRate && game.desktopDisplay.power !== 'saver') {
      const start = ['Full detail', 'Lighter effects', 'Lighter effects · 90% resolution'][memory.start];
      row('Learned start', memory.observed ? start : 'Learning during active play');
      if (memory.fight) row('Combat', 'Lighten effects on entry');
    }
    if (summary.displayHz) row('Browser refresh', summary.displayHz + ' Hz');
    if (summary.target != null) row('Frame target', summary.target ? summary.target + ' FPS' : 'Native refresh');
    row('World canvas', summary.width + ' × ' + summary.height);
    row('Terrain', summary.gpu ? 'WebGL' : 'Canvas');
    if (summary.gpu) row('Sprites batched on GPU', summary.batched ?? 0);
    row('Visible creatures', summary.drawn);
    row('Content pack', game.packSummary || 'Awaiting status');
    panel.querySelector('[data-advice]').textContent = !enough ? 'Play for a few seconds, then reopen this panel for a reading.'
      : uneven ? 'Try lighter scenery and a smaller world canvas. Combat and skill timing stay the same.'
      : 'Frame delivery looks consistent. Use the live overlay to spot changes during busy fights.';
    panel.querySelector('[data-auto]').onclick = () => {
      const saver = game.desktopDisplay.power === 'saver' || game.graphicsProfile === 'battery';
      const defaults = game.deviceProfile.defaults;
      ui.changeDesktopDisplay({ rate: defaults.rate, quality: uneven ? 'light' : defaults.quality, power: saver ? 'saver' : defaults.power });
      ui.setGraphics('automatic');
      ui._refreshDisplaySettings?.();
      panel.querySelector('.dp-note').textContent = 'Automatic graphics enabled. ' +
        (uneven ? 'A lighter canvas is selected. ' : '') + (saver || game.manualBatteryLimit ? 'Your power limit is still active.' : 'Detail adjusts as you play.');
      panel.querySelector('[data-auto]').disabled = true;
    };
  };
  ui.openModal('Performance dashboard', paint);
}
