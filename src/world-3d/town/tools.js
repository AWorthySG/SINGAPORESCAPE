import { bead, badge, gold, gleam, ink, brass, leather, loop, pearl, silver, steel, sides, stroke } from '../../preview-3d/models/figure.js';
import { bristle, finish, surface } from '../../preview-3d/surfaces.js';
import { flower, leaves } from '../../preview-3d/models/headwear.js';
import {speciality} from './streetVendors.js';
import {brassKey} from './counter.js';
import { encounterProp } from './meeting.js';
import { keepsake } from './keepsakes.js';
import { guardWeapon,rope } from './guard.js';

const leaf=0x66b440,sky=0x2393c0,red=0xd63445,wood=0xc68647;
function trekkingPoles(m){
  for(const d of sides)m.group(.033*d,0,0,-.107*d,()=>{
    surface(m,finish.metal,()=>{
      m.rod(0,-.478,0,0,.251,0,.015,steel,7);
      m.frustum(0,-.443,0,.023,.029,.044,ink,8);
      for(const h of [-.181,.049]){
        m.frustum(0,h,0,.022,.022,.179,d>0?0xc86525:0x2173a9,8);
        m.frustum(0,h-.094,0,.022,.022,.026,silver,7);
      }
      m.frustum(0,-.326,0,.051,.038,.015,ink,8);
    });
    m.lathe([[.198,.017,.017,ink],[.218,.031,.03,ink],[.251,.033,.031,leather],
      [.322,.028,.029,wood],[.373,.034,.031,brass],[.393,.041,.039,ink],
      [.421,.036,.035,ink],[.437,0,0]],9,true);
    m.curve([[0,.416,.034,.009,ink],[d*.063,.374,.031,.012],[d*.081,.276,.024,.014],
      [d*.037,.257,.024,.011],[d*.01,.305,.029,.011]],6);
  },1,d*.052,-.125*d);
}

function broom(m){
  const count=m.coarse?7:14;
  for(let i=0;i<count;i++){
    const a=i*6.2832/count,x=Math.sin(a),z=Math.cos(a);
    m.sweep([[.036*x,-.246,.036*z,.013,brass],[.063*x,-.332,.046*z,.022,wood],
      [.099*x,-.409,.065*z,.026,i%2?0xcd8631:0xeaab4d],[.143*x,-.487+.017*z,.076*z,.019,i%2?gold:0xdead6b],
      [.153*x,-.499+.019*z,.081*z,.008]],5,true);
  }
  m.lathe([[-.457,.121,.067,0xc28125],[-.391,.089,.05,gold],
    [-.319,.063,.043,brass],[-.271,.042,.037,wood]],9,true);
  for(let i=0;i<3;i++){
    const r=.056+i*.006;
    m.frustum(0,-.273-.017*i,0,r+.005,r,.017,leather,9);
  }
}

export function tool(m,s) {
  if(s.trade==='lantern'){
    m.group(0,-.313,0,0,()=>keepsake(m,s));return;
  }
  if(encounterProp(m,s)||speciality(m,s)||keepsake(m,s))return;
  const {trade:k,cloth:c,trim}=s;
  const stick=(a,b,col=leather,r=.027)=>m.rod(0,a,0,0,b,0,r,col,7);
  if(k==='rope')return rope(m);
  if (k==='greeting'||k==='fists'||k==='salute'||k==='blessing') return;
  if (k==='sword'||k==='blade'||k==='spear') return guardWeapon(m,k);
  if (['stick','broom','rake','paddle','rod','pump'].includes(k)) {
    if(s.id==='life_hiker')return trekkingPoles(m);
    if(s.id==='rq_rajoo'){
      m.rod(0,-.475,0,0,.211,0,.023,leather,8);
      m.frustum(0,-.463,0,.026,.027,.042,ink,8);
      m.curve([[0,.19,0,.025,leather],[.009,.267,0,.032,wood],[.069,.279,0,.031],
        [.107,.244,0,.028,brass],[.098,.197,0,.018]],9);
      return;
    }
    stick(k==='broom'?-.354:-.464,k==='rod'?.771:.617,wood);
    if (k==='broom') {
      broom(m);
    } else if (k==='rake') {
      m.box(0,.579,0,.359,.04,.052,wood);
      for (let i=-2;i<=2;i++) m.rod(i*.077,.566,0,i*.082,.692,.047,.017,steel,5);
    } else if (k==='paddle') {
      m.ellipsoid(0,-.314,0,.108,.261,.034,wood,9,4);
      m.box(0,.608,0,.137,.043,.063,leather);
    } else if (k==='rod') {
      stroke(m,[[0,.771,0],[-.092,.828,0],[-.187,.733,0],[-.208,.217,0]],.008,ink,4);
      bead(m,-.208,.218,0,.042,red);
      m.frustum(-.209,.186,0,.019,.038,.038,pearl,7);
      m.rod(0,.162,.016,0,.162,.077,.049,steel,7);
    } else if (k==='pump') {
      m.frustum(0,-.286,0,.065,.064,.381,red,9);
      m.box(0,.168,0,.191,.062,.043,ink);
    } else m.ellipsoid(0,.56,0,.069,.102,.061,leather,7,4);
  } else if (['bell','staff','torch','lamp','lantern','spray'].includes(k)) {
    if(k!=='staff'&&k!=='bell')stick(-.107,.274,brass);
    if (k==='bell') {
      stick(-.149,.086);
      bead(m,0,.113,0,.042,brass);
      surface(m,finish.bronze,()=>m.lathe([[-.229,.108,.108,0x512325],[-.301,.128,.128,brass],
        [-.289,.148,.148,gold],[-.274,.149,.149,gleam],[-.263,.132,.132,brass],
        [-.218,.094,.094,gold],[-.154,.081,.081,gold],[-.117,.056,.056,gleam],[-.113,.026,.026,brass]],16,true));
      m.rod(0,-.172,0,0,-.289,.025,.012,brass);
      bead(m,0,-.303,.025,.037,leather);
    } else if (k==='staff') {
      surface(m,finish.wood,()=>m.lathe([[-.449,.021,.021,leather],[-.404,.037,.037,wood],
        [-.34,.034,.034,leather],[-.108,.029,.029,wood],[-.074,.042,.042,leather],
        [.088,.042,.042,wood],[.12,.036,.036,wood],[.219,.052,.052,leather],[.296,.061,.061]],12,true));
      surface(m,finish.crystal,()=>m.group(0,.434,0,0,()=>{
        m.lathe([[-.148,0,0,0x9bfeff],[-.136,.057,.057,0x63e8ff],
          [-.114,.092,.092,0x29b9f2],[-.068,.128,.128,0x177ac6],
          [0,.144,.144,0x173a91],[.061,.13,.13,0x1652a1],[.105,.103,.103,0x388fdb],
          [.134,.064,.064,0x66dbff],[.147,.029,.029,0x9efeff],[.149,0,0]],24,true,true);
        m.ellipsoid(-.051,.066,.117,.035,.023,.019,pearl,12,6);
        bead(m,-.091,.029,.109,.01,pearl);
        m.curve([[.043,-.101,.097,.008,0x9efaff],[.091,-.055,.103,.012],
          [.117,-.012,.086,.002]],7);
      }));
      surface(m,finish.metal,()=>{
        m.lathe([[.179,.043,.043,brass],[.208,.058,.058,gold],[.233,.056,.056,brass],
          [.252,.076,.076,gold],[.27,.079,.079,gleam],[.283,.069,.069,gold],
          [.32,.101,.101],[.326,.105,.105]],15,true);
        for(let j=0;j<5;j++)m.group(0,0,0,j*1.257,()=>{
          m.curve([[0,.242,.037,.022,brass],[-.024,.281,.074,.028,gold],
            [0,.331,.111,.019,gleam],[.033,.385,.14,.013,gold],[.014,.426,.143,.002]],7);
        });
        for(let j=0;j<3;j++){
          m.sweep(Array.from({length:14},(_,i)=>{
            const a=i*.281+2.094*j;return [.036*Math.sin(a),-.397+i*.022,.036*Math.cos(a),.006,gold];
          }),6);
        }
        for(const y of [-.426,-.109,.106,.178])m.frustum(0,y,0,.047,.047,.023,gold,14);
      });
    } else if (k==='spray') {
      m.frustum(0,.157,0,.102,.098,.241,gold,9);
      m.box(.031,.301,0,.124,.071,.063,red);
    } else {
      const x=k==='torch',a=x?.478:.211;
      if (x) stick(-.436,.493,wood,.042);
      m.ellipsoid(0,a,0,.154,.191,.15,k==='lantern'?red:x?0xa870fa:gold,10,6);
      for (const d of sides) m.frustum(0,a+.154*d,0,.126,.125,.056,brass,9);
      badge(m,0,a,.163,.094,gleam,5);
    }
  } else if (k==='spatula'||k==='trowel'||k==='hammer'||k==='ladle'||k==='wrench'||k==='skewers') {
    stick(-.153,.336,k==='wrench'?steel:wood,.036);
    if(s.id==='hawker'){
      m.block(0,.332,0,.173,.211,.056,brass,.024);
      for(const d of [-1,0,1])m.rod(d*.032,.272,.026,d*.033,.417,.026,.006,0xe4974f,5);
    }
    else if (k==='hammer') m.block(0,.346,0,.32,.135,.144,steel);
    else if (k==='ladle') m.ellipsoid(0,.361,0,.097,.116,.053,silver,9,5);
    else if (k==='skewers') {
      for (const d of sides) {
        m.rod(0,.057,0,d*.079,.434,0,.013,wood,5);
        for (let i=0;i<3;i++) bead(m,d*(.024+i*.018),.194+.077*i,0,.039,i===1?red:brass);
      }
    } else if (k==='wrench') {
      stroke(m,[[-.085,.419,0],[-.084,.341,0],[0,.299,0],[.084,.341,0],[.085,.419,0]],.041,silver,6);
    } else {
      m.block(0,.371,0,.187,.176,.026,silver,.01);
      if (k==='trowel') m.tri([-.092,.443,0],[0,.544,0],[.092,.443,0],steel);
      else for (let i=-1;i<=1;i++) m.box(i*.047,.379,.016,.019,.102,.011,ink);
    }
  } else if (k==='bag') {
    if(s.id==='shopkeeper'){
      loop(m,0,.014,0,.074,.098,.016,leather,10);
      m.group(0,-.054,0,0,()=>{
        m.block(0,-.052,0,.159,.24,.032,brass,.014);
        m.block(0,-.057,.012,.146,.219,.029,0xf6ac4e,.011);
        m.rod(-.052,-.088,.026,.047,-.088,.026,.008,leather,4);
        m.rod(-.05,-.047,.026,.037,-.047,.026,.008,brass,4);
        bead(m,0,.022,.024,.022,leather);
      },1,0,.286);
      return;
    }
    loop(m,0,.009,0,.084,.111,.019,leather,9);
    m.block(0,-.211,0,.331,.276,.198,wood,.044);
    m.block(0,-.137,.091,.316,.071,.046,leather,.013);
    badge(m,0,-.16,.126,.055,gold);
  } else if (k==='tape'||k==='beads') {
    const col=k==='tape'?gold:leather;
    for (let j=0;j<3;j++) loop(m,0,-.076,.035*j,.124,.198,.022,col,12);
    if (k==='beads') for (let i=0;i<9;i++) bead(m,.123*Math.cos(i*.698),-.076+.191*Math.sin(i*.698),.071,.036,brass);
    else m.box(.115,-.134,.097,.044,.236,.024,trim);
  } else if (k==='violin') {
    stick(-.348,.235,leather);
    for (const d of sides) m.ellipsoid(0,-.232+d*.09,0,.133,.139,.053,brass,9,5);
    m.box(0,-.031,.05,.054,.412,.016,ink);
    m.box(0,-.262,.065,.087,.026,.017,gleam);
    for(const d of sides){
      m.rod(d*.014,-.343,.074,d*.014,.173,.061,.005,pearl,4);
      m.rod(0,.116+d*.031,0,d*.075,.11+d*.031,0,.017,ink,6);
      m.ellipsoid(.067*d,-.229,.048,.013,.043,.012,leather,6,4);
    }
  } else if (k==='telescope'||k==='lens') {
    if (k==='lens') {
      stick(-.071,.204);
      loop(m,0,.326,0,.129,.13,.027,gold,12);
      m.ellipsoid(0,.326,0,.133,.13,.019,sky,11,5);
      badge(m,-.026,.328,.037,.054,pearl);
    } else {
      if(s.id==='rq_lin'){
        for(const d of [-1,0,1]) m.rod(0,.044,.017,.151*d,-.437,d?.081:-.168,.027,wood,6);
        m.rod(0,.063,-.315,0,.065,-.108,.057,leather,8);
      }
      m.rod(0,.07,-.186,.121,.181,.314,.082,brass);
      m.rod(.094,.156,.209,.15,.197,.384,.123,gold);
      m.rod(.15,.197,.389,.152,.198,.402,.101,sky);
    }
  } else if (k==='palette') {
    m.ellipsoid(0,.097,0,.198,.133,.031,wood,11,5);
    for (const [i,col] of [red,sky,leaf,gold,ink].entries()) bead(m,.134*Math.cos(i*1.257),.097+.083*Math.sin(i*1.257),.037,.029,col);
  } else if (k==='scroll') {
    m.frustum(0,.064,0,.073,.071,.409,pearl,10);
    m.frustum(0,.06,0,.076,.077,.068,red,10);
    loop(m,0,.271,0,.044,.027,.013,brass);
  } else if(k==='key')return brassKey(m);
  else if (k==='whistle'||k==='medal') {
    stick(-.088,.197,gold);
    loop(m,0,.233,0,.078,.078,.03,gold,12);
    badge(m,0,.233,.036,.087,red,5);
  } else if(k==='fan'||s.id==='town_transit_mala'){
    for(let i=-3;i<4;i++)m.group(0,0,0,0,()=>{
      m.block(0,.181,0,.086,.264,.021,0xffe1a3,.007);
      m.rod(0,-.023,.011,0,.296,.014,.009,brass,5);
    },1,0,i*.199);
  } else if (k==='cards') {
    for (let i=-2;i<=2;i++) m.group(0,0,0,0,()=>{
      m.block(0,.138,0,.116,.218,.019,i%2?red:pearl,.008);
      badge(m,0,.197,.016,.029,k==='cards'?ink:gold);
    },1,-.12*i,i*.376);
  } else if (k==='seedling'||k==='coral') {
    m.frustum(0,.014,0,.063,.107,.132,brass,9);
    leaves(m,0,.09,0,1.19);
    if (k==='coral') flower(m,0,.23,.027,.084,red);
  } else if (k==='bow') {
    // Centre the grip on the palm and turn the bow out so the line
    // between the string notches is clear of the stave and the thumb.
    m.group(0,0,0,-1.03,()=>{
      surface(m,finish.wood,()=>{
        for(const d of sides)m.curve([
          [0,d*.059,0,.028,0x663428],[0,d*.111,.024,.033,0x804123],
          [0,d*.218,.013,.028,0xc5813b],[0,d*.349,-.062,.022,0xa96029],
          [0,d*.444,-.184,.016,0x623625],[0,d*.503,-.201,.014,brass],
          [0,d*.539,-.184,.005,0xffde9d]],m.coarse?6:9);
      });
      surface(m,finish.leather,()=>m.rod(0,-.11,0,0,.11,0,.033,leather,9));
      surface(m,finish.metal,()=>{
        for(const d of sides){
          m.rod(0,d*.087,.011,0,d*.111,.023,.037,gold,10);
          bead(m,0,.481*d,-.198,.021,brass);
        }
      });
      surface(m,bristle,()=>m.rod(0,-.481,-.198,0,.481,-.198,.0055,whiteThread,5));
    });
  } else if (k==='bird') {
    m.rod(-.115,.005,0,.138,.003,0,.029,wood,7);
    for (const d of sides){
      m.rod(.038*d,.082,0,.045*d,.012,.038,.017,brass,5);
      m.rod(.019*d,.115,-.064,.052*d,-.084,-.149,.031,sky,7);
    }
    m.ellipsoid(0,.142,0,.104,.14,.099,0xfa8c2a,10,6);
    for(const d of sides){
      m.group(.084*d,.113,-.021,.33*d,()=>{
        m.ellipsoid(0,0,0,.049,.139,.073,0x2164bd,8,5);
        m.ellipsoid(.007,.047,.019,.051,.073,.069,sky,9,5);
        m.rod(.006,.069,.068,.011,.028,.089,.018,gold,7);
      },1,.376);
    }
    m.ellipsoid(0,.259,0,.112,.116,.109,red,10,6);
    for (const d of sides) {
      bead(m,.059*d,.262,.079,.045,pearl);
      bead(m,.061*d,.266,.106,.021,ink);
    }
    m.curve([[0,.254,.09,.018,ink],[0,.232,.138,.047,gold],[0,.197,.157,.028,brass],[0,.172,.149,.006,ink]],7);
  } else {
    if(k==='jade'){
      loop(m,0,.122,0,.118,.129,.046,0x1dc681,14);
      m.rod(0,.25,0,0,.308,0,.017,gold,5);
      bead(m,0,.301,0,.039,red);
      return;
    }
    bead(m,0,.153,0,.126,c);
    badge(m,0,.158,.138,.065,gleam);
  }
}
const whiteThread=0xffe9a2;
