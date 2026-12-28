import {gold,brass,jute,cedar,wood,teak,red,pearl,ink,ocean,slate,jade,leaf,bead,blossom,loop,sides,shade} from './details.js';
import {surface,finish as F} from '../../preview-3d/surfaces.js';
import {piping} from '../../preview-3d/modelling.js';

// A few characteristic objects placed along the near edge of each table.
// Every set also reads from the street behind the shop.
export function inlay(m,x,y,z,w,c=gold) {
  for(const d of sides){
    m.curve([[x,y,z,.009,c],[x+d*w*.312,y+.026,z,.012,c],[x+d*w*.414,y+.009,z,.008,c],[x+d*w*.506,y+.031,z,.003,c]],4);
    bead(m,x+w*.329*d,y-.011,z,.014,c);
  }
}
export function trimBench(m,y,w,d){
  for(const k of sides){
    m.box(0,y-.031,k*d*.5,w,.038,.024,teak);
    m.box(0,y+.023,k*d*.5,w,.016,.026,jute);
    for(let j=0;j<3;j++){
      const x=(j-1)*.286*w;
      m.box(x,y-.083,d*.449*k,.224*w,.016,.011,teak);
    }
    for(const v of sides) {
      m.box(w*.392*v,.123,d*.365*k,.115,.042,.117,brass);
      m.box(w*.392*v,.362,d*.365*k,.113,.026,.117,cedar);
      bead(m,w*.445*v,y-.091,d*.449*k,.023,gold);
    }
  }
}
function kettle(m,x,y,z,coffee){
  const c=coffee?0xdb9a51:0xdda923,edge=coffee?0x6a302b:brass;
  m.group(x,y,z,0,()=>{
    m.lathe([[0,.094,.087,edge],[.021,.121,.114,c],[.164,.134,.126,c],[.216,.087,.091,edge],
      [.237,.104,.106,gold],[.269,.048,.056,c],[.27,0,0]],12,true);
    m.frustum(0,.048,0,.136,.134,.017,edge,12);
    m.frustum(0,.162,0,.137,.136,.021,jute,12);
    bead(m,0,.276,0,.033,edge);
    loop(m,0,.229,0,.14,.168,.021,edge,16);
    m.curve([[-.098,.083,.027,.046,edge],[-.152,.142,.032,.039,c],
      [-.166,.219,.028,.03,gold],[-.223,.234,.035,.037,c]],7);
    inlay(m,0,.104,.135,.158,teak);
  });
}
export function kopitiam(m,coffee,lod){
  for(let i=-1;i<=1;i++){
    const x=i*.301;
    surface(m,F.glaze,()=>m.frustum(x,1.018,-.159,.119,.117,.227,coffee?teak:shade(wood,.77),lod?10:18));
    surface(m,F.bronze,()=>{
      m.frustum(x,1.143,-.159,.124,.122,.038,gold,lod?10:21);
      if(!lod){
        m.frustum(x,1.163,-.159,.088,.068,.011,brass,18);
        m.ellipsoid(x,1.18,-.159,.027,.024,.027,gold,7,4);
      }
    });
    m.box(x,1.021,-.04,.152,.107,.026,coffee?0xf9b65c:0xffedb9);
    if(!lod)leaf(m,x-.037,1.007,-.024,1.441,.098,coffee?teak:jade,.443);
  }
  surface(m,coffee?F.metal:F.bronze,()=>coffee?kopiSock(m,lod):kettle(m,-.34,.591,.176,false));
  for(const d of sides){
    const x=.245+d*.131;
    surface(m,F.glaze,()=>{
      m.frustum(x,.602,.201,.136,.132,.03,pearl,lod?10:21);
      m.frustum(x,.701,.19,.098,.104,.017,coffee?red:jade,lod?10:21);
      if(coffee)piping(m,t=>[x+.082+.061*Math.sin(Math.PI*t),.67+.035*Math.cos(Math.PI*t),.2],10,.011,pearl);
      if(!lod){
        m.frustum(x,.614,.198,.134,.141,.012,coffee?red:jade,22);
        // A hand-painted pair of buds sits below the stripe on the cup.
        for(const d of sides){
          m.ellipsoid(x+.016*d,.667,.273,.019,.012,.006,jade,7,4);
          m.ellipsoid(x+.009*d,.677,.281,.011,.013,.006,coffee?red:gold,7,4);
        }
      }
    });
  }
  if(lod)return;
  if(!coffee)for(let i=0;i<7;i++)leaf(m,.396,1.147,-.143,i*.9,.177+(i%3)*.027,jade,.731+.072*i);
  for(let j=0;j<4;j++){
    m.ellipsoid(-.256+.062*j,.623,.307,.054,.026,.039,coffee?teak:jade,7,4);
    m.rod(-.273+.062*j,.641,.337,-.228+.062*j,.644,.309,.006,jute,4);
  }
}
export function press(m,lod){
  // Raw bamboo, stamp, deckle frame, wet fibre and bundles of drying paper.
  for(const d of sides){
    m.rod(.491*d,.66,-.214,.491*d,1.207,-.215,.041,0x927839,7);
    for(let j=0;j<4;j++)m.frustum(.491*d,.704+.142*j,-.215,.051,.05,.019,jute,7);
    if(!lod)for(let j=0;j<4;j++)leaf(m,.494*d,.824,-.226,d*(1.336+j*.23),.158+.029*j,jade,.864+j*.211);
  }
  for(let i=-1;i<=1;i++){
    m.block(.299*i,1.056,-.144,.061,.087,.051,gold,.009);
    if(!lod)for(let j=0;j<4;j++)m.box(.299*i,.764+j*.069,-.161,.202,.008,.006,0xffd892);
  }
  m.block(.382,.182,.287,.323,.351,.287,0x236896);
  m.box(.382,.322,.439,.322,.042,.032,gold);
  for(let i=0;i<7;i++)m.box(-.217,.043+.048*i,.314,.427,.043,.311,i%2?pearl:0xffdc9d);
  for(const d of sides)m.box(-.218+d*.118,.192,.314,.021,.336,.327,wood);
  m.box(0,.601,.069,.817,.034,.496,0x30819a);
  for(const d of sides){
    m.box(0,.638,.079+d*.239,.839,.062,.052,wood);
    m.box(d*.412,.642,.084,.059,.084,.508,cedar);
  }
}
export function sundries(m,t,lod) {
  if(lod)return;
  if(t==='herblore'){
    for(let i=0;i<6;i++)leaf(m,.201,.604,.179,1.031*i,.235,i%2?jade:0x72a131,.371);
    for(let i=-2;i<=2;i++)blossom(m,.147+i*.129,.656+.023*(i%2),.292,.089,i%2?0xffc434:0xa75dd4);
    m.frustum(-.349,.751,.016,.169,.181,.042,jute,9);
    m.ellipsoid(-.311,.767,.074,.091,.025,.086,jade,8,4);
  }else if(t==='restore'){
    inlay(m,-.218,.775,.232,.319,pearl);
    m.frustum(-.223,.661,-.023,.212,.221,.041,wood,10);
    for(let j=0;j<3;j++)m.rod(.193+.063*j,.644,-.121,.25+.067*j,.644,.122,.018,j?wood:gold,6);
    loop(m,.386,.387,.356,.082,.096,.022,brass,9);
  }else if(t==='tinker'){
    for(let i=0;i<3;i++){
      const x=-.273+.237*i;
      m.block(x,.292,.33,.204,.214,.188,slate,.018);
      m.box(x,.331,.428,.172,.043,.021,ink);
      bead(m,x,.296,.461,.033,pearl);
    }
    m.box(.361,.728,.179,.073,.073,.019,red);
    m.rod(.429,.705,.149,.429,.705,.219,.036,ink,8);
    m.rod(.428,.705,.209,.428,.705,.233,.021,gold,8);
  }
}

function kopiSock(m,lod){
  m.group(-.327,.596,.112,-.278,()=>{
    m.lathe([[0,.106,.106,ink],[.031,.131,.131,slate],[.244,.123,.123,0xaaaabd],
      [.258,.139,.139,0xe2ebea],[.277,.142,.142,slate],[.288,.127,.127,pearl],
      [.284,.104,.104,teak],[.262,0,0,teak]],15,true,true);
    m.curve([[-.071,.047,.036,.052,slate],[-.172,.109,.043,.045,0x9da8bd],
      [-.183,.218,.047,.032,slate],[-.227,.264,.053,.038,0xd0dde5]],7);
    loop(m,.14,.143,0,.072,.098,.018,ink,12);
    m.group(0,.334,0,-.416,()=>{
      surface(m,F.cloth,()=>m.lathe([[-.133,.029,.036,teak],[-.069,.062,.063,wood],
        [.043,.107,.098,0xd8b481],[.092,.121,.119,jute],
        [.109,.128,.124,pearl],[.111,.102,.101,0x6b3b29],[.082,0,0,teak]],14,true,true));
      if(!lod)surface(m,F.cloth,()=>{
        for(let i=0;i<13;i++){
          const a=i*Math.PI*2/13;
          piping(m,t=>[(.068+.052*t)*Math.sin(a+.087*t),-.051+.138*t,
            (.068+.049*t)*Math.cos(a+.087*t)],4,t=>.0037*t,0xd1ae78,3);
        }
      });
      m.rod(.087,.099,0,.211,.103,0,.014,slate,7);
      surface(m,F.wood,()=>m.rod(.206,.103,0,.365,.106,0,.023,wood,7));
    },1,.084,.276);
    if(!lod)for(const d of sides)m.rod(d*.097,.038,.084,d*.083,.233,.092,.007,pearl,4);
  });
}
