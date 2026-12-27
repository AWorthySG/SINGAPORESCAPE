import { partVisual } from '../game/bossParts.js';
import { preparePartArt, placeParts } from '../render/bossPartArt.js';
import { paintPartDamage, paintPartCues } from '../render/bossPartPaint.js';
import { clamp } from '../preview-3d/camera.js';

export function partFrame(scene,npc) {
  const source=preparePartArt(scene.game,npc,partVisual(npc));
  if (!source) return null;
  // The 2.5D renderer may resume in the middle of the same flight. Never
  // replace its attachment coordinates or its final-blow delay.
  return {...source,marks:source.marks.map(mark=>({...mark,angle:0,point:null}))};
}
export function projectParts(scene,n,art,loc) {
  const {view}=scene;
  const base=loc.base;
  if(!art||!base) return;
  const w=loc.w*base.scale,h=Math.max(loc.h*base.scale*.66,base.y-loc.top.y);
  placeParts(art,n.def.fieldParent||n.npcId,false,base.x-w*.5,base.y-h,w,h);
  for(const mark of art.marks) {
    if(!mark.visible) continue;
    const p=mark.point;
    const screen=p&&view.onScreen(p.x,p.y,p.z);
    if (screen) {
      mark.x=screen.x;mark.y=screen.y;
      mark.rx=clamp(screen.scale*p.rx,7,56);
      mark.ry=clamp(screen.scale*p.ry,7,56);
      if (mark.selected) loc.aim=p;
    }
  }
  scene.overlay.parts.push(art);
}

export function drawParts(g,scene,art) {
  // Use the existing artwork at its intended world-sprite scale. The
  // reticle still shows the actual directed damage towards the break.
  const density=clamp(Math.min(scene.view.width,scene.view.height)/467,1.36,2.12);
  const marks=art.marks.map(m=>({...m,rx:m.rx/density,ry:m.ry/density,x:m.x/density,y:m.y/density}));
  const partArt={...art,marks};
  g.save();
  g.scale(density,density);
  paintPartDamage(g,partArt,scene.calm);
  if(!scene.game.photoMode) paintPartCues(g,{partArt,calm:scene.calm,low:scene.game.lowFx});
  g.restore();
}
