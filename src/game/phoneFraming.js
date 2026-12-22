import { smoothDamp } from '../engine/camera.js';
import { creatureBarY, creatureFoot, worldCreatureScale } from '../render/creatureanim.js';
import { relV } from '../render/projection.js';

// Leave room between the top strips and the two thumb controls. Far targets
// can use the margins, but never grow the phone's terrain pass without bound.
const MIN_ZOOM = .78, HOLD_MS = 950;
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));

function visibleFoe(n, p) {
  return n?.alive && n.attackable && !n.ally && !n.temporaryAlly
    && Math.max(Math.abs(n.x - p.x), Math.abs(n.y - p.y)) <= 12;
}

function threatened(game, foe) {
  if (foe?.mech?.type === 'cast' || foe?.windup > 0 && foe.def?.boss) return true;
  const p = game.player;
  for (const h of game.hazards || []) {
    if (h.npc?.alive && (h.npc === foe || Math.max(Math.abs(p.x - h.cx), Math.abs(p.y - h.cy)) <= h.r + 3)) return true;
  }
  return false;
}

// Each offset is relative to the player's actual position. Retargeting
// changes the composition, never the speed of the underlying camera follow.
export class PhoneFraming {
  constructor() {
    this.x = this.y = this.holdUntil = 0;
    this.xSt = { v: 0 };
    this.ySt = { v: 0 };
    this.point = {};
    this.widest = Infinity;
  }

  update(game, cine, playerCentre, zoom, dt) {
    const p = game.player, camera = game.camera;
    // A deliberate selection should take priority even while auto combat has a
    // different enemy. Never let an unselected monster in a crowd steer us.
    const pick = game.worldSelection?.kind === 'npc' && game.worldSelection.ref;
    const foe = visibleFoe(pick, p) ? pick : visibleFoe(p.target, p) ? p.target
      : cine.intro?.npc || (visibleFoe(cine.engagedBoss, p) ? cine.engagedBoss : null);
    const boss = foe?.def?.boss || foe?.worldBoss || foe?.def?.worldBoss;
    const danger = threatened(game, foe);
    // Keep the grand arrival's breathing motion. The ordinary fight push
    // is gentler here because the traveller is already slightly closer.
    // Keep a computer's ordinary walking zoom. Only phones need the
    // permanent close-up to make small characters easier to tap.
    zoom = danger ? .86 : boss ? .92 : game.computerControls ? zoom : 1.08 * Math.min(zoom, 1.03);
    let x = 0, y = 0;
    if (foe) {
      const point = foe.renderCenter(this.point);
      const dx = point.x - playerCentre.x, dy = point.y - playerCentre.y;
      const size = worldCreatureScale(foe.def);
      const left = Math.min(-20, dx - 20 * size), right = Math.max(20, dx + 20 * size);
      const top = Math.min(-34, dy + creatureBarY(foe.def, size));
      const bottom = Math.max(18, dy + creatureFoot(foe.def, size));
      // Work in the unzoomed view so easing this frame never feeds back
      // into the next one. The near and far edges differ in the depth view.
      const w = camera.screenW / camera.baseZoom, h = camera.screenH / camera.baseZoom;
      const pj = camera.proj();
      const up = h * (pj ? -relV(pj, pj.vh * .17) / pj.vh : .33);
      const down = h * (pj ? relV(pj, pj.vh * .82) / pj.vh : .32);
      const side = w * (pj ? .31 : .34);
      zoom = Math.max(MIN_ZOOM, Math.min(zoom, 2 * side / (right - left), (up + down) / (bottom - top)));
      // Keep the player near centre for close combat. For a long shot,
      // share the available space and protect the caster's side if cramped.
      const bias = cine.intro?.npc === foe ? .46 : game.autoBattle && foe !== pick ? .18 : .34;
      const half = side / zoom;
      x = clamp(dx * bias, right - half, left + half);
      y = clamp(dy * bias + (down - up) * .1, bottom - down / zoom, top + up / zoom);
      x = clamp(x, 20 - half, half - 20);
      y = clamp(y, 18 - down / zoom, up / zoom - 34);
      // Correct just the difference. With no enemy, the existing stick
      // look-ahead and fast reversal stay responsive without a second lag.
      x -= cine.focus.x - playerCentre.x;
      y -= cine.focus.y - playerCentre.y;
    }
    // A briefly lost target, a spent hazard or a fresh enemy at a different
    // range should not make the camera pulse between attacks.
    if (zoom <= this.widest || cine.now >= this.holdUntil) {
      this.widest = zoom;
      this.holdUntil = cine.now + HOLD_MS;
    }
    this.x = smoothDamp(this.x, x, this.xSt, 225, dt);
    this.y = smoothDamp(this.y, y, this.ySt, 225, dt);
    cine.focus.x += this.x;
    cine.focus.y += this.y;
    return this.widest;
  }
}
