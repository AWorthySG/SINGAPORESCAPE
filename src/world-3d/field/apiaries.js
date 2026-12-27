import {pitched} from '../../preview-3d/roofing.js';
import {surface,finish as F} from '../../preview-3d/surfaces.js';
import {mix,courses} from '../../preview-3d/carpentry.js';
import {margin,oldWood} from './habitats.js';
import {thatch,honey,lanternRoof} from './smallholding.js';
import {tau,wood,teak,jute,gold,ink,red,cedar,pearl,pink,lime,jade,grape,sides,rosette,blossom,shade,loop} from './details.js';
import {blades} from './sprays.js';

// Roof, comb housing, flowers and the immediate habitat.
const hives={
  hive_buloh:['flat',0xba6724,0xf2a549,'stilt'],
  hive_celestial:['lantern',0xc597e9,0xe7d5ff,'mist'],
  hive_changi:['gable',0xffbc45,0x505acc,'beach'],
  hive_gardens:['flat',0xee6d88,pink,'garden'],
  hive_kampong:['thatch',0xffc050,pearl,'log'],
  hive_kranji:['flat',0xefad37,jute,'shade'],
  hive_macritchie:['gable',0xc56985,0xb871ff,'wood'],
  hive_mandai:['flat',0xe59532,0xefb32e,'tree'],
  hive_rift:['spire',0xaa48b1,0xd29ffa,'ring'],
  hive_southern:['thatch',0xd93936,0xe63c41,'isle'],
  hive_temasek:['pavilion',0xe39220,0xf6bb2c,'pond'],
  hive_ubin:['flat',0xce7537,0xe4a13f,'nut'],
  home_hive:['tile',0xf4b044,0xff8597,'garden']
};
function roof(m,k,c,lod){
  if(k==='flat'){
    const light=mix(c,0xffdc87,.517);
    surface(m,F.timber,()=>courses(m,0,0,[
      [.634,.749,.626,.05,teak],[.661,.787,.674,.049,wood],
      [.687,.792,.68,.044,c],[.724,.786,.677,.044,light],[.748,.744,.645,.039,light]]));
    if(!lod)for(const d of sides)m.box(d*.129,.747,0,.009,.009,.617,wood);
  }else if(k==='gable'||k==='tile'){
    m.box(0,.64,0,.719,.034,.639,wood);
    m.group(0,.648,0,Math.PI*.5,()=>pitched(m,0,.737,.819,.221,k==='tile'?red:cedar,teak,.16,lod,.018));
  }else if(k==='thatch')thatch(m,.617,.931,.994,.204,lod);
  else lanternRoof(m,k==='lantern'?0xa381ca:c,k,lod);
}
export function hive(m,o,state,lod) {
  const [cap,c,bloom,zone]=hives[o.objId]||hives.home_hive;
  const mist=zone==='mist'||zone==='ring',wet=zone==='pond'||zone==='stilt';
  const rounded=zone==='log'||zone==='isle';
  margin(m,.548,.479,.099,zone==='beach'?0xcc9e64:mist?0x8661a6:0x699421,wet,lod);
  const stilt=zone==='stilt',base=stilt?.258:.148;
  for(const x of sides)for(const z of sides){
    m.rod(.262*x,base+.036,.214*z,.277*x,.013,.233*z,.046,wood,9);
    if(stilt){
      m.curve([[.336*x,.307,.14*z,.023,wood],[.456*x,.18,.216*z,.038,cedar],
        [.483*x,.031,.256*z,.026,wood]],7);
      m.frustum(.277*x,.114,.233*z,.049,.051,.029,jute,9);
    }
  }
  m.group(0,base-.148,0,0,()=>{
    surface(m,F.timber,()=>{
      if(rounded){
        m.rod(-.367,.38,0,.367,.38,0,.341,wood,19);
        for(const d of sides){
          for(const [j,r] of [.314,.267,.249,.184,.17,.106,.087,.036].entries()){
            const x=d*(.371+.003*j);
            m.rod(x-d*.011,.38,0,x,.38,0,r,j%2?0xd58944:0xf6bd78,18);
          }
        }
        for(let j=0;j<12;j++){
          const a=tau*j/12;
          m.rod(-.36,.38+.339*Math.cos(a),.339*Math.sin(a),.36,.38+.339*Math.cos(a),.339*Math.sin(a),.017,j%2?teak:0xb56c2c,6);
        }
      }else for(let i=0;i<3;i++){
        const tint=i===1?mix(c,0xffdd76,.369):i===2?c:mix(c,wood,.231),y=.158+i*.162;
        courses(m,0,0,[[y,.614,.542,.043,wood],[y+.021,.633,.563,.034,tint],
          [y+.129,.637,.564,.038,mix(tint,pearl,.272)],[y+.142,.618,.543,.029,wood],
          [y+.144,.671,.592,.051,mist?grape:wood],[y+.165,.668,.588,.051,tint]],2);
        if(!lod)for(const d of sides){
          m.block(.319*d,y+.078,0,.014,.039,.181,teak,.011);
          for(const s of sides)m.rod(.271*d,y+.073,.279*s,.271*d,y+.073,.294*s,.012,0x734225,6);
        }
      }
    });
    roof(m,cap,c,lod);
    honey(m,rounded?.346:.282,state,lod);
  });
  if(zone==='shade'||zone==='tree'){
    const wall=zone==='tree';
    if(wall)m.group(0,0,-.282,0,()=>oldWood(m,false,lod));
    for(const d of wall?sides:[-1]){
      m.curve([[.386*d,.014,.132,.093,wood],[.458*d,.254,-.164,.11,cedar],
        [.413*d,.612,-.257,.072,wood],[.278*d,.842,-.188,.044,wood],[.101*d,.946,-.164,.016,cedar]],8);
      if(!wall||d>0)blades(m,.119*d,.932,-.106,.361,-.319,jade,9,lod,.269);
      if(wall)blades(m,.441*d,.402,-.226,.224,-.227,0x77a227,6,lod,.32);
    }
    if(!wall)for(let j=0;j<6;j++){
      const a=tau*j/6;
      blossom(m,-.389+.076*Math.cos(a),.182+.055*Math.sin(a),.274,.069,0xe6d639);
    }
  }
  for(const d of sides){
    const x=d*.398;
    if(zone==='beach'&&d<0)for(let j=0;j<3;j++){
      rosette(m,x,.194+j*.163,-.016,.141,0x459331,5,.351);
      blossom(m,x,.282+j*.15,.082,.09,bloom);
    }
    if(mist) {
      for(let i=0;i<3;i++)m.ellipsoid(x,.116,.257-i*.171,.137,.101,.148,i%2?0xe5c4eb:0xb896ef,7,4);
      if(!lod&&zone==='ring')loop(m,x,.213,.334,.106,.093,.017,pink,9);
    }else{
      blades(m,x,.089,.159,.187,.434,0x679f25,6,lod,.343);
      blossom(m,x,.224,.214,.106,bloom);
      if(!lod&&zone==='garden')blossom(m,x*.832,.347,.261,.084,bloom);
      if(zone==='pond')m.ellipsoid(.251*d,.091,.349,.141,.036,.123,lime,8,4);
    }
  }
  if(zone==='nut'){
    m.ellipsoid(-.279,.143,.332,.131,.119,.124,wood,9,5);
    m.ellipsoid(-.274,.177,.399,.114,.083,.07,pearl,8,4);
    rosette(m,.331,.039,.266,.266,jade,6);
  }
  if(zone==='beach')for(let j=0;j<4;j++)m.ellipsoid(-.233+.132*j,.091,.342,.076,.061,.063,j%2?jute:0x655b68,6,4);
}
