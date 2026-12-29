import {sides,cream,brass,gold,ice,pearl,gleam,teal,red,gem,bead} from './forms.js';
import {vaneTip} from '../creatures/vanes.js';
import {surface,finish} from '../../preview-3d/surfaces.js';
import {sculpture} from './finish.js';

// Seven measurements from the longest primary to the axillary. Values
// are relative to the base length of the family. The last columns give
// the resting wing angle, sweep into depth, and angle at the wrist.
const primaries={
  the_garuda:         [[1.15,1.11,1.09,1,.96,.84,.76], .018,.031,-.078],
  celestial_garuda:   [[1.46,1.17,1.1,.92,.74,.61,.55], .196,-.226,-.189],
  sea_eagle_sovereign:[[1.08,1.13,1.09,1.04,.92,.71,.49], -.317,-.322,.009],
  great_argus_monarch:[[1.08,1.13,1.02,.94,.84,.77,.65],-.216,-.546,-.131],
  fenghuang:          [[1.39,1.24,.96,.89,.88,.64,.59], .161,-.136,-.031],
  jago_rooster_king:  [[.82,.977,1.09,1.11,.95,.81,.71],-.299,-.49,.013],
  kenyalang_ubin:     [[.91,1.09,1.01,.93,.82,.61,.53],-.616,-.453,.133],
  gagak_hawker_boss:  [[1.24,1.14,.98,.91,.79,.7,.54],-.156,-.595,.09],
  monsoon_kite:       [[1.32,.94,.87,.97,.93,.74,.51], .248,-.181,-.103],
  ubin_bellbird:      [[1.03,1.18,1.137,.89,.83,.79,.53],.117,-.228,.141],
  reedlight_owl:      [[.91,1.055,1.087,1.17,1.032,.91,.81],-.363,-.144,.111],
  typhoon_swallow:    [[1.48,1.182,.931,.893,.708,.63,.51],.126,-.269,-.267],
  cloister_sentinel:  [[1.061,1.13,.98,.876,.78,.68,.59],.352,-.216,-.208],
  monsoon_herald:     [[1.19,1.03,1.134,.884,.921,.741,.727],.331,-.331,-.129],
  ruby_garuda:        [[1.21,.903,1.087,.833,.86,.645,.672],-.064,.127,-.091],
  seven_suns:         [[.841,.914,1.053,.91,.788,.759,.71],-.472,-.286,.082],
  orchid_duchess:     [[.922,.816,.863,.838,.881,.731,.612],-.419,-.633,.173],
  id_barelang_kite:   [[1.24,1.177,1.035,.858,.672,.558,.479],-.083,-.109,.177],
  my_perak_hornbill:  [[1.24,1.04,1.169,.927,.853,.742,.543],.038,-.104,-.14]
};
export function primary(p){return p.form?.lair?null:primaries[p.key];}
export function reach(lengths,u){
  const a=Math.min(5,Math.floor(u*6)),t=u*6-a;
  return lengths[a]+(lengths[a+1]-lengths[a])*t;
}
function watchtower(m){
  const stone=0x837066;
  m.lathe([[-.013,0,0,brass],[.003,.296,.243,stone],[.058,.281,.233,0xbaa780],
    [.069,.262,.214,brass],[.099,.279,.229,0xb2a39f],[.11,0,0,stone]],8);
  for(const d of sides){
    const x=.277*d;
    m.group(x,.018,-.152,0,()=>{
      m.lathe([[0,.086,.093,stone],[.22,.061,.072,stone],[.234,.079,.084,brass],
        [.25,.076,.083,0xac9983],[.364,0,0,brass]],5);
      gem(m,0,.16,.061,.036,gold);
    });
  }
}
export function regent(m,p){
  if(p.form?.lair)return;
  switch(p.key){
    case 'cloister_sentinel':
      if(!p.arm)surface(m,finish.stone,()=>sculpture(m,'sentinel/plinth',watchtower));
      break;
    case 'monsoon_herald':
      if(p.arm)break;
      for(const d of sides)for(let i=0;i<3;i++){
        const h=.115*i+.029*Math.sin(5*p.t+i);
        vaneTip(m,[.106*d,.424,-.103],[.297*d,.295+h,-.421],
          [(.592-.106*i)*d,.181+h,-.69-.075*i],[.033,.053,.014],0x2248bb,ice);
      }
      break;
    case 'reedlight_owl':
      if(p.arm)break;
      for(const d of sides)for(let i=0;i<3;i++){
        const x=d*(.262+i*.091),y=.221+.064*(i%2)+.028*p.beat;
        m.curve([[.146*d,.048,-.054,.015,0x35753b],[x,.106,-.096,.034,0x668042],
          [x+.094*d,y,-.189,.006,0x9dbd49]],6);
        m.ellipsoid(x+.094*d,y,-.189,.026,.071,.026,gold,8,6);
      }
      break;
    case 'sea_eagle_sovereign':
      if(!p.arm)for(const d of sides)for(let j=0;j<3;j++){
        const x=d*(.217+j*.069);
        m.curve([[.161*d,.05,.103,.043,teal],[x,.116,-.093,.038,0x1382bd],
          [x+.151*d,.198+.054*p.beat,.007,.026,ice],[x+.164*d,.294,.071,.011,cream],
          [x+.094*d,.276,.114,.004,pearl]],6);
      }
      break;
  }
}
export function crestFeathers(m,p){
  if(p.form?.lair||p.spent)return;
  for(const d of sides)switch(p.key){
    case 'reedlight_owl':
      for(let j=0;j<3;j++){
        const y=.364-j*.061+.017*p.beat;
        vaneTip(m,[.114*d,.117,-.044],[.206*d,.221-.043*j,-.053],
          [d*(.211+.069*j),y,-.068],[.049,.009,.041],0x683a2b,0xf1c78b);
      }
      break;
    case 'monsoon_herald':
      for(let j=0;j<4;j++){
        const f=.045*j;
        vaneTip(m,[.038*d,.09,-.006],[(.119+f)*d,.303-f,-.079],
          [d*(.106+f),.492-f*1.353,-.179+.069*p.beat],[.051,.014,.011],
          j%2?0x1c4f8a:0x296ca6,j%2?pearl:ice);
      }
      break;
    case 'cloister_sentinel':
      surface(m,finish.stone,()=>m.group(.143*d,.132,0,0,()=>{
        m.lathe([[-.02,.094,.102,0x846853],[.086,.094,.091,brass],
          [.11,.085,.081,gold],[.254,0,0,0xb08a55]],5);
      },1,-.387,-.349*d));
      break;
    case 'ruby_garuda':
      m.curve([[d*.104,.094,.008,.046,brass],[d*.212,.272,.014,.054,red],
        [d*.233,.413,-.11,.027,0xff8945],[d*.176,.464,-.146,.002,gold]],8);
      break;
    case 'my_perak_hornbill':
      if(d===1){
        m.curve([[0,.096,.119,.068,0xca411b],[0,.196,.188,.071,red],
          [0,.209,.29,.049,gold],[0,.26,.339,.009,gleam]],10);
        bead(m,0,.245,.218,.036,red);
      }
      break;
    case 'ubin_bellbird':
      for(let j=0;j<3;j++)vaneTip(m,[.159*d,.016,-.03],[.26*d,.071*j,-.143],
        [d*(.258+.055*j),.126*j,-.261],[.022,.045,.013],j===1?red:teal,cream);
      break;
  }
}
