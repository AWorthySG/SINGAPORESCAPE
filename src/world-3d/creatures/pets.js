// A companion can be seen from any side. Give each one its old silhouette,
// including the tail, shell, wings, little working tools and nursery markings.
import { badge, bead, gleam, gold, ink, leather, loop, pearl, sides, smile, stroke } from '../../preview-3d/models/figure.js';
import { slipper } from '../../preview-3d/models/mascot.js';
import { mitten } from '../../preview-3d/models/hands.js';
import { surface,finish } from '../../preview-3d/surfaces.js';
import { animalTrim } from '../modelFinish.js';
import { primary, talons, mantle } from './primaries.js';
import { cheek, eye, shade, swoop } from './shapes.js';

const jade=0x379775, coral=0xe9494e, berry=0xff7789, clay=0xcc692e, sky=0x57ccdf, amber=0xffad32;
const coats=[null,0xf17da2,0x39bbbc,0x99c448,0xd4d7e6];
const palettes={
  cooking:0xffd138,kueh_making:0x91c463,fletching:0x44405a,music:0x3d3146,hawkering:0x4b526d,freeganism:0x34575d,
  farming:0xefac39,photography:0x2598b6,construction:0xd9683b,smithing:0xc17748,mining:0x9389a0,
  agility:0xa76031,parenting:0xd28752,archaeology:0xbd6c34,fishing:0xad612f,hunter:0xde8a3e,thieving:0xd68540,
  foraging:0xb59433,woodcutting:0xc36731,sailing:0xe1a349,pottery:0xe67829,diving:0xe3ad4d,
  crafting:0xeb7521,firemaking:0x655875,textile_arts:0xee8a39,tea_blending:0xaae451,kopi_brewing:0xc37d49,
  herblore:0xed536d,papermaking:pearl,
};

function eyes(m,r,w,z,cheeks=true) {
  for (const d of sides) {
    eye(m,d*w,0,z,r);
    if (cheeks) cheek(m,d*(w+r*.56),-r*1.1,z-r*.17,r*.83);
  }
}
function happy(m,z) {
  stroke(m,[[-.041,-.04,z],[-.012,-.064,z+.008],[.015,-.064,z+.008],[.04,-.04,z]],.011,ink);
}
function scarf(m,y,z,col=coral) {
  m.ellipsoid(0,y,z,.218,.048,.19,col,12,5);
  for (const d of sides) m.group(.052*d,y-.039,z+.18,0,()=>m.ellipsoid(0,0,0,.041,.091,.024,col,8,5),1,0,d*.67);
  bead(m,0,y,z+.203,.037,shade(col,1.34));
}
function hat(m,y,z,c,brim=.273) {
  m.frustum(0,y,z,brim,brim*.965,.027,c,18);
  m.frustum(0,y+.051,z,.165,.132,.117,c,14);
  m.frustum(0,y+.042,z,.171,.167,.035,leather,14);
  m.ellipsoid(0,y+.099,z,.135,.059,.135,c,12,5);
}
function goggles(m,y,z,c=0x529dee) {
  m.ellipsoid(0,y,z,.241,.061,.216,0x284269,10,5);
  for (const d of sides) {
    m.ellipsoid(d*.091,y,z+.182,.088,.076,.046,ink,10,5);
    m.ellipsoid(d*.091,y,z+.194,.078,.063,.047,c,10,5);
    loop(m,d*.091,y,z+.218,.077,.066,.012,gold,10);
    bead(m,d*.091-.024,y+.016,z+.231,.016,pearl);
  }
}
function feather(m,x,y,z,rot) {
  m.group(x,y,z,0,()=>{
    m.ellipsoid(0,.137,0,.063,.126,.03,pearl,8,5);
    m.rod(0,-.054,0,0,.207,.031,.013,clay);
    for (let i=0;i<3;i++) m.rod(0,.09+.047*i,.03,.05,.129+.039*i,.024,.007,clay,5);
  },1,0,rot);
}
function bird(m,{id,c,t,s}) {
  const chick=id==='cooking'||id==='kueh_making',scare=id==='farming',camera=id==='photography';
  const beak=chick||scare?.101:camera?.28:.164;
  for (const d of sides) {
    const foot=.033+Math.max(s*d,0)*.086,step=.026+d*s*.077;
    if(m.coarse)m.ellipsoid(.099*d,foot,step,.073,.05,.11,clay,9,5);
    else talons(m,d,.24,foot,step,clay,false);
    m.group(.181*d,.328,0,0,()=>{
      if(!m.coarse)m.group(0,.006,0,0,()=>{
        for(let j=0;j<=4;j++)primary(m,d,t*6,.284,shade(c,1.323),c,shade(c,.956),j*.25);
      },.706,.28,-d*1.436);
      m.ellipsoid(.015*d,-.018,-.02,.065,.126,.102,c,12,6);
    },1,.36,d*(.372+.29*Math.sin(t*6)));
  }
  m.ellipsoid(0,.252,0,.221,.211,.2,c,14);
  m.ellipsoid(0,.239,.082,.177,.143,.139,camera?pearl:shade(c,1.25),10,6);
  mantle(m,.252,.215,.213,.2,c,shade(c,1.069));
  for (let i=-1;i<=1;i++) m.group(i*.031,.193,-.126,-i*.296,()=>{
    const len=chick?.157:.278;
    m.lathe([[0,.026,.022,shade(c,.76)],[len*.61,.063,.024,c],[len*.91,.041,.016,shade(c,1.165)],
      [len,0,0]],10,true);
  },1,-1.211+Math.sin(t*4+i*.274)*.081);
  m.group(0,.483,.034,Math.sin(t*2.4)*.221,()=>{
    m.ellipsoid(0,0,0,.23,.19,.201,c,14);
    eyes(m,.038,.092,.182);
    m.ellipsoid(0,-.041,.196,.062,.042,beak,0xffac2e,8,5);
    m.ellipsoid(0,-.059,.205,.051,.021,beak*.831,0xd05d22,8,4);
    if (id==='cooking') {
      m.frustum(0,.172,0,.129,.142,.1,pearl);
      for (let i=-1;i<2;i++) m.ellipsoid(i*.115,.227-.036*Math.abs(i),0,.099,.086,.131,pearl,8,5);
    } else if (scare) {
      hat(m,.121,0,0xfbbc3d,.324);
      for (let i=0;i<8;i++) {
        const a=i*.785;
        m.rod(.123*Math.sin(a),.127,.074*Math.cos(a),.271*Math.sin(a),.03,.219*Math.cos(a),.042,gold,6);
      }
    } else if (id==='kueh_making') {
      for (let i=-1;i<=1;i++) bead(m,i*.064,.175,0,.071,shade(c,1.422));
      m.ellipsoid(.077,.234,0,.085,.021,.03,jade);
    } else {
      for (let i=0;i<3;i++) m.rod(.014*i,.116,-.036,.041*i,.206-i*.014,-.194,.035,shade(c,1.18));
    }
    if (id==='fletching') feather(m,.147,-.102,.242,-.717);
  },1,id==='music'?-.41:.013,s*.055);
  if (chick||scare) {
    scarf(m,.346,.016,scare||id==='cooking'?coral:pearl);
    if (scare) m.block(0,.224,.208,.084,.08,.012,0x5689be,.012);
  } else if (camera) {
    for (const d of sides) m.rod(.15*d,.372,.11,.088*d,.238,.242,.013,leather);
    m.block(0,.224,.231,.234,.156,.087,0x3a3142);
    m.rod(0,.224,.243,0,.224,.309,.067,0xd7d3bb);
    m.rod(0,.224,.293,0,.224,.326,.049,0x264366);
    bead(m,-.018,.236,.323,.012,sky);
  } else if (id==='music') {
    stroke(m,[[-.168,.282,.155],[0,.196,.225],[.154,.114,.144]],.036,berry);
    badge(m,0,.187,.24,.068,gold,5);
  } else if (id!=='fletching') {
    scarf(m,.33,0,id==='freeganism'?jade:coral);
    m.frustum(.161,.167,.182,.075,.097,.173,id==='freeganism'?0x67cd84:clay,10);
    m.frustum(.161,.239,.182,.1,.108,.031,pearl,10);
    for (let i=0;i<3;i++) bead(m,.127+.046*i,.272,.165+.021*(i%2),.039,amber);
    m.rod(.17,.233,.205,.214,.344,.253,.012,ink);
  }
}

// The patagium bows between a long front leg and a shorter back leg.
// Its trailing edge draws in and the wrist leads the glide.
function membrane(m,d,t,c,trim){
  const wrist=.49+.033*Math.sin(t*5.32),n=m.coarse?3:7;
  let edge;
  for(let i=0;i<=n;i++){
    const q=i/n,a=Math.sin(Math.PI*q),points=[];
    for(let j=0;j<=n;j++){
      const v=j/n,b=Math.sin(Math.PI*v);
      const x=(.062+(.327-.132*q)*v-.038*a*v)*d;
      const y=.43-.346*q+(wrist-.43-(wrist-.454)*q)*v+.063*a*b;
      const z=.124-.452*q-.101*v*(1-q)-.018*a;
      points.push([x,y,z]);
      if(edge&&j){
        const tone=j===n?0xf59968:j<3?0xf6b16d:0xffc699;
        m.tri(edge[j-1],points[j-1],edge[j],tone);
        m.tri(points[j-1],points[j],edge[j],tone);
      }
    }
    if(edge)m.rod(...edge[n],...points[n],.014,trim);
    edge=points;
  }
  m.curve([[.106*d,.414,0,.061,c],[.248*d,wrist-.038,.065,.045,c],[.39*d,wrist,.023,.041,c],
    [.413*d,wrist+.019,.056,.024,trim],[.42*d,wrist+.021,.073,.006]],9);
  m.curve([[.088*d,.157,-.18,.062,c],[.204*d,.111,-.244,.042,c],
    [.253*d,.11,-.331,.049,c],[.275*d,.119,-.381,.012,trim]],9);
}
function furry(m,{t,s,c,id}) {
  const loris=id==='agility'||id==='parenting',otter=id==='fishing',deer=id==='hunter';
  const scaly=id==='archaeology',glider=id==='woodcutting',cat=id==='foraging',thief=id==='thieving';
  const b=shade(c,.73);
  if (glider) {
    for (const d of sides) {
      membrane(m,d,t,c,b);
    }
  } else for (const d of sides) {
    const a=s*d;
    const shoe=loris?coral:deer?ink:b;
    const lift=.06*Math.max(0,a),z=-.044+.074*a;
    m.curve([[.114*d,.223,-.123,.074,b],[.157*d,.146+lift*.6,z-.052,.077,c],
      [.143*d,.086+lift,z-.017,.052,b],[.141*d,.057+lift,z,.038,shoe]],9);
    m.ellipsoid(.141*d,.062+lift,z,.071,.056,.09,shoe,10,6);
    if(!m.coarse&&!loris&&!deer)for(let j=-1;j<=1;j++)
      m.ellipsoid(.141*d+.039*j,.045+lift,z+.06-j*j*.01,.03,.032,.043,shade(b,1.149),9,5);
    if (loris) m.ellipsoid(.141*d,.038+.06*Math.max(0,a),-.039+.074*a,.074,.021,.093,pearl,8,4);
    const grip=.191+.02*a;
    m.curve([[.155*d,.313,.034,.063,b],[.192*d,.248+.024*a,.123,.061,c],
      [.148*d,grip+.014,.19,.044,c],[.124*d,grip,.23,.053,c]],9);
    if(!deer&&!loris&&!m.coarse)for(let j=-1;j<=1;j++)
      m.ellipsoid(.124*d+.03*j,grip-.014,.255-.014*j*d,.021,.036,.024,shade(c,1.174),8,5);
    if (deer||loris) {
      m.ellipsoid(.127*d,.142+.033*a,.202,.057,.104,.062,c,8,4);
      m.ellipsoid(.127*d,.055+.048*Math.max(0,a),.225,.063,.045,.071,shoe,8,4);
    }
  }
  m.ellipsoid(0,.25,-.04,.212,.216,.227,c,12);
  m.ellipsoid(0,.259,.058,.174,.188,.15,scaly?0xffc083:pearl,10,6);
  if (scaly) {
    for (let i=0;i<5;i++) for (let j=-2;j<=2;j++) {
      const a=j*.741,b=.067+i*.066;
      m.ellipsoid(.218*Math.sin(a),b,-.042-.213*Math.cos(a),.086,.066,.061,(i+j)%2?c:shade(c,1.29),8,4);
    }
  }
  if (!loris) {
    const path=deer?[[0,.238,-.22],[0,.317,-.291]]:[[0,.162,-.127],[-.104,.118,-.286],
      [-.258,.156,-.296],[-.337,.273,-.206],[-.306,.35+.042*Math.sin(t*6),-.163]];
    const r=otter?.079:cat||thief?.089:.067;
    const tufts=path.map(([x,y,z],i)=>[x,y,z,r*(1-.094*i),cat&&i%2?ink:deer?pearl:c]);
    tufts.push(deer?[.016,.346,-.312,.004,pearl]:[-.281+.021*Math.sin(t*5),.391+.051*Math.sin(t*6-.46),-.133,.004,cat?pearl:c]);
    m.curve(tufts,12);
  }
  m.group(0,.461,.112,Math.sin(t*1.82)*.132,()=>{
    m.ellipsoid(0,0,0,.249,.217,.216,c,14);
    for (const d of sides) {
      const h=deer?.199:.119;
      m.group(.158*d,h,0,0,()=>{
        m.ellipsoid(0,0,0,.086,deer?.151:.086,.052,b,8,5);
        m.ellipsoid(0,0,.018,.058,deer?.109:.061,.052,berry,8,5);
      },1,0,-d*.476);
      if (loris||cat) m.ellipsoid(.099*d,.018,.143,.108,.122,.072,loris?b:ink,10,5);
      if (thief) {
        m.ellipsoid(.084*d,0,.157,.132,.093,.082,ink,10,6);
        m.ellipsoid(.092*d,0,.18,.071,.062,.062,pearl,8,5);
      }
      if (cat||otter) for (const k of sides) m.rod(.078*d,-.06,.208,.217*d,-.052+k*.042,.241,.006,ink,4);
    }
    m.ellipsoid(0,-.079,.167,.106,.076,.072,pearl,10,6);
    eyes(m,loris?.064:.04,.099,thief?.236:loris||cat?.212:.2);
    m.ellipsoid(0,-.046,.245,.034,.023,.021,ink,8,4);
    stroke(m,[[-.033,-.084,.234],[0,-.099,.239],[.033,-.084,.234]],.008,ink);
    if (scaly) hat(m,.146,0,0xf1a955);
  },1,.053,.032*s);
  if (otter) {
    m.ellipsoid(.021,.228,.324,.144,.068,.051,sky);
    m.tri([-.104,.23,.319],[-.188,.305,.312],[-.188,.148,.312],0x378baf);
    eye(m,.084,.24,.367,.015);
  } else if (thief) {
    swoop(m,[[-.126,.31,.268],[-.067,.209,.287],[.076,.166,.282],[.168,.258,.256]],.053,gold);
  } else if (cat||scaly) {
    m.ellipsoid(0,.186,.274,.099,.13,.081,scaly?clay:gold,8,5);
    for (const d of sides) {
      m.rod(0,.223,.253,.112*d,.31,.217,.028,scaly?0xffc18c:jade);
      m.rod(-.068*d,.167,.334,.033*d,.222,.35,.008,leather);
    }
  } else if (id==='parenting') scarf(m,.29,.067,sky);
}

function turtle(m,{id,c,t,s}) {
  const dive=id==='diving',claypot=id==='pottery';
  for (const d of sides) for (const a of sides) {
    m.group(.17*d,.115,.173*a,0,()=>{
      m.ellipsoid(.063*d,0,0,claypot?.092:.16,.067,.093,c,9,5);
      bead(m,.118*d,.049,.021,.025,leather);
    },1,0,d*(.23+Math.sin(t*5+a)*.16+.19*s));
  }
  m.ellipsoid(0,.182,0,.275,.141,.301,0xffd590,12);
  const glaze=claypot?0xfa7743:0x934725;
  m.ellipsoid(0,.274,-.046,.279,.216,.309,glaze,14,7);
  m.ellipsoid(0,.209,-.031,.291,.054,.327,pearl,12,5);
  for (let i=0;i<7;i++) {
    const a=i*Math.PI*2/7;
    m.group(.208*Math.sin(a),.384,-.048+.228*Math.cos(a),a,()=>{
      m.frustum(0,0,0,.088,.095,.031,claypot?pearl:0xe38c39,6);
      m.frustum(0,.02,0,.067,.078,.017,glaze,6);
    },1,.747);
  }
  m.frustum(0,.491,-.029,.114,.094,.029,claypot?pearl:amber,12);
  if (claypot) {
    for (let i=0;i<12;i++) bead(m,i*.006*Math.sin(i*.61),.511,-.029+i*.006*Math.cos(i*.61),.013,glaze);
  }
  m.group(0,.321,.262,Math.sin(t*3.3)*.111,()=>{
    m.ellipsoid(0,0,0,.194,.178,.177,c,14,8);
    for (const d of sides) bead(m,.101*d,.089,.089,.038,leather);
    eyes(m,.037,.088,.149); happy(m,.17);
    if (dive) goggles(m,.116,0);
    if (!claypot) scarf(m,-.146,0,dive?coral:jade);
  });
  if (dive) for (let i=0;i<2;i++) {
    const a=(t*.972+.5*i)%1;
    m.ellipsoid(.164+.048*Math.sin(a*6),.484+.321*a,.286,.025,.026,.026,sky,7,4);
  }
}

function insects(m,{id,t,c,s}) {
  const fly=id==='firemaking',spool=id==='textile_arts';
  const b=shade(c,.76);
  const step=fly?Math.sin(t*6)*.042+.135:0;
  m.group(0,step,0,0,()=>{
    for (const d of sides) {
      for (let i=0;i<3;i++) {
        const k=(i%2?1:-1)*d*s;
        const z=-.197+.133*i;
        const foot=.023+.054*Math.max(0,k),tip=z+.051*k;
        m.sweep([[.076*d,.174,z,.03,c],[.145*d,.188+k*.046,z,.021,c],
          [.183*d,.141+k*.03,z+.022*k,.016,b],[.196*d,foot+.016,tip,.013,b],
          [.213*d,foot,tip+.016,.02,b],[.239*d,foot-.011,tip+.024,.004,b]],7,true);
        bead(m,.149*d,.183+k*.046,z,.024,shade(c,.93));
      }
      if (fly) m.group(.081*d,.302,-.091,-d*.322,()=>{
        for (let i=0;i<2;i++) m.ellipsoid(.162*d,.068*i,-.117*i,.185,.034,.079,i?0xc7b2ec:0xc1e6fa,8,5);
      },1,-.19,d*(.204+.545*Math.sin(t*18)));
    }
    m.ellipsoid(0,.244,-.184,.174,.142,.191,fly?0xffdc46:c,12);
    m.ellipsoid(0,.244,.012,.119,.115,.129,b,10,5);
    if (!spool&&!fly) {
      m.ellipsoid(0,.316,-.191,.184,.136,.186,0x74ae29,10);
      stroke(m,[[0,.342,-.375],[0,.444,-.232],[0,.459,-.144],[0,.388,-.031]],.016,0xd1df5a,6,true);
    }
    m.ellipsoid(0,.358,.176,.196,.186,.167,c,12);
    m.group(0,.354,.176,0,()=>{eyes(m,.041,.085,.15); happy(m,.164);});
    for (const d of sides) {
      const tip=[.193*d,.584+.026*Math.sin(t*3+d),.161];
      swoop(m,[[.057*d,.506,.197],[.116*d,.604,.171],tip],.02,b);
      bead(m,...tip,.039,fly?gold:c);
    }
    if (spool) m.group(.062,.153,.244,0,()=>{
      for (const d of sides) m.frustum(0,.099*d,0,.092,.092,.024,gold,10);
      for (let i=0;i<5;i++) m.frustum(0,-.06+i*.03,0,.074,.077,.033,i%2?coral:berry,10);
    },1,0,-.32);
  });
}

function workshop(m,{id,c,t,s}) {
  const rock=id==='mining',brick=id==='construction';
  for (const d of sides) {
    m.ellipsoid(.146*d,.067+.071*Math.max(s*d,0),s*d*.113,.092,.062,.111,shade(c,.69),8,5);
    m.ellipsoid(.226*d,.211-.039*d*s,.034,.075,.082,.101,shade(c,1.19),8,5);
  }
  if (brick) {
    for (let i=0;i<3;i++) {
      const w=i%2?.278:.136;
      m.block(-.207+w/2,.162+i*.127,0,w-.009,.117,.316,c);
      m.block(w/2,.162+i*.127,0,.405-w,.117,.316,shade(c,1.15));
    }
    hat(m,.464,0,gold);
    m.rod(.234,.201,.131,.292,.441,.204,.024,leather);
    m.tri([.232,.327,.172],[.368,.306,.177],[.331,.528,.201],0xd0e3ef);
  } else if (rock) {
    m.ellipsoid(0,.222,0,.246,.199,.221,c,8,5);
    for (let i=-1;i<2;i++) m.group(.101*i,.368-Math.abs(i)*.044,0,0,()=>{
      m.frustum(0,.071,0,.08,.088,.164,sky,5);
      m.frustum(0,.186,0,.088,0,.078,0xb6f4ff,5);
    },1,0,-i*.395);
    m.ellipsoid(-.161,.331,.104,.104,.055,.085,0x88aa49,8,4);
  } else {
    m.lathe([[.086,0,0,c],[.139,.165,.154,c],[.312,.194,.184,0xf3be78],[.48,.201,.182,c],
      [.495,.254,.211,0x762f1a],[.523,.245,.2,c],[.621,.149,.14,gold],[.628,0,0]],12);
    for (const d of sides) m.frustum(0,.214+d*.054,0,.188,.193,.031,c,12);
    bead(m,0,.648,0,.05,clay);
    m.group(.267,.205,.11,0,()=>{
      m.rod(0,-.09,0,0,.176,0,.026,leather);
      m.block(0,.165,0,.211,.122,.119,0x99aebe);
    },1,0,-.366+.144*Math.sin(t*4));
  }
  m.group(0,brick?.36:rock?.214:.39,0,0,()=>{
    eyes(m,.036,.087,brick?.165:rock?.197:.171);
    happy(m,brick?.171:rock?.214:.191);
  });
}

function keepsake(m,{c,id,t}) {
  if (id==='papermaking') {
    for (const d of sides) {
      const a=[.035*d,.222,.152],b=[.049*d,.092,-.073];
      const tip=[.39*d,.442+.056*Math.sin(t*8),-.046];
      m.tri(a,b,tip,pearl);
      m.tri(a,[.039*d,.245,-.364],b,0xffe3af);
      m.tri(a,[0,.521,.243],b,pearl);
      m.tri([0,.53,.243],[d*.042,.407,.271],[0,.423,.374],gold);
      for (let i=1;i<=3;i++) {
        const n=.24+i*.119;
        const u=a.map((v,k)=>v+n*(tip[k]-v)),v=b.map((v,k)=>v+n*(tip[k]-v));
        m.rod(...u,...v,.011,0x4379aa,5);
      }
      eye(m,d*.016,.433,.279,.017);
    }
    return;
  }
  if (id==='herblore') {
    for (let i=0;i<7;i++) {
      const a=i*.897;
      m.ellipsoid(.166*Math.sin(a),.074,.155*Math.cos(a),.106,.054,.108,jade,8,4);
    }
    m.lathe([[.041,0,0,jade],[.091,.166,.161,0xf9c560],[.302,.214,.2,c],[.43,.149,.14,0xfeb342],
      [.451,.186,.177,0x9e354f],[.464,.181,.177,0x863244],[.461,0,0]],14,true);
    m.group(0,.465,-.161,0,()=>m.ellipsoid(0,.012,.132,.197,.046,.177,0x98c431),1,-.692+.179*Math.sin(t*4));
    swoop(m,[[-.112,.095,-.044],[-.22,.283,-.075],[-.309,.336,-.05],[-.314,.247,-.051]],.031,jade);
    m.group(0,.253,0,0,()=>{ eyes(m,.036,.091,.175); happy(m,.203); });
    return;
  }
  const tea=id==='tea_blending',hue=tea?jade:leather;
  m.lathe([[.017,0,0,hue],[.036,.123,.123,pearl],[.068,.128,.128,pearl],[.163,.226,.226,pearl],
    [.281,.264,.264,hue],[.305,.269,.269,gold],[.325,.269,.269,hue],[.311,.248,.248,tea?0x90bd46:leather],[.31,0,0]],16,true);
  loop(m,.236,.2,0,.112,.093,.024,pearl,10);
  for (let i=0;i<6;i++) {
    const a=i*Math.PI/3;
    bead(m,.048*Math.sin(a),.177+.043*Math.cos(a),.232,.034,tea?coral:gold);
  }
  bead(m,0,.177,.249,.036,gold);
  m.group(0,.397+.012*Math.sin(t*4),0,0,()=>{
    m.ellipsoid(0,0,0,.164,.156,.149,c,12);
    eyes(m,.032,.064,.139); happy(m,.147);
    for (const d of sides) m.ellipsoid(.147*d,-.026,0,.071,.038,.043,c,8,4);
    swoop(m,[[0,.099,0],[.062,.167,0],[.053,.205,0],[-.056,.217,0],[-.085,.257,0],[-.03,.289,0]],.039,c);
  });
}

function mascot(m,{id,t,s}) {
  const bee=id==='beekeeping',tinker=id==='tinkering',pot=id==='orchids';
  m.group(0,.018,0,0,()=>smile(m,0,bee||tinker||id==='kampong_keeping'?1:0),.46);
  const c=tinker?leather:pot?jade:bee?gold:coral;
  for (const d of sides) {
    m.group(.068*d,.047+.051*Math.max(0,s*d),.076*s*d,.069*d,()=>slipper(m),.541);
    const x=.166*d;
    m.curve([[x,.302,.04,.04,pearl],[.196*d,.247,.116,.044,pearl],
      [x,.229,.164,.029,pearl]],8);
    m.group(x,.226,.186,-.304*d,()=>mitten(m,d,pearl,0xfff4d0),.53,-.564,d*.162);
  }
  const band=bee||tinker?leather:pearl;
  m.lathe([[.122,.089,.075,band],[.133,.124,.115,c],[.176,.156,.146,c],
    [.244,.181,.159,c],[.286,.185,.165,band],[.299,.189,.168,band],
    [.311,.184,.164,c],[.32,.131,.126]],19,true);
  if (tinker) {
    // The tinker's goggles are pushed up on the crown when walking.
    m.ellipsoid(0,.632,-.018,.147,.086,.146,0x284269,15,8);
    m.group(0,.644,-.023,0,()=>goggles(m,0,0),.806,-.197);
    for (let i=0;i<8;i++) m.group(.144,.225,.211,0,()=>m.box(0,.104,0,.033,.048,.045,gold),1,0,i*.785);
    loop(m,.144,.225,.211,.075,.075,.033,gold,9);
    m.rod(-.181,.138,.161,-.145,.332,.198,.027,0xabc7d8);
  } else if (bee||id==='kampong_keeping') {
    hat(m,.626,0,bee?pearl:0xefb44c);
    if (bee) {
      m.group(.007,.206,.219,0,()=>{
        for(let i=0;i<4;i++)m.ellipsoid(0,i*.046-.063,0,.146-i*.016,.043,.082-i*.006,i%2?gold:amber,12,6);
        m.ellipsoid(0,-.044,.078,.036,.041,.014,leather,10,5);
      });
      for (const d of sides) {
        const a=t*2.22+1.572*d;
        m.group(.329*Math.sin(a),.629+.046*Math.sin(t*5+d),.277*Math.cos(a),a,()=>{
          m.ellipsoid(0,0,0,.042,.038,.057,gold,7,4);
          m.rod(0,0,-.008,0,0,.011,.044,ink,6);
          for (const k of sides) bead(m,.037*k,.027,0,.025,pearl);
        });
      }
    } else {
      m.ellipsoid(.062,.223,.224,.099,.116,.087,clay,10);
      bead(m,.119,.321,.244,.061,amber); bead(m,.114,.38,.236,.031,coral);
      m.ellipsoid(.111,.313,.302,.021,.019,.04,gold,6,3);
    }
  } else if (pot) {
    m.frustum(.177,.175,.159,.064,.094,.143,0xb04c30);
    m.rod(.177,.187,.159,.261,.469,.147,.011,jade);
    for (let i=0;i<5;i++) {
      const a=i*1.257;
      bead(m,.263+.052*Math.sin(a),.469+.052*Math.cos(a),.141,.045,berry);
    }
    bead(m,.263,.469,.167,.041,gold);
    m.ellipsoid(-.127,.218,.174,.092,.064,.069,gold,8,5);
  } else if (id==='songbirds') {
    for (let i=0;i<5;i++) {
      const a=i*1.257;
      m.rod(.161+.104*Math.sin(a),.098,.212+.104*Math.cos(a),.161,.412,.212,.011,gold,6);
    }
    m.frustum(.161,.101,.212,.124,.121,.031,leather,12);
    m.ellipsoid(.161,.206,.219,.057,.065,.046,0x5187cf,7,4);
    bead(m,.161,.262,.239,.039,sky);
    loop(m,.161,.428,.212,.036,.045,.012,gold,9);
  } else if (id==='wau') {
    m.group(.164,.216,.178,0,()=>{
      m.rod(0,-.044,0,0,.45,0,.013,leather);
      for (const d of sides) {
        m.ellipsoid(.092*d,.451,0,.119,.087,.032,coral,9,5);
        m.ellipsoid(.061*d,.352,0,.085,.054,.027,amber,9,5);
        badge(m,d*.09,.45,.043,.049,gold,5);
      }
    },1,0,-.249+.143*Math.sin(t*4));
  } else {
    m.frustum(0,.156,.221,.228,.216,.046,leather);
    m.ellipsoid(0,.254,.236,.101,.087,.084,0xb983ee,10,7);
    for (const d of sides) badge(m,.134*d,.302+.061*Math.sin(t*5+d),.271,.047,gold);
  }
}

const models={};
function add(fn,ids) { for (const id of ids.split(' ')) models[id]=fn; }
add(bird,'cooking kueh_making fletching music hawkering farming photography freeganism');
add(furry,'agility parenting archaeology fishing hunter foraging thieving woodcutting');
add(turtle,'diving pottery sailing');
add(insects,'crafting firemaking textile_arts');
add(workshop,'mining construction smithing');
add(keepsake,'herblore papermaking tea_blending kopi_brewing');
add(mascot,'orchids enchanting beekeeping wau kampong_keeping songbirds tinkering');
export const hasPetModel=id=>Object.hasOwn(models,id);
export function petModel(m,id,t,s,pal,level,pattern) {
  const mat=id==='archaeology'?finish.scale:id==='mining'?finish.stone:id==='papermaking'?finish.paper:
    materials.get(models[id])||finish.fur;
  surface(m,mat,()=>petFigure(m,id,t,s,pal,level,pattern),animalTrim);
}
const materials=new Map([[bird,finish.feather],[turtle,finish.scale],[insects,finish.horn],
  [workshop,finish.metal],[keepsake,finish.leaf],[mascot,finish.cloth]]);
function petFigure(m,id,t,s,pal,level,pattern){
  const c=coats[pal?.coat]||palettes[id]||pearl;
  models[id](m,{t,s,c,id});
  if (pattern) for (const d of sides) {
    if (pattern===2) m.rod(.168*d,.16,-.106,.182*d,.296,-.173,.021,gold);
    else for (let i=0;i<3;i++) bead(m,.17*d,.229+.04*i,-.163+.027*i,.019,pearl);
  }
  const h=id==='cooking'||id==='farming'?.794:id==='fishing'?.69:.728;
  if (level>=2) for (const d of sides) badge(m,.313*d,h-.114+.044*Math.sin(t*4+d),.011,.053,gleam);
  switch (pal?.accessory) {
    case 1:
      for (const d of sides) m.ellipsoid(.064*d,h-.066,.112,.081,.056,.035,berry,8,5);
      bead(m,0,h-.067,.131,.043,coral);
      break;
    case 2:
      m.frustum(0,h+.032,0,.116,.144,.081,gold,10);
      for (let i=0;i<5;i++) m.frustum(.115*Math.sin(i*1.257),h+.093,.115*Math.cos(i*1.257),.057,0,.062,gold,5);
      break;
    case 3:
      m.group(0,h+.091,0,0,()=>loop(m,0,0,0,.194,.187,.017,gleam),1,Math.PI/2);
  }
}
