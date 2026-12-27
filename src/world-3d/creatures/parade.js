// Christmas parade. Keep the original confection, instrument or ornament
// as the dominant shape so silhouettes survive at the game's normal zoom.
import { gold, pearl, dark, eye, cheek, shade, wing, sides } from './shapes.js';
import { bead, badge, loop } from '../../preview-3d/models/figure.js';
import { rosette, leaf } from '../field/details.js';
import { groveMammal, pasture, prowler } from './forest.js';
import { avian } from './aviary.js';
import { mammal, bat } from './mammals.js';
import { jelly } from './wetland.js';
import { snake, terrapin } from './river.js';
import { drake } from './drakes.js';
import { shellback } from './littoral.js';
import { spectre } from './spirits.js';
import { boar } from '../../preview-3d/actors.js';
const red=0xcb283d, cranberry=0x92203a, pine=0x23704a, leafC=0x54a234, toffee=0xd8863b,
  blue=0x18427b, pink=0xfc88ad, cream=0xfff7df, icing=0xfffafa;
function face(m,z,r=.054) {
  for(const d of sides) {
    eye(m,.119*d,.028,z,r);
    cheek(m,.167*d,-.039,z-.027,r*.743);
  }
  m.ellipsoid(0,-.052,z+.021,.053,.048,.016,dark,7,4);
  bead(m,0,-.074,z+.026,.025,red);
}
function bow(m,x,y,z,c=red) {
  for(const d of sides) {
    m.group(x+.084*d,y,z,0,()=>{
      m.ellipsoid(0,0,0,.103,.067,.049,c,7,4);
      m.tri([0,0,0],[-.041,-.148,.013],[d*.081,-.119,.001],c);
    },1,0,d*.332);
  }
  bead(m,x,y,z+.017,.059,gold);
}
function santa(m,y,z,r) {
  m.group(0,y,z,0,()=>{
    m.sweep([[0,0,0,.246,red],[0,.113,-.063,.176,red],[-.087,.173,-.119,.111,cranberry],
      [-.242,.186,-.126,.052,red],[-.324,.102,-.078,.02,red]],10);
    for(let i=0;i<11;i++) bead(m,.237*Math.sin(.571*i),0,.236*Math.cos(.571*i),.084,icing);
    bead(m,-.343,.083,-.031,.104,icing);
  },r);
}
function berries(m,x,y,z) {
  for(const d of sides) leaf(m,x,y,z,d*1.481,.192,pine,.51,.461);
  for(let i=-1;i<2;i++) bead(m,x+.062*i,y+.031*(1-i*i),z+.029,.049,i%2?red:cranberry);
}

function festiveFauna(m,p) {
  const {t,hit,step,key}=p;
  switch(key) {
    case 'parade_crumb': {
      mammal(m,{...p,key:'biscuit_rat',c:0xc67431,k:pearl});
      for(let j=0;j<3;j++) bead(m,0,.143+j*.051,.341,.033,j%2?red:icing);
      for(let j=0;j<9;j++) bead(m,-.304,.213+j*.068,-.337,.045,j%2?red:cream);
      m.sweep([[-.302,.753,-.337,.044,red],[-.226,.824,-.341,.052,cream],[-.111,.818,-.338,.046,red],[-.069,.739,-.321,.043,cream]],7);
      break;
    }
    case 'parade_truffle':
      boar(m,{...p,furColour:0x71352f,maneColour:0xffcfaa});
      for(let j=0;j<6;j++) bead(m,-.192+.076*j,.802,-.173,.053,cream);
      break;
    case 'parade_holly':
      prowler(m,{...p,key:'holly_fox',c:0xf1873b,k:pearl});
      berries(m,0,.312,.402+.111*hit);
      break;
    case 'parade_waffle':
      bat(m,{...p,c:0x9b5280,k:toffee});
      badge(m,0,.911+.061*Math.sin(t*8)-hit*.23,.217,.088,gold,5);
      break;
    case 'parade_wreath':
      avian(m,{...p,c:0x8c744a,k:pearl,key:'wreath_owl'});
      for(let j=0;j<13;j++) {
        const x=.369*Math.sin(j*.483),y=.481+.364*Math.cos(j*.483);
        m.ellipsoid(x,y,.182,.099,.124,.093,j%2?pine:leafC,7,4);
        leaf(m,x,y,.22,1.5*Math.sin(j*.483),.158,j%2?0x54a32f:0x2c8245,Math.cos(j*.483),.434);
        if(j%3===0)bead(m,x,y,.287,.034,red);
      }
      berries(m,-.126,.829,.242);
      bow(m,0,.149,.276);
      break;
    case 'parade_jelly':
      pasture(m,{...p,key:'jelly_deer',c:0xea4057,k:0xfc9298});
      for(const d of sides) for(let j=-1;j<=1;j++)bead(m,.205*d,.524,j*.11-.093,.035,pearl);
      break;
    case 'parade_tinsel':
      snake(m,{...p,key:'tinsel',c:0xd39524,k:pearl});
      for(let i=0;i<21;i++) {
        const a=.2992*i,x=.313*Math.sin(a),z=.323*Math.cos(a)-.079;
        m.frustum(x,.232,z,.087,.009,.151,i%2?gold:toffee,5);
      }
      bow(m,.13*Math.sin(t*3),.607-hit*.258,.333+hit*.307);
      break;
    case 'parade_bauble':
      shellback(m,{...p,key:'sampan_fiddler',c:0xe45b2a});
      m.ellipsoid(0,.495,-.127,.338,.31,.33,cranberry,11,7);
      for(let j=-1;j<=1;j++) badge(m,.18*j,.68,-.093+.202*Math.cos(j),.077,gold,5);
      loop(m,0,.809,-.129,.081,.078,.025,gold,9);
      break;
    case 'parade_globe':
      terrapin(m,{...p,key:'snow_turtle',c:0x62a294});
      m.ellipsoid(0,.573,-.064,.31,.323,.312,0x4792c1,12,7);
      m.frustum(0,.406,0,.338,.321,.071,gold,12);
      m.box(.043,.608,.195,.208,.146,.091,red);
      m.frustum(.043,.716,.195,.198,0,.149,icing,4);
      m.box(.032,.603,.249,.063,.071,.036,gold);
      for(let j=0;j<5;j++) bead(m,-.232+.041*j,.633+j*.034,.171,.021,icing);
      berries(m,0,.453,.262);
      santa(m,.419,.524,.571);
      break;
    case 'parade_lantern':
      jelly(m,{...p,c:0xda4331,k:gold});
      loop(m,0,1.134+.073*Math.sin(t*4)-.194*hit,-.031,.06,.074,.021,gold,10);
      break;
    case 'parade_choir':
      spectre(m,{...p,key:'violet_whisper'});
      santa(m,.943+.07*Math.sin(t*3),.091,.99);
      for(const d of sides) m.group(d*.111,.492,.28+hit*.225,-.37*d,()=>{
        m.block(0,0,0,.213,.239,.052,pine,.017);
        badge(m,0,0,.034,.079,gold);
      });
      break;
    case 'parade_comet':
      drake(m,{...p,key:'moonwake_drake',c:0x52c8d6,k:ice});
      badge(m,0,.979-.069*Math.sin(t*6.2)-.147*hit,.518+.166*hit,.101,gold,5);
      break;
    case 'parade_dancer':
      groveMammal(m,{...p,key:'squirrel',c:0xd0844a,k:pearl});
      m.frustum(0,.207,0,.374,.167,.148,pink,15);
      m.frustum(0,.133,0,.377,.354,.037,cream,15);
      bow(m,.036,.773,.238+.201*hit,pink);
      break;
  }
}
const ice=0xcdf8ff;

function confections(m,p) {
  const {key,t,hit}=p;
  const c=key==='parade_mint'?0xf8d6a4:key==='parade_pandan'?0x8dbe35:0x186367;
  if (key==='parade_cocoa') {
    m.lathe([[0,0,0,c],[.043,.263,.264,c],[.139,.347,.347,c],[.399,.38,.38,gold],
      [.458,.391,.391,gold],[.458,.339,.339,0x5c2c29],[.416,0,0]],12,true);
    loop(m,-.387,.277,0,.141,.116,.037,gold,11);
    for(let i=0;i<6;i++)m.group(0,.231,.371,0,()=>{
      m.rod(0,0,0,0,.147,0,.012,gold,6);
      for(const d of sides)m.rod(0,.073,0,.036*d,.102,0,.011,gold,5);
    },1,0,i*1.0472);
    m.group(0,.603+.071*Math.sin(t*4),.048+.18*hit,0,()=>{
      m.ellipsoid(0,0,0,.26,.214,.232,0x904a31,10,6);
      m.ellipsoid(0,-.076,.081,.214,.145,.179,pearl,9,6);
      face(m,.218);
      for(const d of sides) {
        bead(m,.206*d,.115,-.043,.076,0x763f31);
        bead(m,.151*d,-.172,.224,.069,toffee);
      }
      m.block(-.142,-.167,.261,.116,.111,.093,cream);
    });
  } else if(key==='parade_mint') {
    m.ellipsoid(0,.15,.003,.304,.142,.519,c,10,5);
    m.ellipsoid(0,.279,.331,.208,.214,.211,c,10,6);
    for (const d of sides) {
      m.rod(.105*d,.391,.402,.126*d,.573,.432,.027,c);
      eye(m,.126*d,.572,.436,.059);
      m.group(.165*d,.476,-.109,0,()=>{
        const spiral=Array.from({length:29},(_,i)=>{
          const a=i*.356,r=i*.0083;
          return [d*.129,r*Math.sin(a),r*Math.cos(a),.026,cream];
        });
        m.curve(spiral,7);
        for(let j=0;j<13;j++) {
          const a=j*.483;
          m.ellipsoid(0,.196*Math.cos(a),.219*Math.sin(a),.095,.128,.128,j%2?red:cream,7,4);
        }
        m.ellipsoid(0,0,0,.139,.209,.203,cranberry,9,5);
      });
    }
  } else {
    for (let i=0;i<4;i++) m.block(0,.131+i*.129,0,.743,.145,.596,i%2?pearl:c,.043);
    m.ellipsoid(0,.617,0,.433,.106,.322,icing,11,6);
    for(let i=0;i<13;i++) {
      const a=i*.48332;
      m.ellipsoid(.339*Math.sin(a),.565,.253*Math.cos(a),.096,.084+.051*(i%2),.082,icing,8,5);
    }
    for(let j=-1;j<=1;j++) {
      m.frustum(j*.201,.783,0,.046,.043,.231,red,7);
      m.frustum(j*.201,.817,0,.047,.048,.045,pearl,7);
      m.ellipsoid(j*.201,.973+.026*Math.cos(t*9+j),0,.047,.089,.042,gold,7,4);
    }
    m.group(0,.351,0,0,()=>face(m,.313));
    for(const d of sides) bead(m,.346*d,.116,.241+hit*.183,.101,c);
  }
}
function couriers(m,p) {
  const {t,hit,key,step}=p;
  const bird=key==='parade_post',redcoat=key==='parade_drum';
  const drop=.061*Math.abs(step),c=bird?blue:redcoat?red:cream;
  for(const d of sides) {
    m.ellipsoid(.139*d,.077+.121*Math.max(0,d*step),.099+d*step*.138,.108,.07,.138,redcoat?dark:gold,8,4);
    m.ellipsoid(.244*d,.382+step*d*.071,.041+hit*.167,.106,.166,.124,c,8,5);
  }
  m.group(0,.592+drop,.116*hit,0,()=>{
    m.ellipsoid(0,-.199,0,.257,.283,.217,c,10,6);
    m.ellipsoid(0,0,.034,.27,.253,.226,bird?blue:cream,10,6);
    if (bird) m.ellipsoid(0,-.046,.127,.227,.192,.142,pearl,9,5);
    face(m,.238);
    if(!redcoat) m.ellipsoid(0,-.042,.266,.083,.043,.066,gold,8,5);
    if (bird) {
      m.block(-.219,-.266,.169,.216,.186,.157,0x874122,.047);
      m.block(-.219,-.21,.218,.207,.076,.097,toffee,.031);
      bead(m,-.217,-.239,.267,.021,gold);
      m.ellipsoid(0,.167,0,.312,.127,.251,blue,11,6);
      m.ellipsoid(0,.139,.204,.282,.039,.157,0x182839,8,5);
      badge(m,0,.208,.237,.068,gold);
      m.rod(-.201,-.331,.15,.173,-.164,.102,.036,0x794225);
      m.block(.208,-.241,.247,.226,.138,.034,cream,.013);
      m.rod(.099,-.169,.269,.203,-.246,.269,.009,toffee);
      m.rod(.31,-.169,.269,.203,-.246,.269,.009,toffee);
      bead(m,.207,-.245,.271,.026,red);
    } else if(redcoat) {
      m.frustum(0,.266,0,.236,.266,.248,red,10);
      m.frustum(0,.162,0,.268,.263,.041,gold,10);
      m.frustum(0,.388,0,.271,.269,.041,gold,10);
      badge(m,0,.277,.262,.087,gold);
      m.frustum(0,-.338,.282,.217,.224,.211,red,10);
      m.frustum(0,-.225,.282,.237,.231,.036,gold,10);
      for(let i=0;i<12;i++){
        const a=.5236*i,b=.5236*(i+1),s=i%2?-.078:.078;
        m.rod(.216*Math.sin(a),-.341-s,.282+.216*Math.cos(a),
          .216*Math.sin(b),-.341+s,.282+.216*Math.cos(b),.012,gold,5);
      }
      m.frustum(0,-.196,.282,.217,.211,.012,pearl,10);
      for(const d of sides) {
        const y=-.078+.091*d*Math.sin(t*6)-hit*.111;
        m.rod(.273*d,-.231,.196,.119*d,y,.374,.017,toffee,6);
        bead(m,.119*d,y,.374,.035,gold);
      }
    } else {
      m.frustum(0,.172,0,.284,.173,.206,red,12);
      m.frustum(0,.137,0,.291,.286,.071,blue,12);
      bead(m,-.041,.313,-.046,.112,cream);
    }
  },1,.107*hit);
}
function toys(m,p) {
  const {t,step,hit,key}=p;
  if(key==='parade_kite') {
    const h=.651+.089*Math.sin(t*5)-hit*.061;
    m.sweep([[0,h,0,.026,red],[-.194,.427,-.082,.024,red],[-.136,.249,-.24,.023,red],[-.283,.059,-.398,.012,red]],6);
    bow(m,-.203,.227,-.255,pine);
    m.group(0,h,.061+hit*.221,0,()=>{
      badge(m,0,0,0,.542,red,5);
      badge(m,0,0,.041,.441,gold,5);
      face(m,.146,.043);
    },1,-.341,.24*Math.cos(t*4));
    return;
  }
  if(key==='parade_parcel') {
    for (const d of sides) {
      m.ellipsoid(.192*d,.099+d*.074*step,.071+.134*d*step,.117,.097,.149,red,7,4);
      m.frustum(.192*d,.164+d*.074*step,.054+.134*d*step,.095,.099,.071,cream,8);
    }
    m.group(0,.419+Math.abs(step)*.054,hit*.183,0,()=>{
      m.block(0,0,0,.628,.474,.519,red,.061);
      m.block(0,.204,0,.697,.137,.564,cranberry,.026);
      m.box(0,.012,0,.093,.538,.569,gold);
      m.box(0,.014,0,.699,.54,.085,gold);
      for (const d of sides) loop(m,.109*d,.345,0,.133,.088,.046,gold,10);
      face(m,.274);
    },1,.334*hit,.126*step);
    return;
  }
  if (key==='parade_rocker') {
    m.group(0,.169,0,0,()=>{
      for(const d of sides) m.sweep([[-.632,.137,.173*d,.031,gold],[-.519,-.002,.173*d,.048,red],
        [0,-.096,.173*d,.059,red],[.519,-.002,.173*d,.051,gold],[.63,.126,.173*d,.044,red]],7);
      m.group(0,0,0,.99,()=>{
        m.ellipsoid(0,.379,0,.194,.174,.343,cream,10,6);
        for(const d of sides) for(const j of sides) m.rod(.116*d,.351,.191*j,.178*d,.009,.322*j,.055,pearl,7);
        m.block(0,.482,.007,.396,.133,.213,blue);
        m.rod(0,.371,.188,0,.693,.279,.118,pearl);
        m.ellipsoid(0,.721,.37,.147,.146,.256,cream,9,5);
        for(const d of sides) {
          eye(m,.122*d,.738,.446,.033);
          m.frustum(.082*d,.845,.217,.053,.005,.184,pearl,6);
        }
        for(let j=0;j<5;j++) bead(m,0,.719-.062*j,.128-.034*j,.076,toffee);
        m.sweep([[0,.388,-.226,.093,toffee],[-.049,.426,-.411,.081,toffee],[0,.321,-.529,.057,toffee],[0,.337,-.635,.013,toffee]],7);
      });
    },1,0,.203*Math.sin(t*4)-hit*.14);
    return;
  }
  const train=key==='parade_train', y=train?.306:.316+.087*Math.sin(t*5);
  m.group(0,y,hit*.291,0,()=>{
    m.block(0,.064,0,.462,.292,.883,red,.073);
    if(train) {
      for(const d of sides) {
        m.group(.238*d,-.127,.017,1.571,()=>{
          for(let i=-1;i<=1;i++)m.group(i*.276,0,0,0,()=>{
            m.ellipsoid(0,0,0,.141,.141,.061,dark,9,5);
            m.rod(-.112,0,.056,.11,0,.056,.016,red);
            bead(m,0,0,.063,.047,gold);
          },1,0,t*5*d);
        });
      }
      m.block(0,.341,-.251,.42,.426,.273,pine);
      m.group(0,.192,.12,0,()=>{
        m.frustum(0,0,0,.185,.19,.568,cranberry,12);
        for(const u of sides)m.frustum(0,.161*u,0,.201,.201,.039,gold,12);
      },1,1.571);
      for(const d of sides)m.block(.127*d,.376,-.113,.125,.166,.046,0x96c8de);
      m.block(0,.554,-.252,.493,.091,.341,gold);
      m.frustum(0,.384,.241,.069,.107,.317,red,8);
      m.frustum(0,.547,.241,.137,.146,.051,gold,8);
      for(let i=0;i<3;i++) bead(m,0,.602+.074*i,.226-.066*i,.041+.019*i,pearl);
    } else {
      for(const d of sides)m.group(.171*d,.184,.06,0,()=>{
        for(let i=0;i<5;i++) {
          const r=.124+.059*i;
          m.curve([[0,0,0,.046,cream],[d*.152,.029,-.061*i,.05,pearl],
            [d*r,.109,-.069*i,.036,0xffdfcb],[d*(r+.061),.18-.022*i,-.095*i,.004]],7);
        }
      },1,0,d*(.414+.391*Math.sin(t*8)));
      m.box(0,.313,-.164,.314,.273,.281,pine);
      m.box(0,.327,-.164,.054,.312,.293,gold);
      bow(m,0,.446,-.022);
      for(const d of sides) m.sweep([[.188*d,-.164,-.395,.035,gold],[.188*d,-.167,.371,.038,gold],
        [.188*d,-.111,.496,.036,gold],[.188*d,-.034,.428,.021,gold]],6);
    }
    m.group(0,.093,.403,0,()=>{
      m.ellipsoid(0,0,0,.226,.224,.109,gold,10,6);
      face(m,.096,.043);
    });
    if(train) berries(m,0,-.053,.516);
  });
}
export function parade(m,p) {
  if(/cocoa|mint|pandan/.test(p.key)) return confections(m,p);
  if(/_post|_drum|_puff/.test(p.key)) return couriers(m,p);
  if(/_rocker|_kite|_sleigh|_train|_parcel/.test(p.key)) return toys(m,p);
  festiveFauna(m,p);
}
