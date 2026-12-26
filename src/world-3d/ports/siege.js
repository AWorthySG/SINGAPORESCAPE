import { TILE } from '../../config.js';
import { clamp } from '../../preview-3d/camera.js';
import { elevation } from '../view.js';
import { bead, brass, sand, teak, clay, gold, ink, wood, steel } from './masonry.js';

export const condition=hp=>hp<=0?4:hp<=30?3:hp<=60?2:hp<100?1:0;

// Bake one chipped version per health band. Charred timbers settle down
// towards the damaged corner. No per-frame changes to a shared mesh.
export function weather(m,base,w,h,stage) {
  for(let i=base*9;i<m.count*9;i+=9) {
    const x=m.data[i],y=m.data[i+1],z=m.data[i+2];
    const side=clamp(.471-x/w+z*.079,0,1);
    const high=clamp((y/h-.25)*1.31,0,1.29);
    const soot=clamp(side+.071*Math.sin(x*5)-.029*Math.cos(y*7),0,1);
    const scorched=clamp((stage-.12)*(.063+.276*soot*soot)*(.617+.912*high),0,.858);
    if(stage>1) {
      m.data[i]-=high*side*(stage-1)*w*.051;
      m.data[i+1]-=Math.max(0,y-.16)*high*side*side*(stage-1)*.168;
    }
    for(let j=6;j<9;j++)m.data[i+j]+=(.121-m.data[i+j])*scorched;
  }
  const r=Math.min(1,w*.58);
  if(stage>=2){
    // Pieces fall outside the front sill, where the roof cannot hide
    // them. These are only visual and never block the loot pickup tile.
    const z=Math.min(1.364,w*.472);
    for(let j=0;j<(stage===2?1:3);j++) {
      m.group(w*(-.24+j*.171),.119*r,z-.107+j*.148,1.284+j*.721,()=>{
        m.box(0,0,0,.169*r,.126*r,.927*r,j%2?wood:teak);
        m.box(0,0,.381*r,.172*r,.134*r,.087*r,brass);
      },1,.136+.041*j,.382*j);
    }
    if(stage===3){
      m.rod(-w*.334,.088*r,z,-w*.247,.708*r,z-.162,.069*r,teak,7);
      m.rod(-w*.399,.313*r,z+.013,-w*.114,.195*r,z-.066,.083*r,wood,7);
    }
  }
  for(let j=0;j<stage*4;j++){
    const a=j*2.387;
    m.group(w*.43*Math.sin(a),.106*r,Math.min(1.167,w*.458)*Math.cos(a),a,()=>{
      m.block(0,0,0,r*(.21+.108*(j%3)),.161*r,.178*r,[clay,teak,steel][j%3],.028);
    },1,.038*j,.198*(j%4));
  }
}

export function shudder(o,now,calm) {
  if(calm||o.siege?.lastHit==null)return 0;
  const t=(now-o.siege.lastHit)/213;
  return t>=0&&t<1?.054*(1-t)*Math.sin(t*15.79):0;
}

function siegeTool(scene,raid,o,aim) {
  const s=raid?.strike;
  if(s?.obj!==o) return;
  const m=scene.mesh;
  const x=s.x/TILE,z=(s.y+10)/TILE;
  const a={x,y:elevation(scene.game.world,x,z)+.795,z};
  const torch=s.method==='torch',t=scene.calm?.717:clamp((scene.now-s.at)/(torch?485:337),0,1);
  const dx=aim.x-a.x,dz=aim.z-a.z,dy=aim.y-a.y;
  const jump=torch?Math.sin(t*Math.PI)*.536:0;
  m.group(a.x+dx*t,a.y+dy*t+jump,a.z+dz*t,Math.atan2(dx,dz),()=>{
    if(torch) {
      m.rod(0,-.227,0,0,.129,0,.037,wood,7);
      m.frustum(0,.118,0,.072,.089,.101,teak,6);
      m.frustum(0,.271,0,.091,.011,.212,0xff5725,7);
      bead(m,0,.204,.056,.056,gold);
    }else {
      m.rod(0,0,-.977,0,0,.039,.123,wood,9);
      m.rod(0,0,-.238,0,0,.027,.159,steel,9);
      m.rod(0,0,-.779,0,0,-.716,.141,brass,9);
      for(const d of [-1,1])m.rod(.293*d,0,-.469,0,0,-.469,.039,teak,6);
    }
  },1,torch?Math.PI*t*2:-Math.atan2(dy,Math.hypot(dx,dz)));
}

function brackets(m,x,y,z,w,d,c) {
  for(const a of [-1,1])for(const b of [-1,1]) {
    const i=x+a*(w*.5+.102),k=z+b*(d*.5+.109);
    const size=Math.min(.548,w*.29);
    for (const r of [.056,.031]) {
      const col=r>.04?ink:c;
      const j=y+(r>.04?.046:.086);
      m.rod(i,j,k,i-a*size,j,k,r,col,5);
      m.rod(i,j,k,i,j,k-b*size,r,col,5);
      m.rod(i,j,k,i,j+size,k,r,col,5);
    }
  }
}

export function siegeDetails(scene,o,x,y,z,w,h,fw,fd,top,hot,target) {
  const {game,overlay,mesh,locations,now,calm}=scene,site=o.siege;
  const building=site.target,fall=site.hp===0;
  if(building?.alive&&site.active) {
    // Aim at the visible face, not an invisible NPC in the doorway. The
    // existing server/engine target stays at that door for path finding.
    const a=scene.heroPos,dx=a.x-x,dz=a.z-z;
    const k=1/Math.max(1,Math.abs(dx)/(Math.min(w,fw)*.446),Math.abs(dz)/(fd*.422));
    const aim={x:x+dx*k,y:y+.513*h,z:z+dz*k};
    locations.set(building,{x,y,z,w,h,top,aim});
    siegeTool(scene,game.townRaid,o,aim);
    if(!game.photoMode) {
      const preview=!game.aim?.cancel&&game.aim?.foe===building;
      const focus=target||preview||hot||game.townRaid?.buildingTarget===building;
      if(focus)brackets(mesh,x,y,z,Math.max(w,fw),fd,preview?game.aim.invalid?0xff7666:0x6affed:target?0xff4034:gold);
      const name=focus||site.hp<100?o.def.name:'';
      if(name)overlay.actor(top,building,{name,ratio:site.hp/100,target,enemy:true,
        status:site.burning?'Burning':'',priority:focus?10:4});
    }
  }
  const born=fall?site.fallenAt:site.lastHit;
  if(calm||born==null)return;
  const t=(now-born)/(fall?680:265);
  if(t<=0||t>=1)return;
  const r=Math.min(1,w*.68);
  for(let i=0;i<(fall?18:6);i++){
    const a=i*2.371;
    const s=(fall?.158:.088)*(1-.914*t)*r;
    const dx=(.201*w+.53*t)*Math.sin(a),dz=(.201*fd+.49*t)*Math.cos(a);
    const u=4*t*(1-t);
    mesh.group(x+dx,y+.069+u*(.319+.175*(i%4)),z+dz,t*i,()=>{
      mesh.box(0,0,0,1.974*s,1.13*s,1.15*s,[sand,teak,clay,brass][i%4]);
    },1,t*4,i*.421);
    if(fall)mesh.ellipsoid(x+dx,y+.18*u,z+dz,s*2.149,s*1.773,s*2.173,sand,6,4);
  }
}
