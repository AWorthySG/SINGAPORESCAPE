import { pearl,steel,silver,ink,leather,gold,gleam,red,brass,pink,mint,sides,tau,bead,badge,star,stroke,
  loop,pos,ripple,fountain,unit,ease } from './shapes.js';
import { razor,sparks,flashCut,ward,heal,crack,contacts } from './strike.js';

const blossom=0xff94bf,shadow=0x3a2757,orchid=0xb583fc,verdant=0x63bd59;

// A deflected point hits the flat and kicks off sideways. The following
// riposte runs straight down the centre line.
function cross(m,o){
  const {v,t}=o,k=ease(t,.06,.421),back=ease(t,.42,.835);
  m.group(0,.656,.747,.211,()=>{
    for(const d of sides){
      const roll=d*(.92-.258*k+.48*back);
      m.group(d*(.344-.346*k+.337*back),0,d*.043,0,()=>{
        m.rod(0,-.47,0,0,-.239,0,.035,leather);
        bead(m,0,-.481,0,.062,gold);
        m.rod(-.129,-.237,0,.129,-.237,0,.029,gold);
        for(const s of sides)m.tri([0,-.217,.027],[s*.076,-.217,0],[0,.467,0],s>0?silver:pearl);
        m.tri([.076,-.217,0],[-.076,-.217,0],[0,.467,-.012],steel);
      },1,0,roll);
    }
    if(t>.335)star(m,.089*back,.082+.201*back,.114,.224*Math.sin(Math.PI*unit((t-.335)*2.6)),gleam);
  },v);
}
export function swordsman(m,o){
  const {slot,hit,c,l,t,v}=o;
  if(hit){
    if(slot==='B'){
      flashCut(m,o,-1.332,1.227,0,.288,.163);
      crack(m,o,6,1.31);
      for(const d of sides)flashCut(m,o,d*.24,.937,.186,-.274,.066,gold);
    }else if(slot==='X'){
      flashCut(m,o,.55,.98);
      for(let j=0;j<4;j++)m.group(0,.72,-.391,0,()=>{
        razor(m,[0,.69,0],[0,.219,0],.065,l,c,v);
      },.64+.32*v,0,Math.PI*j/2+.74*t);
    }else{
      flashCut(m,o,.091,.976);
      sparks(m,o,7,.7);
    }
    return;
  }
  if(slot==='C')return cross(m,o);
  if(slot==='T'||slot==='Z'){
    const high=slot==='T';
    const lifted=high?.532+.373*ease(t,0,.5):.513;
    m.group(-.448,lifted,.385,-.801,()=>ward(m,c,l),v*(high?1.38:.854),-.212,.118);
    if(high)heal(m,o,mint,3);
    else razor(m,[.144,.604,.247],[.125,.756,.418+1.16*ease(t,.37,.65)],.051,c,l,v);
  }else if(slot==='X'){
    for(let i=0;i<4;i++){
      const a=.785+i*1.571-.573*t;
      razor(m,pos(a,1.191-.467*t,.092),pos(a,.436,.019),.089,c,l,v);
      star(m,...pos(a,.676,.237+t*.644),.129*v,l);
    }
  }else{
    for(const d of sides)for(let j=0;j<4;j++){
      const y=.359+.262*j;
      razor(m,[.41*d,y,.11],[d*(.651+.145*j)*v,y+.628*v,-.241],.081,j%2?c:gold,l,v);
    }
    ripple(m,.57+.657*t,.041,.061*v,gold);
  }
}

function feather(m,a,r,y,c,k){
  m.group(...pos(a,r,y),a,()=>{
    m.tri([-.078,.036,0],[.016,.221,.09],[0,-.162,0],c);
    m.tri([.091,.011,.017],[.016,.221,.09],[0,-.162,0],shadow);
  },k,a,.84);
}
export function rogue(m,o){
  const {slot,hit,v,t,c,l}=o;
  if(hit){
    if(slot==='B'){
      contacts(m,o,3,(m,p,i)=>{
        flashCut(m,p,[.679,2.517,-1.423][i],.885,0,.043*i,.093,i===2?orchid:red);
        for(const d of sides)star(m,d*.383,.793+.267*d*Math.cos(i),-.466,.147*p.v,i%2?l:orchid);
      });
    }else if(slot==='T'){
      for(let j=0;j<3;j++){
        const a=t*5+j*tau/3;
        badge(m,...pos(a,.424,1.384+.054*Math.sin(a)),.126*v,gold,5);
      }
      flashCut(m,o,.198,.78,0,-.341);
    }else{
      flashCut(m,o,slot==='Z'?1.058:-.608,.852,.016,0,.089);
      if(slot==='C')for(let i=0;i<5;i++)feather(m,i*2.4,.631*t+.248,.357+v*.449,orchid,v);
      else if(slot==='X')flashCut(m,o,2.038,.85,.187);
      else sparks(m,o,4,.544);
    }
    return;
  }
  if(slot==='C'||slot==='X'){
    const smoke=slot==='C';
    for(let j=0;j<7;j++){
      const a=j*2.4+t*2.26;
      if(smoke)bead(m,...pos(a,.526+.289*t,.086+v*(.074+.126*(j%3))),v*(.179+.03*(j%3)),j%2?shadow:0x716888);
      else razor(m,pos(a,.787,.052),pos(a+.426,.718,.41+.389*t),.079,shadow,orchid,v);
      feather(m,a,.793+.22*t,.306+t*(.772+.107*(j%3)),orchid,v*.86);
    }
  }else if(slot==='T'){
    for(const d of sides)ripple(m,.599+.36*t,.024,.058*v,orchid,d*1.027+t,1.44,10);
    razor(m,[.31,.581,.326],[-.429,.21,1.297],.085,l,orchid,v);
  }else{
    const count=slot==='B'?5:2;
    for(let i=0;i<count;i++){
      const a=-1.81+3.62*i/(count-1);
      const k=unit((t-i*.054)*1.39);
      razor(m,pos(a,.816,.47+.308*(i%2)),[.187*Math.sin(a),.663,1.214*k+.317],
        .075,c,i%2?l:orchid,Math.sin(k*Math.PI));
    }
  }
}

function petal(m,r,c){
  for(const d of sides){
    m.tri([0,-r,0],[d*.716*r,.123*r,.247*r],[d*.411*r,r,0],c);
    m.tri([0,-r,0],[d*.411*r,r,0],[0,.623*r,.323*r],d===1?0xffdde3:blossom);
  }
}
export function samurai(m,o){
  const {slot,hit,t,v,l}=o;
  const cuts=slot==='B';
  if(hit){
    if(cuts)return contacts(m,o,6,(m,p,i)=>{
      flashCut(m,p,[.253,2.71,-.886,1.293,2.21,.061][i],.996,0,(i%3-1)*.171,.055,i%2?blossom:pearl);
      fountain(m,p,4,(j)=>petal(m,.107,j%2?blossom:pearl),1.297,.798);
    });
    flashCut(m,o,slot==='Z'?.122:slot==='C'?-1.313:.921,1.124,0,.035,.076,pearl);
    if(slot==='Z'){
      const x=1.92*ease(t,.022,.627)-.917;
      star(m,x,.641+.16*x,-.401,.246*v,gleam);
    }else fountain(m,o,7,i=>petal(m,.106,i%2?pink:blossom),1.218,.737);
    return;
  }
  if(slot==='T'){
    m.group(-.539,.3+.374*v,.547,-.389,()=>{
      m.block(0,0,0,.087,.935,.096,ink,.033);
      for(let j=0;j<4;j++)m.box(0,.373-.061*j,0,.093,.026,.116,j===0?gold:red);
      m.block(0,-.459,0,.112,.071,.108,gold,.018);
      star(m,.088,.251,.083,.215*v,gleam);
    },v,0,.883-.629*v);
  }else if(slot==='X'){
    for(const d of sides){
      m.group(.608*d,.537+.32*v,-.376,d*1.02,()=>{
        m.box(0,0,0,.272,.712,.02,pearl);
        m.box(-.145,0,0,.028,1.13,.027,ink);
        m.rod(0,.022,-.024,0,.022,.024,.106,red,14);
        m.box(0,-.257,0,.285,.031,.023,gold);
      },v,0,-d*.273);
    }
  }else if(slot==='Z'){
    const x=1.78*ease(t,.23,.683)-.914;
    razor(m,[-.849,.633,.498],[x,.786,.493],.061,pearl,l,v);
    star(m,x,.786,.493,v*.16,gleam);
  }else{
    for(let i=0;i<(cuts?13:7);i++){
      const a=t*(cuts?4.64:1.65)+i*2.4;
      const y=(cuts?.418+1.363*t:.226+.271*t)+.198*Math.sin(i*1.47);
      m.group(...pos(a,.517+.327*v,y),a,()=>petal(m,.14,blossom),v,i+t*4,a);
    }
    if(!cuts)heal(m,o,0xffc3dc,3);
    ripple(m,.689+.273*t,.02,.043*v,blossom);
  }
}

function laurel(m,k){
  for(const d of sides)for(let i=0;i<6;i++){
    const a=-.234+d*(1.583+.353*i);
    m.group(...pos(a,.699,.129+.123*i),a,()=>{
      m.ellipsoid(0,0,0,.151,.069,.042,i%2?verdant:gold,6,4);
    },k,0,-.62*d);
  }
}
export function gladiator(m,o){
  const {slot,hit,v,t,c,l}=o;
  if(hit){
    if(slot==='B')return contacts(m,o,3,(m,p,i)=>{
      if(i===2)crack(m,p,8,1.356);
      flashCut(m,p,[.154,2.653,-1.503][i],1.189,0,.202-i*.126,.106,i===1?red:gold);
      sparks(m,p,5,.571);
    });
    flashCut(m,o,slot==='C'?.94:-.126,.957);
    if(slot==='X')ripple(m,.475+.693*t,.188,.113*v,gold);
    else sparks(m,o,6,.528);
    return;
  }
  if(slot==='T'){
    for(let i=0;i<6;i++){
      const a=i*tau/6;
      m.group(...pos(a,.849,.152),a,()=>{
        m.block(0,0,0,.093,.323,.114,brass,.02);
        bead(m,0,.173,0,.071,gold);
      },v);
      for(let j=0;j<2;j++)m.rod(...pos(a,.85,.097+j*.143),...pos(a+tau/6,.85,.097+j*.143),.021*v,j?gold:red,5);
    }
  }else if(slot==='X'){
    for(let j=0;j<3;j++){
      const u=unit(1.59*t-j*.281);
      for(const d of sides)m.group(0,.976,0,0,()=>{
        ripple(m,.428+u*.777,0,.082*Math.sin(u*Math.PI),j%2?gold:red,d*1.583-.483,.961,9);
      },1,Math.PI/2);
    }
  }else if(slot==='C'){
    laurel(m,v);
    heal(m,o,mint,3);
  }else if(slot==='B'){
    laurel(m,v);
    for(let i=0;i<8;i++)m.group(...pos(i*tau/8,1.003,.014),i*tau/8,()=>{
      m.tri([-.199,0,0],[.199,0,0],[0,.103+.529*v,.056],i%2?gold:red);
      bead(m,0,.103+.529*v,.056,.048,gleam);
    },v);
    ripple(m,1.049,.068,.108*v,gold);
  }else{
    ripple(m,1.083,.142,.082*v,c,-2.472+2.26*t,2.61,17);
    ripple(m,.963,.171,.037*v,l,-2.091+2.44*t,2.19,17);
  }
}
