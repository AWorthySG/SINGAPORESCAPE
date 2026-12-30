// Renderer-only choices. The game keeps each impact, its timing, damage,
// journal record and combat feedback even when two labels share a badge.
import { projectFlat } from './projection.js';

const colours = new Map();
function sparkColour(css) {
  if (colours.has(css)) return colours.get(css);
  if (typeof css !== 'string' || !/^#[0-9a-f]{6}$/i.test(css)) return null;
  const n = parseInt(css.slice(1), 16);
  const rgb = [n >> 16, (n >> 8) & 255, n & 255];
  if (colours.size >= 128) colours.clear();
  colours.set(css, rgb);
  return rgb;
}

export function combatPressure(game, crowded) {
  if (game.photoMode || !(game.player.target || game.hazards?.length || game.player.hurt > 0 ||
      game.player.action?.type === 'attack' || game.player.action?.type === 'siege' || game.townRaid?.pillage && crowded)) return false;
  return crowded || game.hazards?.length >= 3 || game.effects?.length >= 12 ||
    game.particles?.length >= 40 || game.cfx?.live > 42 || game.heatLevel >= 2 || game.autoRenderStep >= 2;
}

export class CombatClarity {
  constructor() {
    this.picks = [];
    this.point = {};
    this.bounds = {};
    this.rows = [];
    this.copies = [];
    this.last = new Map();
    this.previous = [[], []];
    this.small = [];
    this.priority = [];
    this.hero = [];
  }

  // Keep the newest sparks around the player and current foe first. Reserve
  // the remaining slots for distant effects and dust, in source order.
  select(particles, limit, now, game, ox, oy, width, height) {
    const list = this.picks;
    list.length = 0;
    const hero = game.player.renderCenter();
    const foe = (game.player.target || game.worldSelection?.ref)?.renderCenter?.();
    for (let tier = 0; tier < 3 && list.length < limit; tier++) {
      for (let i = particles.length - 1; i >= 0 && list.length < limit; i--) {
        const p = particles[i];
        if (p._showAt > now || p.x < ox - 36 || p.x > ox + width + 36 || p.y < oy - 36 || p.y > oy + height + 36) continue;
        const near = (Math.abs(p.x - hero.x) < 48 && Math.abs(p.y - hero.y) < 48) ||
          (foe && Math.abs(p.x - foe.x) < 48 && Math.abs(p.y - foe.y) < 48);
        if (tier === (p._impactSpark && near ? 0 : p._impactSpark ? 1 : 2)) list.push(p);
      }
    }
    return list.reverse();
  }

  // Plain additive sparks compose in any order with one another. Keep the
  // authored leaf, ore and dust pictures in their own usual Canvas pass.
  sparks(batch, ctx, particles, first, now, ox, oy, width, height, pj) {
    const n = particles.length - first;
    if (n < 16 || !batch?.prepare(n, pj?.vw ?? width, pj?.vh ?? height)) return false;
    const rect = this.bounds;
    rect.x0 = pj?.vw ?? width; rect.y0 = pj?.vh ?? height;
    rect.x1 = rect.y1 = 0;
    for (let i = first; i < particles.length; i++) {
      const p = particles[i];
      if (!p._impactSpark || !p.add || p.art || p._showAt > now) continue;
      const rgb = sparkColour(p.color);
      if (!rgb) return false;
      let x = p.x - ox, y = p.y - oy, r = p.size;
      if (pj) {
        const pt = projectFlat(pj, x, y, this.point);
        x = pt.x; y = pt.y; r *= pt.s;
      }
      if (x < -r || y < -r || x > (pj?.vw ?? width) + r || y > (pj?.vh ?? height) + r) continue;
      rect.x0 = Math.min(rect.x0, x - r); rect.y0 = Math.min(rect.y0, y - r);
      rect.x1 = Math.max(rect.x1, x + r); rect.y1 = Math.max(rect.y1, y + r);
      batch.mark(x, y, r, 0, 0, r, 0, rgb, Math.min(1, Math.max(0, p.life / p.maxLife)));
    }
    return batch.n >= 16 && batch.paint(ctx, pj?.vw ?? width, pj?.vh ?? height, true, rect);
  }

  // Group compatible, contemporaneous hits on the same side of the same
  // target. Distinct damage sources, warnings, and hits taken stay separate.
  labels(game, now) {
    const { rows, copies, small, priority, hero, last, previous } = this;
    rows.length = small.length = priority.length = hero.length = 0;
    let count = 0;
    for (const e of game.effects) {
      if (e.type !== 'hitsplat' || e._showAt > now || e.life <= 0) continue;
      if (e.entity === game.player) { hero.push(e); continue; }
      const list = e.entity === game.player.target || e.entity === game.worldSelection?.ref || e.entity?.def?.boss ? priority : small;
      if (e.text || e.below || e.gatherNotice || e.weak || e.secondary || !(e.dmg > 0)) { list.push(e); continue; }
      // A large area attack has many targets. Visit only this enemy's
      // compatible candidates, newest first, keeping the same paint order.
      const links = previous[list === small ? 0 : 1];
      const head = last.get(e.entity) ?? -1;
      let index = -1;
      for (let i = head; i >= 0; i = links[i]) {
        const p = list[i];
        if (p.instant === e.instant && p.aoe === e.aoe && p.crit === e.crit && p.critX === e.critX && p.tint === e.tint &&
            Math.sign(p.fan) === Math.sign(e.fan) && Math.abs(p.life - e.life) < 145) { index = i; break; }
      }
      if (index === -1) {
        links[list.length] = head;
        last.set(e.entity, list.length);
        list.push(e);
      } else {
        const p = list[index];
        const copy = Object.assign(copies[count++] ||= {}, e);
        copy.dmg += p.dmg;
        copy.hits = (p.hits || 1) + (e.hits || 1);
        // Preserve the amounts still in flight without retaining the
        // contacts (and their targets) in a scratch row.
        copy._strikes = null;
        copy._heldDmg = (p._heldDmg || 0) + (e._heldDmg || 0);
        copy._heldHits = (p._heldHits || 0) + (e._heldHits || 0);
        list[index] = copy;
      }
    }
    last.clear();
    // No pooled scratch copy keeps a monster alive across area changes.
    for (let i = count; i < copies.length; i++) copies[i].entity = null;
    rows.push(...small, ...priority, ...hero);
    return rows;
  }

  clear() {
    this.last.clear();
    this.picks.length = this.rows.length = this.small.length = this.priority.length = this.hero.length = 0;
    for (const copy of this.copies) copy.entity = null;
  }
}
