import { arm, ease } from './joints.js';
import { gold, gleam, brass, pearl, sides, tau } from './figure.js';

export const greetings={wave:'Wave',cheer:'Cheer',heart:'Heart',here:'Over here'};
const lift=u=>ease(u,0,.18)-ease(u,.79,1);
const lerp=(a,b,k)=>a+(b-a)*k;
const coral=0xe62855,cherry=0xb91152,peach=0xff6c78,aqua=0x32d4ac;

function candy(m){
  // Two convex enamel lobes meet at the notch. A bevel around the sides
  // keeps the heart recognisable when the character turns away.
  const loop=[];
  for(let i=0;i<30;i++){
    const t=i*tau/30;
    loop.push([.207*Math.sin(t)**3,.013*(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))+.043]);
  }
  for(let i=0;i<loop.length;i++){
    const [a,b]=loop[i],[x,y]=loop[(i+1)%loop.length];
    m.quad([x,y,-.024],[a,b,-.024],[a,b,.024],[x,y,.024],b>0?peach:cherry);
    for(const d of sides){
      const z=d*.024,p=[a,b,z],q=[x,y,z],r=[x*.85,y*.85,z*2.3],s=[a*.85,b*.85,z*2.3];
      if(d>0){
        m.quad(q,p,s,r,b>.09?0xffc0b0:b>-.025?peach:0xda244e);
        m.tri([0,0,z*3.44],r,s,b>0?0xf94368:coral);
      }else{
        m.quad(p,q,r,s,b>.09?0xff988e:cherry);
        m.tri([0,0,z*3.44],s,r,coral);
      }
    }
  }
  for(const d of sides){
    m.ellipsoid(-.104,.114,.068*d,.035,.024,.013,pearl,8,4);
    m.ellipsoid(-.148,.074,.064*d,.013,.013,.008,pearl,7,4);
  }
}

function flare(m,x,y,z,size,c=gold){
  if(size<.015)return;
  m.group(x,y,z,0,()=>{
    m.ellipsoid(0,0,0,.026,.091,.036,c,5,3);
    m.ellipsoid(0,0,0,.07,.029,.021,c,5,3);
    m.ellipsoid(0,0,.022,.022,.032,.015,gleam,5,3);
  },size);
}

function pin(m){
  m.frustum(0,-.088,0,.018,.152,.218,0x167c73,10);
  m.ellipsoid(0,.073,0,.182,.18,.077,aqua,12,8);
  for(const d of sides){
    m.ellipsoid(0,.071,d*.049,.132,.13,.047,0x087b74,12,6);
    m.ellipsoid(0,.074,d*.079,.095,.096,.028,pearl,10,5);
    m.ellipsoid(0,.068,d*.101,.046,.046,.013,gold,10,5);
  }
}

export function greeting(m,kind,phase,trim){
  const k=lift(phase),t=phase*tau;
  const wave=Math.sin(3*t),bounce=.5-.5*Math.cos(3*t);
  const place=kind==='here',joy=kind==='cheer',heart=kind==='heart';
  for(const side of sides){
    const left=side<0;
    let x=.472,y=.506,z=.316;
    if(heart){
      x=.227+.102*ease(phase,.45,.63); y=.59+.078*bounce; z=.635;
    }else if(joy){
      x=.645+.073*(1-bounce);y=.881+.275*bounce;z=.17+.073*wave;
    }else if(place){
      if(!left){x=.27;y=.482+.119*bounce;z=.633;}
      else{x=.674;y=1.069+.084*wave;z=.124;}
    }else if(left){
      x=.605+.178*wave;y=1.095+.105*(1-wave*wave);z=.153+.124*bounce;
    }else{
      x=.406;y=.623;z=.348;
    }
    arm(m,side,[side*lerp(.525,x,k),lerp(.498,y,k),lerp(.221,z,k)],trim);
  }
  if(k<.018)return;
  if(heart){
    const up=ease(phase,.49,.83);
    const scale=k*(.86+.146*bounce+.282*up);
    m.group(.082*Math.sin(t)*up-.565*up,.716+.056*bounce+.881*up,.657+.227*up,
      .317*Math.sin(t),()=>candy(m),scale,-.165,.09*Math.sin(2*t));
    for(const d of sides)flare(m,d*(.335+.065*up)-.565*up,.78+.88*up+.034*d,.803,
      k*(1-up)*(.56+d*.4*wave));
  }else if(place){
    m.group(.161,.39+.1*bounce,.927,.18*wave,()=>pin(m),k);
  }else if(joy){
    for(const d of sides)for(let i=0;i<3;i++){
      const v=(phase*3+.327*i+(d===1?.29:0))%1;
      flare(m,d*(.71+.232*v),1.229+.439*v,.197+.059*i,k*Math.sin(v*Math.PI),i===1?aqua:gold);
    }
  }else{
    for(let i=0;i<3;i++){
      const u=i/2;
      m.rod(-.778+.16*u,1.321+.096*u,.237,-.855+.239*u,1.4+.123*u,.237,
        .018*k*(1+.285*wave),i===1?gold:brass,6);
    }
  }
}

// A person working, riding or attacking keeps hold of both hands. Carry
// the greeting as a small sign above the head for those two seconds.
export function signal(m,kind,phase,y){
  const k=lift(phase);
  if(k<.018)return;
  const bob=.054*Math.sin(tau*phase*3);
  m.group(0,y+bob,0,.32*Math.sin(tau*phase),()=>{
    if(kind==='heart')candy(m);
    else if(kind==='here')pin(m);
    else if(kind==='cheer'){
      flare(m,0,0,0,2);
      flare(m,.168,-.026,0,.84,aqua);
      flare(m,-.181,.044,0,1);
    }else{
      m.group(0,0,0,0,()=>{
        m.ellipsoid(0,0,0,.119,.123,.064,0xffd076,9,6);
        for(let i=-1;i<=1;i++)m.ellipsoid(.073*i,.114,0,.039,i?.081:.11,.038,0xffd076,8,4);
        m.ellipsoid(-.109,.029,0,.061,.065,.048,0xffd076,8,4);
        m.frustum(0,-.105,0,.089,.098,.072,aqua,9);
      },1,0,.486*Math.sin(tau*phase*3));
    }
  },k);
}

export function greetingPose(p) {
  const phase=p.reaction;
  if(!p.emote||!Number.isFinite(phase)||phase<0||phase>1)return null;
  const k=lift(phase),wave=Math.sin(tau*3*phase);
  return {
    nod:k*(p.emote==='here'?.093:.031)*wave,
    tilt:k*(p.emote==='wave'?.068: .026)*wave,
    jump:p.emote==='cheer'&&!p.walk?.107*k*Math.max(0,-Math.cos(3*phase*tau)):0
  };
}
