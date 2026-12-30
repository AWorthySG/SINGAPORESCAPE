import { follow } from '../regalia.js';
import { sheet, piping, tint } from '../../modelling.js';
import { finish, surface, tailoring } from '../../surfaces.js';
import { gleam, gold, ink, pearl, sides, tau } from '../figure.js';

// Construct the facing between two cut lines, measured in radians round
// the original coat. Use the same form for folds, piping and fasteners.
export function panel(m,centre,half,lower,upper,colour,options={}) {
  const {rise=.032,puff=.012,folds=1,edge,rim=.008,steps=12,rows=5,material=finish.cloth}=options;
  const value=(x,t)=>typeof x==='function'?x(t):x;
  const at=(u,v,h=0)=>{
    const x=2*u-1,a=value(centre,v)+x*value(half,v),y=value(lower,x)*(1-v)+v*value(upper,x);
    const crease=Math.sin(Math.PI*u)*(.68-.32*Math.cos(folds*tau*u));
    return follow(a,y,value(rise,v)+h+puff*crease*(.85+.15*Math.sin(Math.PI*v)));
  };
  surface(m,material,()=>{
    sheet(m,at,m.coarse?Math.min(steps,8):steps,m.coarse?Math.min(rows,3):rows,
      (u,v)=>tint(colour,.822+.162*v+.084*Math.sin(Math.PI*u)-.052*Math.cos(u*tau*folds)));
    // Turn the lower rim back into the coat. From behind the diagonal
    // opening the player sees a lining instead of a single, thin sheet.
    if(!m.coarse&&value(rise,0)>.052){
      sheet(m,(u,t)=>at(u,0,-.045*t),steps,1,tint(colour,.55),true);
      for(const u of [0,1])sheet(m,(t,v)=>at(u,v,-.035*t),1,rows,tint(colour,.61),u===1);
    }
    if(edge){
      piping(m,t=>at(t,0,.003),steps,rim,edge,5);
      if(!m.coarse)for(const u of [0,1])piping(m,t=>at(u,t,.002),rows,rim*.72,edge,4);
    }
  },tailoring);
  return at;
}

export function mount(m,angle,y,rise,draw,scale=1,roll=0,pitch=0) {
  m.group(...follow(angle,y,rise),angle,draw,scale,pitch,roll);
}

// A lens with a bevelled crown. A metal bezel casts a small shadow
// behind the stone, which has its own internal colour and table.
export function jewel(m,x,y,z,r,c,frame=gold,n=6) {
  m.group(x,y,z,0,()=>{
    surface(m,finish.metal,()=>m.lathe([
      [-.28,.74,.74,ink],[-.13,1.08,1.08,tint(frame,.65)],
      [.067,1.03,1.03,frame],[.161,.916,.916,gleam],[.154,.81,.81,frame]
    ],n,false,true));
    surface(m,finish.crystal,()=>m.lathe([
      [.123,.833,.833,tint(c,.63)],[.248,.796,.796,c],[.529,.451,.451,tint(c,1.17)],
      [.532,0,0,c]
    ],n,false,true));
  },r,Math.PI/2);
  if(!m.coarse)m.ellipsoid(x-.27*r,y+.339*r,z+.542*r,.185*r,.112*r,.046*r,pearl,6,3);
}

// Split feather ridges or fabric leaves, anchored in 3D. Each has a
// convex shaft with a darker underside and a turned, pointed tip.
export function leaf(m,base,tip,width,colour,{bend=0,lift=.016,shaft=0,twist=0}={}){
  const dx=tip[0]-base[0],dy=tip[1]-base[1],n=Math.hypot(dx,dy)||1;
  const at=(t,v)=>{
    const arc=Math.sin(t*Math.PI),k=2*v-1,w=arc*(bend+width*k*(1.28-.57*t));
    return [base[0]+dx*t-dy/n*w,base[1]+dy*t+dx/n*w,
      base[2]+(tip[2]-base[2])*t+arc*(lift*(1-k*k)+twist*k)];
  };
  const steps=m.coarse?4:7;
  sheet(m,at,steps,m.coarse?2:4,(t,v)=>tint(colour,.683+.238*t+.22*v+.106*Math.sin(v*Math.PI)));
  if(shaft&&!m.coarse)piping(m,t=>at(t*.953,.5),steps,t=>.005*(1-t)+.001,shaft,4);
  return at;
}

export function knot(m,x,y,z,r,c,centre=gold){
  surface(m,finish.cloth,()=>{
    for(const d of sides){
      const bow=(u,v)=>{
        const w=Math.sin(Math.PI*u);
        return [x+d*r*(.061+.877*u+.083*Math.sin(v*Math.PI)),
          y+r*((v-.5)*(.342+.592*u)+.102*w),z+r*(.266*w+.086*Math.cos(v*tau))];
      };
      sheet(m,bow,5,4,(u,v)=>tint(c,.73+.34*v+.14*Math.sin(u*Math.PI)),d<0);
      piping(m,t=>bow(1,t),4,.061*r,tint(c,.68),4);
      if(!m.coarse)piping(m,t=>bow(t,1),6,.032*r,tint(c,1.21),4);
    }
    m.block(x,y,z+.109*r,.426*r,.506*r,.36*r,centre,.078*r);
  });
}

export function buckle(m,x,y,z,w,h,colour=gold) {
  surface(m,finish.metal,()=>{
    m.block(x,y,z,w,h,.026,tint(colour,.62),.009);
    m.block(x,y,z+.009,w*.95,h*.931,.022,colour,.008);
    m.block(x,y,z+.021,w*.683,h*.54,.012,0x50282b,.005);
    m.rod(x-w*.112,y,z+.03,x+w*.455,y,z+.03,.009,colour,5);
  });
}
