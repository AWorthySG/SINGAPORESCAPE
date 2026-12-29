import {sides,iris,dark,gold,pearl,smile} from '../creatures/shapes.js';
import {vane,vaneTip} from '../creatures/vanes.js';
import {surface,illuminated} from '../../preview-3d/surfaces.js';
import {bead} from '../../preview-3d/models/figure.js';
import {expression} from './tideSpirits.js';
import {phase} from './smallFolk.js';
import {vapour} from './wraiths.js';

const wind=0x3a80db,mist=0x9ae1ff,deep=0x253e9e,ice=0x65e0ee;

function bolt(m,x,y,z,scale){
  // Solid zigzag with a bevelled ridge, visible edge-on and from behind.
  m.group(x,y,z,0,()=>{
    const strip=[[[.013,.151,0],[.132,.151,0]],[[-.084,.021,0],[.028,.039,0]],
      [[.012,-.013,0],[.099,.014,0]],[[-.103,-.181,0],[-.102,-.18,0]]];
    for(const d of sides){
      const layer=strip.map(row=>row.map(([x,y,z])=>[x,y,z+d*.013]));
      surface(m,illuminated.sign,()=>vane(m,layer,gold,0xcf6e26,{axis:[0,0,d],camber:.023,band:.194,vein:0xfffa93}));
      for(const j of [0,1])m.sweep(layer.map(pt=>[...pt[j],.011,0xf4912b]),5);
    }
  },scale);
}

function drop(m,x,y,z,r,c=ice){
  m.group(x,y,z,0,()=>{
    m.lathe([[-1,0,0,deep],[-.786,.63,.671,wind],[-.211,.821,.812,c],
      [.219,.637,.669,c],[1.29,0,0,mist]],9,true,true);
    m.ellipsoid(-.201,.015,.771,.206,.276,.119,pearl,7,4);
  },r);
}

function nightWing(m,p,d){
  const long=p.form?.habitat;
  const wrist=[d*.263,.199,-.066];
  const lift=.171+.396*Math.sin(p.t*6.384)+.267*p.hit;
  m.group(.164*d,.047,-.031,0,()=>{
    const span=long?.53:.414;
    const tip=[span*d,-.119,-.024];
    const corners=[[0,-.137,0],[d*.187,-.236,-.097],[d*span*.794,-.184,-.074],tip];
    const at=vane(m,[[corners[0],[0,.022,0]],[[d*.117,-.092,-.048],[d*.114,.127,-.041]],
      [corners[1],[d*.198,.176,-.058]],[[d*.263,-.126,-.09],wrist],
      [corners[2],[span*.746*d,.132,-.068]],[[span*.867*d,-.082,-.059],[span*.948*d,.047,-.037]],
      [tip,tip]],0x653399,0x32184d,{vein:0x8751c0,camber:.042});
    m.curve([[0,0,0,.024,dark],[d*.121,.141,-.031,.034,0x5f307f],[...wrist,.033,0xb887ea],
      [span*.871*d,.091,-.062,.022,0x5e309a],[...tip,0,dark]],7);
    for(const f of [.29,.59]){
      m.curve([0,.446,.836].map(u=>[...at(f,u,.004),.009,0x472266]),6);
    }
    m.curve([[...at(.194,.316,.012),.007,mist],[...at(.263,.65,.018),.016,pearl],
      [...at(.499,.679,.021),.014,0xc4bbff],[...at(.643,.421,.021),.014,mist],
      [...at(.538,.261,.017),.009,pearl],[...at(.428,.449,.019),.002,pearl]],6);
    if(long)for(let j=0;j<3;j++){
      const a=.161+j*.294;
      drop(m,...at(a,.09,.042),.034);
    }
  },1,.114,d*lift);
}

function rain(m,p){
  const ink=0x321958,violet=0x6e3fa3,lavender=0xae80da;
  const field=p.form?.habitat;
  m.lathe([[-.234,0,0,ink],[-.203,.142,.151,ink],[-.144,.221,.203,violet],
    [-.027,.244,.213,violet],[.083,.233,.22,violet],[.161,.183,.151,ink],
    [.211,.091,.086,violet],[.227,0,0,violet]],17,true,true);
  for(const d of sides){
    nightWing(m,p,d);
    m.group(.101*d,.012,.193,d*.433,()=>{
      m.ellipsoid(0,0,0,.083,.073,.029,ink,11,6);
      surface(m,illuminated.lamp,()=>{
        m.ellipsoid(0,0,.016,.064,.054,.024,0xff9134,11,6);
      });
      for(const t of sides)m.rod(t*.044,-.041,.039,-t*.044,.041,.039,.007,0xa23941,6);
      m.curve([[-.073*d,.012,.029,.009,ink],[-.031*d,.042,.039,.017,ink],
        [.063*d,.081,.013,.019,violet],[.131*d,.138,-.093,0,ink]],6);
    },1,0,d*.308);
    const h=field?.398:.304;
    m.curve([[d*.109,.071,-.018,.098,ink],[d*.198,.161,-.076,.083,violet],
      [d*.268,h-.061,-.113,.066,lavender],[d*.317,h,-.161,.024,violet],
      [d*.411,h-.032,-.178,0,ink]],9);
    for(let j=0;j<3;j++)vaneTip(m,[d*.187,-.091+j*.048,.039],[d*.224,-.129+j*.06,.088],
      [d*(.198+.044*j),-.246+.053*j,.041],[.033,.014,.009],j===1?lavender:violet,ink);
  }
  m.curve([[-.086,.206,.16,.009,gold],[-.076,.156,.184,.023,gold],[0,.119,.216,.03,gold],
    [.074,.162,.191,.023,gold],[.081,.211,.15,.002,gold]],8);
  vaneTip(m,[0,-.024,.211],[0,-.063,.269],[0,-.109,.231],[.03,.012,0],0x903878,ink);
  for(let j=-3;j<=3;j++){
    const x=.062*j;
    vaneTip(m,[x,-.07,.172-.01*j*j],[x*1.077,-.139,.157-.01*j*j],
      [x*1.137,-.251+.008*j*j,.103-.011*j*j],[.061,.016,.018],j%2?violet:0x844eaf,ink);
  }
  const n=field?7:5;
  for(let j=0;j<n;j++){
    const f=j/(n-1)-.5,d=f*2;
    const x=d*.247,y=-.411+.119*d*d;
    const z=-.331+.046*Math.sin(p.t*4+j);
    vapour(m,p,[[d*.107,-.116,.008,.074,violet],[d*.183,-.227,-.06,.083,ink],
      [x,y,-.206,.067,violet],[x*1.1,y+.027,z,.052,lavender],
      [x,y+.123,z-.105,.022,violet],[x*.91,y+.104,z-.183,0,ink]],j);
    drop(m,x,y-.039,z+.178,.052);
  }
}

function thunder(m,p){
  const turn=p.form?.habitat?-1:1,x=turn*.166,y=.428+.046*Math.sin(p.t*3.76);
  m.lathe([[-.216,0,0,deep],[-.181,.147,.161,deep],[-.091,.249,.225,wind],
    [.013,.263,.24,0x3698fd],[.116,.221,.195,wind],[.221,.131,.126,deep,-.03,0,x*.173],
    [.318,.068,.071,wind,-.054,0,x*.337],[y-.053,.042,.039,mist,-.06,0,x*.766],
    [y,0,0,ice,-.074,0,x]],18,true,true);
  for(const d of sides){
    m.group(d*.105,-.019,.218,d*.421,()=>{
      m.ellipsoid(0,0,0,.059,.068,.028,deep,11,6);
      iris(m,0,0,.017,.051,0xffb510,pearl,.78);
    });
    drop(m,d*.107,.157,.14,.035,mist);
    drop(m,d*.19,.079,.094,.028);
    vapour(m,p,[[d*.128,-.062,.013,.069,deep],[d*.222,-.136,.023,.081,wind],
      [d*.278,-.06,.066,.062,mist],[d*.285,.007,.021,.037,ice],[d*.231,.029,.05,0,pearl]],d);
  }
  smile(m,0,-.066,.239,.034,.012);
  bolt(m,x,y+.089,-.049,.761);
  const n=p.form?.habitat?4:3;
  if(n===4)for(const d of sides){
    bolt(m,d*.304,.112,-.057,.436);
    drop(m,d*.339,.236,-.122,.034);
  }
  for(let j=0;j<n;j++){
    const x=turn*(j-1)*.172;
    const z=-.419-.093*j;
    vapour(m,p,[[x*.6,-.114,0,.119,deep],[x,-.182,-.16,.102,wind],
      [x+.071,-.164,-.349,.071,mist],[x,-.252,z,.073,deep],
      [x-.092,-.209,z-.121,.039,wind],[x-.041,-.108,z-.181,.023,mist],
      [x+.046,-.137,z-.216,0,ice]],j+.71);
  }
}

function cyclone(m,p){
  const i=phase(p),top=[.294,.369,.426,.266,.351,.482][i],d=i>=3?-1:1;
  const spins=[2.24,2.557,3.023,1.98,2.826,3.126][i];
  const total=m.coarse?36:74;
  const twist=[];
  const phaseAngle=p.t*4.261;
  for(let j=0;j<=total;j++){
    const u=j/total,z=phaseAngle+d*spins*6.28318*u;
    const end=Math.max(0,(u-.846)/.154);
    const r=(.019+.311*u)*(.869+.483*top)*(1-end*end*.737);
    const x=d*(.141*(1-u)**2+.04*Math.sin(u*6.283-p.t*3));
    twist.push([x+Math.sin(z)*r,-.563+.389*u,.955*Math.cos(z)*r,
      (.005+.081*u)*(1-end*end),u>.91?mist:j%12<7?wind:0x699ceb]);
  }
  m.sweep(twist,9,true);
  m.lathe([[-.473,0,0,deep],[-.333,.081,.08,deep],[-.206,.159,.157,wind],
    [-.101,.267,.263,mist],[.026,.284,.247,wind],[.124,.253,.217,0x639be6],
    [.198,.181,.191,deep],[.224,0,0,wind]],18,true,true);
  m.group(0,.028,0,0,()=>expression(m,deep,true,false,true));
  // The cap rolls into a spiral at one temple.
  const curl=[];
  for(let j=0;j<=31;j++){
    const u=j/31,e=Math.min(1,u/.13),r=(1-u)*top*.847,a=2.114+d*8.764*u;
    curl.push([e*.025*d+r*Math.sin(a)*e,.115+u*.197,r*Math.cos(a)*e-.057,
      (.096-u*.063)*e*(1-u**9),u>.432?mist:wind]);
  }
  m.sweep(curl,10,true);
  for(let j=0;j<5;j++){
    const a=j*.847+phaseAngle*.361;
    const x=.178*Math.sin(a),z=.171*Math.cos(a),r=.061+.017*Math.cos(a*3);
    bead(m,x,.188+.027*Math.sin(j),z,r,pearl);
  }
  bolt(m,-.289*d,.127,.235,.913);
  bolt(m,.093*d,-.273,.339,.591);
  if(i===2||i===5)bolt(m,.295*d,.149,.212,.797);
  const n=i===0?1:i===2||i===5?3:2;
  for(let j=0;j<n;j++){
    const x=-.126*d+.132*d*j,y=.208+.096*(j%2),z=-.056*j;
    bead(m,x,y,z,.094,mist);
    bead(m,x-.06*d,y+.027,z,.063,pearl);
    bead(m,x+.027*d,y+.056,z,.072,pearl);
  }
}

function puddle(m,p){
  const other=p.form?.habitat;
  const k=other?-.319:.203;
  m.lathe([[-.36,.037,.044,wind,-.131],[-.233,.107,.105,mist,-.093],
    [-.147,.216,.181,wind],[.021,.276,.245,ice],[.126,.238,.207,wind],
    [.187,.17,.148,ice,-.036],[.233,.073,.091,mist,-.053,0,k*.479],
    [.289,0,0,ice,-.109,0,k]],19,true,true);
  expression(m,wind,false,true);
  for(const d of sides){
    vapour(m,p,[[d*.107,-.107,.067,.072,ice],[d*.212,-.159,.133,.068,wind],
      [d*.339,-.081,.147,.052,mist],[d*.38,.017,.16,.02,ice],[d*.337,.056,.173,0,pearl]],d,.45);
    drop(m,d*.289,.186+.033*Math.sin(p.t*5.3+d),.026,.051);
    if(other){
      drop(m,d*.361,.244,-.046,.036,mist);
      vapour(m,p,[[.094*d,-.191,0,.064,wind],[.324*d,-.256,-.07,.047,ice],
        [.414*d,-.149,-.123,.032,mist],[.37*d,-.068,-.153,0,pearl]],d);
    }
  }
}

const weatherForms={rainwindow_spirit:rain,thunderwindow_spirit:thunder,
  typhoon_wisp:cyclone,puddle_wisp:puddle};
export function weather(m,p){
  const kind=p.form?.stock||p.key;
  const draw=weatherForms[kind]||weatherForms[p.key];
  if(!draw)return;
  const wet=draw===puddle;
  if(wet)for(let j=0;j<3;j++){
    const r=.22+j*.101+.032*Math.sin(p.t*6+.7*j);
    m.ellipsoid(0,.064-.02*j,0,r,.022,r*.811,j%2?ice:wind,16,5);
  }
  m.group(0,(wet?.479:.671)+.054*Math.sin(p.t*4.176)-p.hit*.079,.26*p.hit,0,
    ()=>draw(m,p),1,.126*p.hit);
}
