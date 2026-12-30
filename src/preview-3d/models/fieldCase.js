import {piping,sheet,tint} from '../modelling.js';
import {finish,surface} from '../surfaces.js';
import {bead,brass,gold,gleam,leather,pearl,sides,tau} from './figure.js';

const saddle=0xa84d21, seam=0x56222a, honey=0xea9941, cream=0xffeda9;

// A field case hangs on one hip. The lid is cut from the same saddle
// leather as the sides, with the two edges turning back under the flap.
function caseBody(m,dark,canvas,trim) {
  const n=m.coarse?12:20;
  const at=(u,v,off=0)=>{
    const a=tau*u,b=.75+.25*Math.sin(v*1.75);
    const signed=x=>Math.sign(x)*Math.abs(x)**.598;
    return [(.294*b+off)*signed(Math.sin(a)),.337*v-.174+.031*Math.cos(a*2)*(v-.5),
      (.131*b+off)*signed(Math.cos(a))-.019*v];
  };
  surface(m,finish.leather,()=>{
    sheet(m,at,n,5,(u,v)=>tint(canvas,.795+.244*v+.047*Math.cos(u*31)));
    for(const k of [0,1]){
      piping(m,t=>at(t,k),n,.015,dark,5);
      for(let i=0;i<n;i++)m.tri(at(i/n,k),at((i+1)/n,k),[0,k?.151:-.16,0],dark);
    }
    const flap=(t,v,h=0)=>{
      const a=v*2.02,w=2*t-1;
      return [.276*w,.167+.058*Math.cos(a)-.164*v**3+.065*w*w*v,
        -.041+.196*Math.sin(a)+.018*(1-w*w)-.036*w**4+h];
    };
    sheet(m,flap,n,8,(u,v)=>tint(trim,.928+.152*Math.cos(7*u)-.146*v),true);
    piping(m,t=>flap(t,1),n,.013,dark,5);
    piping(m,t=>flap(t,.913,.005),n,.007,gleam,4);
    for(const j of [0,1])piping(m,t=>flap(j,t),8,.013,dark,4);
    for(const d of sides){
      const band=(t,v)=>[.212*d+.059*(t-.5),.155-.295*v,.163-.081*v+.032*Math.sin(v*3.14)];
      sheet(m,band,3,6,leather,true);
      m.block(d*.212,-.015,.16,.073,.072,.019,brass,.008);
      m.block(d*.212,-.015,.174,.041,.041,.01,dark,.005);
    }
  });
}

function compass(m){
  m.group(0,.037,.164,0,()=>{
    surface(m,finish.metal,()=>{
      m.rod(0,0,-.031,0,0,.007,.104,brass,12);
      m.rod(0,0,.006,0,0,.019,.094,gold,12);
      m.rod(0,0,.02,0,0,.029,.08,0x104449,12);
      for(let i=0;i<4;i++){
        const p=(j,r,z)=>[r*Math.sin(j*Math.PI/2+.437),r*Math.cos(j*Math.PI/2+.437),z];
        const tip=p(i,i%2?.064:.093,.037);
        m.tri(p(i-.512,.033,.034),[0,0,.054],tip,i?cream:0xff5823);
        m.tri([0,0,.054],p(i+.512,.033,.034),tip,i?honey:0xbe2826);
      }
      bead(m,0,0,.056,.013,pearl);
    });
  },1,-.292);
}

function charts(m) {
  m.group(0,.253,.061,0,()=>{
    surface(m,finish.paper,()=>{
      m.rod(-.344,0,0,.344,0,0,.063,cream,10);
      if(!m.coarse)for(const d of sides)for(const r of [.049,.026]){
        m.rod(d*.341,0,0,d*(.354-(r-.026)*.198),0,0,r,r>.04?leather:pearl,9);
      }
    });
    for(const d of sides){
      m.rod(.164*d,0,0,.213*d,0,0,.07,leather,10);
      m.block(.188*d,0,.067,.061,.041,.021,gold,.01);
    }
  },1,0,.048);
}

export function routeCase(m) {
  const sling=(u,v)=>{
    const a=tau*u;
    const y=.527-.198*Math.sin(a)+.093*(v-.5);
    const r=.366+.027*Math.cos(2*a)-.104*Math.max(0,.543-y);
    return [r*Math.sin(a),y,.965*r*Math.cos(a)];
  };
  surface(m,finish.leather,()=>{
    sheet(m,sling,m.coarse?18:32,3,(_,v)=>v===0||v===1?seam:leather);
    for(const k of [0,1])piping(m,t=>sling(t,k),m.coarse?18:30,.008,honey,5);
    m.group(...sling(.093,.52),.57,()=>{
      m.block(0,0,.007,.108,.104,.027,brass,.009);
      m.block(0,0,.023,.088,.093,.021,gold,.008);
      m.block(0,0,.036,.061,.059,.014,leather,.005);
    },1,0,-.412);
  });
  m.group(.099,.451,-.376,Math.PI-.325,()=>{
    caseBody(m,seam,saddle,honey);
    compass(m);
    charts(m);
  },1,-.165,.196);
}

// The travel bag and a market basket share the cut, with heavier
// fastenings on the pannier. The stalks sit between the case and lid.
export function harvestBag(m){
  const line=(u,v)=>{
    const a=(u-.5)*4.446;
    const r=.468+.037*v-.024*Math.sin(a*2);
    return [Math.sin(a)*r,.637-.218*Math.sin(a)-.123*v,-Math.cos(a)*r*.941];
  };
  surface(m,finish.cloth,()=>sheet(m,line,24,4,(_,v)=>v===0||v===1?leather:0xd6ac6b));
  m.group(.165,.472,-.432,Math.PI-.364,()=>{
    caseBody(m,leather,0x955321,0xc48231);
    m.ellipsoid(0,.161,-.02,.274,.083,.146,leather,9,4);
    m.ellipsoid(.12,.227,.037,.108,.085,.084,0xdda135,9,4);
    m.ellipsoid(-.1,.219,.041,.113,.101,.082,0xe99d23,9,4);
    surface(m,finish.foliage,()=>{
      for(let j=-2;j<=2;j++){
        const leaf=(u,t)=>{
          const h=(2*u-1)*Math.sin(Math.PI*t);
          return [j*(.047+.111*t)+.089*h,.119+.33*t-.041*j*j*t-.072*h*j,
            .023*t+.191*t*t+.088*Math.sin(u*Math.PI)*Math.sin(t*3.141)];
        };
        sheet(m,leaf,4,6,(u,v)=>tint(u===.5?0xd1df64:j%2?0x357a35:0x63a837,.72+.311*v));
      }
    });
    m.ellipsoid(.073,.158,.142,.089,.072,.068,0xe74a20,8,5);
    m.ellipsoid(-.076,.133,.142,.09,.08,.087,0xe4ac26,9,5);
  },1.136,-.096,.213);
}
