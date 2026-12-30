import { TILE } from '../config.js';

// Everything here is a drawing of one recorded contact. In particular,
// a cleave carries its own origin, victim centres and farthest pierced
// point. Turning, running away or switching target must not drag the trail.
const ivory=0xfff5c7;
const turn=(a,b,fallback)=>{
  const x=b.x-a.x,z=b.z-a.z;
  return x*x+z*z>.0001?Math.atan2(x,z):fallback;
};

// The glint represents light and should read from either hand, including
// when the camera is behind the cut. Flat reversed faces turn black.
function glint(m,a,b,c,d,colour) {
  m.vertex(...a,0,1,0,colour);m.vertex(...b,0,1,0,colour);m.vertex(...c,0,1,0,colour);
  m.vertex(...a,0,1,0,colour);m.vertex(...c,0,1,0,colour);m.vertex(...d,0,1,0,colour);
}

function crescent(m,r,time,dir,colour,heavy,lean) {
  // Two slopes meet along the cutting edge. Both ends thin to a point.
  // The blade accelerates into the contact and the tail catches up.
  const arc=heavy?2.51:2.28;
  const front=Math.min(1,2.23*time),back=Math.max(0,(time-.211)/.789);
  if(back>=front)return;
  const steps=lean?(heavy?10:7):heavy?20:13;
  const width=(heavy?.173:.136)*Math.min(1,(1-time)*2.4);
  let p,q,u;
  for(let i=0;i<=steps;i++){
    const f=i/steps,a=dir*arc*(back+(front-back)*f-.493);
    const x=Math.sin(a),z=Math.cos(a);
    const w=width*Math.sin(Math.PI*f)*(.403+.941*f);
    const h=(f-.51)*(heavy?.329:.158),v=r-w;
    const inner=[x*v,h-w*.321,z*v];
    const edge=[x*r,h+w*.298,z*r];
    if(lean){
      if(i)glint(m,p,q,edge,inner,i+1>=steps?ivory:colour);
    }else{
      const ridge=[x*(r-w*.23),h+w*.458,z*(r-w*.23)];
      if(i){
        glint(m,p,u,ridge,inner,i===steps?ivory:colour);
        glint(m,u,q,edge,ridge,i<steps*.35?colour:ivory);
      }
      u=ridge;
    }
    p=inner;q=edge;
  }
}

// A short four-sided flash, always aligned with the weapon's forward
// axis (+Z). The old standing cone pointed straight up at every yaw.
function pierce(m,start,end,t,colour) {
  const tip=start+(end-start)*Math.min(1,t*3.2);
  const back=start+(end-start)*Math.max(0,(t-.173)/.827);
  if(tip<=back)return;
  const neck=tip-Math.min(.199,(tip-back)*.27);
  const w=.082*Math.min(1,4*(1-t));
  const a=[-w,0,neck],b=[0,.71*w,neck],c=[w,0,neck],d=[0,-w*.71,neck];
  const point=[0,0,tip],tail=[0,0,back];
  m.tri(a,b,point,ivory);m.tri(b,c,point,ivory);
  m.tri(c,d,point,colour);m.tri(d,a,point,colour);
  m.tri(a,b,tail,colour);m.tri(b,c,tail,ivory);
  m.tri(c,d,tail,colour);m.tri(d,a,tail,colour);
}

function shock(scene,e,pt,t,colour,lean){
  let radius=28;
  for(const f of e.foes||[])radius=Math.max(radius,Math.hypot(f.x-e.tx,f.y-e.ty)+12);
  const w=radius/TILE*Math.min(1,t*2.5),life=1-t;
  scene.marks.ring(pt.x,pt.z,w,colour,.018+.089*life,life);
  if(scene.calm||!w)return;
  // Broken radial seams stop just inside the moving front. Conform to the
  // ground using the marks pass, including when the blow lands on stairs.
  const steps=lean?4:6;
  for(let i=0;i<steps;i++){
    const a=i*6.283185/steps+.42;
    const x=w*Math.sin(a),z=w*Math.cos(a);
    const u=pt.x+.438*x-.103*z,v=pt.z+.438*z+.103*x;
    scene.marks.line(pt.x,pt.z,u,v,.041*life,ivory,life);
    scene.marks.line(u,v,pt.x+.836*x,pt.z+.836*z,.031*life,colour,life);
  }
}

function slash(scene,pt,yaw,t,d,colour,lean,swipe=false) {
  const m=scene.mesh,n=swipe&&!scene.calm?3:1;
  for(let i=0;i<n;i++){
    const y=pt.y+.547+.123*i;
    m.group(pt.x,y,pt.z,yaw,()=>crescent(m,.613,t,d,colour,false,lean||swipe),
      1,.087,d*(swipe?.601:-.526));
  }
}

export function cut(scene,e,pt,t,colour,ground) {
  if(t<=0||t>=1)return;
  const {mesh:m}=scene,dir=e.dir<0?-1:1;
  const lean=!!(scene.calm||scene.small||scene.crowd||scene.game.lowFx||scene.game.fxTrim);
  const yaw=Number.isFinite(e.ang)?Math.PI/2-e.ang:scene.heroPos.yaw;
  if(e.thrust)return m.group(pt.x,pt.y+.647,pt.z,yaw,()=>pierce(m,-.617,.414,t,colour));
  if(e.type==='slash'&&e.jobClass){
    // The player's hand already draws a full weapon trail. Keep its
    // contact at the victim short and on the correct diagonal.
    const k=Math.sin(t*Math.PI),h=.073*k;
    const x=(t-.452)*.303;
    return m.group(pt.x,pt.y+.682,pt.z,yaw,()=>{
      const a=[x-.381*k,0,.175],b=[x,.012,.225],c=[x+.354*k,0,.186];
      glint(m,a,[x,h,.214],c,b,ivory);
      glint(m,a,b,c,[x,-h*.623,.212],colour);
    },1,.071,-.66*dir);
  }
  if(e.type!=='cleave'||!Number.isFinite(e.tx+e.ty))
    return slash(scene,pt,yaw,t,dir,colour,lean,e.type==='swipe');
  const target=ground(scene,e.tx,e.ty,6),a=turn(pt,target,yaw);
  if(e.style==='pierce'){
    const to=Number.isFinite(e.ex+e.ey)?ground(scene,e.ex,e.ey,6):target;
    const len=Math.hypot(to.x-pt.x,to.z-pt.z),dy=pt.y-to.y;
    m.group(pt.x,pt.y+.646,pt.z,turn(pt,to,a),()=>{
      pierce(m,.164,Math.hypot(len,dy)+.299,t,colour);
    },1,Math.atan2(dy,len));
  }else if(e.style==='slam')shock(scene,e,target,t,colour,lean);
  else if(e.style==='sweep'){
    const r=Math.min(4.75,.9*(e.r||72)/TILE+.193);
    const rise=Math.atan2(pt.y-target.y,r);
    m.group(pt.x,pt.y+.701,pt.z,a,()=>crescent(m,r,t,dir,colour,true,lean),1,rise,-.192);
  }else{
    // Draw contact only at confirmed victims. Keep the primary and pare
    // down secondary trails in crowds without affecting who takes damage.
    const flurry=e.style==='flurry',n=Math.min(e.foes?.length||0,scene.calm?0:lean?2:5);
    for(let i=0;i<=n;i++){
      const f=i?e.foes[i-1]:null;
      const at=f?ground(scene,f.x,f.y,6):target;
      const hand=i%2?-1:1;
      if(!flurry)slash(scene,at,a,t,hand,colour,lean||i>0);
      else{
        const u=(t-.038*i)/(1-.038*i);
        if(u<=0)continue;
        if(u<.69)slash(scene,at,a,u/.69,hand,colour,true);
        if(u>.31&&!scene.calm)slash(scene,at,a,(u-.31)/.69,-hand,colour,true);
      }
    }
  }
}
