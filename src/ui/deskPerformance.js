import { mapWorkerStats } from '../render/mapWorker.js';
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

// The readings cover recent play. Exclude the deliberately slow backdrop
// behind this panel and never make a mobile device draw a second live chart.
const ms = n => n == null ? '—' : n.toFixed(n >= 100 ? 0 : 1) + ' ms';
const mib = bytes => (bytes / 1048576).toFixed(1) + ' MiB';
function workerState(worker) {
  if (worker.state === 'retry') return worker.retryMs > 0
    ? 'Local fallback · retry in ' + Math.ceil(worker.retryMs / 1000) + ' s or later'
    : 'Local fallback · retry on next autosave';
  return ({ active: 'Active', recovered: 'Recovered', unavailable: 'Local fallback', idle: 'Awaiting autosave' })[worker.state] || 'Awaiting autosave';
}
function drawingWorkerState(worker, active, fallback) {
  if (worker.status === 'retry') {
    const seconds = Math.ceil((worker.retryAt - performance.now()) / 1000);
    return seconds > 0 ? fallback + ' · retry in ' + seconds + ' s or later' : fallback + ' · retry on demand';
  }
  return worker.status === 'active' ? active : worker.status === 'fallback' ? fallback : 'Idle';
}
const duration = n => n < 1000 ? ms(n) : n < 60000 ? (n / 1000).toFixed(1) + ' s'
  : Math.floor(n / 60000) + ' min ' + Math.floor(n % 60000 / 1000) + ' s';

function sessionRows(row, metrics) {
  const { activeMs = 0, count, first, latest, slowest } = metrics?.trends || {};
  row('Active time sampled', duration(activeMs));
  if (count >= 2) {
    const compare = (key, format) => format(first[key]) + ' → ' + format(latest[key]);
    const fps = n => n.toFixed(1);
    const target = n => n == null ? 'Varied' : n ? n + ' FPS' : 'Native';
    row('Frame rate', compare('fps', fps) + ' FPS');
    row('Frame target', compare('target', target));
    if (first.target != null && first.target === latest.target) {
      const percent = Math.round((latest.fps / first.fps - 1) * 100);
      row('Frame rate change', (percent > 0 ? '+' : '') + percent + '%');
    }
    row('World update · average', compare('update', ms));
    row('Drawing · average', compare('draw', ms));
    row('Stutters per minute', compare('stuttersPerMinute', n => n.toFixed(1)));
    row('Time in slow frames', compare('stutterMs', duration));
    row('Longest stutter', compare('longest', n => n ? duration(n) : 'None'));
    if (first.heapMiB != null && latest.heapMiB != null) {
      const delta = latest.heapMiB - first.heapMiB;
      row('JS memory change', (delta > 0 ? '+' : '') + delta + ' MiB');
    } else row('JS memory change', 'Unavailable');
    row('Slowest minute of last ' + count, fps(slowest.fps) + ' FPS');
  } else row('Minute comparison', 'Needs two active minutes');
  const returns = metrics?.recoveries;
  if (returns) {
    row('Focus to first draw', duration(returns.last));
    if (returns.count > 1) {
      row('Last ' + returns.count + ' returns · average', duration(returns.mean));
      row('Slowest return', duration(returns.peak));
    }
  }
}

const LOAD = ['Normal', 'Lighter scenery', 'Reduced resolution', '30 FPS protection'];
const patterns = {
  hud: ['Interface updates', 'Several interface updates took time in the same frame. Automatic graphics can spread less urgent updates across frames.'],
  monsters: ['Monster updates', 'Monster updates took a large share of slow frames. Automatic graphics can delay map and artwork preparation during busy fights.'],
  simulation: ['World updates', 'World updates took extra time during slow frames. Compare a quiet area with a crowded fight.'],
  drawing: ['Drawing', 'Drawing took extra time during slow frames. Try Lightweight under World resolution or use Automatic graphics.'],
  save: ['Saving', 'Slow frames overlapped local saves. Compare the save times below with your frame times. Keep this character open in one tab.'],
  memory: ['High memory use', 'The browser reported high memory use around slow frames. Close unused tabs and compare the memory estimate below.'],
  browser: ['Long browser tasks', 'The browser was busy around slow frames. Try closing other busy tabs and compare the same area.'],
};
function timeline(panel, figures) {
  const trace = panel.querySelector('.dp-trace');
  if (!figures?.peaks?.length) { trace.hidden = true; return; }
  const chart = trace.querySelector('div');
  for (const time of figures.peaks) {
    const bar = chart.appendChild(document.createElement('i'));
    bar.style.height = Math.min(100, Math.max(4, time * 1.25)) + '%';
    if (time >= 50) bar.className = 'dp-slow';
    else if (time > 35) bar.className = 'dp-late';
  }
  trace.querySelector('b').textContent = 'Peak ' + ms(figures.longest);
}

function advice(f, metrics, uneven, heat) {
  const { resume, pattern } = metrics || {};
  if (resume?.recent && resume.waitMs >= 150) {
    if (resume.source === 'server') return 'The last switch involved reconnecting to the server. Compare the return time below with normal play.';
    if (resume.replayMs > 0) return 'The game caught up on missed progress when you returned. Compare the return time below with normal play.';
    return 'The last return took extra time. Check recent saves and compare with another window switch.';
  }
  if (resume?.recent && resume.firstDrawMs >= 100) return 'The first picture took extra time after play resumed. Compare the HUD, queued work and drawing times below.';
  if (metrics?.worker?.state === 'retry' && metrics?.saves?.peak > 16) {
    return 'The browser is saving on the main thread while the save worker recovers. The game will retry automatically.';
  }
  if (pattern && (pattern.count >= 2 || uneven)) return patterns[pattern.kind][1];
  if (!f || f.duration < 900) return 'Move around or start an activity for a few seconds, then reopen this panel.';
  if (heat > 0) return 'Automatic graphics has reduced detail after sustained frame pressure. It will restore detail gradually as play settles.';
  if (!uneven) return 'Frames look consistent. Use the overlay during a busy fight to see how the timing changes.';
  if (metrics?.update?.p95 > Math.max(10, metrics.draw?.p95 || 0)) {
    return 'World updates are taking longer than drawing. Close unused game tabs and compare the same area after combat.';
  }
  if (metrics?.draw?.p95 > 12) return 'Drawing is taking much of the frame. Try Performance 2.5D or turn on Automatic graphics.';
  return 'Frame times vary. Check the slowest saves and recent downloads below, then compare once the content pack finishes.';
}

export function showDesktopPerformance(ui) {
  const game = ui.game;
  const paint = body => {
    const summary = ui.readDesktopPerformance();
    const { figures: f, metrics, art, routes } = summary;
    const enough = f?.duration > 900;
    const uneven = enough && (f.p95 > Math.max(36, f.ms * 1.7) || f.stalls >= 2 || f.fps < 27);
    body.innerHTML = `<section class="desk-performance">
      <header><div><strong data-health></strong><small>Active play · up to 5 seconds</small></div><b data-fps></b></header>
      <figure class="dp-trace"><div aria-hidden="true"></div><figcaption>Frame time · newest at right<b></b></figcaption></figure>
      <dl data-frames></dl><p data-advice></p>
      <div class="dp-buttons"><button type="button" data-auto>Optimise automatically</button>
      <button type="button" data-overlay></button></div>
      <p class="dp-note" role="status"></p>
      <details><summary>Controls, loading &amp; saves</summary><dl data-activity></dl>
        <p>Input timing ends when the game finishes drawing. Display latency can add to it. Asset times include local cache reads.</p>
      </details>
      <details><summary>HUD, monsters &amp; gathering</summary><dl data-session></dl>
        <p>Recent HUD draws and monster updates can overlap other timings. Passive gathering uses a lower frame rate to save power.</p>
      </details>
      <details><summary>Session trends</summary>
        <p>First → latest full minute of active play. Pauses and deliberately slower drawing are excluded. Window returns have separate timings.</p>
        <dl data-trends></dl>
        <p>Memory estimates can change as the browser frees space. These figures stay on this device until you reload or close the game.</p>
      </details>
      <details><summary>Recent stutters</summary>
        <p>The summary uses up to 12 slow frames from the last minute. Several activities can coincide. History stays on this device for this session.</p>
        <dl data-hitches></dl>
      </details>
      <details><summary>Graphics &amp; memory</summary><dl data-graphics></dl>
        <p>Art memory estimates cover managed pictures and lighting. Nearby art can temporarily exceed the target. The downloaded content pack stays on disk.</p>
        <p>Load protection responds to frame timing. The game cannot read your device temperature.</p>
      </details></section>`;
    const panel = body.querySelector('.desk-performance');
    let list = panel.querySelector('[data-frames]');
    const row = (label, value) => {
      const dt = document.createElement('dt'), dd = document.createElement('dd');
      dt.textContent = label; dd.textContent = value;
      list.append(dt, dd);
    };
    const overlay = panel.querySelector('[data-overlay]');
    const labelOverlay = () => overlay.textContent = ui.perfOn ? 'Hide live overlay' : 'Show live overlay';
    labelOverlay();
    overlay.onclick = () => { ui.setPerf(!ui.perfOn); labelOverlay(); };
    panel.querySelector('[data-health]').textContent = !enough ? 'Waiting for play' : uneven ? 'Uneven frames' : 'Steady frames';
    panel.querySelector('[data-fps]').textContent = enough ? f.fps + ' FPS' : '—';
    timeline(panel, enough && f);
    if (enough) {
      row('Average frame', ms(f.ms));
      row('95% of frames within', ms(f.p95));
      row('Hitches of 80 ms or more', f.stalls);
      row('World update · average', ms(metrics?.update?.mean));
      row('Drawing · average', ms(metrics?.draw?.mean));
    }
    row('Input to draw · average', ms(metrics?.inputs?.mean));
    const protection = game.autoRenderStep === 3 ? 3 : game.heatLevel || 0;
    row('Load protection', game.graphicsProfile === 'automatic' ? LOAD[protection] : 'Manual graphics');
    const { resume, pattern } = metrics || {};
    if (pattern) row(patterns[pattern.kind][0], pattern.count + ' of ' + pattern.total + ' recent stutters');
    if (resume?.waitMs != null) row('Last return to play', duration(resume.waitMs));
    list = panel.querySelector('[data-activity]');
    row('Input · 95% within', ms(metrics?.inputs?.p95));
    row('Slowest world update', ms(metrics?.update?.peak));
    row('Slowest draw', ms(metrics?.draw?.peak));
    if (metrics?.menu) row('Last menu · ' + metrics.menu.name, ms(metrics.menu.ms));
    row('Last save', ms(metrics?.saves?.last));
    row('Slowest recent save', ms(metrics?.saves?.peak));
    if (metrics?.worker) {
      row('Save worker', workerState(metrics.worker));
      if (metrics.worker.failures) row('Failures · recoveries', metrics.worker.failures + ' · ' + metrics.worker.recoveries);
    }
    row('Recent assets · average', ms(metrics?.assets?.mean));
    row('Slowest recent asset', ms(metrics?.assets?.peak));
    row('Content pack', game.packSummary || 'Awaiting status');
    row('Download worker', game.packWorker || 'Idle');
    if (game.packPartMs != null) row('Last pack part', ms(game.packPartMs));
    if (routes) {
      row('Route worker', drawingWorkerState(routes, 'Active', 'Browser fallback'));
      if (routes.failures) row('Route failures · recoveries', routes.failures + ' · ' + routes.recoveries);
      row('Routes prepared', routes.previews);
      row('Combat routes used', routes.probes);
    }
    list = panel.querySelector('[data-session]');
    row('Slowest HUD draw', ms(metrics?.hud?.peak));
    row('Slowest queued frame work', ms(metrics?.callbacks?.peak));
    row('Monster tick · 95% within', ms(metrics?.monster?.p95));
    row('Slowest monster tick', ms(metrics?.monster?.peak));
    if (metrics?.gatherInterval) {
      row('Passive gathering · frame gap', ms(metrics.gatherInterval.mean));
      row('Gathering work · 95% within', ms(metrics.gatherWork.p95));
      row('Longest gathering frame gap', ms(metrics.gatherInterval.peak));
    } else row('Passive gathering', 'No samples yet');
    list = panel.querySelector('[data-trends]');
    sessionRows(row, metrics);
    list = panel.querySelector('[data-hitches]');
    const history = game.performanceStats?.hitches;
    if (resume) {
      row('Last window return', resume.source === 'server' ? 'Server' : 'This device');
      if (resume.awayMs != null) row('Time away', duration(resume.awayMs));
      if (resume.replayMs != null) row('Game time replayed on return', duration(resume.replayMs));
      if (resume.replayMs > 0 && resume.replayWorkMs != null) row('Local catch-up processing', duration(resume.replayWorkMs));
      if (resume.firstDrawMs != null) {
        row('Resume to first draw', duration(resume.firstDrawMs));
        row('Slowest frame work after return', ms(resume.peakWorkMs));
        if (resume.peakGapMs > 0) row('Longest frame gap · first 3 s', ms(resume.peakGapMs));
      }
      if (resume.waits?.count > 1) row('Slowest of last ' + resume.waits.count + ' returns', duration(resume.waits.peak));
    }
    row('Stutters this session', history?.count ?? 0);
    if (history) {
      const relief = { pack: 'Slower downloads', detail: 'Lighter effects', memory: 'Smaller art cache',
        hud: 'Staggered HUD', monsters: 'Delayed map preparation' };
      const active = Object.keys(relief).filter(key => history.easing(key));
      if (game.graphicsProfile === 'automatic' && active.length) row('Temporary adjustments', active.map(key => relief[key]).join(' · '));
      for (const h of history.samples) {
        const detail = h.save >= 3 ? 'save ' + ms(h.save) : h.visible + ' visible';
        row(h.events.join(' · '), ms(h.ms) + ' · ' + detail);
      }
    }
    list = panel.querySelector('[data-graphics]');
    row('Island layout', game.preparedIsland ? 'Prepared at publish' : 'Built on device');
    if (summary.effectMode) row('Effects', summary.effectMode + ' · ' + (summary.effectCount || 0));
    if (summary.gpuMs != null) row('Terrain GPU time', ms(summary.gpuMs));
    row('Graphics', GRAPHICS_PRESETS[game.graphicsProfile]);
    const memory = game.performanceMemory;
    if (memory && !game.batteryFrameRate && game.desktopDisplay?.power !== 'saver') {
      const start = ['Full detail', 'Lighter effects', 'Flat view · simple lighting'][memory.start];
      row('Learned start', memory.observed ? start : start + ' · learning during active play');
      if (memory.fight) row('Combat', 'Lighten effects on entry');
    }
    if (summary.displayHz) row('Browser refresh', summary.displayHz + ' Hz');
    if (summary.target != null) row('Frame target', summary.target ? summary.target + ' FPS' : 'Native refresh');
    row('World canvas', summary.width + ' × ' + summary.height);
    if (summary.scale) row('Scene resolution', Math.round(summary.scale * 100) + '%');
    row('Terrain', summary.gpu ? 'WebGL' : 'Canvas');
    if (summary.gpu && summary.textureMode) row('Ground textures', summary.textureMode);
    row('Map painter', drawingWorkerState(mapWorkerStats, 'Offscreen', 'Canvas'));
    if (mapWorkerStats.failures) row('Map failures · recoveries', mapWorkerStats.failures + ' · ' + mapWorkerStats.recoveries);
    row('Map images prepared', mapWorkerStats.painted);
    if (summary.world3d) {
      const scene = summary.world3d;
      row('3D canvas', scene.width + ' × ' + scene.height);
      row('Terrain sections', scene.pages + ' in view · ' + scene.cached + ' cached');
      row('3D crowd load', scene.crowd);
      row('Shared models', scene.models + ' models · ' + scene.instances + ' instances');
      if (scene.modelBytes != null) row('3D model buffers', scene.cachedModels + ' cached · ' + mib(scene.modelBytes));
    } else if (summary.gpu) row('Sprites batched on GPU', summary.batched ?? 0);
    row('Visible creatures', summary.drawn);
    if (art) {
      row('Cached graphics', art.entries.toLocaleString());
      row('Graphics released', art.evicted.toLocaleString());
      if (art.budgetBytes > 0) {
        row('Estimated art memory', mib(art.bytes));
        row('Art memory target', mib(art.budgetBytes));
      }
    }
    row('JS memory estimate', metrics?.heapMiB != null ? metrics.heapMiB + ' MiB' : 'Unavailable');
    panel.querySelector('[data-advice]').textContent = advice(f, metrics, uneven, protection);
    panel.querySelector('[data-auto]').onclick = () => {
      const saver = game.desktopDisplay?.power === 'saver' || game.graphicsProfile === 'battery';
      if (game.desktopDisplay) {
        const defaults = game.deviceProfile.defaults;
        ui.changeDesktopDisplay({ rate: defaults.rate, quality: uneven ? 'light' : defaults.quality, power: saver ? 'saver' : defaults.power });
      } else if (saver) ui.setBatteryFrameRate?.(true);
      ui.setGraphics('automatic');
      ui._refreshDisplaySettings?.();
      panel.querySelector('.dp-note').textContent = 'Automatic graphics enabled. ' +
        (uneven && game.desktopDisplay ? 'A lighter canvas is selected. ' : '') +
        (saver || game.manualBatteryLimit ? 'Your power limit is still active.' : 'Detail adjusts as you play.');
      panel.querySelector('[data-auto]').disabled = true;
    };
  };
  ui.openModal('Performance dashboard', paint);
}
