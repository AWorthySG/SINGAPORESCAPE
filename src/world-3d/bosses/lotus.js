import {sides,cream,gleam,gold,dark} from './forms.js';
import {blush,gaze,ink} from './finish.js';

const green=0x74bb28, lime=0x93d43a, leaf=0xf2fa78;
function petal(m,x,y,z,roll,rise,wide,base,edge,lean=.17) {
  m.group(x,y,z,0,()=>{
    m.lathe([[0,wide*.31,wide*.21,base],[rise*.21,wide*.83,wide*.43,base],
      [rise*.46,wide,wide*.49,base],[rise*.74,wide*.68,wide*.35,edge],
      [rise*.93,wide*.21,wide*.13,edge],[rise,0,0,edge]],14,true,true);
  },1,lean,roll);
}
export function lotus(m,broken) {
  // Leafy fins: three pale lobes with a green rib on each side.
  for(const d of sides) {
    for(let i=0;i<3;i++) {
      const roll=d*((i-1)*.57-1.41),long=.236-.031*Math.abs(i-1);
      petal(m,.181*d,.017,-.031,roll,long,.077,0xb5dd4e,leaf,.05);
      if(!m.coarse)m.group(.181*d,.017,-.031,0,()=>m.sweep([[0,.05,.034,.012,green],
        [0,long*.52,.039,.009,green],[0,long*.83,.024,.001,green]],6),1,.05,roll);
    }
  }
  if(broken)return;
  const outer=0xf0708c,pale=0xffbcc4;
  for(const d of sides)petal(m,.069*d,.167,-.021,-d*1.17,.191,.066,pale,outer);
  petal(m,0,.176,-.071,0,.231,.079,0xffc53a,0xffdf5e,-.05);
  for(const d of sides)petal(m,.047*d,.173,-.027,-d*.47,.223,.075,pale,outer);
  for(const d of sides)petal(m,.049*d,.157,.056,-d*.83,.186,.069,pale,0xf5869b,.31);
  petal(m,0,.149,.091,0,.187,.082,0xffcfd2,0xf5869b,.33);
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
  }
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
