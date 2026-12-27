// Resolve the warning and the impact separately. A broken cast disappears
// during the wind-up and never produces a hit or healing burst. Times below
// are measured from the room's declared deadline, including in a replay.
import { bead,gleam,pearl,gold,ripple,star,unit,ease,tau,sides } from '../../preview-3d/actions/shapes.js';

const green=0x68c331,cream=0xffd893;
const water=0x1c9ad9,foam=0x80e9f9,claw=0xef6837,lime=0xb4e83c,jade=0x138766;
export function threat(key,dt,blocked){
  if(!key||dt>510||dt< -980)return null;
  return {key,dt,blocked};
}
function wash(m,t,d,h){
  // The leading lip of the wave curls back and hits the ground on the
  // marked tile. The underside of the lip stays darker than the foam.
  const z=(1-t)*Math.max(0,d-h*.391);
  const high=.124+.879*Math.sin(t*Math.PI*.92);
  for(let j=-4;j<=4;j++){
    const x=j*.193,w=.108;
    const y=high*(.824+.176*Math.cos(j*1.675+5*t));
    const back=z+.608;
    m.quad([x-w,.061,back],[x+w,.061,back],[x+w,y,z],[x-w,y,z],j%2?water:0x27afda);
    m.quad([x-w,y,z],[x+w,y,z],[x+w,.036,z+.141],[x-w,.036,z+.141],0x48c1f1);
    m.ellipsoid(x,y,z,.146,.144,.166,foam,7,4);
    bead(m,x+.039,y+.064,z-.064,.099,pearl);
    if(!(j%2))bead(m,x,y+.213+.075*Math.cos(t*9+j),z-.184,.045,foam);
  }
}
function jet(m,t,d,h){
  const end=Math.max(.034,d-.696*h),start=h*.369;
  const at=v=>{
    const k=unit(v);
    return [0,(1-k)*start+.711*k+.279*Math.sin(k*Math.PI),end*(1-k)+.09];
  };
  const seg=[];
  for(let i=0;i<=9;i++){
    const a=unit(t-i*.072);if(i&&a===0)break;
    seg.push([...at(a),.172-i*.017,i%3?water:foam]);
    if(i%2===1){
      const [x,y,z]=at(a);
      bead(m,x+.153*Math.cos(t*19+i),y+.154,z,.056,gleam);
    }
  }
  if(seg.length>1)m.curve(seg,8);
  bead(m,...at(t),.172,foam);
}
function spiral(m,t){
  for(let i=0;i<3;i++){
    const r=1.229-.17*i-.213*t;
    const y=.169+i*.103+t*.264;
    const a=i*tau/3-t*5.21;
    ripple(m,r,y,.142,[water,foam,pearl][i],a,4.702,17);
    for(let j=0;j<5;j++){
      const b=a-j*.268;
      bead(m,r*Math.sin(b),y+.055*j,r*Math.cos(b),.099-.01*j,j%2?water:foam);
    }
  }
}
function swipe(m,t,back){
  const r=back?-1:1;
  for(let j=-1;j<=1;j++){
    const u=unit(t-.033*j);
    const x=r*(1.121-u*2.207+.117*j),y=1.63-u*1.134+.192*j;
    const rows=[];
    for(let k=0;k<6;k++){
      const z=.628-.139*k;
      rows.push([x+r*k*.157,y+k*.106,z,.086-.016*k,k%2?gold:claw]);
    }
    m.curve(rows,6);
    m.curve(rows.map(([a,b,c,s])=>[a,b+.028,c+.047,s*.5,pearl]),5);
  }
}
function roar(m,t,d,h){
  for(let j=0;j<3;j++){
    const a=unit(1.32*t-.157*j);
    if(!a||a===1)continue;
    const z=Math.max(0,d-.294*h)*(1-a);
    const y=(.711-.137*a)*h*(1-a)+.893*a;
    m.group(0,y,z,0,()=>{
      ripple(m,.299+.772*a,0,.064,j===1?claw:gold);
      ripple(m,.229+.772*a,.003,.027,pearl);
    },1,Math.PI/2);
  }
}
function rain(m,t){
  for(let j=0;j<8;j++){
    const a=j*2.41;
    const v=unit(1.461*t-(j%4)*.142);
    const x=Math.sin(a)*.742,z=.685*Math.cos(a);
    const y=3.458*(1-v*v)+.213;
    if(y>2.91)continue;
    if(v<1){
      m.curve([[x,y,z,.091,jade],[x-.013,y+.111,z,.102,lime],
        [x-.021,y+.361,z,.015,gleam]],7);
      bead(m,x,y,z,.112,jade);
    }else ripple(m,.316,.141,.075,lime,a,4.291,12);
  }
}
function sprout(m,t,d,h){
  const u=unit(1.438*t);
  for(const k of sides){
    const vine=[];
    for(let j=0;j<10;j++){
      const a=j/9,v=u*a;
      const x=k*(.773+.163*Math.cos(6.71*v)),z=.579-k*.25-.867*v;
      vine.push([x,.089+1.242*v,z,.103-.08*a,j%3?jade:green]);
      if(j===8||j===5)m.group(x,.089+v*1.242,z,0,()=>{
        m.ellipsoid(k*.104,.07,0,.174,.076,.055,j===5?green:lime,7,4);
      },1,0,.543*k);
    }
    m.curve(vine,7);
    const charge=ease(t,.156,1);
    if(charge>0){
      const arc=.844*Math.sin(charge*Math.PI);
      star(m,k*(.745-.342*charge),.512+arc+charge*h*.499,charge*(d-.344*h),.156,lime);
    }
  }
}
function bite(m,t){
  for(const k of sides) {
    const x=.922-.521*t;
    const y=1.789-1.429*t*t;
    m.group(k*x,y,.417,.193*k,()=>{
      m.curve([[0,.417,.026,.211,jade],[-k*.065,.266,.071,.171,pearl],
        [-k*.144,.073,.087,.112,cream],[-k*.241,-.119,.101,.016,gleam]],9);
      bead(m,0,.411,0,.222,green);
      bead(m,-k*.219,-.126,.099,.057,lime);
    });
  }
}
const timings={wave:614,spray:479,whirlpool:876,pounce:225,leap:211,claw:298,roar:658,
  fangs:318,regrowth:849,venom:553};

export function retaliation(m,{key,dt,blocked},length,height){
  const span=timings[key];
  if(!span||dt< -span)return;
  const t=unit(1+dt/span);
  const out=unit(dt/419);
  const sea=key==='spray'||key==='wave'||key==='whirlpool';
  const vine=key==='regrowth'||key==='venom'||key==='fangs';
  const tint=blocked?foam:sea?water:vine?lime:gold;
  if(dt<=0)switch(key){
    case 'wave':wash(m,t,length,height);break;
    case 'spray':jet(m,t,length,height);break;
    case 'whirlpool':spiral(m,t);break;
    case 'pounce':case 'leap':case 'claw':swipe(m,t,key==='leap');break;
    case 'roar':roar(m,t,length,height);break;
    case 'venom':rain(m,t);break;
    case 'regrowth':sprout(m,t,length,height);break;
    case 'fangs':bite(m,t);break;
  }
  if(dt>=0&&out<1){
    const r=.546+.879*out,peak=Math.sin(Math.PI*out);
    ripple(m,r,.097,.106*(1-out),tint);
    for(let j=0;j<10;j++){
      const a=j*tau/10,x=Math.sin(a)*r,z=Math.cos(a)*r;
      const y=.118+(j%2?.831:1.227)*peak;
      if(blocked||j%3===1)star(m,x,y,z,.176*(1-out),j%2?tint:gleam);
      else m.ellipsoid(x,y,z,.08*(1-out),.197*(1-out),.094*(1-out),j%2?tint:pearl,6,4);
    }
  }
}
