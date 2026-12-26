import {ink,slate,silver,brass,red,teak,gold,pearl,glass,tau,sides,wood,cedar,sand,jade,bead,
  loop,stroke,badge,rosette} from '../field/details.js';
import {coral} from './guests.js';

const orchid=0xdc74d3,plum=0x554269,water=0x239eb2,bronze=0xffb551;
export function gem(m,x,y,z,s,i=0) {
  const c=[glass,0x869cee,0x59eddf,orchid,gold,0xc184ee];
  m.group(x,y,z,0,()=>{
    const tint=c[i%c.length];
    m.frustum(0,.319,0,.187,.166,.716,tint,6);
    m.frustum(0,.833,0,.166,0,.316,c[(i+2)%c.length],6);
    m.tri([-.055,.183,.187],[0,.67,.171],[.018,.626,.168],pearl);
    m.tri([.036,.687,.19],[0,.985,0],[.094,.677,.12],pearl);
  },s,.184*Math.sin(i*3.6),-.397*Math.sin(i*.974));
}
function arch(m,dusk) {
  for(let i=0;i<=16;i++){
    const a=i/16*Math.PI;
    m.group(3.527*Math.cos(a),2.689*Math.sin(a),-1.143,.096*Math.sin(i),()=>{
      m.ellipsoid(0,0,0,.624+.072*Math.sin(i),.906,.807,
        dusk?i%2?0x5a4a78:0x454067:i%2?slate:plum,6,4);
      for(let j=0;j<3;j++)
        m.ellipsoid(.458*j-.395,-.145*(j%2),.473,.362,.481,.417,
          j%2?plum:0x735e89,6,4);
    },1,0,a-Math.PI*.5);
  }
  for(const d of sides)for(let i=0;i<4;i++){
    const y=.136+.081*i;
    m.ellipsoid(d*(2.713+i*.378),y,-.409+i*.524,.591,.557,.62,i%2?slate:plum,6,4);
    rosette(m,d*(2.851+i*.31),y+.313,-.244+i*.524,.45,jade,6,.69);
  }
}
export function prism(m,night) {
  arch(m,true);
  for(const d of sides)for(let i=0;i<8;i++){
    gem(m,d*(2.664+.379*Math.cos(i*2.7)),.047,-1.847+.424*i,2.832-i*.249,Math.abs(7+d*i));
    gem(m,d*(1.103+i*.231),.02,-2.363,.727+.266*(i%4),i);
    if(i%2===1)m.group(d*(1.781+.311*i),2.663,-.787,0,()=>gem(m,0,0,0,.933+.177*Math.sin(i),i+1),1,0,Math.PI);
  }
  m.group(-1.537,0,.095,.102,()=>{
    m.block(0,.872,0,1.087,1.745,.495,0x686fd9,.179);
    m.block(0,.91,.193,.922,1.57,.183,0x4be1f7,.074);
    m.tri([-.454,.201,.292],[.342,1.683,.289],[.121,1.681,.288],0x8deffd);
    m.tri([-.455,.451,.295],[.014,1.449,.291],[-.201,.842,.294],pearl);
    for(let i=0;i<3;i++){
      const x=i%2?.187:-.139,y=.348+i*.458;
      m.ellipsoid(x,y,.311,.105,.094,.023,water,9,4);
      for(let k=-2;k<=2;k++) {
        const u=x+.165*Math.sin(k*.71),v=y+.19*Math.cos(k*.71);
        m.rod(x,y,.311,u,v,.317,.011,water);
        bead(m,u,v,.317,.033,night?glass:0x306098);
      }
    }
    for(const d of sides)gem(m,d*.428,.021,.417,.536,d===1?2:5);
  });
  for(let i=0;i<8;i++) {
    const a=i*tau/8;
    m.ellipsoid(1.127+.963*Math.cos(a),.014,.62+.774*Math.sin(a),.32,.136,.178,i%2?plum:0x997bc9,6,4);
  }
  m.ellipsoid(1.127,.038,.62,1.082,.046,.88,night?0xab76e2:water,22,5);
  gem(m,.451,0,-1.873,1.172,3);
  gem(m,.117,0,-1.918,.823,1);
  gem(m,.669,0,-1.736,.753,2);
}
export function ripples(m,t){
  for(const d of sides) {
    const r=.078+((.55*t+(d>0?.4:0))%1)*.284;
    m.group(1.129+d*.332,.104,.62+d*.088,0,()=>{
      loop(m,0,0,0,r,r,.017,0xfbe6ff,19);
    },1,Math.PI*.5);
  }
  for(let i=0;i<19;i++)badge(m,1.142+.647*Math.sin(i*3.68),.107+((i*.216-t*.312)%1+1)%1,
    .608+.359*Math.cos(i*1.85),.026+.026*(1+Math.sin(t*3+i)),i%2?gold:0xfbe6ff);
}
function train(m) {
  m.block(0,1.069,-1.577,1.855,1.874,4.461,0xffcd87,.195);
  m.block(0,1.969,-1.572,1.814,.218,4.39,0xa5cacc,.103);
  m.block(0,.648,-1.577,1.921,.933,4.508,red,.129);
  m.block(0,.307,-1.535,1.795,.213,4.511,ink,.052);
  m.block(0,1.433,.632,1.689,.872,.153,teak,.055);
  for(const d of sides) {
    m.block(.402*d,1.439,.686,.782,.747,.116,0x245365,.054);
    m.tri([d*.743,1.745,.749],[d*.312,1.107,.749],[d*.218,1.11,.749],0x3e858b);
    m.rod(d*.62,1.147,.756,d*.203,1.406,.758,.023,ink);
    m.ellipsoid(d*.588,.718,.659,.135,.135,.065,gold);
    bead(m,.588*d,.711,.711,.096,pearl);
    for(let i=0;i<4;i++){
      const z=-.143-.966*i;
      m.box(.931*d,1.468,z,.042,.697,.751,0x265564);
      m.box(.941*d,.946,z,.047,.072,.991,gold);
    }
  }
  m.box(0,.423,.718,1.323,.081,.055,brass);
  m.group(.206,1.196,.797,.057,()=>{
    m.block(0,0,0,.484,.27,.042,pearl,.02);
    for(const d of sides){
      m.box(0,.093*d,.028,.421,.015,.011,red);
      for(let j=0;j<2;j++)bead(m,d*.104,j*.076-.037,.023,.028,ink);
    }
    m.box(.175,0,.03,.018,.164,.012,red);
  },1,0,.159);
}
export function platform(m,rain) {
  for(const d of sides) {
    m.box(-1.568+d*.628,.031,0,.108,.142,8.718,silver);
    for(let i=0;i<7;i++)m.box(-1.568,.011,-2.231+i*.721,1.72,.087,.213,wood);
  }
  for(let i=0;i<6;i++)m.box(.054+i*.923,.054,.032,.907,.214,7.211,rain?0x5e7d84:0x98aeb1);
  m.box(-.211,.17,0,.175,.032,7.211,gold);
  for(let i=0;i<22;i++)m.box(-.211,.19,-2.763+i*.278,.148,.017,.041,teak);
  m.box(0,1.448,-3.434,13.694,3.913,.25,0x25444e);
  for(let j=-5;j<6;j++) {
    m.box(j*1.004,1.528,-3.213,.096,3.351,.261,slate);
    m.box(j*1.004,2.608,-3.036,.708,.064,.135,pearl);
  }
  for(const d of sides)m.rod(1.884+.472*d,.141,-.554,1.884+.472*d,.604,-.554,.072,teak);
  for(let i=0;i<4;i++)m.block(1.884,.588+Math.max(0,i-1)*.143,-.449-Math.min(i,2)*.195,1.687,.134,.183,cedar);
  m.frustum(1.357,1.034,.178,.093,.059,1.781,ink,9);
  m.frustum(1.357,.211,.178,.192,.149,.153,brass);
  m.group(1.357,1.501,.189,-.238,()=>{
    m.ellipsoid(0,0,0,.624,.624,.166,ink,22,9);
    m.ellipsoid(0,0,.068,.566,.566,.141,0xffebb5,22,9);
    loop(m,0,0,.084,.576,.576,.041,gold,28);
    for(let i=0;i<12;i++){
      const a=tau*i/12;
      m.rod(.424*Math.sin(a),.424*Math.cos(a),.176,.505*Math.sin(a),.505*Math.cos(a),.146,.017,teak);
    }
    for(const d of sides){
      m.ellipsoid(.118*d,.086,.219,.064,.075,.025,gold);
      m.ellipsoid(.118*d,.086,.245,.021,.05,.011,ink);
    }
    m.rod(0,0,.244,-.262,.189,.244,.029,ink);
    m.rod(0,0,.251,.202,.354,.251,.021,ink);
    bead(m,0,0,.253,.047,red);
  });
  for(let i=0;i<4;i++)rosette(m,-3.32+i*.247,.051,1.47-i*.57,.528,jade,8,.823);
  m.group(-1.586,0,.221,.154,()=>train(m));
}
export function tide(m,low) {
  arch(m,false);
  m.ellipsoid(1.604,.006,.738,1.839,.149,1.078,sand,14,5);
  for(let i=0;i<10;i++){
    const x=-2.386+Math.sin(i*3.789)*.738;
    const z=.213+Math.cos(i*2.21)*.584;
    m.ellipsoid(x,.08,z,.253,.147,.224,slate,6,4);
    coral(m,x,.137,z,1.586+(i%3)*.673,i%3?0xf95973:orchid);
  }
  for(let i=0;i<4;i++) {
    const x=-1.391+.347*i;
    badge(m,x,.17,1.11+i%2*.122,.125,i%2?0xff8858:bronze,5);
  }
  m.group(1.168,.149,.107,-.23,()=>{
    for(const d of sides){
      for(let i=-3;i<4;i++){
        const h=k=>.271+.277*(k/4)**2,z=k=>.472*(1.17-(k/4)**2)*d;
        const a=i-1,b=i;
        m.quad([a*.313,h(a),z(a)],[b*.313,h(b),z(b)],[b*.273,0,z(b)*.523],[a*.273,0,z(a)*.523],b%2?wood:teak);
        m.rod(a*.313,h(a),z(a),b*.313,h(b),z(b),.038,bronze);
        m.rod(a*.314,h(a)*.743,z(a)*.89,b*.314,h(b)*.743,z(b)*.89,.026,red);
      }
      m.box(d*.542,.201,0,.174,.066,.732,cedar);
    }
    m.rod(-.278,.144,0,-.319,1.419,0,.041,wood);
    m.tri([-.319,1.377,.001],[.475,1.083,.001],[-.292,1.114,.001],red);
    badge(m,-.143,1.214,.009,.078,gold);
    m.rod(-.314,1.15,0,.743,.338,.209,.015,brass);
    stroke(m,[[.714,.362,.327],[.847,.632,.439],[.881,.499,.602]],.023,teak);
    loop(m,.902,.471,.614,.071,.071,.022,silver);
    m.rod(.897,.466,.628,.897,.15,.628,.027,slate);
    m.rod(.774,.369,.636,1.019,.369,.636,.021,slate);
    m.curve([[.722,.274,.634,.032,slate],[.792,.166,.634,.028],[.898,.14,.634,.027],[.999,.164,.634,.029],[1.081,.272,.634,.041]]);
  });
  if(low)for(let i=0;i<5;i++)for(const d of sides) {
    m.ellipsoid(.793+i*.252,.162,1.071+d*.064+Math.sin(i*.628)*.063,.053,.013,.033,brass);
  }
}
