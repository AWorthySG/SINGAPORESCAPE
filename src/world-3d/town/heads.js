import { badge, bead, gold, gleam, ink, pearl, loop, sides, silver, stroke } from '../../preview-3d/models/figure.js';
import { flower } from '../../preview-3d/models/headwear.js';
import { shade, eye } from '../creatures/shapes.js';

const hair=0x302132,aged=0xa79991;
const cheek=(x,y)=>.347*Math.sqrt(Math.max(.04,1-(x/.423)**2-((y-1.116)/.382)**2))+.046;
function face(m,{skin,extra,cap},guard) {
  const jaw=shade(skin,.81),locks=cap==='grey'?aged:hair;
  m.ellipsoid(0,1.116,.033,.423,.382,.347,skin,16,10);
  for (const d of sides) {
    m.ellipsoid(.404*d,1.078,.015,.061,.084,.047,jaw,7,5);
    m.ellipsoid(.401*d,1.072,.037,.047,.067,.041,skin,7,4);
    const x=.176*d,y=1.12,z=cheek(x,y);
    if (guard) eye(m,x,y,z,.052,true);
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
    for (const d of sides) loop(m,.176*d,1.117,.396,.132,.109,.014,ink,12);
    m.rod(-.048,1.133,.397,.048,1.133,.397,.016,ink,5);
  }
  m.ellipsoid(0,1.048,.375,.039,.03,.025,shade(skin,.93),7,4);
  stroke(m,[[-.067,1.002,.359],[0,.977,.363],[.063,guard?.984:1.006,.36]],.012,ink,6);
  if (extra==='beard') {
    for (let i=-4;i<=4;i++) m.ellipsoid(.082*i,.847+i*i*.012,.26-i*i*.006,.091,.072,.056,locks,7,4);
  }
  if (extra==='moustache'||extra==='beard') {
    for (const d of sides) m.group(.059*d,1.011,.38,0,()=>m.ellipsoid(0,0,0,.074,.031,.026,locks,7,4),1,0,-d*.241);
  }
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
  const {cap,trim,cloth,extra}=spec;
  face(m,spec,guard);
  const c=cap==='grey'?aged:hair;
  if (cap==='scarf'||extra==='scarf') {
    wrap(m,trim,shade(trim,1.39));
    if (cap==='scarf') return;
  } else {
    m.ellipsoid(0,1.21,-.068,.442,.36,.354,c,14,7);
    if (cap==='bun'||cap==='braid') {
      const dx=cap==='braid'?-.306:0;
      m.ellipsoid(dx,1.319,-.309,.208,.205,.234,c,10,6);
      m.frustum(dx,1.278,-.247,.174,.176,.061,trim,10);
      if (cap==='bun') flower(m,-.313,1.379,.162,.109,trim);
      else for (let i=0;i<4;i++) bead(m,dx-.057*i,1.244-.082*i,-.348,.116-i*.013,c);
    }
    if (cap==='grey'||cap==='curl'||cap==='bun'||cap==='braid') {
      if (cap==='grey'||cap==='curl') for (let j=-3;j<=3;j++) {
        const a=j*.404;
        m.ellipsoid(.309*Math.sin(a),1.485-.062*Math.abs(a),.166*Math.cos(a),
          .124,.092+.047*(j%2),.113,c,7,4);
      }
      for (let j=-4;j<=4;j++) {
        const a=j*.351;
        m.ellipsoid(Math.sin(a)*.364,1.423-.199*Math.abs(a*.61)-.023*Math.cos(a*3),
          Math.cos(a)*.244,.112,.106,.101,c,7,4);
      }
    }
    if (cap==='curl'||cap==='grey'||cap==='bun') return;
  }
  if (cap==='straw'||cap==='sunhat'||cap==='conical') {
    const wide=cap!=='conical';
    m.lathe([[1.351,0,0,0x9c5025],[1.346,.587,.54,0xd18a32],[1.38,.585,.535,0xffc254],
      [wide?1.42:1.519,.364,.337,0xffdc7f],[wide?1.544:1.632,.163,.15,0xfce6a3],[1.653,0,0]],16);
    for (let i=0;i<12;i++) {
      const a=i*.5236;
      m.rod(.569*Math.sin(a),1.386,.52*Math.cos(a),.154*Math.sin(a),wide?1.55:1.633,.14*Math.cos(a),.009,0xbd6b2a,4);
    }
    if (cap==='straw') flower(m,-.286,1.462,.303,.116,0xdb2c42);
  } else if (cap==='plume'||cap==='hardhat'||cap==='cap') {
    const helm=cap==='plume', site=cap==='hardhat';
    const base=helm?silver:site?gold:trim;
    m.lathe([[1.28,.448,.378,ink],[1.321,.46,.391,helm?trim:shade(base,.79)],
      [1.379,.452,.385,base],[1.48,.378,.327,base],[1.576,.21,.187,shade(base,1.18)],[1.639,0,0]],18,true);
    if (helm) {
      m.rod(0,1.326,.398,0,1.602,.126,.047,cloth);
      m.ellipsoid(0,1.378,.402,.106,.1,.06,cloth,8,5);
      badge(m,0,1.378,.465,.081,gold,6);
      stroke(m,[[0,1.607,0],[-.17,1.71,-.07],[-.35,1.67,-.198],[-.453,1.511,-.337]],.057,trim,7);
    } else {
      m.ellipsoid(0,1.322,.233,.417,.047,.312,base,12,4);
      if (site) m.rod(0,1.369,.394,0,1.621,.154,.038,gleam,6);
    }
  } else {
    const tall=cap==='post'||cap==='kopiah',band=cap==='goggles'||cap==='braid';
    const fabric=cap==='kopiah'?ink:band?cloth:trim;
    m.lathe([[1.245,.436,.371,ink],[1.284,.444,.383,gold],[1.301,.448,.384,fabric],
      [tall?1.562:1.391,.444,.379,shade(fabric,1.18)],[tall?1.596:1.424,.406,.341,fabric],
      [tall?1.605:1.511,0,0]],14);
    if (cap==='goggles') {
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
    }
  }
  if (extra==='pencil') m.rod(-.44,1.133,.139,-.586,1.466,.045,.021,0xffb240,5);
}
