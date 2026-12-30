// A fitted coif closes beneath the cheekbones. Scout hoods have more
// cloth behind the crown. Both are cut from the front binding through
// to a single piece of lining at the nape, including the sides.
import { finish,surface } from '../../surfaces.js';
import { sheet,piping,tint } from '../../modelling.js';
import { bead,brass,gold,gleam,sides,tau } from '../figure.js';
import { inlay,crest,petal } from '../etching.js';
import { blossom } from '../garland.js';

function mail(m,at,p){
  // The centre of each link is open to the dark lining. Alternate the
  // twist, so the top half passes over its neighbour in the next row.
  const n=m.coarse?15:22;
  const rows=m.coarse?5:8;
  for(let row=0;row<rows;row++) {
    const v=.068+.739*row/rows;
    const count=Math.round(n*(1-.685*v*v));
    for(let j=0;j<count;j++){
      const x=(j+.5)/count;
      const ring=(t,h)=>{
        const a=t*tau,s=Math.sin(a),c=Math.cos(a);
        const offset=.012+.005*c+.005*s*(row%2?1:-1);
        const r=Math.sin(h*Math.PI);
        return at(x+(.417+.213*h)*c/count,v+s*(.32+.231*h)/rows,
          offset+.007*r);
      };
      sheet(m,ring,m.coarse?7:10,2,(t,h)=>h===.5?tint(p.edge,.846+.143*Math.cos(t*tau)):p.c,true);
    }
  }
}
function shingles(m,at,p){
  for(let k=0;k<(m.coarse?5:8);k++){
    const rows=m.coarse?5:8,v=.046+.715*k/rows;
    const n=Math.round((m.coarse?11:17)*(1-.54*v*v));
    for(let j=0;j<n;j++){
      const x=(j+.5)/n;
      const scale=(u,t)=>{
        const w=u*2-1;
        const curl=1-Math.abs(w)**1.45;
        const tail=(.685*t+.498*curl*t**3)/rows;
        return at(x+.506*w/n,v+tail,.011+.009*t+.014*curl*t);
      };
      sheet(m,scale,6,4,(u,t)=>t<.05?p.shadow:tint(p.c,.668+.441*t+.327*Math.sin(u*3.7)));
      if(!m.coarse)piping(m,t=>scale(t,1),6,.0035,p.shine,4);
    }
  }
}
function buckle(m,mate,p) {
  for (const d of sides) {
    const at=(t,v)=>{
      const [x,y,z]=mate(d,t);
      return [x,y+.045*v,z];
    };
    sheet(m,(u,v)=>at(u,v*2-1),20,3,0x78381b,d>0);
    for(const e of sides)piping(m,t=>at(t,e),20,.0076,e<0?0x482211:0xe59846);
  }
  surface(m,finish.metal,()=>{
    const [x,y,z]=mate(1,1);
    m.group(x,y,z,0,()=>{
      for(const d of sides) {
        m.block(0,.052*d,.009,.141,.024,.038,gold,.008);
        m.block(.063*d,0,.008,.023,.11,.037,gold,.008);
      }
      m.rod(-.065,0,.027,.021,0,.027,.01,gleam);
      bead(m,.024,0,.023,.012,brass);
      if(p.field)inlay(m,.114,0,-.013,.029,p);
    });
  });
}

// A raised motif or beaded tassel makes each family readable in profile.
function pin(m,p,high){
  const plant=p.mark==='leaf',sun=p.mark==='sun',bolt=p.mark==='bolt';
  const wing=bolt||p.mark==='moon'||p.mark==='wave'||sun;
  const d=high?1:-1;
  if(plant||wing)for(let j=0;j<4;j++) {
    const a=.344+j*.332;
    petal(m,0,0,0,.054,.187+.029*Math.sin(j),j%2?p.gem:p.shine,-d*a);
    if(!m.coarse)m.rod(0,0,.009,Math.sin(a)*.152*d,Math.cos(a)*.152,.012,.0046,p.edge,4);
  }
  m.ellipsoid(0,0,0,.08,.077,.03,tint(p.edge,.71),12,5);
  if(plant||sun)m.group(0,0,.031,0,()=>blossom(m,plant?0xff8683:0xffdf89),.087);
  else {
    surface(m,finish.metal,()=>m.ellipsoid(0,0,.024,.072,.064,.018,p.edge,10,5));
    inlay(m,0,0,.041,.059,p);
  }
  if(high){
    for(let j=0;j<2;j++)m.group((j-.52)*.086,-.046,.036,0,()=>{
      const h=.136+.032*j;
      for(let k=0;k<=4;k++)bead(m,0,-h*k/4,0,.017,k%2?p.edge:p.gem);
      m.curve([[0,-h,0,.007,p.edge],[0,-h-.022,.001,.029,p.edge],
        [0,-h-.086,.007,.039,p.gem],[0,-h-.115,.019,.004,p.shadow]],7);
    });
  }
}

export function coif(m,p){
  const chain=p.base==='coif',dragon=p.base==='dragonhide_coif',hide=p.family==='hide';
  const tight=chain||dragon,stitched=!hide,rich=p.rank>2&&!tight,coarse=m.coarse;
  const line=chain?0x2f384e:tint(p.c,.364),pipingColour=chain?brass:p.edge;
  const arc=(u,v,lift=0)=>{
    const a=(u-.5)*4.128,sa=Math.sin(a),ca=Math.cos(a);
    const top=Math.max(0,ca),side=Math.min(0,ca);
    const phi=.5*Math.PI*Math.max(0,(v-.338)/.662);
    const back=Math.sin(phi),w=Math.cos(phi);
    const flat=Math.min(1,Math.max(0,1-v/.292));
    const point=tight?0:stitched?.124:.082;
    const gather=tight?0:.017*Math.sin(15*a+v*5)*Math.min(1,Math.abs(a))*(1-top)+.011*Math.sin(8*a-v*8);
    const extra=.026*sa*sa*Math.min(1,6*v);
    const r=(hide?.421:.45)-.042*flat*flat+lift+gather+extra;
    const h=r+.104-(tight?.035:0);
    const peak=point*(.151*top**4+.693*top**4*flat+.588*back);
    const brim=.02*Math.sin(a*3)**2;
    return [(r+.02*side-.011*flat)*sa*w+.08*point*back,
      -.27+(.481+.039*top+.04*side+lift+gather-.073*flat*flat)*ca*w+peak
        +.035*back-.028*back**3+(h-.527)*top*w,
      (.302+.019*sa*sa+brim-.028*top+.39*point*top**6-.938*Math.min(v,.338))*w
        -back*(.449+point*.778+lift)];
  };
  const cols=coarse?24:56;
  const fabric=chain?finish.metal:hide?finish.leather:finish.cloth;
  surface(m,fabric,()=>{
    sheet(m,arc,cols,coarse?14:31,(t,v)=>v<.027?tint(line,.7):
      tint(chain?line:p.c,.821+.119*Math.sin(38*t-v*9)+.089*Math.cos(16*t)+.136*v));
    sheet(m,(u,v)=>{
      const [x,y,z]=arc(u,0);
      return [x*(1-.139*v),y-.016*v,z-.169*v];
    },cols,3,line,true);
    // The underside turns in behind the shoulder and meets across the back.
    const underside=(u,v)=>{
      const [x,y,z]=arc(0,v);
      const s=Math.sin(u*Math.PI);
      return [x*(1-2*u),y-(.146+.13*v)*s*(1-v),z-.249*s*(1-v)];
    };
    sheet(m,underside,coarse?15:32,coarse?10:23,(u,v)=>tint(p.shadow,.619+.486*v),true);
    piping(m,t=>arc(t,0,.004),cols,.022,line);
    piping(m,t=>arc(t,.024,.007),cols,.014,pipingColour);
    piping(m,t=>arc(t,.047,.007),cols,.006,tint(pipingColour,1.39));
    if(dragon)shingles(m,arc,p);
    else if(chain)mail(m,arc,p);
    else for(const d of sides){
      const path=(u,v)=>arc(.5+.47*u*d,v,.012);
      if(!coarse)for(let j=0;j<20;j++)piping(m,t=>path((j+.177+.52*t)/20,.065),2,.0039,
        tint(p.edge,.881),4);
      const tuck=(u,v)=>arc(.5+d*(.185+.097*u+.042*Math.cos(4*u)),.074+u*.819,v);
      piping(m,t=>tuck(t,.003),27,.01,p.shadow);
      if(!coarse)piping(m,t=>tuck(t,.009),27,.0048,p.shine);
      if(!stitched&&p.mark==='stars')for(const [a,h] of [[.542,.245],[.1,.274],[.228,.132],[.755,.452]]){
        m.group(...path(a,h),d*a*1.633,()=>crest(m,0,0,0,.037,p),1,-1.14+h*1.19);
      }
    }
  });
  const tie=(d,t)=>{
    const [x,y,z]=arc(d<0?0:1,0);
    return [x*Math.cos(t*Math.PI*.5),y-.123*t+.018*t*t,z+(.433-z)*Math.sin(t*Math.PI*.5)];
  };
  if(tight)buckle(m,tie,p);
  else {
    for(const d of sides){
      sheet(m,(u,v)=>{
        const [x,y,z]=tie(d,u);
        return [x*(1+.12*v),y+.064-.122*v-.014*Math.sin(u*6),
          z+.05*Math.sin(v*Math.PI)+.026*Math.cos(10*v)*u];
      },20,10,(u,v)=>tint(p.c,.96+.232*Math.sin(v*11+u)),d<0);
      piping(m,t=>tie(d,t),22,.014,p.edge);
    }
    const [x,y,z]=tie(1,1);
    m.ellipsoid(0,y,z+.052,.089,.067,.036,line,11,6);
    crest(m,x,y,z+.094,.088,p);
    if(rich||p.mark==='sun'){
      const high=hide;
      m.group(...arc(high?.799:.116,.175,.01),high?1.006:-1.317,()=>pin(m,p,high),1,-.277);
    }else if(!stitched){
      for(const d of sides)m.group(...arc(.5+d*.472,.097,.014),d*1.05,()=>inlay(m,0,0,0,.041,p));
    }
  }
  return arc;
}
