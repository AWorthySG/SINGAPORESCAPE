import { gold,gleam,pearl,red,brass,green,teal,mint,sides,tau,bead,loop,star,stroke,
  pos,ripple,unit,ease } from './shapes.js';
import { razor,sparks,contacts } from './strike.js';

const leaf=0x79b94b,pine=0x267353;
export function leaves(m,o,count,ground=false){
  for(let i=0;i<count;i++){
    const k=unit(1.531*o.t-(i%6)*.099);
    if(k===0||k===1)continue;
    const a=i*2.4+k*(ground?.681:2.896);
    const b=Math.sin(k*Math.PI);
    const h=ground?.079+.147*b:.131+k*(1.03+.176*(i%3));
    m.group(...pos(a,.681+.159*Math.sin(a*2),h),a,()=>{
      const foot=[0,-.193,0],tip=[0,.202,.132],mid=[0,0,.004];
      for(const d of sides){
        const point=[d*.103,.006,.06];
        m.tri(foot,point,mid,d<0?teal:pine);
        m.tri(mid,point,tip,i%2?green:leaf);
      }
      m.rod(...foot,...mid,.011,gleam,4);
    },b**.61,ground?.411:k*4.178,i*.223+.542);
  }
}
function wing(m,o,d){
  for(let i=0;i<5;i++){
    const k=unit(o.t*1.492-i*.111);
    const a=.58+i*.289;
    const start=[.421*d,.823-i*.054,-.138];
    const v=Math.sin(k*Math.PI);
    const tip=[d*(.519+Math.sin(a)*.628*v),.82+Math.cos(a)*.734*v-i*.054,-.441];
    razor(m,start,tip,.101,i%2?brass:gold,gleam,v);
  }
}
export function bind(m,o,x=0,y=.371,z=0,c=gold) {
  const {t,v}=o;
  const k=ease(t,.023,.644);
  for(let j=0;j<3;j++)m.group(x,y+.096*j,z,0,()=>{
    ripple(m,.846-.385*k,0,.067*v,j===1?gleam:c);
  },1,.247*(1-j),.332*(1-j));
  for(const d of sides){
    const a=.919*d+.298;
    const p=pos(a,.847-.385*k,y+.102);
    m.rod(...p,...pos(a,1.062,.019),.021*v,c,6);
    m.group(...pos(a,1.058,.049),a,()=>{
      m.frustum(0,.087,0,.032,.048,.241,brass,6);
      m.frustum(0,.205,0,.081,.083,.041,c,6);
    },v,.321);
  }
}
export function archer(m,o){
  const {slot,t,v,c,l,hit}=o;
  if(hit){
    if(slot==='T')return bind(m,o);
    if(slot==='B')return contacts(m,o,6,(m,p,i)=>{
      const a=i*2.4;
      const [x,,z]=pos(a,.169+.243*(i%2));
      const h=.396+.196*(i%3);
      razor(m,[x-.298,h+1.056,z],[x,h,z],.052,c,l,p.v);
      star(m,x,h,z,.198*p.v,gleam);
      ripple(m,.319+p.t*.613,.059,.059*p.v,c,a,1.432,7);
    });
    if(slot==='X')for(const d of sides){
      const u=ease(t,.116,.718);
      razor(m,[d*.738,.783+.572*u,-.257],[d*.123,.674,-.441],.092,gold,gleam,v);
    }
    return sparks(m,o,slot==='C'?9:5);
  }
  if(slot==='X'){
    for(const d of sides)wing(m,o,d);
  }else if(slot==='T'){
    for(let j=0;j<3;j++)m.group(.217,.716,.659+.203*j+.27*t,0,()=>{
      loop(m,0,0,0,.134+j*.034,.134+j*.034,.02,gold,11);
    },v);
  }else if(slot==='C'){
    for(const d of sides)for(let j=0;j<3;j++){
      const u=unit(1.517*t-.227*j),w=Math.sin(u*Math.PI),z=.316-.969*u;
      const x=.476*d;
      stroke(m,[[x-.126,.052,z+.167],[x,.054,z],[x+.126,.052,z+.167]],.031*w,j%2?mint:c);
      star(m,x,.118+.119*u,z,.105*w,gleam);
    }
  }else if(slot==='B'){
    for(const d of sides)for(let i=0;i<4;i++){
      const k=unit(1.538*t-.169*i);
      const p=[d*(.496+.084*i),.23+.312*k,.351-.131*i];
      razor(m,p,[d*(.486+.118*i),.421+1.483*k,.53*k],.063,c,i%2?l:gleam,Math.sin(k*Math.PI));
    }
    ripple(m,.679+.263*t,.042,.057*v,gold);
  }else{
    for(let i=0;i<2;i++){
      const u=unit(1.854*t-.823*i);
      const a=1.167+.176*u;
      for(const d of sides){
        razor(m,[d*.447,.326+.186*i,.295],[d*.248,.48+i*.168,a],.057,c,l,Math.sin(u*Math.PI));
      }
    }
  }
}

function featherSeal(m,o){
  const {t,v,c,l}=o;
  for(const d of sides)m.group(.512*d,.501+.189*t,.276,d*.796,()=>{
    for(let j=0;j<6;j++){
      const y=.093*j-.263;
      const width=.174*Math.sin((j+1)/7*Math.PI);
      for(const s of sides)m.tri([0,y,.024],[s*width,y+.138,0],[0,y+.063,.009],j%2?leaf:c);
    }
    m.rod(0,-.322,0,0,.324,.044,.015,l,6);
  },v,0,-d*(.83-.633*ease(t,.023,.468)));
}
// The longbow charges its following attack. These buffs do not loose
// arrows or invent an impact on an unhurt enemy.
export function ranger(m,o){
  const {hit,slot,t,v,c,l}=o;
  if(hit)return sparks(m,o);
  if(slot==='C')return leaves(m,o,14);
  if(slot==='T'){
    for(let i=0;i<7;i++){
      const a=.741+.79*i,k=unit(t*1.471-.154*(i%4));
      m.group(...pos(a,.737,.024),a,()=>{
        for(let j=0;j<3;j++)m.frustum(0,.177+j*.171,0,.181-.024*j,.005,.302,j%2?pine:leaf,6);
        m.frustum(0,.074,0,.036,.038,.152,brass,6);
      },Math.sin(k*Math.PI));
    }
    ripple(m,.912,.029,.063*v,c);
  }else if(slot==='B'){
    const width=.471+.161*v;
    m.group(.043,.822,.857,.16,()=>{
      for(const d of sides){
        const p=[];
        for(let j=0;j<=8;j++){
          const x=width*(j/4-1),y=Math.sin(j*Math.PI/8);
          p.push([x,y*d*.311*v,-.041*x*x]);
        }
        stroke(m,p,.028,d<0?gold:l);
      }
      loop(m,0,0,.021,.215,.211,.043,red,16);
      star(m,0,0,.038,.144,gleam);
    },v);
    for(const d of sides)wing(m,{...o,t:unit(t*1.27)},d);
  }else if(slot==='X'){
    featherSeal(m,o);
    for(let j=0;j<4;j++){
      const a=j*1.571+.742;
      ripple(m,.694+.228*v,.026,.087*v,j%2?gleam:c,a,1.381,8);
    }
  }else{
    for(let i=0;i<4;i++){
      const a=i*tau/4+1.117*t;
      m.group(.118,.693,.954,0,()=>{
        const y=.337-.166*ease(t,.19,.668);
        stroke(m,[[-.161,y+.136,0],[0,y,0],[.161,y+.136,0]],.03,i%2?gold:c);
      },v,.071,a);
    }
    star(m,.118,.693,.976,v*.138,gleam);
  }
}
