// The front porch is on +Z. Keep the same block numbers, variation in
// rooflines and colours as the Singapore housing and estate paintings.
import { base,sides,cream,white,red,teak,gold,sea,navy,slate,clay,sand,plaster,wood,
  glass,brick,steel,ink,stone,paver,cedar,brass,jade,archWindow,stairs,panes,roof,pillar,
  corners,loop,bead,blossom,rosette } from '../ports/masonry.js';
import {terrace,gardenDeck} from './storeys.js';
export {terrace} from './storeys.js';
import {vehicle,wheels} from './transit.js';
export {vehicle} from './transit.js';
import {finish,surface,illuminated} from '../../preview-3d/surfaces.js';
import { facing,windowLight,mix } from '../../preview-3d/carpentry.js';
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
        m.box(0,-.153,.041,1.141,.044,.173,cream);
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
    m.box(.302*d,h*.5,-.803,.069,h,.115,accent);
    if(!lod)m.box(.336*d,h*.5,-.727,.067,h,.064,cream);
  }
  for(let j=0;j<levels-1;j++)panes(m,0,.962+.469*j,.708,.441,.238,teal,plaster,lod);
  m.group(0,0,-.803,Math.PI,()=>{
    for(let i=0;i<levels;i++){
      const y=.923+i*.473;
      windowLight(m,0,y,.012,.496,.272,sea,false);
      if(lod)continue;
      facing(m,0,y-.088,.067,.477,.085,accent);
      for(const k of [-1,0,1])facing(m,k*.138,y+.014,.021,.021,.24,white);
    }
    m.box(0,.429,.066,.448,.527,.097,navy);
    m.box(0,.673,.11,.739,.063,.263,cream);
  });
  m.box(0,h-.134,.729,.698,.514,.091,cream);
  letters(m,0,h-.132,.784,.607,.306,block,navy);
  m.box(0,h+.147,-.016,.877,.115,1.564,white);
  m.frustum(.753,h+.291,-.314,.207,.204,.354,sand,9);
  m.frustum(.753,h+.499,-.314,.237,.226,.068,cream,9);
  if(!lod){
    for(let k=0;k<3;k++)m.frustum(.753,h+.204+.097*k,-.314,.215,.217,.018,steel,9);
    m.curve([[.75,h+.525,-.324,.021,steel],[.512,h+.537,-.296,.024],
      [.471,h+.427,-.287,.028],[.473,h+.162,-.267,.031]],5);
    m.box(.018,h+.212,.191,.565,.025,.721,steel);
    for(const s of sides){
      m.box(.016+.125*s,h+.233,.191,.216,.024,.67,navy);
      for(let i=-1;i<=1;i++)m.box(.016+.125*s,h+.25,.191+i*.159,.211,.011,.014,glass);
    }
  }
  stairs(m,0,.78,.787,.246,stone,3,.09);
  m.box(0,.444,.727,.481,.428,.038,navy);
  m.group(0,.757,.767,0,()=>roof(m,0,1.103,.65,.239,glaze,teal,.732,lod));
  for(const s of sides)m.box(s*.445,.456,1.014,.066,.641,.059,teak);
}

export function facade(m,lod,water=false) {
  base(m,3.692,2.185,stone);
  terrace(m,lod,-.917,-.258,1.442,1.231,water?5:6,glass,cream,water);
  terrace(m,lod,.879,-.258,1.521,1.231,water?4:7,teal,cream,water);
  terrace(m,lod,water?-.258:.061,.158,1.839,1.201,water?7:4,glaze,white,water);
  if(water) {
    for(let i=0;i<3;i++)gardenDeck(m,.939,.684+i*.953,.413,.946,lod,i);
  }else if(!lod) {
    for(const s of sides) {
      gardenDeck(m,s*1.144,1.611,.408,.811,true,1);
      gardenDeck(m,s*1.071,2.546,.411,.924,false,0);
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
          if(j||r)archWindow(m,s*.217,.322+r*.812,.691,.305,.531,teal,white,false,lod);
          m.group(s*.219,.561+r*.842,-.691,Math.PI,()=>{
            panes(m,0,0,0,.303,.465,teal,cream,lod);
            if(!lod)facing(m,0,.083,.074,.289,.031,cream);
          });
        }
        m.box(s*.482,height*.5+.054,.687,.081,height-.137,.083,cream);
      }
      if(j)m.group(j*.528,0,0,j*Math.PI/2,()=>{
        for(let i=0;i<2;i++){
          const y=.571+i*.837;
          panes(m,0,y,0,.567,.445,teal,cream,lod);
          for(const a of sides)panes(m,a*.434,y,.003,.204,.445,wood,plaster,lod);
          m.box(0,y-.249,.046,1.179,.061,.141,cream);
          if(!lod){
            m.box(0,y+.255,.057,1.19,.066,.153,white);
            facing(m,0,y+.101,.054,.584,.021,cream);
            for(const s of sides)facing(m,s*.114,y,.047,.026,.428,cream);
          }
        }
        for(const s of sides)m.box(s*.642,1.053,.004,.066,1.817,.073,white);
      });
      m.box(0,1.014,0,1.083,.084,1.413,cream);
      if(!j) {
        m.box(0,2.03,.704,.74,.27,.062,cream);
        for(let i=-2;i<=2;i++)m.box(i*.129,2.039,.744,.063,.149,.026,wood);
        m.box(0,.596,.764,.818,.741,.152,wood);
        for(const s of sides){
          panes(m,.173*s,.602,.844,.329,.634,teak,plaster,lod);
          if(!lod){
            bead(m,s*.058,.529,.916,.025,gold);
            pillar(m,s*.464,.924,.165,.839,.053,cream,white);
            facing(m,s*.17,.795,.905,.269,.119,teal);
            facing(m,s*.17,.785,.91,.021,.122,cream);
          }
        }
        m.box(0,1.006,.889,1.118,.083,.457,cream);
        for(let i=-4;i<=4;i+=lod?2:1)m.box(i*.118,1.142,1.088,.037,.212,.049,wood);
        m.box(0,1.271,1.088,1.138,.054,.071,teak);
        if(!lod)for(const a of sides)m.box(a*.524,1.118,1.013,.069,.267,.233,cream);
      }
    });
  }
  for(const s of sides)bank(m,s*1.383,.801,.415,lod);
  if(pool){
    m.group(0,.137,.812,0,()=>ripple(m,0,.011,1.074,.339,lod));
    // A short stone bridge across the reflecting pool, to the front door.
    m.box(0,.231,1.006,.827,.077,.354,stone);
    m.box(0,.278,1.006,.842,.022,.369,cream);
    for(const a of sides){
      m.box(a*.442,.257,1.036,.081,.123,.314,plaster);
      m.box(a*.442,.331,1.036,.093,.039,.331,white);
    }
  }else stairs(m,0,.779,1.112,.249);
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
      surface(m,finish.zinc,()=>m.quad(arc(-1,j),arc(1,j),arc(1,j+1),arc(-1,j+1),
        mix(tint,cream,.137*Math.sin(Math.PI*j/n)+.081*(j%2))));
      for(const s of sides)m.rod(...arc(s,j),...arc(s,j+1),.048,cream,5);
      if(!lod&&j%2===0)m.rod(...arc(-1,j),...arc(1,j),.018,0x8cdbda,5);
    }
    for(const b of sides){
      m.box(0,h-.029,b*d*.493,w+.046,.104,.078,teal);
      if(lod)continue;
      for(const a of sides){
        const z=b*d*.356;
        m.rod(a*w*.416,h-.316,z,a*w*.294,h-.049,z,.027,cream,6);
        m.rod(a*w*.416,h-.238,z,a*w*.476,h-.057,z,.021,steel,5);
        m.box(a*w*.415,.701,z,.091,.062,.091,teal);
      }
      surface(m,illuminated.strip,()=>m.box(0,h-.069,b*d*.424,w*.759,.039,.058,0xffedb2));
    }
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

function halt(m,lod,taxi=false) {
  base(m,3.611,2.122,slate);
  m.group(taxi?.496:.417,.161*(taxi?-.009:.108),taxi?.389:-.301,-.211,()=>vehicle(m,lod,taxi),taxi?1.009:.891);
  const x=taxi?-.353:-.646,z=taxi?-.464:.573;
  shelter(m,lod,x,z,taxi?2.657:1.944,.826,1.361,taxi?blue:teal);
  m.box(x,.466,z-.106,taxi?2.105:1.445,.11,.236,cedar);
  for(const d of sides)m.box(x+d*.557,.333,z-.106,.079,.315,.111,steel);
  m.box(-1.264,1.226,z+.434,.719,.247,.064,navy);
  surface(m,illuminated.sign,()=>letters(m,-1.264,1.226,z+.469,.531,.161,taxi?'TAXI':'BUS',cream));
  if(!lod){
    // Timetable on the sheltered side, kerb and a slatted seat.
    for(const a of sides){
      m.box(x,.534,z-.047+.083*a,taxi?2.068:1.42,.041,.064,wood);
      m.rod(x+.395*a,.497,z+.019,x+.395*a,.662,z+.018,.021,steel,5);
    }
    m.box(x,.661,z-.191,taxi?2.104:1.418,.141,.054,cedar);
    m.box(x-.233,.933,z-.242,.467,.493,.057,navy);
    facing(m,x-.233,.943,z-.208,.404,.417,cream);
    for(let j=0;j<3;j++)facing(m,x-.234,1.079-.109*j,z-.204,.315,.053,
      j===0?teal:j===1?blue:brick);
    for(let j=-2;j<=2;j++)m.box(j*.596,.166,taxi?-.074:.123,.494,.013,.054,gold);
  }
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
