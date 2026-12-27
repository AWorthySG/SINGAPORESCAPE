import { TILE } from '../config.js';
import { printFade, RIPPLE_LIFE_MS } from '../game/groundmarks.js';
import { hasPuddle, puddleCentre } from '../render/weather.js';
import { TERRAIN } from '../data/world.js';

const marks=[0,0x8b633c,0x37271b,0x2e4150];
const ellipse=Array.from({length:13},(_,i)=>[Math.cos(i*Math.PI/6),Math.sin(i*Math.PI/6)]);

function oval(m,x,z,rx,rz,c,s,colour,alpha) {
  let a=x+rx*c,b=z+rx*s;
  for(let j=1;j<ellipse.length;j++){
    const [u,v]=ellipse[j];
    const X=x+rx*c*u-rz*s*v,Z=z+rx*s*u+rz*c*v;
    m.point(a,b,colour,alpha);
    m.point(X,Z,colour,alpha);
    m.point(x,z,colour,alpha);
    a=X;b=Z;
  }
}

// Reuse the wet-weather tile mask used to decide if a foot splashes.
// Limit rain detail to the nearby pavement and the shore around the camera.
function rain(scene,state,time) {
  const {view,marks:m,game,calm}=scene,world=game.world;
  const a=Math.floor(view.x),b=Math.floor(view.z);
  for(let j=-9;j<=9;j++)for(let i=-9;i<=9;i++) {
    if(i*i+j*j>91)continue;
    const X=a+i,Z=b+j;
    if(!world.inBounds(X,Z)||world.boardwalkAt?.(X,Z))continue;
    const water=world.terrainAt(X,Z)===TERRAIN.WATER;
    if(!water&&!hasPuddle(world,X,Z))continue;
    if(!view.inFrame(view.project(X+.5,Z+.5)))continue;
    const p=puddleCentre(X,Z),x=p.x/TILE,z=p.y/TILE;
    const seed=(x*.483+z*.237)%1;
    if(!water) {
      const wet=state.wet;
      const extent=.153+.19*wet;
      oval(m,x,z,extent,extent*.657,1,0,0x425875,.331*wet);
      oval(m,x-.066,z+.091,extent*.662,extent*.473,1,0,0x799fc1,.263*wet);
      m.line(x-.148,z-.063,x+.063,z-.08,.023,0xc6f5ff,.483*wet);
    }
    if(calm||state.rain<=.015)continue;
    const t=(time*.522+seed*4.716)%1;
    if(t<.226)m.ring(x,z,.037+t*.92,0xe8f8ff,.029,(1-t/.226)*.554*state.rain);
  }
}

export function footsteps(scene) {
  const {game,marks:m,view,renderer,clock,calm}=scene;
  const tracks=game.groundMarks,now=game.playMs||0;
  if(!tracks)return;
  const state=renderer.weather.state;
  tracks.wet=state.wet||0;
  tracks.puddles=state.wet>.03&&!game.lowFx&&!game.fxTrim&&!state.roofed&&!renderer.weather.small();
  if(tracks.puddles)rain(scene,state,clock);
  for(let i=0;i<tracks.pk.length;i++) {
    const k=tracks.pk[i];
    if(!k)continue;
    const f=printFade(now-tracks.pt[i],k);
    if(!f)continue;
    const x=tracks.px[i]/TILE,z=tracks.py[i]/TILE-.25;
    if(!view.inFrame(view.project(x,z)))continue;
    const c=Math.cos(tracks.pa[i]),s=Math.sin(tracks.pa[i]);
    const a=(k===3?.31:.55)*f;
    oval(m,x+.061*c,z+.061*s,.101,.071,c,s,marks[k],a);
    oval(m,x-.093*c,z-.093*s,.063,.059,c,s,marks[k],a);
    if(!game.lowFx&&k!==3)m.line(x+.144*c+s*.039,z+.144*s-c*.039,x+.144*c-s*.039,z+.144*s+c*.039,
      .023,k===1?0xffebba:0xc7dae6,a);
  }
  if(game.lowFx||game.fxTrim||calm){tracks.clearRipples();return;}
  for(let i=0;i<tracks.rLive.length;i++){
    if(!tracks.rLive[i])continue;
    const age=now-tracks.rt[i];
    if(age<0||age>=RIPPLE_LIFE_MS){ tracks.rLive[i]=0;continue; }
    const x=tracks.rx[i]/TILE,z=tracks.ry[i]/TILE;
    if(!view.inFrame(view.project(x,z)))continue;
    for(let j=0;j<3;j++) {
      const t=(age-j*170)/(RIPPLE_LIFE_MS-340);
      if(t<=0||t>=1)continue;
      m.ring(x,z,(2+t*(2-t)*(11-j*2.5)*tracks.rs[i])/TILE,0xfffeee,.033,(1-t)*(.64-j*.123));
    }
  }
}
