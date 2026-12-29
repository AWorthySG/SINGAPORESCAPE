import {cream,brass,gleam,gold,shade} from './forms.js';
import {ink,blush,gaze} from './finish.js';
import {vaneTip} from '../creatures/vanes.js';
import {scroll} from './brush.js';

export function antler(m,d,cloud) {
  const f=cloud?1.15:1;
  m.group(d*.133,.136,.018,0,()=>{
    m.curve([[0,0,0,.041,brass],[d*.031,.071,-.011,.051,gold],
      [d*.091,.114,-.074,.043,gold],[d*.139,.19,-.195,.031,gold],[d*.143,.228,-.241,.003,gleam]],9);
    m.curve([[d*.055,.096,-.033,.029,gold],[d*.132,.125,-.026,.03,gold],
      [d*.197,.174,-.051,.021,gold],[d*.211,.207,-.089,.003,gleam]],8);
    if(!m.coarse)m.curve([[.009*d,.043,.032,.004,gleam],[.052*d,.104,.015,.01,gleam],
      [.071*d,.119,-.029,.007,gleam],[.112*d,.153,-.076,.002,gleam]],6);
  },f);
}
// The drake's leaf-shaped cheek plates sweep past the neck. Stagger
// their roots so the eye socket stays open from a three-quarter view.
function forestFrill(m,d) {
  for(let j=0;j<4;j++){
    const y=.118-.062*j,z=.052+.012*j;
    const lift=.156-.079*j,reach=.37+.13*Math.sin(.7+j*.973);
    const base=[d*.152,y,z],bend=[d*(.241+.019*j),y+lift*.57,-reach*.39];
    const tip=[d*(.309+.029*j),y+lift,-reach];
    const col=[0x97bd35,0x51a12e,0x2c843b,0x75a522][j];
    vaneTip(m,base,bend,tip,[d*.014,.082,.024-.019*j],col,0x245525,[.88*d,.26,.315]);
    if(!m.coarse)m.curve([[...base,.019,0x4d772c],[bend[0]+d*.021,bend[1]+.006,bend[2],.012,0xe7d771],
      [d*(.334+.021*j),y+lift*.88,-reach*.781,.002,gold]],6);
  }
  for(let j=0;j<3;j++){
    const y=.069-.067*j;
    m.curve([[d*.111,y,.114,.035,0xa5673e],[d*.198,y-.011,.097,.033,0xe6ac5e],
      [d*.274,y+.027,.024,.029,cream],[d*.31,y+.073,-.078,.001,gleam]],8);
  }
}
export function paintedLocks(m,d,s){
  if(s.stone)return forestFrill(m,d);
  const fog=s.mist;
  const shadow=fog?0x9169b5:0x158663;
  const colour=fog?0xdfbefc:0x37c679;
  const light=fog?0xffefd8:0xb2fbb2;
  for(let j=0;j<(m.coarse?2:4);j++) {
    const y=.13-.077*j;
    const c=j%2?colour:shadow;
    m.group(.169*d,y,.047,-.37*d,()=>{
      m.curve([[0,0,0,.058,shadow],[.092*d,.026,-.066,.078,c],
        [.145*d,.087,-.207,.07,colour],[.176*d,.079,-.341,.052,colour],
        [.214*d,.105,-.415,.031,light],[.227*d,.169,-.511,0]],9);
      if(!m.coarse)m.curve([[.037*d,.09,-.064,.003,light],[.088*d,.125,-.116,.015,light],
        [.127*d,.136,-.183,.011,light],[.156*d,.128,-.279,.002,light]],5);
    },fog?1.06:.933,.17-.29*j);
  }
  for(let j=0;j<3;j++) {
    const tint=fog?0xffefbf:j===2?0x30a05a:0xa8e945;
    m.curve([[.137*d,.025-.043*j,.054,.042,shadow],[.222*d,.022-.049*j,.027,.056,tint],
      [.292*d,.013-.063*j,-.045,.04,tint],[.362*d,.055-.06*j,-.129,.001,light]],8);
  }
  if(fog)scroll(m,.138*d,.112,.068,d,.764,0xd7aff1,cream,.193*d,.17*d);
}
export function jadeEyes(m,d,s){
  const x=d*.144;
  if(s.mist) {
    m.group(x,.039,.164,d*.646,()=>m.curve([[-.064,-.021,0,.005,ink],
      [-.03,.016,.012,.012,ink],[.008,.021,.014,.013,ink],
      [.037,.009,.011,.012,ink],[.063,-.016,.003,.006,ink]],7));
  }else gaze(m,x,.035,.168,.04,.859,0xc1842e,.719,.468);
  if(s.mist)blush(m,d*.165,-.029,.143,.034,.777,0xff8370);
}
export function jadeRuff(m,c,s) {
  for(let j=-1;j<=1;j++){
    const col=s.mist||s.stone?cream:s.jade?0x53d473:c;
    m.curve([[j*.046,-.019,.088,.023,shade(col,.73)],
      [j*.049,-.057,.109,.046,col],[j*.067,-.094,.101,.031,col],[j*.089,-.132,.092,0]],8);
  }
}
