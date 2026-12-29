import {caudal,flipper,sail,whiskered} from '../forms/estuary.js';
import {iris} from './shapes.js';
import {blade,whorl,trap} from './foliage.js';
import {contour,plate,marking,rosette as fleck} from './contour.js';
import {vane,vaneTip} from './vanes.js';
import { rig, eye, pearl, badge, bead, eyes, loop, shade, spike, sides, blossom,
  dark, gold, brass, ice, cream, pink, moss, red } from '../bosses/forms.js';
import { terrapin, frog, gecko } from './river.js';
import { shellback } from './littoral.js';
import { ray } from './reef.js';
import {primary,talons} from './primaries.js';
import {quill} from './plumage.js';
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
    const rows=puff?[
      [-.366,0,.021,.021],[-.269,.57*r,-.54*r,.704*r],[-.132,.908*r,-.861*r,.962*r],
      [.011,r,-r,1.071*r,-.07],[.142,.887*r,-.856*r,.978*r,-.09],
      [.279,r*.594,-.546*r,.554*r],[.327,.091,-.106,.037],[.354,0,-.049,-.049]
    ]:!skip?[
      [-.481,0,.001,.001],[-.401,.043,-.04,.07],[-.275,.067,-.077,.104],
      [-.121,.106,-.102,.141],[.013,.144,-.149,.179],[.138,.173,-.163,.171],
      [.239,.195,-.139,.141],[.337,.173,-.121,.076,-.043],
      [.416,.117,-.079,.023],[.432,0,-.016,-.016]
    ]:[
      [-.481,0,.018,.018],[-.397,.056,-.061,.102],[-.245,.118,-.098,.154,.11],
      [-.104,.157,-.139,.185,.12],[.036,.191,-.171,.216,.09],
      [.217,skip?.206:.194,-.177,skip?.214:.163,-.13],[.316,.174,-.146,.118,-.16],
      [.404,.113,-.096,.051],[.451,0,-.029,-.029]
    ];
    const skin=contour(m,rows,c,{belly:pearl,back:shade(c,.78),side:shade(c,1.2),bib:puff?-.132:-.293,n:18});
    caudal(m,p,puff?-.294:-.396,skip,puff);
    for(const d of sides) {
      const x=(skip?.102:r*.53)*d,b=skip?.234:r*.331;
      const front=skip?.287:.243;
      if(skip){
        // Lift each eye turret above the top of the skull.
        m.curve([[x*.914,.141,.174,.101,c],[x,b,.213,.092,c],[x*.97,b+.045,.209,.063,shade(c,1.13)],
          [x*.96,b+.076,.214,.008,c]],11);
        loop(m,x,b,front,.081,.081,.012,gold,16);
        marking(m,skin,[[.327,.88*d,.001],[.29,1.369*d,.016],[.275,1.812*d,.006]],0x0e4b53);
        for(let j=0;j<3;j++)fleck(m,skin,.263+.052*j,1.444*d,.024,.137,gold,0xe9f2a1);
      }else if(puff){
        m.curve([[x*.454,b-.048,.319,.009,brass],[x*.771,b+.027,.288,.031,c],
          [x*1.133,b+.071,.215,.022,shade(c,.68)],[x*1.39,b+.105,.108,.003,c]],7);
      }
      if(skip||puff){
        m.group(x,b,front,.179*d,()=>{
          const sclera=skip?0x034952:0xeffffb;
          m.ellipsoid(0,0,.003,.082,.081,.039,sclera,13,7);
          iris(m,-.012*d,-.002,.031,skip?.064:.054,skip?0xa96f1e:0x16cbc3,cream,.857);
          m.curve([[-.087*d,skip?.017:-.022,.056,.009,skip?0x0b4a55:0x8a1724],
            [-.033*d,skip?.059:.029,.066,.018,skip?0x0e6972:0x941f19],
            [.059*d,.088,.028,.021,c],[.101*d,.097,-.039,.002,c]],7);
        });
      }else whiskered(m,p,d,skin);
      flipper(m,p,d,r,skip,puff);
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
    const mouth=skip?.47:puff?.369:.462;
    const h=(skip?.078:puff?.059:.083)+.027*drive;
    const width=skip?.099:puff?.077:.137;
    const face=[];
    for(let i=0;i<=16;i++){
      const a=Math.PI*i/8,u=Math.sin(a),v=Math.cos(a);
      const lip=(puff?-.034:skip?.036:-.009)*u*u;
      face.push([width*u,-.036+lip+h*v,mouth-.037*u*u-.003*v*v,.011,puff?pink:pearl]);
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
    if(puff)for(const d of sides){
      spike(m,.038*d,-.085,mouth-.004,.013,.034,cream);
      spike(m,.019*d,.004,mouth-.003,.013,.024,cream,Math.PI);
    }
    else m.ellipsoid(0,-.036-h*.57,mouth-.004,width*.612,h*.29,.008,pink,8,4);
    if(puff) {
      // Anchor each barb in the skin. Inflation now opens the rows of
      // spines with the belly, even during a strike.
      for(const d of sides){
        for(let j=0;j<3;j++)fleck(m,skin,.114-.082*j,d*(1.769+.123*(j%2)),.034,.109,0xfda16b);
      }
      const n=m.coarse?7:11;
      for(let j=0;j<n;j++)for(let i=0;i<6;i++) {
        const a=(j+(i%2)*.5)*Math.PI*2/n,f=-.274+.098*i;
        const [x,h,z,nx,ny,nz]=skin(f,a,-.009);
        if(i>=4&&h>-.019&&h<.203&&Math.abs(x)<.218)continue;
        const length=(.097+.069*prep)*(.813+.284*Math.cos(i*1.827+j));
        m.group(x,h,z,Math.atan2(nx,nz),()=>spike(m,0,0,0,.036,length,h>0?gold:cream),
          1,Math.acos(Math.min(1,Math.max(-1,ny))));
      }
    }else sail(m,p,skin,skip);
  },1,-.124*prep+.17*drive);
}
function jets(m,p) {
  const {key,c,k,t,drive,prep,accent}=p;
  const lory=key==='id_bintan_lory',myna=key==='my_porcelain_myna';
  const y=.656+.079*Math.sin(t*6)+.113*prep-.196*drive;
  m.group(0,y,.252*drive,0,()=>{
    const neck=myna?cream:lory?0xffd52b:0x5cd9f9;
    const sway=t*(lory?13.87:myna?10.42:11.7)+.59*drive;
    const length=lory?.55:myna?.392:.506;
    for(let j=-2;j<=2;j++){
      quill(m,j*.024,-.03+.014*Math.abs(j),-.125,.067,length-.025*j*j,
        -.156+.049*Math.sin(sway-.74),.094*j,lory?c:myna?0x41446b:k,myna?cream:lory?red:ice,j*.14);
    }
    contour(m,[[-.309,0,0,0],[-.173,.126,-.089,.107,.08],
      [-.043,.179,-.157,.141],[.079,.196,-.18,.176,-.052],
      [.139,.182,-.173,.189,-.062],[.204,.144,-.14,.176],
      [.256,.083,-.041,.129],[.273,0,.032,.032]],lory?c:myna?c:accent,
      {belly:myna?cream:accent,n:16,back:c});
    for(const d of sides){
      const count=m.coarse?5:myna?7:lory?8:9;
      m.group(.121*d,.068,.021,0,()=>{
        m.curve([[0,0,.008,.078,c],[.124*d,.059,.067,.064,k],[.237*d,.093,.064,.053,k],
          [.338*d,.121,.071,.008,myna?cream:k]],9);
        for(let j=0;j<count;j++){
          const edge=lory?0x87d834:myna?0xefe9ff:0x29439c;
          primary(m,d,sway,myna?.603:lory?.641:.691,edge,k,myna?cream:shade(k,1.36),j/(count-1),myna?0x4059a7:lory?null:cream);
        }
        for(let i=0;i<6;i++){
          const u=i*.062;
          vaneTip(m,[.059*d,.061,.03-u*.356],[d*(.188-.11*u),.125,.091-.961*u],
            [d*(.348-.316*u),.119,.1-1.352*u],[d*.018,0,.048],
            myna?0x405aca:lory?0x89d43a:0x19b4f2,shade(k,.821),[0,1,0]);
        }
        if(myna)m.group(.262*d,.154,-.019,0,()=>blossom(m,0,0,0,.083,cream,0x3652d8));
      },1,.128,d*(.584+.548*Math.sin(sway)));
      talons(m,d,-.024,-.234,.031+.069*drive,lory?0x73453d:gold,true);
      for(let i=0;i<3;i++){
        const u=i*.039;
        vaneTip(m,[d*.126,.029-u,.214],[d*.175,-.049-u,.124],[d*.197,-.056-1.31*u,-.069],
          [d*.01,.039,.006],myna?cream:lory?0xf13f26:0x1dced2,shade(c,.91),[d,0,0]);
      }
    }
    if(!myna&&!lory) {
      loop(m,0,-.248,.104,.108,.048,.015,red,14);
      badge(m,0,-.338,.128,.094,gold,9);
      bead(m,0,-.338,.144,.033,red);
    }
    m.group(0,.146,.149,.107*Math.sin(t*5.31),()=>{
      const mask=lory?0x3539a0:myna?gold:0x1d2851,bill=lory?0xf49716:myna?gold:0xd33922;
      const skin=contour(m,[[-.21,0,.018,.018],[-.146,.12,-.086,.122],
        [-.047,.187,-.115,.177],[.018,.194,-.141,.166],[.094,.169,-.14,.137,-.094],
        [.166,.112,-.096,.093],[.198,.039,-.063,.026],[.206,0,-.022,-.022]],c,
        {belly:myna?c:lory?accent:neck,n:17});
      for(const d of sides){
        marking(m,skin,[[.158,d*1.533,.021],[.109,d*1.716,.067],
          [.023,d*1.923,.048],[-.061,d*2.062,.003]],mask);
        eye(m,d*.111,.019,.15,.047,true,myna?0xed971b:0x88b9f5);
        vaneTip(m,[.042*d,.038,.183],[d*.123,.08,.146],[d*.211,.132,-.107],
          [.017*d,.031,-.012],c,shade(c,.72));
      }
      contour(m,[[.132,0,-.021,-.021],[.177,.081,-.054,.016],[.211,.073,-.054,.017],
        [.261,.039,-.063,-.004],[.294,.02,lory?-.102:-.052,-.026],
        [lory?.307:myna?.354:.328,0,lory?-.131:-.049,lory?-.131:-.049]],bill,{n:12,belly:brass});
      m.group(0,-.055,.164,0,()=>{
        contour(m,[[-.022,0,0,0],[0,.06,-.059,.014],[.055,.064,-.051,.004],
          [.098,.032,-.033,.004],[lory?.12:.142,0,.006,.006]],bill,{back:0x722348,belly:shade(bill,.77),n:10});
      },1,.136+.49*drive);
      for(let i=-2;i<=2;i++)quill(m,i*.039,.132,.019,.045,.287-.028*Math.abs(i),.063-.016*i*i,.044*i,
        c,myna?gold:lory?0xff5846:0x2a66d4,-.153*i);
    });
  },1,-.32*prep+.29*drive);
}
function maw(m,p) {
  const {c,k,drive,beat,t,prep}=p;
  m.group(0,.071,0,0,()=>whorl(m,8,.492,.123,moss,.079,.108,.04*beat));
  m.group(0,.32+.047*beat,.18*drive,0,()=>{
    m.lathe([[-.314,0,0,c],[-.218,.216,.189,0x879e34,-.064],[-.116,.243,.204,0xabc23b,-.041],
      [.021,.253,.238,c,-.022],[.159,.225,.216,c],[.242,.213,.201,c],[.34,.273,.249,c],
      [.369,.262,.24,c],[.377,.232,.211,0x681839],[.126,.088,.079,dark],[.045,0,0]],18,true,true);
    for(let j=0;j<17;j++){
      const a=j*2.4,f=.086+.092*Math.sin(j*.703);
      m.ellipsoid(.239*Math.sin(a),f,.216*Math.cos(a)-.014,.021,.033,.021,j%2?0xffcd44:0xdc334c,7,4);
    }
    for(const d of sides){
      m.curve([[d*.113,-.247,0,.064,moss],[d*.325,-.116,-.005,.058],[d*.396,.122,-.046,.033],
        [d*.466,.178,.051,.027],[d*.492,.074,.123,.009]],8);
      for(let j=0;j<3;j++)m.group(.093*d,-.192,0,d*(1.168+.87*j),()=>{
        blade(m,.488,.092,.641,moss,.057*d);
      },1,-.607-.067*j);
    }
    trap(m,0xf54558,c,0x761a42,(-1.031-.17*prep+.077*Math.sin(t*4.189))*(1-drive),true);
  },1,.286+.451*drive);
}
function slug(m,p) {
  const {c,t,beat,drive,prep}=p;
  const y=.342+.075*prep+.038*beat-.063*drive;
  const sway=u=>.049*Math.sin(t*4+3.7*u);
  const z=.264+.131*drive,x=sway(z);
  const skin=contour(m,[[-.537,0,.043,.043,0,c,sway(-.537)],
    [-.433,.114,.019,.147,-.19,c,sway(-.433)],[-.298,.173,.016,.234,-.27,c,sway(-.298)],
    [-.144,.198,.011,.278,-.21,c,sway(-.144)],[0,.204,.011,.31,-.383,c,sway(0)],
    [.106,.202,.016,y+.078,-.31,c,sway(.106)],[z-.082,.17,.024,y+.129,-.097,c,x],
    [z,.172,.049,y+.144,.021,c,x],[z+.097,.139,y-.155,y+.099,.089,c,x],
    [z+.158,0,y-.039,y-.039,0,c,x]],c,{n:18,belly:gold,bib:-.419});
  for(const d of sides){
    const line=[];
    for(let j=0;j<=14;j++){
      const a=(1.782+.114*Math.sin(j*1.659))*d;
      const f=-.486+(z+.516)*j/14;
      const [u,v,w]=skin(f,a);
      const r=.017+.016*Math.sin(j*.219);
      line.push([u+d*.006,v-.018,w,r,gold]);
      if(j%2===0&&j>1&&j<13){
        marking(m,skin,[[f-.011,d*.036,.006],[f-.07,d*.432,.019],[f-.037,d*.876,.009],
          [f-.079,d*1.487,.02],[f,d*1.841,.01]],0xffcd24);
      }
    }
    m.curve(line,6);
    vane(m,line.map(([a,b,h],j)=>[[a,b,h],[a+d*(.064+.024*Math.sin(j*2.47)),.028+.024*Math.cos(j*2.4),h-.035]]),
      0x3b2644,gold,{camber:.039,axis:[0,1,0]});
  }
  m.group(x,y,z,0,()=>{
      m.curve([[0,-.037,.127,.03,0x44162a],[0,-.062,.134,.04,0x7a142b],[0,-.107,.11,.018,0xfa7967]],7);
      for(const d of sides)spike(m,.033*d,-.037,.151,.015,.032,cream,Math.PI);
      eyes(m,.096,.017,.132,.042,true);
      for(const d of sides) {
        const a=(.242+.039*beat)*d;
        m.curve([[.058*d,.116,-.042,.031,dark],[.112*d,.249,-.061,.02,gold],[a,.366+.111*prep,-.061,.016,gold],[a*1.113,.31+.12*prep,.082,.006,cream]],7);
        bead(m,a*1.113,.31+.12*prep,.082,.044+.032*drive,0xffea83);
        m.curve([[a*1.11,.31+.12*prep,.082,.014,cream],[d*.34,.338,.043,.021,gold],[d*.397,.289,.009,.011],
          [d*.451,.316,-.022,.003]],5);
      }
    },1,.104*drive);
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
