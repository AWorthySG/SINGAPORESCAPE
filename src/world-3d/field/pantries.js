import {inlay} from './sundries.js';
import {cedar,wood,teak,red,gold,jute,pink,jade,lime,pearl,loop,blossom,sides,badge,shade} from './details.js';

const jars={
  monsoon_bean_paste_pantry:[0xb22822,0x861f2b,'beans'],
  monsoon_caramel_pantry:[0x237343,0xb56519,'nut'],
  monsoon_chicory_pantry:[0x154a58,0x683525,'lime'],
  monsoon_starfruit_pantry:[0x127668,0xf3b321,'star'],
  noodle_pantry:[0x275780,0xffdea9,'cake']
};
function bottle(m,x,y,z,c,bottle=false){
  const h=bottle?.328:.223;
  m.frustum(x,y+h*.403,z,.108,.117,h*.821,c,10);
  m.frustum(x,y+h*.854,z,.117,.064,h*.134,shade(c,1.273),10);
  m.frustum(x,y+h*.956,z,.084,.086,.041,gold,10);
  if(bottle)m.ellipsoid(x,y+h+.069,z,.047,.053,.05,gold,7,4);
  m.ellipsoid(x-.059,y+h*.537,z+.091,.018,.039,.012,0xffeed9,6,3);
  m.frustum(x,y+.023,z,.114,.114,.022,shade(c,.689),10);
  m.frustum(x,y+h*.739,z,.116,.12,.014,jute,10);
}
function cabinet(m,id,full,lod){
  const [frame,c,kind]=jars[id];
  m.box(0,.41,-.193,.942,.792,.068,teak);
  for(const d of sides)m.box(.447*d,.417,0,.077,.834,.452,frame);
  for(let j=0;j<=2;j++)m.block(0,.058+j*.333,0,1,.08,.479,frame);
  m.ellipsoid(0,.779,0,.486,.159,.226,frame,12,5);
  for(const d of sides){
    m.frustum(.443*d,.457,.198,.031,.038,.769,shade(frame,1.249),8);
    m.frustum(.443*d,.09,.198,.051,.048,.057,gold,8);
    m.ellipsoid(.444*d,.824,.189,.046,.051,.047,gold,8,4);
    if(!lod)inlay(m,.209*d,.798,.228,.246);
  }
  for(let j=0;j<=2;j++)m.box(0,.064+j*.333,.239,.957,.016,.015,gold);
  blossom(m,0,.808,.239,.094,kind==='cake'?red:gold);
  if(!full)return;
  for(let j=0;j<2;j++)for(let i=-1;i<=1;i++){
    const x=i*.266,y=.106+.334*j;
    if(kind==='cake'&&j){
      for(let k=0;k<6;k++)m.ellipsoid(x,y+.043+.033*k,.071,.123,.036,.139,k%2?0xffd98c:pearl,8,4);
    }else bottle(m,x,y,.066,j?c:kind==='beans'?0xad5527:c);
    if(!lod) {
      if(kind==='star')badge(m,x,y+.113,.185,.081,0xfff177,5);
      else if(kind==='beans'||kind==='lime')for(let k=0;k<5;k++)m.ellipsoid(x+.059*Math.sin(k*2.4),y+.052+k*.026,.176,.023,.022,.016,j?shade(c,1.276):jute,6,3);
    }
  }
  if(kind==='lime'||kind==='nut'){
    const nut=kind==='nut';
    m.ellipsoid(-.146,.159,.306,.179,.152,.138,nut?wood:lime,9,5);
    m.ellipsoid(-.134,.198,.382,.147,.126,.083,nut?pearl:0xb8e752,9,5);
    if(!nut)for(let j=0;j<5;j++)m.rod(-.13,.196,.464,-.13+.121*Math.sin(j*1.257),.196+.11*Math.cos(j*1.257),.432,.008,pearl);
  }
}
function stores(m,id,full){
  if(id.includes('honeycomb')){
    for(let j=0;j<7;j++) {
      const a=j*1.047,r=j===0?0:.298,x=r*Math.sin(a),y=.443+r*Math.cos(a);
      m.rod(x,y,-.149,x,y,.133,.168,0xc0691d,6);
      m.rod(x,y,.122,x,y,.157,.133,full?gold:teak,6);
    }
    if(full)bottle(m,0,.012,.29,0xf8b72f,true);
  }else if(id.includes('malt')){
    m.ellipsoid(-.097,.358,0,.311,.332,.249,0xd0a257,11,6);
    m.frustum(-.093,.763,0,.147,.287,.231,jute,10);
    loop(m,-.137,.643,.106,.104,.066,.023,wood);
    if(full)bottle(m,.263,.048,.217,0xe49222,true);
  }else if(id.includes('sesame')){
    m.frustum(-.164,.337,0,.219,.249,.547,pearl,11);
    m.frustum(-.164,.652,0,.254,.136,.093,0x4567aa,11);
    blossom(m,-.161,.359,.246,.142,0x376ab4,pearl);
    if(full)for(let j=0;j<2;j++)bottle(m,.118+.218*j,.063,.159,gold,!!j);
  }else{
    const rose=id.includes('rosewater'),praline=id.includes('praline'),spice=id.includes('spice');
    const c=rose?0xee7c9a:praline?wood:spice?0xf78c29:0xd83d29;
    m.block(0,.176,0,.887,.329,.473,rose?pink:praline?0x9e2f1d:cedar,.043);
    m.box(0,.323,0,.916,.042,.497,jute);
    m.box(0,.347,0,.784,.023,.39,teak);
    if(praline)m.block(0,.536,-.204,.879,.379,.068,wood);
    if(!full)return;
    if(praline)for(let j=-2;j<=2;j++)m.ellipsoid(j*.136,.378+j%2*.037,.012,.087,.092,.087,gold,7,4);
    else for(let j=-1;j<=1;j++) {
      bottle(m,j*.237,.331,0,spice&&j?red:c,rose||!j);
      if(spice)loop(m,j*.237,.399,.101,.067,.079,.022,gold,9);
    }
    if(rose)blossom(m,.214,.212,.229,.153,red,pink,9);
    if(praline||(!spice&&!rose))bottle(m,.25,.053,.261,praline?0xb26a41:0xd23727,true);
  }
}
function basket(m,id,full,lod){
  m.block(0,.147,0,.922,.262,.549,0x247657);
  for(let j=-3;j<=3;j++)m.box(.124*j,.149,.272,.017,.253,.028,0x53ad87);
  m.box(0,.294,0,.944,.054,.581,0x12655b);
  if(!full)return;
  if(id==='surplus_breakfast'){
    for(const d of sides){
      bottle(m,.177*d,.319,-.126,0xffedd3,true);
      m.frustum(.221*d,.347,.124,.171,.17,.059,jute,12);
      m.frustum(.221*d,.41,.124,.16,.163,.069,red,12);
      m.ellipsoid(.221*d,.481,.124,.178,.087,.169,0xe9a64a,10,5);
    }
  }else if(id==='surplus_lunch'){
    for(let j=0;j<5;j++)m.frustum(-.147,.331+j*.058,0,.211,.217,.06,[0xe39527,0x642d22,lime,red,gold][j],13);
    m.ellipsoid(-.147,.619,0,.219,.131,.215,0xe9aa3e,11,5);
    m.frustum(.23,.44,-.024,.121,.151,.288,red,8);
    for(let j=0;j<7;j++)m.rod(.226+.079*Math.sin(j),.501,0,.218+.114*Math.sin(j),.753+.048*Math.sin(j*2.4),.077*Math.cos(j),.032,gold,5);
  }else{
    for(let j=-1;j<=1;j++)m.ellipsoid(j*.236,.406,.011,.154,.149,.103,0xe59324,9,5);
    for(let j=0;j<4;j++)m.block(.021,.341+j*.067,.211,.409,.062,.243,[jute,jade,0xffc074,jute][j]);
  }
}
export function pantry(m,id,full,lod){
  if(jars[id])cabinet(m,id,full,lod);
  else if(id.endsWith('_pantry')||id==='penang_spice_crate')stores(m,id,full);
  else if(['surplus_tray','surplus_breakfast','surplus_lunch'].includes(id))basket(m,id,full,lod);
  else if(id==='surplus_fruit_crate'){
    m.block(0,.178,0,.946,.327,.51,wood);
    for(let i=-1;i<=1;i++)m.box(0,.184+.101*i,.254,.959,.084,.051,cedar);
    m.box(0,.343,0,.824,.023,.408,teak);
    if(full){
      for(let j=0;j<6;j++)m.ellipsoid(.272*Math.sin(j*2.4),.408+.116*(j%2),.123*Math.cos(j*2.4),.164,.159,.135,j%2?lime:0xa3bd19,8,5);
      m.ellipsoid(.19,.112,.34,.179,.17,.122,lime,9,6);
      m.ellipsoid(.19,.163,.393,.153,.139,.105,0xe64b46,9,6);
    }
  }else return false;
  return true;
}
