import {forgeBack} from './kilnback.js';
import {forge,gauntletTool} from './ironwood.js';
import {deposit} from './outcrop.js';
import {crag} from '../creatures/masonry.js';
import {casing,mask,seam,moltenVein} from './basalt.js';
import {joint,bead,loop,shade,sides,slate,red,gold,brass,pearl,cream,wood,ice,gem,flame} from './forms.js';
import {gaze,blush,frown,ink,sculpture} from './finish.js';

import {fist,helm,sabaton} from './volcanic.js';
import {gaussPlate,horseshoe,maskPlate} from './lodestone.js';
import {inlay,visorTrim,runeHeart,shoulderSeal} from './lapidary.js';
const steel=0x97a2b6,flash=0xffc538;
function ore(m,x,y,z,w,h,d,c,n=8){
  crag(m,x,y,z,w,h,d,c,(n-9)*.218);
}
function fissure(m,rows,tone,lava){
  m.sweep(rows.map(([x,y,z,w])=>[x,y,z,w,tone]),6);
  if(!m.coarse)m.sweep(rows.map(([x,y,z,w])=>[x,y,z+w*.74,w*.42,lava]),6);
}
function jewel(m,x,y,z,r,c){
  m.group(x,y,z,0,()=>{
    m.sweep([[0,-.093,0,.003,brass],[0,0,0,.092,gold],[0,.108,0,.001,brass]],4);
    m.sweep([[0,-.068,.026,.003,brass],[0,0,.038,.062,c],[0,.072,.029,.001,cream]],4);
  },r/.093);
}
function runes(m,x,y,z,r,hue){
  const lines=[[-1,.49],[-.12,1.17],[.953,.292],[.113,-.611],[-.463,-.123],[.023,.355]];
  m.sweep(lines.map(([u,v])=>[x+u*r,y+v*r,z,.148*r,hue]),6);
}
function shoulders(m,p,s,chip){
  const {c,k}=p;
  const tone=s.iron?0x26344d:s.effigy?0x833928:shade(c,.643);
  m.lathe([[-.254,0,0,tone],[-.218,.201,.163,tone],
    [-.136,.29,.198,tone],[.039,.338,.219,tone],[.169,.307,.202,tone],[.261,0,0,tone]],12,false,true);
  for(const d of sides){
    if(d<0&&chip)continue;
    m.group(d*.226,.084,-.033,d*.274,()=>{
      casing(m,p,s,d);
      if(s.iron||s.effigy){
        m.block(0,0,0,.341,.26,.348,c,.058);
        if(s.iron){
          gaussPlate(m,d,c);
        }else{
          m.block(d*.021,0,.149,.186,.17,.078,k,.032);
          jewel(m,d*.021,0,.194,.096,gold);
        }
        return;
      }
      ore(m,0,0,0,.184,.157,.182,c);
      if(s.rune){
        shoulderSeal(m,d,c);
      }else{
        ore(m,d*.048,.082,0,.155,.094,.148,shade(c,1.13),7);
        fissure(m,[[-.086*d,-.071,.166,.009],[.021*d,.023,.181,.014],
          [.089*d,.038,.154,.011],[.139*d,.122,.084,.002]],k,s.smith?0xff538e:flash);
      }
    },1,0,-.273*d);
    ore(m,.117*d,-.04,.111,.17,.176,.143,c,10);
    if(s.rune&&!m.coarse)inlay(m,d,c,chip);
  }
  if(s.rune||s.molten)m.group(0,0,0,Math.PI,()=>{
    if(s.rune){
      m.lathe([[-.193,.025,.021,slate,.151],[-.099,.121,.041,c,.192],
        [.091,.134,.043,k,.212],[.174,.039,.029,gold,.175]],7,false);
      if(!chip)m.group(0,.019,.211,0,()=>{
        gem(m,0,0,0,.072,ice);
        for(const d of sides)m.curve([[d*.012,-.133,.011,.006,gold],
          [d*.066,-.044,.043,.011,ice],[.084*d,.054,.04,.009,ice],
          [.031*d,.129,.019,.006,gold]],6);
      });
    }else if(!chip){
      moltenVein(m,[[-.214,.094,.181,.111],[-.13,.066,.201,.729],
        [-.117,.003,.198],[.007,-.029,.215],[.074,-.116,.204,.664],
        [.176,-.141,.15,.132]],.019);
    }
  });
  const belt=s.smith?0x8e4c33:s.slag?steel:s.iron?brass:s.effigy?gold:s.rune?brass:c;
  m.frustum(0,-.169,0,.231,.262,.087,belt,11);
  for(const d of sides)if(s.slag||s.smith||s.iron)bead(m,.144*d,-.164,.202,.027,gold);
  if(s.smith){
    m.block(0,-.041,.221,.34,.22,.047,0x642a28,.016);
    for(const d of sides){
      m.rod(.186*d,.116,.081,.128*d,-.011,.251,.018,wood,6);
      loop(m,.128*d,-.011,.259,.033,.033,.009,brass,10);
      m.block(d*.029,-.227,.234,.051,.137,.047,pearl,.013);
    }
  }
  if(s.slag)fissure(m,[[-.236,-.092,.176,.001],[-.153,-.106,.243,.019],[.086,-.048,.259,.023],[.163,.07,.22,.002]],k,flash);
}
function plate(m,p,s){
  const {c,k,accent}=p;
  if(s.effigy||s.iron||s.rune){
    helm(m,p,s);
    if(s.rune&&!m.coarse)visorTrim(m,c,k);
    m.ellipsoid(0,-.008,.144,.188,.089,.066,ink,14,8);
    for(const d of sides){
      const x=.085*d;
      m.group(x,0,.203,0,()=>{
        m.ellipsoid(0,0,0,.046,.035,.017,s.rune?ice:gold,10,6);
        m.ellipsoid(.006*d,.011,.014,.013,.011,.006,cream,7,4);
      },1,0,d*.532);
      m.curve([[d*.009,.024,.219,.011,c],[d*.084,.047,.206,.024,s.iron?steel:c],
        [d*.159,.094,.152,.024,c],[d*.203,.084,.077,.004,c]],8);
    }
    if(s.iron){
      maskPlate(m,c);
      m.block(0,-.103,.172,.231,.125,.129,steel,.029);
      for(let i=-1;i<=1;i++)m.box(i*.054,-.103,.238,.021,.061,.012,ink);
    }else{
      for(let j=-1;j<=1;j++)m.group(.076*j,.088,-.023,0,()=>{
        m.sweep([[0,0,0,.042,brass],[0,.089,0,.064,s.rune?k:gold],[0,.19,-.021,.001,s.rune?ice:cream]],5);
      },1-j*j*.171,0,-j*.381);
      jewel(m,0,.112,.164,.071,s.rune?0x34bdff:gold);
    }
    return;
  }
  const jaw=s.smith?0xd72f63:s.slag?0xc33824:0xc56e6b;
  mask(m,p,s);
  for(const d of sides){
    gaze(m,d*.094,.009,.198,.039,1.349,s.smith?0xfc3864:ink,.298);
    if(!s.smith)blush(m,.159*d,-.054,s.molten?.167:.153,s.molten?.072:.053);
  }
  if(s.smith) {
    for(let i=-2;i<=2;i++)m.rod(.041*i,-.062-i%2*.018,.201,.041*(i+1),-.062-(i+1)%2*.018,.19,.012,jaw,5);
  }else if(s.slag) {
    m.ellipsoid(0,-.061,.204,.064,.049,.016,ink,12,7);
    m.ellipsoid(0,-.078,.217,.043,.027,.01,jaw,10,6);
  }else frown(m,0,-.067,.2,.046);
}
function gauntlet(m,p,s,d,chip){
  const {c,k}=p;
  m.rod(0,0,-.166,0,0,-.03,.101,s.slag?steel:c,9);
  if(s.iron&&!chip){
    m.rod(0,0,-.122,0,.013,.065,.124,ink,11);
    m.rod(0,0,-.098,0,0,-.051,.132,steel,12);
    m.rod(0,0,-.047,0,0,.011,.113,brass,12);
    m.group(0,0,.148,0,()=>horseshoe(m),1,.865);
    return;
  }
  if(s.effigy||s.rune||s.smith){
    fist(m,p,s,d,chip);
    if(s.rune&&!chip)m.group(.148*d,.008,-.044,d*1.571,()=>{
      m.ellipsoid(0,0,0,.087,.086,.018,k,11,6);
      runes(m,0,0,.021,.054,ice);
    });
    return;
  }
  crag(m,0,0,0,.153,.132,.151,c,d*.053);
  if(chip)return;
  if(s.slag){
    m.group(0,0,.035,0,()=>{
      m.frustum(0,0,0,.159,.147,.119,steel,12);
      for(let i=0;i<8;i++)m.group(0,0,0,i*.785,()=>bead(m,0,0,.155,.016,ink));
      m.frustum(0,.071,0,.146,.147,.036,c,12);
      m.frustum(0,.091,0,.106,.083,.024,k,12);
      m.ellipsoid(0,.111,0,.079,.045,.079,flash,12,8);
    },1,1.571);
  }else{
    for(let i=-1;i<=1;i++){
      ore(m,.087*i,-.031,.104,.068,.081,.071,c,8);
      crag(m,.087*i,-.079,.084,.052,.064,.057,shade(c,.831),-.091*i);
    }
    moltenVein(m,[[-.151*d,.009,.058,.147],[-.099*d,.059,.112],
      [-.041*d,.083,.133],[.022*d,.066,.144],[.076*d,.034,.153,.83],[.129*d,-.033,.144,.276]],.017);
    fissure(m,[[-.149*d,.007,.009,.009],[-.067*d,.041,.127,.012],
      [0,.033,.139,.016],[.054*d,.103,.081,.004]],k,flash);
  }
}
function hammer(m,c,k){
  m.rod(0,-.116,0,0,.424,0,.032,wood,9);
  m.frustum(0,.278,0,.056,.056,.041,brass,8);
  m.block(0,.425,0,.281,.229,.229,c,.057);
  for(const d of sides){
    m.block(0,.43,d*.119,.244,.204,.057,k,.013);
    m.block(0,.43,d*.153,.28,.241,.066,c,.022);
    fissure(m,[[.139,.529,d*.162,.007],[.142,.427,d*.046,.013],
      [.139,.389,d*.076,.008],[.116,.324,d*.097,.004]],k,0xff72be);
  }
}
export function construct(m,p){
  const {key,c,k,drive,prep,step,beat}=p;
  const s={iron:key==='iron_rain',effigy:key==='cinder_effigy',molten:key==='molten_golem',
    rune:key==='rune_golem',slag:key==='slag_titan',smith:key==='obsidian_smith'};
  const height=(s.molten?.374:s.slag?.482:s.smith?.494:s.rune?.447:s.iron?.456:.408)+.047*Math.abs(step)+.017*beat-.058*prep;
  for(const d of sides) {
    const h=.091+.091*Math.max(d*step,0),x=d*(s.smith?.215:s.iron?.201:s.effigy?.146:.179),z=.121*step*d;
    const boot=chip=>{
      m.curve([[.122*d,height-.065,0,.113,c],[.154*d,height-.15,z+.035,.114,s.iron?slate:c],
        [x,h+.075,z-.011,.081,s.iron?steel:c],[x,h,z,.082,c]],9);
      m.group(x,h,z,d*.12,()=>sculpture(m,key+'/sole/'+d+'/'+chip+'/'+c,q=>sabaton(q,p,s,d,chip)));
    };
    if(d<0&&s.effigy)joint(m,p,2,x,h,z+.066,.12,boot);else boot(false);
  }
  m.group(0,height,.083*drive,.182*drive-.097*prep,()=>{
    if(p.form?.lair&&!p.arm)forge(m,p,s);
    if(!p.form?.lair)forgeBack(m,p,s);
    deposit(m,p,s);
    joint(m,p,0,-.169,.039,.086,.169,chip=>sculpture(m,key+'/coat/'+c+'/'+chip,q=>shoulders(q,p,s,chip)));
    m.group(0,(s.smith?.189:s.slag?.25:.234)-.051*drive+.011*beat,s.smith?.126:.062,-.117*drive,()=>{
      sculpture(m,key+'/face/'+c,q=>plate(q,p,s));
    },1,.166*drive);
    const core=chip=>{
      if(s.rune&&!m.coarse){
        sculpture(m,key+'/socket/'+c+'/'+chip,q=>runeHeart(q,c,chip));
        return;
      }
      if(s.iron||s.effigy||s.rune){
        if(s.iron){
          m.block(0,-.066,.212,.268,.142,.13,slate,.036);
          m.block(0,-.069,.275,.215,.104,.052,chip?slate:gold,.026);
          m.block(0,-.044,.305,.116,.057,.018,ink,.006);
          if(!chip)m.block(0,-.041,.317,.091,.021,.008,0xf47926,.004);
        }else jewel(m,0,-.061,.261,.113,chip?slate:s.rune?ice:0x22b3ef);
        return;
      }
      if(s.smith||s.slag)m.block(0,-.114,.223,.198,.158,.106,ink,.026);
      if(chip)return;
      if(s.smith||s.slag){
        flame(m,0,-.19,.266,.114+.032*beat,k,p.t);
        for(let j=-1;j<=1;j++)m.rod(.049*j,-.173,.286,.049*j,-.071,.286,.01,brass,6);
      }else{
        moltenVein(m,[[-.244,-.095,.182,.109],[-.169,-.087,.259,.756],
          [-.066,-.105,.252],[.022,-.049,.248],[.04,.004,.247],[.049,.087,.225,.113]],.031);
        moltenVein(m,[[.022,-.049,.253,.803],[.116,-.096,.26],
          [.157,-.106,.251,.769],[.249,-.063,.181,.106]],.027);
      }
    };
    if(!s.effigy&&!s.slag)joint(m,p,2,0,-.096,.257,.102,core);else core(false);
    for(const d of sides){
      const hard=d<0,slam=drive*(hard?1:.502);
      const x=d*((s.molten?.384:s.smith?.456:s.rune?.436:s.effigy?.351:.396)+.046*prep-.161*slam);
      const h=(s.iron?-.026:s.molten?-.118:s.smith&&hard?-.136:-.069)+.044*step*d+.196*prep+.124*slam;
      const z=(s.iron?.237:.185)-.176*prep+.371*slam;
      const fist=chip=>{
        m.rod(.271*d,.093,0,.391*d,h+.053,z-.179,.102,c,8);
        m.rod(.391*d,h+.053,z-.179,x,h,z,.106,s.slag?steel:c,9);
        m.group(x,h,z,-.219*d,()=>{
          sculpture(m,key+'/glove/'+d+'/'+c+'/'+chip,q=>gauntlet(q,p,s,d,chip));
          if(chip)return;
          if(p.form?.lair)gauntletTool(m,p,s,d);
          if(s.slag)m.sweep([[0,.02,.143,.054,flash],[.019*d,-.097,.19,.031,k],[.022*d,-.207-.043*beat,.184,.021,gold]],7);
          if(s.smith&&hard)m.group(0,0,0,0,()=>hammer(m,c,k),1,.109+1.619*drive-.664*prep,.287);
        },1,-.342*prep+(s.iron?-.314:.23)*slam,(s.effigy?.743:s.iron?.287:.071)*d);
      };
      if(hard||s.slag)joint(m,p,hard?1:2,x,h,z+(s.iron?.141:0),s.iron?.187:.143,fist);else fist(false);
    }
    if(s.slag&&!p.form?.lair)for(const d of sides) {
      const x=.163*d;
      m.frustum(x,.289,-.126,.093,.074,.324,brass,9);
      m.frustum(x,.465,-.126,.094,.09,.053,c,10);
      if(!p.spent)for(let i=0;i<3;i++){
        const t=(p.t*.769+i/3+(d>0?.112:0))%1;
        bead(m,x-.082*t,.508+.227*t,-.14-.151*t,.077*(1-t*t),0xbda9c2);
      }
    }
  },1,.147*drive-.069*prep,.074*step);
}
