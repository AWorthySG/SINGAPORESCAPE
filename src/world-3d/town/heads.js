import { surface, finish } from '../../preview-3d/surfaces.js';
import { badge, bead, gold, gleam, ink, pearl, loop, sides, silver, stroke } from '../../preview-3d/models/figure.js';
import { flower } from '../../preview-3d/models/headwear.js';
import { shade, eye } from '../creatures/shapes.js';
import { piping } from '../../preview-3d/modelling.js';

const hair=0x302132,aged=0xa79991;
const cheek=(x,y)=>.347*Math.sqrt(Math.max(.04,1-(x/.423)**2-((y-1.116)/.382)**2))+.046;
const joyful=new Set(['johor_bahru_hawker','george_town_hawker']);
const longHair=/_(carpenter|weaver|potter|netmaker|basketmaker|tea_picker|grower|mechanic|scout|sawyer|shipwright)$/;
function face(m,{skin,extra,cap,id},guard) {
  const jaw=shade(skin,.81),locks=cap==='grey'?aged:hair;
  // A soft chin, wider cheeks, temples and crown. Keep the face marks
  // registered to the original cheek ellipse, even in profile.
  m.lathe([[.751,0,0,jaw,.068],[.79,.18,.176,shade(skin,.89),.068],
    [.865,.297,.259,skin,.06],[.954,.377,.315,skin,.05],[1.03,.413,.339,skin,.039],
    [1.126,.423,.347,skin,.033],[1.214,.411,.338,skin,.025],
    [1.32,.363,.296,shade(skin,.9),.014],[1.423,.279,.222,jaw],
    [1.491,.151,.117,jaw],[1.51,0,0]],28,true,true);
  for (const d of sides) {
    m.ellipsoid(.404*d,1.078,.015,.061,.084,.047,jaw,11,6);
    m.ellipsoid(.401*d,1.072,.037,.047,.067,.041,skin,10,5);
    if(!m.coarse) {
      m.ellipsoid(.426*d,1.079,.072,.027,.046,.009,shade(jaw,1.063),8,5);
      m.curve([[.405*d,1.049,.071,.011,skin],[.437*d,1.093,.079,.008,skin],
        [.411*d,1.105,.073,.002,jaw]],5);
    }
    const x=.176*d,y=1.12,z=cheek(x,y);
    if (!joyful.has(id)) {
      const large=guard||longHair.test(id)||cap==='goggles'||cap==='band';
      const r=large?.073:.055;
      m.group(x,y,z,d*.39,()=>{
        m.ellipsoid(0,0,0,r*1.26,r*1.11,.034,pearl,10,5);
        eye(m,-d*.009,.004,.016,r,false,m.coarse?null:cap==='grey'?0x5a4345:0x693922);
        m.curve([[-.081*d,guard?.068:.104,.003,.006,locks],
          [-.042*d,guard?.081:.119,.01,guard?.02:.013,locks],
          [.01*d,guard?.097:.131,.009,guard?.018:.014,locks],
          [.077*d,guard?.118:.113,0,.004,locks]],6);
        if(!m.coarse){
          const lid=t=>[d*r*(2.4*t-1.176),r*(.016+.366*t+.794*Math.sin(Math.PI*t)),.019+.011*Math.sin(t*Math.PI)];
          piping(m,lid,8,t=>r*(.051+.102*Math.sin(Math.PI*t)),locks,5);
          piping(m,t=>[d*r*(2*t-.95),r*(-.343-.697*Math.sin(t*Math.PI)),.017],
            7,t=>r*(.04+.033*Math.sin(Math.PI*t)),shade(skin,.709),5);
        }else if(large)m.rod(-d*r,.039,.029,d*(r+.017),.057,.027,.015,locks,6);
      });
    }
    else {
      const pts=[-2,-1,0,1,2].map(i=>{
        const u=x+i*.033,v=y+.021-.008*i*i;
        return [u,v,cheek(u,v)];
      });
      stroke(m,pts,.017,ink,6);
      m.rod(x-d*.05,1.2,z-.003,x+d*.051,1.21,z-.044,.011,locks,5);
    }
    m.group(.249*d,1.029,cheek(.249,1.031),d*.59,()=>{
      m.ellipsoid(0,0,0,.064,.033,.009,shade(jaw,1.23),6,3);
      for (const i of [-1,1]) m.rod(i*.016-.007,-.012,.009,i*.016+.007,.012,.009,.006,0xc75556,4);
    });
  }
  if (extra==='specs') {
    for (const d of sides) loop(m,.176*d,1.117,.426,.132,.109,.014,ink,12);
    m.rod(-.048,1.133,.426,.048,1.133,.426,.016,ink,5);
  }
  if(m.coarse)m.ellipsoid(0,1.048,.375,.039,.03,.025,shade(skin,.93),7,4);
  else{
    m.lathe([[1.019,0,0,jaw,.377],[1.028,.029,.019,jaw,.379],
      [1.043,.038,.03,skin,.378],[1.054,.031,.024,shade(skin,1.08),.378],
      [1.081,.021,.021,skin,.366],[1.126,0,0,skin,.352]],12,true,true);
    for (const d of sides)m.ellipsoid(d*.021,1.031,.393,.009,.004,.007,jaw,6,4);
  }
  if (!guard && extra!=='moustache' && extra!=='beard') {
    const smile=joyful.has(id)||id==='melaka_hawker'||id==='johor_bahru_guide'||id==='batam_hawker'||id==='tanjung_pinang_hawker';
    for(let i=-5;i<5;i++){
      const lip=(j,k)=>{const u=j/5;return [u*(smile?.117:.083),.994-.1*(1-u*u)*(k?(smile?1:.645):.118),.381-.012*u*u];};
      m.quad(lip(i,1),lip(i+1,1),lip(i+1,0),lip(i,0),0x592032);
    }
    m.ellipsoid(0,smile?.927:.95,.382,smile?.064:.042,smile?.022:.013,.009,0xfd7571,9,4);
    if(smile) m.ellipsoid(0,.979,.387,.076,.02,.006,pearl,9,4);
  } else stroke(m,[[-.067,.984,.36],[0,.97,.364],[.063,guard?.98:.991,.36]],.012,ink,6);
  if (extra==='moustache'||extra==='beard') surface(m,finish.hair,()=>{
    for(const d of sides){
      if(extra==='beard'){
        m.curve([[.399*d,1.183,.086,.015,locks],[.382*d,1.071,.136,.04],
          [.349*d,.984,.19,.063],[.257*d,.911,.251,.069],
          [.136*d,.864,.302,.081],[0,.848,.312,.095]],10);
        for(let j=0;j<4;j++){
          const x=.081*j+.021,y=.85+.007*j*j,z=.38-.01*j*j;
          m.curve([[d*x,y+.027,z-.022,.027,shade(locks,1.134)],
            [d*(x-.016),y-.016,z-.007,.031],[d*x,y-.074,z-.038,.008]],6);
        }
      }
      m.curve([[0,1.008,.38,.018,locks],[.046*d,1.012,.384,.037],
        [.105*d,.989,.374,.025],[.152*d,1.003,.36,.004]],9);
    }
  });
}

function wrap(m,col,edging) {
  m.lathe([[.711,.272,.266,col,-.119],[.926,.443,.339,col,-.09],[1.21,.45,.37,col,-.037],
    [1.414,.342,.307,col],[1.521,.188,.167,col],[1.56,0,0]],16,true);
  for (const d of sides) {
    const seam=[];
    for (let j=0;j<8;j++) {
      const t=j/7,a=2.63*t;
      seam.push([d*.408*Math.sin(a),1.146+.245*Math.cos(a)-.035*t,.275-.173*Math.sin(a)+.078*Math.cos(a)]);
    }
    stroke(m,seam,.053,col,6);
    stroke(m,seam.map(([x,y,z])=>[x,y,z+.046]),.012,edging,5);
  }
  m.ellipsoid(0,.821,.202,.361,.099,.141,col,12,4);
  bead(m,-.194,.804,.328,.041,gold);
}

export function human(m,spec,guard) {
  const {id,cap,trim,cloth,extra}=spec;
  surface(m,finish.skin,()=>face(m,spec,guard));
  const c=cap==='grey'?aged:hair;
  const long=longHair.test(spec.id)||spec.id==='batam_guide';
  if(long) {
    surface(m,finish.hair,()=>{
      m.ellipsoid(0,1.029,-.232,.413,.459,.256,hair,18,11);
      for(let i=-4;i<=4;i++){
        const x=.081*i, y=.611+.024*(i%3);
        const z=-.442+.0081*i*i;
        m.sweep([[x*.623,1.447,z+.189,.041,hair],[x*.912,1.278,z+.048,.075,hair],
          [x,1.063,z,.072,shade(hair,1.033)],[x*1.042,.832,z+.062,.068,hair],
          [x*.988,y+.07,z+.104,.039,hair],[x*.927,y,z+.118,0]],9,true);
      }
    });
    for(const d of sides) {
      m.ellipsoid(d*.372,1.044,-.109,.102,.354,.187,hair,9,5);
      bead(m,.403*d,1.004,.155,.035,gold);
      surface(m,finish.hair,()=>{
        m.curve([[.137*d,1.33,.194,.049,hair],[.267*d,1.283,.231,.058,hair],
          [.372*d,1.216,.196,.046],[.393*d,1.095,.139,.021],[.357*d,1.013,.143,.002]],9);
        m.curve([[.145*d,1.317,.232,.005,0x584054],[.28*d,1.281,.284,.009],
          [.353*d,1.219,.233,.006],[.378*d,1.149,.181,.002]],5);
      });
    }
    if(spec.id.endsWith('_scout')) {
      for(let i=0;i<4;i++) m.ellipsoid(-.367-i*.074,1.21-.109*i,-.178-i*.096,.124,.162,.131,hair,8,5);
    }
  }
  if (cap==='scarf'||extra==='scarf') {
    const scarf=id==='tanjung_pinang_guide'?0xb457a8:id==='pekanbaru_shop'?0xe8a727:trim;
    wrap(m,scarf,shade(scarf,1.39));
    for (const d of sides) {
      for(let j=0;j<5;j++) {
        const a=j*.536;
        bead(m,d*.435,1.126+.082*Math.sin(a),.074-.084*j,.017,j%2?gold:shade(scarf,1.32));
      }
    }
    if(id==='george_town_shop'||id==='tanjung_pinang_hawker')for(let i=0;i<3;i++)
      m.ellipsoid(-.248-.071*i,.803-.087*i,-.052,.138,.134,.098,scarf,7,5);
    if (cap==='scarf') return;
  } else {
    surface(m,finish.hair,()=>m.ellipsoid(0,1.21,-.068,.442,.36,.354,c,20,10));
    if (cap==='bun'||cap==='braid') {
      const dx=cap==='braid'?-.306:0;
      m.ellipsoid(dx,1.319,-.309,.208,.205,.234,c,10,6);
      m.frustum(dx,1.278,-.247,.174,.176,.061,trim,10);
      if (cap==='bun') flower(m,-.313,1.379,.162,.109,trim);
      else for (let i=0;i<4;i++) bead(m,dx-.057*i,1.244-.082*i,-.348,.116-i*.013,c);
    }
    if (cap==='grey'||cap==='curl'||cap==='bun'||cap==='braid') surface(m,finish.hair,()=>{
      if (cap==='grey'||cap==='curl') for (let j=-3;j<=3;j++) {
        const a=j*.404;
        m.ellipsoid(.309*Math.sin(a),1.485-.062*Math.abs(a),.166*Math.cos(a),
          .136,.114+.018*Math.cos(4*j),.127,c,12,7);
      }
      // Stagger the locks and carry the ends down over the temples.
      for (let j=-4;j<=4;j++) {
        const a=j*.351,u=Math.sin(a),v=Math.cos(a),y=1.432-.113*Math.abs(a)-.019*Math.cos(a*3);
        m.group(.369*u,y,.249*v,a,()=>{
          m.curve([[-.068,.072,-.097,.082,c],[-.031,.044,-.019,.112,c],
            [.014,-.009,.014,.101,shade(c,1.104)],[.009,-.078,.038,.067,c],
            [-.029,-.117-.012*Math.sin(8*a),.014,.007]],9);
          if(!m.coarse)m.curve([[-.071,.109,.034,.002,shade(c,1.34)],
            [-.025,.043,.101,.009],[.004,-.026,.115,.007],[-.009,-.081,.099,.001]],5);
        });
      }
    });
    if (cap==='curl'||cap==='grey'||cap==='bun') {
      if (cap==='bun') {
        m.rod(-.267,1.385,.151,-.553,1.513,-.216,.022,gold,6);
        for(const d of sides)m.rod(-.414+d*.023,1.403,.113,-.469+d*.038,1.215,.116,.012,id==='melaka_shop'?0xc45bab:0xe52f27,5);
      }
      if(cap==='grey')for(const d of sides)for(let i=0;i<3;i++)
        m.ellipsoid(.386*d,1.237-i*.081,-.063,.081,.094,.175,i%2?0x907d87:c,8,5);
      if(cap==='grey'||cap==='bun') for(const d of sides) {
        m.group(d*.174,1.398,.222,d*.5,()=>m.ellipsoid(0,0,0,.217,.102,.091,c,11,6),1,0,-d*.455);
        bead(m,.404*d,.99,.109,.036,gold);
      }
      return;
    }
  }
  if (cap==='straw'||cap==='sunhat'||cap==='conical') {
    const wide=cap!=='conical';
    m.lathe([[1.351,0,0,0x9c5025],[1.346,.587,.54,0xd18a32],[1.38,.585,.535,0xffc254],
      [wide?1.42:1.519,.364,.337,0xffdc7f],[wide?1.544:1.632,.163,.15,0xfce6a3],[1.653,0,0]],16);
    for (let i=0;i<12;i++) {
      const a=i*.5236;
      m.rod(.569*Math.sin(a),1.386,.52*Math.cos(a),.154*Math.sin(a),wide?1.55:1.633,.14*Math.cos(a),.009,0xbd6b2a,4);
    }
    if (!wide) {
      m.frustum(0,1.355,0,.589,.59,.04,trim,16);
      for(const d of sides)m.rod(.416*d,1.352,.047,.273*d,.867,.244,.012,0x764223,5);
    }
    if (cap==='straw') flower(m,-.286,1.462,.303,.116,0xdb2c42);
  } else if (cap==='plume'||cap==='hardhat'||cap==='cap') {
    const helm=cap==='plume', site=cap==='hardhat';
    const base=helm?silver:site?gold:trim;
    surface(m,helm?finish.metal:site?finish.matte:finish.cloth,()=>m.lathe([
      [1.281,.438,.371,ink],[1.297,.457,.389,helm?trim:shade(base,.74)],
      [1.315,.461,.394,shade(base,.87)],[1.338,.459,.393,base],
      [1.385,.446,.379,base],[1.454,.416,.358,base],[1.514,.362,.316,base],
      [1.568,.28,.246,shade(base,1.045)],[1.602,.183,.157,shade(base,1.09)],
      [1.62,.083,.074,shade(base,1.1)],[1.623,0,0]],27,true,true));
    if (helm) {
      for(const d of sides){
        stroke(m,[[0,1.621,0],[.246*d,1.555,.08],[.424*d,1.399,.049],[.455*d,1.318,.041]],.035,cloth,6);
        bead(m,.438*d,1.301,.049,.041,gold);
      }
      m.rod(0,1.326,.398,0,1.602,.126,.047,cloth);
      m.ellipsoid(0,1.378,.402,.106,.1,.06,cloth,8,5);
      badge(m,0,1.378,.465,.081,gold,6);
      stroke(m,[[0,1.607,0],[-.17,1.71,-.07],[-.35,1.67,-.198],[-.453,1.511,-.337]],.057,trim,7);
    } else {
      surface(m,site?finish.matte:finish.cloth,()=>{
        m.lathe([[1.289,.39,.26,shade(base,.71),.221],[1.303,.427,.309,shade(base,.84),.228],
          [1.317,.429,.307,base,.228],[1.333,.393,.273,base,.219],
          [1.347,.284,.201,base,.181],[1.349,0,0]],25,true);
        if(site) {
          if(!m.coarse){
            m.block(0,1.433,.369,.191,.099,.019,0xe8a42a,.015);
            m.block(0,1.435,.381,.171,.079,.009,0xffecb8,.011);
            for(const d of sides){
              m.rod(-.043*d,1.414,.387,0,1.456,.387,.009,0x944135,6);
              m.rod(.044*d,1.435,.387,.067*d,1.435,.387,.006,0x944135,5);
            }
          }
          // Raised impact ribs sweep over the crown and down the nape.
          for (const k of [-1,0,1]) {
            const x=k*.138,s=k?.934:1,t=k?.019:.031;
            m.curve([[x,1.351,.375*s,.012,shade(base,1.08)],
              [x,1.445,.357*s,t],[x,1.561,.25*s,t],[x,1.62-(1-s)*.326,0,t],
              [x,1.565,-.245*s,t],[x,1.456,-.351*s,t],[x,1.365,-.378*s,.014]],8);
          }
          for(const d of sides)for(let j=0;j<3;j++){
            const a=.217*j-.441;
            m.group(.427*d*Math.cos(a),1.428,.366*Math.sin(a),d*(Math.PI/2-a),()=>{
              m.ellipsoid(0,0,0,.025,.01,.008,0x8e451b,8,4);
            });
          }
        }else{
          bead(m,0,1.622,0,.033,shade(base,.86));
          for(const d of sides)m.curve([[.253*d,1.352,.333,.006,shade(base,.74)],
            [.208*d,1.486,.29,.009],[.128*d,1.575,.198,.008],[0,1.623,0,.007]],5);
        }
      });
    }
  } else {
    const tall=cap==='kopiah',band=cap==='goggles'||cap==='post'||cap==='fold';
    const fabric=cap==='kopiah'?ink:band?cloth:trim;
    m.lathe([[1.245,.436,.371,ink],[1.284,.444,.383,gold],[1.301,.448,.384,fabric],
      [tall?1.562:1.391,.444,.379,shade(fabric,1.18)],[tall?1.596:1.424,.406,.341,fabric],
      [tall?1.605:1.511,0,0]],14);
    if (cap==='fold'||cap==='post') {
      // The village watch folds the end of a tanjak up into a pointed crest.
      for (const d of sides) {
        const x=d*.511,y=cap==='fold'?1.63:1.551;
        const a=[d*.258,1.364,.291],b=[x,y,.137],p=[-.064,1.466,.327],back=[d*.287,1.389,.164];
        m.tri(a,b,p,cloth);m.tri(a,back,b,shade(cloth,.75));m.tri(p,b,back,trim);
        m.rod(...p,...b,.014,trim,5);
      }
      m.group(-.076,1.465,-.031,-.11,()=>{
        m.block(0,0,0,.783,.201,.607,cloth,.067);
        m.block(0,-.092,0,.8,.055,.628,trim,.02);
      },1,.04,.136);
    }
    if (cap==='goggles') {
      m.rod(-.293,1.393,.363,.293,1.392,.363,.037,0x724029,7);
      for(const d of sides){
        m.rod(.285*d,1.388,.362,.443*d,1.365,.057,.033,0x724029,6);
        m.block(.389*d,1.365,.201,.044,.104,.086,gold,.016);
      }
      for (const k of sides) {
        m.ellipsoid(k*.146,1.397,.382,.147,.12,.061,ink,9,5);
        m.ellipsoid(k*.146,1.407,.406,.116,.092,.048,0x709bd1,9,5);
        bead(m,k*.146-.03,1.441,.451,.029,pearl);
      }
    } else if (cap!=='kopiah') {
      for (let i=-3;i<=3;i++) badge(m,i*.109,tall?1.427:1.342,.391-i*i*.012,.038,gold);
      m.tri([-.341,1.287,.16],[-.588,1.471,.073],[-.237,1.416,.138],fabric);
      m.tri([-.314,1.311,.166],[-.56,1.17,.063],[-.31,1.405,.139],trim);
      if (guard) flower(m,-.264,1.328,.328,.079,gold);
      if(cap==='braid'||cap==='band')for(let j=-3;j<=3;j++)bead(m,j*.106,1.342,.39-j*j*.012,.018,gold);
    }
  }
  if (extra==='pencil') m.rod(-.44,1.133,.139,-.586,1.466,.045,.021,0xffb240,5);
}
