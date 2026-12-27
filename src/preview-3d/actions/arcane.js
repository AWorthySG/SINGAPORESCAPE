import { pearl,silver,ink,gold,gleam,red,brass,mint,blue,teal,sides,tau,bead,badge,star,stroke,
  loop,pos,ripple,fountain,unit,ease } from './shapes.js';
import { razor,sparks,ward,heal,crack } from './strike.js';

const fire=0xff5d26,iris=0x9358d9,lilac=0xcf9bff,aqua=0x7eebf1,midnight=0x472077;
const elementColours={water:0x30bcec,earth:0xb8823f,wind:0x4bcf99,fire,chaos:iris,dark:midnight,blood:0xc52148};
function gem(m,r,c,l){
  m.frustum(0,r*.467,0,r*.656,0,r,c,5);
  m.frustum(0,-r*.487,0,0,r*.657,r,l,5);
}
function burst(m,o){
  const c=elementColours[o.element]||o.c;
  const {v,t}=o;
  if(o.element==='earth'){
    crack(m,{...o,c,l:gleam},7,1.34);
    fountain(m,o,6,i=>m.block(0,0,0,.249,.26,.204,i%2?brass:c,.049),1.048,.836);
  }else if(o.element==='water'){
    fountain(m,o,11,(i)=>bead(m,0,0,0,(i%3)*.031+.043,i%2?aqua:c),1.39,1.108);
    for(let i=0;i<3;i++){
      const u=unit(t*1.421-.209*i);
      ripple(m,.287+u*.917,.037+i*.017,.073*Math.sin(u*Math.PI),i%2?pearl:c);
    }
  }else if(o.element==='wind'){
    for(let j=0;j<5;j++){
      const a=t*tau+j*2.4;
      m.group(0,.154+.211*j+.246*t,a*.002,a,()=>{
        ripple(m,.643+.14*Math.sin(a),0,.129*v,j%2?c:pearl,0,3.68,17);
      },1,-.284);
    }
  }else if(o.element==='fire'){
    for(let j=0;j<8;j++){
      const a=j*tau/8+.188*t;
      razor(m,pos(a,.393,.214),pos(a+.176,.498+.127*Math.cos(j),.927+.486*v),.142,fire,gold,v);
    }
    sparks(m,{...o,c:fire,l:gleam});
  }else{
    for(let i=0;i<6;i++){
      const a=t*2.81+i*tau/6;
      const r=o.element==='blood'?.946-.582*t:.502+.454*t;
      m.group(...pos(a,r,.346+.584*v),a,()=>gem(m,.186,c,i%2?lilac:pearl),v,.618,a);
    }
  }
}

function panels(m,o){
  const {t,v}=o;
  for(let i=0;i<8;i++){
    const a=i*tau/8+t*.621;
    const x=.16*Math.cos(t*4.73+a);
    m.group(...pos(a,.739,.544+x),a,()=>{
      const point=j=>[Math.sin(j*tau/6)*.271,Math.cos(j*tau/6)*.332,0];
      for(let j=0;j<6;j++){
        m.tri(point(j),point(j+1),[0,0,.057],j%2?0x5474d9:0x4862ab);
        m.rod(...point(j),...point(j+1),.015,aqua,5);
      }
      badge(m,0,0,.063,.149,pearl,4);
    },v,-.083);
  }
}
export function wizard(m,o){
  const {slot,hit,t,v,c,l}=o;
  if(hit){
    if(slot==='B'){
      crack(m,{...o,c:fire,l:gleam},10,1.773);
      fountain(m,o,10,i=>m.block(0,0,0,.241,.272,.214,i%2?0x5b3546:fire,.042),1.771,1.452);
      sparks(m,{...o,c:gold,l:pearl},9,.46,1.386);
    }else if(slot==='X'){
      burst(m,o);
      ripple(m,.168+1.832*Math.sqrt(t),.034,.125*(1-t),aqua);
      for(let j=0;j<6;j++)star(m,...pos(j*tau/6,1.944*Math.sqrt(t),.181+.233*v),.146*v,l);
    }else burst(m,o);
    return;
  }
  if(slot==='C')return panels(m,o);
  if(slot==='T'){
    heal(m,o,mint,5);
    for(let j=0;j<4;j++)m.group(...pos(t*2.189+j*1.571,.738-.304*t,.183+.592*t),j+t,()=>{
      gem(m,.209,iris,aqua);
    },v);
  }else if(slot==='B'){
    for(const d of sides){
      m.group(.647*d,1.038+.613*v,-.139,d+.139*t,()=>{
        bead(m,0,0,0,.211,fire);
        for(let j=0;j<4;j++){
          const a=j*1.571+t*3.44;
          razor(m,pos(a,.106,.059),pos(a+.169,.23,.587),.096,gold,gleam);
        }
      },v,-.539,-d*.537);
    }
    ripple(m,.818,.039,.092*v,fire);
  }else if(slot==='X'){
    for(let i=0;i<3;i++)m.group(-.527,.926,.371,0,()=>{
      loop(m,0,0,0,.428,.391,.019,i%2?pearl:aqua,15);
    },v,t*4.811+i*.636,i*1.33);
    m.group(-.527,.926,.371,t*5.146,()=>gem(m,.269,iris,pearl),v);
  }else{
    const col=elementColours[o.element]||c;
    for(let i=0;i<7;i++){
      const a=i*tau/7+t*3.24;
      const r=.572-.356*ease(t,.024,.52);
      const pt=k=>[-.297+Math.cos(k)*r,.837+Math.sin(k)*r,.364+.723*t];
      razor(m,pt(a),pt(a+.814),.062,col,l,v);
    }
    star(m,-.261,.831,1.081,.213*v,col);
  }
}

function rune(m,o,c,continues){
  const {t,v}=o;
  const r=.71+.094*v;
  ripple(m,r+.031,.022,.051*v,c);
  for(let j=0;j<6;j++){
    const a=j*tau/6+t;
    m.rod(...pos(a,r,.03),...pos(a+tau/3,r,.03),.018*v,j%2?c:lilac,5);
    if(continues)m.group(...pos(a,r,.18+.21*v),a,()=>gem(m,.156,c,lilac),v);
  }
}
function fork(m,a,k,r,h,c) {
  const pts=[pos(a,r,.121),pos(a+.174,r*.832,.387*h),pos(a-.102,r,.373*h),
    pos(a+.021,r*.944,.753*h),pos(a-.281,r*.819,.718*h),pos(a-.039,r,h)];
  stroke(m,pts,.037*k,c,5);
}
export function sorcerer(m,o){
  const {slot,hit,t,v,c,l}=o;
  if(hit){
    if(slot==='Z'){
      // Hang the curse above the blow. Its three spokes close onto one point.
      m.group(0,1.297+.143*v,-.105,t*.872,()=>{
        for(let i=0;i<3;i++)m.group(0,0,0,0,()=>{
          const y=.664-.391*ease(t,0,.397);
          stroke(m,[[-.073,y+.103,0],[0,y,0],[.091,y+.104,0]],.037,midnight);
          m.rod(0,y,0,0,.057,0,.026,lilac);
        },1,0,i*tau/3);
        loop(m,0,0,.012,.304,.319,.026,iris,14);
        bead(m,0,0,.019,.107,lilac);
      },v,-.185);
    }else if(slot==='B'){
      rune(m,o,midnight,false);
      for(let j=0;j<6;j++)fork(m,j*tau/6+.048*t,v,.52+.571*t,.34+1.64*v,j%2?lilac:iris);
      burst(m,{...o,element:'chaos'});
    }else if(slot==='T'){
      for(let j=0;j<3;j++)m.group(0,.64,0,t*.691+j*1.173,()=>{
        loop(m,0,0,0,.503,.549,.037,iris,14);
        star(m,0,.573,0,.116,gleam);
      },v,.741,j*.46+t*2.83);
    }else{
      // A thin spiral lifts off the enemy. The world renderer also
      // carries travelling motes back to the caster's current location.
      for(const d of sides){
        const points=[];
        for(let j=0;j<=9;j++){
          const a=j/9,b=d*(a*3.76+t*4.17);
          points.push(pos(b,.647-.432*a,.114+a*(.72+.512*v)));
        }
        stroke(m,points,.036*v,d<0?midnight:slot==='C'?mint:red,5);
        bead(m,...points.at(-1),.087*v,lilac);
      }
    }
    return;
  }
  if(slot==='B'){
    for(const d of sides)fork(m,d*(1.616+.33*t),v,.73,.487+1.829*v,d<0?lilac:iris);
    rune(m,o,iris,true);
  }else if(slot==='T'){
    for(const d of sides)m.group(.51*d,.558+.138*t,.258,d*.839,()=>{
      ward(m,midnight,lilac,false);
      m.group(0,.034,.086,t*3,()=>gem(m,.207,iris,lilac));
    },v*1.153);
  }else if(slot==='X'){
    for(let i=0;i<7;i++){
      const a=2.343*i+4.241*t,r=.432+.282*v;
      m.group(...pos(a,r,.192+.619*t+.287*Math.sin(a)),a,()=>{
        gem(m,.137,i%2?red:midnight,i%2?0xffc6b0:lilac);
      },v,t*4);
    }
    ripple(m,.733,.07,.047*v,red);
  }else if(slot==='C'){
    for(const d of sides)m.group(.629*d,.613,.268,d*.646,()=>{
      loop(m,0,0,0,.329,.332,.031,iris,12);
      star(m,0,0,.039,.239,mint);
    },v,0,d*t*2.176);
  }else rune(m,o,c,true);
}
