import { arm, ease } from './joints.js';
import { catchModel } from './catches.js';
import { loop, stroke, brass, leather, steel, silver, ink, pearl, gold, tau } from './figure.js';

const line=0xd8f3ee,surf=0xaaede6,cord=0xad693e;
const mix=(a,b,u)=>a+(b-a)*u;
const shift=(a,x,y,z)=>[a[0]+x,a[1]+y,a[2]+z];
const unit=(u,a,b)=>Math.min(1,Math.max(0,(u-a)/(b-a)));
function arc(a,b,u,h){
  return [mix(a[0],b[0],u),mix(a[1],b[1],u)+4*h*u*(1-u),mix(a[2],b[2],u)];
}
function string(m,a,b,drop,r=.009,c=line){
  stroke(m,[a,arc(a,b,.333,-drop),arc(a,b,.667,-drop),b],r,c,4);
}
function spray(m,W,t,scale=1){
  if(t<=0||t>=1)return;
  m.group(...W,0,()=>{
    const r=.054+.464*t;
    for(let i=0;i<7;i++){
      const a=tau*i/7,d=r*(.62+.102*(i%3));
      const v=Math.sin(a),w=Math.cos(a),h=t*(1-t)*(1.08+.371*(i%3));
      m.ellipsoid(v*d,h,w*d,.028,.061*(1-t)+.018,.028,i%2?surf:pearl,5,3);
      const q=a+.56;
      m.rod(v*r,.017,w*r,Math.sin(q)*r,.017,Math.cos(q)*r,.019*(1-t),surf,5);
    }
  },scale);
}
function float(m,P){
  m.ellipsoid(...P,.051,.081,.051,0xe33931,8,6);
  m.frustum(P[0],P[1]-.032,P[2],.048,.056,.042,pearl,8);
  m.frustum(P[0],P[1]+.092,P[2],.012,.012,.066,gold,6);
}
function catchAt(m,p,at,s,tilt,angle=-1.07){
  if(!p.caught||s<=0)return;
  const t=p.phase;
  m.group(...at,angle+.325*Math.sin(t*21),()=>catchModel(m,p.caught,t*2.81,true),s,tilt+.24*Math.sin(t*25),.22*Math.sin(t*16));
}
// Grip, spring and line share a single spine. Releasing the line changes
// its length, not the rod length. The last two sections flex the most.
function blank(m,p,root,down,flex,sweep,snap) {
  const colour=p.implement?.colour||0xb87535;
  const A=Math.cos(down),B=Math.sin(down);
  const butt=shift(root,0,-.246*A,-.246*B);
  const stop=shift(root,0,.191*A,.191*B);
  m.rod(...butt,...stop,.046,leather,8);
  m.rod(...butt,...shift(butt,0,.037*A,.037*B),.049,brass,8);
  const R=shift(root,.052,-.091*B+.087*A,.091*A+.087*B);
  m.rod(...shift(R,-.063,0,0),...shift(R,.071,0,0),.098,ink,10);
  m.rod(...shift(R,-.036,0,0),...shift(R,.04,0,0),.105,colour,10);
  m.rod(...shift(R,.068,0,0),...shift(R,.083,0,0),.079,gold,10);
  m.rod(...shift(R,.083,0,0),...shift(R,.112,0,0),.036,steel,8);
  const grip=shift(R,.112,.086*Math.cos(snap),.086*Math.sin(snap));
  m.rod(...shift(R,.112,0,0),...grip,.019,brass,6);
  m.rod(...grip,...shift(grip,.136,0,0),.022,ink,6);
  arm(m,1,shift(grip,.114,0,0),p.trim);
  let pos=stop,guide=shift(R,0,-.065*B,.065*A);
  for(let i=0;i<7;i++){
    const u=i/6,angle=down+flex*u*u*1.03;
    const a=Math.cos(angle),b=Math.sin(angle);
    const next=shift(pos,-sweep*.024,.175*a,.175*b);
    m.rod(...pos,...next,.029-.016*u,i<3?colour:steel,7);
    if(i%2===0){
      m.rod(...pos,...shift(pos,0,.035*a,.035*b),.035-.015*u,i===4?0xdd4939:gold,7);
      const tip=shift(next,0,-.038*b,.038*a);
      m.rod(...next,...tip,.011,brass,5);
      m.rod(...guide,...tip,.0065,line,4);
      guide=tip;
    }
    pos=next;
  }
  return guide;
}
function rod(m,p,W,cast,haul,t) {
  const ch=p.channels||{};
  const back=cast?ease(t,0,.36)-ease(t,.36,.47):0;
  const pull=haul?ease(t,.14,.26)-ease(t,.6,1):0;
  const flick=cast?ease(t,.36,.47)-ease(t,.47,.75):0;
  const down=(ch.prop??-.75)+1.65-.54*back;
  const root=[-.19-.305*back-.136*pull,.587+((ch.hand??1.35)-1.35)*.229,.505-.313*back+.091*flick-.089*pull];
  arm(m,-1,root,p.trim);
  const reel=haul?ease(t,.18,.846)*tau*2:0;
  const tip=blank(m,p,root,down,p.bend??0,back+pull*.41,reel+.489);
  // Cast launches at 47%, lands at 80%. Give the incoming fish a brief
  // struggle under tension before it breaks the surface at 42% of the haul.
  const feather=shift(tip,0,-.214,-.126*back);
  const surface=shift(W,0,.061,0);
  let end=surface,slack=.066,hook=0;
  if(cast){
    const u=unit(t,.47,.8);
    end=arc(feather,surface,u,.42);
    slack=.093*Math.sin(u*Math.PI)+.067*u;
    hook=1-ease(t,.747,.808);
    if(p.trails)spray(m,W,(t-.8)/.2,.744);
  }else if(haul){
    const draw=ease(t,.08,.42),lift=unit(t,.42,.84),settle=ease(t,.84,1);
    const towards=shift(surface,Math.sin(t*34)*.116*(1-draw),-.079*Math.sin(Math.PI*draw),-.165*draw);
    end=arc(towards,[-.074,1.006,.676],lift,.629);
    end=arc(end,feather,settle,0);
    slack=.061*(1-ease(t,0,.104))+.039*lift;
    if(p.trails)spray(m,shift(W,0,0,-.165),(t-.406)/.343);
    const seen=ease(t,.394,.468)-ease(t,.787,.861);
    if(seen>0){
      const fish=shift(end,0,-.17,0);
      m.rod(...end,...fish,.009,steel,4);
      catchAt(m,p,fish,.489*seen,-1.351+lift*1.417);
    }
    hook=settle;
  }else{
    end=shift(surface,0,.024*Math.sin(t*tau)-.42*(p.bend||0),.015*Math.sin(t*tau*2));
  }
  string(m,tip,end,slack);
  float(m,end);
  if(hook>0&&p.implement?.hook){
    const lure=shift(end,0,-.191*hook,0);
    m.rod(...end,...lure,.008,steel,4);
    m.group(...lure,1.387+.491*Math.cos(t*8),()=>m.append(p.implement.hook),.236*hook,0,-.79);
  }
}

function pot(m,c){
  for(let i=0;i<3;i++)m.frustum(0,.04+.147*i,0,.264-.026*i,.258-.026*i,.032,c,12);
  for(let i=0;i<12;i++){
    const a=tau*i/12,x=Math.cos(a),z=Math.sin(a);
    m.rod(x*.249,.045,z*.249,x*.2,.334,z*.2,.014,leather,5);
    if(i%3===0)m.rod(x*.2,.334,z*.2,0,.47,0,.013,cord,4);
    m.rod(x*.2,.334,z*.2,x*.11,.265,z*.11,.013,brass,5);
  }
  m.frustum(0,.032,0,.233,.244,.027,leather,12);
  m.frustum(0,.258,0,.115,.115,.024,brass,10);
}
function castNet(m,c,spread) {
  const r=.182+.346*spread,peak=.416-.258*spread;
  const knot=(a,k)=>[r*Math.sin(a)*k,peak*(1-k*k),r*Math.cos(a)*k];
  for(let i=0;i<12;i++){
    const a=tau*i/12,b=tau*(i+1)/12;
    for(let j=0;j<3;j++){
      const prev=j/3,next=(j+1)/3;
      m.rod(...knot(a,prev),...knot(a,next),.009,silver,4);
      m.rod(...knot(a,next),...knot(b,next),j===2?.019:.009,j===2?c:silver,4);
    }
    if(i%2===0)m.ellipsoid(...knot(a,1),.034,.039,.034,steel,6,4);
  }
  return peak;
}
function lower(m,p,W,cast,haul,t) {
  const net=p.work.includes('net');
  const [launch,splash,lift,land]=net?[.5,.8,.45,.78]:[.42,.62,.5,.82];
  const ch=p.channels||{};
  const back=cast?ease(t,0,launch-.13)-ease(t,launch-.13,launch):0;
  const left=[-.171-.376*back,.634+((ch.hand??1.3)-1.3)*.269,.506+.122*back];
  const right=[.115-.117*back,.583+((ch.off??1.1)-1.1)*.232,.568-.125*back];
  arm(m,-1,left,p.trim);
  arm(m,1,right,p.trim);
  const u=cast?unit(t,launch,splash):haul?1-unit(t,lift,land):1;
  const sunk=cast?ease(t,splash,1):haul?1-ease(t,0,lift):1;
  const spread=cast?ease(t,launch,splash):haul?1-ease(t,.05,lift):1;
  const landing=shift(W,0,.025-sunk*(net?.138:.389),haul?-.13*ease(t,0,lift):0);
  const from=[left[0]+.137,Math.max(.145,left[1]-.469),left[2]+.191];
  const on=arc(from,landing,u,.414);
  let peak=.47;
  m.group(...on,u*.497,()=>{
    if(net)peak=castNet(m,p.implement?.colour||gold,spread);
    else pot(m,p.implement?.colour||brass);
  });
  const top=shift(on,0,peak,0);
  string(m,right,left,.058,.015,cord);
  string(m,left,top,.024+.069*Math.sin(Math.PI*u)+sunk*.053,.016,cord);
  if(!net&&sunk>.537)float(m,top);
  if(p.trails&&(cast||haul))spray(m,W,cast?(t-splash)/(1-splash):(t-lift+.154)/.418);
  if(haul){
    const start=net?.5:.6;
    const fish=arc(shift(on,0,.152,0),[.17,.694,.51],unit(t,start,land+.09),.497);
    catchAt(m,p,fish,.41*(ease(t,lift-.08,lift+.055)-ease(t,land+.016,land+.092)),-.49,.801);
  }
}

function spear(m,p,W,haul,t){
  const wind=haul?ease(t,0,.218)-ease(t,.218,.3):0;
  const reach=haul?ease(t,.212,.30)-ease(t,.803,.904):0;
  const hand=[-.471+.213*reach,.926+.171*wind-.34*reach,.116-.262*wind+.445*reach];
  const rope=[.253,.512+.097*reach+.021*Math.sin(t*tau),.471];
  arm(m,-1,hand,p.trim);
  arm(m,1,rope,p.trim);
  const flight=haul?unit(t,.3,.4)-unit(t,.62,.861):0;
  const quiver=haul?.092*Math.sin(t*74)*(ease(t,.4,.46)-ease(t,.46,.62)):0;
  const tilt=1.571-Math.atan2((W[1]-.036)-hand[1],Math.max(.19,W[2]-hand[2]));
  const pitch=mix(.931-.552*wind+.063*Math.sin(t*tau),tilt,reach*.733+flight*.267)+quiver;
  const ext=.855;
  const h=Math.cos(pitch),z=Math.sin(pitch);
  const tip=arc(shift(hand,0,h*ext,z*ext),shift(W,0,-.056,0),flight,.139);
  const base=shift(tip,0,-h*ext,-z*ext);
  m.group(...base,0,()=>{
    m.frustum(0,.168,0,.039,.025,1.144,leather,7);
    m.frustum(0,.53,0,.046,.043,.049,gold,7);
    m.frustum(0,.745,0,.064,.002,.222,p.implement?.colour||silver,7);
    for(const d of [-1,1])m.sweep([[0,.755,0,.034,steel],[.081*d,.686,0,.029],[.119*d,.611,0,.003]]);
  },1,pitch);
  string(m,rope,base,.102*(1-flight),.014,cord);
  if(haul){
    if(p.trails)spray(m,W,(t-.391)/.249);
    const u=unit(t,.621,.916);
    catchAt(m,p,arc(W,rope,u,.693),.467*(ease(t,.584,.652)-ease(t,.863,.92)),-.51);
  }
}

export function fishing(m,p){
  const t=p.phase,gear=p.fishing;
  const cast=gear?.phase==='cast'||/cast|lower/.test(p.work);
  const haul=gear?.phase==='haul'||/reel|haul|raise|throw/.test(p.work);
  const water=[(gear?.jx||0)*.023,p.bank||0,Math.max(.79,p.reach||1.747)+(gear?.jy||0)*.024];
  if(p.work.startsWith('fish_rod'))rod(m,p,water,cast,haul,t);
  else if(p.work.startsWith('fish_harpoon'))spear(m,p,water,haul,t);
  else lower(m,p,water,cast,haul,t);
}
