import {ink,leather,pearl,brass,silver,tau,sides,stroke,loop,bead,rigid} from './figure.js';
import {binding,crest,inlay} from './etching.js';
const red=0xd82d3d,blue=0x2a69a2,navy=0x283558,green=0x1fa984;

function brief(m,p,medical){
  // Hinged case with metal feet, flap, catches and fully closed seams.
  const w=medical?.184:.251,y=medical?-.192:-.247,h=medical?.133:.156;
  const outer=medical?pearl:p.rank>=3?p.shadow:leather,edge=p.edge;
  stroke(m,[[-.087,y+h,0],[-.087,-.009,0],[.087,-.009,0],[.087,y+h,0]],.019,edge,7);
  m.rod(-.071,-.009,0,.071,-.009,0,.026,p.shadow,9);
  m.block(0,y,0,w*2,h*2,.179,outer,.026);
  m.block(0,y,0,w*2+.006,h*2+.009,.023,p.c,.01);
  for(const d of sides){
    m.block(.091*d,y+h,0,.056,.027,.074,edge,.006);
    m.block(w*.711*d,y-h,0,.052,.031,.112,p.shadow,.009);
    m.block(.112*d,y+h*.829,.093,.051,.064,.019,p.c,.005);
    m.box(.112*d,y+h*.742,.111,.03,.024,.01,edge);
    for(const t of sides)m.block(w*.927*d,y-h*.878,.066*t,.045,.044,.061,p.c,.012);
  }
  if(medical){
    m.block(0,y,.092,.16,.16,.017,red,.008);
    m.block(0,y,.104,.109,.036,.016,pearl,.005);
    m.block(0,y,.104,.037,.105,.019,pearl,.005);
    for(let i=0;i<3;i++)m.box(w+.004,y-.019*i+.02,0,.011,.01,.079,p.c);
  }else{
    m.block(0,y+.018,.091,w*1.921,.123,.027,p.c,.011);
    for(const d of sides){
      m.box(d*.179,y,.098,.043,.289,.036,p.shadow);
      m.box(d*.179,y-.036,.122,.051,.04,.018,edge);
    }
    m.block(0,y-.048,.116,.091,.073,.032,edge,.012);
    inlay(m,0,y-.048,.134,.024,p);
    m.box(0,y+.038,.11,.099,.027,.009,pearl);
    for(let i=0;i<3;i++)m.box(-.028+.026*i,y+.038,.117,.011,.013,.006,navy);
  }
  m.group(0,y,-.091,Math.PI,()=>crest(m,0,0,0,.077,p));
}
function nozzle(m,p){
  const band=(z,h,r,c)=>m.rod(0,0,z,0,0,z+h,r,c,12);
  band(-.203,.587,.081,red);
  band(-.218,.067,.097,p.c);
  band(.063,.212,.089,p.shadow);
  for(let j=0;j<6;j++)band(.089+j*.028,.013,.092,p.c);
  band(.371,.244,.059,p.c);
  for(const z of [-.169,.037,.31,.552])band(z,.055,.102,p.edge);
  for(let j=0;j<6;j++)m.group(0,0,0,0,()=>{
    m.block(0,.099,.343,.038,.026,.069,p.c,.008);
    m.box(0,.097,.578,.021,.019,.071,p.shadow);
  },1,0,j*tau/6);
  band(.602,.019,.093,ink);
  band(.619,.004,.056,0x489abb);
  for(const d of sides)m.rod(.082*d,0,.192,.115*d,0,.192,.048,p.edge,9);
}
function valve(m,p,pull){
  m.group(0,0,.192,0,()=>{
    for(const d of sides)stroke(m,[[.113*d,0,0],[.119*d,.222,-.048],[0,.222,-.048]],.017,navy);
    m.rod(-.071,.222,-.048,.071,.222,-.048,.023,p.c);
  },1,pull||0);
}
function signal(m,p){
  m.frustum(0,.066,0,.036,.033,.404,p.shadow,10);
  binding(m,0,.004,0,.043,.196,p);
  m.rod(0,.412,-.038,0,.412,.037,.188,p.c,18);
  for(const d of sides)m.group(0,.412,.037*d,d===1?0:Math.PI,()=>{
    m.rod(0,0,0,0,0,.013,.17,pearl,20);
    m.rod(0,0,.013,0,0,.023,.151,d===1?green:red,20);
    if(d===1)stroke(m,[[-.089,-.005,.026],[-.024,-.068,.026],[.091,.063,.026]],.019,pearl,6);
    else m.block(0,0,.031,.194,.041,.027,pearl,.009);
    for(let i=0;i<6;i++)bead(m,.16*Math.cos(i*tau/6),.16*Math.sin(i*tau/6),.016,.01,p.edge);
  });
}
function sign(m,p){
  m.frustum(0,.192,0,.036,.031,.669,p.shadow,9);
  binding(m,0,0,0,.042,.201,p);
  m.block(0,.563,0,.548,.359,.067,p.c,.023);
  for(const d of sides)m.group(0,.559,.033*d,d===1?0:Math.PI,()=>{
    const board=p.rank>=3?p.shadow:0x137970;
    m.block(0,0,.007,.493,.301,.022,board,.009);
    // A pitched roof, chimney and two window lights, readable from either side.
    m.block(-.093,.051,.031,.031,.072,.018,pearl,.004);
    m.block(0,-.032,.026,.208,.148,.03,pearl,.005);
    for(const f of sides) {
      m.rod(0,.113,.044,.144*f,.011,.044,.018,pearl,7);
      m.box(.061*f,-.022,.045,.038,.042,.01,board);
      bead(m,.21*f,.111,.023,.012,p.edge);
    }
    m.block(0,-.068,.043,.049,.078,.016,board,.003);
    m.rod(-.152,-.107,.036,.152,-.107,.036,.009,p.edge,6);
  });
}
function spanner(m,p){
  m.frustum(0,.178,0,.052,.062,.612,p.c,9);
  binding(m,0,.067,0,.062,.357,p);
  loop(m,0,-.142,0,.068,.069,.021,p.c,11);
  m.box(0,.341,.051,.062,.219,.011,p.shadow);
  m.ellipsoid(0,.506,0,.11,.077,.057,p.c,9,5);
  for(const d of sides){
    m.sweep([[0,.501,0,.067,p.c],[.108*d,.556,0,.058],[.128*d,.644,0,.046,p.shine],[.107*d,.714,0,.029]],7);
    m.block(.106*d,.659,0,.043,.056,.074,p.shadow,.009);
    m.group(0,.47,.061*d,d===1?0:Math.PI,()=>inlay(m,0,0,0,.042,p));
  }
}
function cover(m,p,u){
  m.frustum(0,.399,0,.021,.014,.966,p.c,9);
  m.frustum(0,.844,0,.041,.013,.101,p.edge,7);
  const w=.112+.455*u,h=.271+.336*u,n=12;
  const tip=(i,f)=>[Math.cos(tau*i/n)*w*f,.821-(.821-h)*Math.pow(f,1+u),Math.sin(tau*i/n)*w*f];
  for(let i=0;i<n;i++){
    const mid=tip(i,.68),next=tip(i+1,.68),a=tip(i,1),b=tip(i+1,1);
    const c=i%3===0?p.c:i%3===1?p.shadow:p.shine;
    m.tri([0,.821,0],next,mid,c);
    m.quad(mid,next,b,a,c);
    m.rod(...mid,...a,.006,p.edge,5);
    m.rod(...a,...b,.009,p.edge,6);
    if(i%2===0){
      bead(m,...a,.012,p.edge);
      if(u>.066)m.rod(0,.419+.139*u,0,...mid,.006,silver,5);
    }
  }
  m.curve([[0,.05,0,.027,p.shadow],[0,-.131,0,.027],[.041,-.196,0,.026],[.099,-.183,0,.026],[.111,-.132,0,.027]],8);
  if(u<.104)m.frustum(0,.383,0,.098,.092,.037,p.edge,10);
}
function net(m,p){
  m.frustum(0,.261,0,.032,.026,.793,p.shadow,9);
  binding(m,0,0,0,.041,.191,p);
  m.frustum(0,.593,0,.044,.054,.086,p.edge,9);
  loop(m,0,.91,0,.239,.277,.022,p.c,18);
  inlay(m,0,.601,.047,.036,p);
}
function webbing(m,x,y){
  // Attach every strand to the rigid hoop. Tension draws the tail back
  // faster than the nearest ring when the shaft changes direction.
  const depth=Math.sqrt(Math.max(.24,1-x*x-y*y));
  for(let i=0;i<12;i++){
    const a=i*tau/12,u=.239*Math.cos(a),v=.277*Math.sin(a);
    m.curve([[u,.91+v,0,.009,0x85c988],[.791*u+.141*x,.91+.791*v+.141*y,.174*depth,.006],
      [.447*u+.284*x,.91+.447*v+.284*y,.302*depth,.006],
      [.359*x,.91+.359*y,.359*depth,.006]],5);
  }
  for(const [s,z] of [[.924,.086],[.792,.174],[.661,.243],[.469,.305],[.239,.34]]){
    const f=z*(.67+.33*z/.359);
    loop(m,x*f,.91+y*f,z*depth,.239*s,.277*s,.006,0x4b9a64,12);
  }
}
function baton(m,p){
  m.frustum(0,.245,0,.046,.041,.762,p.shadow,10);
  binding(m,0,0,0,.051,.219,p);
  m.frustum(0,.434,0,.046,.045,.439,p.c,10);
  for(const y of [.15,.319,.621])m.frustum(0,y,0,.054,.054,.028,p.edge,10);
  m.frustum(0,.658,0,.046,.044,.051,p.shadow,10);
  m.rod(0,.216,.022,0,.216,-.202,.037,ink,9);
  m.rod(0,.216,-.186,0,.216,-.213,.049,p.edge,9);
  inlay(m,0,.213,.042,.034,p);
}
function tickets(m,p){
  m.block(0,.119,0,.251,.331,.054,p.c,.014);
  m.block(0,.117,.028,.228,.294,.026,pearl,.007);
  for(let i=-1;i<2;i++){
    const y=.119+i*.094;
    m.box(0,y,.041,.211,.079,.009,i===0?0xfacc79:0xf3bc8e);
    m.box(-.075,y,.047,.038,.079,.011,red);
    for(let j=0;j<3;j++)for(const f of sides)bead(m,j*.041-.025,y+f*.017,.052,.011,j===i+1?ink:pearl);
    m.box(.081,y,.051,.011,.059,.011,p.shadow);
  }
  for(let i=0;i<4;i++)m.group(-.076+.051*i,.264,0,Math.PI/2,()=>loop(m,0,0,0,.047,.031,.007,p.edge,8));
  m.group(0,.106,-.031,Math.PI,()=>crest(m,0,0,0,.062,p));
}
function stanchion(m,p,k) {
  m.frustum(0,.361,0,.049,.046,.92,p.c,10);
  m.frustum(0,-.113,0,.204,.093,.099,p.shadow,14);
  m.frustum(0,-.148,0,.2,.194,.016,p.edge,14);
  m.frustum(0,.79,0,.094,.097,.142,p.shadow,11);
  for(const y of [.266,.691,.859])m.frustum(0,y,0,.089,.089,.031,p.edge,11);
  const end=.134+.399*k;
  m.quad([.064,.814,.047],[end,.69,.198],[end,.613,.198],[.064,.737,.047],red);
  m.block(end,.651,.201,.031,.127,.042,p.shadow,.011);
  bead(m,0,.949,0,.091,p.c);
  crest(m,0,.936,.091,.057,p);
}
const fixed={
  civil_servant:(m,p)=>brief(m,p,false),staff_nurse:(m,p)=>brief(m,p,true),policeman:baton,estate_technician:spanner,
  mrt_controller:signal,property_agent:sign,wildlife_rescuer:net,carpark_attendant:tickets,firefighter:nozzle,
};
export function civic(m,id,p,k,active,slot,netPull,pull){
  if(id==='unemployed')return cover(m,p,['C','B','T','V'].includes(slot)?active:0);
  if(id==='queue_marshal')return stanchion(m,p,k);
  rigid(m,'civic:'+id+':'+p.id,m=>fixed[id](m,p));
  if(id==='firefighter')valve(m,p,pull);
  if(id==='wildlife_rescuer'){
    if(netPull)webbing(m,...netPull);
    else rigid(m,'civic:net',m=>webbing(m,0,-.31));
  }
}
