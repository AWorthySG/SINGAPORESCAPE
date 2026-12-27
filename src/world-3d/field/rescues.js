import {wood,teak,cedar,jute,gold,ink,red,pearl,grape,jade,lime,slate,silver,sides,loop,badge,bench,shade} from './details.js';

import {fan,laptop,packed,notebooks} from './collection.js';

function box(m,x,y,z,w,h,d,c){
  m.block(x,y+h/2,z,w,h,d,c,.028);
  m.group(x,y,z,0,()=>packed(m,w,h,d,m.coarse===2));
  m.box(x,y+h+.005,z,w*.159,.011,d+.008,jute);
  m.box(x,y+h*.84,z+d*.5,.162*w,h*.327,.017,jute);
}
function wheel(m,x,y,z){
  m.rod(x-.036,y,z,x+.035,y,z,.073,ink,9);
  m.rod(x-.037,y,z,x+.038,y,z,.033,silver,9);
}
function chest(m,full){
  m.block(0,.377,-.041,.766,.687,.465,wood,.045);
  for(let j=0;j<3;j++){
    const y=.161+.207*j,z=full&&j===2?.271:.198;
    m.block(0,y,z,.712,.189,.091,j%2?0xa74b2b:0x9e3d2b);
    for(const d of sides)m.rod(.187*d,y,z,.187*d,y,z+.081,.029,gold,8);
  }
  m.box(0,.761,-.04,.836,.077,.531,cedar);
  if(full){
    m.frustum(-.086,.964,-.05,.194,.183,.298,pearl,12);
    m.ellipsoid(-.085,1.115,-.05,.204,.054,.188,pearl,10,4);
    badge(m,-.084,.974,.146,.076,red,6);
    for(let j=0;j<2;j++)m.group(.421+.086*j,.408,.1,0,()=>m.block(0,0,0,.107,.885,.136,j?cedar:wood),1,.147,-.166);
  }
}
function bulky(m,full,lod) {
  const x=-.171;
  for(const d of sides){
    for(const f of sides)m.frustum(x+d*.226,.144,.177*f,.032,.03,.264,teak,7);
    m.rod(x+.243*d,.247,.182,x+.243*d,.497,.189,.042,cedar);
    m.rod(x+.243*d,.48,-.201,x+.243*d,.487,.203,.052,wood);
  }
  m.block(x,.31,0,.52,.174,.431,0xb43f31,.067);
  m.ellipsoid(x,.38,0,.254,.067,.217,0xc95049,12,6);
  for(const d of sides)m.curve([[x+.247*d,.332,.191,.044,wood],[x+.263*d,.488,.216,.046,cedar],
    [x+.257*d,.538,.161,.031,wood],[x+.244*d,.472,-.213,.035,wood]],7);
  m.block(x,.568,-.168,.562,.59,.142,0xbc493b,.063);
  m.ellipsoid(x,.818,-.168,.274,.119,.084,cedar,9,4);
  m.group(x,.588,-.086,0,()=>loop(m,0,0,0,.227,.208,.017,jute,17));
  if(!lod)for(let i=-1;i<=1;i++)for(const d of sides)m.ellipsoid(x+.094*i,.591+.089*d,-.094,.017,.018,.013,gold,7,4);
  if(!full)return;
  if(!lod)for(let j=-1;j<=1;j++)badge(m,x+.146*j,.638,-.092,.067,0xffc56c,5);
  m.frustum(.289,.068,.173,.177,.132,.111,0x395e6f,9);
  m.frustum(.289,.346,.173,.034,.033,.56,slate,8);
  fan(m,.289,.704,.161,lod);
}
function moving(m,campus,full,lod){
  const c=campus?0x314783:red;
  for(const d of sides){
    for(const f of sides)wheel(m,d*.309,.072,f*.174);
    m.rod(.414*d,.18,-.224,.414*d,.653,-.224,.021,campus?ink:silver,6);
  }
  m.rod(-.414,.653,-.224,.414,.653,-.224,.034,ink);
  m.block(0,campus?.24:.171,0,.918,campus?.219:.071,.537,c,.047);
  if(campus){
    m.block(0,.567,-.223,.918,.493,.108,c,.047);
    m.block(0,.569,-.173,.807,.414,.034,0x44325f);
    loop(m,.021,.232,.277,.119,.041,.012,gold,9);
    if(full){
      for(let i=0;i<3;i++)m.block(-.179,.402+.094*i,.012,.397,.092,.338,[red,pearl,0x522769][i],.031);
      m.box(-.179,.557,.022,.431,.039,.38,ink);
      notebooks(m,-.184,.643,.033);
      m.rod(-.166,.561,.086,-.041,.478,.177,.012,gold,5);
      m.rod(.238,.417,-.131,.238,.417,.199,.121,0x448a58,10);
      if(!lod)loop(m,.238,.417,.203,.068,.068,.012,lime,10);
    }
  }else if(full){
    box(m,-.189,.216,.037,.437,.264,.346,0xb67841);
    box(m,.22,.216,.03,.357,.421,.321,0xcc8448);
    for(let j=0;j<2;j++)m.block(.214,.682+j*.089,.031,.339,.096,.303,j?grape:0xbc6bbf);
    m.frustum(-.212,.579,.054,.118,.087,.193,jade,8);
    m.frustum(-.212,.746,.054,.174,.101,.156,gold,9);
  }
}
function reuse(m,id,full){
  const waste=id==='tuas_waste_depot';
  const c=waste?0xe1a02e:0x438941;
  m.block(0,.262,0,.881,.412,.481,c,.04);
  m.box(0,.477,0,.929,.074,.554,shade(c,1.243));
  m.box(0,.516,0,.776,.014,.391,teak);
  if(m.coarse!==2)for(const d of sides)for(let j=-2;j<=2;j++){
    m.block(.451*d,.262,.094*j,.021,.391,.024,shade(c,1.208),.006);
    if(Math.abs(j)===2)m.box(.352*d,.284,.125*j,.031,.397,.027,shade(c,1.31));
  }
  if(waste){
    for(let j=-2;j<=2;j++)m.rod(.139*j-.067,.111,.244,.139*j+.067,.351,.244,.029,ink,4);
  }else {
    for(let j=0;j<3;j++)m.group(0,.254,.242,0,()=>{
      m.rod(-.097,.064,0,.076,.064,0,.017,pearl);
      m.tri([.034,.114,0],[.124,.069,0],[.043,.019,0],pearl);
    },1,0,2.094*j);
  }
  if(!full)return;
  for(let i=-1;i<=1;i++)m.group(i*.217,.631,0,0,()=>{
    if(waste){
      m.frustum(0,0,0,.093,.091,.371,silver,9);
      m.frustum(0,.189,0,.067,.069,.019,ink,9);
    }else {
      m.box(0,0,0,.193,.37,.186,i%2?wood:cedar);
      m.box(0,.06,.101,.144,.179,.026,teak);
    }
  },1,-.231,i*-.293);
  if(waste)loop(m,-.104,.519,.145,.149,.144,.051,slate,11);
}
function repair(m,full){
  bench(m,0,.483,0,.983,.556,wood);
  m.box(0,.133,0,.811,.069,.45,cedar);
  if(!full)return;
  laptop(m);
  m.block(.249,.666,-.064,.302,.244,.227,red);
  loop(m,.254,.783,-.037,.077,.048,.019,teak,8);
  m.box(.243,.666,.052,.091,.08,.021,gold);
  m.block(-.107,.253,0,.428,.201,.317,slate);
  for(let i=0;i<3;i++){
    m.rod(.107+i*.083,.117,.251,.107+i*.083,.38,.251,.018,silver,6);
    m.rod(.107+i*.083,.295,.251,.107+i*.083,.422,.251,.033,i%2?red:cedar,6);
  }
}
function tied(m,full){
  for(const d of sides)for(const f of sides)m.frustum(.354*d,.169,f*.17,.071,.071,.324,wood,8);
  for(let i=0;i<(full?4:1);i++) {
    m.block(0,.234+.127*i,0,.893,.124,.481,i%2?grape:cedar,.037);
  }
  if(full)for(const d of sides)m.box(.269*d,.431,0,.053,.539,.513,jute);
}
function pallets(m,full){
  for(let i=0;i<(full?4:1);i++){
    const y=.093+.162*i;
    for(let j=-1;j<=1;j++){
      m.box(.326*j,y-.028,0,.087,.116,.64,wood);
      m.box(0,y+.055,.209*j,1.03,.056,.189,(i+j)%2?cedar:0xe49546);
    }
  }
  if(full)for(const d of sides)m.box(.229*d,.343,0,.044,.687,.679,jade);
}
export function furnitureFind(m,id,full,lod){
  if(id==='estate_giveaway')chest(m,full);
  else if(id==='hdb_bulky_corner')bulky(m,full,lod);
  else if(id==='campus_move_out'||id==='condo_move_out')moving(m,id==='campus_move_out',full,lod);
  else if(id==='semakau_reuse'||id==='tuas_waste_depot')reuse(m,id,full);
  else if(id==='semakau_salvage')tied(m,full);
  else if(id==='repair_corner')repair(m,full);
  else if(id==='tuas_pallets')pallets(m,full);
  else return false;
  return true;
}
