// A suggestion for the renderer only. Never alter movement, route selection,
// costs or access. Short taps and a thumb pressing against a wall are ignored.
export class TravelForecast {
  constructor() {
    this.ahead = [{}, {}];
    this.reset();
  }

  reset() {
    this.at = -Infinity;
    this.count = 0;
    this.nextImage = 0;
    this.dx = this.dy = 0;
  }

  // Path travel has exact tile waypoints. The joystick and keyboard use
  // free movement instead, so sample displacement (including wall slides)
  // at a low cadence. Require a stable heading across successive samples.
  freeWalk(player, world, now, out) {
    out.length = 0;
    if (!player.isMoving || !player.stick || !player.alive) {
      this.at = -Infinity;
      this.count = 0;
      return out;
    }
    const elapsed = now - this.at;
    if (elapsed >= 110) {
      this.count = 0;
      const dx = player.fx - this.x, dy = player.fy - this.y;
      this.x = player.fx; this.y = player.fy; this.at = now;
      const length = Math.hypot(dx, dy);
      if (elapsed > 400 || !(length >= .1 && length < 6)) {
        this.dx = this.dy = 0;
        return out;
      }
      const sustained = (dx * this.dx + dy * this.dy) / length > .86;
      this.dx = dx / length; this.dy = dy / length;
      if (!sustained) return out;
      // Roughly two seconds ahead at the measured walking speed, bounded
      // so a fast character never causes a full district to be fetched.
      const distance = Math.min(20, Math.max(8, Math.round(length * 2200 / elapsed)));
      for (let i = 0; i < this.ahead.length; i++) {
        const p = this.ahead[i], tiles = i ? distance : Math.floor(distance / 2);
        p.x = Math.round(this.x + tiles * this.dx);
        p.y = Math.round(this.y + tiles * this.dy);
        if (!world.inBounds(p.x, p.y)) break;
        this.count++;
      }
    }
    for (let i = 0; i < this.count; i++) out.push(this.ahead[i]);
    return out;
  }
}

// Leave the entire frame for the visible game when it is under pressure.
// A real arrival can still prepare its terrain locally on a slow connection.
export function canPredict(game) {
  return !game.batteryFrameRate && game.desktopDisplay?.power !== 'saver' &&
    !(game.heatLevel >= 2 || game.autoRenderStep >= 2 || game.lowFx) &&
    !globalThis.document?.hidden;
}

export function canStreamArt() {
  const nav = globalThis.navigator;
  const type = nav?.connection?.effectiveType;
  return nav?.onLine !== false && !nav?.connection?.saveData && type !== 'slow-2g' && type !== '2g';
}

// Preview exactly the first planned landing before the end of the walk.
// Both places may be in different districts. Never launch separate fetch
// queues for an entire itinerary.
export function routeLanding(world, preview, now) {
  if (!preview.legs || now >= preview.firstUntil) return preview;
  if (preview.landing !== undefined) return preview.landing || preview;
  const leg = preview.legs.find(step => step.kind !== 'walk');
  let landing;
  if (leg?.kind === 'mrt') landing = world.stations?.find(s => s.name === leg.name);
  else if (leg?.kind === 'ferry') {
    for (const { from, to } of world.ferryLinks || []) {
      for (const side of [from, to]) {
        const destination = world.objectAt(side.x, side.y)?.destination;
        if (destination?.name === leg.name) { landing = destination; break; }
      }
      if (landing) break;
    }
  }
  preview.landing = landing && world.inBounds(landing.x, landing.y) ? landing : null;
  return preview.landing || preview;
}
