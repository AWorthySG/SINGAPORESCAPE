// Ambient neighbours use the original island's wind, flocks and wildlife
// pools. None of them is a target or a new random roll in the simulation.
import { TILE } from '../config.js';
import { BIRD_HOP_MS, CAT_CAP, CAT_STALLS } from '../render/ambient.js';
import { BUTTERFLY, BIRD, FIREFLY, GECKO } from '../render/critters.js';
import { tileHash } from '../render/terrainfx.js';
import { badge, stroke } from '../preview-3d/models/figure.js';
import { eye, dark, pearl, sides, shade } from './creatures/shapes.js';
import { elevation } from './view.js';
import { pigment } from './groves.js';

const sun=0xffc62e,milk=0xfef2db,metal=0x344754;
function bird(m,id,t,fly,peck) {
  const pigeon=id==='pigeon',sunbird=id==='sunbird',egret=id==='egret',blue=id==='kingfisher';
  const c=egret?0xeef3fe:sunbird?0x76a038:blue?0x0993bb:pigeon?0x8595ac:id==='sparrow'?0x916246:0x34344b;
  const chest=sunbird?0xffdc53:blue?0xfb8c35:egret?milk:pigeon?0x58ac99:id==='sparrow'?0xffdc98:0x624531;
  const wing=egret?0xc9e4f5:shade(c,.774);
  const h=fly?.066:.118;
  m.ellipsoid(0,h,0,.096,.098,.146,c,8,4);
  m.ellipsoid(0,h-.01,.068,.084,.091,.078,chest,7,4);
  m.tri([-.084,h,-.089],[.084,h,-.089],[0,h+.044,-.257],wing);
  if(!fly)for(const d of sides)m.rod(.034*d,0,.031,.034*d,.074,.011,.012,0xf38c38,5);
  m.group(0,h+.017,.069,0,()=>{
    const y=egret?.16:.086;
    if(egret)m.rod(0,.021,0,0,y,.078,.037,c,6);
    m.ellipsoid(0,y,.09,.078,.074,.085,pigeon?0x495776:c,8,5);
    for(const d of sides)eye(m,d*.054,y+.01,.138,.014);
    m.rod(0,y-.012,.151,0,y-.015,blue||egret?.311:.232,.022,sunbird?dark:0xf99528,5);
  },1,peck);
  const angle=fly?.17+Math.sin(t*(egret?8.95:17))*.86:-1.46;
  for(const d of sides)m.group(.08*d,h+.027,.011,0,()=>{
    const tip=(egret?.482:.267)*d;
    if(fly) {
      m.quad([0,0,.071],[tip*.626,.046,.027],[tip*.731,.025,-.079],[0,0,-.113],wing);
      for(let j=0;j<3;j++)m.tri([tip*.471,.034,.028-.048*j],[tip*(1-.046*j),0,-.009-.062*j],
        [tip*.667,.013,-.081-.03*j],j===1?milk:c);
    }else {
      m.ellipsoid(.025*d,.003,-.053,.056,.034,.104,wing,7,4);
      m.rod(0,.033,-.051,0,.027,-.103,.013,milk,4);
    }
  },1,0,d*angle);
}
function insect(m,c,t) {
  const dragon=c.sp==='dragonfly',blue=c.sp==='bluebottle';
  const hue=blue?0x63dceb:dragon?0x97ede6:c.sp==='swallowtail'?sun:pigment(c.col,sun);
  const angle=.728+.703*Math.sin(t*(dragon?38:17));
  m.ellipsoid(0,0,0,.021,.019,dragon?.166:.076,dark,6,4);
  for(const d of sides)m.group(0,0,0,0,()=>{
    for(let j=0;j<2;j++) {
      const x=(j?.083:.108)*d,z=j?-.061:.037;
      const w=dragon?.093:j?.074:.088,l=dragon?.028:j?.064:.079;
      m.ellipsoid(x,0,z,w,.012,l,dragon?hue:dark,7,4);
      if(!dragon) {
        m.ellipsoid(x*.935,.009,z,w*.71,.013,l*.771,hue,7,4);
        m.ellipsoid(x*1.34,.021,z,.014,.008,.015,milk,5,3);
      }
    }
  },1,0,d*angle);
}
function gecko(m,c,t) {
  const col=pigment(c.col,0x86c46e);
  m.ellipsoid(0,.054,0,.049,.128,.031,col,7,4);
  m.ellipsoid(0,.171,0,.071,.069,.042,shade(col,1.14),7,4);
  for(const d of sides) {
    eye(m,d*.046,.197,.026,.014);
    for(const k of sides){
      const y=.053+.077*k;
      m.rod(0,y,0,d*.084,y+.05*k,.014,.015,col,5);
      m.rod(d*.084,y+.05*k,.014,d*.106,y+.02*k,.014,.012,col,5);
    }
  }
  m.curve([[0,0,0,.034,col],[.027,-.118,0,.024,col],[-.048,-.208,0,.012,col],
    [.071*Math.cos(t),-.265,.034,.004,milk]],5);
}

function stallCat(m,t,h,sleep) {
  const coat=h<.3?0xffab4b:h<.55?0xffe5b8:0x8793a0;
  const spot=h<.3?0xc46935:h<.55?0x734136:0x49566d;
  const bob=Math.sin(t*2.527+h)*.009;
  m.ellipsoid(0,.146+bob,0,sleep?.269:.142,sleep?.13:.171,sleep?.198:.16,coat,11,7);
  for(const d of sides) {
    m.ellipsoid(.077*d,.042,.136,.058,.044,.088,milk,7,4);
    if(!sleep)m.ellipsoid(.108*d,.108,-.043,.078,.081,.097,spot,8,4);
  }
  m.group(sleep?.071:0,(sleep?.168:.344)+bob,sleep?.109:.011,sleep?.461:.142*Math.sin(t),()=>{
    m.ellipsoid(0,0,0,.174,.144,.147,coat,10,6);
    m.ellipsoid(.079,.061,.088,.077,.077,.049,spot,8,4);
    m.ellipsoid(0,-.06,.111,.074,.052,.049,milk,8,4);
    m.ellipsoid(0,-.031,.161,.018,.014,.009,0xde7857,6,4);
    for(const d of sides) {
      m.frustum(.091*d,.117,0,.073,.007,.16,spot,5);
      m.tri([.042*d,.085,.058],[.128*d,.086,.058],[.1*d,.18,.028],0xffaaa0);
      if(sleep)stroke(m,[[.03*d,.009,.147],[.067*d,0,.15],[.106*d,.013,.133]],.012,dark,5);
      else eye(m,.067*d,.013,.133,.022);
      m.rod(.066*d,-.04,.14,.183*d,-.031,.173,.006,dark,4);
    }
  },1,sleep?.288:0,sleep?-.274:0);
  const wave=(sleep?.014:.062)*Math.sin(t*2.2);
  if(sleep)m.curve([[-.196,.14,-.045,.052,spot],[-.258,.112,.121,.055,coat],[-.143,.1,.258,.042,spot],
    [.004,.087,.239+wave,.034,milk]],7);
  else m.curve([[0,.095,-.135,.056,coat],[.199,.066,-.107,.058,coat],[.271,.144,.113,.051,spot],
    [.286+wave,.265,.098,.048,coat],[.233+wave,.31,.08,.037,milk]],7);
}
export function stallCats(scene) {
  if(!scene.renderer.amb.on||scene.renderer.weather.state.roofed)return;
  const t=scene.calm?0:scene.clock;
  const {objects,renderer,view,shadows,mesh:m,light,game}=scene;
  let count=0;
  for(const o of objects) {
    if(!CAT_STALLS.has(o.objId)||o.depleted)continue;
    const h=tileHash(o.x,o.y,51);
    if(h>.75)continue;
    let side=h*10%1<.5?-1:1;
    const free=()=>renderer.amb._clearBeside(o.x+side,o.y);
    if(!free())side=-side;
    if(!free())continue;
    const x=o.x+.5+side*.937,z=o.y+.942;
    const pt=view.project(x,z);
    if(!view.inFrame(pt)||pt.scale<25)continue;
    m.group(x,elevation(game.world,x,z),z,-side*.72,()=>stallCat(m,t,h,light.night>.55));
    shadows.at(x,z,.261,.158,.289);
    if(++count===CAT_CAP)break;
  }
}
function rail(m) {
  for(const d of sides){
    m.box(d*.446,.151,0,.107,.626,.106,0x774638);
    m.box(d*.446,.189,0,.121,.049,.121,0xe5b067);
    m.box(d*.446,.472,0,.131,.059,.131,0xb77b4c);
    for(const y of [.186,.374])m.ellipsoid(d*.446,y,.049,.021,.021,.018,metal,6,4);
  }
  m.box(0,.419,0,1.021,.078,.093,0xba7744);
  m.box(0,.461,0,1.024,.023,.095,0xeeb777);
  for(const y of [.23,.125])m.rod(-.41,y,0,.41,y,0,.014,metal,5);
}
function boardwalk(scene) {
  const {world:w}=scene.game;
  const b=w.boardwalk;
  if(!b)return;
  const [x0,z0,x1,z1]=scene.bounds;
  if(b.x0>x1||b.x1<x0||b.y0>z1||b.y1<z0)return;
  for(const {x,y} of b.tiles) {
    if(scene.view.sectors?.outside(x+.5,y+.5,1.37)||
        !scene.view.inFrame(scene.view.project(x+.5,y+.5),1.37))continue;
    const height=elevation(w,x+.5,y+.5);
    for(const d of sides) {
      if(!w.boardwalkAt(x,y+d))scene.instances.put('buloh/span',rail,x+.5,height,y+.5+d*.473);
      if(!w.boardwalkAt(x+d,y)&&!(x===b.entry.x&&y===b.entry.y&&x+d===b.approach.x))
        scene.instances.put('buloh/span',rail,x+.5+d*.473,height,y+.5,Math.PI/2);
    }
  }
}

function garden(scene,t) {
  const {game,renderer,view,mesh:m,shadows,overlay}=scene;
  for(const c of renderer.critters.pool) {
    if(!c.on)continue;
    const x=c.x/TILE,z=c.perch?c.perch.y+1.01:c.y/TILE;
    const floor=elevation(game.world,x,z);
    const k=t+c.phase;
    let up=0;
    if(c.kind===FIREFLY||c.kind===BUTTERFLY)up=.546+.165*Math.sin(k*2.946);
    if(c.kind===GECKO)up=Math.min(1.31,.12+(c.perch.y+1-c.y/TILE));
    if(c.kind===BIRD) {
      // The island bird pool climbs north on escape. Give it height as
      // well, measured from the moment it left its perch.
      if(!c.flee)c.liftOff=null;
      else c.liftOff??=c.t;
      up=c.flee?.0023*(c.t-c.liftOff):.082*Math.sin(Math.PI*c.hop/210);
    }
    const y=floor+up;
    const at=view.onScreen(x,y,z);
    if(!view.inFrame(at,.546)||at.scale<26||at.scale>view.height*.39)continue;
    const size=.37+.63*Math.min(1,c.t/331,c.life/457);
    if(c.kind===FIREFLY) {
      const r=.026+.012*Math.sin(k*4.81);
      m.group(x,y,z,view.angle,()=>badge(m,0,0,0,r*1.36,0xf7ff90),size,-view.tilt);
      overlay.light(at,r*7.25);
    }else if(c.kind===BIRD) {
      const yaw=c.flee?Math.atan2(c.vx,c.vy):c.ax*1.28;
      m.group(x,y,z,yaw,()=>bird(m,c.sp,k,c.flee,0),size);
      if(up<1.4)shadows.at(x,z,.133,.092,.278);
    }else if(c.kind===GECKO) {
      m.group(x,y,z,0,()=>gecko(m,c,t),size);
    }else{
      m.group(x,y,z,Math.atan2(c.vx,c.vy),()=>{
        if(c.sp==='sunbird')bird(m,'sunbird',k,true,0);
        else insect(m,c,k);
      },size);
    }
  }
}
function flock(scene,t) {
  const {game,renderer,view,mesh:m,shadows}=scene;
  const amb=renderer.amb,b=amb.birds,f=amb.flock;
  if(b.on)for(let i=0;i<b.n;i++){
    const a=b.m[i],x=(b.x+a.dx)/TILE,z=(b.y+a.dy)/TILE;
    const lift=b.flee?Math.max(0,b.t-a.launch):0;
    const up=lift?lift*.00267:Math.sin(a.hop/BIRD_HOP_MS*Math.PI)*.085;
    const y=elevation(game.world,x,z)+up;
    const pt=view.onScreen(x,y,z);
    if(!view.inFrame(pt,.612)||pt.scale>view.height*.37)continue;
    const peck=lift?0:.992*Math.max(0,Math.sin(a.p*.006+i)*2-1);
    const yaw=lift?Math.atan2(a.vx,a.vy):a.face*1.307;
    m.group(x,y,z,yaw,()=>bird(m,a.sp,t+i*2.55,!!lift,peck),1.168);
    if(up<1.43)shadows.at(x,z,.166,.131,.259);
  }
  if(!f.on)return;
  const p=scene.flockAt??={};
  const id=f.sp.split('_')[0];
  const yaw=Math.atan2(f.vx,f.vy);
  for(let i=0;i<f.n;i++) {
    amb._flockPos(i,p);
    const x=p.x/TILE,z=p.y/TILE;
    const y=4.123+elevation(game.world,x,z)+Math.sin(t+i*.55)*.163;
    const pt=view.onScreen(x,y,z);
    if(!view.inFrame(pt,1)||pt.scale>view.height*.35)continue;
    m.group(x,y,z,yaw,()=>bird(m,id,t+i*.075,true,0),id==='egret'?1.5:1);
    shadows.at(x,z,.38,.16,.161);
  }
}
function leaves(scene,t) {
  const {game,renderer,view,mesh:m}=scene;
  for(const leaf of renderer.amb.leaves) {
    if(!leaf.on)continue;
    const x=leaf.x/TILE,z=leaf.y/TILE;
    const y=elevation(game.world,x,z)+leaf.life*.00023;
    if(!view.inFrame(view.onScreen(x,y,z),.33))continue;
    const drift=t*4.75+leaf.spin;
    const petal=leaf.art==='frangipani'||leaf.art.startsWith('petal');
    const c=leaf.art==='leaf_green'?0x56a035:leaf.art==='leaf_lime'?0xb0d544:
      leaf.art==='frangipani'?0xffefc2:leaf.art==='petal_red'?0xf64a47:0xff94b6;
    m.group(x,y,z,drift,()=>{
      for(const d of sides) {
        m.tri([0,0,-.078],[d*.043,.02,.03],[0,0,.078],d<0?c:shade(c,1.265));
        if(petal)m.ellipsoid(d*.022,.012,.031,.024,.011,.034,c,5,4);
      }
    },Math.min(1,leaf.life/631),.514*Math.sin(drift*.61),drift*.857);
  }
}

export function neighbours(scene) {
  const {game,renderer:r,dt,now,view,light,clock,calm}=scene;
  boardwalk(scene);
  const low=game.lowFx||game.fxTrim||game.desktopEco||game.heatLevel>=2||scene.crowd>1;
  // Match the local camera footprint rather than the long view frustum.
  // An orbit alone must never dismiss a bird a step from the player.
  const span=Math.max(11,Math.min(37,view.distance*1.237));
  const w=span*Math.min(1.849,view.width/view.height)*TILE,h=span*TILE;
  const left=view.x*TILE-w/2,top=view.z*TILE-h/2;
  r.amb.update(game,dt,now,left,top,w,h,light.night,r.weather.state,low,calm);
  if(low||r.weather.state.roofed)return;
  if(calm)return;
  const hero=scene.heroPos;
  r.critters.update(dt,{world:game.world,zone:game.currentZoneName,night:light.night,
    px:hero.x*TILE,py:hero.z*TILE,low:scene.small,calm},left,top,w,h);
  flock(scene,clock);
  garden(scene,clock);
  leaves(scene,clock);
}
