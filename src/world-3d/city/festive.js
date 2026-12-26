import { TILE } from '../../config.js';
import { festivalLayout, lookFor } from '../../render/festivalfx.js';
import { elevation } from '../view.js';
import { pigment } from '../groves.js';
import { sides, gold, wood, brass, cream, jade, navy, teak, clay, lantern, bead, badge } from '../ports/masonry.js';

// A horizontal rope ties adjacent poles. Re-use the original authored ties
// and the current holiday, but lift the middle high enough for a tall hat.
const height=2.535;
function drops(m,look,c) {
  if(look.hang==='flag'){
    m.tri([-.137,0,0],[.137,0,0],[.029,-.327,.029],c);
    m.box(0,-.021,0,.27,.025,.022,gold);
  } else if(look.hang==='lantern') {
    m.rod(0,0,0,0,-.108,0,.019,brass,5);
    lantern(m,0,-.236,0,.146,c);
    for(const d of sides)m.frustum(0,-.236+.095*d,0,.13,.13,.016,gold,9);
    for (const d of sides)m.group(0,-.228,.149*d,d===1?0:Math.PI,()=>badge(m,0,0,0,.063,cream,5));
  } else if(look.ketupat){
    m.group(0,-.192,0,0,()=>{
      m.box(0,0,0,.218,.218,.107,gold);
      for(let j=0;j<3;j++)for(let i=0;i<3;i++)
        if((i+j)%2)m.box((i-1)*.07,(j-1)*.07,0,.07,.07,.114,jade);
    },1,0,.785);
    for(const d of sides)m.rod(0,-.334,0,.066*d,-.463,.035,.021,jade,4);
  } else {
    m.frustum(0,-.05,0,.051,.04,.095,brass,6);
    bead(m,0,-.131,0,.078,c);
    m.frustum(0,-.122,0,.078,.082,.032,cream,8);
  }
}

function pole(m,c) {
  m.frustum(0,1.267,0,.062,.041,height,wood,8);
  m.frustum(0,.146,0,.123,.097,.29,teak,7);
  for(const y of [.281,.616,1.157,1.759,2.43])m.frustum(0,y,0,.066,.069,.048,brass,8);
  bead(m,0,height+.016,0,.085,c);
}
function oilLamp(m,high) {
  const y=high?.468:.091;
  if(high) {
    m.frustum(0,.222,0,.073,.056,.469,wood,8);
    m.frustum(0,.036,0,.136,.076,.089,brass,8);
  }
  m.frustum(0,y,0,.072,.146,.119,high?jade:clay,10);
  m.frustum(0,y+.059,0,.146,.127,.019,gold,10);
  m.frustum(0,y+.13,0,.073,.011,.172,0xff9329,7);
  m.ellipsoid(0,y+.102,.034,.046,.068,.046,0xffed7e,6,4);
}

function span(scene,look,a,b) {
  const {view,game,instances,overlay,calm,clock}=scene;
  const x=a.tx+.5,z=a.ty+.5,dx=b.tx-a.tx,dz=b.ty-a.ty,len=Math.hypot(dx,dz);
  if(len<.08||!view.inFrame(view.project(x+dx*.5,z+dz*.5,height-.271),len*.6+1))return;
  const y=elevation(game.world,x,z)+height,dy=elevation(game.world,x+dx,z+dz)+height-y;
  const dip=Math.min(len*.061,.394);
  const ry=u=>dy*u-dip*4*u*(1-u);
  const yaw=Math.atan2(-dz,dx);
  instances.put('cord/'+len+'/'+dy,m=>{
    for(let i=0;i<12;i++)m.rod(len*i/12,ry(i/12),0,len*(i+1)/12,ry((i+1)/12),0,.014,navy,5);
  },x,y,z,yaw);
  const n=Math.max(2,Math.round(len*TILE/(look.hang==='lantern'?26:look.hang==='flag'?13:15)));
  const seed=a.tx*.37;
  for(let i=1;i<n;i++) {
    const u=i/n,X=x+dx*u,Z=z+dz*u,Y=y+ry(u);
    const c=pigment(look.colours[(i+(a.tx|0))%look.colours.length]);
    const weave=look.ketupat&&i%3===0;
    const id=weave?'ketupat':look.hang;
    const sway=calm||game.lowFx?0:.196*Math.sin(clock*2.1+seed+u*2.9);
    instances.put('string/'+id+'/'+c,m=>drops(m,weave?look:{hang:look.hang},c),X,Y,Z,yaw+sway);
    if(id==='flag'||weave||game.lowFx)continue;
    const r=id==='lantern'?.68:id==='fairy'&&!calm?.389+.156*Math.sin(clock*4.2+seed*7+i*3.1):.365;
    overlay.light(view.onScreen(X,Y-(id==='lantern'?.24:.131),Z),r);
    if(i%2||n===2)scene.lamps.add(X,Y-.217,Z,id==='lantern'?2.34:1.644,c,r*.437);
  }
}

function floorFlowers(scene,k,i) {
  const {marks,view}=scene;
  const x=k.tx+.5,z=k.ty+.5;
  if(!view.inFrame(view.project(x,z),2))return;
  const colours=[0xf14668,0x9657cd,0x00b6c1];
  const n=[6,8,10][i%3];
  marks.ring(x,z,.199,gold,.076);
  marks.ring(x,z,.962,cream,.039);
  for(let j=0;j<n;j++) {
    const a=j*6.283/n,X=Math.sin(a),Z=Math.cos(a);
    for(const d of sides) {
      const px=x+.491*X+d*.202*Z,pz=z+.491*Z-d*.202*X;
      marks.line(x+.158*X,z+.158*Z,px,pz,.068,colours[i%3]);
      marks.line(px,pz,x+.859*X,z+.859*Z,.061,colours[(i+1)%3]);
    }
    marks.ring(x+.512*X,z+.512*Z,.085,cream,.063);
    marks.ring(x+.891*X,z+.891*Z,.064,gold,.07);
  }
}

export function seasonalDecor(scene) {
  const {renderer,game,view,instances,overlay}=scene;
  const f=renderer.fest.festival(game),look=f&&lookFor(f);
  if(!look)return;
  const layout=festivalLayout(game.world);
  const [l,t,r,b]=scene.bounds;
  for(const zone of look.places){
    const place=layout[zone];
    if(!place)continue;
    for(const p of place.poles) {
      const x=p.tx+.5,z=p.ty+.5;
      if(!view.inFrame(view.project(x,z,1.54),3))continue;
      instances.put('fest-pole/'+look.id,m=>pole(m,pigment(look.finial)),x,elevation(game.world,x,z),z);
    }
    // Existing street lamps carry a slender extension above the glass.
    const capped=new Set();
    for(const ends of place.spans)for(const p of ends){
      if(!p.lamp||capped.has(p))continue;
      capped.add(p);
      const x=p.tx+.5,z=p.ty+.5;
      if(!view.inFrame(view.project(x,z,2),2))continue;
      instances.put('fest-mast',m=>{
        m.frustum(0,1.28,0,.038,.028,2.536,navy,7);
        bead(m,0,height,0,.059,gold);
      },x,elevation(game.world,x,z),z);
    }
    if(look.ground==='diya')place.kolam.forEach((k,i)=>floorFlowers(scene,k,i));
  }
  renderer.fest._spansIn(game,look,l-2,t-2,r+2,b+2,([a,d])=>span(scene,look,a,d));
  if(look.ground)renderer.fest._feetIn(game,look,l,t,r,b,p=>{
    const x=p.tx+.5,z=p.ty+.5,high=look.ground==='pelita';
    const point=view.project(x,z,high?.626:.234);
    if(!view.inFrame(point,1.3))return;
    instances.put('wick/'+look.ground,m=>oilLamp(m,high),x,elevation(game.world,x,z),z);
    if(!game.lowFx)overlay.light(point,.453);
  });
}
