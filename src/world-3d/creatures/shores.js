import {caudal,flipper,sail,whiskered} from '../forms/estuary.js';
import {iris} from './shapes.js';
import {pitcher} from '../forms/nepenthes.js';
import {contour,plate,marking,rosette as fleck} from './contour.js';
import {vane} from './vanes.js';
import { rig, pearl, bead, loop, shade, spike, sides,
  dark, gold, brass, ice, cream, pink } from '../bosses/forms.js';
import {terrapin} from './river.js';
import {welder} from '../forms/welder.js';
import {prospect} from '../forms/nugget.js';
import { shellback } from './littoral.js';
import { ray } from './reef.js';
import {jets} from '../forms/straitsFlight.js';
import { moth } from './insects.js';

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
    [z+.158,0,y-.039,y-.039,0,c,x]],c,{n:20,belly:shade(c,.781),bib:-.419});
  for(const d of sides){
    const line=[],frill=[],edge=[];
    const n=m.coarse?21:46;
    for(let j=0;j<=n;j++){
      const r=j/n,phase=r*21.73+5.61*t;
      const a=(1.866+.144*Math.sin(phase))*d;
      const f=-.526+(z+.537)*r;
      const [u,v,w]=skin(f,a);
      const width=(.119+.052*Math.sin(phase))*Math.sin(r*Math.PI);
      line.push([u,v,w,.011+.003*Math.sin(phase),gold]);
      const hem=[u+d*width,.046+.026*Math.cos(phase+.79),w-.032];
      frill.push([[u,v,w],hem]);
      edge.push([...hem,.015,0xffcb2f]);
    }
    for(let j=1;j<=5;j++){
      const f=-.441+.152*j;
      const path=[[f-.011,d*.036,.011],[f-.07,d*.432,.016],[f-.037,d*.876,.014],
        [f-.079,d*1.487,.015],[f,d*1.947,.009]];
      marking(m,skin,path,0xe49917);
      marking(m,skin,path.map(([z,a,w])=>[z,a,w*.351]),0xfff7a2,.008);
    }
    m.sweep(line,6);
    m.sweep(edge,6);
    vane(m,frill,0x3b2644,0x8c472a,{camber:.031,axis:[0,1,0]});
    const [x0,y0,z0]=skin(z+.073,1.865*d);
    marking(m,skin,[[z-.093,1.413*d,.009],[z+.036,1.791*d,.023],
      [z+.071,1.917*d,.013],[z+.127,1.887*d,.001]],gold);
    m.ellipsoid(x0,y0,z0,.022,.021,.026,0xffa01d,8,4);
  }
  m.group(x,y,z,0,()=>{
    m.ellipsoid(0,-.066,.154,.069,.059,.028,0x471329,11,7);
    m.ellipsoid(0,-.087,.172,.04,.031,.014,0xeb5034,10,5);
    for(const d of sides){
      spike(m,.037*d,-.032,.181,.014,.036,cream,Math.PI);
      m.group(.089*d,.019,.116,.264*d,()=>{
        m.ellipsoid(0,0,0,.069,.066,.032,0xfd9821,12,7);
        iris(m,-.006*d,.003,.026,.048,0xff8b13,cream,.797);
        m.curve([[-.076*d,.011,.062,.009,dark],[-.012*d,.049,.061,.023,dark],
          [.079*d,.081,-.003,.014,c],[.136*d,.037,-.094,.002,gold]],6);
      });
      const a=(.224+.031*beat)*d;
      const tip=[a*1.36,.272+.128*prep,.081];
      m.curve([[.052*d,.108,-.016,.033,dark],[.091*d,.231,-.06,.026,dark],
        [a*.731,.357+.116*prep,-.051,.019,0x894918],
        [a*1.23,.391+.11*prep,.051,.014,gold],[a*1.457,.356+.13*prep,.064,.011,gold],
        [...tip,.012,cream]],8);
      const power=.038+.041*(drive+prep*.473);
      bead(m,...tip,power,0xffce36);
      bead(m,tip[0]-.012,tip[1]+.007,tip[2]+power*.597,power*.646,0xfffee1);
      for(let j=0;j<2;j++){
        const dy=.054+.123*prep-.113*j,dt=.023*Math.sin(t*27+j);
        m.sweep([[...tip,.009,gold],[d*.379,dy+.249+dt,.032,.013,gold],
          [d*.391,dy+.207+dt,.045,.012,cream],[d*.441,dy+.232,.065,.009,gold],
          [d*(.481+.107*drive),dy+.22+dt,.049,.001,gold]],5);
      }
    }
  },1,.104*drive);
}
export const islandTides={
  my_danga_skipper:rig(riverFish,.963,.947,0x159e9d,0xff6623),
  my_porcelain_myna:rig(jets,1.414,1.229,0x30385b,0x376fde,cream),
  my_tile_terrapin:rig(terrapin,1.083,.856,0x648957,0x197775),
  my_jetty_roller:rig(jets,1.414,1.184,0x114399,0x2131ab,0x12b9d8),
  id_spark_slug:rig(slug,.884,.94,0x47355b,gold),
  id_sekupang_ray:rig(ray,1.427,.963,0x0b5e91,ice),
  id_welder_gecko:rig(welder,1.037,.772,0x169e97,gold),
  id_pier_fiddler:rig(shellback,1.355,1.06,0xe83821,0xffbf4f),
  id_bintan_lory:rig(jets,1.443,1.217,0xe52237,0x53be37,0xe73e22),
  id_reef_puffer:rig(riverFish,1.016,1.024,0xed4439,0x1f6597),
  id_siak_whiskers:rig(riverFish,1.031,.952,0x718cb7,0xfac94c),
  my_gold_frog:rig(prospect,1.062,.907,0xffb317,0xfff6a2),
  id_pitcher_maw:rig(pitcher,1.083,1.238,0xca1841,0xffb432),
  id_ore_butterfly:rig(moth,1.317,1.327,0x126cc3,0xef6b23),
};
