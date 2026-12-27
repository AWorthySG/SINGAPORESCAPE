import { Character, onGround } from './character.js';
import { uid } from '../core/utils.js';
import { TILE, TICK_MS } from '../config.js';

// Free movement, MOBA style: the player glides anywhere rather than hopping
// tile to tile. fx/fy is the true position in tile units (a tile's centre is
// its whole-number coordinate); x/y stay the whole tile underfoot, so combat,
// gathering, saves and everything else that thinks in tiles is unchanged.
const BODY = 0.3;        // half-width of the player's footprint, in tiles
const LOOKAHEAD = 6;     // how many waypoints ahead a route may cut straight to

// Joystick response. Pushes below STICK_DEAD are ignored (a resting thumb
// wobbles); past it the push is rescaled from 0, so speed ramps up smoothly
// from a slow walk instead of jumping, and reaches full speed at about two
// thirds of the way to the rim, so a thumb never has to hunt for the edge.
export const STICK_DEAD = 0.12;
/** Speed factor (0..1) for a stick pushed `m` of the way to its rim. */
export function stickSpeed(m) {
  if (!(m >= STICK_DEAD)) return 0;
  // Short pushes allow precise positioning near a bank or gathering spot.
  // Blend up to the same run speed before the thumb reaches the rim.
  const t = Math.min(1, (m - STICK_DEAD) / ((1 - STICK_DEAD) * .6));
  return .22 + .78 * t * (2 - t);
}

// Ease just the first 48 ms of a hard thumb push. Never delay a turn,
// a slowdown or a stop. Keyboard and controller movement stay immediate.
export function thumbSpeed(previous, requested, dt) {
  return Math.min(requested, (previous ?? .4) + dt / 80);
}

// The player. Holds combat/action state; skills, inventory and equipment live
// on the Game so the UI and save system can reach them directly.
export class Player extends Character {
  constructor(x, y) {
    super(x, y);
    this.entityId = uid();
    this.name = 'A-Worthling';
    // Quicker on their feet than the old 1 tile / 0.6s: walk ~0.42s a tile,
    // run ~0.17s a tile.
    this.stepMul = 0.7;
    this.runMul = 0.4;
    this.hp = 10;
    this.alive = true;

    this.target = null;        // NPC being attacked
    this.attackCooldown = 0;   // time until next swing, in weapon-speed units of 300ms
    this.attackSerial = 0;     // renderer: a new attack can start between two frame samples
    this.swingAim = null;      // its direction and target until the rendered contact
    this.action = null;        // pending interaction (resolved on arrival / each tick)

    // There are no combat stances any more (see STYLES in combat.js); these
    // stay so older saves and callers still find a value.
    this.style = 'balanced';
    this.rangedStyle = 'balanced';
    this.danceStyle = 'balanced';
    this.spell = 'wind_strike';    // selected combat spell
    this.spellAuto = false;        // true: auto battle picks the element for each target
    this.ward = 0;                 // a Priest's Grace ward: life it soaks off your next blows (classelements.js)
    this.wardUntil = 0;            // ...until this tick, unless topped up
    this.wrath = 0;                // damage taken since the last Wrath cast (a Zealot's Retribution)
    this.autoRetaliate = true;
    this.combatLock = true; // local, in-range follow-up after a manual engagement
    this.targetPriority = 'nearest';
    this.respawnTimer = 0;

    this.fx = x; this.fy = y;
    this._lx = x; this._ly = y;   // the tile last set here; any other change is a teleport
    this.vehicleRide = null;     // class passive, restored from the job on load
    this.stick = null;            // the held joystick direction {x, y}, or null
    this.quickStep = null;        // one short directed dodge, never persisted
    this.stepReadyAt = 0;
    this.walkable = () => true;   // set by the Game: can stand on a tile from a given origin
  }

  /** Top speed in tiles per millisecond (the old step times, as a speed). */
  speed() { return (this.vehicleRide?.speed ?? 1) / (TICK_MS * this.stepMul * (this.running ? this.runMul : 1)); }

  setPath(path, running = false) {
    this.quickStep = null;
    this.path = path ? [...path] : [];
    this.running = running;
    this.moving = this.path.length > 0;
  }

  // Stopping is immediate: there's no step to finish.
  stop() { this.quickStep = null; this.path = []; this.moving = false; }
  stopNow() { this.stop(); this.tx = this.x; this.ty = this.y; }
  reverseStep() { this.path = []; }
  stepTile() { return { x: this.x, y: this.y }; }

  renderCenter() { return onGround({ x: this.fx * TILE + TILE / 2, y: this.fy * TILE + TILE / 2 }); }

  _rawOffset(out) {
    // Player attacks already shift weight on the clip's contact clock.
    // A second, shorter lunge here slides the feet during the wind-up.
    // Keep the shared knockback and any swing without a player pose.
    return super._rawOffset(out, this.moving || this.stick || this.swingAim ? 0 : 1);
  }

  /** Is the footprint centred at (cx, cy) clear of walls, water and objects? */
  _free(cx, cy, fromX = this.x, fromY = this.y) {
    const left = Math.round(cx - BODY), right = Math.round(cx + BODY);
    const top = Math.round(cy - BODY), bottom = Math.round(cy + BODY);
    return this.walkable(left, top, fromX, fromY)
      && (top === bottom || this.walkable(left, bottom, fromX, fromY))
      && (left === right || (this.walkable(right, top, fromX, fromY)
        && (top === bottom || this.walkable(right, bottom, fromX, fromY))));
  }

  /** Can the footprint travel in a straight line from a to b? */
  _clear(ax, ay, bx, by) {
    const d = Math.hypot(bx - ax, by - ay), n = Math.ceil(d / 0.2);
    const avoid = this.action?.avoidTile;
    let fromX = Math.round(ax), fromY = Math.round(ay);
    for (let i = 1; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      // Check every ledge from the tile the player would actually enter it from.
      if (!this._free(x, y, fromX, fromY)) return false;
      const tx = Math.round(x), ty = Math.round(y);
      // An open shortcut can still cut inside a monster's reach.
      if (avoid && (tx !== fromX || ty !== fromY) && avoid(tx, ty)) return false;
      fromX = tx; fromY = ty;
    }
    return true;
  }

  /** Move by (dx, dy), sliding along anything in the way. Returns the distance moved. */
  _slide(dx, dy) {
    const x0 = this.fx, y0 = this.fy;
    // At an oblique camera angle even a straight push can have a tiny
    // cross-axis component. Try the dominant axis first so a corner assist
    // can replace that component without applying two sideways steps.
    if (Math.abs(dx) >= Math.abs(dy)) {
      if (dx && this._free(x0 + dx, y0)) this.fx += dx;
      else if (dx) this._nudge('y', dx, dy);
      if (dy && this.fy === y0 && this._free(this.fx, y0 + dy)) this.fy += dy;
    } else {
      if (this._free(x0, y0 + dy)) this.fy += dy;
      else this._nudge('x', dy, dx);
      if (dx && this.fx === x0 && this._free(x0 + dx, this.fy)) this.fx += dx;
    }
    return Math.hypot(this.fx - x0, this.fy - y0);
  }

  /** Blocked head-on near a corner: ease sideways round it rather than sticking.
   *  `side` is the axis to ease along; `along` the blocked move, `across` the other. */
  _nudge(side, along, across) {
    if (Math.abs(across) > Math.abs(along) * 0.5) return;    // already sliding: let it
    const step = Math.abs(along);
    for (const off of [0.12, 0.24, 0.36, 0.48]) {
      for (const sgn of Math.abs(across) > step * .08 ? [Math.sign(across)] : [1, -1]) {
        const o = off * sgn;
        const ok = side === 'y'
          ? this._free(this.fx + along, this.fy + o) && this._free(this.fx, this.fy + o)
          : this._free(this.fx + o, this.fy + along) && this._free(this.fx + o, this.fy);
        if (!ok) continue;
        const m = Math.min(step, Math.abs(o)) * Math.sign(o);
        if (side === 'y' ? !this._free(this.fx, this.fy + m) : !this._free(this.fx + m, this.fy)) continue;
        if (side === 'y') this.fy += m; else this.fx += m;
        return;
      }
    }
  }

  _face(dx, dy) {
    const d = Math.hypot(dx, dy);
    if (!d) return;
    // Mostly up or down keeps the side you were facing, as tile steps did.
    this.facing = { dx: Math.abs(dx) > d * 0.35 ? Math.sign(dx) : 0, dy: Math.abs(dy) > d * 0.35 ? Math.sign(dy) : 0 };
    this.noteFacing();
  }

  update(dt) {
    this._tickTimers(dt, false);
    // Placed somewhere new by the game (teleport, respawn, load): jump there.
    const placed = this.x !== this._lx || this.y !== this._ly;
    if (placed) { this.quickStep = null; this.fx = this.x; this.fy = this.y; }
    const budget = this.speed() * dt;
    const fromX = this.fx, fromY = this.fy, stepping = this.quickStep;
    let moved = 0;
    if (this.quickStep) {
      const step = this.quickStep;
      const d = Math.min(step.remaining, dt * step.speed);
      const x = this.fx + d * step.x, y = this.fy + d * step.y;
      // A door could close or a new obstruction appear after release.
      if (!this._clear(this.fx, this.fy, x, y)) this.quickStep = null;
      else {
        this._face(step.x, step.y);
        this.fx = x; this.fy = y; moved = d;
        step.remaining -= d;
        if (step.remaining <= 1e-6) this.quickStep = null;
      }
    } else if (this.stick) {
      // Joystick: full speed past a moderate push, slower for a gentle one.
      const m = Math.hypot(this.stick.x, this.stick.y);
      let speed = stickSpeed(m);
      if (this.stick.touch) speed = this.stick.speed = thumbSpeed(this.stick.speed, speed, dt);
      const k = budget * speed / (m || 1);
      const dx = this.stick.x * k, dy = this.stick.y * k;
      this._face(dx, dy);
      // Very fast movement (Agility has no cap) is taken in small steps so it
      // can never jump through a wall in one frame.
      const n = Math.min(4000, Math.max(1, Math.ceil(Math.hypot(dx, dy) / 0.4)));
      for (let i = 0; i < n; i++) moved += this._slide(dx / n, dy / n);
      this.path = [];
    } else if (this.path.length) {
      moved = this._follow(budget);
    }
    this.moving = moved > 1e-6 || this.path.length > 0;
    // A camera can face any bearing. Retain continuous movement for the
    // model while keeping the eight-way combat and interaction rules.
    const mx = this.fx - fromX, my = this.fy - fromY;
    if (placed || stepping) this.travelFace = null;
    else if (moved > 1e-6 && (mx || my)) {
      this.travelYaw = Math.atan2(mx, my);
      this.travelFace = this.facing;
    }
    // Show a step on the frame that actually moved. A stick pressed into a
    // wall still leaves the feet planted. Give the return to rest more time.
    const stride = this.moving ? (this.stick && budget > 0 ? .5 + .5 * Math.min(1, moved / budget) : 1) : 0;
    if (this.animMove !== stride) {
      this.animMove += (stride - this.animMove) * (1 - Math.exp(-dt / (stride ? 38 : 75)));
      if (Math.abs(this.animMove - stride) < 1e-6) this.animMove = stride;
    }
    this.walkPhase += moved;   // one footstep per tile of ground covered
    // Keep the tile underfoot (and the tile "being stepped to") current.
    const tx = Math.round(this.fx), ty = Math.round(this.fy);
    if (this.walkable(tx, ty)) { this.x = this.tx = tx; this.y = this.ty = ty; }
    // Do not award tiles for dodges, external warps or a path's corner
    // correction. A very long frame can earn just its actual landing tile.
    if (this.onWalkTile && !stepping && !placed && moved > 0 && (this.x !== this._lx || this.y !== this._ly)
      && Math.hypot(this.fx - fromX, this.fy - fromY) <= moved + 1e-5) this.onWalkTile();
    this._lx = this.x; this._ly = this.y;
  }

  /** Walk a route, cutting straight to the furthest waypoint in clear view
   *  instead of zigzagging tile by tile. */
  _follow(budget) {
    let moved = 0, guard = 0;
    while (budget > 1e-6 && this.path.length && guard++ < 4000) {   // fast movers cover many tiles a frame
      for (let i = Math.min(this.path.length - 1, LOOKAHEAD); i > 0; i--) {
        if (this._clear(this.fx, this.fy, this.path[i].x, this.path[i].y)) { this.path.splice(0, i); break; }
      }
      const t = this.path[0];
      const dx = t.x - this.fx, dy = t.y - this.fy, d = Math.hypot(dx, dy);
      this._face(dx, dy);
      if (d <= budget) {
        if (this.vehicleRide && !this._clear(this.fx, this.fy, t.x, t.y)) { this.stop(); break; }
        if (this._free(t.x, t.y)) { this.fx = t.x; this.fy = t.y; }
        this.path.shift(); budget -= d; moved += d;
        continue;
      }
      // Taken in small steps, as the joystick is: one long frame (a slow phone,
      // a tab coming back) slid a whole tile along x and then along y, so a
      // diagonal that is clear could still bump a wall on each axis and stick.
      const n = Math.min(4000, Math.ceil(budget / 0.2));
      let got = 0;
      for (let i = 0; i < n; i++) got += this._slide(dx / d * budget / n, dy / d * budget / n);
      moved += got;
      // Wedged on a corner (we started off-centre): head for the middle of our tile first.
      if (got < budget * 0.2) {
        const cx = Math.round(this.fx), cy = Math.round(this.fy);
        if ((cx !== t.x || cy !== t.y) && Math.hypot(cx - this.fx, cy - this.fy) > 0.02) this.path.unshift({ x: cx, y: cy });
        else if (this.vehicleRide) this.stop(); // a fast vehicle still respects blocked corners
        else { this.fx = t.x; this.fy = t.y; this.path.shift(); }
      }
      budget = 0;
    }
    return moved;
  }

  setAction(action) {
    this.action = action;
    this.target = action && action.type === 'attack' ? action.npc : null;
  }

  clearAction() {
    this.action = null;
    this.target = null;
  }

  takeDamage(dmg) {
    dmg = this.soakWard(dmg);
    const before = this.hp;
    this.hp = Math.max(0, this.hp - dmg);
    this.lastHealthLost = before - this.hp;
    this.wrath += before - this.hp;   // stored for a Zealot's next Wrath
    return this.hp;
  }

  /** A Grace ward soaks what it can of a blow: returns what gets through. */
  soakWard(dmg) {
    if (!(this.ward > 0) || !(dmg > 0)) return dmg;
    const soak = Math.min(this.ward, dmg);
    this.ward -= soak;
    return dmg - soak;
  }

  heal(amount, maxHp) {
    this.hp = Math.min(maxHp, this.hp + amount);
  }
}
