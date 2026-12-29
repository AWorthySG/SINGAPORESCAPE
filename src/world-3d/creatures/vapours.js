import {shade,gold,dark,pearl,sides} from './shapes.js';
import {vane,vaneTip} from './vanes.js';
import {contour,marking} from './contour.js';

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
