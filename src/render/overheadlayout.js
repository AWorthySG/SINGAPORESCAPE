import { rowTransform } from './projection.js';

const MARGIN = 2;

/** Shared screen-space reservations for things drawn at different world rows. */
export class OverheadLayout {
  constructor() {
    this.boxes = [];
    this.row = {};
  }

  begin(projection, width, height, zoom, hud) {
    this.projection = projection;
    this.width = projection?.vw ?? width;
    this.height = projection?.vh ?? height;
    this.zoom = zoom || 1;
    this.hud = hud;
    this.count = 0;
    this.row.a = this.row.d = 1;
    this.row.e = this.row.f = 0;
  }

  at(y) {
    if (this.projection) rowTransform(this.projection, y, 0, this.row);
    return this.row;
  }

  reserve(x, y, halfWidth, halfHeight) {
    const { a, d, e, f } = this.row;
    const box = this.boxes[this.count] ||= {};
    box.x = x * a + e;
    box.y = y * d + f;
    box.hw = halfWidth * a;
    box.hh = halfHeight * d;
    this.count++;
  }

  blocked(x, y, halfWidth, halfHeight, checkEdges = false) {
    const { a, d, e, f } = this.row;
    const sx = x * a + e, sy = y * d + f, hw = halfWidth * a, hh = halfHeight * d;
    if (checkEdges && (sx - hw < MARGIN || sx + hw > this.width - MARGIN || sy - hh < MARGIN || sy + hh > this.height - MARGIN)) return true;
    for (let i = 0; i < this.count; i++) {
      const box = this.boxes[i];
      if (Math.abs(box.x - sx) < box.hw + hw && Math.abs(box.y - sy) < box.hh + hh) return true;
    }
    if (this.hud?.length) {
      const left = (sx - hw) * this.zoom, right = (sx + hw) * this.zoom;
      const top = (sy - hh) * this.zoom, bottom = (sy + hh) * this.zoom;
      for (const box of this.hud) {
        if (box.left < right && box.right > left && box.top < bottom && box.bottom > top) return true;
      }
    }
    return false;
  }
}
