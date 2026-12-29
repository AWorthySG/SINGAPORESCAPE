import {surface,finish,tailoring} from '../surfaces.js';
import {sheet,piping,tint} from '../modelling.js';
import {follow,studs} from './regalia.js';
import {badge,bead,brass,gleam,gold,pearl,sides,tau} from './figure.js';

// A continuous underdress, then two flared fronts. Angle and distance
// down the seam are shared by the piping, lining, embroidery and stole.
const row=[[.147,.402,.368],[.196,.417,.383],[.246,.399,.364],[.314,.39,.35],
  [.414,.427,.384],[.522,.452,.41],[.673,.477,.429],[.834,.473,.426]];
function body(a,y,bias=0){
  const j=y>=.834?row.length-1:Math.max(1,row.findIndex(r=>r[0]>y));
  const [h,w,z]=row[j-1],[high,wide,deep]=row[j];
  const t=(y-h)/(high-h);
  return [Math.sin(a)*(w+(wide-w)*t+bias),y,Math.cos(a)*(z+(deep-z)*t+bias)];
}

function foundation(m,c,dark){
  const point=(u,v,z=0)=>{
    const a=tau*(u-.5);
    const wave=Math.sin(14*a+.46*v)+.36*Math.sin(8*a-1.7);
    return body(a,.15+v*.369+.006*wave*(1-v),.012+.011*(1-v)*wave+z);
  };
  sheet(m,point,m.coarse?24:40,m.coarse?4:8,(u,v)=>v===0?dark:tint(c,.84+.179*v+.054*Math.sin(14*tau*u)));
  piping(m,t=>point(t,.019),48,.0094,dark);
  piping(m,t=>point(t,.083,.004),48,.0087,gold);
}

function border(m,d,id,main,dark) {
  const holy=id==='paladin',priest=id==='priest',zeal=id==='zealot';
  const blue=id==='wizard',spell=blue||id==='sorcerer';
  const open=priest?.439:holy?.572:zeal?.107:.073;
  // The fronts open at the clasp. Draw long pleats from the hem into
  // smaller gathers that die out under the collar. The far end of the
  // panel tucks inside the cape at the back.
  const panel=(u,t,h=0)=>{
    const split=open+t*t*(holy?.45:zeal?.81:.672);
    const a=split+(2.706-split)*u;
    const pulled=.673+.126*(1-Math.cos(a))*.59;
    const y0=(holy?.244:.191)+.078*Math.exp(-u*22)+.014*Math.sin(9*a+.378*d);
    const raised=1-Math.exp(-u*28);
    const y=(1-t)*pulled+t*y0;
    const fold=Math.sin(a*12.39+2.674*t+.679*d)+.322*Math.cos(19*a-.854*t);
    const r=.022+.027*(1-raised)+(.011+.014*t)*fold*raised+.006*Math.cos(t*11)
      -.043*u**9;
    return body(a*d,y,r+h);
  };
  const colour=holy?pearl:main;
  sheet(m,panel,m.coarse?16:28,m.coarse?7:12,(u,t)=>tint(colour,
    .967+.086*Math.sin(28*u-1.11*t)-.174*t*t-.079*(1-u)**8),d>0);
  // Velvet lining on the return. Two separate seams also prevent the
  // contrasting gold thread from disappearing inside the open hem.
  if(!m.coarse)sheet(m,(u,v)=>panel(v*.107,u,.012),17,4,
    (t,v)=>tint(holy?0xffcf86:dark,.836+.318*v),d<0);
  piping(m,t=>panel(0,t,.001),17,.015,dark,6);
  piping(m,t=>panel(.011,t,.015),17,.012,gold,7);
  if(!m.coarse)piping(m,t=>panel(.032,t,.018),17,.0051,gleam,4);
  if(!m.coarse)piping(m,t=>panel(t,1,.009),30,.012,dark,5);
  piping(m,t=>panel(t,.955,.014),m.coarse?15:30,.0091,gold,5);
  if(priest||holy)return;
  // Secondary embroidery is stitched along the moving hem. Large, simple
  // symbols keep the moon, star and flame readable during movement.
  const stitch=(u,v,r,c,n=4)=>{
    const a=(.106+1.99*u)*d;
    m.group(...panel(u,v,.017),a,()=>badge(m,0,0,0,r,c,n),1,.125);
  };
  if(blue){
    for(const [u,v,r] of [[.137,.417,.049],[.21,.569,.03],[.226,.271,.019],[.31,.47,.037],[.334,.669,.022]])
      stitch(u,v,r,r>.027?gold:pearl);
  }else if(spell){
    const curl=(t,q=.019)=>{
      const r=.098-.089*t;
      return panel(.184+r*Math.cos(7.21*t),.49+2.04*r*Math.sin(7.21*t),q);
    };
    piping(m,t=>curl(t),24,t=>.017-.012*t,gold,6);
    stitch(.31,.31,.029,gleam);stitch(.367,.53,.022,pearl);
  }else if(zeal){
    for(let j=0;j<3;j++){
      const flame=(v,k)=>panel(.112+.101*j+.031*v+.043*Math.sin(3.91*v)+.064*k*Math.sin(v*Math.PI),
        .953-(.39-.062*j)*v,.016);
      sheet(m,flame,10,3,(t,k)=>k===0?gold:tint(0xf26214,1.2-.439*t),d<0);
    }
  }
  if(!m.coarse)for(let j=0;j<5;j++)stitch(.094+.094*j,.853,.015,gleam);
}

function stole(m,d){
  const stripe=(t,v,h=0)=>{
    const a=.153+.37*v+.532*(t-.38)**2+.13*t;
    const y=.697+.068*v-.493*t+.006*Math.sin(5*t)-.049*t**6*v;
    return body(d*a,y,.051+.017*Math.sin(v*Math.PI)+.009*Math.sin(9*t)+h);
  };
  sheet(m,stripe,17,8,(t,v)=>v===0||v===1?gold:tint(pearl,.891+.17*Math.sin(Math.PI*v)),d<0);
  for(const v of [0,1])piping(m,t=>stripe(t,v,.002),17,.009,brass);
  for(const t of [.889,.953,1])piping(m,v=>stripe(t,v,.007),6,.006,gold);
  if(!m.coarse)for(let j=0;j<9;j++) {
    const [x,y,z]=stripe(1,j/8);
    m.rod(x,y,z,x+d*.014,y-.041-(j%3)*.004,z+.016,.006,j%2?pearl:gold,5);
  }
  piping(m,t=>stripe(.369+.335*t,.5,.006),7,.018,brass);
  piping(m,v=>stripe(.473,.154+.692*v,.009),7,.014,gold);
  bead(m,...stripe(.477,.5,.022),.021,gleam);
}

function shawl(m,d,id,shade,cloth) {
  const holy=id==='paladin';
  const width=holy?.151:.079;
  const rim=holy?0xd49141:shade;
  const c=holy?pearl:cloth;
  const fold=(u,v,r=0)=>{
    const a=u*1.768+(holy?.143:0);
    const high=Math.sin(Math.PI*u);
    const y=.681+.153*(1-Math.exp(-2.7*u))-.027*u**3
      -(.46+.61*high)*width*v+.022*Math.sin(2*Math.PI*u);
    const tube=.032+.021*Math.sin(v*Math.PI)+.013*high*Math.sin(11*v-2.33*u);
    return follow(a*d,y,tube+r+(holy?.038:.016)*high);
  };
  sheet(m,fold,m.coarse?12:20,m.coarse?5:9,(u,v)=>tint(c,.912+.075*Math.cos(v*11-1.52*u)+.112*(1-v)),d>0);
  piping(m,t=>fold(t,1,.004),23,.013,rim);
  piping(m,t=>fold(t,.934,.011),23,.008,holy?gleam:gold,5);
  if(!m.coarse)piping(m,t=>fold(t,.041,.007),19,.01,rim,5);
  piping(m,t=>fold(t,.184,.008),23,.005,holy?pearl:gleam,5);
  if(holy) {
    const flap=(u,t,r=0)=>{
      const a=.137+.843*u+.578*t*t;
      const y=.656+.107*u-.337*t+.031*Math.sin(u*Math.PI)+.019*t*Math.cos(u*6.28);
      return body(d*a,y,.036+.022*Math.sin(u*6+.916*t)-.015*Math.sin(10*u-1.19*t)+r);
    };
    sheet(m,flap,16,12,(u,t)=>tint(pearl,.949+.112*Math.sin(7*u-1.25*t)-.052*t),d>0);
    piping(m,u=>flap(u,1,.007),17,.014,rim);
    piping(m,t=>flap(0,t,.006),15,.013,gold,6);
    piping(m,t=>flap(.047,t,.003),15,.008,gleam,5);
  }
}

export function vestments(m,id,[shade,main]){
  const zealot=id==='zealot',paladin=id==='paladin',priest=id==='priest';
  foundation(m,paladin?0xffdfac:tint(main,.862),shade);
  for(const d of sides){
    border(m,d,id,main,shade);
    if(priest)stole(m,d);
    shawl(m,d,id,shade,main);
    if(zealot||paladin) {
      const chevron=(t,r)=>body(d*t*(paladin?.941:.614),.246+.114*t,r-.031*t**5);
      piping(m,t=>chevron(t,.027),18,.021,brass,6);
      piping(m,t=>chevron(t,.041),18,.016,gold,6);
    }
  }
  surface(m,finish.metal,()=>{
    if(id==='sorcerer'){
      const pt=i=>[.094*Math.cos(i*.457),.617+.093*Math.sin(i*.457),.507,.006+.032*Math.sin((i-2)*Math.PI/10),gold];
      m.curve(Array.from({length:11},(_,i)=>pt(i+2)),8);
      badge(m,.063,.623,.521,.044,gleam,5);
    } else if(paladin) {
      for(const [width,z,c] of [[.082,.473,brass],[.063,.5,gold]]){
        m.block(0,.523,z,width,.224+width*.28,.034,c,.017);
        m.block(0,.564,z,.168+width*.5,width,.034,c,.017);
        for(const [x,y] of [[.086,.564],[-.086,.564],[0,.61],[0,.425]])
          m.ellipsoid(x,y,z,width*.567,width*.561,.024,c,10,5);
      }
      badge(m,0,.563,.518,.049,gleam,4);
      bead(m,0,.563,.53,.019,pearl);
    } else if(priest)studs(m,0,.604,.486,.06,gold,brass);
    else {
      badge(m,0,.623,.481,.131,brass,zealot?4:5);
      badge(m,0,.63,.505,.112,gold,zealot?4:5);
      bead(m,0,.629,.549,.029,zealot?0xf65026:gleam);
    }
  },tailoring);
}
