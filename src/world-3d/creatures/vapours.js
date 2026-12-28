import {shade,gold,dark,pearl,sides} from './shapes.js';
import {vane,vaneTip} from './vanes.js';
import {contour,marking} from './contour.js';
import {deathMask} from './bone.js';

// Pairs of diverging lobes share their first two sections. The tapered
// wake lags the leading edge, then sweeps through after the charge.
export function streamer(m,p,pts,c,rim,phase,axis=[0,0,1]){
  const n=pts.length-1;
  const guides=pts.map(([x,y,z,r],i)=>{
    const f=i/n,u=p.t*4.331+phase-f*4.861;
    return [x+.042*f*Math.sin(u),y+.048*f*Math.cos(.946*u),
      z-f*p.hit*.137+.036*f*Math.sin(u-.336),r];
  });
  const knots=[];
  const splits=m.coarse?1:2;
  for(let i=0;i<n;i++){
    const a=guides[i-1]||guides[0],b=guides[i],c=guides[i+1],d=guides[i+2]||c;
    for(let j=0;j<splits;j++){
      const f=j/splits;
      const point=b.map((v,k)=>v+.5*f*(c[k]-a[k]+f*(2*a[k]-5*v+4*c[k]-d[k]+f*(3*(v-c[k])+d[k]-a[k]))));
      knots.push(point);
    }
  }
  knots.push(guides[n]);
  const rows=knots.map(([x,y,z,r],i)=>{
    const a=knots[i-1]||knots[0],b=knots[i+1]||knots.at(-1);
    const vx=b[0]-a[0],vy=b[1]-a[1],vz=b[2]-a[2];
    const dx=axis[1]*vz-axis[2]*vy,dy=axis[2]*vx-axis[0]*vz,dz=axis[0]*vy-axis[1]*vx;
    const d=r/(Math.hypot(dx,dy,dz)||1);
    return [-1,1].map(k=>[x+k*d*dx,y+k*d*dy,z+k*d*dz]);
  });
  const at=vane(m,rows,c,rim,{axis,camber:.043,band:.148,vein:shade(c,1.341)});
  if(m.coarse!==2)m.sweep(knots.map(([x,y,z,r],i)=>[x,y,z,r*.633,i>n*splits*.684?rim:c]),m.coarse?5:8,true);
  if(!m.coarse){
    const spine=[.013,.261,.509,.746,.947].map(t=>[...at(t,.407,.004),
      .003+.008*Math.sin(t*Math.PI),rim]);
    m.sweep(spine,4,true);
  }
}

function oil(m,p,c,k){
  const glint=0xd2276c,indigo=0x69459b;
  const {mane=1,reach=1,rays=3}=p.form||{};
  const hook=Math.sin(p.t*3);
  const skin=contour(m,[[-.46,0,.139,.139],[-.363,.094,.071,.171],
    [-.253,.163,-.054,.254],[-.106,.243,-.151,.257],[.078,.249,-.156,.192],
    [.181,.187,-.132,.103],[.257,.121,-.101,.021],[.294,0,-.047,-.047]],
    c,{belly:shade(c,.669),n:18,back:shade(k,1.214)});
  for(const d of sides){
    const [x,y,z]=skin(.19,d*1.464);
    m.group(x,y,z,d*.649,()=>{
      m.ellipsoid(0,0,.006,.063,.032,.018,glint,10,6);
      m.ellipsoid(-d*.007,0,.021,.041,.012,.008,0xffb037,9,5);
      m.curve([[-.072*d,-.011,.004,.004,dark],[-.039*d,.017,.021,.013,dark],
        [.079*d,.042,-.017,.021,c],[.101*d,.069,-.058,.002,indigo]],7);
    },1,0,d*.493);
    marking(m,skin,[[-.317,d*.548,.001],[-.168,d*.626,.039],
      [-.056,d*.687,.017],[.141,d*.581,.001]],indigo);
    marking(m,skin,[[-.218,d*.731,.001],[-.087,d*.82,.008],[.052,d*.797,.002]],0x448693);
    const z0=.244+.276*p.hit;
    const h=-.26+.061*Math.sin(p.t*4+d)+.114*p.hit;
    const x0=d*(.381+.079*p.hit);
    m.curve([[d*.087,-.149,-.049,.082,c],[d*.251,-.221,-.062,.059,indigo],
      [d*.313,h-.04,.086,.057,c],[x0,h,z0,.048,c]],9);
    for(let j=-1;j<=1;j++){
      const r=(.146-.047*j*j)*reach;
      m.curve([[x0,h,z0,.034,c],[x0+.053*j,h+.03,z0+.066,.025,k],
        [x0+.066*j,h,z0+r,.017,indigo],[x0+.073*j,h-.08,z0+r+.033,.001,glint]],6);
    }
  }
  m.curve([[-.084,-.083,.247,.003,k],[.011,-.111,.233,.012,glint],[.096,-.049,.241,.002,k]],5);
  streamer(m,p,[[0,-.063,-.094,.116],[-.044,-.241,-.171,.162],
    [-.141,-.412,-.271,.096],[-.268,-.447,-.264,.072],
    [-.391,-.407,-.297,.034],[-.407,-.343,-.314,.001]],c,indigo,1);
  for(let i=0;i<rays;i++){
    const a=i*Math.PI*2/rays;
    const x=Math.sin(a)*.212,z=Math.cos(a)*.136;
    const l=.52+.031*hook+.046*Math.sin(i*1.963);
    m.sweep([[.033,-.091,-.066,.071,c],[x,-.239,z,.06,c],[x*.843,-.366,z-.062,.023,k],
      [x+.037*hook,-l*.819,z-.111,.013,k],[x,-l,z-.136,.027,c],[x,-l-.023,z-.142,0,c]],6,true);
  }
  streamer(m,p,[[0,.075,-.093,.106],[.089,.167,-.239,.089],
    [.013,.233,-.351,.064],[-.168,.262*mane,-.452,.047],
    [-.233,.168*mane,-.438,.023],[-.209,.15,-.391,.001]],c,indigo,4.13);
}

export function apparition(m,p,c,k){
  const {mane=1,rays=3}=p.form||{};
  if(p.key==='minyak_shade')return oil(m,p,c,k);
  const ember=p.key==='penanggal';
  const edge=ember?0xff9245:0xc77aee;
  if(ember){
    deathMask(m,p,0xe75355,0xffda65,.24+p.hit*.673,.891);
    m.curve([[-.041,.039,.248,.004,gold],[0,.073,.261,.019,pearl],[.043,.041,.249,.003,gold]],6);
  }else{
    const face=contour(m,[[-.29,0,.054,.054],[-.212,.164,-.107,.197],
      [-.061,.232,-.146,.223],[.093,.224,-.117,.174],[.191,.139,-.126,.05],
      [.249,0,-.082,-.082]],c,{belly:shade(c,.676),n:14});
    for(const d of sides)marking(m,face,[[.017,d*1.279,.001],[.103,d*1.448,.021],
      [.184,d*1.739,.018],[.221,d*2.071,.002]],dark);
  }
  if(!ember)for(const d of sides){
    m.group(.104*d,-.013,.208,d*.497,()=>{
      m.curve([[-.074*d,-.029,-.011,.004,dark],[-.031*d,.009,.019,.016,dark],
        [.029*d,.062,-.024,.016,dark],[.047*d,.109,-.074,.002,dark]],7);
      m.ellipsoid(.006*d,.02,.011,.012,.017,.013,pearl,8,5);
    });
    const y=-.146+.038*Math.sin(p.t*5+d),z=.082+p.hit*.259;
    m.curve([[.129*d,-.076,-.102,.067,c],[.246*d,y-.068,-.037,.07,k],[.314*d,y,z,.048,c]],7);
    for(let i=-1;i<=1;i++)m.curve([[.312*d,y,z,.027,k],[.348*d+.029*i,y+.036,z+.072,.022,k],
      [.318*d+.056*i,y-.017,z+.111,.014,edge],[.296*d+.057*i,y-.072,z+.089,.001,edge]],6);
  }
  const n=ember?5:4;
  for(let j=0;j<n;j++){
    const a=2*Math.PI*j/n,b=Math.cos(a),d=Math.sin(a);
    const height=(ember?.38:.31)*(.74+.26*mane)*(.92+.277*b);
    const drift=.146*d+.051*Math.cos(a+3.06*p.t);
    const slots=ember?[
      [d*.121,.069,b*.091-.063,.061],[d*.203,.173,b*.121-.091,.093],
      [d*.25+.058,height*.68,b*.148-.191,.064],[d*.244+drift,height*.839,b*.178-.262,.04],
      [d*.178+drift,height+.051*b,b*.133-.302,.023],[d*.158+drift,height+.043+.036*b,b*.136-.398,.001],
    ]:[
      [d*.167,-.031,b*.089-.013,.093],[d*.261,.117,b*.186-.071,.111],
      [d*.319,height*.773,b*.228-.218,.08],[d*.326+drift,height,b*.229-.254,.056],
      [d*.214+drift,height+.017,b*.186-.327,.032],[d*.196+drift,height-.063,b*.173-.364,.001],
    ];
    streamer(m,p,slots,j%2?c:k,edge,a);
  }
  const nTails=2+Math.min(4,rays);
  for(let j=0;j<nTails;j++){
    const f=j/(nTails-1),x=(f-.5)*.41,u=j%2?1:-1;
    const a=j*2.223+p.t*2.989,swirl=.082*Math.cos(a);
    const h=(ember?-.416:-.519)+.081*Math.sin(a*.677);
    const trail=-.421+u*.163;
    const points=[[x*.39,-.098,.011,.059],[x*.731,-.232,-.078,.094],
      [x*1.284+swirl,h*.731,trail*.432,.078],
      [2.008*x+swirl,h+.049*f,trail*.773,.059],
      [2.386*x+.102*u,h+.044+u*.061,trail*.957,.046],
      [2.164*x+.093*u+swirl,h+.136+.037*u,trail*1.256,.031],
      [1.839*x+swirl,h+.183+u*.079,trail*1.487,.018],
      [1.606*x+swirl,h+.094+u*.061,trail*1.603,.001]];
    streamer(m,p,points,j%2?c:k,edge,6*f,[Math.sin(j*1.81),0,1]);
  }
}

// Width, crown, direction of the flow, horizontal pull, wake length.
const shapes={
  hantu_air:[.309,.218,-1,.18,.384],hantu_laut:[.294,.272,1,.323,.274],
  mist_nozzle_sprite:[.321,.184,1,.206,.453],
  signal_box_ghost:[.256,.217,-1,.278,.489],star_syrup_wisp:[.283,.231,1,.294,.507],
  thunderwindow_spirit:[.335,.199,1,.143,.277],keris_spirit:[.232,.261,-1,.361,.395],
  typhoon_wisp:[.287,.209,1,.052,.37],rainwindow_spirit:[.238,.198,1,.171,.404],
  kunang_kunang:[.233,.241,-1,.248,.154],puddle_wisp:[.26,.227,1,.184,.227],
};

export function streamingBody(m,p,c,k){
  const type=p.art==='thunderwindow_spirit'?p.art:p.key;
  const [w,h,d,pull,l]=shapes[type]||shapes.hantu_air;
  const {fan=1,mane=1}=p.form||{};
  const firefly=type==='kunang_kunang',wind=type==='typhoon_wisp',storm=type==='thunderwindow_spirit';
  const keris=type==='keris_spirit',strong=type==='signal_box_ghost';
  const a=.027*Math.sin(p.t*5.43);
  const wake=pull*fan*d;
  m.lathe([[-.242,0,0,c,-.096],[-.194,w*.668,.149,c,-.049],
    [-.131,w*.929,.231,c,-.012],[-.036,w,.274,c,-.007],
    [.051,w*.983,.261,c,.007],[h*.652,w*.876,.194,c,-.029,0,wake*.073],
    [h*.91,w*.692,.133,k,-.071,0,wake*.22],
    [h*1.071,w*.311,.083,k,-.103,0,wake*.453],
    [h*1.117,0,0,c,-.156,0,wake*.582]],16,true,true);
  if(firefly){
    contour(m,[[-.462,0,-.166,-.166],[-.393,.103,-.241,-.069],[-.292,.159,-.252,-.026],
      [-.153,.191,-.202,.112],[-.071,0,.006,.006]],0xb6d822,{n:10,belly:0xffde64});
    for(const d of sides)for(let j=0;j<2;j++)m.curve([[.116*d,-.102,-.093*j,.027,c],
      [.157*d,-.192,-.073-.126*j,.018,0x86af21],[.119*d,-.284,-.042-.133*j,.014,gold]],6);
    return;
  }
  if(wind){
    const rows=[];
    const turns=44+(p.form?.rank||0);
    for(let j=0;j<turns;j++){
      const u=j/(turns-1);
      const a=u*18.021*fan+p.t*4.171,r=.047+.235*u+.023*Math.sin(.474*j);
      rows.push([r*Math.sin(a),-.591+.454*u,r*Math.cos(a),.008+r*.159,j%7<2?0xa3efff:c]);
    }
    m.sweep(rows,8,true);
    if(p.form?.stage||p.form?.habitat){
      for(const d of sides)streamer(m,p,[[.083*d,.149,-.021,.059],[.221*d,.229,.026,.051],
        [.318*d,.216,.07,.039],[.375*d,.277,-.064,.031],[.317*d,.312*mane,-.143,.002]],c,0xcfffff,d);
    }
    return;
  }
  const tip=storm?0xc8faff:strong?0xffcc33:k;
  for(const i of [-1,0,1]){
    const x=(w*.329)*i,z=-.019-.091*i;
    const delta=(.089*i+.03*strong)*d;
    streamer(m,p,[[x,-.039,z,.09],[x*1.17+a,-.194,z-.036,.117],
      [x-wake*.383,-.253-l*.184,z-.089,.079],
      [x-wake*.91,-.171-l*.643+delta,z-.101,.066],
      [x-wake*1.24,-.216-l*.658+delta,z-.177,.052],
      [x-wake*1.331,-.22-l*.344+delta,z-.221,.032],
      [x-wake*.982,-.26-l*.317+delta,z-.242,.001]],
    i===0?k:c,tip,4*i);
  }
  if(keris||storm||strong||type==='star_syrup_wisp'){
    const q=.253*mane;
    streamer(m,p,[[0,.113,-.073,.121],[.309*wake,h*.877,-.121,.077],
      [wake*.794,h+.033,-.089,.071],[wake*.962,h+q*.543,-.061,.043],
      [wake*.878,h+q*.763,-.009,.023],[wake*.679,h+q*.691,.008,.001]],
      c,tip,d);
  }
}

export function rainWing(m,p,d,c){
  const lift=.164+.376*Math.sin(p.t*7.237)+.362*p.hit;
  m.group(d*.151,.039,-.053,d*.088,()=>{
    const peaks=[[0,0,0],[d*.191,.184,-.063],[d*.32,.251,-.031],[d*.479,.131,-.082]];
    const ends=[[.019*d,-.129,.014],[d*.182,-.109,-.071],[d*.32,-.096,-.079],[d*.479,.131,-.081]];
    for(let i=0;i<3;i++){
      const hi=peaks[i],lo=ends[i],b=peaks[i+1],a=ends[i+1];
      const mid=(x,y,h)=>x.map((v,j)=>(v+y[j])*.5+(j===1?h:0));
      vane(m,[[lo,hi],[mid(lo,a,.096),mid(hi,b,.013)],[a,b]],c,0x321e59,{vein:0x955dc8});
      m.curve([[...hi,.016,dark],[...mid(hi,b,.017),.021,dark],[...b,.014,dark]],6);
    }
  },1,-.256,lift*d);
}
