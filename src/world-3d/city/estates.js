// The front porch is on +Z. Keep the same block numbers, variation in
// rooflines and colours as the Singapore housing and estate paintings.
import { base,sides,cream,white,red,teak,gold,sea,navy,slate,clay,sand,plaster,wood,
  glass,brick,steel,ink,stone,paver,cedar,brass,jade,archWindow,stairs,panes,roof,pillar,
  corners,loop,bead,blossom,rosette } from '../ports/masonry.js';
import { facing, windowLight } from '../../preview-3d/carpentry.js';
import { cycle } from '../ports/quarters.js';
import { bank } from './vistas.js';
import { dragon } from './parks.js';
import { letters } from './letters.js';
import { ripple,container } from './shore.js';

const teal=0x15616a,blue=0x2b72ad,glaze=0x47b5ca,leaf=0x76ad38;
const colours={
  coral:[305,0xe96c54,0xe1a67b],mint:[128,0x3ca990,0xe25728],
  sky:[672,0x4ba1cc,0xd9a678],gold:[85,0xf7b334,0xe96633]
};

export function streetName(m,text,lod){
  m.ellipsoid(0,.042,0,1.081,.091,.31,leaf,10,4);
  for(const d of sides){
    m.frustum(d*.81,.639,0,.044,.038,1.231,steel,6);
    m.box(d*.81,.171,0,.169,.179,.172,stone);
    if(!lod)bank(m,d*.716,.083,.269,lod);
  }
  m.box(0,1.341,0,2.137,.457,.115,cream);
  m.box(0,1.341,0,2.092,.414,.139,0x185c49);
  for(const s of sides)m.group(0,1.341,.072*s,s<0?Math.PI:0,()=>{
    letters(m,0,0,0,1.992,.254,text.toUpperCase(),white);
  });
}

// Recessed ribbon windows, clothes lines on different floors, split
// stairwells and water tanks. Separate void decks from the living quarters.
export function flats(m,lod,key='coral',number,levels=5) {
  const [no,accent,tile]=colours[key],h=.782+.473*levels,block=String(number||no);
  base(m,3.495,2.072);
  m.box(0,.415,-.121,2.887,.536,1.071,teal);
  for(let j=-3;j<=3;j++)m.box(j*.459,.431,.525,.099,.62,.122,cream);
  m.box(0,(h+.669)/2,-.124,2.977,h-.64,1.314,cream);
  for(const s of sides){
    m.box(s*1.437,h/2,-.124,.116,h,1.407,accent);
    m.box(s*.907,h/2+.363,.542,.966,h-.685,.055,accent);
    for(let j=0;j<levels;j++){
      const y=.919+j*.473;
      m.box(s*.885,y,.591,.891,.297,.041,navy);
      m.group(s*.884,y,-.802,Math.PI,()=>{
        windowLight(m,0,0,.012,.939,.249,glass,!lod);
        if(!lod)for(const k of sides)facing(m,k*.168,0,.021,.028,.249,cream);
      });
      if(!lod){
        for(let i=-1;i<=1;i++){
          const x=s*(.881+i*.287);
          windowLight(m,x,y+.018,.622,.24,.233,(j*9+i*2+s*5)%7===0?gold:glass,i!==0);
        }
        if((j+s+no)%3===0) {
          m.rod(s*.543,y-.042,.672,s*1.204,y-.042,.853,.019,teak,5);
          for(let k=0;k<3;k++)m.box(s*(.672+k*.177),y-.114,.703+k*.049,.133,.189,.026,[white,red,gold][k]);
        } else {
          m.box(s*1.157,y-.126,.696,.229,.116,.146,white);
          m.rod(s*1.179,y-.117,.771,s*1.179,y-.117,.781,.041,steel,8);
          for(let k=-1;k<=1;k++)facing(m,s*1.099,y-.118+k*.022,.775,.057,.014,slate);
        }
      }
      m.box(s*.907,y-.174,.617,1.15,.068,.183,cream);
      m.group(1.508*s,y,0,s*Math.PI*.5,()=>{
        windowLight(m,0,0,.012,.538,.248,teal,!lod);
        if(!lod){
          facing(m,.021,0,.021,.033,.256,cream);
          m.box(0,.134,.041,.638,.039,.147,cream);
        }
      });
    }
    if(!lod){
      bank(m,s*1.292,.772,.455,lod);
      m.rod(1.504*s,.195,-.672,1.504*s,h-.087,-.672,.033,plaster,6);
    }
  }
  m.group(0,0,-.119,0,()=>roof(m,h-.089,3.185,1.569,.328,tile,brick,.19,lod));
  m.box(0,h*.5+.06,-.013,.679,h+.121,1.415,accent);
  for(const d of sides) {
    m.box(.348*d,h*.5,.701,.071,h,.066,white);
    if(!lod)m.box(.336*d,h*.5,-.727,.067,h,.064,cream);
  }
  for(let j=0;j<levels-1;j++)panes(m,0,.962+.469*j,.708,.441,.238,teal,plaster,lod);
  m.box(0,h-.134,.729,.698,.514,.091,cream);
  letters(m,0,h-.132,.784,.607,.306,block,navy);
  m.box(0,h+.147,-.016,.877,.115,1.564,white);
  m.frustum(.753,h+.291,-.314,.207,.204,.354,sand,9);
  m.frustum(.753,h+.499,-.314,.237,.226,.068,cream,9);
  stairs(m,0,.78,.787,.246,stone,3,.09);
  m.box(0,.444,.727,.481,.428,.038,navy);
  m.group(0,.757,.767,0,()=>roof(m,0,1.103,.65,.239,glaze,teal,.732,lod));
  for(const s of sides)m.box(s*.445,.456,1.014,.066,.641,.059,teak);
}

export function terrace(m,lod,x,z,w,d,levels,colour,ledge=white,rounded=false) {
  const step=.478,y0=.18;
  m.group(x,y0,z,0,()=>{
    const h=levels*step;
    if(rounded) {
      m.lathe([[0,w*.464,d*.46,colour],[h,w*.474,d*.47]],lod?8:14);
    }else m.box(0,h*.5,0,w-.141,h,d-.154,colour);
    for(let j=0;j<=levels;j++){
      const y=j*step;
      if(rounded){
        m.group(0,y,0,0,()=>{
          m.lathe([[-.087,w*.471,d*.47,steel],[-.053,w*.52,d*.52,ledge],[.049,w*.52,d*.52,ledge],[.049,0,0]],lod?8:14);
        });
      }else {
        m.box(0,y,0,w,.115,d,ledge);
        m.box(0,y-.083,0,w-.071,.039,d-.069,steel);
      }
      if(j===levels)break;
      if(!lod&&rounded){
        for(let i=0;i<8;i++){
          const a=i*Math.PI/4;
          m.rod(w*.461*Math.cos(a),y,d*.458*Math.sin(a),w*.474*Math.cos(a),y+step,d*.471*Math.sin(a),.021,cream,5);
        }
      }else if(!rounded&&!lod){
        for(let k=-1;k<=1;k++)for(const s of sides)m.box(k*w*.302,y+.208,s*(d*.5-.069),.031,.351,.057,white);
      }
    }
    if(!lod){
      m.box(-w*.089,h+.148,-.053,.382*w,.201,d*.44,stone);
      m.box(-w*.089,h+.241,-.053,.41*w,.035,d*.459,cream);
      m.ellipsoid(w*.185,h+.126,d*.153,w*.197,.127,d*.124,leaf,7,4);
    }
  });
}

export function facade(m,lod,water=false) {
  base(m,3.692,2.185,stone);
  terrace(m,lod,-.917,-.258,1.442,1.231,water?5:6,glass,cream,water);
  terrace(m,lod,.879,-.258,1.521,1.231,water?4:7,teal,cream,water);
  terrace(m,lod,water?-.258:.061,.158,1.839,1.201,water?7:4,glaze,white,water);
  if(water) {
    for(let i=0;i<3;i++){
      m.ellipsoid(.957,.932+i*.948,.461,.541,.172,.204,jade,8,4);
      if(!lod)blossom(m,.929,1.013+i*.948,.629,.08,white);
    }
  }
  for(const s of sides)bank(m,1.195*s,.728,.579,lod);
  m.box(0,.565,.808,.794,.851,.196,teal);
  panes(m,0,.522,.917,.569,.582,navy,glaze,lod);
  m.box(0,.935,.863,1.283,.109,.448,cream);
  stairs(m,0,.903,.886,.212,stone,3,.101);
}
export function villa(m,lod,colour=plaster,tile=clay,pool=true) {
  base(m,3.529,2.411);
  for(let j=-1;j<=1;j++){
    const height=j?1.987:2.421,z=j?-.239:-.371;
    m.group(j*1.057,0,z,0,()=>{
      m.box(0,height*.5+.069,0,1.046,height-.126,1.37,colour);
      roof(m,height,1.207,1.568,.439,tile,brick,.557,lod);
      for(const s of sides) {
        for(let r=0;r<2;r++){
          archWindow(m,s*.217,.322+r*.812,.691,.305,.531,teal,white,false,lod);
          if(!lod)panes(m,s*.219,.549+r*.842,-.706,.301,.474,navy,cream,true);
        }
        m.box(s*.482,height*.5+.054,.687,.081,height-.137,.083,cream);
      }
      m.box(0,1.014,0,1.083,.084,1.413,cream);
      if(!j) {
        m.box(0,2.03,.704,.74,.27,.062,cream);
        for(let i=-2;i<=2;i++)m.box(i*.129,2.039,.744,.063,.149,.026,wood);
        m.box(0,.487,.734,.786,.607,.119,wood);
        m.box(0,.519,.793,.682,.614,.031,navy);
      }
    });
  }
  for(const s of sides)bank(m,s*1.383,.801,.415,lod);
  if(pool)m.group(0,.139,.846,0,()=>ripple(m,0,.011,1.074,.377,lod));
  else stairs(m,0,.779,1.112,.249);
}

// Arched polycarbonate shelters for bicycles, buses and taxi ranks.
export function shelter(m,lod,x,z,w,d,h,tint=glaze) {
  m.group(x,0,z,0,()=>{
    for(const s of sides)for(const b of sides) {
      m.box(s*w*.415,h*.5,b*d*.356,.088,h,.088,steel);
      m.box(s*w*.415,.249,b*d*.356,.15,.258,.153,plaster);
    }
    const n=lod?5:9;
    for(let j=0;j<n;j++){
      const arc=(a,i)=>[w*.5*a,h+.373*Math.sin(Math.PI*i/n),(.5-i/n)*d];
      m.quad(arc(-1,j),arc(1,j),arc(1,j+1),arc(-1,j+1),tint);
      for(const s of sides)m.rod(...arc(s,j),...arc(s,j+1),.048,cream,5);
      if(!lod&&j%2===0)m.rod(...arc(-1,j),...arc(1,j),.018,0x8cdbda,5);
    }
    for(const b of sides)m.box(0,h-.029,b*d*.493,w+.046,.104,.078,teal);
  });
}
function walkway(m,lod){
  base(m,3.349,1.913);
  shelter(m,lod,0,0,3.253,1.836,1.449);
  for(const d of sides){
    if(!lod)m.group(d*.649,.162,.318,0,()=>cycle(m,0,0,0,false,d>0?red:blue));
    bank(m,d*1.351,.701,.361,lod);
  }
  m.box(0,.397,-.516,2.572,.057,.34,cedar);
  for(const d of sides)m.box(d*.927,.281,-.518,.213,.252,.303,steel);
}

function wheels(m,lod,width,r) {
  for(const d of sides)for(const s of sides){
    m.group(d*width,.161+r,s*.477,0,()=>{
      m.ellipsoid(0,0,0,r,r,.129,ink,8,5);
      if(!lod)bead(m,0,0,s*.095,r*.45,steel);
    });
  }
}
export function vehicle(m,lod,taxi=false,colour=taxi?blue:leaf,line='88') {
  wheels(m,lod,taxi?.703:.936,.219);
  m.block(0,.541,0,taxi?2.135:2.86,.554,1.052,colour,.106);
  m.block(taxi?-.087:0,taxi?.926:1.082,0,taxi?1.261:2.811,taxi?.386:.755,.949,navy,.099);
  m.block(taxi?-.112:0,taxi?1.145:1.498,0,taxi?1.162:2.849,.141,.977,taxi?blue:colour,.066);
  for(const d of sides) {
    const n=taxi?2:5;
    for(let j=0;j<n;j++)m.box((j-(n-1)*.5)*(taxi?.47:.503)-(taxi?.079:0),taxi?.921:1.071,d*.484,
      taxi?.413:.451,taxi?.237:.462,.038,glass);
    m.box(0,.587,d*.536,taxi?1.749:2.516,.053,.031,white);
    if(!lod&&taxi)letters(m,0,.625,d*.554,.52,.178,'TAXI',gold);
    for(const s of sides) {
      m.box((taxi?1.052:1.422)*s,.54,.337*d,.05,.145,.16,s<0?red:cream);
    }
  }
  if(taxi){
    m.box(-.072,1.265,0,.392,.143,.233,gold);
    if(!lod)letters(m,-.072,1.263,.121,.352,.104,'TAXI',ink);
  }else{
    for(const d of sides)m.group(1.419*d,0,0,Math.PI*.5*d,()=>{
      m.box(0,1.125,0,.754,.501,.023,glass);
      m.box(0,1.298,.016,.772,.216,.035,ink);
      letters(m,0,1.306,.04,.581,.169,line,gold);
    });
  }
}
function halt(m,lod,taxi=false) {
  base(m,3.611,2.122,slate);
  m.group(.519,.014,taxi?.389:-.286,-.265,()=>vehicle(m,lod,taxi),taxi?1.023:.901);
  const x=taxi?-.353:-.646,z=taxi?-.464:.573;
  shelter(m,lod,x,z,taxi?2.657:1.944,.826,1.361,taxi?blue:teal);
  m.box(x,.466,z-.106,taxi?2.105:1.445,.11,.236,cedar);
  for(const d of sides)m.box(x+d*.557,.333,z-.106,.079,.315,.111,steel);
  m.box(-1.343,1.264,z+.319,.637,.256,.072,navy);
  letters(m,-1.343,1.264,z+.36,.538,.172,taxi?'TAXI':'BUS',cream);
  if(!lod)bank(m,-1.436,taxi?.367:-.412,.394,lod);
}

function court(m,lod) {
  base(m,3.021,2.759,brick);
  m.box(0,.173,0,2.797,.061,2.604,sea);
  m.box(0,.216,-.663,1.131,.044,1.268,clay);
  m.group(0,.241,-.131,0,()=>loop(m,0,0,0,.557,.566,.024,white,16),1,1.57);
  for(const d of sides) {
    m.box(0,.207,1.21*d,2.613,.046,.041,cream);
    m.box(d*1.296,.211,0,.04,.05,2.422,cream);
  }
  m.box(0,1.029,-1.153,.102,1.734,.103,steel);
  m.box(0,1.68,-1.089,1.361,.862,.104,white);
  m.box(0,1.658,-1.023,.651,.491,.074,brick);
  m.box(0,1.674,-.976,.562,.429,.053,cream);
  m.group(0,1.424,-.73,0,()=>loop(m,0,0,0,.254,.248,.037,red,12),1,1.57);
  if(!lod)for(let j=0;j<7;j++){
    const a=j*.898;
    m.rod(Math.sin(a)*.237,1.424,-.73+Math.cos(a)*.238,Math.sin(a+.6)*.154,1.123,-.73+Math.cos(a+.6)*.154,.012,cream,4);
  }
  bead(m,.717,.425,.561,.233,clay);
  if(!lod)for(const a of [0,1.571])m.group(.717,.425,.561,a,()=>loop(m,0,0,0,.232,.231,.012,teak,12));
}

export function freightTruck(m,lod) {
  m.box(-.155,.458,0,2.932,.183,.842,slate);
  wheels(m,lod,1.036,.22);
  container(m,-.49,.556,0,2.162,.853,.909,blue,lod);
  m.block(1.022,.841,0,.857,.803,.971,0xf79024,.081);
  m.box(1.033,1.082,0,.816,.319,.991,glass);
  m.box(1.44,1.083,0,.046,.327,.807,navy);
  m.box(1.477,.644,0,.079,.157,.777,slate);
  for(const d of sides)m.box(1.505,.811,.336*d,.084,.109,.158,gold);
}

function freight(m,lod) {
  base(m,3.748,2.289);
  for(const d of sides) {
    container(m,-.388+d*.832,.158,-.554,1.607,.732,.853,d>0?sea:red,lod);
    if(d<0) container(m,-1.21,.896,-.554,1.608,.757,.853,0xf09521,lod);
  }
  m.group(.283,0,.507,-.113,()=>freightTruck(m,lod));
}

function parkLane(m,lod){
  m.group(0,0,0,.218,()=>{
    base(m,3.749,1.66);
    m.box(0,.168,0,3.701,.073,1.476,brick);
    for(let i=-3;i<=3;i++)m.box(i*.462,.214,-.031,.235,.031,.047,cream);
    for(const s of sides) {
      m.box(0,.219,s*.65,3.694,.032,.043,cream);
      bank(m,1.173*s,-.822,.674,lod);
    }
    m.group(-.283,.211,.274,0,()=>cycle(m,0,0,0,false,red),1.37);
  });
}
export const estates={
  ...Object.fromEntries(Object.keys(colours).map(k=>[k,[(m,l)=>flats(m,l,k),3.512,3.661]])),
  waterfront:[(m,l)=>facade(m,l,true),3.689,3.833],glass:[facade,3.689,3.861],
  villa:[villa,3.538,2.922],playground:[dragon,3.401,2.379],
  busStop:[halt,3.673,1.832],court:[court,3.061,2.126],walkway:[walkway,3.387,1.86],
  parkLane:[parkLane,3.878,1.12],taxiBay:[(m,l)=>halt(m,l,true),3.635,1.827],freight:[freight,3.814,1.884]
};
