import {scroll} from './brush.js';
import {joint,shade,badge,bead,gem,loop,flame,gold,cream,red,brass,slate,pink,ice,teal,sides,gleam} from './forms.js';
import {coronet,gaze,blush,ink,frown,tuft,snow,sculpture,tau} from './finish.js';
import {plume} from './flight.js';
const night=0x2d2456,shadeGold=0x984329;

export function house(key){
  const admiral=key==='drowned_admiral',reef=key==='sunken_crown';
  return {admiral,reef,navy:reef||admiral,band:key==='bedok_bandit_lord',bear:key==='bandit_kingpin',
    mage:key==='last_astrologer',bake:key==='parade_marzipan',black:key==='keeper_of_midnight',
    war:key==='wilderness_warlord',goblin:key==='goblin_warchief'};
}

function skull(m,x,y,z,r){
  m.group(x,y,z,0,()=>{
    m.ellipsoid(0,0,0,.062,.055,.029,cream,10,7);
    m.block(0,-.039,0,.069,.054,.041,cream,.006);
    for(const d of sides){
      m.ellipsoid(d*.022,0,.027,.016,.018,.013,ink,8,5);
      m.rod(.009*d,-.041,.021,.009*d,-.069,.021,.004,ink,5);
    }
    bead(m,0,-.021,.026,.007,ink);
  },r/.062);
}
function hat(m,p,s){
  const edge=s.reef?0xd09a56:gold;
  const coat=s.reef?0x27293c:0x273461;
  m.ellipsoid(0,.166,-.017,.281,.176,.258,coat,14,9);
  const rows=[],line=[];
  for(let j=0;j<=36;j++){
    const a=j*tau/36,v=.5+.5*Math.cos(a*3);
    const x=Math.sin(a),z=Math.cos(a);
    rows.push([[x*.242,.116,z*.224],[x*(.351+.034*v),.181+.133*v,z*(.264+.027*v)]]);
    line.push([...rows[j][1],.017,edge]);
  }
  for(let i=0;i<rows.length-1;i++){
    m.quad(...rows[i],rows[i+1][1],rows[i+1][0],coat);
    m.quad(...rows[i+1],rows[i][1],rows[i][0],coat);
    m.rod(...rows[i][0],...rows[i+1][0],.013,edge,6);
  }
  m.curve(line,7);
  if(s.reef){
    skull(m,0,.205,.277,.063);
    for(let i=-2;i<=2;i++){
      const x=i*.095,y=.373-i*i*.019;
      m.curve([[x,.151,-.085,.036,red],[x+.031,y-.107,-.063,.031,red],[x-.031,y+.019,-.111,.019,pink]],8);
      for(const d of sides){
        m.curve([[x+.01,y-.054,-.077,.022,red],[x+.053*d,y,-.067,.016,red],[x+.074*d,y+.034,-.083,.011,pink]],7);
        bead(m,x+.074*d,y+.034,-.083,.014,pink);
      }
    }
  }else{
    loop(m,0,.237,.291,.028,.026,.009,gold,10);
    m.rod(0,.159,.286,0,.226,.292,.009,gold,6);
    m.curve([[-.053,.186,.274,.007,gold],[0,.154,.286,.012,gold],[.053,.186,.274,.007,gold]],6);
    for(let i=0;i<3;i++)plume(m,-.204,.214,-.064,.046,.206-i*.017,i%2?ice:teal,.761+i*.338,-.374,cream);
  }
}
function visor(m,p,s,chip){
  const {k}=p;
  if(s.black){
    const hue=chip?slate:0x6f4099;
    m.lathe([[-.19,.272,.232,night],[-.093,.314,.266,hue],[.044,.31,.26,hue],[.168,.259,.217,hue,-.031],
      [.267,.206,.133,hue,-.104],[.291,.163,.105,night,-.179],[.263,0,0,night,-.316]],15,true);
    m.ellipsoid(0,-.026,.163,.237,.174,.119,0x1b1434,15,10);
    for(const d of sides)m.curve([[0,.181,.18,.019,gold],[d*.093,.096,.262,.024,brass],
      [d*.219,.031,.233,.021,gold],[d*.291,-.089,.127,.017,brass],[d*.222,-.197,.103,.007,gold]],8);
    if(!chip){
      gem(m,0,.188,.194,.07,0xad60e3);
      for(let i=-1;i<=1;i++)badge(m,i*.077,.23-i*i*.027,.124,.027,gold,4);
    }
  }else{
    m.lathe([[-.03,.294,.21,slate],[.094,.292,.249,ink],[.123,.298,.251,brass],[.147,.294,.261,gold],
      [.167,.278,.236,0x50405a],[.24,.223,.181,slate],[.284,.141,.111,ink],[.317,0,0]],15,true);
    if(chip)return;
    for(const d of sides){
      const h=s.war?.411:.278;
      m.curve([[d*.219,.101,0,.087,brass],[d*.312,.184,-.013,.081,gold],
        [d*.322,h-.058,-.016,.047,cream],[d*.258,h,.036,.003,cream]],10);
      m.curve([[.017*d,.154,.258,.014,gold],[.091*d,.096,.252,.026,brass],[.214*d,.084,.194,.036,gold],
        [.206*d,-.064,.181,.03,brass],[.155*d,-.137,.164,.006,gold]],9);
      for(let i=0;i<3;i++)m.ellipsoid(d*(.244-.013*i),.016-.041*i,.086,.064,.059,.126,0x68536a,9,6);
    }
    if(s.war) {
      m.block(0,-.065,.204,.296,.153,.106,slate,.036);
      for(let i=-2;i<=2;i++){
        m.rod(i*.044,-.121,.261,i*.049,-.014,.26,.011,ink,6);
      }
    }
    gem(m,0,.152,.276,.076,red);
  }
}
function headgear(m,p,s,chip){
  const {k}=p;
  if(s.navy)return hat(m,p,s);
  if(s.black||s.war||s.goblin)return visor(m,p,s,chip);
  if(s.mage){
    m.ellipsoid(0,.191,-.036,.236,.164,.227,k,12,8);
    m.frustum(0,.166,0,.276,.267,.073,brass,16);
    m.frustum(0,.184,0,.273,.267,.022,gold,16);
    m.ellipsoid(.168,.251,-.091,.083,.076,.077,0xc6613d,10,6);
    if(!chip) {
      gem(m,0,.231,.231,.069,0x8a35c1);
      for(let i=-1;i<=1;i++)badge(m,i*.094,.146,.264,.031,gold,4);
    }
  }else if(s.band){
    m.lathe([[.089,.281,.256,red],[.143,.283,.264,0xff9429],[.172,.274,.249,red],
      [.233,.237,.171,red],[.297,0,0]],16,true);
    badge(m,.004,.196,.246,.041,gold,5);
    m.ellipsoid(-.243,.143,-.056,.089,.091,.092,red,9,7);
    for(const d of sides)plume(m,-.216,.14,-.016,.054,.258,red,1.341+d*.317,-.099,0xed5132);
  }else m.group(0,.214,.031,0,()=>coronet(m,s.bake?.227:.159,red),1,0,s.bear?.151:0);
}

function face(m,p,s){
  const {c,k}=p;
  const brown=s.band?0xffc080:c;
  const tint=s.war?ink:brown;
  m.ellipsoid(0,0,0,.277,.233,.248,tint,16,10);
  if(s.black)return;
  for(const d of sides){
    if(s.bear){
      m.ellipsoid(d*.193,.151,.026,.09,.091,.063,c,11,7);
      m.ellipsoid(d*.193,.159,.063,.056,.059,.04,0x853937,9,5);
    }
    if(s.goblin){
      m.curve([[.181*d,0,0,.092,c],[.299*d,.033,-.041,.082,c],
        [.414*d,.121,-.099,.047,c],[.463*d,.196,-.111,.002,c]],9);
      m.curve([[.211*d,.014,.052,.017,0x548932],[.337*d,.051,.032,.034,0x6c7534],
        [.433*d,.151,-.059,.003,0xb6af48]],7);
    }
    if(!s.war&&!s.black)blush(m,d*.181,-.029,.192,.046,.671);
    if(s.band||s.goblin||s.bear)loop(m,d*.257,-.034,.062,.039,.049,.01,gold,12);
    if(s.band){
      for(let j=0;j<3;j++)m.ellipsoid(.227*d,.084-.066*j,.014,.061,.059,.087,ink,9,6);
    }
  }
  if(s.bear||s.goblin){
    m.ellipsoid(0,-.061,.188,.164,.101,.117,s.bear?0xffd89c:0x97cd48,13,8);
    m.ellipsoid(0,-.031,.286,.054,.031,.037,s.bear?ink:0x558330,10,7);
    frown(m,0,-.093,.29,.076);
    if(s.goblin)for(const d of sides)m.curve([[d*.106,-.144,.227,.024,cream],[.116*d,-.103,.266,.017,cream],
      [.106*d,-.061,.293,.001,snow]],6);
  }
  if(s.bake) {
    m.curve([[-.093,-.083,.223,.011,red],[0,-.123,.216,.018,red],[.093,-.083,.223,.011,red]],7);
    bead(m,0,-.014,.247,.036,red);
  }
}

export function captain(m,p,s) {
  const {c,k,drive,beat}=p;
  sculpture(m,'captain/'+p.key+'/'+c,q=>face(q,p,s));
  const cover=chip=>sculpture(m,'cap/'+p.key+'/'+c+'/'+chip,q=>headgear(q,p,s,chip));
  if(s.goblin||s.war||s.black)joint(m,p,s.goblin?0:2,0,.151,.168,.173,cover);
  else cover(false);
  for(const d of sides){
    const y=s.war?.038:s.black?-.019:.023;
    const bright=s.war||s.black;
    if(bright) {
      m.group(d*.096,y,s.black?.276:.252,0,()=>{
        m.ellipsoid(0,0,0,.056,.024,.012,0xff982f,9,6);
        m.ellipsoid(0,0,.004,.044,.013,.013,gleam,8,5);
      },1,0,d*.436);
    }else gaze(m,d*.112,y,.228,s.bake?.052:.043,s.bake?.111:s.mage?.516:1.186,ink,.428);
    if(s.mage||s.navy||s.bake||s.band) {
      const hair=s.navy?s.reef?0x4be6c6:0x79eaf6:s.band?ink:cream;
      const y=-.067+.016*beat;
      if(s.band||s.navy||s.mage) {
        scroll(m,d*.18,-.039,.151,d,.469,hair,s.mage?cream:s.band?0xa66c4c:ice,-.973*d,.512*d);
        if(s.band)for(let i=0;i<3;i++)tuft(m,d*(.043+.047*i),-.107,.169,.63,d,ink,0x744235,3.1415+d*.238*i);
      }
      if(s.navy||s.mage)for(let i=0;i<3;i++){
        const x=d*(.023+i*.054);
        m.curve([[x,-.049,.179,.054,hair],[x*1.056,-.106,.218,.057,hair],
          [x*1.306,-.207+i*.023,.246,.043,hair],[x*1.677+.018*beat,-.312+i*.036,.211,.006,s.navy?ice:snow]],9);
      }
      m.curve([[.009*d,-.049,.229,.024,hair],[d*.079,y,.263,.041,hair],
        [.163*d,y-.016,.254,.03,hair],[.206*d,y+.043,.211,.017,hair],[.171*d,y+.061,.209,.003,hair]],8);
      if(s.mage)m.curve([[.016*d,.047,.241,.006,cream],[d*.127,.089,.219,.027,cream],[d*.206,.096,.114,.011,cream]],7);
    }
  }
}
