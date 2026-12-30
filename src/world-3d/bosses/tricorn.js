import {vaneTip} from '../creatures/vanes.js';
import {mischief} from '../creatures/fiends.js';
import {mantle,portrait} from '../creatures/drapery.js';
import {contour} from '../creatures/contour.js';
import {pinna} from '../../preview-3d/models/pelage.js';
import {surface,finish} from '../../preview-3d/surfaces.js';
import {scroll} from './brush.js';
import {joint,shade,badge,bead,gem,loop,flame,gold,cream,red,brass,slate,pink,ice,teal,sides,gleam} from './forms.js';
import {coronet,gaze,blush,ink,frown,tuft,snow,sculpture,tau} from './finish.js';
import {mane,rushHat,outlawCap} from './warbands.js';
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
  if(s.goblin){
    m.group(0,.154,-.014,0,()=>{
      m.frustum(0,.03,0,.198,.186,.048,chip?brass:0x803227,16);
      if(!chip)coronet(m,.168,red,gold,brass,6);
    },1,-.116,-.116);
  }else if(s.black){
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
      // Repoussé ribs meet along the centreline above the eye slit.
      surface(m,finish.metal,()=>{
        for(let i=-3;i<=3;i++){
          const a=.464*i,x=Math.sin(a),z=Math.cos(a),r=i===0?.028:.012;
          m.sweep([[.282*x,.148,.256*z,r*.53,brass],[.249*x,.208,.223*z,r,gold],
            [.165*x,.285,.145*z,r*.76,brass],[.032*x,.328,.039*z,r*.24,gleam]],6,true);
        }
        m.sweep([[0,.27,0,.072,brass],[0,.347,-.019,.038,gold],[0,.43,-.072,.002,cream]],8);
      });
      for(const d of sides){
        for(let i=0;i<4;i++) {
          const x=d*(.023+.051*i),z=.306-.014*i*i;
          m.curve([[x,.004-.013*i,z-.019,.014,ink],[x,-.066,z,.024,slate],
            [x*.73,-.153+.007*i,z-.015,.019,0x66576a],[x*.601,-.204+.022*i,z-.063,.005,brass]],6);
        }
        m.curve([[d*.154,-.068,.137,.047,brass],[d*.19,-.106,.216,.039,gold],
          [d*.23,-.027,.276,.032,cream],[d*.252,.034,.274,.021,snow],[d*.251,.131,.241,.002,cream]],8);
        m.curve([[0,.153,.26,.034,gold],[d*.017,.049,.269,.024,brass],
          [d*.025,-.021,.296,.019,gold],[0,-.143,.299,.006,gleam]],6);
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
    m.lathe([[.124,0,0,k],[.169,.26,.23,k],[.248,.239,.222,k,-.017,0,-.032],
      [.302,.154,.174,k,-.032,0,-.082],[.318,.093,.116,k,-.048,0,-.178],
      [.287,.047,.04,k,-.063,0,-.258],[.237,0,0,k,-.067,0,-.291]],17,true,true);
    m.frustum(0,.166,0,.276,.267,.073,brass,16);
    m.frustum(0,.184,0,.273,.267,.022,gold,16);
    m.curve([[-.239,.297,-.051,.028,gold],[-.281,.239,-.052,.022,brass],[-.315,.176,-.008,.017,gold]],7);
    for(let j=-1;j<2;j++)tuft(m,-.316+.018*j,.18,-.008,.294,j||1,gold,brass,3.142+.271*j);
    if(!chip) {
      gem(m,0,.231,.231,.069,0x8a35c1);
      for(let i=-1;i<=1;i++)badge(m,i*.094,.146,.264,.031,gold,4);
    }
  }else if(s.band){
    surface(m,finish.cloth,()=>{
      m.lathe([[.089,.281,.256,0x95142c],[.124,.286,.269,red],[.138,.285,.271,0xffaa30],
        [.145,.287,.27,0xf43624],[.176,.277,.253,red],[.183,.272,.25,0xffb44f],
        [.19,.266,.242,red],[.219,.229,.19,0x911c2a]],24,true);
      if(m.coarse<2)for(let i=-5;i<=5;i++){
        const a=i*.23,si=Math.sin(a),co=Math.cos(a);
        m.group(.278*si,.155,.265*co,a,()=>badge(m,0,.005,0,i%2?.024:.016,cream,4));
      }
    });
    surface(m,finish.fur,()=>{
      m.lathe([[.178,.23,.19,ink],[.244,.221,.171,0x331a22,-.023],[.318,.09,.132,ink,-.077],
        [.352,0,0,0x63373a,-.136]],15,true);
      for(let i=-3;i<=3;i++) {
        const x=.067*i,y=.269-i*i*.006+.014*Math.cos(i*3.33);
        m.sweep([[x*.95,.181,.174-i*i*.009,.054,ink],[x,y,.11,.061,0x39222a],
          [x-.054,y+.059,-.012,.044,0x542f27],[x-.168-.017*i,y+.061+.023*Math.sin(i*2.26),-.166,.002,0x311927]],7,true);
      }
    });
    gem(m,0,.162,.27,.049,0xff9e25);
    m.ellipsoid(-.243,.143,-.056,.089,.091,.092,red,9,7);
    for(const d of sides){
      const h=.089*d;
      vaneTip(m,[-.234,.14,-.039],[-.365,.174+h,-.069],[-.583,.152+h*1.48,-.095],
        [.005,.061,.033],red,0x911c2a);
      m.sweep([[-.239,.146,-.003,.008,brass],[-.351,.174+h,-.031,.009,gold],[-.544,.147+h*1.48,-.078,.001,brass]],5,true);
    }
  }else m.group(0,.214,.031,0,()=>coronet(m,s.bake?.227:.159,red),1,0,s.bear?.151:0);
}

function face(m,p,s){
  const {c,k}=p;
  const brown=s.band?0xffc080:c;
  const tint=s.war?ink:brown;
  if(s.bear){
    surface(m,finish.fur,()=>{
      contour(m,[[-.268,0,.024,.024],[-.187,.192,-.107,.159],[-.057,.266,-.199,.211],
        [.036,.274,-.206,.221],[.142,.244,-.187,.189],[.204,.167,-.159,.092],
        [.251,.077,-.136,.014],[.291,0,-.072,-.072]],c,{n:19,back:shade(c,1.164)});
      contour(m,[[.087,0,-.069,-.069],[.181,.139,-.181,.021],[.263,.135,-.149,.039],
        [.322,.097,-.129,.013],[.367,.061,-.099,-.026],[.389,0,-.061,-.061]],
        0xffd89c,{n:16,belly:0xd99157});
      for(const d of sides) {
        m.group(.193*d,.167,.043,d*.448,()=>pinna(m,d,.098,.097,c,0x843a32),1,-.169);
        loop(m,d*.247,.108,.103,.029,.039,.009,gold,12);
        for(let i=0;i<4;i++) {
          const y=.083-i*.052;
          vaneTip(m,[d*.152,y,.149],[d*.237,y-.053,.149],
            [d*(.34-.006*i*i),y-.088-.021*i,.061],[.028,.056,-.007],
            i===0?0xd18946:shade(c,1.171-.1*i),0x703021);
        }
        if(!m.coarse)for(let i=0;i<3;i++){
          const x=.086-.008*i,y=-.074-.012*i;
          m.sweep([[x*d,y,.313,.005,0x5e2a28],[.143*d,y+.006,.354,.004,cream],
            [.186*d,y+.022-i*.015,.36,.001,0xffeba2]],5,true);
        }
        m.curve([[d*.042,.049,.213,.019,0x572324],[d*.124,.092,.183,.041,c],[d*.214,.127,.071,.003,0xee8943]],8);
      }
    });
    surface(m,finish.wet,()=>m.lathe([[-.076,0,0,ink,.364],[-.054,.047,.029,ink,.368],
      [-.013,.068,.042,ink,.348],[.006,.049,.036,0x442738,.337],[.018,0,0,ink,.326]],11,true));
    frown(m,0,-.113,.338,.069);
    for(const d of sides){
      m.sweep([[d*.051,-.127,.325,.013,cream],[d*.055,-.146,.332,.009,snow],
        [d*.047,-.167,.33,.001,snow]],7,true);
      m.sweep([[d*.043,.045,.232,.019,0x492021],[d*.126,.096,.211,.033,0x6f321d],
        [d*.204,.11,.14,.022,0xa44921],[d*.254,.144,.081,.001,gold]],8,true);
    }
    return;
  }
  if(s.mage||s.navy||s.band){
    m.group(0,.002,.016,0,()=>portrait(m,tint,s.mage?.014:0),1.109);
    m.curve([[0,.073,.195,.027,tint],[0,.016,.233,.035,tint],[0,-.02,.267,.034,shade(tint,1.071)],
      [0,-.047,.229,.018,shade(tint,.794)]],9);
  }else if(s.bake){
    m.lathe([[-.229,0,0,c,.022],[-.184,.176,.161,c,.024],[-.102,.267,.221,c,.012],
      [-.011,.288,.257,c],[.103,.259,.229,c],[.188,.174,.154,c],[.231,0,0,c]],17,true,true);
  }else portrait(m,tint);
  for(const d of sides){
    if(s.mage||s.bake)blush(m,d*.181,-.029,s.bake?.198:.171,.046,.671);
    if(s.band){
      loop(m,d*.25,-.034,.062,.039,.049,.01,gold,12);
      for(let j=0;j<3;j++)tuft(m,.211*d,.109-.056*j,.033,.474,d,ink,0x673b32,d*2.623);
    }
  }
  if(s.bake) {
    m.curve([[-.093,-.083,.223,.011,red],[0,-.123,.216,.018,red],[.093,-.083,.223,.011,red]],7);
    bead(m,0,-.014,.247,.036,red);
  }
}

export function captain(m,p,s) {
  const {c,k,drive,beat}=p;
  if(s.goblin){
    mischief(m,p,c,false);
    for(const d of sides){
      m.curve([[0,-.122,.271,.009,ink],[d*.082,-.124,.268,.011,ink],
        [d*.129,-.091,.249,.005,ink],[d*.166,-.076,.187,.001,ink]],6);
      m.curve([[d*.038,.046,.221,.018,0x526e23],[d*.136,.079,.208,.031,0x537c25],
        [d*.206,.121,.142,.013,0x618127],[d*.262,.112,.049,.001,0x496928]],8);
    }
  }
  else if(s.black){
    surface(m,finish.cloth,()=>mantle(m,p,p.spent?slate:k,gold,{tip:.181}));
    m.lathe([[-.206,0,0,ink,.083],[-.159,.157,.093,ink,.085],
      [.012,.218,.177,0x190f2a,.037],[.16,.163,.133,ink,.021],[.211,0,0,ink]],14,true,true);
  }else sculpture(m,'captain/'+p.key+'/'+c,q=>face(q,p,s));
  if(p.form?.lair)mane(m,p,s);
  const outlaw=p.form?.lair&&s.bear;
  const cover=chip=>outlaw?sculpture(m,'wilds/cap',outlawCap):
    p.form?.lair&&s.band?sculpture(m,'bedok/rain',rushHat):
    sculpture(m,'cap/'+p.key+'/'+c+'/'+chip,q=>headgear(q,p,s,chip));
  if(s.goblin||s.war||s.black)joint(m,p,s.goblin?0:2,0,.151,.168,.173,cover);
  else cover(false);
  if(s.goblin)return;
  for(const d of sides){
    const y=s.war?.038:s.black?-.019:.023;
    const bright=s.war||s.black;
    if(bright) {
      m.group(d*.096,y,s.black?.212:.252,0,()=>{
        m.ellipsoid(0,0,0,.056,.024,.012,0xff982f,9,6);
        m.ellipsoid(0,0,.004,.044,.013,.013,gleam,8,5);
      },1,0,d*.436);
    }else if(!outlaw||d>0)gaze(m,d*.112,y,s.bear?.206:s.bake?.232:.218,s.bake?.052:.043,s.bake?.111:s.mage?.516:1.186,ink,.428);
    if(s.mage||s.navy||s.bake||s.band) {
      const hair=s.navy?s.reef?0x4be6c6:0x79eaf6:s.band?ink:cream;
      const y=-.067+.016*beat;
      if(s.band||s.navy||s.mage) {
        scroll(m,d*.18,-.039,.151,d,.469,hair,s.mage?cream:s.band?0xa66c4c:ice,-.973*d,.512*d);
        if(s.band)for(let i=0;i<3;i++){
          const x=d*(.031+.052*i);
          m.sweep([[x,-.105,.19-.012*i,.036,ink],[x*.92,-.157,.229-.029*i,.045,0x361921],
            [x*.718,-.221+.014*i,.209-.028*i,.029,0x543223],[x*.363,-.299+.033*i,.211,.003,ink]],7,true);
        }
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
