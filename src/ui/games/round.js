import { cancelGameFrame, requestGameFrame } from '../../core/loop-controller.js';
import { motionOff } from '../motion.js';

// All four sports share one logical playing surface. Use the page's scheduler
// and fixed substeps so the same course runs on phones and high-refresh PCs.
export function playRound(ui, sport, rules, label, seed, result, leave) {
  ui.openModal(sport.name, body => {
    const modal = ui.modal;
    if (modal.sportsRound) return;
    modal.sportsRound = true;
    const pane = document.createElement('section');
    pane.className = 'ng ng-play';
    pane.innerHTML = `<canvas width="640" height="410" tabindex="0"></canvas>
      <div class="ng-console">
        <div class="ng-toolbar"><strong></strong><button type="button" data-pause>Pause</button></div>
        <div class="ng-buttons"></div>
        <div class="ng-call" role="status"></div>
      </div>
      <section class="ng-break" hidden>
        <h3>Round paused</h3><p></p>
        <div class="ng-actions"><button type="button" data-resume class="primary">Resume</button>
        <button type="button" data-quit>Leave round</button></div>
        <small>Leaving discards this round.</small>
      </section>`;
    body.replaceChildren(pane);
    body.scrollTop = 0;
    const canvas = pane.querySelector('canvas');
    const controls = pane.querySelector('.ng-buttons');
    const panel = pane.querySelector('.ng-console');
    const notice = pane.querySelector('.ng-call');
    const rest = pane.querySelector('.ng-break');
    const resume = pane.querySelector('[data-resume]');
    const doc = body.ownerDocument;
    const controller = new AbortController(), { signal } = controller;
    const held = new Set();
    const density = ui.game.lowFx ? 1 : Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(640 * density);
    canvas.height = Math.round(410 * density);
    canvas.setAttribute('aria-label', sport.name + '. ' + rules.instructions);
    pane.querySelector('strong').textContent = label;
    rest.querySelector('p').textContent = rules.instructions;
    const ctx = canvas.getContext('2d');
    if (!ctx) return leave();
    ctx.setTransform(canvas.width / 640, 0, 0, canvas.height / 410, 0, 0);
    let frame, last, pending = 0, paused = false, finished = false;
    const current = () => !signal.aborted && !finished && ui.modal === modal;
    const clear = () => {
      if (frame != null) cancelGameFrame(frame);
      frame = null;
    };
    modal.leaveArena = () => { clear(); controller.abort(); };
    const announce = text => { if (current()) notice.textContent = text; };
    function finish(score, caption) {
      if (!current() || paused || !Number.isFinite(score)) return;
      finished = true;
      controls.inert = true;
      clear();
      // Do not replace the canvas in the middle of an input/physics step.
      queueMicrotask(() => {
        if (signal.aborted || ui.modal !== modal) return;
        result(Math.min(100, Math.max(0, Math.round(score))), caption);
      });
    }
    // A device that runs out of canvas memory should still be able to
    // leave a match. Never leave the main scene held behind a broken board.
    function unavailable(error) {
      if (signal.aborted || ui.modal !== modal) return;
      modal.leaveArena();
      modal.locked = false;
      modal.sportsRound = false;
      ui.el.modalClose.classList.remove('hidden');
      pane.replaceChildren();
      const again = doc.createElement('button');
      again.type = 'button';
      again.textContent = 'Board unavailable · Return to games';
      again.onclick = leave;
      pane.append(again);
      globalThis.reportError?.(error);
    }
    // Reuse the world's one WebGL context. The 640×410 target, input
    // transform and fixed physics steps remain the same in either view.
    const view=ui.game.camera?.view3d;
    let models=null;
    if(view?.portrait) {
      const layer=doc.createElement('canvas');
      layer.width=canvas.width;layer.height=canvas.height;
      const picture=layer.getContext('2d');
      if(picture)models=(id,data)=>{
        if(view!==ui.game.camera?.view3d||!view.portrait?.(picture,{subject:{type:'sport',id,...data}}))return false;
        ctx.drawImage(layer,0,0,640,410);
        return true;
      };
    }
    let game;
    try {
      game = rules.createGame({ ctx, models, controls, finish, announce, signal, seed, reducedMotion: motionOff(ui.game, true) });
    } catch (error) { return unavailable(error); }
    function paint() {
      ctx.save();
      game.draw();
      ctx.restore();
    }
    function advance(now) {
      frame = null;
      if (!current() || paused) return;
      if (doc.hidden || ui.game.backgroundProgress) return pause();
      if (last != null) pending += Math.min(50, Math.max(0, now - last)) / 1000;
      last = now;
      try {
        while (pending >= 1 / 120 && current()) {
          game.update(1 / 120);
          pending -= 1 / 120;
        }
        if (!current()) return;
        paint();
      } catch (error) { return unavailable(error); }
      frame = requestGameFrame(advance);
    }
    function focusSurface() { canvas.focus({ preventScroll: true }); }
    function pause() {
      if (paused || !current()) return;
      paused = true;
      clear();
      game.pointer('cancel', 0, 0);
      for (const code of held) game.key(code, false);
      held.clear();
      rest.hidden = false;
      panel.inert = canvas.inert = true;
      resume.focus({ preventScroll: true });
    }
    resume.onclick = () => {
      if (!paused || !current() || doc.hidden || ui.game.backgroundProgress) return;
      rest.hidden = true;
      panel.inert = canvas.inert = false;
      paused = false;
      last = null;
      focusSurface();
      frame = requestGameFrame(advance);
    };
    pane.querySelector('[data-quit]').onclick = leave;
    pane.querySelector('[data-pause]').onclick = pause;
    window.addEventListener('blur', pause, { signal });
    doc.addEventListener('visibilitychange', () => { if (doc.hidden) pause(); }, { signal });
    function key(e) {
      if (!current() || e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
      const down = e.type === 'keydown', code = e.code;
      if (code === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        if (down && !e.repeat) paused ? resume.click() : pause();
        return;
      }
      if (paused || !/^(Arrow(Left|Right|Up|Down)|Key[ASDWLJX]|Space|Enter)$/.test(code)) return;
      if (down && (code === 'Space' || code === 'Enter') && e.target.closest?.('button')) return;
      if (!down && !held.has(code)) return;
      e.preventDefault();
      e.stopPropagation();
      if (e.repeat) return;
      if (down) held.add(code);
      else held.delete(code);
      game.key(code, down);
    }
    for (const type of ['keydown', 'keyup']) window.addEventListener(type, key, { signal, capture: true });
    // Return focus to the board after a mouse/touch control, preserving
    // ordinary Enter activation when someone tabs to an accessible button.
    controls.addEventListener('click', e => { if (e.detail) focusSurface(); }, { signal });
    for (const type of ['down', 'move', 'up', 'cancel']) {
      canvas.addEventListener('pointer' + type, e => {
        if (!current() || paused || (type === 'down' && e.button !== 0)) return;
        if (type === 'down') {
          focusSurface();
          canvas.setPointerCapture(e.pointerId);
        }
        const bounds = canvas.getBoundingClientRect();
        if (!bounds.width || !bounds.height) return;
        e.preventDefault();
        game.pointer(type, (e.clientX - bounds.left) * 640 / bounds.width, (e.clientY - bounds.top) * 410 / bounds.height);
      }, { signal });
    }
    canvas.addEventListener('contextmenu', e => e.preventDefault(), { signal });
    try { paint(); } catch (error) { return unavailable(error); }
    focusSurface();
    frame = requestGameFrame(advance);
  }, { locked: true });
}
