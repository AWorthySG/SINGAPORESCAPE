// Retain a few tiles on either side of the camera. The world index sorts
// objects into authored draw order, which only needs doing when we leave
// this window. State such as building damage or regrowth stays on the live
// objects. Callers own their output arrays and may append decorations.
const PAD = 6;

export class ObjectWindow {
  constructor() {
    this.near = [];
  }

  objectsIn(world, x0, y0, x1, y1, out) {
    const { objects, _objRev: rev } = world;
    if (rev == null || !objects) {
      this.world = this.source = null;
      this.near.length = 0;
      return world.objectsIn(x0, y0, x1, y1, out);
    }
    const refresh = this.source !== objects || this.rev !== rev || this.length !== objects.length ||
      this.world !== world || x0 < this.left || y0 < this.top || x1 > this.right || y1 > this.bottom ||
      this.right - this.left > x1 - x0 + 4 * PAD || this.bottom - this.top > y1 - y0 + 4 * PAD;
    if (refresh) {
      this.left = x0 - PAD; this.top = y0 - PAD;
      this.right = x1 + PAD; this.bottom = y1 + PAD;
      this.near = world.objectsIn(this.left, this.top, this.right, this.bottom, this.near);
      this.world = world; this.source = objects; this.rev = rev; this.length = objects.length;
    } else if (this.out === out && out.length >= this.count && x0 === this.x0 && x1 === this.x1 &&
        y0 === this.y0 && y1 === this.y1) {
      out.length = this.count;
      return out;
    }
    out.length = 0;
    for (const o of this.near) {
      if (o.x >= x0 && o.x <= x1 && o.y >= y0 && o.y <= y1) out.push(o);
    }
    this.x0 = x0; this.y0 = y0; this.x1 = x1; this.y1 = y1;
    this.out = out; this.count = out.length;
    return out;
  }
}
