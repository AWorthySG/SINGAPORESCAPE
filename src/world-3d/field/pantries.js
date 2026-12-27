import {surface,finish as F} from '../../preview-3d/surfaces.js';
import {mix} from '../../preview-3d/carpentry.js';
import {rosette,leaf} from './details.js';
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
  const h=bottle?.323:.238;
  m.group(x,y,z,0,()=>{
    const dark=mix(c,teak,.346),bright=mix(c,pearl,.201);
    surface(m,F.glazing,()=>m.lathe([[0,.083,.083,dark],[.011,.103,.103,c],
      [.057*h,.114,.114,dark],[.196*h,.119,.119,c],[.63*h,.119,.119,c],
      [.748*h,.106,.106,bright],[.816*h,.072,.072,dark],[.897*h,.068,.068,bright]],14,true,true));
    surface(m,F.bronze,()=>m.lathe([[.837*h,.07,.07,teak],[.852*h,.087,.087,gold],
      [.951*h,.086,.086,0xd38829],[.979*h,.08,.08,jute],[h,0,0,gold]],13,true));
    if(bottle){
      m.frustum(0,h+.029,0,.029,.021,.061,wood,7);
      m.ellipsoid(0,h+.066,0,.044,.034,.045,gold,8,4);
    }
    m.ellipsoid(-.062,h*.457,.091,.014,.079,.015,0xffeed9,6,3);
    if(m.coarse!==2)for(const d of sides){
      const h0=h*(.42+.231*d);
      m.frustum(0,h0,0,.12,.119,.008,d>0?jute:dark,12);
    }
  });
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
      m.rod(x,y,.131,x,y,.142,.151,0xffc554,6);
      m.rod(x,y,.142,x,y,.153,.137,teak,6);
      if(full&&j%2===0)m.group(x,y-.096,.171,0,()=>bottle(m,0,0,0,0xfdb622),.769);
    }
    if(full){
      for(let i=0;i<7;i++){
        const a=i*1.047,r=i===0?0:.068;
        const x=.136+r*Math.sin(a),y=.148+r*Math.cos(a);
        m.rod(x,y,.133,x,y,.313,.044,gold,6);
        m.rod(x,y,.313,x,y,.319,.029,0xc46d09,6);
      }
    }
  }else if(id.includes('malt')){
    surface(m,F.cane,()=>m.group(-.093,0,0,0,()=>{
      m.lathe([[.009,.216,.183,wood],[.072,.313,.26,cedar],[.207,.338,.303,0xcc8948],
        [.478,.321,.291,0xd89f4c],[.624,.218,.213,wood],[.693,.234,.211,0xe9b674],
        [.714,.304,.261,jute],[.769,.303,.269,jute],[.786,.27,.226,cedar],[.747,0,0,0xc4762c]],15,true,true);
      if(full){
        m.ellipsoid(0,.764,0,.259,.131,.211,jute,12,6);
        for(let j=0;j<26;j++){
          const a=j*2.4,r=Math.sqrt(j/26);
          m.ellipsoid(.21*r*Math.sin(a),.897-.076*r*r,.171*r*Math.cos(a),.035,.023,.021,j%3?pearl:gold,5,3);
        }
      }
    }));
    loop(m,-.137,.643,.106,.104,.066,.023,wood);
    if(full)bottle(m,.263,.048,.217,0xe49222,true);
  }else if(id.includes('sesame')){
    m.group(-.164,0,0,0,()=>surface(m,F.glaze,()=>m.lathe([
      [.028,.167,.167,0x345f97],[.081,.201,.201,pearl],[.374,.241,.241,pearl],
      [.523,.227,.227,0x37549d],[.544,.227,.227,pearl],[.584,.181,.181,pearl],
      [.616,.172,.172,0x345f97],[.644,.201,.201,0x6082af],
      [.669,.157,.157,pearl],[.704,.051,.051,0x345f97],[.753,0,0,0x345f97]],17,true)));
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
  surface(m,F.cane,()=>{
    m.lathe([[.009,.396,.262,wood],[.074,.471,.32,cedar],[.203,.518,.362,jute],
      [.236,.512,.365,wood],[.253,.524,.366,cedar],[.274,.527,.372,jute],
      [.294,.523,.361,jute],[.292,.477,.32,wood],[.224,.45,.31,0x3c7623],[.221,0,0,jade]],18,true);
    if(!lod)for(let j=0;j<25;j++){
      const a=j*2.51327412+.235*j,x=Math.sin(a),z=Math.cos(a);
      m.sweep([[.429*x,.038,.29*z,.01,wood],[.517*x,.213,.364*z,.014,jute],
        [.522*x,.267,.371*z,.012,cedar],[.496*x,.299,.348*z,.012,jute]],4,true);
    }
  });
  if(!full)return;
  for(const d of sides)rosette(m,d*.21,.217,0,.298,jade,6,.237);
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
    for(let j=0;j<15;j++){
      const a=j*2.399,r=Math.sqrt(j/15);
      m.ellipsoid(-.147+.16*r*Math.sin(a),.749-.039*r*r,.151*r*Math.cos(a),.011,.008,.018,pearl,5,3);
    }
    m.frustum(.23,.44,-.024,.121,.151,.288,red,8);
    for(let j=0;j<7;j++)m.rod(.226+.079*Math.sin(j),.501,0,.218+.114*Math.sin(j),.753+.048*Math.sin(j*2.4),.077*Math.cos(j),.032,gold,5);
  }else{
    for(let j=-1;j<=1;j++)m.ellipsoid(j*.236,.406,.011,.154,.149,.103,0xe59324,9,5);
    for(let j=0;j<4;j++)m.block(.021,.313+j*.065,.169,.409,.064,.243,[0xe6924e,jade,0xeb6445,jute][j],.021);
    m.box(.021,.433,.293,.042,.264,.011,jade);
    m.box(.021,.562,.168,.042,.011,.247,jade);
    rosette(m,.021,.569,.166,.123,jade,4,.412);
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
      for(let j=0;j<4;j++)leaf(m,.2*Math.sin(j*2.4),.641,.101*Math.cos(j*2.4),j*2.4,.179,0x417f25,-.246);
      m.group(.146,.139,.333,.173,()=>{
        m.ellipsoid(0,0,0,.188,.169,.116,lime,11,6);
        m.ellipsoid(0,.003,.061,.171,.153,.09,0xffdf9b,11,6);
        for(let i=0;i<9;i++){
          const a=i*.698;
          m.group(.063*Math.sin(a),.057*Math.cos(a),.12,0,()=>{
            m.ellipsoid(0,.009,0,.037,.072,.029,i%2?0xe64136:0xf97163,7,4);
          },1,0,-a);
        }
      },1,-.527);
    }
  }else return false;
  return true;
}
