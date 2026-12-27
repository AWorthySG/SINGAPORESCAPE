import { pearl,gold,gleam,red,brass,mint,sides,tau,bead,badge,star,stroke,
  loop,pos,ripple,fountain,unit,ease } from './shapes.js';
import { razor,sparks,heal,crack } from './strike.js';

const incense=0x9988b2,cinder=0x754560,ember=0xee5924,halo=0xfffac6;
function cross(m,r,c){
  m.block(0,0,0,r*.245,r*1.721,r*.241,c,r*.04);
  m.block(0,r*.243,0,r*1.196,r*.256,r*.244,c,r*.04);
  m.rod(0,r*.243,-.171*r,0,r*.243,.171*r,r*.161,halo,7);
}
function arch(m,r,c){
  for(const d of sides){
    const pts=[[.214*d,0,0],[.214*d,.384,0],[.158*d,.492,0],[0,.619,0]];
    stroke(m,pts,.029,c,6);
    bead(m,.214*d,0,0,.049,gleam);
  }
  cross(m,r,halo);
}
function windowLight(m,o){
  for(let j=0;j<9;j++){
    const a=tau*j/9+.283*o.t;
    const u=unit(o.t*1.246-.106*(j%3));
    m.group(...pos(a,.704,.117),a,()=>arch(m,.178,j%2?gold:pearl),Math.sin(u*Math.PI),-.062);
  }
  ripple(m,.736,.074,.067*o.v,gold);
}
export function priest(m,o){
  const {slot,hit,t,v,c,l}=o;
  if(hit){
    if(slot==='B'){
      const r=.181+.573*t;
      for(let j=0;j<7;j++){
        const a=j*tau/7-.175*t;
        const h=1.973+.283*(j%3);
        razor(m,pos(a,r,h),pos(a,r,.018),.103,j%2?gleam:gold,pearl,v);
      }
      m.group(0,1.009+.224*v,-.243,t*.891,()=>cross(m,.662,gold),v);
      ripple(m,1.243*t,.082,.177*v,gleam);
    }else{
      stars(m,o);
      if(slot==='X')m.group(0,.614+.442*t,-.416,0,()=>cross(m,.417,halo),v);
    }
    return;
  }
  if(slot==='C'){
    windowLight(m,o);
    heal(m,o,mint,3);
  }else if(slot==='T'){
    for(let j=0;j<3;j++){
      const a=t*1.917+tau*j/3;
      m.group(...pos(a,.632,.167+.808*t),a,()=>cross(m,.199,mint),v);
      ripple(m,.514+.071*j,.051+.121*t+.079*j,.034*v,j===1?gold:mint);
    }
  }else if(slot==='X'){
    for(const d of sides)for(let j=0;j<4;j++){
      const x=d*(.48+.087*j);
      const k=unit(t*1.419-.136*j);
      razor(m,[x,.336,-.176],[d*.679,.947+.357*k-.141*j,-.287-.127*j],.08,
        j%2?pearl:gold,halo,Math.sin(k*Math.PI));
      star(m,x,.665+.587*k-.103*j,-.113,.1*Math.sin(k*Math.PI),gleam);
    }
    ripple(m,.411,1.441+.246*v,.071*v,gleam);
  }else if(slot==='B'){
    m.group(0,1.643+.254*v,-.257,0,()=>{
      loop(m,0,0,0,.271,.271,.036,gold,16);
      for(let j=0;j<12;j++){
        const a=t*.628+j*tau/12;
        const point=r=>[Math.sin(a)*r,Math.cos(a)*r,0];
        razor(m,point(.239),point(.668-.156*(j%2)),.057,gold,gleam);
      }
      badge(m,0,0,.046,.216,pearl,6);
    },v,-.443);
  }else{
    for(let j=0;j<4;j++){
      const a=j*1.571+2.48*t;
      const dist=.498-.314*ease(t,.156,.511);
      star(m,-.421+dist*Math.sin(a),.842+dist*Math.cos(a),.534+t*.29,.142*v,j%2?c:gleam);
    }
  }
}
function stars(m,o){
  for(let j=0;j<8;j++){
    const a=j*2.4+.413*o.t;
    star(m,...pos(a,.291+.396*o.t,.312+o.t*(.396+.193*(j%4))),o.v*.15,j%2?gleam:pearl);
  }
}

function flame(m,t){
  const sway=.073*Math.sin(t*7);
  m.sweep([[0,0,0,.037,ember],[0,.121,0,.143,ember],
    [sway,.258,0,.103,gold],[-sway,.369,0,.061,gold],[sway,.52,0,.003,halo]],7);
  m.sweep([[0,.032,.096,.017,gold],[0,.151,.099,.084,gleam],
    [sway*.374,.336,.096,.006,halo]],6);
}
function lit(m,o,n,tower){
  for(let i=0;i<n;i++){
    const t=unit(o.t*1.443-.111*(i%5));
    const a=i*tau/n+.854*t;
    if(t<=0||t>=1)continue;
    const k=Math.sin(t*Math.PI);
    const r=tower?.311+.106*(i%3):.624;
    const h=tower?.17+(i%3)*.427*k:.053+.163*t;
    m.group(...pos(a,r,h),a,()=>flame(m,t+i),k*(tower?1.821:1.101),tower?.11:.207,i*.41-.851);
  }
}
export function zealot(m,o){
  const {slot,t,v,c,l,hit}=o;
  if(hit){
    if(slot==='B'){
      lit(m,o,12,true);
      crack(m,{...o,c:ember,l:gleam},8,1.239);
      for(let j=0;j<4;j++){
        const a=j*1.571+t*4.146;
        razor(m,pos(a,.401,.036),pos(a+.947,.496,1.295+.902*v),.123,gold,halo,v);
      }
    }else if(slot==='T'){
      lit(m,o,5,false);
      fountain(m,o,8,i=>m.block(0,0,0,.164,.033,.128,i%3?cinder:ember,.011),1.282,.964);
    }else{
      const count=slot==='Z'?4:7;
      for(let j=0;j<count;j++){
        const a=j*2.4+.655*t;
        m.group(...pos(a,.412,.413+.571*t),a,()=>flame(m,t+j),v,.143);
      }
      if(slot==='X')sparks(m,{...o,c:red,l:gold},9,.722);
      if(slot==='C')stars(m,o);
    }
    return;
  }
  if(slot==='C'){
    heal(m,o,mint,4);
    for(const d of sides)m.group(.547*d,.456+.217*t,.297,d*.166,()=>flame(m,t+d),v*1.106);
  }else if(slot==='T'){
    for(let i=0;i<9;i++){
      const a=i*2.4+1.174*t;
      const k=unit(1.439*t-.134*(i%4));
      m.group(...pos(a,.445+.427*k,.163+1.134*k),a+.126,()=>{
        m.block(0,0,0,.158,.049,.131,i%3?incense:ember,.012);
      },Math.sin(Math.PI*k),3.183*t,5.619*t);
    }
    ripple(m,.727,.042,.087*v,cinder);
  }else if(slot==='B'){
    lit(m,o,8,false);
    for(const d of sides)m.group(d*.559,.612+.207*v,-.089,d*.321,()=>{
      cross(m,.354,gold);
      m.group(0,.254,0,0,()=>flame(m,t+d));
    },v,-.243,-d*.352);
  }else if(slot==='X'){
    for(const d of sides){
      const pts=[];
      for(let j=0;j<7;j++){
        const k=j/6;
        pts.push([d*(.479+.261*Math.sin(2.431*k)),.14+.774*k,.079+.285*Math.sin(t*tau+k*3.247)]);
      }
      stroke(m,pts,.031*v,red);
      m.group(...pts.at(-1),0,()=>flame(m,t+d),v);
    }
  }else{
    for(let j=0;j<5;j++){
      const a=t*2.673+j*.417-1.766;
      const h=.729+.186*Math.sin(a);
      const b=a+.317;
      razor(m,pos(a,.732,h),pos(b,.863,h+.213),.073,ember,l,v);
    }
  }
}
