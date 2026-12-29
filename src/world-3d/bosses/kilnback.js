import {sides,slate,brass,gold,pearl,red,ice,cream,wood,flame,bead} from './forms.js';
import {ink,sculpture} from './finish.js';
import {crag} from '../creatures/masonry.js';
import {vaneTip} from '../creatures/vanes.js';
import {surface,finish,illuminated} from '../../preview-3d/surfaces.js';

function pipe(m,h,r){
  m.lathe([[-.097,r,r,slate],[.023,r*1.261,r*1.228,0x37304b],
    [h*.61,r*.756,r*.773,slate],[h*.787,r*.934,r*.902,0x493340],
    [h*.924,r*1.119,r*1.121,0xa2653d],[h,r*1.07,r*1.07,brass],
    [h,r*.856,r*.857,ink],[h*.738,r*.659,r*.66,ink]],9);
  surface(m,illuminated.strip,()=>m.frustum(0,h*.88,0,r*.717,r*.711,.007,0xff8221,9));
}
function vein(m,d,s){
  if(s.molten){
    // Fresh lava pools on one shoulder, the other is a cooled slope.
    for(let j=0;j<3;j++){
      const h=(d<0?.383:.246)-.051*j;
      m.group(d*(.182+j*.092),.166,-.181+.037*j,-d*.34,()=>{
        m.lathe([[0,.129,.116,0x311e3b],[.047,.139,.119,0x463247],
          [h*.443,.129,.108,0x50414d],[h*.879,.065,.069,0x362838],
          [h,.091,.079,0xfb4514],[h*.962,.071,.061,0xffdd51],[h*.781,0,0,0xe93315]],7);
        m.sweep([[0,h,.073,.008,gold],[.031,h*.683,.083,.017,0xffae18],
          [.006,h*.391,.121,.009,0xf1351b]],5);
      },1,-.211,-d*.279);
    }
  }else if(s.rune){
    m.group(.304*d,.213,-.093,-d*.259,()=>{
      m.lathe([[-.094,.131,.131,0x12477c],[.053,.128,.081,0x2469a6],[.29,.069,.057,0x429cdf],
        [.418,0,0,ice,-.074]],5);
      m.sweep([[-.05,.074,.073,.009,pearl],[.041,.194,.067,.012,ice],
        [-.011,.239,.07,.009,cream],[.026,.296,.056,.003,ice]],5);
    },1,-.312,-d*.573);
  }else if(s.slag){
    for(let j=-1;j<2;j++)m.group(.381*d,.154,-.169+.083*j,0,()=>{
      pipe(m,.179+.044*j,.054);
    },1,j*.343,-d*1.004);
  }else if(s.effigy){
    for(let i=0;i<3;i++){
      m.group(d*.296,.169,-.14,.272*d,()=>{
        m.lathe([[-.096,.097,.079,0x802927],[.036,.131,.086,0xbf5635],[.137,.117,.081,0xe18e27],
          [.231,.081,.044,0xea6d14],[.309,.039,.036,0xffb443],[.384,0,0,cream]],7);
      },1,-.096-i*.21,-d*(.258+.584*i));
    }
  }else if(s.iron){
    m.group(.323*d,.124,-.154,0,()=>{
      m.lathe([[-.067,.058,.061,slate],[.192,.061,.057,0x505683],
        [.316,.036,.04,slate],[.44,.019,.021,cream],[.458,0,0,ink]],9);
      for(let j=0;j<4;j++)m.frustum(0,.161+.046*j,0,.123-.014*j,.114-.014*j,.023,j===3?ice:brass,11);
      bead(m,0,.449,0,.052,red);
    },1,-.34,-d*.261);
  }else if(s.smith){
    for(let j=0;j<4;j++){
      const x=d*(.264+.037*j);
      m.group(x,.192,-.081-.048*j,-.322*d,()=>{
        crag(m,0,.036,0,.13,.109,.112,0x27132b);
        m.lathe([[0,.081,.082,ink],[.14,.092,.071,0x5d1952],[.421-.059*j,0,0,0xdd4888,-.167]],5);
        vaneTip(m,[0,.016,.078],[.022,.112,.076],[0,.326-.06*j,-.121],
          [.013,.018,.014],red,0xffc930);
      },1,-.035,-d*(.164+.369*j));
    }
  }
}
export function forgeBack(m,p,s){
  if(p.arm)return;
  surface(m,s.slag||s.iron?finish.metal:finish.stone,()=>
    sculpture(m,'ore/'+p.key,q=>{for(const d of sides)vein(q,d,s);}));
  if(!p.spent&&(s.effigy||s.molten))for(const d of sides){
    const h=s.molten?(d<0?.51:.389):.467;
    flame(m,d*.306,h,-.169,s.molten?.137:.176,0xfc8513,p.t+d);
  }
}
function shale(m,d){
  m.group(d*.236,.098,-.056,d*.938,()=>{
    for(let j=-1;j<=1;j++)crag(m,0,.124+j*.044,.113-.091*j,.186,.11,.096,
      j===0?0x6c483b:0x433342,-j*.391);
    m.rod(-.064,.156,-.064,-.064,.199,.239,.026,brass,7);
    m.rod(.064,.156,-.064,.064,.199,.239,.026,brass,7);
  });
}
export function giantBack(m,p){
  if(p.form?.lair||p.arm||p.key==='spirit_of_badang')return;
  sculpture(m,'giant/'+p.key,q=>{
    if(p.key==='quarry_king')for(const d of sides)shale(q,d);
    if(p.key==='bukit_brown_revenant'){
      q.group(-.189,.21,-.114,-.412,()=>{
        q.lathe([[-.047,.204,.133,0x534b4b],[.193,.166,.113,0x65705d],
          [.266,.138,.107,0x999581],[.307,.077,.076,0xb4b392],[.318,0,0,slate]],8);
        for(let i=-1;i<=1;i++){
          q.curve([[.08*i,.303,.055,.013,0x779031],[.093*i,.257,.103,.024,0x809c2f],
            [.101*i,.139-.051*i,.123,.017,0x8fb153],[.122*i,.113-.069*i,.137,.003,0x9fbe63]],6);
        }
      },1,-.123,.316);
    }
    if(p.key==='bone_colossus')for(const d of sides){
      for(let i=0;i<3;i++){
        const x=d*(.184+i*.052);
        q.curve([[x*.717,.027,-.136,.046,wood],[x,.207,-.111,.048,cream],
          [x+.076*d,.369-.072*i,-.173,.041,0xe5dace],
          [x+.146*d,.506-.061*i,-.194,.023,pearl],[x+.203*d,.531-.072*i,-.093,.001,cream]],7);
      }
    }
  });
}
