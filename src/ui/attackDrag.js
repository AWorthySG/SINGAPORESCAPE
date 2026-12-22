import { clearGameTimer, setGameTimeout } from '../core/loop-controller.js';
import { bindAimGesture } from './skillAim.js';

const HOLD_MS = 300;

export function bindAttackDrag(ui, doc) {
  const btn = doc.getElementById('attack-btn');
  if (!btn) return;
  const game = ui.game;
  btn.setAttribute('aria-description', 'Tap to attack. Hold to chase. Drag towards an enemy to lock on. Slide back to cancel.');
  btn.addEventListener('contextmenu', e => e.preventDefault());
  bindAimGesture(ui, btn, doc, {
    beginHold(press, playable) {
      const bounds = game.input?.canvas?.getBoundingClientRect?.();
      press.left = bounds?.left ?? 0;
      press.top = bounds?.top ?? 0;
      btn.classList.add('held');
      // Leave time to start a drag without swinging at the nearest enemy.
      const timer = setGameTimeout(() => {
        if (!playable()) return;
        press.held = true;
        game.attackHeld = true;
        game.attackNearest();
      }, HOLD_MS);
      return () => {
        clearGameTimer(timer);
        btn.classList.remove('held');
        if (press.held) game.releaseAttack();
      };
    },
    preview(press, lifting) {
      const { x, y, dx, dy, width, height, left, top, last } = press;
      if (press.cancel && last?.aim) return last.aim;
      const steady = last && Math.hypot(dx - last.dx, dy - last.dy) < 2;
      const follow = steady ? last.foe : null;
      const aim = game.previewAttack({ x, y, dx, dy, width, height, left, top, follow }, last?.foe);
      // Honour a deliberate final flick. A stationary release must never
      // lock a replacement that slipped under the ring since the last frame.
      if (lifting && steady && last.aim?.foe !== aim?.foe) return null;
      press.last = { dx: steady ? last.dx : dx, dy: steady ? last.dy : dy, aim, foe: follow || aim?.foe };
      return aim;
    },
    release(press, aim) {
      if (press?.dragged) {
        if (aim?.foe && !aim.invalid) game.lockAttack(aim);
      } else if (!press?.held) game.attackNearest();
    },
  });
}

