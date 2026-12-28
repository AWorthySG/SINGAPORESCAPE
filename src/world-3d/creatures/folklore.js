import {vaneTip} from './vanes.js';
import { bead, badge, loop } from '../../preview-3d/models/figure.js';
import { blossom, leaf } from '../field/details.js';
import { shade, gold, pearl, sides } from './shapes.js';

function spiral(m,p,x,y,z,d,size,c,tip) {
  const wave=Math.sin(3.6*p.t+5*y);
  m.group(x,y,z,0,()=>{
    m.curve([[0,0,0,.089,c],[d*.156,.032,-.061,.07],
      [d*(.239+.036*wave),.134,-.156,.054,tip],[d*.207,.211,-.239,.038],
      [d*.124,.189,-.257,.018],[d*.156,.157,-.221,.002]],7);
  },size,-.238*p.hit,.212*d*wave);
}

export function wisps(m,p,c,k) {
  const {art,key}=p;
  if(art==='thunderwindow_spirit'){
    const path=[[.068,.516,-.014],[-.061,.365,.042],[.033,.344,.074],[-.079,.194,.136]];
    for(let i=1;i<4;i++)m.rod(...path[i-1],...path[i],.032,gold,5);
    spiral(m,p,.104,-.097,.051,1,1.133,0x5374cf,0x95edff);
    return;
  }
  const wet=/hantu_air|hantu_laut|mist_nozzle|typhoon/.test(key),spark=key==='star_syrup_wisp';
  const leaflight=key==='kunang_kunang';
  const {stage,rays=3,fan=1,reach=1,mane=1,habitat}=p.form||{};
  for(const d of sides){
    if(leaflight) {
      const n=stage?Math.min(5,rays-1):habitat?4:3;
      for(let i=0;i<n;i++)m.group(.128*d,.024-i*.036,-.111,0,()=>{
        vaneTip(m,[0,0,0],[.198*d,.084,-.056],
          [(.481-.041*i)*d*fan,.139*reach,-.101],[0,.101,.021],i%2?pearl:0xe4fd89,gold);
      },1,.163,d*(.786-i*1.263/(n-1)+.483*Math.sin(19*p.t)));
      continue;
    }
    if(key==='paper_lantern_wisp'){
      spiral(m,p,d*.232,0,0,d,.712,0xff9b21,0xffda62);
      continue;
    }
    if(key==='rainwindow_spirit'||key==='signal_box_ghost')continue;
    if(key==='keris_spirit'){
      if(stage||habitat)for(let j=0;j<(stage==='ancient'?3:2);j++){
        const y=.176-.071*j;
        vaneTip(m,[.134*d,y,-.014],[.301*d,.211-.079*j,-.129],
          [(.318+.066*j)*d*fan,.31*mane-.088*j,-.261],[.017,.045,.019],j%2?c:0x943825,gold);
      }
      continue;
    }
    const tone=wet?0xcaf8ff:spark?0xffb6d4:k;
    const count=stage==='ancient'?4:habitat||stage==='elder'?3:2;
    for(let i=0;i<count;i++) {
      const y=.147-.343*i/(count-1);
      spiral(m,p,.134*d,y,-.032,d,(i===1?1.112:.867)*(.578+.422*fan),c,tone);
      if(wet)for(let j=0;j<3;j++)
        bead(m,d*(.264+j*.064),y+.041+.04*Math.sin(p.t*4+j),-.062,.031,pearl);
      if(spark)badge(m,d*(.236+.061*i),y+.106,.096,.046+i*.013,gold,5);
    }
    if(key==='hantu_air'){
      m.group(.224*d,-.313,.066,d,()=>{
        m.ellipsoid(0,0,0,.125,.023,.164,0x4d8a2c,10,5);
        blossom(m,0,.049,0,.074,0xf78cb9);
      });
    }
  }
}
export function locks(m,p,c,hair) {
  const {key,t}=p;
  const pale=key==='hantu_kum_kum',sash=key==='jinn';
  if(key==='pocong') {
    for(const d of sides) m.curve([[0,.268,-.016,.022,c],[.125*d,.356,-.02,.042],
      [.102*d,.441,-.061,.036],[.04*d,.417,-.071,.011]],7);
    return;
  }
  if(pale) {
    m.rod(.317,-.612,.264,.317,-.128,.277,.022,0x673624,7);
    loop(m,.317,-.072,.277,.089,.099,.019,0xffb837,10);
    m.frustum(.317,-.094,.306,.063,.024,.082,gold,8);
  }
  for(const d of sides) {
    if(sash||key==='mambang_kuning') {
      for(let i=0;i<4;i++)bead(m,d*.047*i,-.183+.012*i,.192-.016*i*i,.029,gold);
      spiral(m,p,.086*d,-.503,.095,d,.949,c,shade(c,1.534));
    }
    if(key==='bunian'||key==='duyung') {
      for(let i=0;i<3;i++){
        const x=.184*d,y=.182-i*.074,z=.109-.053*i;
        leaf(m,x,y,z,d*1.17,.191,0x8bc531,.26-i*.5);
        blossom(m,x+.039*d,y,z+.021,.065,i%2?0xffd977:pearl);
      }
    }
    const root=pale?0xffe0e4:/wraith|whisper/.test(key)?c:hair;
    const end=shade(root,1.266);
    for(let j=0;j<3;j++) {
      const a=.068*Math.sin(t*3+2*j+d),x=(.189+.036*j)*d,z=.082-.101*j;
      m.curve([[x*.82,.139,z,.052,root],[x,-.037,z+.024,.059],
        [x+.044*d,-.189,z-.021,.059,shade(root,1.113)],[x+a,-.336,z-.135,.041,root],
        [x+.142*d,-.41,z-.084,.036,end],[x+.201*d,-.304+a,z-.049,.018],
        [x+.136*d,-.297,z-.024,.003]],8);
    }
  }
}
