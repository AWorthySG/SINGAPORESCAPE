import {contour,plate,marking,rosette as fleck} from './contour.js';
import {vane,vaneTip} from './vanes.js';
import { rig, eye, pearl, badge, bead, eyes, loop, shade, spike, sides, blossom,
  dark, gold, brass, ice, cream, pink, moss, red, rosette } from '../bosses/forms.js';
import { terrapin, frog, gecko } from './river.js';
import { shellback } from './littoral.js';
import { ray } from './reef.js';
import { moth } from './insects.js';

function harbour(m,p) {
  const {key,c,t,k,hit,step}=p;
  if (key==='my_tile_terrapin') return terrapin(m,p);
  if (key==='id_pier_fiddler') return shellback(m,p);
  if (key==='id_sekupang_ray') return ray(m,p);
  if (key==='id_ore_butterfly') return moth(m,p);
  if (key==='my_gold_frog') {
    frog(m,p);
    const hop=Math.max(0,step*.222)+.165*Math.sin(p.swing*3.142);
    m.group(0,.269+.023*Math.sin(t*5)+hop,.141*hit,0,()=>{
      for(let j=-2;j<=2;j++) {
        bead(m,.091*j,.221-.019*j*j,-.139,.046,k);
        spike(m,.091*j,.211-.019*j*j,-.146,.059,.137,j%2?gold:0xde6021,-.34,-.151*j);
      }
    },1,.08*hit);
    return;
  }
  gecko(m,p);
  const y=.211+.032*Math.cos(4*t),z=.314+hit*.224;
  m.group(0,y+.296,z+.133,0,()=>{
    m.group(0,-.06,-.097,0,()=>m.frustum(0,0,0,.224,.211,.052,brass,12),1,.599);
    m.rod(-.152,0,0,.152,0,0,.026,brass,6);
    for(const d of sides) {
      m.ellipsoid(.098*d,.003,0,.086,.076,.053,dark,9,6);
      loop(m,.098*d,.003,.036,.079,.067,.016,gold,10);
      bead(m,.087*d,.024,.041,.022,ice);
    }
  },1,-.599+.582*hit);
  for(let j=-1;j<=1;j++) for(const d of sides) bead(m,d*.118,y+.108,.135*j+.109*hit,.036,j?gold:shade(c,1.483));
}

// Fin posture is the mudskipper's tell. The puffer flares its spines on
// the wind-up, then releases the pressure as it lunges.
function riverFish(m,p) {
  const {key,t,drive,prep,c,k,step,beat}=p;
  const puff=key==='id_reef_puffer',skip=key==='my_danga_skipper';
  const y=skip?.201+.14*Math.abs(step)+.252*drive:.467+.059*beat;
  const r=puff?.303+.093*prep-.019*drive:.207;
  m.group(0,y,.18*drive,.154*Math.sin(t*4.1),()=>{
    const z=puff?.336:.44;
    const rows=puff?[
      [-.366,0,.021,.021],[-.269,.57*r,-.54*r,.704*r],[-.132,.908*r,-.861*r,.962*r],
      [.011,r,-r,1.071*r,-.07],[.142,.887*r,-.856*r,.978*r,-.09],
      [.279,r*.594,-.546*r,.554*r],[.327,.091,-.106,.037],[.354,0,-.049,-.049]
    ]:[
      [-.481,0,.018,.018],[-.397,.056,-.061,.102],[-.245,.118,-.098,.154,.11],
      [-.104,.157,-.139,.185,.12],[.036,.191,-.171,.216,.09],
      [.217,skip?.206:.194,-.177,skip?.214:.163,-.13],[.316,.174,-.146,.118,-.16],
      [.404,.113,-.096,.051],[.451,0,-.029,-.029]
    ];
    const skin=contour(m,rows,c,{belly:pearl,back:shade(c,.78),side:shade(c,1.2),bib:puff?-.132:-.293,n:18});
    m.group(0,.023,-z*.8,.57*Math.sin(t*5.91),()=>{
      m.curve([[0,0,.103,.093,c],[0,.003,-.068,.066,c],[0,.019,-.157,.039,k]],9);
      const span=puff?.154:skip?.214:.241;
      for(const d of sides){
        const at=vane(m,[
          [[0,.009,-.111],[0,.021,-.112]],[[0,.017,-.181],[0,.021+.075*d,-.152]],
          [[0,.019,-.238],[0,.022+span*.624*d,-.214]],
          [[0,.021+.032*d,-.294],[0,.023+span*.74*d,-.282]],
          [[0,.022+span*.44*d,-.343],[0,.022+span*.63*d,-.326]],
          [[0,.019+span*.577*d,-.337],[0,.019+span*.58*d,-.341]]
        ],skip?c:k,shade(k,.61),{axis:[d,0,0],camber:.017});
        if(!m.coarse)for(let j=1;j<4;j++)m.curve([0,.271,.518,.743,1].map(a=>[
          ...at(a*(.711+.059*j),.223*j,.003*d),.004,shade(k,1.32)]),5);
      }
    });
    for(const d of sides) {
      const x=(skip?.103:puff?r*.56:.127)*d,b=skip?.223:puff?r*.333:.063;
      const front=skip?.287:puff?.25:.303;
      if(skip){
        m.curve([[x*.914,.141,.174,.101,c],[x,b,.213,.092,c],[x*.97,b+.045,.209,.063,shade(c,1.13)],
          [x*.96,b+.076,.214,.008,c]],11);
        loop(m,x,b,front,.071,.075,.009,gold,14);
      }else if(puff){
        m.curve([[x*.454,b-.048,.319,.009,brass],[x*.771,b+.027,.288,.031,c],
          [x*1.133,b+.071,.215,.022,shade(c,.68)],[x*1.39,b+.105,.108,.003,c]],7);
      }
      eye(m,x,b,front,skip?.068:puff?.055:.039,puff,puff?0x7de7ea:null);
      m.group(r*.842*d,-.023,.009,-d*.283,()=>{
        const web=skip?0x28827d:k;
        const at=vane(m,[
          [[0,0,-.031],[0,0,.049]],[[.068*d,0,-.081],[.079*d,0,.048]],
          [[.137*d,.027,-.139],[.177*d,.004,.049]],
          [[.196*d,.008,-.174],[.241*d,.033,.053]],
          [[.254*d,-.003,-.145],[.274*d,.042,.027]],
          [[.262*d,.013,-.104],[.289*d,.019,-.039]]
        ],web,shade(k,.57),{axis:[0,1,0],vein:shade(web,1.342)});
        for(let j=0;j<=4;j++){
          const t0=j*.246;
          m.curve([0,.21,.4,.6,.79,1].map(a=>[...at(a,t0,.003),skip?.017:.005,skip&&a>.67?k:shade(web,1.23)]),5);
        }
      },1,.17,skip?-d*(.713+.451*step):d*(.51*beat));
      if(!puff&&!skip)for(let j=0;j<3;j++) {
        m.curve([[.083*d,.005-j*.037,.409,.013,cream],[d*(.209-.036*j),.131-j*.139,.465,.012,pearl],
          [d*(.35-.039*j),.145-j*.179,.517,.009,pearl],[d*(.493-.064*j),.023-j*.144,.469+.043*beat,.003,pearl]],6);
      }
      if(!puff){
        for(let j=0;j<6;j++){
          const at=-.252+.083*j;
          fleck(m,skin,at,d*(.714+.217*(j%2)),.027,.124,skip?0x18676e:0x475384,skip?gold:pearl);
          if(!m.coarse){
            fleck(m,skin,at+.042,1.17*d,.012,.06,skip?ice:cream);
            plate(m,skin,at,1.528*d,.043,.173,shade(c,1.18),.009);
          }
        }
        marking(m,skin,[[.117,1.12*d,.004],[.093,1.51*d,.011],[.144,1.931*d,.002]],shade(c,.62));
      }
    }
    const mouth=skip?.463:puff?.36:.46;
    const h=(skip?.062:puff?.037:.059)+.027*drive;
    const width=skip?.076:puff?.078:.099;
    const face=[];
    for(let i=0;i<=16;i++){
      const a=Math.PI*i/8,u=Math.sin(a),v=Math.cos(a);
      const lip=(puff?-.034:skip?.036:-.009)*u*u;
      face.push([width*u,-.036+lip+h*v,mouth-.021*u*u-.009*v*v,.013,puff?pink:pearl]);
    }
    m.sweep(face,6);
    const tone=m.paint?.(dark)?.mid??dark;
    for(let i=1;i<face.length;i++){
      m.vertex(0,-.036,mouth,.0,0,1,tone);
      for(const j of [i-1,i]){
        const [x,y,z]=face[j];
        m.vertex(x,y,z,0,0,1,tone);
      }
    }
    if(puff)for(const d of sides)spike(m,.043*d,-.054,mouth-.009,.013,.026,cream);
    else m.ellipsoid(0,-.036-h*.57,mouth-.004,width*.612,h*.29,.008,pink,8,4);
    if(puff) {
      // Anchor each barb in the skin. Inflation now opens the rows of
      // spines with the belly, even during a strike.
      const n=m.coarse?6:10;
      for(let j=0;j<n;j++)for(let i=0;i<6;i++) {
        const a=(j+(i%2)*.5)*Math.PI*2/n,f=-.274+.098*i;
        const [x,h,z,nx,ny,nz]=skin(f,a,-.009);
        const length=(.079+.057*prep)*(.813+.284*Math.cos(i*1.827+j));
        m.group(x,h,z,Math.atan2(nx,nz),()=>spike(m,0,0,0,.036,length,h>0?gold:cream),
          1,Math.acos(Math.min(1,Math.max(-1,ny))));
      }
    }else{
      const rays=[];
      const height=skip?.249+.101*prep:.16;
      for(let j=0;j<=10;j++) {
        const u=j/10,h=height*(.127+.926*Math.sin(Math.PI*(u**.817)))*(j%2?.916:1);
        const f=.161-.467*u,b=skin(f,0,-.024)[1];
        rays.push([[0,b,f],[.018*Math.sin(beat+u*3),b+h,f-h*(.31-.17*prep)]]);
      }
      const at=vane(m,rays,k,shade(k,.58),{axis:[1,0,0]});
      for(let j=0;j<=10;j+=2)m.curve([0,.3,.68,1].map(u=>[
        ...at(j/10,u),.009-.003*u,shade(k,j%4?1.31:.73)]),6);
    }
  },1,-.124*prep+.17*drive);
}
function jets(m,p) {
  const {key,c,k,t,drive,prep,accent}=p;
  const lory=key==='id_bintan_lory',myna=key==='my_porcelain_myna';
  const y=.656+.079*Math.sin(t*6)+.113*prep-.196*drive;
  m.group(0,y,.252*drive,0,()=>{
    for(let j=-1;j<=1;j++) m.group(0,0,-.128,.231*j,()=>{
      m.ellipsoid(0,0,-.234,.084,.055,.274,j?k:c,8,4);
      m.ellipsoid(0,0,-.434,.071,.047,.101,accent,7,4);
    },1,.294);
    m.ellipsoid(0,0,0,.208,.199,.269,c,9,6);
    m.ellipsoid(0,-.027,.092,.196,.177,.198,accent,9,6);
    for(const d of sides) for(let i=0;i<3;i++){
      m.curve([[.109*d,.008-i*.046,.186,.033,c],[.204*d,-.034-i*.048,.095,.038,myna?cream:lory?0xffce29:ice],
        [.239*d,-.066-i*.045,-.089,.002]],7);
    }
    for(const d of sides) {
      m.group(.133*d,.051,-.011,0,()=>{
        m.ellipsoid(.178*d,.048,0,.213,.072,.146,k,9,6);
        for(let j=0;j<5;j++) {
          m.group(.103*d,.026,.132-.063*j,d*j*.189,()=>{
            const r=.297-.019*j;
            m.ellipsoid(d*r,.031,0,r,.043,.074,j%2?k:shade(k,1.183),8,4);
            m.ellipsoid(d*r*1.588,.032,0,r*.327,.047,.079,myna?cream:lory?gold:ice,8,4);
          },1,0,.316*d);
        }
        if(myna) m.group(.254*d,.12,0,0,()=>blossom(m,0,0,0,.107,cream,0x3961df),1,-1.55);
      },1,.083,d*(.267+.861*Math.sin(t*12.11)));
      m.rod(.078*d,-.083,0,.112*d,-.215,.057,.019,gold,5);
      for(const b of sides) m.rod(.112*d,-.213,.057,.102*d+.031*b,-.263,.149,.018,gold,5);
    }
    if(!myna&&!lory) {
      loop(m,0,-.249,.104,.109,.046,.018,red,10);
      badge(m,0,-.318,.134,.097,gold,6);
      bead(m,0,-.318,.172,.035,red);
    }
    m.group(0,.138,.163,0,()=>{
      m.ellipsoid(0,0,0,.226,.198,.208,c,11,6);
      eyes(m,.111,.034,.179,.043,true);
      m.curve([[0,-.009,.167,.067,gold],[0,.009,.254,.057,myna?gold:0xff7139],[0,-.061,.308,.024,gold],[0,-.091,.304,.006,brass]],7);
      for(let i=-1;i<=1;i++) spike(m,.047*i,.131,-.019,.071,.22,i?c:myna?gold:k,-1.026,-.299*i);
    });
  },1,-.32*prep+.29*drive);
}
function maw(m,p) {
  const {c,k,drive,beat,t,prep}=p;
  rosette(m,0,.097,0,.516,moss,8,.083);
  m.group(0,.32+.047*beat,.18*drive,0,()=>{
    m.lathe([[-.314,0,0,c],[-.218,.226,.231,c],[.046,.257,.219,0x9ac03a],[.231,.198,.201,c],
      [.32,.277,.26,k],[.37,.284,.289,c],[.377,.228,.211,0x681839],[.126,.088,.079,dark],[.045,0,0]],12,true);
    for(let j=0;j<12;j++) {
      const a=j*.5236;
      spike(m,.217*Math.sin(a),.353,.221*Math.cos(a),.038,.091,cream,-.359*Math.cos(a),.261*Math.sin(a));
      if(j%2)bead(m,.222*Math.sin(a),.047,.208*Math.cos(a),.043,pink);
    }
    for(const d of sides){
      m.curve([[d*.113,-.247,0,.064,moss],[d*.325,-.116,-.005,.058],[d*.396,.122,-.046,.033],
        [d*.466,.178,.051,.027],[d*.492,.074,.123,.009]],8);
      for(let j=0;j<3;j++)m.curve([[0,-.231,.117,.044,moss],[d*.247,-.153,.072*j,.064],
        [d*.427,.008-.059*j,.146*j,.039,0xa9cb36],[d*.516,-.123,.166*j,.003]],7);
    }
    m.group(0,.378,-.248,0,()=>{
      m.ellipsoid(0,.034,.224,.257,.082,.251,c,10,6);
      for(let i=-2;i<=2;i++) {
        const z=.413-i*i*.028;
        spike(m,.099*i,-.006,z,.028,.076,cream,3.142);
        m.ellipsoid(.087*i,.087,.234,.031,.031,.166,k,7,4);
      }
    },1,(-1.298-.261*prep+.063*Math.sin(t*4.189))*(1-drive));
  },1,.286+.451*drive);
}
function slug(m,p) {
  const {c,t,beat,drive,prep}=p;
  for(let j=0;j<5;j++) {
    const y=.126+(j===0?.247+.082*prep:j===1?.126:.02)*(.849+.121*beat);
    const x=.046*Math.sin(t*4+j);
    m.ellipsoid(x,.099,.272-j*.143,.229-j*.012,.083,.176,gold,8,5);
    m.ellipsoid(x,y,.265-j*.143,.201-.018*j,.187,.177,c,8,5);
    if(j>0) m.ellipsoid(x,y+.014,.193-j*.143,.204-.015*j,.181,.056,gold,7,4);
    if(j===0) m.group(x,y,.274,0,()=>{
      eyes(m,.096,.017,.132,.042,true);
      for(const d of sides) {
        const a=(.242+.039*beat)*d;
        m.curve([[.058*d,.116,-.042,.031,dark],[.112*d,.249,-.061,.02,gold],[a,.366+.111*prep,-.061,.016,gold],[a*1.113,.31+.12*prep,.082,.006,cream]],7);
        bead(m,a*1.113,.31+.12*prep,.082,.044+.032*drive,0xffea83);
        m.curve([[a*1.11,.32,.081,.014,cream],[d*.34,.338,.043,.021,gold],[d*.397,.289,.009,.011],
          [d*.451,.316,-.022,.003]],5);
      }
    },1,.43*drive);
  }
}
export const islandTides={
  my_danga_skipper:rig(riverFish,.963,.947,0x159e9d,0xff6623),
  my_porcelain_myna:rig(jets,1.414,1.229,0x30385b,0x376fde,cream),
  my_tile_terrapin:rig(harbour,1.083,.856,0x648957,0x197775),
  my_jetty_roller:rig(jets,1.414,1.184,0x114399,0x2131ab,0x12b9d8),
  id_spark_slug:rig(slug,.884,.94,0x47355b,gold),
  id_sekupang_ray:rig(harbour,1.427,.963,0x0b5e91,ice),
  id_welder_gecko:rig(harbour,1.037,.772,0x169e97,gold),
  id_pier_fiddler:rig(harbour,1.355,1.06,0xe83821,0xffbf4f),
  id_bintan_lory:rig(jets,1.443,1.217,0xe52237,0x53be37,0xe73e22),
  id_reef_puffer:rig(riverFish,1.016,1.024,0xed4439,0x1f6597),
  id_siak_whiskers:rig(riverFish,1.031,.952,0x718cb7,0xfac94c),
  my_gold_frog:rig(harbour,1.062,.907,0xffb317,0xfff6a2),
  id_pitcher_maw:rig(maw,1.083,1.238,0xca1841,0xffb432),
  id_ore_butterfly:rig(harbour,1.317,1.327,0x126cc3,0xef6b23),
};
