export const clamp = (n, low, high) => Math.min(high, Math.max(low, n));
const dot = (a,x,y,z) => a[0]*x + a[1]*y + a[2]*z;

// Share the camera basis between the shader, pointer rays and locomotion.
export class Camera {
  constructor() { this.reset(); }
  reset() {
    this.angle = .14;
    this.tilt = .39;
    this.zoom = 14;
  }
  orbit(dx, dy) {
    this.angle -= dx * .008;
    this.tilt = clamp(this.tilt + dy * .005, .20, 1.23);
  }
  magnify(factor) { this.zoom = clamp(this.zoom * factor, 4.5, 23); }

  follow(player, width, height) {
    this.width = width; this.height = height;
    const s = Math.sin(this.angle), c = Math.cos(this.angle);
    const u = Math.sin(this.tilt), v = Math.cos(this.tilt);
    this.right = [c,0,-s];
    this.up = [-s*u,v,-c*u];
    this.forward = [-s*v,-u,-c*v];
    // Reveal the street ahead without putting the hero under the thumb pad.
    const lead = this.zoom * .14 * v;
    this.focal = Math.min(height * .99, width * 1.25);
    this.eye = [player.x + s*(this.zoom*v-lead), .8 + .072*this.zoom + u*this.zoom, player.z + c*(this.zoom*v-lead)];
  }
  onScreen(x,y,z,point) {
    x-=this.eye[0]; y-=this.eye[1]; z-=this.eye[2];
    const depth=dot(this.forward,x,y,z);
    if (depth<=.1) return null;
    const scale=this.focal/depth;
    const to=point||{};
    to.x=this.width/2+dot(this.right,x,y,z)*scale;
    to.y=this.height/2-dot(this.up,x,y,z)*scale;
    to.scale=scale;
    return to;
  }
  ground(x,y) {
    const a=(x-this.width/2)/this.focal, b=(this.height/2-y)/this.focal;
    const dy=this.forward[1]+b*this.up[1];
    if (dy>=-.01) return null;
    const t=-this.eye[1]/dy;
    return { x:this.eye[0]+t*(this.forward[0]+a*this.right[0]+b*this.up[0]),
      z:this.eye[2]+t*(this.forward[2]+a*this.right[2]+b*this.up[2]) };
  }
  direction(x,z) {
    return {x:x*this.right[0]-z*this.right[2], z:x*this.right[2]+z*this.right[0]};
  }
  // Cut away only the solid actually between the lens and the player.
  obstructs(bounds, player) {
    let near=0, far=1;
    for (const [key,axis,extent] of [['x',0,bounds.w],['z',2,bounds.d]]) {
      const ray=this.eye[axis]-player[key], centre=bounds[key]-player[key], radius=extent*.5+.2;
      if (Math.abs(ray)<1e-6) { if (Math.abs(centre)>radius) return false; continue; }
      const a=(centre-radius)/ray, b=(centre+radius)/ray;
      near=Math.max(near,Math.min(a,b));
      far=Math.min(far,Math.max(a,b));
    }
    return near<=far && .48 + near*(this.eye[1]-(player.y||0)-.48)<bounds.h;
  }
}
