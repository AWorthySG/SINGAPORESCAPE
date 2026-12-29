import {surface,finish} from '../surfaces.js';
import {sheet,piping,tint} from '../modelling.js';
import {bead,brass,gold,gleam,ink,pearl,sides,tau} from './figure.js';
import {follow,studs} from './regalia.js';
import {printMotif} from './batik.js';
import {holly,snowCrystal} from '../../world-3d/winter/figures.js';

// The coat is already on the form. Use its angle and height so hems and
// numerals keep the same curve as the cloth down to the last stitch.
function band(m,h,w,colour,r=.029){
  const at=(u,v)=>follow(u*tau,h+w*(v-.5),r+.004*Math.sin(Math.PI*v));
  sheet(m,at,m.coarse?21:39,4,(_u,v)=>tint(colour,.74+.335*v));
  if(!m.coarse)piping(m,u=>at(u,.907),38,.004,tint(colour,1.128),4);
}
function oxford(m,dark,cloth,edge){
  band(m,.331,.069,dark,.012);
  band(m,.354,.012,edge,.024);
  const placket=(u,v)=>follow((2*u-1)*.103,.349+.367*v,.022);
  sheet(m,placket,6,8,cloth);
  for(const d of sides){
    const angular=(u,v)=>{
      const a=.066+.801*u-.162*v;
      const drop=.144*Math.sin(2.342*u+.399);
      return follow(a*d,.783-.066*Math.cos(a)-v*drop,.014+.021*v+.027*(1-u));
    };
    sheet(m,angular,13,5,(_u,v)=>tint(cloth,1.079-.142*v),d>0);
    piping(m,t=>angular(t,1),13,.011,dark);
    piping(m,t=>angular(t,.918),13,.0039,edge,4);
  }
  for(let i=0;i<3;i++)studs(m,...follow(0,.409+.069*i,.026),.014,pearl,edge);
  surface(m,finish.cloth,()=>{
    // Broad point, knot and a rolled stripe in school colours.
    const tie=(u,v)=>{
      const x=u*2-1,a=x*(.075+.07*v);
      return follow(a,.673-.186*v+.051*v**6*Math.abs(x),.074+.036*v+.006*Math.cos(Math.PI*x));
    };
    sheet(m,tie,8,12,u=>tint(dark,.93+.314*u),true);
    for(const j of [.362,.507])sheet(m,(u,v)=>tie(u,j+.068*v+.171*u),8,3,edge,true);
    m.group(...follow(0,.714,.085),0,()=>m.lathe([[-.047,.034,.022,dark],
      [-.031,.046,.033,edge],[.023,.071,.044,dark],[.049,.061,.035,edge],[.05,0,0]],12,true),1,-.08);
  });
  m.group(...follow(.537,.553,.018),.537,()=>{
    m.block(0,0,0,.142,.118,.017,edge,.006);
    m.block(0,-.01,.009,.127,.105,.019,cloth,.005);
    m.block(0,.061,.021,.133,.014,.008,dark,.004);
    m.group(0,0,.022,0,()=>printMotif(m,'star',dark,gold,edge,true),.042);
  });
  // A sewn yoke follows the shoulders on the back.
  piping(m,u=>follow(1.73+u*2.824,.729-.069*Math.sin(u*Math.PI),.007),25,.009,edge);
}
function sports(m,red,shadow,cloth,edge){
  const line=red?pearl:shadow;
  const neck=(u,v,r=0)=>{
    const a=u*tau,front=Math.max(0,Math.cos(a));
    const h=.751+.009*Math.cos(a*2)-.097*Math.pow(front,4.6);
    return follow(a,h+v*.049,.018+r+.009*Math.sin(Math.PI*v));
  };
  sheet(m,neck,40,5,line);
  sheet(m,(u,v)=>neck(u,1-.06*v,-.076*v),40,3,tint(line,.76));
  for(const v of [0,1])piping(m,u=>neck(u,v),40,.006,red?shadow:pearl);
  // Narrow side gores sit between the shirt body and sleeve.
  for(const d of sides){
    const side=(u,v)=>follow(d*(1.571+(u-.5)*(.27+.368*v)),.278+.424*v,.006+.008*Math.sin(9*u+v));
    sheet(m,side,10,10,(u,v)=>tint(shadow,.891+.21*v),d<0);
    for(const u of [0,.935])piping(m,v=>side(u,v),12,.009,edge);
  }
  if(!red){
    m.lathe([[.111,.085,.069,shadow],[.137,.188,.164,shadow],[.181,.264,.23,shadow],[.258,.367,.327,shadow],
      [.348,.424,.391,tint(shadow,.845)],[.358,.437,.4,line],[.393,.443,.407,shadow],
      [.408,.446,.405,edge],[.413,.429,.386,shadow]],28,true);
    for(const d of sides){
      m.curve([[.437*d,.391,.002,.019,pearl],[.412*d,.305,.004,.018],
        [.341*d,.232,.008,.016],[.258*d,.175,.029,.012]],8);
      m.curve([[0,.38,.408,.008,pearl],[.027*d,.411,.409,.009],
        [.052*d,.373,.408,.009],[.016*d,.377,.415,.009],[.033*d,.321,.39,.009],
        [.042*d,.302,.379,.006]],7);
    }
    m.group(...follow(.563,.58,.026),.563,()=>{
      m.ellipsoid(0,0,0,.069,.076,.016,shadow,12,6);
      m.group(0,0,.018,0,()=>printMotif(m,'star',cloth,pearl,edge,true),.056);
    });
    return;
  }
  band(m,.286,.041,shadow,.012);
  band(m,.3,.014,pearl,.019);
  // Varsity 65. Trace the corners with two sizes of tape so the number
  // stays legible from the usual overhead view.
  for(const back of [0,Math.PI])for(const digit of sides){
    const strokes=[[-1,0,1,0],[1,0,1,.48],[1,.48,-1,.48],[-1,.48,-1,1],[-1,1,1,1]];
    if(digit<0)strokes.push([-1,.48,-1,0]);
    const at=(x,v,r)=>follow(back+.232*digit+x*.142,.374+.224*v,r);
    for(const [x,y,i,j] of strokes)for(const d of [0,1])
      piping(m,t=>at(x+(i-x)*t,y+(j-y)*t,.009+.008*d),4,d?.014:.018,d?edge:shadow,6);
  }
}

function batik(m,shadow,cloth,edge){
  const colors=[0xffab90,0x82dfce,edge];
  // Wrap the dyed panel around the hips and lay the crossing collar
  // above the printed ground. Mirror the edging on the back.
  const ground=(u,v)=>{
    const a=tau*u;
    return follow(a,.252+.498*v,.033+.031*(1-v)**4+.008*Math.cos(a*17+2*v));
  };
  sheet(m,ground,m.coarse?30:56,11,(u,v)=>tint(cloth,.843+.162*v+.083*Math.cos(u*106.814+v)));
  for(const v of [.009,.053,.902,.952])piping(m,t=>ground(t,v),46,.006,v>.93?pearl:edge);
  const n=m.coarse?8:12;
  for(let row=0;row<(m.coarse?2:3);row++)for(let j=0;j<n;j++){
    const u=(j+.47*row)/n,h=(m.coarse?.301+.331*row:.215+.246*row);
    const a=tau*u;
    m.group(...ground(u,h),a,()=>{
      const tint=colors[(row+j)%colors.length];
      m.group(0,0,.009,0,()=>printMotif(m,(row+j)%3?'roselle':'butterfly',shadow,tint,pearl,true),
        row===1?.071:.053,-.108,1.279*j+.441*row);
      if(!m.coarse)for(let j=-1;j<=1;j++)bead(m,.079,.036*j,.003,.008,j?edge:pearl);
    },1,-.29*(1-h));
  }
  for(const d of sides){
    const edgeLine=(u,v)=>follow(d*(u*3.334-.192),.624+.122*Math.min(1,1.82*Math.sin(Math.PI*u))+.057*v,.049+.006*d+.012*Math.sin(Math.PI*v));
    sheet(m,edgeLine,29,5,shadow,d<0);
    for(const v of [.064,.892])piping(m,u=>edgeLine(u,v),28,.0089,edge);
  }
  for(let j=0;j<3;j++)studs(m,...follow(.149-.07*j,.65-.087*j,.099),.026,gold,brass);
}
function hydra(m,shadow,cloth,edge){
  surface(m,finish.metal,()=>{
    for(let j=0;j<5;j++){
      const y=.315+j*.084;
      const at=(u,v)=>{
        const a=tau*u;
        return follow(a,y+.128*v-.035*Math.cos(a),.062+.028*(1-v)+.009*Math.cos(a*12));
      };
      sheet(m,at,38,5,(u,v)=>tint(cloth,.613+.529*v+.067*Math.cos(u*75.3982)));
      piping(m,u=>at(u,.116),38,.0085,j?edge:gold);
      if(!m.coarse)for(let i=1;i<=9;i++){
        const a=(i+.391*(j%2))/12;
        if(a<.127)continue;
        bead(m,...at(a,.271),.012,i%2===0?gold:gleam);
      }
    }
    for(const d of sides){
      const line=t=>follow(d*t*1.544,.614+.16*t,.099-.052*t*t);
      piping(m,line,18,.015,gold);
      studs(m,...follow(d*1.513,.764,.058),.021,gold,brass);
    }
    // Three chased necks rise out of a common knot. The heads face
    // different directions so the breastplate reads from either side.
    for(const k of [-1,1,0]){
      const x=k*.142,y=k?.574:.683,z=k?.543:.588;
      m.curve([[0,.349,.474,.023,brass],[k*.055,.387,.516,.03,edge],
        [x*.873,y-.134,z+.021,.037,cloth],[x*1.149,y-.072,z-.015,.031,edge],
        [x,y,z,.031,edge]],9);
      m.group(x,y,z,.661*k,()=>{
        m.ellipsoid(0,.018,0,.072,.063,.049,tint(edge,.853),13,8);
        m.ellipsoid(0,-.006,.043,.064,.039,.044,edge,11,5);
        for(const d of sides){
          m.curve([[.032*d,.056,-.014,.022,brass],[.057*d,.092,-.026,.014,gold],
            [.054*d,.125,-.057,.001,gleam]],6);
          m.ellipsoid(.042*d,.03,.049,.013,.011,.008,ink,8,5);
          bead(m,.042*d,.033,.056,.006,gleam);
          bead(m,.021*d,.004,.084,.0055,shadow);
        }
      });
    }
    studs(m,0,.364,.494,.037,gold,shadow);
    for(const d of sides)piping(m,t=>follow(Math.PI+d*t*.478,.713-.264*t,.117),12,.015,edge);
  });
}

function shearling(m,rx,rz,y,height){
  surface(m,finish.fur,()=>{
    const ruff=(u,v)=>{
      const a=tau*u,t=tau*v+.062*Math.sin(16*a);
      const fluff=1+.093*Math.sin(13*a+.221)+.061*Math.cos(19*a-2*t)+.029*Math.cos(32*a+3*t);
      const r=Math.cos(t)*height*.818*fluff;
      return [Math.sin(a)*(rx+r),y+height*Math.sin(t)*fluff-.016*Math.cos(a),Math.cos(a)*(rz+r)];
    };
    sheet(m,ruff,m.coarse?32:72,m.coarse?7:11,(u,v)=>tint(pearl,.898+.095*Math.sin(tau*v)+.034*Math.sin(84*u)));
  });
}
function christmas(m,shadow,edge){
  shearling(m,.456,.419,.711,.058);
  shearling(m,.348,.321,.275,.042);
  surface(m,finish.leather,()=>{
    band(m,.416,.114,0x43202b,.047);
    for(const y of [.376,.455])band(m,y,.012,0x90422d,.052);
    for(let j=-4;j<6;j++)if(Math.abs(j)>1)bead(m,...follow(.166*j,.417,.057),.012,brass);
  });
  for(const d of sides){
    const seam=(u,v)=>follow(d*(.135+.007*u),.467+.208*u,.036+.004*v);
    piping(m,u=>seam(u,0),9,.009,shadow,5);
    if(!m.coarse)for(let j=0;j<6;j++)piping(m,u=>seam((j+.484*u)/6,1),3,.0045,edge,4);
  }
  for(const y of [.533,.609])studs(m,...follow(0,y,.049),.028,gold,brass);
  for(const d of sides){
    m.block(d*.106,.417,.443,.027,.117,.036,gold,.008);
    m.block(0,.417+d*.056,.446,.223,.025,.028,gold,.008);
  }
  m.rod(-.096,.416,.459,.021,.416,.459,.01,gold,6);
  m.group(...follow(-.476,.692,.049),-.476,()=>{
    m.ellipsoid(0,0,0,.058,.047,.041,brass,10,7);
    holly(m,0,0,.033,.207);
  },1,0,.328);
  m.group(0,.56,-.417,Math.PI,()=>snowCrystal(m,0,0,.001,.186,edge,gold));
}
export function stockingCap(m,shadow,cloth){
  const crown=(u,v)=>{
    const a=tau*u,fold=.015*Math.cos(8*a-2*v)+.009*Math.sin(11*a+v);
    const r=(.341+fold*Math.sin(.074+v*2.729))*(1-v**1.464);
    return [r*Math.sin(a)+.278*v*v,1.324+.438*v+.046*Math.cos(a)*v*(1-v),
      .906*r*Math.cos(a)-.109*v*v];
  };
  sheet(m,crown,m.coarse?22:44,13,(u,v)=>tint(cloth,.84+.22*v+.054*Math.cos(50.265*u-2*v)));
  m.curve([[.128,1.576,-.079,.138,shadow],[.205,1.673,-.085,.112,cloth],
    [.268,1.691,-.1,.074],[.357,1.609,-.134,.058],
    [.392,1.52,-.098,.032],[.403,1.459,-.042,.014,shadow]],15);
  shearling(m,.329,.3,1.331,.052);
  m.group(-.174,1.323,.341,-.513,()=>holly(m,0,0,0,.183),1,0,.097);
  surface(m,finish.fur,()=>{
    const puff=(u,v)=>{
      const t=Math.PI*(v-.5),a=tau*u;
      const r=.094+.006*Math.cos(6*a+13*v)+.004*Math.sin(38*v+4*a);
      return [.409+r*Math.sin(a)*Math.cos(t),1.43+.108*Math.sin(t),-.028+r*Math.cos(a)*Math.cos(t)];
    };
    sheet(m,puff,23,12,(u,v)=>tint(pearl,.897+.14*v+.068*Math.cos(37.699*u+13*v)));
  });
}

export function occasion(m,[dark,cloth,edge,,,detail]){
  switch(detail){
    case 'school':return oxford(m,dark,cloth,edge);
    case 'lions':case 'shorts':return sports(m,detail==='lions',dark,cloth,edge);
    case 'batik':return batik(m,dark,cloth,edge);
    case 'fir':return christmas(m,dark,edge);
    case 'hydra':return hydra(m,dark,cloth,edge);
  }
}
