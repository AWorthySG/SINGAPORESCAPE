// Protect both ends of a conversation or a battle. Never relocate a tree,
// change its interaction area, or move the building being attacked.
// A resident can finish a walk just in front of the hero as a chapter
// starts. Use the projected feet and depth at this camera angle. Scale is
// pixels per tile, so the same clearance works in both orientations.
function crossesActor(point, size, actor) {
  if (!actor || point.scale < actor.scale) return false;
  const span = point.scale * size;
  return Math.abs(point.x - actor.x) < .47 * (span + actor.scale)
    && point.y > actor.y - .4 * actor.scale && point.y < actor.y + 1.35 * span;
}

export function storyBystander(row, speaker, heroPoint, speakerPoint) {
  const {n, pt, scale} = row;
  if (n === speaker || n.attackable || n.ally || n.target || n.windup || !n.alive) return false;
  return crossesActor(pt, scale, heroPoint) || crossesActor(pt, scale, speakerPoint);
}

function aperture(view,loc,height,radius) {
  if(!loc)return null;
  const {x,z}=loc,y=loc.y+height;
  const point=view.onScreen(x,y,z);
  if(!view.inFrame(point,radius))return null;
  const depth=view.focal/point.scale;
  return {x:point.x,y:point.y,radius:Math.max(14,radius*point.scale),invDepth:1/(depth+.114),
    depth,X:x,Y:y,Z:z,span:radius};
}
function inside(a,x,y){
  if(!a)return false;
  const dx=a.x-x,dy=a.y-y;
  return dx*dx+dy*dy<a.radius*a.radius*.636;
}
// Conservative cylinder expanded to the sight cone, then per-fragment
// cutout. Trigger the broad phase outside the feather so an orbit never
// pops between a whole building and an open window.
function overlaps(v,a,x,z,y,w,h,d){
  if(!a)return 0;
  const dx=x-a.X,dz=z-a.Z,dy=y+h*.5-a.Y;
  const along=dx*v.forward[0]+dy*v.forward[1]+dz*v.forward[2];
  const r=Math.hypot(w,d,h)*.5;
  const extent=.5*(Math.abs(v.forward[0])*w+Math.abs(v.forward[1])*h+Math.abs(v.forward[2])*d);
  if(along>extent+.12||along+extent<-a.depth)return 0;
  const side=dx*v.right[0]+dz*v.right[2];
  const rise=dx*v.up[0]+dy*v.up[1]+dz*v.up[2];
  const reach=r+a.span*1.18;
  return side*side+rise*rise<reach*reach?1:0;
}
export class Sightline {
  constructor(){
    this.cover=new Map();
  }
  frame(scene){
    const {game,view,heroPos:p,locations,speaker}=scene;
    this.cover.clear();
    this.lead=this.other=null;
    if(!view.clearSight)return;
    if(game.player.alive)this.lead=aperture(view,p,p.life+(p.vehicle?.87:.743),p.vehicle?1.79:1.303);
    if(game.photoMode)return;
    const target=speaker||game.aim?.foe||game.player.target||game.worldSelection?.ref;
    if(!target||target===game.player||target.siegeBuilding||!target.alive)return;
    const actor=locations.get(target);
    if(actor)this.other=aperture(view,actor,actor.h*.497,Math.max(.72,Math.min(2.6,Math.max(actor.w,actor.h)*.856)));
  }
  mask(view,o,x,y,z,w,h,d){
    if(h<.612||!this.lead&&!this.other)return 0;
    const mask=overlaps(view,this.lead,x,z,y,w,h,d)+2*overlaps(view,this.other,x,z,y,w,h,d);
    if(mask)this.cover.set(o,mask);
    return mask;
  }
  through(o,x,y) {
    const m=this.cover.get(o);
    return m&&((m&1)&&inside(this.lead,x,y)||(m&2)&&inside(this.other,x,y));
  }
}
