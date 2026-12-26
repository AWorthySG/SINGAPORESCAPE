import { badge, bead, stroke, gold, pearl, sides, tau } from '../preview-3d/models/figure.js';
import { reactionWindow, reactionCue } from '../game/battleTiming.js';
import { AWAKENINGS } from '../data/awakenings.js';
import { classAttackArt } from '../data/classAttackArt.js';
import { classSignals } from './combatCues.js';
import { signature } from '../preview-3d/skill-art.js';
import { pigment } from './groves.js';

const jade=0x5affd4,cyan=0x62dfff,pink=0xfa5066;
function shield(m,x,y,z,c,r) {
  m.group(x,y,z,0,()=>{
    for(const d of sides){
      m.quad([0,.08,.043],[d*.131,.106,0],[d*.118,-.065,0],[0,-.174,.043],d>0?c:0xf1f8ea);
      stroke(m,[[0,.08,.043],[d*.131,.106,0],[d*.118,-.065,0],[0,-.174,.043]],.013,gold,5);
    }
    badge(m,0,-.026,.058,.064,c);
  },r);
}

export function playerAuras(scene) {
  const {mesh:m,heroPos:p,game,locations,clock,calm}=scene;
  if(!game.player.alive||game.photoMode)return;
  classSignals(scene);
  const c=game.burstWard>0?cyan:game.player.ward>0?jade:game.burstZeal>0?gold:0;
  if(c) {
    const a=calm?0:clock*.843,r=p.vehicle?.989:.61;
    for(let i=0;i<3;i++)m.group(p.x,p.y+.482,p.z,a+tau*i/3,()=>{
      if(c===gold)badge(m,0,0,r,.151,0xff8c34,4);
      else shield(m,0,0,r,c,1);
      if(!calm)m.rod(-.113,-.195,r,.081,-.195,r,.014,c,5);
    });
  }
  const cue=reactionCue(game);
  const ready=game.armedCounter?.until>game.playMs;
  const guard=!!game.timedGuard;
  if(!guard&&!ready&&(!cue||cue.left>reactionWindow(cue.kind)))return;
  const aim=locations.get(guard?game.timedGuard.foe:ready?game.armedCounter.foe:cue.foe);
  if(!aim)return;
  const yaw=Math.atan2(aim.x-p.x,aim.z-p.z);
  const counter=ready||cue?.kind==='counter';
  const tint=counter?gold:cue?.kind==='interrupt'?pink:cyan;
  const reach=p.vehicle?1.232:.696;
  m.group(p.x,p.y+.199,p.z,yaw,()=>{
    if(guard)shield(m,0,.503,reach,tint,2.421);
    else for(let i=0;i<(ready?3:2);i++) {
      const z=reach+.177*i+(calm||!counter?0:.079*Math.sin(clock*7));
      stroke(m,[[-.137,0,z],[0,0,z+.104],[.137,0,z]],.038,tint,5);
    }
  });
}

export function condition(m,n,t,loc,tick) {
  const {x,y,z,h,w}=loc;
  const r=Math.min(.537,w*.297);
  if(n.stunTicks||n.dazzleUntil>tick) {
    for(let j=0;j<3;j++)m.group(x,y+h+.07,z,t*3.7+tau*j/3,()=>{
      badge(m,0,0,r,.133,n.stunTicks?gold:cyan,n.stunTicks?5:4);
    },1,-.451);
  }else if(n.brand?.until>tick){
    for(let j=0;j<n.brand.n;j++)m.group(x,y+h*.62,z,t*.773+j*tau/n.brand.n,()=>{
      m.frustum(0,.06,r+.143,.064,.005,.212,0xff5a2a,6);
      bead(m,0,.018,r+.187,.041,gold);
    });
  }else if(n.protectedBy&&n.raidResident){
    shield(m,x,y+h*.81,z+r,cyan,.768);
  }
}
export function classBurst(m,kind,t) {
  const ward=kind==='ward',pay=kind==='bloodprice',ash=kind==='ash';
  const f=Math.sin(Math.PI*t);
  for(let j=0;j<7;j++) {
    const a=tau*j/7,r=ward?.737:pay?.428*(1-t):(.22+1.033*t);
    const h=pay?.411+t*.808:ward?.171+t*1.17:(.49+.68*(j%2))*f;
    m.group(0,h,0,a+t*.461,()=>{
      if(ward)shield(m,0,0,r,j%2?gold:jade,f);
      else if(pay) m.ellipsoid(0,0,r,.062*f,.129*f,.062*f,0xe42246,7,4);
      else {
        m.frustum(0,.111,r,.117*f,.008,(j%2?.79:.447)*f,ash?0x604256:0xff7624,5);
        bead(m,0,.028,r,.08*f,ash?0xf6522d:gold);
      }
    });
  }
}

export function finish(m,t,c,boosted) {
  const n=boosted?8:5;
  const r=.641+t*(boosted?.751:.461),f=Math.sin(Math.PI*t);
  for(let j=0;j<n;j++)m.group(0,0,0,j*tau/n+t*.317,()=>{
    const x=r*Math.sin(.32),z=r*Math.cos(.32);
    m.tri([-x,.083,z],[0,.083,r*.844],[x,.083,z],j%2?pearl:c);
    m.tri([0,.061,r*.71],[0,.086,r*1.108],[.092,.047+f*(boosted?.684:.351),r],boosted?gold:c);
  });
}

// Each awakening uses its own closer and path colour from the player's
// specialization, including the secondary class technique.
export function awakening(scene,e,t,c,end) {
  const {heroPos:p,mesh:m}=scene;
  const path=AWAKENINGS[e.cls]?.[e.path],move=path?.skills[path.closer];
  const a=classAttackArt(e.cls,move,'hit');
  const paint={ink:c,light:pigment(a.bright,pearl),motif:a.motif};
  const angle=Math.atan2(end.x-p.x,end.z-p.z);
  const kind=e.path%3,phase=Math.min(1,t*2.1),distance=Math.hypot(end.x-p.x,end.z-p.z);
  if(t<.51)m.group(p.x,p.y+.106,p.z,angle,()=>{
    finish(m,phase,c,e.ultimate);
    if(distance>.91)for(const d of sides){
      const z=distance*phase,x=d*.565*Math.sin(Math.PI*phase);
      m.rod(x*.813,.28,z-.277,x,.293,z,.046,c,6);
      badge(m,x,.313,z,.136,pearl,4+kind);
    }
  });
  if(t<.36)return;
  const u=(t-.36)/.64;
  m.group(end.x,end.y+.067,end.z,angle,()=>{
    if(move)signature(m,paint,move,u,true);
    for(let i=0;i<3+kind;i++) m.group(0,0,0,i*tau/(3+kind)+u*(1+kind),()=>{
      const f=Math.sin(u*Math.PI);
      const r=.876+u*.396;
      if(kind===2)shield(m,0,.67*f,r,c,1.87*f);
      else if(kind===1)badge(m,0,.81*f,r,.254*f,c,6);
      else m.frustum(0,.604*f,r,.122*f,0,1.214*f,i?c:gold,5);
    });
  },e.ultimate?1.26:1);
}
