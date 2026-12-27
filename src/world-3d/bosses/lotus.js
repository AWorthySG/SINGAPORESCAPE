import {sides,cream,gleam,gold,dark} from './forms.js';
import {blush,gaze,ink} from './finish.js';

const green=0x74bb28, lime=0xabe234, leaf=0xf2fa78;
function petal(m,x,y,z,roll,rise,wide,outer,inside) {
  m.group(x,y,z,0,()=>{
    m.lathe([[0,0,0,outer],[rise*.24,wide*.874,wide*.54,outer],
      [rise*.496,wide,wide*.621,inside],[rise*.757,wide*.651,wide*.42,inside],
      [rise,0,0,inside]],10,true,true);
    if(!m.coarse)m.curve([[0,.163*rise,wide*.46,.002,outer],
      [-.496*wide,.416*rise,wide*.59,.007,cream],
      [-.357*wide,.68*rise,wide*.501,.006,inside],[0,.875*rise,wide*.246,.001,inside]],5);
  },1,.17,roll);
}
export function lotus(m,broken) {
  for(const d of sides) {
    for(let i=0;i<3;i++) {
      const angle=(i-1)*.62;
      petal(m,.193*d,.038,-.03,d*(angle-1.6),.202,.067,green,leaf);
      if(!m.coarse)petal(m,.19*d,.042,.009,d*(angle-1.6),.163,.042,0xcbdd24,gleam);
    }
    petal(m,.024*d,.137,0,-d*.812,.207,.071,green,lime);
  }
  if(broken)return;
  petal(m,0,.181,-.063,0,.216,.081,gold,gleam);
  for(const d of sides) {
    petal(m,d*.041,.172,-.037,-d*.448,.207,.072,0xdc4463,0xff849e);
    petal(m,d*.038,.17,.031,-d*.991,.218,.069,0xe14170,0xffa5b1);
  }
  petal(m,0,.161,.087,0,.176,.078,0xf35072,0xffb7aa);
}

export function lotusFace(m) {
  // A broad apple-green face, tapering under the jaw. Give the painted
  // brows and cheeks their own tangents on the curve of the head.
  m.lathe([[-.157,0,0,green],[-.129,.173,.136,lime,.017],
    [-.083,.249,.179,lime,.014],[-.01,.267,.211,lime,.011],
    [.081,.241,.198,lime],[.143,.194,.151,0xc0ec46],[.185,.083,.078,lime],[.192,0,0]],24,true,true);
  for(const d of sides){
    gaze(m,d*.121,.018,.198,.034,0,ink,.477);
    m.curve([[d*.083,.052,.216,.011,dark],[d*.122,.066,.198,.014,dark],
      [d*.156,.079,.167,.014,dark],[d*.171,.082,.155,.01,dark]],6);
    blush(m,d*.178,-.038,.166,.054,.772,0xff817f);
    if(!m.coarse)m.ellipsoid(.18*d,.106,.102,.036,.017,.021,leaf,9,4);
  }
  m.curve([[-.174,.111,.118,.001,cream],[-.132,.134,.123,.011,leaf],[-.076,.142,.145,.002,cream]],6);
}
export function lotusLip(m) {
  m.curve([[-.087,-.055,.203,.006,dark],[-.057,-.043,.219,.012,dark],
    [0,-.033,.226,.012,dark],[.059,-.043,.215,.012,dark],[.086,-.055,.202,.006,dark]],7);
}

export function cobraFrill(m,p,s,d){
  // Roll the rim of the hood right around each cheek, leaving a dark
  // lining inside. The wire serpent has its own blue enamel border.
  const edge=s.wire?0x55c4c0:s.pine?0x9665ce:s.jade?gold:p.k;
  const base=s.pine?0x47782c:p.c;
  m.group(0,0,-.081,-d*.142,()=>{
    m.ellipsoid(.203*d,-.049,-.047,.191,.226,.077,base,16,9);
    m.ellipsoid(.223*d,-.039,-.004,.152,.182,.043,s.wire?0x29447c:base,14,9);
    m.curve([[.04*d,.135,.041,.016,base],[.18*d,.185,.04,.032,edge],
      [.317*d,.139,.039,.038,edge],[.375*d,.03,.036,.034,base],
      [.328*d,-.118,.041,.026,base],[.224*d,-.231,.031,.018,edge],
      [.081*d,-.299,.008,.002,edge]],9);
    if(m.coarse)return;
    m.curve([[.165*d,.195,.06,.002,cream],[.266*d,.177,.066,.008,gleam],
      [.341*d,.115,.071,.006,edge],[.355*d,.055,.063,.001,edge]],5);
    for(let i=0;i<4;i++){
      const y=.072-.058*i;
      m.curve([[.196*d,y,.027,.009,edge],[.247*d,y-.023,.046,.01,edge],
        [.285*d,y-.018,.031,.002,edge]],5);
    }
  });
}
