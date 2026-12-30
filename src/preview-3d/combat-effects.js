import { lastTrain } from './actions/transit.js';
import { motionFor } from './actions/index.js';
import { fannedBore } from './models/firearms.js';
import { release,muzzleAxis } from './models/contact.js';
import { tether } from './actions/stream.js';
import { ABILITY_BY_ID } from '../data/abilities.js';
import { classAttackArt } from '../data/classAttackArt.js';
import { castPath, elementHead, straight } from './spellflight.js';
import { shaft, tracer } from './munitions.js';
import { jobShot, signature } from './skill-art.js';
import { releasePoint } from './actors.js';

const tau = Math.PI * 2;
const gold = 0xffc042, ivory = 0xfffbc9, ember = 0xff5b27, violet = 0x7727cf;
const polar = (a, radius, y = 0) => [Math.sin(a) * radius, y, Math.cos(a) * radius];
const colours = new Map();

// Use the same motifs and colours as the painted combat effects. Convert
// the CSS colours once per move, including the shared green Second Wind.
function art(cls, id, phase = 'cast') {
  const key = cls + '/' + id + '/' + phase;
  if (!colours.has(key)) {
    const { color, bright, motif } = classAttackArt(cls, ABILITY_BY_ID[id], phase);
    colours.set(key, { ink: parseInt(color.slice(1), 16), light: parseInt(bright.slice(1), 16), motif });
  }
  return colours.get(key);
}

// A narrow outer edge makes the effect read on both sand and shadows.
function arc(m, start, end, radius, width, { ink, light }, taper = true) {
  const n = Math.max(1, Math.ceil(Math.abs(end - start) * 6));
  let prev;
  for (let i = 0; i <= n; i++) {
    const a = start + (end - start) * i / n;
    const w = width * (taper ? .04 + .96 * Math.sin(Math.PI * i / n) : 1);
    const row = [polar(a, radius), polar(a, radius - w * .36), polar(a, radius - w)];
    if (prev) {
      m.quad(prev[0], prev[1], row[1], row[0], ink);
      m.quad(prev[1], prev[2], row[2], row[1], light);
    }
    prev = row;
  }
}

// Crossed facets keep a glint legible even at grazing angles.
export function fleck(m, x, y, z, r, h, colour) {
  const tip = [x, y + h, z], foot = [x, y - h, z];
  const a = [x - r, y, z], b = [x + r, y, z], c = [x, y, z - r], d = [x, y, z + r];
  m.quad(foot, a, tip, b, colour);
  m.quad(foot, c, tip, d, colour);
}

function flash(m, rifle, t) {
  const fade=Math.max(0,1-3.11*t);
  if(fade<.046)return;
  const size=(rifle?.413:.276)*fade;
  const bloom=Math.sqrt(fade)*(rifle?1:.835);
  m.frustum(0,0,0,.036*bloom,.098*bloom,.094*bloom,gold,7);
  for (let i = 0; i < 6; i++) {
    const a = i * tau / 6, w = size * (i % 2 ? .52 : .34);
    m.tri(polar(a-.6,.048*bloom), polar(a+.6,.048*bloom), polar(a,w,size*.62), i % 2 ? gold : ember);
  }
  m.frustum(0, size*.51, 0, .079*bloom, 0, size, ivory, 7);
}

function spell(m, cls, id, t, paint,shot) {
  const dark = cls === 'sorcerer', fire = !dark && (!id || id === 'elemental_bolt');
  const element=({fire:ember,water:0x34caff,earth:0xadc455,air:0xc2f6ee,wind:0x91f4ca,
    lightning:0xffeb4d,ice:0x75e1fc})[shot.element];
  const c = element??(/^#[\da-f]{6}$/i.test(shot.color)?parseInt(shot.color.slice(1),16):fire ? ember : dark ? violet : 0x479bff);
  const core = fire ? ivory : paint.light;
  const scale = id ? 1 : .69;
  m.group(0, 0, 0, 0, () => {
    m.ellipsoid(0, 0, 0, .146, .146, .194, core, 7, 5);
    for (let i = 0; i < 3; i++) {
      const a = i*tau/3;
      const x = .169 * Math.sin(a), y = .169 * Math.cos(a);
      m.ellipsoid(x, y, -.11, .056, .066, .233, c, 6, 3);
      m.tri([x,y,.04], [x*1.18,y*1.18,-.14], [-y*.64,x*.64,-.78], fire ? gold : paint.ink);
      fleck(m, -y, x, -.49, .039, .067, core);
    }
  }, scale, 0, (dark ? -1 : 1) * t * tau);
}

const firePaint = { ink: ember, light: gold };
function meteor(m, t) {
  // Accelerate along a steep oblique trajectory. The descending stone's
  // shadow and contracting outline converge on the actual impact point.
  const height = 6 * (1 - t*t);
  m.ellipsoid(0, .041, 0, .15 + .38*t, .008, .15 + .38*t, 0x78413e, 12, 3);
  m.group(0,.056,0,0,()=>arc(m,0,tau,1.49-t,.061,firePaint,false));
  m.group(-height*.42, height+.44, 0, 0, () => {
    m.frustum(0,.84,0,.461,0,2.01,ember,9);
    m.ellipsoid(0,0,0,.487,.494,.487,gold,8,5);
    for (let i=0;i<7;i++) {
      const a=i*tau/7;
      const [x,,z]=polar(a,.37);
      m.ellipsoid(x,-.04,z,.182,.282,.19,i%2 ? 0x713233 : 0x44364c,6,4);
      const u = (t*2.4+i/7)%1;
      fleck(m,x*1.42,.18+1.61*u,z*1.42,.092*(1-u),.32*(1-u),i%2 ? gold : ivory);
    }
  }, 1, 0, .4);
}

function storm(m, t) {
  m.group(0,.052,0,t*3,()=>arc(m,0,tau,.57+.44*t,.081,art('sorcerer','chaos_storm'),false));
  for (let i=0;i<3;i++) {
    const a = i*tau/3 + .54;
    let prev=polar(a,1.15,4.65);
    // Jagged but stable forks, grown top down without flickering every frame.
    for (let k=1;k<=7;k++) {
      const u = Math.min(k/7, t);
      const next=polar(a + (k%2 ? -.29 : .29), 1.15 - .98*u, 4.65-4.22*u);
      m.rod(...prev,...next,i ? .029 : .059,i ? 0xca56f3 : 0xffdeff,5);
      if (k===4 && t>.62) m.rod(...next,...polar(a+.6,1.25,1.23),.02,violet,4);
      prev=next;
      if (u===t) break;
    }
  }
}

export function projectile(m, shot, actor) {
  const { from, to, skillId:id, classId:cls='archer', hitIndex=0 }=shot;
  if (shot.t < 0 || shot.t >= 1) return;
  if(cls==='mrt_controller'&&id==='mrt_controller_b')return lastTrain(m,shot);
  if (id==='wizard_meteor' || id==='chaos_storm') {
    shot.lamps?.add(to.x,to.y||0,to.z,2.7,id==='wizard_meteor'?0xff692c:0x996eff,.448*shot.t,false);
    m.group(to.x, Math.max(0,(to.y||0)-.5), to.z, 0, () => id==='wizard_meteor' ? meteor(m,shot.t) : storm(m,shot.t));
    return;
  }
  const rifle=cls==='sniper'||cls==='ns_regular', gun=rifle || cls==='pistoler', bow=cls==='ranger' || cls==='archer';
  const rain=id==='arrow_rain';
  // The Archer makes one upward release. The follow-up volleys enter
  // from above even if the archer has since moved or changed class.
  const t=rain && hitIndex>0 ? .47+shot.t*.53 : shot.t;
  const dx=to.x-from.x, dz=to.z-from.z, distance=Math.hypot(dx,dz);
  const yaw=from.yaw ?? Math.atan2(dx,dz);
  const optic=cls==='event_photographer'||cls==='social_influencer'||cls==='middle_manager';
  const paired=cls==='pistoler'||cls==='ninja';
  const matching=!paired||actor?.both||((actor?.hand??actor?.hitIndex??0)%2===hitIndex%2);
  const mounted=!shot.direct&&matching&&(!rain||!hitIndex)&&t<.388&&actor?.swing>.414&&actor.swing<.744&&release(actor,cls,hitIndex);
  const lens=optic&&!shot.direct&&release(actor,cls,hitIndex);
  const fan=cls==='pistoler'&&(id==='fan_the_hammer'||id==='bullet_hell');
  // A free Merchant hand throws from the purse side. Keep the initial
  // flight on that side as it leaves the animated hand for the target.
  const toss=cls==='merchant'&&!actor?.kit?.shield&&!actor?.kit?.guardPattern?.tome&&
    (id==='golden_cane'||id==='hire_bodyguards'||id==='pay_off'||id==='hostile_takeover');
  const [hand, height, reach]=lens|| (toss?[.258,id==='hostile_takeover'?1.214:.975,.831]:fan ? fannedBore : rain ? [.085,1.773,1.119] : releasePoint[cls] || releasePoint.archer);
  const scale=from.scale??1;
  let side=shot.direct?0:rain && hitIndex ? (hitIndex%2 ? 1 : -1)*(.62+.23*hitIndex) :
    (cls==='pistoler'||cls==='ninja') && hitIndex%2 ? -hand*scale : hand*scale;
  let y=(from.y||0)+scale*(shot.direct?.54:height)-(id==='dive_roll' ? .1 : id==='ghillie' ? .11 : 0);
  const limit=distance*(gun?.973:.79);
  let forward=shot.direct?0:Math.min(reach*scale,limit);
  // Begin at the animated release, including shoulder rotation and
  // a crouched shooter. Hand the projectile over to the original path
  // immediately after it clears the weapon. A later recoil, reload or
  // turn must never pull a projectile back towards the player.
  if(mounted&&!lens&&t<.218){
    const f=1-t/.218;
    const a=f*f*(3-2*f);
    side+=(mounted[0]*scale-side)*a;
    y+=((from.y||0)+mounted[1]*scale-y)*a;
    forward+=(Math.min(limit,mounted[2]*scale)-forward)*a;
  }
  const x=from.x+forward*Math.sin(yaw)+side*Math.cos(yaw);
  const z=from.z+forward*Math.cos(yaw)-side*Math.sin(yaw);
  const vx=to.x-x, vz=to.z-z, flight=Math.hypot(vx,vz);
  const drop=y-(to.y??(to.kind==='dummy' ? .95 : to.kind==='boar' ? .61 : .47));
  if(shot.lamps) {
    if(gun&&!shot.direct&&t<.36)shot.lamps.add(x,y,z,1.389,0xffb454,.433*(1-t/.36),false);
    else if(shot.element||cls==='wizard'||cls==='sorcerer'||cls==='priest') {
      const hue=shot.element==='fire'?0xff803a:shot.element==='ice'?0x69c8ff:cls==='sorcerer'?0xc568ff:
        cls==='priest'?0xffe881:0x7ef3ff;
      shot.lamps.add(x+t*vx,y-drop*t,z+t*vz,1.636,hue,.326,false);
    }
  }
  if(shot.element&&castPath(m,shot,[x,y,z],[to.x,y-drop,to.z]))return;
  // Follow the tangent of the flight path, including each successive
  // lofted volley. The nose meets the target exactly when damage resolves.
  const loft=rain ? 10.8+hitIndex*.72 : bow ? Math.min(2.1,.268*distance) : gun||optic||straight(shot.element) ? 0 : .71;
  const bearing=Math.atan2(vx,vz);
  const tip=[x+t*vx,y-drop*t+loft*t*(1-t),z+t*vz];
  // In an arena the server moves the projectile from the fighter's centre.
  // Let it clear the muzzle, then follow that path through cover and dodges.
  if (shot.trackFlight) {
    const handoff=Math.min(1,t*distance/Math.max(1.4,forward*2.3));
    tip[0]+=(from.x-x)*(1-t)*handoff;
    tip[2]+=(from.z-z)*(1-t)*handoff;
  }
  tether(m,shot,actor,[x,y,z],tip,loft);
  if (gun && !shot.direct && t<.36) {
    const muzzle=mounted;
    const base=muzzle?[from.x+(muzzle[2]*Math.sin(yaw)+muzzle[0]*Math.cos(yaw))*scale,
      (from.y||0)+muzzle[1]*scale,from.z+(muzzle[2]*Math.cos(yaw)-muzzle[0]*Math.sin(yaw))*scale]:[x,y,z];
    // The flare stays on the recoiling barrel. The tracer keeps its
    // original heading even if the next hand has already started moving.
    const axis=muzzle&&muzzleAxis(actor,cls,hitIndex);
    m.group(...base,axis?yaw+axis.yaw:bearing,()=>flash(m,rifle,t),scale,Math.PI/2+(axis?axis.pitch:Math.atan2(drop,flight)));
  }
  m.group(...tip,bearing,()=>{
    if (gun) tracer(m,shot,rifle,flight,id==='collateral'?ember:id==='bullet_hell'?0x76ffe1:
      id==='sniper_technique'||id==='quickdraw'?0x9bf6ff:ivory);
    else if (bow) shaft(m,shot,art(cls,id),id||shot.critical||shot.power>shot.job?.damage);
    else if (!elementHead(m,shot)&&!jobShot(m,shot,art(cls,id))) spell(m,cls,id,t,art(cls,id),shot);
  }, cls==='ranger' ? 1.13 : 1, Math.atan2(drop-loft*(1-2*t), flight));
}

// The damage resolves along the whole pierced line on contact. Flash it
// immediately, then let the arrow or rifle tracer exit through the last foe.
export function pierce(m, { x,z,yaw,reach,t,classId }) {
  if (!(reach>0 && t<1)) return;
  const rifle=classId==='sniper', paint=art(classId);
  const tip=reach+.38, head=tip*Math.min(1,t*(rifle ? 4.8 : 3.1));
  m.group(x,.68,z,yaw,()=>{
    m.rod(0,0,t*t*tip, 0,0,tip, .024*(1-t), paint.light,5);
    if (head<tip) m.group(0,0,head,0,()=>{
      if (rifle) tracer(m,{t},true,reach,ivory);
      else shaft(m,{classId},paint,true);
    });
  });
}

function sight(m, paint, r) {
  for (let i=0;i<4;i++) {
    const a=i*tau/4;
    arc(m,a+.15,a+1.42,r,.052,paint,false);
    m.rod(...polar(a,r*.61),...polar(a,r*1.21),.022,gold,5);
  }
}

function shield(m, paint, y, scale) {
  // Open centre so the face and equipped weapon remain visible.
  m.group(0,y,.62,0,()=>{
    const p=[[0,.38],[-.34,.23],[-.27,-.14],[0,-.39],[.27,-.14],[.34,.23],[0,.38]];
    for (let i=0;i<6;i++) m.rod(...p[i],0,...p[i+1],0,.039,paint.ink,5);
    m.rod(-.135,.04,0,.135,.04,0,.029,paint.light,6);
    m.rod(0,-.179,0,0,.191,0,.029,paint.light,6);
  },scale);
}

export function combatStatus(m, game) {
  const { player:p, time, buffs={}, target }=game;
  m.group(p.x,0,p.z,p.yaw,()=>{
    if (buffs.mana_shield || buffs.sorcerer_technique) {
      const c=art(p.classId,p.classId==='wizard' ? 'mana_shield' : 'sorcerer_technique');
      for (const d of [-1,1]) m.group(0,.79,0,d*time,()=>arc(m,-1.71,1.71,.86,.067,c),1,.89*d);
    }
    if (buffs.parry || buffs.swordsman_technique || buffs.pistoler_technique) {
      shield(m,art(p.classId),.68+.045*Math.sin(time*5),.79);
    }
  });
  if (target?.active && target.enemy && (buffs.deadeye || buffs.hold_breath || buffs.eagle_eye)) {
    m.group(target.x,.064,target.z,0,()=>sight(m,art(p.classId),.89));
  }
  for (const e of game.entities) {
    if (!e.active || !e.enemy) continue;
    if (e.curseUntil>time) m.group(e.x,.32,e.z,time*2,()=>{
      const c=art('sorcerer','hex');
      for (let i=0;i<3;i++) arc(m,i*tau/3,i*tau/3+1.85,.58,.087,c);
    },1,.32);
    if (e.stunUntil>time) {
      const h=e.kind==='dummy' ? 1.62 : e.kind==='boar' ? 1.23 : .99;
      for (let i=0;i<3;i++) {
        const a=time*6 + i*tau/3;
        fleck(m,e.x+.32*Math.sin(a),h+.05*Math.sin(a),e.z+.32*Math.cos(a),.075,.123,i ? gold : ivory);
      }
    }
  }
}

function cast(m, id, t, paint) {
  const { motif, ink, light }=paint;
  const v=Math.sin(t*Math.PI);
  if (motif==='mend') {
    for (let i=0;i<4;i++) {
      const a=i*tau/4+.26;
      const [x,y,z]=polar(a,.66,.35+t*(1.1+i*.15));
      m.group(x,y,z,a,()=>{
        m.box(0,0,0,.072,.31,.063,ink);
        m.box(0,0,0,.25,.079,.077,0x78ffb7);
      },v);
    }
  } else if (motif==='smoke' || motif==='petal' || motif==='afterimage') {
    for (let i=0;i<9;i++) {
      const a=i*tau/9+t*2.6;
      const [x,y,z]=polar(a,.43+t*.64,.14+t*(.47+i*.09));
      if (motif==='smoke') m.ellipsoid(x,y,z,.21*v,.14*v,.21*v,i%2 ? ink : 0x615577,6,4);
      else m.group(x,y,z,a,()=>fleck(m,0,0,0,.079,.213,i%2 ? ink : light),v,a,-.8);
    }
    if (id==='ranger_technique') shield(m,paint,.67,v);
  } else if (motif==='draw') {
    // Two moving chevrons converge on the string before Focused Draw.
    for (const side of [-1,1]) {
      const x=side*(.84-.58*t);
      m.tri([x,.68,.78],[x+.19*side,.51,.75],[x+.19*side,.85,.75],ink);
    }
  } else if (motif==='ribbon') {
    for (const side of [-1,1]) {
      m.group(.55*side,.46,0,0,()=>arc(m,-2+t*2,.64+t*2,.57,.14*v,paint),1,.23,side*1.17);
    }
  } else if (motif==='sight' || motif==='focus' || motif==='eagleEye') {
    m.group(0,1,1.04,0,()=>sight(m,paint,.56-.23*t),v,Math.PI/2);
  } else if (motif==='guard' || motif==='ward') {
    shield(m,paint,.71,v*1.34);
  } else if (motif==='rounds' || motif==='arrows' || motif==='arrowRain') {
    const n=id==='bullet_hell' ? 8 : id==='fan_the_hammer' ? 3 : 2;
    for (let i=0;i<n;i++) {
      const a=(i-(n-1)/2)*.31;
      m.tri(polar(a-.068,.57,.24),polar(a+.068,.57,.24),polar(a,.55+.68*v,.38),light);
    }
  } else {
    const n=motif==='rune' || motif==='hex' || motif==='chaos' ? 6 : 3;
    for (let i=0;i<n;i++) {
      const a=i*tau/n;
      m.rod(...polar(a,.73),...polar(a+tau/n,.73),.028*v,ink,5);
      const [x,y,z]=polar(a,.73,.12+t*.67);
      fleck(m,x,y,z,.056*v,.168*v,light);
    }
  }
  arc(m,0,tau,.62+.43*t,.062*v,paint,false);
}

function impact(m,id,t,paint) {
  const meteorHit=id==='wizard_meteor', stormHit=id==='chaos_storm';
  const radius=id==='arcane_power' ? 2 : ABILITY_BY_ID[id]?.aoe;
  const c=meteorHit ? firePaint : paint;
  // Show the true blast radius. Repeated volleys use short edge marks
  // rather than laying a full expanding disc over every previous hit.
  const radial=radius && id!=='bullet_hell' && id!=='arrow_rain';
  const r=.18+Math.sqrt(t)*(radial ? radius-.18 : .57);
  if (radial) arc(m,0,tau,r,.15*(1-t),c,false);
  else if (radius && t<.34) {
    for (let i=0;i<8;i++) arc(m,i*tau/8,i*tau/8+.38,radius,.07*(1-t),c);
  }
  if (id==='archer_technique' || id==='sniper_technique') {
    for (const d of [-1,1]) m.group(0,.42,0,0,()=>arc(m,0,tau,.61-.26*t,.045,c,false),1,d*.47);
  }
  const n=radial ? 10 : 4;
  for (let i=0;i<n;i++) {
    const a=i*tau/n;
    const y=.37*(1-t)+(radial ? 3.44 : 1.45)*t*(1-t)*(1+.24*(i%3));
    const [x,,z]=polar(a,r*(.69+.11*(i%3)));
    const size=(radial ? .103 : .053)*(1-t);
    if (meteorHit && i%2) m.group(x,y,z,a,()=>m.box(0,0,0,.25,.33,.23,0x673635),1-t,4*t);
    else fleck(m,x,y,z,size,size*(stormHit ? 5.4 : 2.37),i%2 ? c.ink : c.light);
  }
}

export function skillEffect(m, event, player) {
  const {x,z,yaw=0,t,skillId:id,classId:cls,phase}=event;
  if (!(t>0 && t<1)) return;
  const base=art(cls,id,phase);
  const paint=event.motif?{...base,motif:event.motif}:base;
  const hitting=phase==='hit';
  const skill=ABILITY_BY_ID[id],motion=motionFor(cls,skill);
  m.group(x,.069,z,yaw+(hitting&&!motion ? .62*t : 0),()=>{
    if(motion){
      motion(m,{skill,id,cls,field:event.field,element:event.element,index:event.hitIndex,total:event.hitCount,slot:skill.alternate?'T':skill.key,hit:hitting,distance:event.distance??player.reach??3,t,v:Math.sin(Math.PI*t),c:paint.ink,l:paint.light});
      if(hitting&&skill.aoe)arc(m,0,tau,.18+Math.sqrt(t)*(skill.aoe-.18),.088*(1-t),paint,false);
      return;
    }
    const accent=signature(m,paint,skill,t,hitting);
    if (hitting) impact(m,id,t,paint);
    else if (!accent) cast(m,id,t,paint);
    else arc(m,0,tau,.55+.43*t,.047*Math.sin(t*Math.PI),paint,false);
  });
  // Soul Siphon returns to the caster even when they move after release.
  if (hitting && cls===player.classId && (id==='soul_siphon' || id==='dark_pact')) {
    for (let i=0;i<5;i++) {
      const u=t-.039*i;
      if (u<0) continue;
      const px=x+(player.x-x)*u, pz=z+(player.z-z)*u;
      fleck(m,px,.54+2.86*u*(1-u),pz,.107-i*.015,.17-i*.019,i%2 ? 0x90ffd9 : paint.light);
    }
  }
}
