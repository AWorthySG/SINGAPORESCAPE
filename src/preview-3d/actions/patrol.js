import { dressing } from './rescue.js';
import { gold,gleam,ink,pearl,steel,brass,leather,red,mint,blue,teal,silver,
  sides,tau,bead,loop,badge,stroke,star,pos,ripple,fountain,ease } from './shapes.js';

const night=0x1c3768,amber=0xff8a21,canvas=0x49613a;
function patrolShield(m) {
  m.block(0,0,0,.47,.667,.091,night,.05);
  m.block(0,.11,0,.439,.417,.119,steel,.034);
  m.box(0,.203,0,.331,.093,.127,ink);
  m.box(0,-.174,0,.462,.077,.107,blue);
  for(let j=-2;j<=2;j++)m.box(j*.086,-.172,0,.042,.057,.114,pearl);
  for(const d of sides)m.group(0,.006,.064*d,d===1?0:Math.PI,()=>badge(m,0,0,0,.119,gold,6));
}
function cuffs(m,t){
  const stretch=.26*(1-ease(t,.073,.436));
  const a=stretch+.261;
  for(const d of sides){
    loop(m,d*a,0,0,.164,.162,.035,silver,14);
    m.box(d*(a-.149),0,0,.104,.138,.095,steel);
    m.box(d*(a-.146),0,0,.025,.059,.102,ink);
  }
  for(let j=-1;j<=1;j++)m.group(j*(.044+.681*stretch),(j?0:-1)*.036*(1-t),0,0,()=>{
    loop(m,0,0,0,.076+.195*stretch,.045,.017,steel,8);
  },1,j?-.294:1.047);
}
export function policeman(m,o){
  const {hit,slot,t,v}=o;
  if(slot==='X'){
    m.group(hit?0:-.514,.497+.124*v,hit?.329:.723,-.426,()=>cuffs(m,t),v*1.22,-.259,-.16+.346*t);
    if(hit&&t>.366)for(const d of sides)star(m,.407*d,.614,.35,.161*v,gleam);
  }else if(slot==='C'){
    m.group(.399,.498,.573,.437,()=>patrolShield(m),1.201*v,-.03);
  }else if(slot==='B'){
    const k=ease(t,.162,.863);
    for(let j=0;j<4;j++){
      const a=j*tau/4+.773,r=.476+.672*k;
      m.group(...pos(a,r,.19+.184*v),a,()=>{
        patrolShield(m);
        m.frustum(0,.375,0,.081,.075,.092,j%2?blue:red,8);
        star(m,0,.418,0,.167*v,gleam);
      },v*.894,-.26*k);
      ripple(m,r,.022,.079*v,j%2?blue:red,a-.706,1.412,6);
    }
  }else{
    const clear=slot==='T';
    if(!hit){
      const a=clear?-.655+t*1.94:-1.186+t*1.248;
      m.group(0,.689,0,0,()=>{
        ripple(m,1.074,.01,.095*v,blue,a-.479,clear?1.318:.781,10);
        ripple(m,1.105,.016,.039*v,pearl,a-.347,clear?1.281:.572,9);
      },1,-.37+a*.24,clear?-.487:.19);
    }else for(const d of sides) m.group(.35*d,.701+.3*v,.14,.538*d,()=>badge(m,0,0,0,.197*v,clear?gold:blue,6),1,-.121,t*d);
  }
}

function reticle(m,t,c,scope,mark){
  const r=.234+.191*(1-ease(t,.09,.508));
  loop(m,0,0,0,r,r,.019,c,18);
  for(let i=0;i<4;i++)m.group(0,0,0,0,()=>{
    m.box(0,r+.017,0,.021,.161,.025,gleam);
    if(scope)for(let j=1;j<4;j++)
      m.box(0,r*.196*j,0,.029+j*.013,.012,.014,c);
  },1,0,i*Math.PI/2);
  if(mark)badge(m,0,0,0,.097,red,4);
  else bead(m,0,0,0,.029,red);
}
function casing(m){
  m.frustum(0,0,0,.044,.044,.167,brass,7);
  m.frustum(0,-.06,0,.049,.049,.026,gold,7);
  m.frustum(0,.088,0,.048,.024,.048,gold,7);
  m.frustum(0,.109,0,.019,.021,.012,leather,7);
}
export function ns_regular(m,o){
  const {hit,slot,v,t}=o;
  if(slot==='C'&&!hit){
    dressing(m,t,.533,canvas,false);
    m.group(.657,.484,.17,.864,()=>{
      m.block(0,0,0,.331,.284,.179,canvas,.036);
      m.box(0,0,0,.194,.077,.193,pearl);
      m.box(0,0,0,.071,.188,.194,pearl);
    },v);
    return;
  }
  const scope=slot==='X',marked=slot==='T',burst=slot==='B';
  if(hit&&burst){
    for(let i=0;i<3;i++){
      const u=ease(t,i*.173,i*.173+.237);
      star(m,...pos(i*2.12,.466,.581+.292*u),.214*u*v,i%2?amber:gleam);
    }
  }else if(!burst){
    m.group(hit?0:-.129,hit?.898:.907,hit?-.324:1.526,0,()=>{
      reticle(m,t,scope?gleam:marked?red:mint,scope,marked);
    },v*(scope?1.18:.855));
  }
  if(hit||marked)return;
  for(let i=0;i<(burst?3:1);i++){
    const u=(t-.273-i*.102)/.521;
    if(u<=0||u>=1)continue;
    m.group(.095+.721*u,1.068+.59*u-1.592*u*u,.718-u*(.45+.068*i),
      2.817*u,()=>casing(m),.714*(1-ease(u,.753,1)),u*9.77,i);
  }
}

function cloud(m){
  for(const d of sides)m.ellipsoid(d*.22,.009,.015,.204,.14,.169,steel,9,5);
  m.ellipsoid(0,.056,0,.236,.217,.208,silver,10,5);
  m.ellipsoid(.027,-.044,0,.288,.108,.196,steel,8,5);
}
function shower(m,t,v,storm){
  for(let i=0;i<(storm?21:11);i++){
    const a=i*2.394,u=(t*2.25+i*.317)%1;
    const [x,y,z]=pos(a,.553+.091*(i%4),1.533*(1-u));
    const w=.023*v;
    m.rod(x,y,z,x+.036,y+.157,z-.029,w,i%2?blue:0x8deeff,5);
    if(u>.896) m.group(x,.039,z,0,()=>ripple(m,(u-.89)*1.17,.01,.024*v,pearl,0,tau,8));
  }
}
export function unemployed(m,o){
  const {hit,slot,t,v}=o,storm=slot==='B';
  if(slot==='C'||storm){
    if(storm){
      for(const d of sides)m.group(.735*d,1.58+.133*v,.01,d*.561,()=>{
        cloud(m);
        if(t>.204&&t<.701)stroke(m,[[0,-.09,0],[-.121,-.363,.024],[.095,-.363,.016],
          [-.088,-.74,0]],.037,gleam,5);
      },v);
    }
    shower(m,t,v,storm);
    if(hit)ripple(m,.491+.618*t,.029,.118*v,blue);
  }else if(slot==='T'){
    m.group(-.771,.782,.13,-.921,()=>{
      m.block(0,0,0,.487,.436,.058,teal,.029);
      for(let i=-2;i<=2;i++)for(const d of sides){
        m.box(i*.094,d*.151,0,.051,.014,.067,pearl);
        m.box(d*.18,i*.053,0,.014,.035,.067,pearl);
      }
      m.box(0,0,0,.216,.069,.081,pearl);
      m.box(0,0,0,.072,.216,.081,pearl);
    },v,-.134,.521*v);
  }else if(slot==='X'){
    fountain(m,o,6,i=>{
      m.rod(0,0,-.021,0,0,.021,.109,i%2?gold:brass,9);
      m.rod(0,0,-.027,0,0,.027,.046,gleam,7);
    },1.239,.993);
  }else{
    for(let i=0;i<3;i++)m.group(0,.766,hit?-.232+i*.167:.856+t*.4+i*.124,0,
      ()=>loop(m,0,0,0,.102+i*.074,.102+i*.074,.022, i===1?pearl:blue,10),v);
  }
}

export function barrierPost(m,c=gold){
  m.frustum(0,.035,0,.151,.112,.068,ink,12);
  m.frustum(0,.079,0,.103,.047,.05,steel,10);
  m.frustum(0,.346,0,.039,.032,.53,silver,8);
  m.frustum(0,.538,0,.057,.066,.139,ink,8);
  m.frustum(0,.623,0,.059,.071,.044,c,8);
  bead(m,0,.681,0,.068,c);
}
export function tape(m,length,pulse,c=red){
  const h=.557;
  let prev;
  for(let j=0;j<=10;j++){
    const t=j*.1,y=h-(.107+pulse*.042)*Math.sin(Math.PI*t);
    const pt=[0,y,(t-.5)*length];
    const top=[.011,y+.062,pt[2]];
    if(prev){
      m.quad(prev[0],pt,top,prev[1],c);
      m.rod(...prev[1],...top,.008,gold,4);
    }
    prev=[pt,top];
  }
}
export function queue_marshal(m,o){
  const {t,v,hit,slot}=o;
  if(slot==='C'||slot==='T'){
    if(o.field==='queue'){
      ripple(m,.332+.497*t,.031,.102*v,slot==='T'?mint:gold);
      return;
    }
    const d=(slot==='T'?.491:.756)*ease(t,0,.389);
    m.group(0,.023,.687,Math.PI/2,()=>{
      for(const s of sides)m.group(0,0,d*s,0,()=>barrierPost(m),v);
      if(d>.044&&v>.044)m.group(0,0,0,0,()=>tape(m,2*d/v,Math.sin(t*15)),v);
    });
  }else if(slot==='B'){
    const length=1.894*ease(t,.058,.533);
    const z=hit?-length*.5:.143;
    for(const s of sides) m.group(.389*s,0,z,0,()=>{
      for(const j of [0,1])m.group(0,0,length*j,0,()=>barrierPost(m),.782*v);
      if(length>.151&&v>.044)m.group(0,0,length*.5,0,()=>tape(m,length/(.782*v),v),.782*v);
    });
    ripple(m,.189+.56*v,.024,.093*v,gold);
  }else{
    for(let i=0;i<(slot==='X'?3:1);i++){
      const inv=slot==='X';
      const z=(hit?-.31:.644)+(inv?.61-.49*t:.439*t)+.31*i;
      m.group(0,hit?.411:.302,z,inv?Math.PI:0,()=>{
        stroke(m,[[-.245,0,-.218],[0,0,0],[.245,0,-.218]],.047,i%2?red:gold,6,true);
      },v,-.481);
    }
  }
}
