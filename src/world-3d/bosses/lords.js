import {vaneTip} from '../creatures/vanes.js';
import {sails,reefShelf} from './wraiths.js';
import {harness} from './warbands.js';
import {costume,pennant} from './tailoring.js';
import {lionPaw} from './lionpaw.js';
import {contour} from '../creatures/contour.js';
import {surface,finish} from '../../preview-3d/surfaces.js';
import {scroll} from './brush.js';
import {rig,joint,bead,gem,badge,loop,shade,sides,gold,brass,red,teal,cream,ice,gleam,slate} from './forms.js';
import {ink,sculpture} from './finish.js';
import {captain,house} from './tricorn.js';
import {atlas,sleeve} from './regalia.js';

function vest(m,p,s,chip){
  const {c,k}=p;
  const bright=s.bake?cream:s.war?brass:gold;
  const fabric=s.war?slate:s.bake?c:s.band?0x65352c:s.bear?0x5a2944:k;
  const wide=s.mage||s.black?.351:s.war?.314:.269;
  m.lathe([[-.266,0,0,fabric],[-.223,wide,.217,bright],[-.198,wide,.213,fabric],[-.129,.242,.193,fabric],
    [-.074,.217,.184,brass],[-.019,.217,.184,fabric],[.097,.253,.193,shade(fabric,1.236)],
    [.169,.218,.162,fabric],[.189,.178,.127,fabric],[.207,0,0]],15,true);
  m.frustum(0,-.061,0,.229,.224,.047,s.band?red:s.bake?cream:ink,13);
  if(chip)return;
  for(const d of sides){
    if(s.bake){
      m.ellipsoid(.091*d,.056,.181,.109,.057,.053,teal,11,7);
      m.curve([[0,-.121,.204,.008,cream],[d*.071,-.156,.202,.013,cream],[d*.128,-.129,.177,.013,cream],
        [.196*d,-.166,.153,.011,cream],[d*.233,-.136,.087,.009,cream]],6);
      continue;
    }
    const trim=s.goblin?red:s.black?0xe9a2ff:s.bear?0xef5846:bright;
    m.curve([[.184*d,.181,.108,.033,trim],[d*.137,.096,.169,.028,trim],[.077*d,-.031,.19,.014,trim],
      [d*.139,-.198,.194,.018,trim]],8);
    if(s.bear){
      // Velvet lapels and alternating links lie over the coat opening.
      vaneTip(m,[d*.257,.223,.117],[d*.19,.123,.199],[d*.104,-.041,.199],
        [.079,-.029,-.043],0xc43136,0x4c1e2e);
      m.sweep([[d*.26,.221,.129,.006,brass],[d*.126,.138,.237,.013,gold],
        [d*.096,-.037,.217,.007,gleam]],6,true);
      for(let j=1;j<=4;j++){
        const x=j*.039*d;
        m.group(x,.021+.012*j*j*.52,.24-.001*j*j,.111*d*j,
          ()=>loop(m,0,0,0,.029,.017,.007,j%2?gold:gleam,8),1,j%2?.564:-.564,.19*j*d);
      }
      m.sweep([[d*.109,-.064,.202,.012,gold],[d*.147,-.156,.213,.014,gold],
        [d*.238,-.241,.214,.006,brass]],6);
    }
    if(s.war) {
      m.sweep([[d*.041,.012,.232,.03,brass],[d*.093,.048,.257,.023,cream],
        [d*.093,.109,.26,.013,cream],[d*.078,.14,.244,.001,gleam]],7,true);
      for(let i=0;i<3;i++){
        const x=.06*i+.026;
        vaneTip(m,[d*x,-.032,.217],[d*x*1.22,-.18,.243-x*.331],
          [d*x*1.59,-.37+i*.049,.251-x*.307],[.053,0,-d*.019],
          i===1?0xbc1c27:0x882036,0x4f1127);
      }
    }
    for(let i=0;i<3;i++){
      const x=d*(.063+.033*i);
      if(s.mage||s.black)badge(m,d*.199,-.186+.074*i,.144,.028,gleam,4);
      if(s.navy||s.band)bead(m,d*.112,.103-.056*i,.166,.016,gold);
      if(s.war)m.block(x,-.149,.177-.019*i,.049,.121,.033,i%2?brass:slate,.007);
    }
  }
  if(s.goblin||s.war){
    m.ellipsoid(0,.012,.207,.066,.063,.034,cream,10,6);
    for(const d of sides)bead(m,.021*d,.011,.236,.015,ink);
    m.block(0,-.036,.211,.073,.039,.041,cream,.007);
  }else if(s.bear){
    gem(m,0,.021,.246,.039,red);
    surface(m,finish.metal,()=>{
      for(const d of sides){
        m.rod(.061*d,-.027,.229,.061*d,-.091,.23,.009,gold,6);
        m.rod(-.062,d*.034-.059,.23,.062,d*.034-.059,.23,.01,gold,6);
      }
      m.rod(.012,-.059,.23,.078,-.059,.23,.006,gold,5);
    });
  }else gem(m,0,s.bake?.062:-.057,.204,s.bake?.063:.056,s.bake||s.band?red:s.reef?ice:gold);
}
function boots(m,p,s,d,y){
  const {c,k,step,drive,prep}=p;
  const x=d*((s.war?.193:s.bear?.178:s.goblin?.16:.129)+.043*drive),z=d*(.142*step-.076*drive);
  const h=.086+.089*Math.max(0,d*step)+Math.max(0,-d)*.042*prep;
  m.curve([[d*.116,y-.136,0,.093,k],[d*.156,.186,z+.026,.099,s.bake?c:slate],[x,h,z,.079,c]],8);
  if(s.bear)lionPaw(m,x,h,z,d,.112,c,cream,.128);
  else if(s.bake||s.goblin){
    m.group(x,h,z,d*.213,()=>{
      contour(m,[[-.146,0,0,0],[-.07,.072,-.061,.096],[.024,.105,-.069,.092],
        [.146,.11,-.066,.034],[.19,0,-.029,-.029]],c,{n:13,belly:ink});
      if(s.bake)m.curve([[-.116,.026,.047,.011,cream],[-.066,.068,.082,.014,cream],
        [0,.052,.107,.012,cream],[.073,.066,.074,.014,cream],[.114,.023,.047,.011,cream]],6);
      else for(let i=-1;i<=1;i++)m.curve([[i*.059,.003,.081,.035,c],
        [i*.064,-.026,.154,.032,c],[i*.071,-.033,.191-.027*i*i,.022,cream],[i*.072,-.021,.213-.024*i*i,.001,cream]],7);
    });
  }
  else{
    m.group(x,h,z,d*.127,()=>m.lathe([[-.078,0,0,ink],[-.069,.112,.139,0x28152a,.046],
      [-.042,.117,.142,brass,.043],[-.029,.108,.139,ink,.042],[.016,.106,.136,ink,.039],
      [.063,.093,.116,ink,.011],[.107,.086,.079,ink],[.116,0,0]],14,true));
    m.ellipsoid(x,h-.009,z+.111,.106,.064,.099,s.war?slate:0x5c3742,10,7);
    if(s.war)surface(m,finish.metal,()=>{
      for(let i=-1;i<=1;i++) {
        const u=x+i*.062+d*.018;
        m.sweep([[u,h+.039,z+.106,.029,brass],[u,h+.006,z+.197,.026,gold],
          [u+.006*d,h-.029,z+.243-.013*i*i,.018,cream],[u+.007*d,h-.064,z+.247-.013*i*i,.002,cream]],6,true);
      }
      m.sweep([[x,h+.024,z+.111,.052,brass],[x,h+.111,z+.123,.051,slate],
        [x,h+.219,z+.107,.031,gold],[x,h+.243,z+.123,.001,cream]],7,true);
    });
    if(s.war||s.band||s.navy)gem(m,x,h+.041,z+.146,.036,gold);
  }
  m.frustum(x,h+.069,z,.118,.119,.043,s.bake?cream:brass,10);
}
function crew(m,p) {
  const {key,c,beat,step,drive,prep}=p,s=house(key);
  const y=(s.reef?.539:s.black?.512:s.war?.517:s.goblin?.421:s.bake?.433:.462)+.036*Math.abs(step)+beat*.012-.048*prep;
  if(!s.reef&&!s.black)for(const d of sides)boots(m,p,s,d,y);
  m.group(0,y,.101*drive-.026*prep,.216*drive-.171*prep,()=>{
    costume(m,p,s);
    if(p.form?.lair)harness(m,p,s);
    else if(s.goblin&&!p.arm)pennant(m,p);
    else if(s.navy&&!p.arm)for(const d of sides){
      if(s.admiral)sails(m,p,d);
      else sculpture(m,'wheel/'+d,q=>reefShelf(q,d));
    }
    if(!p.arm)for(const d of sides){
      if(s.navy||s.black)for(let i=0;i<3;i++){
        const tint=s.black?0x502276:s.reef?0x128886:0x23677d;
        scroll(m,.204*d,-.069-.083*i,.077-.061*i,d,.763,tint,s.black?0xd686ff:0x64ebd9,d*.331,d*.513);
      }
    }
    const body=chip=>surface(m,s.war?finish.metal:s.bear||s.goblin?finish.leather:finish.cloth,
      ()=>sculpture(m,key+'/coat/'+c+'/'+chip,q=>vest(q,p,s,chip)));
    if(s.goblin||s.band||s.mage)body(false);
    else joint(m,p,0,0,.031,.167,.163,body);
    if(s.mage){
      m.group(.068,.039+.043*beat,.319,.07,()=>{
        joint(m,p,0,0,-.014,.021,.123,chip=>atlas(m,p,s,chip));
        joint(m,p,2,.097,.058,.066,.089,chip=>{
          if(!chip)m.group(.108,0,.067,0,()=>{
            loop(m,0,0,0,.064,.064,.005,gold,13);
            badge(m,0,0,.009,.041,gleam,5);
          },1,.033,p.t*.319);
        });
      },1,.403-.312*prep,.14*beat);
    }
    for(const d of sides)sleeve(m,p,s,d);
    m.group(0,(s.war?.38:s.goblin?.324:s.bake?.32:.347)+.015*beat,
      (s.goblin?.113:s.bear?.092:.034)+.047*drive,step*.109-.215*drive,()=>captain(m,p,s),
      s.bake?1.138:s.mage?.974:s.black?.969:s.bear?1.073:1.042,.046*drive-.141*prep,s.black?.123*beat:0);
  },1,.132*drive);
}
export const lordsBosses={
  goblin_warchief:rig(crew,1.097,1.241,0x8abb3d,0x5b3131,red),
  bandit_kingpin:rig(crew,1.193,1.217,0xaf633a,0x8b2731,gold),
  bedok_bandit_lord:rig(crew,1.141,1.234,0xb97434,0x874231,red),
  wilderness_warlord:rig(crew,1.204,1.266,0x462532,0x643442,0xf1a02b),
  drowned_admiral:rig(crew,1.202,1.233,0x46ac9f,0x1e4969,gold),
  sunken_crown:rig(crew,1.196,1.289,0x53b6b0,0x236563,0xb87847),
  last_astrologer:rig(crew,1.172,1.238,0xffd699,0x52336c,gold),
  keeper_of_midnight:rig(crew,1.203,1.272,0x251636,0x6e418e,0xdd8dff),
  parade_marzipan:rig(crew,1.091,1.253,0xd1783a,0xbf6625,cream),
};
