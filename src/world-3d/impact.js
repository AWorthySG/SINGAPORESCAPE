// Draw from the renderer's impact pool. The game already schedules contact,
// travel, secondary blows and milestones, so switching views must not create
// new bursts or advance a second clock.
import { TILE } from '../config.js';
import { badge } from '../preview-3d/models/figure.js';
import { clamp } from '../preview-3d/camera.js';
import { FX_KIND as K, juicePop } from '../render/combatfx.js';
import { fxImage } from '../render/fxart.js';
import { fxGlow } from '../render/fxdepth.js';
import { drawStamp, textStamp, STAMP_LOOKS, stampRes } from '../render/namepill.js';
import { elevation } from './view.js';
import { pigment } from './groves.js';

function position(scene,x,y) {
  const u=x/TILE,v=y/TILE;
  const z=v+elevation(scene.game.world,u,v);
  return {x:u,z,y:elevation(scene.game.world,u,z)};
}

function sparkArc(m,s,c,t,r) {
  const n=s.k===K.GUST?15:10;
  const span=s.k===K.GUST?4.6:s.k===K.SWIRL?3.6:1.38;
  const point=(v,k)=>{
    const a=(v-.5)*span;
    const d=r*(s.k===K.GUST?.22+.78*v:1)-k*Math.sin(Math.PI*v);
    return [d*Math.cos(a),d*Math.sin(a)*s.sq,.142*v];
  };
  let a=point(0,0),b=a;
  for(let i=1;i<=n;i++){
    const x=point(i/n,0),y=point(i/n,.072*(1-t));
    m.quad(a,b,y,x,i<n-2?c:0xfff5bc); a=x;b=y;
  }
}

// Shapes live in the impact mesh. A tapered hot tip uses eight faces
// in place of a capped cylinder and still reads as the spark slows.
function streak(m,x,y,z,view,s,k,colour) {
  const vx=s.vx*.81,vy=-s.vy*.81;
  const r=k*.576,inv=r/(Math.hypot(vx,vy)||1);
  const dx=view.right[0],dz=view.right[2];
  const side=vy*inv,up=vx*inv;
  const tip=[x+dx*.178*vx,y+.178*vy,z+dz*.178*vx];
  const tail=[x-dx*vx,y-vy,z-dz*vx];
  const a=[x+side*dx,y-up,z+side*dz],b=[x-r*dz,y,z+r*dx];
  const c=[x-side*dx,y+up,z-side*dz],d=[x+r*dz,y,z-r*dx];
  m.tri(a,b,tip,0xfff7d5);m.tri(b,c,tip,0xfff7d5);
  m.tri(c,d,tip,colour);m.tri(d,a,tip,colour);
  m.tri(a,b,tail,colour);m.tri(b,c,tail,colour);
  m.tri(c,d,tail,colour);m.tri(d,a,tail,colour);
}

function fragment(m,k,c,paper) {
  if(paper){
    // A folded strip catches light on alternate sides as it tumbles.
    const a=[-k,-k*.392,0],b=[-k,k*.457,0],e=[0,-k*.438,k*.416],f=[0,k*.422,k*.346];
    m.quad(a,b,f,e,c);
    m.quad(e,f,[k,k*.339,-k*.346],[k,-k*.452,-k*.239],c);
    return;
  }
  const a=[-.618*k,.39*k,0],b=[.219*k,.536*k,-.318*k],d=[.534*k,-.354*k,0],e=[-.693*k,-.57*k,.069*k];
  for(const v of [[.138*k,.07*k,.445*k],[-.311*k,-.148*k,-.348*k]]){
    m.tri(a,b,v,c);m.tri(b,d,v,c);m.tri(d,e,v,c);m.tri(e,a,v,c);
  }
}

function dust(m,x,y,z,r,s,t,c) {
  // Low broken curls. Carry the wind from the original particle and
  // lift only its free end so dust never turns into solid round beads.
  const rows=[];
  const dx=s.vx*.935,dz=s.vy*.708;
  for(let i=0;i<5;i++){
    const f=i*.25,a=s.rot+f*4.672+t*2.36;
    const len=(.341+.736*f)*r;
    rows.push([x+len*Math.sin(a)+dx*f,y+r*(1.23*f-.5),
      z+len*Math.cos(a)+dz*f,r*(.027+.528*Math.sin(f*Math.PI)),c]);
  }
  m.sweep(rows,4);
}

export function impacts(scene) {
  const {game,view,mesh:m,marks,calm}=scene;
  const pool=game.cfx;
  const ui=scene.impactArt??=[];
  ui.length=0;
  if(game.photoMode)return;
  let count=0;
  const limit=game.lowFx?20:scene.crowd>1?30:scene.crowd||game.fxTrim||scene.small?52:114;
  for(let i=0;i<pool.live;i++){
    const s=pool.slots[i],kind=s.k;
    if(s.delay>0||s.fresh||s.life<=0)continue;
    const life=s.life/s.max,t=1-life;
    if(kind===K.LABEL) {
      if(s.a===1&&game.ui?.phoneField?.busy) continue;
      // Life levels may queue while travelling. They belong above the
      // current player even after a train or a camera turn.
      const p=s.a===1?scene.heroPos:position(scene,s.ex,s.ey+44);
      const pt=view.onScreen(p.x,p.y+(s.a===1?2.26:1.9),p.z);
      if(pt)ui.push({s,pt});
      continue;
    }
    if(calm&&kind!==K.RING)continue;
    if(kind===K.TRACER) {
      const a=position(scene,s.x,s.y+4),b=position(scene,s.ex,s.ey+8);
      const c=life*.85+.15;
      m.rod(b.x+c*(a.x-b.x),b.y+c*(a.y-b.y)+.81,b.z+c*(a.z-b.z),b.x,b.y+.81,b.z,
        .027*life,pigment(s.col),5);
      continue;
    }
    // Continue scanning for labels, projectile tracers and warning rings,
    // but stop projecting secondary sparks once their quota is spent.
    if(count>=limit&&kind!==K.RING)continue;
    const flat=kind===K.RING&&s.sq<.69;
    const p=position(scene,s.ex,s.ey+(flat?-7:kind===K.CLOUD?-2:8));
    const dx=(s.x-s.ex)/TILE,dy=(s.ey-s.y)/TILE;
    const x=p.x+dx*view.right[0],z=p.z+dx*view.right[2];
    const y=p.y+Math.max(.052,(kind===K.CLOUD?.136:.758)+dy);
    const pt=view.onScreen(x,y,z);
    if(!view.inFrame(pt,2))continue;
    if(kind===K.GLOW||kind===K.STICKER) {
      if(count++<limit&&!game.lowFx) {
        ui.push({s,pt});
        if(kind===K.GLOW&&!calm)scene.lamps.add(x,y,z,1.742,pigment(s.col,0xffca59),life*.264,false);
      }
      continue;
    }
    const c=pigment(s.col,0xfff9da);
    const width=s.size/TILE;
    if(kind===K.RING){
      const r=(s.a+(s.b-s.a)*(1-life*life))/TILE;
      if(flat||r>.57) {
        marks.ring(p.x,p.z,r,c,Math.max(.012,width*life),life);
      }else if(count++<limit&&!calm) {
        m.group(x,y,z,view.angle,()=>{
          for(let j=0;j<14;j++) {
            const a=j*.4488,b=a+.4488,h=Math.max(.01,width*life);
            const corner=(angle,n)=>[n*Math.cos(angle),n*Math.sin(angle),0];
            m.quad(corner(a,r),corner(b,r),corner(b,r+h),corner(a,r+h),c);
          }
        },1,-view.tilt);
      }
      continue;
    }
    if(count++>=limit)continue;
    const k=width*Math.min(1,life*2.51);
    switch(kind) {
      case K.SPARK: streak(m,x,y,z,view,s,k,c);break;
      case K.TWINKLE: case K.STAR: {
        const r=kind===K.TWINKLE?width*1.75*Math.sin(t*Math.PI):k;
        m.group(x,y,z,view.angle,()=>badge(m,0,0,0,r,c,kind===K.STAR?5:4),1,-view.tilt,s.rot);
        break;
      }
      case K.GUST: case K.ARC: case K.SWIRL: {
        const radius=kind===K.SWIRL?(s.a+(s.b-s.a)*t)/TILE:width;
        m.group(x,y,z,view.angle,()=>sparkArc(m,s,c,t,radius),1,-view.tilt,s.rot);
        break;
      }
      case K.BOLT: case K.RAY: {
        const dist=width*(.59+.52*t);
        m.group(x,y,z,view.angle,()=>{
          if(kind===K.RAY)m.tri([0,0,0],[dist,-.073*life,0],[dist,.073*life,0],c);
          else {
            const bend=.18*dist*Math.sin(t*5+s.a);
            m.rod(0,0,0,dist*.34,bend,0,.036*life,c,4);
            m.rod(dist*.34,bend,0,dist*.588,-bend,.08,.028*life,0xfffccf,4);
            m.rod(dist*.588,-bend,.08,dist,0,0,.022*life,c,4);
          }
        },1,-view.tilt,s.rot);
        break;
      }
      case K.CHIP: case K.CONFETTI:
        m.group(x,y,z,view.angle+s.rot*1.62,()=>fragment(m,k,c,kind===K.CONFETTI),1,.743*s.rot,s.rot);
        break;
      case K.CLOUD: dust(m,x,y,z,k,s,t,c);break;
      case K.DOT: m.ellipsoid(x,y,z,k,k*.944,k,c,6,4);break;
    }
  }
}

export function impactLabels(ctx,scene) {
  const {view,game,calm}=scene;
  for(const {s,pt} of scene.impactArt||[]) {
    const life=s.life/s.max,t=1-life;
    const unit=clamp(pt.scale/TILE,.617,2.22);
    if(s.k===K.GLOW) {
      const r=unit*s.size*(.725+.5*t);
      fxGlow(ctx,pt.x,pt.y,r,r*.79,s.col,life*.381);
      continue;
    }
    ctx.save();
    if(s.k===K.STICKER){
      const img=fxImage(s.txt);
      if(img?.naturalHeight) {
        const h=s.size*unit*juicePop(s.max-s.life,.25)*(1+s.a*t),w=h*img.naturalWidth/img.naturalHeight;
        ctx.translate(pt.x,pt.y);ctx.rotate(s.rot);
        ctx.globalAlpha=s.b*Math.min(1,life*2);
        ctx.drawImage(img,-w*.5,-h*.5,w,h);
      }
    }else{
      const ribbon=s.a===1?fxImage('fx-levelup-ribbon'):null;
      const scale=(calm?1:juicePop(s.max-s.life))*clamp(unit,1.23,1.695)*s.size;
      const res=stampRes(scale*(game.camera.dpr||1));
      const label=textStamp(ribbon?STAMP_LOOKS.fxRibbon:STAMP_LOOKS.fxLabel,s.txt,res,s.col,ribbon);
      const width=Math.min(view.width*.412,124);
      ctx.globalAlpha=Math.min(1,life*4);
      ctx.translate(clamp(pt.x,width,view.width-width),clamp(pt.y-(calm?0:22*t),22,view.height-22));
      ctx.scale(scale,scale); ctx.rotate(-.06);drawStamp(ctx,label);
    }
    ctx.restore();
  }
}
