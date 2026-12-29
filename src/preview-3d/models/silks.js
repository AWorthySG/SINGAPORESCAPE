import {sheet,piping,tint} from '../modelling.js';
import {surface,finish} from '../surfaces.js';
import {follow,studs} from './regalia.js';
import {badge,bead,brass,gleam,gold,ink,leather,pearl,sides,stroke,tau} from './figure.js';
import {flower,leaves} from './headwear.js';

function rope(m,path,r,dark,c) {
  stroke(m,path,r*1.34,dark,6);
  stroke(m,path.map(([x,y,z])=>[x,y,z+r*.61]),r,c,7);
}
function sash(m,sign,c,light,shade,width,drop,top,lift) {
  // A rolled top seam across each strip. The small overlap at the
  // crossing is intentional. Varying the depth avoids a flat X shape.
  const steps=[0,.059,.129,.443,.776,.84,.953,1];
  const tint=[shade,c,c,c,shade,light,shade];
  const point=(a,t)=>{
    const y=Math.max(.26,top-drop*Math.cos(a+sign*1.85)-t*width);
    const puff=.027*Math.sin(Math.PI*t)+.014*Math.sin(t*2*tau)*(1-t*.49);
    return follow(a,y,lift+puff+.013*Math.cos(a*2.125));
  };
  // A continuous folded band gives the silk a long highlight as it turns.
  sheet(m,(u,v)=>{
    const t=v*7,j=Math.min(6,Math.floor(t));
    return point(tau*(u-.5),steps[j]+(t-j)*(steps[j+1]-steps[j]));
  },40,7,(u,v)=>tint[Math.min(6,Math.round(7*v))],true);
}
function buckle(m,side,angle,y,scale=1) {
  // Turn both ends of the raised strap into the armholes, following the
  // quilted silk even where it rolls under the lower curve of the belly.
  const point=(a,s,u=0)=>{
    const height=.511+.182*a+s*.055;
    const lift=.091-.016*a*a-.077*Math.max(0,Math.abs(a)-.743)**2*3.91;
    return follow(a*side,height,lift+u);
  };
  surface(m,finish.leather,()=>{
    const body=(u,v)=>point((u-.5)*2.371,2*v-1,.007*Math.sin(v*3.14159));
    sheet(m,body,34,4,(u,v)=>tint(0x8f3922,.857+.24*v+.121*Math.sin(17*u)),side<0);
    for(const d of sides){
      piping(m,t=>point((t-.5)*2.371,d,.003),28,.0095,0x411c23,5);
      for(let j=-9;j<9;j++){
        if(Math.abs(j*.111-angle)<.22)continue;
        piping(m,t=>point((j+t*.563)*.111,d*.656,.008),2,.0039,0xfab557,4);
      }
    }
  });
  m.group(...follow(angle,y,.105),angle,()=>{
    // A folded keeper, hollow frame and an actual tongue.
    m.block(0,0,-.006,.192,.156,.022,0x541e1f,.009);
    surface(m,finish.metal,()=>{
      for(const d of sides){
        m.block(.079*d,0,.014,.029,.144,.033,0xd67c23,.012);
        m.block(.079*d,.003,.02,.025,.14,.029,gold,.012);
        m.block(0,.062*d,.014,.168,.025,.037,0xd67c23,.012);
        m.block(0,.062*d,.02,.162,.022,.033,d<0?gold:gleam,.011);
      }
      m.rod(-.013,0,.034,.082,0,.042,.01,gleam,7);
      m.rod(.074,-.026,.024,.074,.026,.024,.019,gold,8);
    });
    for(const d of sides){
      m.group(.122*d,0,-.013,d*.201,()=>{
        m.block(0,0,0,.035,.118,.03,0x59251c,.009);
        m.block(0,.002,.008,.027,.11,.028,0xbb5b2d,.008);
        bead(m,0,.014,.02,.009,gleam);
      });
    }
  },scale,0,side*.366);
}
function cowl(m,id,shade,cloth,edge){
  const ranger=id==='ranger',rogue=id==='rogue';
  const depth=ranger?.206:rogue?.161:.185;
  for(const d of sides) {
    // The rolled shoulder lies on the two diagonal folds, picked up at
    // the point of the V. Real underturn at the edges catches rim light.
    const roll=(u,t,lift=0)=>{
      const a=u*2.348,s=Math.sin(u*Math.PI);
      const r=.81+.22*s;
      const drop=(.168+.052*s-.053*Math.cos(a*2.91))*(.69+.31*Math.sin(t*Math.PI));
      const y=.85-depth*Math.exp(-a*1.62)-t*drop*r+.011*Math.sin(8*a-.83*t);
      const pleat=.5+.5*Math.sin(8.175*t+.617*Math.sin(a*3)+.74*d);
      const tube=(.023*pleat+.031*Math.sin(t*Math.PI))*(.791+.237*s);
      return follow(d*a,y,.044+lift+tube-.013*t+.003*d);
    };
    sheet(m,roll,27,10,(u,t)=>{
      const pigment=t<.09||t>.99?shade:cloth;
      return tint(pigment,.92+.201*Math.sin(t*8.175+.57*Math.sin(u*7)+.67*d)+.085*Math.cos(u*5));
    },d>0);
    piping(m,t=>roll(t,1,.001),27,.011,shade,5);
    piping(m,t=>roll(t,.103,.004),27,.007,edge,5);
    if(ranger||rogue)for(let j=0;j<11;j++)
      piping(m,t=>roll((j+.15+.591*t)/11,.815,.005),3,.004,ranger?gold:0xff9da9,4);
  }
}
const wraps={
  rogue:[0x64125e,0xb63594,0xf283ba],
  ninja:[0x4c1d6e,0x963897,0xff8ddb],
  archer:[0x527a19,0x93b631,0xc4d952],
  ranger:[0x094123,0x257042,0x95ad48],
  dancer:[0x22714e,0x87cd71,0xe1de77],
  monk:[0xde4e0e,0xff9c19,0xffdc4f],
  karung_guni:[0x184954,0x147981,0x65bab1],
  durian_seller:[0x90401f,0xc27533,0xe79542],
  novice:[0x14635a,0x269381,0xffd752]
};
export function silks(m,id,palette) {
  const [shade,cloth,edge]=palette;
  const [dark,main,light]=wraps[id]||[shade,cloth,edge];
  if(id==='monk') {
    sash(m,1,main,light,dark,.203,.148,.633,.022);
    sash(m,1,cloth,light,dark,.158,.163,.496,.028);
    for(let i=-7;i<=7;i++){
      const a=i*.206,y=.596+.206*(1-Math.cos(a));
      const [x,,z]=follow(a,y,.058);
      bead(m,x,y,z,.053,leather);
      bead(m,x,y+.006,z+.007,.046,i%2?0x934022:0xb75922);
      bead(m,x-.014,y+.028,z+.042,.012,0xf4a957);
    }
    return;
  }
  if(id==='durian_seller'||id==='karung_guni'||id==='novice'){
    sash(m,1,main,light,dark,.163,.154,.611,.023);
    if(id!=='durian_seller'){
      buckle(m,1,-.063,.512,.859);
      m.group(.259,.621,.396,.563,()=>{
        m.block(0,0,0,.143,.133,.028,0xf7bc74,.011);
        for(const d of sides)for(const s of sides)m.rod(.055*d,.047*s,.019,.038*d,.032*s,.019,.006,dark,4);
      });
    } else {
      m.group(.193,.451,.392,.38,()=>{
        m.block(0,0,0,.176,.123,.023,shade,.007);
        m.block(0,-.012,.016,.149,.091,.023,main,.007);
      });
      leaves(m,-.229,.421,.397,1.041);
    }
    return;
  }
  const ranger=id==='ranger',dancer=id==='dancer';
  sash(m,-1,dancer?cloth:main,dancer?0xffb091:light,shade,.15,.117,.584,.024);
  sash(m,1,dancer?cloth:main,dancer?0xffb091:light,shade,.157,.152,.544,.044);
  sash(m,-1,dark,light,shade,.161,.115,.691,.029);
  sash(m,1,main,light,dark,.126,.098,.687,.054);
  if(id==='archer'||ranger||id==='rogue')cowl(m,id,shade,main,light);
  if(id==='archer'||ranger){
    buckle(m,1,ranger?.337:0,ranger?.568:.513,ranger?.839:.96);
    if(ranger)studs(m,0,.659,.525,.057,gold,leather);
  }
  if(id==='ninja'){
    m.group(.217,.56,.458,.432,()=>{
      for(const d of sides)m.group(0,0,0,0,()=>{
        m.ellipsoid(.057*d,.008,0,.061,.053,.024,main,9,5);
        m.ellipsoid(.068*d,0,.012,.034,.031,.017,dark,9,4);
      },1,0,d*.306);
      bead(m,0,0,.019,.056,light);
      bead(m,.012,-.009,.026,.05,main);
    });
  }
  if(dancer){
    flower(m,0,.605,.531,.091,gleam);
    bead(m,0,.611,.571,.031,0xfe7647);
    for(const d of sides) {
      m.group(.217*d,.669,.458,d*.426,()=>leaves(m,0,0,0,.31));
      m.group(.212*d,.413,.407,d*.426,()=>flower(m,0,0,.012,.039,0xffb58d));
    }
  }
}

function embroidery(m,id,colour,trim) {
  const priest=id==='priest',blue=id==='wizard',sorcerer=id==='sorcerer';
  const zealot=id==='zealot',paladin=id==='paladin';
  const bright=blue||sorcerer?trim:gold;
  for(const d of sides){
    const hem=[[0,.644,.468],[.066*d,.494,.424],[.129*d,.366,.392],[.192*d,.264,.354],[.292*d,.195,.282]];
    if(paladin||zealot){
      const bottom=[[.416*d,.39,.113],[.317*d,.327,.272],[.17*d,.265,.376],[0,.219,.397]];
      rope(m,bottom,.019,colour,gold);
    }
    if(!paladin)rope(m,hem,.017,colour,gold);
    if(blue||sorcerer||zealot) {
      for(let i=0;i<4;i++){
        const a=.949+i*.367;
        const pt=y=>[.428*d*Math.sin(a),y+.032*Math.cos(a*4),.384*Math.cos(a)];
        m.rod(...pt(.196),...pt(.316),.009,colour,5);
        if(zealot&&i===0) {
          const a=[.352*d,.231,.236];
          stroke(m,[a,[.314*d,.393,.276],[.292*d,.352,.306],[.241*d,.47,.364]],.012,0xff8f2b,5);
        }
      }
      if(blue) for(const [a,y,r] of [[.548,.424,.039],[.719,.505,.02],[.796,.366,.019],[.937,.44,.029]]){
        m.group(...follow(a*d,y,.029),a*d,()=>badge(m,0,0,0,r,r>.025?gold:bright,5));
      }
      if(sorcerer) {
        const line=[];
        for(let i=0;i<=13;i++){
          const a=i*.422,h=.105-i*.005;
          line.push(follow(d*(.681+Math.cos(a)*h*2.27),.436+Math.sin(a)*h,.033));
        }
        stroke(m,line,.013,0xe9ab52,6);
      }
    }
    if(priest) {
      // Gold-edged tails fold over the front of the robe.
      const panel=(x,t)=>{
        const u=.166+t*.081+x*.084;
        return [u*d,.726-t*.445,.465-.035*t-.066*t*t-.03*x];
      };
      for(let j=0;j<5;j++){
        const lo=j*.2,hi=lo+.2;
        m.quad(panel(-1,lo),panel(1,lo),panel(1,hi),panel(-1,hi),j===4?gleam:pearl);
        for(const u of sides)m.rod(...panel(u,lo),...panel(u,hi),.011,gold,6);
      }
      m.rod(...panel(0,.391),...panel(0,.74),.021,brass,6);
      m.rod(...panel(-.617,.516),...panel(.617,.516),.018,gold,6);
    }
  }
}
export function vestments(m,id,[shade,main,edge]) {
  const zealot=id==='zealot',sorcerer=id==='sorcerer';
  const paladin=id==='paladin',priest=id==='priest';
  m.lathe([[.166,.413,.376,shade],[.19,.427,.384,gold],[.214,.423,.381,main],[.281,.396,.354]],28,true);
  embroidery(m,id,shade,edge);
  for(const d of sides){
    rope(m,[[.427*d,.777,.215],[.32*d,.737,.338],[.18*d,.672,.421],[0,.628,.466]],.021,shade,gold);
    if(paladin){
      m.group(.322*d,.675,.327,d*.606,()=>{
        m.ellipsoid(0,0,0,.181,.122,.091,brass,11,6);
        m.ellipsoid(0,.012,.008,.183,.111,.091,pearl,11,6);
        rope(m,[[-.13,.018,.06],[0,-.041,.1],[.132,.018,.064]],.011,brass,gold);
      },1,0,.213*d);
    }
  }
  if(sorcerer){
    const pt=i=>[.094*Math.cos(i*.457),.617+.093*Math.sin(i*.457),.507,.006+.032*Math.sin((i-2)*Math.PI/10),gold];
    m.curve(Array.from({length:11},(_,i)=>pt(i+2)),8);
    badge(m,.063,.623,.521,.044,gleam,5);
  } else if(paladin) {
    m.block(0,.547,.472,.079,.249,.036,brass,.017);
    m.block(0,.594,.479,.203,.08,.045,brass,.014);
    m.block(0,.551,.496,.044,.228,.027,gold,.008);
    m.block(0,.594,.498,.177,.046,.032,gold,.008);
    bead(m,0,.596,.519,.024,gleam);
  } else if(priest)studs(m,0,.604,.486,.06,gold,brass);
  else {
    badge(m,0,.623,.481,.131,brass,zealot?4:5);
    badge(m,0,.63,.505,.112,gold,zealot?4:5);
    bead(m,0,.629,.549,.029,zealot?0xf65026:gleam);
  }
}

// These short ties respond to the torso's actual acceleration. Points
// along the string move progressively further than the knot at the top.
export function ties(m,id,time,walk,motion,palette) {
  const tug=motion.release||0,turn=motion.turn||0;
  const swing=Math.sin(time*3.44)*.087+(motion.stride||0)*.373+(motion.drag||0)*.49;
  const wind=.032*walk+.075*tug+.077*Math.abs(motion.drag||0);
  if(id==='monk'||id==='dancer'){
    const monk=id==='monk';
    const x=swing-turn*.271;
    m.group(0,monk?.578:.547,monk?.514:.55,0,()=>{
      if(monk) {
        m.frustum(0,-.09,0,.064,.023,.127,gold,9);
        m.frustum(0,-.037,0,.034,.038,.021,brass,8);
        for(const d of [-1,0,1])m.rod(d*.009,-.06,.026,d*.036,-.148,.044,.006,gleam,4);
        bead(m,0,-.018,0,.034,gleam);
      } else {
        for(let i=0;i<3;i++)studs(m,0,-.065*i,-.018*i,.027-.004*i,gold,brass);
      }
    },1,-.097-wind*2,x);
  }
  if(id==='ninja'||id==='rogue'||id==='dancer'){
    const [shadow,cloth,trim]=palette,ninja=id==='ninja';
    for(const d of sides) {
      const point=(t,s)=>[.028*d+.052*s+.102*t*d+.102*t*t*swing,
        -t*(.208+.049*d)+s*.022*d*t,-.098*t*t+.013*s*t+.017*Math.sin(6*t+time*3)*t+wind*t];
      m.group(ninja?.198:0,id==='dancer'?.598:.531,ninja?.513:.525,ninja?.387:0,()=>{
        for(let j=0;j<5;j++){
          const a=j*.2,b=a+.2;
          m.quad(point(a,-1),point(a,1),point(b,1),point(b,-1),j===4?trim:j===0?shadow:cloth);
          m.rod(...point(a,d),...point(b,d),.007,shadow,4);
        }
      });
    }
  }
}
