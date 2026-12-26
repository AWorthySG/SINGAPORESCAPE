import {brass,gold,pearl,glass,sky,silver,slate,ink,red,jade,night,sides,tau,shade,loop,stroke,badge,bead,tone} from './materials.js';

function port(m,x,y,z,c,r,attic=false) {
  m.group(x,y,z,0,()=>{
    m.rod(0,0,-.018,0,0,.015,.213,ink,14);
    m.ellipsoid(0,0,.012,.189,.188,.058,0x379fbd,12,7);
    loop(m,0,0,.033,.208,.208,.026,c,16);
    loop(m,0,0,.044,.179,.179,.012,sky,16);
    if(attic)for(let j=0;j<8;j++)bead(m,.207*Math.sin(j*tau/8),.207*Math.cos(j*tau/8),.059,.015,brass);
    m.ellipsoid(-.081,.095,.076,.029,.046,.009,pearl,6,4);
    m.ellipsoid(-.119,.029,.076,.018,.018,.009,pearl,6,4);
  },r/.231);
}
function helm(m,c,obsidian){
  const hem=obsidian?0xf05a36:sky;
  m.lathe([[.012,.396,.349,brass],[.026,.449,.372,brass],[.096,.417,.369,c],[.142,.261,.269,c],
    [.246,.274,.286,hem],[.361,.374,.345,c],[.609,.372,.351,c],[.739,.309,.301,c],
    [.837,.149,.154,shade(c,1.27)],[.849,0,0,gold]],14);
  m.frustum(0,.215,0,.319,.309,.054,gold,14);
  port(m,0,.506,.344,gold,.259,true);
  for(const d of sides){
    m.group(d*.351,.526,0,d*Math.PI*.5,()=>port(m,0,0,0,brass,.176));
    m.rod(.123*d,.357,.434,.123*d,.652,.434,.011,brass,6);
    m.curve([[.256*d,.619,-.223,.044,brass],[.346*d,.777,-.347,.041],
      [.223*d,.84,-.393,.037,slate],[.103*d,.416,-.38,.037],[.103*d,.213,-.264,.041]]);
  }
  m.rod(0,.3,.436,0,.712,.436,.011,brass,6);
  badge(m,0,.793,.239,.083,pearl,6);
}
function mask(m,rebreather=false,c=0x226cb8){
  const y=rebreather?.679:.493;
  m.group(0,y,0,0,()=>{
    m.ellipsoid(0,-.032,.031,.401,.181,.13,ink,12,6);
    for(const d of sides){
      port(m,d*.19,0,.147,c,.179);
      m.block(d*.369,0,.029,.09,.142,.211,c);
      m.curve([[.381*d,.018,.024,.052,slate],[.413*d,.051,-.246,.054],[.27*d,.054,-.471,.048],[0,.059,-.514,.051]]);
    }
    m.sweep([[0,.065,.154,.019,ink],[0,-.135,.195,.073],[0,-.17,.171,.081]]);
  });
  if(rebreather){
    for(const d of sides){
      m.curve([[d*.239,y-.121,.108,.051,slate],[d*.423,y-.221,.124,.066],
        [d*.397,.132,.166,.066],[d*.213,.135,.269,.063],[0,.369,.249,.074]]);
      for(let j=0;j<4;j++)m.frustum(d*.422,.184+.045*j,.155,.074,.074,.022,j%2?ink:c);
    }
    m.rod(0,.349,.134,0,.349,.286,.14,night,10);
    m.rod(0,.349,.279,0,.349,.318,.12,c,10);
    loop(m,0,.349,.32,.09,.09,.012,brass);
    for(let j=-1;j<=1;j++)m.box(0,.349+j*.043,.327,.123,.024,.025,slate);
  }
}
function fins(m,c,carved){
  for(const d of sides)m.group(.183*d,.013,0,d*.409,()=>{
    m.ellipsoid(0,.743,0,.146,.256,.12,shade(c,.534),9,6);
    m.ellipsoid(0,.837,.069,.109,.146,.069,ink,9,5);
    loop(m,0,.832,.111,.106,.131,.014,c,12);
    m.ellipsoid(0,.598,.054,.118,.147,.101,c,8,5);
    for(const k of sides){
      const tip=[k*.172,0,-.061],middle=[0,carved?.13:.041,.027];
      m.quad([k*.113,.616,.071],[0,.552,.126],middle,tip,shade(c,k>0?1.099:.941));
      m.rod(k*.114,.616,.071,...tip,.022,shade(c,.733),5);
      m.rod(k*.057,.531,.108,k*.087,.139,.035,.011,carved?gold:pearl,5);
    }
    if(carved)badge(m,0,.59,.164,.076,pearl);
  },1,.288,-d*.127);
}
function suit(m,c,armoured) {
  const seam=armoured?gold:0x35c4d9,under=shade(c,.604);
  m.lathe([[.409,.142,.119,ink],[.538,.175,.138,under],[.64,.144,.123,under],[.856,.208,.157,c],
    [.941,.194,.12,c],[.959,.091,.105,ink],[1.039,.098,.097,slate],[1.032,0,0,night]],10);
  stroke(m,[[0,.955,.11],[0,.848,.168],[0,.557,.15]],.015,seam);
  m.frustum(0,.592,0,.178,.174,.069,night,11);
  m.block(0,.591,.174,.101,.057,.029,brass);
  for(const d of sides){
    m.sweep([[.081*d,.522,0,.111,under],[.127*d,.347,0,.103,c],[.134*d,.216,.03,.083],
      [.157*d,.117,.013,.083,under],[.157*d,.052,.013,.074,seam]],8);
    m.sweep([[.141*d,.894,0,.092,c],[.231*d,.868,0,.093],[.319*d,.669,.01,.081,under],
      [.377*d,.496,.042,.064],[.391*d,.461,.051,.063,seam]],8);
    m.rod(d*.181,.931,.069,d*.056,.793,.141,.022,seam,6);
    if(armoured){
      m.ellipsoid(.239*d,.885,0,.114,.082,.123,shade(c,1.412),7,4);
      m.ellipsoid(.131*d,.25,.093,.083,.087,.047,night,7,4);
      m.frustum(.137*d,.153,.013,.083,.098,.102,c);
    }
  }
}
function airTank(m){
  m.lathe([[.024,.159,.159,ink],[.074,.188,.188,ink],[.181,.183,.184,silver],[.683,.184,.184,silver],
    [.809,.131,.131,steelTone],[.831,.066,.066,steelTone],[.933,.061,.061,brass]],12);
  for(const d of sides){
    m.curve([[d*.099,.678,-.123,.047,slate],[d*.245,.684,-.295,.044],[d*.318,.343,-.215,.051],[d*.119,.256,-.079,.048]]);
    m.frustum(0,.439+d*.193,0,.19,.19,.063,ink,12);
    m.block(.164*d,.43,-.099,.067,.51,.083,jade);
  }
  m.rod(-.101,.888,0,.14,.888,0,.032,red);
  m.frustum(0,.963,0,.093,.094,.041,night,9);
  m.curve([[-.071,.909,0,.025,night],[-.294,.829,.014,.022],[-.296,.433,.143,.027],[-.121,.109,.188,.027],[.13,.208,.179,.034]]);
  badge(m,0,.453,.197,.106,0x387990,5);
}
const steelTone=0x688a9f;
export function diveGear(m,id){
  const c=tone(id,night);
  if(id.includes('helm'))helm(m,c,id.startsWith('obsidian'));
  else if(id.includes('rebreather'))mask(m,true,id==='rebreather'?red:c);
  else if(id.includes('suit'))suit(m,c,id!=='wetsuit');
  else if(id.includes('fins'))fins(m,id==='swim_fins'?gold:c,id!=='swim_fins');
  else if(id==='dive_mask')mask(m);
  else if(id==='air_tank')airTank(m);
  else {
    m.curve([[-.137,.979,-.121,.052,glass],[-.219,.596,-.049,.043],[-.217,.18,.079,.05],
      [.101,.117,.15,.047],[.18,.307,.114,.052,ink],[.289,.361,.111,.039]]);
    m.rod(-.139,.976,-.119,-.117,1.08,-.14,.065,red,8);
    m.rod(-.173,.789,-.08,-.18,.743,-.069,.074,gold,8);
    m.block(.291,.361,.112,.097,.082,.209,night);
    for(let i=0;i<5;i++)m.frustum(-.227,.267+.041*i,.038,.064,.064,.014,slate,8);
  }
}
