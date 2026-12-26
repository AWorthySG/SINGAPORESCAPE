import { TICK_MS } from '../config.js';
import { ELEMENTS } from '../data/magic.js';
import { beingHealed } from '../render/hazardart.js';
import { clamp } from '../preview-3d/camera.js';
import { bead, tau, gold, sides, ink, pearl } from '../preview-3d/models/figure.js';
import { pigment } from './groves.js';
import { elevation } from './view.js';

const mint=0x54ffac,scarlet=0xff6432,violet=0xbf80ff;
function arc(m,x,z,r,start,length,c,w,alpha=1) {
  const steps=Math.max(1,Math.ceil(Math.abs(length)*6));
  let u=x+Math.sin(start)*r,v=z+Math.cos(start)*r;
  for(let i=1;i<=steps;i++) {
    const a=start+length*i/steps,l=x+Math.sin(a)*r,t=z+Math.cos(a)*r;
    m.line(u,v,l,t,w,c,alpha);
    u=l;v=t;
  }
}

function tether(scene,a,b) {
  const {mesh:m,clock,calm}=scene;
  const point=t=>[a.x+(b.x-a.x)*t,
    a.y+a.h*.68+(b.y+b.h*.56-a.y-a.h*.68)*t+1.944*t*(1-t),a.z+(b.z-a.z)*t];
  let prev=point(0);
  for(let i=1;i<=8;i++) {
    const next=point(i/8);
    m.rod(...prev,...next,.024,mint,5);
    prev=next;
  }
  for(let i=0;i<3;i++) {
    const t=(i/3+(calm?.173:clock*.937))%1;
    const [x,y,z]=point(t);
    bead(m,x,y,z,.082,pearl);
    const dx=(b.x-a.x)*.041,dz=(b.z-a.z)*.041;
    for(const d of sides)m.rod(x,y,z,x-dx,y+.042*d,z-dz,.028,mint,5);
  }
}

function channel(scene,n,loc) {
  const {marks,overlay,view,now}=scene;
  const {x,z,w,top}=loc,cast=n.mech?.type==='cast'&&n.mech;
  const tint=cast?violet:pigment(n.castCol,0xff902b);
  const left=cast?Math.max(0,cast.dur+cast.start-now):n.castT;
  const ratio=clamp(left/(cast?.dur||700),0,1);
  const r=clamp(w*.621,.66,2.64);
  marks.ring(x,z,r,ink,.157,.814);
  arc(marks,x,z,r,view.angle,ratio*tau,tint,.087);
  for(const s of sides) {
    const a=view.angle+s*1.57;
    arc(marks,x,z,r*(.538+ratio*.28),a-.6,1.2,tint,.061,.883);
  }
  if(cast) {
    // Pin the countdown just below the top edge if the boss is taller
    // than the viewport. The world clock, including pause, owns the bar.
    const at={...top,y:Math.max(40,top.y-28)};
    const label='Interrupt '+(cast.md?.name||'cast')+' · '+(left/1000).toFixed(1)+'s';
    overlay.tag(at,label,14,'danger',ratio);
  }
}

export function bossSignals(scene) {
  const {locations,marks,game,calm,clock,overlay}=scene;
  if(game.photoMode)return;
  for(const [n,loc] of locations) {
    if(!n.alive||!n.def)continue;
    if(n.mechHealer?.alive&&n.hp>0) {
      const boss=locations.get(n.mechHealer);
      if(boss)tether(scene,loc,boss);
      marks.ring(loc.x,loc.z,.632,mint,.066);
      overlay.tag(loc.top,'Healer',8,'friend');
    }
    if(!n.def.boss&&!n.worldBoss&&!n.def.worldBoss&&!n.champion&&!n.mech)continue;
    if(n.mech?.type==='cast'||n.castT>0)channel(scene,n,loc);
    if(n.mechOpeningUntil>game.tickCount) {
      const left=Math.ceil((n.mechOpeningUntil-game.tickCount)*TICK_MS/1000);
      const amount=Math.round(((n.mechOpeningDamage||1)-1)*100);
      overlay.tag({...loc.top,y:loc.top.y-29},'Exposed · +'+amount+'% damage · '+left+'s',10,'quest');
    }
    if(beingHealed(n)) {
      const k=calm?.63:clock*.964%1;
      const r=clamp(loc.w*.532,.77,2.133);
      marks.ring(loc.x,loc.z,r,mint,.068);
      marks.ring(loc.x,loc.z,r*(1.32-.31*k),mint,.059,.41+k*.48);
    }
  }
}

function field(scene) {
  const {game,mesh:m,clock,calm}=scene;
  const f=game.classField;
  if(!f||f.until<=game.tickCount)return;
  const x=f.x+.5,z=f.y+.5;
  if(f.kind==='queue'){
    const u=f.x2+.5,v=f.y2+.5;
    const a=elevation(game.world,x,z),b=elevation(game.world,u,v);
    for(const [px,py,pz] of [[x,a,z],[u,b,v]]) {
      m.frustum(px,py+.045,pz,.147,.124,.091,ink,8);
      m.frustum(px,py+.371,pz,.037,.044,.691,gold,7);
      bead(m,px,py+.729,pz,.083,gold);
    }
    m.curve([[x,a+.651,z,.037,scarlet],[(x+u)/2,(a+b)*.5+.317,(z+v)/2,.037,scarlet],
      [u,b+.651,v,.037,scarlet]],6);
  } else if(f.kind==='smoke'&&!game.lowFx){
    for(let j=0;j<12;j++) {
      const a=tau*j/12+(calm?0:.116*clock);
      const t=calm?.23:(clock*.7+j*.383)%1,r=.115*(1-t)+.066;
      const X=x+Math.sin(a)*f.radius,Z=z+Math.cos(a)*f.radius;
      m.ellipsoid(X,elevation(game.world,X,Z)+.132+t*.411,Z,r*.91,r*.69,r,j%2?violet:0x8478bd,6,4);
    }
  }
}

export function classSignals(scene){
  const {heroPos:p,game,view,marks,clock,calm,mesh:m}=scene;
  field(scene);
  const actor=game.player;
  if(actor.ward>0) {
    const ratio=clamp(actor.ward/Math.max(1,game.maxHp()*ELEMENTS.grace.ward.cap),0,1);
    const angle=calm?0:clock*1.317;
    const r=.664+.067*ratio;
    marks.ring(p.x,p.z,r,ink,.113,.714);
    arc(marks,p.x,p.z,r,view.angle-Math.PI,tau*ratio,gold,.066);
    for(let i=0;i<3;i++) {
      const a=i*tau/3+angle;
      const x=p.x+Math.sin(a)*r,z=p.z+Math.cos(a)*r;
      m.rod(x,p.y+.083,z,x,p.y+.084+ratio*.307,z,.024,0xffed9f,6);
    }
  }
  if(game.jobClass==='zealot'&&actor.wrath>0){
    const cap=ELEMENTS.wrath.retribution;
    const ratio=clamp(cap.per*actor.wrath/Math.max(1,game.maxHp())/cap.cap,0,1);
    const angle=view.angle-1.186;
    arc(marks,p.x,p.z,.731,angle,2.372,ink,.174);
    arc(marks,p.x,p.z,.731,angle,ratio*2.372,ratio===1?gold:scarlet,.104);
    for(let i=1;i<=6*ratio;i++){
      const a=angle+.385*i;
      m.frustum(p.x+.798*Math.sin(a),p.y+.115,p.z+.798*Math.cos(a),.065,.003,.179,i===6?gold:scarlet,5);
    }
  }
}
