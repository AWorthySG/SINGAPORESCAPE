import { pin } from './stations.js';
import { gold,gleam,ink,steel,pearl,silver,red,mint,teal,blue,brass,bead,
  sides,star,stroke,ripple,pos,ease,unit } from './shapes.js';

const wet=0x76ecff,tyre=0x343041,orange=0xff7d36;
function chevron(m,x,z,c,k){
  m.group(x,.023,z,0,()=>stroke(m,[[-.217,0,-.168],[0,0,0],[.217,0,-.168]],.038,c,5),k);
}
function skid(m,turn,u,v){
  for(const d of sides){
    let p;
    for(let i=0;i<=10;i++){
      const k=i*.1*u,yaw=turn*k,x=d*.551*Math.cos(yaw)+.383*turn*k*k;
      const z=-1.541+k*.951-d*.551*Math.sin(yaw);
      const row=[[x-.059*v,.01,z],[x+.059*v,.01,z]];
      if(p)m.quad(p[0],p[1],row[1],row[0],tyre);
      p=row;
    }
  }
}
function contact(m,o,c){
  for(let i=0;i<7;i++){
    const a=i*2.403;
    star(m,...pos(a,.27+.579*o.t,.274+o.v*(.467+.27*Math.sin(3*a))),o.v*(i%2?.089:.138),i%2?gleam:c);
  }
}
function marker(m){
  m.frustum(0,.296,0,.028,.025,.581,steel);
  m.rod(0,.641,-.036,0,.641,.036,.215,red,8);
  m.box(0,.641,0,.269,.076,.084,pearl);
  m.frustum(0,.056,0,.119,.081,.112,tyre);
}
function chime(m,t,v){
  m.block(0,0,0,.266,.337,.14,ink,.041);
  m.rod(0,0,-.084,0,0,.092,.104,gold,10);
  m.rod(0,0,-.088,0,0,.101,.079,red,10);
  for(const d of sides)for(let i=0;i<2;i++){
    const r=.217+i*.121+.069*Math.sin(15*t);
    m.group(0,0,0,0,()=>ripple(m,r,0,.034*v,i?gleam:mint,d*1.573-.563,1.126,8),1,-Math.PI/2);
  }
}
export function bus_captain(m,o){
  const {hit,v,slot,t}=o;
  if(hit){
    contact(m,o,slot==='C'?red:slot==='X'?gold:mint);
    if(slot==='X')ripple(m,.311+t*.887,.03,.052*v,mint);
    return;
  }
  if(slot==='C'){
    skid(m,0,ease(t,0,.286),v);
    for(const d of sides){
      m.group(.893*d,.021,.724,d*.619,()=>marker(m),v);
      for(let j=0;j<3;j++){
        const f=unit(t*1.36-j*.179);
        bead(m,d*(.598+.136*f),.147+.17*f,-.931-.42*f,.112*Math.sin(f*Math.PI),silver);
      }
    }
  }else if(slot==='T'){
    m.group(-.846,.683,.718,-1.021,()=>chime(m,t,v),v);
    for(let j=0;j<2;j++)ripple(m,.731+.881*t+j*.17,.028,.063*v,j?gold:pearl,-2.249,.897,10);
  }else if(slot==='X'){
    skid(m,.546,ease(t,.157,.523),v);
    m.group(-.947,.716,.336,-.783,()=>{
      m.block(0,0,0,.482,.511,.078,teal,.029);
      for(const d of sides)m.group(0,0,d*.044,d===1?0:Math.PI,()=>{
        stroke(m,[[.126,-.146,0],[.126,.082,0],[.077,.14,0],[-.057,.14,0],[-.126,.081,0],
          [-.126,-.067,0]],.028,pearl);
        m.tri([-.205,-.036,0],[-.046,-.036,0],[-.126,-.164,0],pearl);
      });
    },v);
    const begin=1.66,k=ease(t,.073,.57);
    const end=begin-3.54*k;
    m.group(0,0,.412,0,()=>{
      ripple(m,1.196,.029,.109*v,gold,end,begin-end,23);
      m.tri(pos(end,1.367,.034),pos(end,.931,.034),pos(end-.412,1.141,.034),gleam);
    });
  }else{
    for(const d of sides){
      for(let i=0;i<4;i++){
        const u=(t+i*.273)%1,x=.722*d-.117*u*u;
        m.rod(x,.057,-1.462+2.431*u,x+.031,.056,-1.142+2.431*u,.024*v,d===-1?pearl:gold);
      }
    }
  }
}

function flag(m,t){
  m.frustum(0,.427,0,.024,.021,.866,steel);
  bead(m,0,.882,0,.045,gold);
  for(let i=0;i<5;i++){
    const p=j=>[.112*i,.419+.106*j,.053*Math.sin(i+7*t)];
    const q=j=>[.112*(i+1),.419+.106*j,.053*Math.sin(i+1+7*t)];
    for(let j=0;j<4;j++)m.quad(p(j),q(j),q(j+1),p(j+1),(i+j)%2?pearl:ink);
  }
}
function booking(m){
  m.block(0,0,0,.314,.524,.089,ink,.051);
  for(const d of sides)m.group(0,0,d*.048,d===1?0:Math.PI,()=>{
    m.block(0,.019,0,.264,.406,.036,teal,.009);
    m.box(0,-.127,.02,.194,.035,.015,mint);
    bead(m,0,-.213,.003,.018,silver);
    m.group(0,-.101,.05,0,()=>pin(m,true),.424);
  });
}
export function grab_driver(m,o){
  const {slot,hit,v,t}=o;
  if(hit){
    contact(m,o,slot==='X'?gold:mint);
    if(slot==='X')ripple(m,.27+t,.029,.083*v,teal);
    return;
  }
  if(slot==='X'){
    m.group(-.953,.041,.756,-.373,()=>flag(m,t),v);
    for(let j=-3;j<=3;j++)for(const d of sides){
      m.box(j*.229,.024,1.339+.113*d,v*.223,.028,v*.217,(j+d*.5+.5)%2?pearl:ink);
    }
  }else if(slot==='C'){
    skid(m,-.472,ease(t,0,.381),v);
    for(let i=0;i<3;i++){
      const u=(i/3+t)%1;
      chevron(m,-.799-.48*u,-.584+u*1.679,i%2?gleam:mint,v);
    }
  }else if(slot==='Z'){
    m.group(-.937,.117+.416*(1-ease(t,.047,.472)),.606,-.922,()=>pin(m,false),v*1.323);
    m.group(-.937,.039,.606,0,()=>ripple(m,.113+.277*t,0,.051*v,mint));
  }else{
    m.group(-.891,.792,.211,-.686,()=>booking(m),v*1.19,-.301,.101*Math.sin(26*t));
    star(m,-.927,1.158,.106,.124*v,gleam);
  }
}

function parcel(m){
  m.block(0,0,0,.386,.322,.339,brass,.018);
  m.block(0,.016,0,.393,.293,.346,0xebae61,.014);
  m.box(0,0,0,.071,.33,.347,gold);
  m.box(0,0,0,.395,.331,.067,gold);
  for(const d of sides){
    m.box(-.089,.037,.174*d,.112,.137,.014,pearl);
    for(let j=0;j<4;j++)m.box(-.122+j*.022,.047,.184*d,.011,j%2?.043:.086,.016,ink);
  }
}
export function delivery_rider(m,o){
  const {slot,v,hit,t}=o;
  if(hit){
    if(slot==='Z')m.group(-.362,.204+.54*(1-ease(t,0,.416)),.308,.646,()=>parcel(m),v,-.681*(1-t));
    else contact(m,o,slot==='C'?wet:orange);
  }else if(slot==='C'){
    for(let i=0;i<14;i++){
      const a=i*2.383,p=pos(a,.682,1.678*(1-(t+i*.219)%1));
      m.rod(...p,p[0]+.057,p[1]+.223,p[2]+.065,.019*v,i%2?blue:wet,5);
    }
    for(const d of sides)m.group(.572*d,.051,.193,0,()=>ripple(m,.213+.164*v,0,.046*v,wet));
  }else if(slot==='T'){
    for(const d of sides)for(let i=0;i<3;i++){
      const u=(i/3+t)%1;
      chevron(m,d*.393,-1.01+u*1.947,i===1?gold:mint,v*.791);
    }
  }else{
    const fast=slot==='X';
    const r=fast?1.156:1.017;
    const a=-1.47+ease(t,.169,.803)*(fast?2.273:1.761);
    m.group(0,.634,0,0,()=>{
      ripple(m,r,.012,.101*v,fast?orange:teal,a-.786,1.014,8);
      ripple(m,r+.037,.027,.032*v,gleam,a-.503,.817,8);
    },1,-.243,.345);
    if(fast)for(const d of sides)for(let i=0;i<3;i++){
      const y=.17+i*.083;
      m.rod(.434*d,y,-.567,.434*d,y,-.586-v*(.36+.156*i),.023*v,i%2?pearl:mint);
    }
  }
}
