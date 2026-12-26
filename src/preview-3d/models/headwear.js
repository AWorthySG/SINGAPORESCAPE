import { stetson } from './millinery.js';
import { badge, bead, brass, gleam, gold, ink, leather, loop, pearl, sides, silver, steel, stroke } from './figure.js';

const leaf=0x6caa34, pale=0xd6f360, red=0xe12236, hair=0x412431, white=0xfff8e9;
const metal=0x4a5e83, shadow=0x2e233a, navy=0x102e48;
export function flower(m,x,y,z,r,c) {
  for (let i=0;i<5;i++) {
    const a=i*1.2566;
    m.ellipsoid(x+r*.59*Math.cos(a),y+r*.59*Math.sin(a),z,r*.45,r*.43,r*.26,c,7,4);
  }
  bead(m,x,y,z+.25*r,.35*r,gold);
}
export function leaves(m,x,y,z,size=1) {
  for (const d of sides) m.group(x,y,z,0,()=>{
    m.ellipsoid(0,.07,0,.047,.102,.029,d>0?leaf:pale,7,4);
    m.rod(0,0,.029,0,.105,.029,.006,0x356728,5);
  },size,0,.3+d*.84);
}
function glasses(m,colour) {
  for (const d of sides) {
    m.group(d*.16,1.085,.378,d*.37,()=>{
      loop(m,0,0,0,.125,.112,.016,colour);
      m.rod(d*.124,0,0,d*.235,.011,-.079,.013,colour);
      m.rod(-.086,.089,.012,-.047,.122,.012,.009,white,5);
    });
  }
  m.rod(-.049,1.083,.422,.049,1.083,.422,.015,colour);
}

function hairdo(m,id,hat,accent) {
  const brown=id==='financial_advisor'||id==='karaoke_host';
  const colour=brown?0x793a23:0x26223a;
  if (hat==='part') {
    for (const d of [-1,0,1]) m.ellipsoid(.077*d,1.448,.055,.063,.084,.123,colour,9,5);
  }
  if (['tuft','curl','curls'].includes(hat)) {
    if (hat==='tuft') {
      m.group(-.043,1.447,.126,0,()=>{
        m.ellipsoid(.03,.012,0,.116,.076,.093,colour,10,5);
        m.ellipsoid(-.063,.049,.018,.057,.053,.066,colour,9,5);
        m.rod(-.081,.071,.089,.06,.044,.09,.011,0x77505a);
      },1,0,-.22);
    } else {
      loop(m,-.027,1.507,.12,.069,.071,.028,brass,10);
      bead(m,-.008,1.486,.133,.038,hair);
      if (hat==='curls') loop(m,.076,1.467,.123,.035,.039,.019,brass,8);
    }
  }
  if (['comb','quiff','headphones'].includes(hat)) {
    m.group(.011,1.404,.023,0,()=>{
      m.ellipsoid(0,0,-.042,.305,.114,.225,colour,14,6);
      for (let i=0;i<3;i++) {
        const z=i*.074;
        m.ellipsoid(.016-.025*i,.059-i*.03,z,.266,.089,.087,colour,12,5);
        m.ellipsoid(-.055,.13-i*.032,z+.03,.136,.013,.03,brown?0xb36631:0x565374,10,4);
      }
    },1,0,hat==='comb'?.236:-.117);
  }
  if (hat==='bun') {
    bead(m,0,1.502,-.059,.119,hair);
    m.frustum(0,1.448,-.061,.109,.121,.038,accent);
    badge(m,0,1.515,.069,.051,gold);
  }
  if (hat==='headphones') {
    for (const d of sides) {
      stroke(m,[[d*.417,1.15,0],[d*.346,1.378,0],[d*.201,1.488,0]],.036,ink);
      m.ellipsoid(d*.404,1.101,.029,.104,.177,.133,ink);
      m.ellipsoid(d*.431,1.101,.029,.098,.151,.122,0x15b8ae);
      m.ellipsoid(d*.51,1.101,.029,.027,.089,.073,gleam,8,6);
    }
  }
}

function hood(m,dark,cloth,edge) {
  // The opening follows a pointed arch. The lining widens at the back,
  // wrapping the face without cutting into the expression.
  const pt=(a,r,back,high)=>[
    Math.sin(a)*r,1.013+high*Math.max(0,Math.cos(a))**1.9,
    back+.052*Math.abs(Math.sin(a))];
  const heights=[.26,.51,.52,.546,.553];
  const widths=[.426,.418,.451,.49,.484],zs=[-.29,.149,.183,.155,-.112];
  const colours=[dark,0xffe598,edge,cloth];
  for (let i=-10;i<10;i++) {
    const v=(s,j)=>pt(s*Math.PI/20,widths[j],zs[j],heights[j]);
    for (let j=0;j<4;j++) m.quad(v(i,j),v(i+1,j),v(i+1,j+1),v(i,j+1),colours[j]);
  }
  m.ellipsoid(0,1.127,-.189,.445,.429,.26,cloth,18,9);
  for (const d of sides) {
    m.ellipsoid(d*.401,.983,-.044,.092,.301,.247,cloth,12,6);
    stroke(m,[[.401*d,.82,.187],[d*.438,1.03,.23],[d*.403,1.17,.213]],.023,edge);
  }
}

function helm(m,id,hat,cloth,edge) {
  const plume=id==='gladiator'||id==='lancer';
  const bronze=id==='gladiator'||id==='berserker',ruby=id==='halberdier'||id==='samurai';
  const shell=ruby?cloth:bronze?0xe68c21:steel;
  const rim=bronze?gold:ruby?edge:silver;
  const shade=ruby?0x601431:bronze?brass:metal;
  m.lathe([[1.247,.367,.343,shade,0,-.078],[1.286,.395,.362,rim,0,-.074],
    [1.342,.382,.346,shell,0,-.054],[1.477,.314,.269,shell],[1.561,.169,.166,shell],[1.59,0,0]],24,true);
  if (hat!=='horns') for (const d of sides) {
    m.group(.381*d,1.112,.067,.82*d,()=>{
      m.block(0,0,0,.148,.362,.159,shade,.042);
      m.block(0,.003,.043,.145,.34,.119,shell,.04);
      m.rod(-.06,-.14,.089,.065,-.138,.089,.021,rim,7);
      bead(m,0,.122,.089,.049,rim);
      if (hat==='kabuto') for (let i=-1;i<=1;i++) m.block(0,i*.129-.034,.093,.239,.109,.049,red,.012);
    },1,0,d*.127);
  }
  if (hat==='visor'||plume) {
    for (let i=-3;i<=3;i++) {
      const a=i*.275;
      m.group(Math.sin(a)*.364,1.421-.053*Math.abs(i)/3,Math.cos(a)*.309,a,()=>{
        m.block(0,0,.016,.053,.119,.016,ink,.008);
      },1,-.35);
    }
  } else if (hat==='helm') {
    stroke(m,[[0,1.327,.365],[0,1.564,.18],[0,1.611,0],[0,1.513,-.236]],.043,rim,7);
  }
  if (plume) {
    m.frustum(0,1.594,0,.124,.071,.127,brass,12);
    for (let i=-5;i<=5;i++) {
      const a=i*.16;
      m.group(0,1.56,0,0,()=>{
        m.ellipsoid(0,.203,0,.084,.188,.049,id==='lancer'?(i%2?0x2768d8:0x233fb6):(i%2?0xef2a32:0xb11029),9,5);
      },1,a-.34);
    }
  }
  if (hat==='horns'||hat==='kabuto') {
    for (const d of sides) {
      const horn=hat==='horns';
      const root=horn?[.279*d,1.372,0]:[0,1.383,.345];
      const pts=horn?[root,[.439*d,1.391,0],[.526*d,1.48,0],[.514*d,1.582,0],[.473*d,1.687,0]]:
        [root,[.177*d,1.389,.328],[.269*d,1.485,.316],[.268*d,1.594,.299],[.236*d,1.664,.293]];
      for (let i=0;i<4;i++) {
        const [x,y,z]=pts[i],[a,b,c]=pts[i+1],r=(horn?.106:.059)*(1-i*.218);
        const h=Math.hypot(a-x,b-y,c-z);
        m.group(x,y,z,Math.atan2(a-x,c-z),()=>m.frustum(0,h/2,0,r,i===3?0:r*.83,h+.009,
          horn?(i?pearl:0xd49458):gold,10),1,Math.acos((b-y)/h));
      }
    }
    badge(m,0,1.421,.347,.084,gold);
  }
}

function cap(m,id,hat,dark,main,edge) {
  const conical=hat==='conical', officer=hat==='officer', boonie=hat==='boonie';
  const woven=hat==='straw'||conical,wide=boonie||woven||hat==='western';
  const industrial=hat==='hardhat'||hat==='rescue';
  const colour=woven?0xe9a24b:hat==='western'?0x934021:industrial?gold:hat==='beret'?0x70711e:
    id==='wildlife_rescuer'?0xecc16d:main;
  const brim=officer?ink:woven?brass:industrial?0xdf7017:dark;
  const radius=wide?.562:industrial?.435:.375;
  const depth=wide?.522:industrial?.391:.355;
  if (hat==='western') stetson(m);
  else m.lathe([[1.264,.29,.283,brim,0,-.082],[1.28,radius,depth,brim,0,-.069],
    [1.313,radius,depth,colour,0,-.069],[1.36,.376,.341,colour,0,-.044],
    [1.39,.35,.318,conical?0xfdbb58:officer?edge:colour],
    [1.424,conical?.299:.351,conical?.283:.311,colour],
    [1.553,conical?.123:.268,conical?.115:.24,colour,0,0,hat==='beret'?-.056:0],
    [1.612,0,0]],24,true);
  if (!conical && !industrial && !wide && hat!=='beret' && hat!=='cycle') {
    m.ellipsoid(0,1.34,.309,.317,.035,.231,brim,16,5);
    m.ellipsoid(0,1.351,.314,.317,.031,.222,officer?navy:edge,16,5);
  }
  if (woven) {
    for (const side of sides) for (let i=0;i<7;i++) {
      const a=(i+.28)*.452*side;
      m.rod(Math.cos(a)*.339,1.418,Math.sin(a)*.32,
        Math.cos(a)*.207,1.545,Math.sin(a)*.208,.007,0xfcd680,4);
    }
    m.frustum(0,1.459,0,conical?.287:.346,conical?.239:.328,.025,0xffcd78,20);
  } else if (industrial) {
    for (let i=-1;i<=1;i++) m.group(0,1.373,0,i*.645,()=>{
      m.ellipsoid(0,0,0,.039,.261,.35,0xfb9a17,11,7);
    });
    m.block(0,1.46,.322,.154,.164,.052,brim);
    badge(m,0,1.463,.357,.056,gleam);
  } else if (hat==='cycle') {
    for (let i=-2;i<=2;i++) m.group(0,1.441,0,i*.46,()=>{
      m.ellipsoid(0,0,.319,.042,.088,.017,ink,8,5);
    },1,-.28);
  } else if (id==='grab_driver') {
    m.ellipsoid(0,1.471,.32,.076,.086,.028,gold);
    bead(m,0,1.484,.343,.038,0x076764);
    m.tri([-.066,1.462,.34],[0,1.371,.345],[.063,1.462,.34],gold);
  } else if (id==='wildlife_rescuer') {
    for (const d of [-1,0,1]) bead(m,d*.043,1.509-Math.abs(d)*.028,.317,.021,ink);
    bead(m,0,1.433,.323,.036,ink);
  } else if (officer||hat==='beret'||hat==='western') {
    m.ellipsoid(0,1.437,.325,.067,.076,.023,edge);
    badge(m,0,1.445,.352,.06,gold,5);
  }
  if (boonie||id==='durian_seller') leaves(m,-.265,1.383,.233,.87);
}

export function headwear(m,id,[dark,main,edge,hat]) {
  if (['kabuto','helm','plume','horns','visor'].includes(hat)) return helm(m,id,hat,main,edge);
  if (['officer','cap','straw','conical','hardhat','rescue','boonie','cycle','western','beret','marshal'].includes(hat))
    return cap(m,id,hat,dark,main,edge);
  if (hat==='hood') {
    hood(m,dark,main,edge);
    if (id==='zealot') {
      m.ellipsoid(.287,1.395,.233,.064,.126,.045,0xff6b14);
      m.ellipsoid(.28,1.36,.264,.049,.083,.032,gleam);
    }
  }
  if (hat==='wizard'||hat==='witch') {
    const d=hat==='wizard'?1:-1;
    m.group(0,1.366,0,0,()=>{
      m.lathe([[-.033,.301,.309,dark],[-.015,.532,.486,gold],[.017,.543,.485,main],
        [.063,.364,.344,gold],[.123,.334,.316,main],[.223,.241,.219,main,-.016,0,.039*d],
        [.296,.16,.138,main,-.023,0,.133*d],[.312,.094,.076,main,-.043,0,.244*d],
        [.262,.048,.039,main,-.043,0,.31*d],[.159,0,0,main,-.04,0,.348*d]],24,true);
      badge(m,.371*d,.153,.04,.098,gold,5);
      badge(m,-.123*d,.162,.258,.052,gold,5);
      badge(m,.067*d,.237,.211,.029,gold,4);
    },1,0,-.067*d);
  }
  if (hat==='mitre'||hat==='fez') {
    const whiteHat=hat==='mitre';
    m.lathe([[1.305,.315,.309,brass,0,-.028],[1.34,.337,.321,gold,0,-.024],
      [1.402,.314,.31,main,0,-.022],[whiteHat?1.589:1.523,whiteHat?.352:.237,.259,gold,0,whiteHat?-.066:0],
      [whiteHat?1.62:1.545,whiteHat?.36:.231,.252,main,0,whiteHat?-.063:0],[1.688,0,0]],20,true);
    if (whiteHat) {
      m.block(0,1.526,.299,.045,.153,.038,brass,.009);
      m.block(0,1.552,.305,.129,.04,.037,gold,.009);
    } else bead(m,0,1.683,0,.059,gold);
  }
  if (hat==='ribbon'||hat==='turban'||hat==='chef') {
    const c=hat==='turban'?main:red;
    m.group(0,1.313,0,0,()=>{
      m.lathe([[-.07,.376,.346,dark,0,-.063],[-.045,.382,.35,c,0,-.061],
        [.025,.348,.334,hat==='turban'?edge:0xff5a56,0,-.055],
        [.052,.323,.311,c,0,-.049],[.071,.242,.232]],24,true);
      bead(m,-.34,-.031,-.037,.091,c);
      for (const d of sides) m.group(-.435,-.043,-.125,0,()=>m.ellipsoid(0,0,0,.138,.057,.065,c,10,5),1,0,.26+d*.44);
    },1,0,hat==='turban'?.294:-.035);
    if (hat==='turban') m.ellipsoid(0,1.378,-.078,.32,.211,.278,main);
    if (hat==='chef') m.group(.137,1.453,-.024,0,()=>{
      m.frustum(0,.058,0,.155,.185,.142,white);
      for (const i of [-1,0,1]) m.ellipsoid(i*.106,.156-.019*Math.abs(i),0,.102,.126,.139,white,10,6);
    },1,0,-.194);
  }
  if (hat==='wreath') {
    m.ellipsoid(0,1.026,-.229,.463,.455,.248,hair,18,9);
    for (const d of sides) {
      for (let i=0;i<4;i++) m.ellipsoid(d*(.394+.018*i),1.069-.143*i,-.05,.106,.274,.169,i%2?0x6d351f:hair,10,6);
      leaves(m,d*.284,1.335,.153,.68);
    }
    for (let i=-3;i<=3;i++) flower(m,i*.104,1.473-i*i*.016,.153,.085,[0xf7457d,0xffbb43,white][Math.abs(i)%3]);
  }
  if (hat==='flower'||hat==='daisy') {
    leaves(m,.232,1.368,.156,.78);
    flower(m,.247,1.386,.213,.13,hat==='flower'?0xff4789:white);
  }
  if (hat==='tricorn') {
    m.ellipsoid(0,1.397,-.053,.401,.222,.373,navy);
    const points=[[-.5,1.47,.087],[-.342,1.437,.296],[0,1.635,.376],[.342,1.437,.296],[.5,1.47,.087]];
    for (let i=1;i<points.length;i++) {
      const a=points[i-1],b=points[i],low=([x,,z])=>[x*.81,1.323,z*.963];
      m.quad(low(a),low(b),b,a,navy);
      m.rod(...a,...b,.028,gold);
    }
    for (const d of [0,1,2]) m.group(.35,1.467,-.01,0,()=>{
      m.ellipsoid(0,.122,0,.069,.199,.046,d%2?0x30ccc0:0x07948e,9,5);
    },1,0,-d*.32-.393);
    badge(m,0,1.491,.382,.058,gold);
  }
  if (hat==='circlet') {
    m.lathe([[1.27,.343,.321,brass,0,-.065],[1.285,.361,.334,gold,0,-.067],[1.344,.333,.302,gleam,0,-.061],[1.365,.324,.296]],24);
    badge(m,0,1.352,.333,.095,gold);
  }
  if (hat==='sunglasses') for (const d of sides) {
    m.group(d*.133,1.393,.216,d*.324,()=>{
      m.block(0,0,0,.232,.135,.049,ink,.023);
      m.block(0,0,.028,.186,.097,.018,0x1c7395,.009);
      m.rod(-.07,-.027,.041,0,.034,.041,.009,0x9effff);
    },1,-.44);
  }
  if (hat==='visorCap') {
    m.ellipsoid(0,1.393,-.031,.353,.159,.307,0x80a81c,16,7);
    m.ellipsoid(0,1.364,.287,.322,.042,.212,0xbfe437,16,5);
    leaves(m,.214,1.418,.201,.72);
  }
  if (id==='tuition_teacher') {
    glasses(m,ink);
    m.group(.28,1.33,.002,0,()=>{
      m.frustum(0,0,0,.028,.031,.314,gold,6);
      m.frustum(0,.162,0,.031,.031,.057,0xe84069,6);
      m.frustum(0,.126,0,.035,.035,.026,silver,6);
    },1,0,-.337);
  }
  if (id==='kopitiam_barista') glasses(m,leather);
  hairdo(m,id,hat,edge);
}
