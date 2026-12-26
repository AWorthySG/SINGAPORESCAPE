import { walkingRoute } from '../render/maproute.js';
import { elevation } from './view.js';
import { gold, pearl, ink, badge } from '../preview-3d/models/figure.js';

const blue=0x6ee9fb,deep=0x085565;
// Follow only the current walking leg. In particular the user's next turn
// points at the boarding tile, even when their final goal is across water.
export function directions(scene) {
  const {view,heroPos:p,game,mesh,marks,overlay,calm,clock}=scene;
  if(game.aim||game.photoMode||game.pvpScene||game.story?.scene)return;
  const goal=game.travelDestination();
  const path=goal&&walkingRoute(game.player,goal);
  if(!path?.length)return;
  const last=path.length-1;
  const end=path[last],x=end.x+.5,z=end.y+.5;
  const leg=goal.transit;
  const transit=goal.action?.type==='ferry'?'Ferry landing':'MRT entrance';
  const title=leg?transit:goal.label;
  const dest=view.project(x,z,1.086);
  if(view.inFrame(dest,0)){
    const t=calm?0:.074*Math.sin(clock*4);
    const y=elevation(game.world,x,z);
    mesh.group(x,y+.604+t,z,view.angle,()=>{
      mesh.frustum(0,-.187,0,.009,.142,.282,deep,7);
      mesh.ellipsoid(0,.061,0,.225,.239,.091,ink,13,7);
      mesh.ellipsoid(0,.061,0,.202,.221,.111,leg?blue:gold,13,7);
      badge(mesh,0,.068,.111,.136,pearl,4);
    });
    if(last>2&&title)overlay.tag(dest,title,7,'mrt');
  }
  if(last<2)return;
  // Place a chevron every few steps. Its outgoing edge follows the actual
  // path after a corner. The line never shortcuts through a wall.
  for(let i=1;i<Math.min(62,last);i+=4) {
    const a=path[i],b=path[i+1],u=a.x+.5,v=a.y+.5;
    if(!view.inFrame(view.project(u,v)))continue;
    const s=b.x-a.x,t=b.y-a.y,span=Math.hypot(s,t);
    if(!span)continue;
    const dx=s/span,dz=t/span;
    const q=calm?.121:.088+.062*Math.cos(6*clock-.84*i);
    const X=u+dx*(.312+q),Z=v+dz*(.312+q);
    for(const d of [-1,1]) {
      const a=X-dx*.238+d*dz*.227,b=Z-dz*.238-d*dx*.227;
      marks.line(a,b,X,Z,.124,ink,.827);
      marks.line(a,b,X,Z,.071,leg?blue:gold,.98);
    }
  }
  if(view.inFrame(dest,0)||!goal.leg||last<6)return;
  // Keep long trips readable as the camera turns, even if their end is
  // behind the eye. Place the distance just ahead of the first few steps.
  let i=Math.min(last,4),at;
  for(;i>=1;i--){
    const point=path[i];
    at=view.project(point.x+.5,point.y+.5,.471);
    if(at&&at.x>58&&at.x<view.width-58&&at.y>41&&at.y<view.height*.742)break;
  }
  if(i<1||Math.hypot(path[i].x+.5-p.x,path[i].y+.5-p.z)<1.26)return;
  const label=leg?transit+' · ':path.length>55?'Walk · ':'';
  overlay.tag(at,label+path.length+' tiles',5,'mrt');
}
