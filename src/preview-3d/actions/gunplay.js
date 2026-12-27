import { gold,gleam,pearl,red,steel,silver,leather,ink,brass,green,teal,mint,sides,tau,bead,loop,badge,star,stroke,
  pos,ripple,unit,ease } from './shapes.js';
import { razor,sparks,contacts,crack } from './strike.js';
import { leaves,bind } from './archery.js';

// The symbols are set away from the barrels. Actual muzzle position,
// ammunition art and shot flashes all come from the projectile renderer.
function cylinder(m,o,x,d){
  const {t,v}=o;
  const a=d*Math.floor(6*t)*tau/6;
  m.group(x,.447,-.274,d*.799,()=>{
    m.rod(0,0,-.061,0,0,.041,.228,steel,12);
    m.rod(0,0,.033,0,0,.072,.083,silver,6);
    for(let i=0;i<6;i++){
      const b=i*tau/6;
      const u=.144*Math.sin(b),w=.144*Math.cos(b);
      m.rod(u,w,.04,u,w,.071,.051,gold,9);
      m.rod(u,w,.057,u,w,.081,.022,i<=t*6?brass:gleam,7);
    }
    loop(m,0,0,.041,.211,.211,.017,gold,12);
  },v,-.169,a);
}
function bag(m,c){
  m.block(0,0,0,.487,.196,.276,c,.072);
  for(const d of sides){
    m.rod(d*.153,.091,-.083,d*.153,.091,.084,.017,brass);
    m.rod(d*.153,-.057,.136,d*.153,.057,.136,.016,brass);
  }
}
function strike(m,o,count){
  contacts(m,o,count,(m,p,i)=>{
    const a=i*2.399;
    const x=.411*Math.sin(a+.32),y=.719+.326*Math.cos(a);
    star(m,x,y,-.307,.193*p.v,gleam);
    for(let j=0;j<4;j++){
      const b=a+j*1.571;
      const point=r=>[x+Math.cos(b)*r,y+Math.sin(b)*r,-.338+.091*r];
      razor(m,point(.055+.193*p.t),point(.076+.411*p.t),.032,brass,p.l,p.v);
    }
  });
}
export function pistoler(m,o){
  const {t,v,slot,c,l,hit}=o;
  if(hit){
    if(slot==='C'){
      for(const d of sides)ripple(m,.427+.432*t,.347,.076*v,c,d*1.571+t*2.163,1.402,8);
    }
    return strike(m,o,slot==='B'?8:slot==='X'||slot==='Z'?3:2);
  }
  if(slot==='T'){
    // A half-height parapet keeps the face and both pistols visible.
    for(let j=0;j<2;j++)for(let i=0;i<3-j;i++){
      const x=(i-1+j*.5)*.458,d=Math.sin(Math.PI*unit(1.226*t-j*.187));
      m.group(x,(.133+.174*j)*d,.723-.079*Math.abs(x),.314*x,()=>bag(m,j?0xe6b463:0xc68e4b),d);
    }
  }else if(slot==='C'){
    for(const d of sides)m.group(d*.194,.443,.037,0,()=>{
      for(let j=0;j<2;j++)ripple(m,.613+.066*j,0,.069*v,j?l:c,-.707+d*.317-5.19*t,2.189,14);
    },v,-.198,Math.PI/2);
  }else if(slot==='X'){
    for(const d of sides)cylinder(m,o,d*.661,d);
    for(let j=0;j<3;j++)star(m,.281*(j-1),.217+.051*(j%2),.644,.105*Math.sin(Math.PI*unit(1.661*t-.321*j)),gold);
  }else if(slot==='B'){
    for(let j=0;j<8;j++){
      const k=unit((t-.061*j)*1.714);
      const a=j*tau/8+.941*t;
      const z=pos(a,.683,.067);
      ripple(m,.872,.069,.096*Math.sin(k*Math.PI),j%2?gold:c,a-.291,.594,5);
      razor(m,z,pos(a,.89,.563+.291*k),.053,j%2?gold:c,l,Math.sin(k*Math.PI));
    }
  }else{
    for(const d of sides)for(let j=0;j<2;j++){
      const k=unit(1.466*t-.218*j-.216*(d>0?1:0));
      if(k<=0||k>=1)continue;
      const x=d*(.547+.106*j),w=Math.sin(Math.PI*k);
      razor(m,[x,.184,.037],[d*.534,.481+.192*k,.476],.061,c,j?gleam:l,w);
    }
  }
}

function scope(m,o,big){
  const {t,v,l,c}=o;
  // Scale only the opening in the sight. The centre remains stationary.
  const r=(big?.752:.476)-ease(t,.035,.671)*(big?.379:.252);
  loop(m,0,0,0,r,r,.015*v,c,24);
  loop(m,0,0,0,r*.832,r*.832,.008*v,l,20);
  for(let i=0;i<4;i++)m.group(0,0,0,0,()=>{
    m.rod(0,r*1.241,0,0,r*.397,0,.018*v,pearl,4);
    for(let j=0;j<3;j++){
      const y=r*(.551+.148*j);
      m.rod(-.047*v,y,0,.047*v,y,0,.012*v,c,4);
    }
  },1,0,i*Math.PI/2);
  bead(m,0,0,0,.037*v,red);
}
export function sniper(m,o){
  const {hit,t,v,slot,c,l}=o;
  if(hit){
    if(slot==='T'){
      bind(m,o,0,.309,0,steel);
      for(const d of sides)m.rod(.537*d,.017,.218,.229*d,.642,.165,.028*v,silver);
    }else if(slot==='B'){
      crack(m,o,8,1.39);
      sparks(m,o,12,.673,1.433);
      for(let j=0;j<3;j++)m.group(0,.688,-.279+j*.218,t*.174,()=>{
        const r=.279+.547*t+j*.093;
        loop(m,0,0,0,r,r,.041*v,j===1?gold:c,17);
      },v);
    }else if(slot==='X')m.group(0,.776,-.323,0,()=>scope(m,o,true),v);
    else sparks(m,o,slot==='C'?6:9,.637,1.19);
    return;
  }
  switch(slot){
    case 'X':
      m.group(-.146,1.037,1.566,0,()=>scope(m,o,false),v);
      // A pulse line settles into a flat line before the shot.
      for(const d of sides){
        const h=.221*(1-ease(t,.052,.53));
        stroke(m,[[.458*d,.28,.081],[.609*d,.28,.081],[.657*d,.28+h,.081],
          [.725*d,.28-h*.722,.081],[.769*d,.28,.081],[.956*d,.28,.081]],.022*v,l);
      }
      return;
    case 'C':
      leaves(m,o,15,true);
      for(const d of sides)for(let j=0;j<4;j++){
        const a=d*(1.184+j*.413);
        const q=(r,h)=>pos(a,r,h);
        razor(m,q(.423,.106),q(.787+.061*(j%2),.553+.146*(j%3)),.105,j%2?green:teal,mint,v);
      }
      return;
    case 'B':
      for(let i=0;i<4;i++){
        const a=.172+t*1.254+i*1.571;
        const h=.626+.216*(i%2);
        razor(m,pos(a,1.162,.052),pos(a,.619,h),.066,i%2?gold:c,l,v);
      }
      m.group(-.123,.969,1.953,0,()=>scope(m,o,true),.731*v);
      return;
    case 'T':
      for(const d of sides){
        const x=.905-.389*ease(t,0,.604);
        stroke(m,[[d*(x-.179),.063,.614],[d*x,.063,.614],[d*x,.063,.273]],.027*v,c);
      }
      break;
    default:
      for(const d of sides)razor(m,[d*.42,.053,.321],[d*.198,.047,1.43],.059,c,l,v);
      star(m,-.111,1.132,.971,.134*v,gleam);
  }
}
