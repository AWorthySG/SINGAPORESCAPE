import { pearl,steel,silver,ink,leather,gold,gleam,red,brass,mint,blue,teal,sides,tau,bead,badge,star,stroke,
  loop,pos,ripple,fountain,unit,ease } from './shapes.js';
import { razor,sparks,flashCut,ward,heal,crack,contacts } from './strike.js';

function vial(m,o) {
  m.group(.708,.52+.238*o.v,.126,.588,()=>{
    m.lathe([[-.218,.059,.059,teal],[-.132,.156,.156,mint],[-.018,.17,.17,mint],
      [.067,.141,.141,0x9fe6cd],[.124,.064,.064,pearl],[.203,.072,.072,pearl]],10);
    m.frustum(0,.192,0,.102,.104,.059,gold);
    m.frustum(0,.214+o.t*.227,0,.063,.076,.092,leather);
    star(m,0,0,.184,.124,pearl);
  },o.v,0,.32);
  heal(m,o,mint,4);
}
function brace(m,o,n,col,angle=1.14) {
  const {t,v,l}=o;
  const d=.381+.317*ease(t,.026,.444);
  for(let i=0;i<n;i++){
    const a=(i/(n-1)*2-1)*angle;
    m.group(...pos(a,d,.369+.097*v-.073*Math.abs(a)),a,()=>{
      ward(m,i%2?steel:col,l);
    },v,-.162);
  }
}
function horn(m,dir,c){
  m.sweep([[0,0,0,.119,c],[.09*dir,.147,-.007,.097,c],
    [.237*dir,.239,-.068,.056,gleam],[.283*dir,.43,-.148,.002,pearl]],7);
}
export function knight(m,o){
  const {hit,slot,v,t,c,l}=o;
  if(hit){
    if(slot==='B'){
      crack(m,o,8,1.044);
      // A gap opens in the scale armour. Both sides turn as they break.
      for(const d of sides)m.group(d*(.147+.465*t),.399+.439*v,-.356,d*t,()=>{
        for(let j=0;j<3;j++){
          m.group(0,.287-.18*j,.008*j,0,()=>{
            m.tri([-.149,.069,0],[.149,.069,0],[0,-.173,.041],j%2?teal:c);
            stroke(m,[[-.149,.069,0],[0,-.173,.041],[.149,.069,0]],.018,gold);
          });
        }
      },v,t*.91,-d*.782*t);
      flashCut(m,o,-1.398,1.238,0,.24,.113,gold);
    }else if(slot==='X'){
      ripple(m,.834*t+.211,.25,.128*v,steel);
      for(let i=0;i<4;i++)badge(m,...pos(i*1.571+t*2.7,.39,1.417),v*.153,gold,5);
    }else sparks(m,o,8,.634);
    return;
  }
  switch(slot){
    case 'T':return vial(m,o);
    case 'X':return brace(m,o,5,blue,1.378);
    case 'C':
      for(const d of sides){
        m.group(.507*d,.572,.331,d*.618,()=>{
          ward(m,c,l);
          for(let j=0;j<3;j++){
            const a=(j-1)*.571;
            razor(m,[.155*Math.sin(a),.173*Math.cos(a),.127],[.567*Math.sin(a),.584*Math.cos(a),.444],.049,gleam,l,v);
          }
        },v*1.024,-.13);
      }
      ripple(m,.713,.061,.088*v,c); return;
    case 'B':
      for(const d of sides)m.group(d*.498,.772+.221*t,.018,.289*d,()=>{
        horn(m,d,gold);
        for(let j=0;j<3;j++){
          const y=.051-.185*j;
          m.tri([0,y,0],[d*.406,y+.227,-.09],[d*.096,y-.224,.045],j%2?steel:c);
        }
      },v);
      return;
  }
  for(let j=0;j<3;j++)m.group(.148,.641,.371+.311*j+.482*ease(t,.281,.629),0,()=>{
    loop(m,0,0,0,.343-.058*j,.343-.058*j,.022,j===2?l:c,12);
  },v);
}

function hammer(m){
  m.frustum(0,.433,0,.054,.042,.996,leather);
  m.frustum(0,.844,0,.078,.074,.311,red);
  m.frustum(0,.976,0,.084,.102,.113,gold);
  m.block(0,0,0,.659,.346,.363,gold,.051);
  for(const d of sides){
    m.block(d*.373,0,0,.172,.424,.454,pearl,.039);
    badge(m,0,0,d*.197,.143,gleam,6);
  }
}
function rays(m,t,v,n=9){
  for(let i=0;i<n;i++){
    const a=i*tau/n;
    const r=.462+.375*t;
    razor(m,pos(a,r*.689,.027),pos(a,r,.311+.17*(i%3)+.416*v),.062,gold,gleam,v);
  }
}
export function paladin(m,o){
  const {slot,hit,v,t,c}=o;
  if(hit){
    if(slot==='B'){
      const k=ease(t,0,.224);
      m.group(0,1.57-1.233*k+.188*ease(t,.28,.71),-.321,.591*t,()=>hammer(m),
        1.12*(1-ease(t,.478,.993)),.193,.118-.099*k);
      if(t>.176)crack(m,{...o,c:gold,l:gleam},9,1.458);
      rays(m,t,v);
    }else{
      flashCut(m,o,-1.449,.863,0,.242,.087,gold);
      if(slot==='X')rays(m,t,v,6);
      else heal(m,o,gleam,3);
    }
    return;
  }
  if(slot==='T'){
    m.group(0,.641,.712,0,()=>{
      ward(m,0xffa542,pearl);
      for(let j=0;j<9;j++){
        const a=(j-4)*.527;
        const e=b=>[Math.sin(a)*b,Math.cos(a)*b,-.076];
        razor(m,e(.316),e(.618+.127*(j%2)),.048,gold,gleam,v);
      }
    },v*1.093,-.241);
  }else if(slot==='C'){
    heal(m,o,mint,6);
    for(const d of sides)m.group(.469*d,.312+.342*v,.349,d*.526,()=>{
      for(let j=0;j<3;j++)m.ellipsoid(.046*j*d,.062*j,-.049*j,.058,.172,.059,pearl,6,3);
      star(m,0,.341,.012,.176,gleam);
    },v,.26,-d*.512);
  }else if(slot==='X'){
    ripple(m,.821,.084+.237*t,.118*v,gold);
    ripple(m,.671,.062,.041*v,pearl);
    for(let j=0;j<7;j++)star(m,...pos(j*tau/7+t,.763,.223+.432*t),.136*v,gleam);
  }else if(slot==='B'){
    for(const d of sides)for(let j=0;j<4;j++){
      const x=d*(.562+j*.169),y=.663-.1*j;
      m.group(x,y+.381*v,-.261,d*.496,()=>{
        m.ellipsoid(0,0,0,.096,.375-.052*j,.043,j===3?gleam:pearl,6,4);
      },v,-.177,-.571*d);
    }
    ripple(m,.363,1.653+.118*t,.062*v,gold);
  }else{
    const y=.768+.471*ease(t,.061,.594);
    star(m,.559,y,.261,.262*v,gleam);
    razor(m,[.559,y,.261],[.22,.524,1.376],.103,gold,c,v);
  }
}

function pike(m,c,l){
  m.rod(0,0,-.682,0,0,.275,.023,leather,6);
  m.rod(0,0,.206,0,0,.328,.034,gold,6);
  for(const d of sides){
    m.tri([0,.044,.303],[.109*d,0,.407],[0,0,.742],d<0?c:l);
    m.tri([0,-.042,.303],[.109*d,0,.407],[0,0,.742],silver);
  }
  m.tri([0,0,.156],[0,0,.262],[.066,.169,-.221],red);
}
export function lancer(m,o){
  const {hit,slot,t,c,l,v}=o;
  if(hit){
    if(slot==='B')return contacts(m,o,4,(m,p,i)=>{
      const x=(i%2?1:-1)*.297,y=i<2?.436:.807;
      razor(m,[x,y,-.714],[0,.527,.689],.123,c,l,p.v);
      star(m,x,y,-.376,.239*p.v,gleam);
      if(i===3)crack(m,p,5,.984);
    });
    sparks(m,o,slot==='Z'?6:9);
    if(slot==='Z')flashCut(m,o,.391,.598,0,.037,.047,red);
    else for(let j=0;j<3;j++)star(m,...pos(j*tau/3+t*3.98,.421,1.32),.147*v,gold);
    return;
  }
  if(slot==='B'||slot==='T'){
    for(let j=0;j<4;j++){
      const a=(j-1.5)*.397;
      const k=slot==='B'?unit(1.539*t-j*.171):t;
      const th=slot==='T'?-1.238:-.171;
      const z=slot==='T'?.754:.286+ease(k,.04,.593)*.99;
      m.group(.486*Math.sign(a)+a,(slot==='T'?.664:.419)+.114*(j%2),z,-a*.271,
        ()=>pike(m,c,l),Math.sin(Math.PI*k)**.621,th,.739);
    }
    if(slot==='T')heal(m,o,mint,3);
  }else if(slot==='X'){
    brace(m,o,3,teal,.692);
    for(const d of sides)m.group(.77*d,.522,.717,d*.107,()=>pike(m,c,l),v,-.191,.3);
  }else if(slot==='C'){
    for(const d of sides){
      stroke(m,[[d*.341,.017,-.51],[d*.438,.026,.163],[d*.392,.032,.894]],.031*v,c);
      for(let j=0;j<2;j++)razor(m,[d*.59,.033,.418*j],[d*.386,.04,.418*j+.371],.067,gleam,l,v);
    }
    star(m,.049,.661,.841+.893*ease(t,.247,.641),.222*v,pearl);
  }else{
    const k=ease(t,.216,.537);
    for(let j=0;j<4;j++){
      const a=j*tau/4-2.6*t;
      const pt=u=>[.153+Math.sin(a+u)*.212,.638+.202*Math.cos(a+u),.36+1.569*k*u];
      razor(m,pt(0),pt(1),.039,c,l,v);
    }
  }
}

function hook(m,o,a,r,y,reach){
  const {c,l,v}=o;
  const count=12;
  const u=i=>a+reach*i/count;
  const edge=(i,d)=>pos(u(i),r+d,y+.229*(i/count-.5));
  for(let j=0;j<count;j++){
    const w=i=>v*.159*(i/count)**.71;
    m.quad(edge(j,0),edge(j+1,0),edge(j+1,w(j+1)),edge(j,w(j)),j%3?c:l);
  }
  m.tri(edge(count,.159*v),edge(count,-.274*v),edge(count+2,-.042),l);
}
export function halberdier(m,o){
  const {slot,hit,t,v,c,l}=o;
  if(hit){
    if(slot==='B')return contacts(m,o,3,(m,p,i)=>{
      hook(m,p,-1.22+p.t*3.89+i*2.31,.776,.293+.17*i,2.841);
      flashCut(m,p,[.415,2.986,-.572][i],.983);
    });
    if(slot==='X')crack(m,o,5,.826);
    else flashCut(m,o,slot==='Z'?.303:2.814,1.128);
    if(slot==='T')hook(m,o,.681-3.106*t,.666,.399,-2.63);
    return;
  }
  if(slot==='C'){
    for(const d of sides)for(let j=0;j<2;j++){
      const x=d*(.496+.218*j);
      m.group(x,.321,.28-.147*j,d*.281,()=>{
        m.rod(0,-.31,0,0,.21,0,.047,steel);
        razor(m,[0,.082,0],[0,.526,.111],.104,c,l);
        m.rod(-.158,-.114,0,.158,-.114,0,.034,gold);
      },v);
    }
    ripple(m,.885,.074,.08*v,c);
  }else if(slot==='X'){
    m.rod(-1.021,.021,.563,1.021,.021,.563,.042*v,gold);
    for(let j=-2;j<=2;j++){
      const x=j*.428;
      razor(m,[x,.026,.574],[x,.067,.789+v*.413],.094,c,l,v);
    }
  }else if(slot==='B'){
    for(let i=0;i<3;i++)hook(m,o,i*2.094+4.782*t,.943,.177+.267*i,1.883);
  }else if(slot==='T')hook(m,o,2.625-3.017*ease(t,.103,.772),1.293,.545,-2.037);
  else hook(m,o,-3.381+3.521*ease(t,.122,.679),1.344,.594,1.987);
}
