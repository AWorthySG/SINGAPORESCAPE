// Equipment catalogue and worn headwear share the same mesh. The visual
// centre of the brow is local Y=0. Keep the front of helms raised for aiming.
import {bead,gold,pearl,sides,tau} from '../figure.js';
import {blossom} from '../garland.js';
import {inlay,crest,petal} from '../etching.js';
import {imprint} from '../../../world-3d/items/imprints.js';
import {coif} from './coifs.js';
import {helmMount,pins} from './mount.js';
import {pointed,circlet} from './ceremony.js';
import {band,dome,halo,peaked,plume,royal} from './bases.js';
import {holiday} from './christmas.js';
import {lanternCrown} from './lantern.js';
import {sheet,piping,tint} from '../../modelling.js';
import {piece,garment,finish,surface} from '../../surfaces.js';

// A folded brow with an unobstructed centre for the smith's jewel. The
// opening is narrower on the inside, so the cut reads from above and below.
function brow(m,p) {
  const arc=(a,v,lift=0)=>{
    const r=.416+.017*Math.sin(v*Math.PI)-.075*v*v+lift;
    return [r*Math.sin(a),.143*v-.028-.031*(1-Math.abs(a)),r*Math.cos(a)];
  };
  surface(m,finish.leather,()=>{
    sheet(m,(u,v)=>arc(2.06*u-1.03,v,-.014),26,4,tint(p.shadow,.38));
    piping(m,u=>arc(u*2-1,.024,-.008),28,.014,0x612e1a);
  });
  sheet(m,(u,v)=>arc(.44*u-.22,v),6,6,p.c);
  for(const d of sides)for(let j=0;j<4;j++){
    const a=.22+j*.2,slot=(u,v,l=0)=>arc(d*(a+u*.2),v,l);
    const cut=u=>.526+.259*Math.sqrt(Math.max(0,1-(u*2-1)**2));
    const foot=u=>.199+.048*(1-Math.sin(u*Math.PI));
    for(const start of [0,.74])sheet(m,(u,v)=>slot(start+.26*u,v),2,6,p.c,d<0);
    const edge=(u,v)=>slot(.26+.48*u,v);
    for(const [line,top] of [[foot,false],[cut,true]]) {
      sheet(m,(u,v)=>edge(u,top?line(u)+(1-line(u))*v:line(u)*v),6,2,p.c,d<0);
      sheet(m,(u,v)=>slot(.26+.48*u,line(u),-.014*v),6,1,top?p.shadow:p.edge,(d<0)!==top);
    }
    for(const x of [.26,.74])sheet(m,(u,v)=>slot(x,foot(0)+(cut(0)-foot(0))*u,-.014*v),2,1,p.shadow,(d<0)!==(x<.5));
    if(j%2)bead(m,...slot(.997,.139,.003),.0103,p.shine);
  }
  for(const h of [0,1])piping(m,u=>arc(u*2.04-1.02,h),32,.009,p.edge);
}

function nape(m,p){
  // Wrap the nape behind both cheeks. Leave the entire smile unobstructed.
  const arc=(i,h,r,z=0)=>{
    const a=Math.PI+(i/30-.5)*3.887;
    return [Math.sin(a)*r,h-.037*Math.sin(i*Math.PI/30),Math.cos(a)*r*.922+z];
  };
  const rows=[[.066,.386,p.c],[.019,.412,p.shadow],[-.018,.423,p.c],
    [-.146,.44,p.c],[-.176,.454,p.edge],[-.195,.454,p.shadow],
    [-.234,.451,p.c],[-.309,.455,p.edge],[-.331,.452,p.shadow],[-.332,.434,p.shadow],
    [-.195,.425,p.shadow],[.046,.361]];
  for(let i=0;i<30;i++)for(let j=1;j<rows.length;j++){
    const a=rows[j-1],b=rows[j];
    m.quad(arc(i,a[0],a[1]),arc(i+1,a[0],a[1]),arc(i+1,b[0],b[1]),arc(i,b[0],b[1]),a[2]);
  }
  for(let j=2;j<30;j+=2)bead(m,...arc(j,-.124,.448),.016,p.edge);
  // Rolled lower rims, with two hinged neck-guard straps. Their rivets
  // cast a narrow shadow across the back when the player runs away.
  for(const [h,r] of [[-.17,.454],[-.309,.455]])
    piping(m,t=>arc(2+26*t,h,r),26,.009,p.shine,4);
  for(const x of [10,20]){
    const [a,b,c]=arc(x,-.133,.452);
    m.group(a,b,c,Math.PI+(x/30-.5)*3.887,()=>{
      m.block(0,-.008,0,.062,.257,.036,p.shadow,.008);
      for(const h of [-.092,.043])bead(m,0,h,.019,.023,p.edge);
    });
  }
}
const plumes={aworthy:0x2e326f,sunstone:0xe22e3e,tempest:0x2689e3,verdant:0x7fb337,
  eclipse:0x682277,aurora:0xffa7da};
// Follow the shallow curve behind the visor with two sculpted wings.
// The upper socket and chevron stay clear of the cross and eyebrows.
function device(m,p,line) {
  const top=(x,y,bias)=>[x,y,.424-.926*x*x-.313*(y-.029)+bias];
  const solar=line==='sunstone',wing=line==='tempest',leaf=line==='verdant';
  for(const d of sides){
    if(solar||leaf)for(let k=0;k<5;k++){
      const a=.198+.221*k;
      const x=d*Math.sin(a),y=Math.cos(a);
      const feather=(t,v)=>{
        const r=.057+t*(.083+.021*(k%2));
        const f=Math.sin(Math.PI*t)**.69;
        const w=.023*f*(2*v-1);
        return top(x*r+w*y,.056+y*r-w*x,.012+.017*f*Math.sin(v*Math.PI));
      };
      sheet(m,feather,8,4,k%2?p.edge:leaf?p.gem:0xff8e2e,true);
    }
    for(let k=0;k<(wing?3:1);k++){
      const vane=(t,v)=>{
        const x=d*(.029+.291*t);
        const h=.077+.018*k+.017*k*t+.127*t*t-.037*Math.sin(t*3.22);
        const w=Math.sin(t*Math.PI)**.697*(wing?.018:.036);
        return top(x,h+w*(2*v-1),.021+.024*Math.sin(v*Math.PI));
      };
      sheet(m,vane,16,4,(u,v)=>v===.5?p.edge:wing&&k===2?p.gem:tint(p.edge,.781),d<0);
      if(!m.coarse)piping(m,t=>vane(t,.515),16,.005,p.shine,5);
    }
    if(leaf&&d===1)m.group(.272,.111,.251,.879,()=>blossom(m,0xf97971),.086);
  }
  m.group(0,.079,.429,0,()=>{
    const emblem=line==='eclipse'||solar||line==='aworthy';
    m.ellipsoid(0,0,0,.078,.092,.022,p.shadow,10,5);
    m.ellipsoid(0,0,.012,.072,.082,.024,p.edge,10,5);
    m.ellipsoid(0,0,.031,.064,.073,.016,p.c,10,5);
    if(emblem)crest(m,0,0,.048,.064,p);
    else inlay(m,0,0,.042,.069,p);
  },1,-.253);
}
function plate(m,p,wearer){
  const line=p.base.split('_')[0],royal=!p.base.includes('_med_')&&plumes[line];
  const light=p.base.includes('_med_');
  const guard=p.base==='slayer_helmet',champion=p.base==='champions_helm';
  dome(m,p,p.c,1.144);
  if(!light)nape(m,p);
  const mounted=helmMount(m,p,wearer,light);
  band(m,p,p.shadow);
  const edge=p.edge;
  for(const d of sides){
    m.curve([[0,.021,d*.343,.021,edge],[0,.173,d*.276,.021],[0,.276,d*.117,.023],[0,.287,0,.022]],7);
    for(let i=0;i<4;i++)m.group(0,0,0,d*(.258+.301*i),()=>bead(m,0,.038,.362,.014,p.shine));
    if(!light){
      // Cheek pieces follow the side profile. The front remains open.
      m.group(d*.387,-.074,.081,d*1.222,()=>{
        m.lathe([[-.271,.04,.041,p.shadow],[-.249,.114,.051,edge],[-.201,.128,.052,p.c],
          [.063,.141,.061,p.c],[.132,.109,.053,p.shadow],[.147,0,0]],15,true);
        inlay(m,0,.018,.069,.052,p);
        for(let j=0;j<3;j++)m.block((j-1)*.047,-.121,.05,.018,.101,.015,p.shadow,.004);
        for(const d of sides)bead(m,.094*d,-.192,.044,.014,p.edge);
      });
    }
    if(guard||!mounted&&(p.mark==='fang'||p.mark==='scales')){
      m.curve([[d*.266,.086,0,.081,p.shadow],[d*.402,.174,0,.061,p.shine],
        [d*.5,.291,-.023,.037],[d*.48,.373,-.063,0]],7);
    }else if(!mounted&&p.rank>=3)for(let j=0;j<3;j++)petal(m,d*.266,.071,.236,.042,
      .143+.049*j,j%2?p.edge:p.shine,-d*(1.01-j*.347));
  }
  if(!light&&!guard&&!mounted)plume(m,p,.181,champion?gold:royal||p.gem);
  if(!light&&!m.coarse)brow(m,p);
  else if(!light) {
    for(let j=-6;j<6;j++){
      const pos=(i,f)=>{
        const a=i*.138,r=f?.402:.376;
        return [Math.sin(a)*r,.082-(f?.107:0)-.038*(1-Math.abs(i)/6),Math.cos(a)*r];
      };
      m.quad(pos(j,1),pos(j+1,1),pos(j+1,0),pos(j,0),p.c);
      m.rod(...pos(j,1),...pos(j+1,1),.009,p.edge,7);
      if(j%2===0&&j!==0)bead(m,...pos(j,1),.014,p.shine);
    }
  }
  if(royal)device(m,p,line);
  else inlay(m,0,.049,!light&&!m.coarse?.431:.408,.074,p);
}

function tricorn(m,p){
  dome(m,p);
  for(let j=0;j<3;j++)m.group(0,0,0,tau*j/3,()=>{
    const pt=(i,t)=>{
      const f=i/5;
      return [.397*f,t===1?.223-.169*f*f:.013,.386-.169*f*f-.03*t];
    };
    for(let i=-5;i<5;i++){
      m.quad(pt(i,0),pt(i+1,0),pt(i+1,1),pt(i,1),p.shadow);
      m.rod(...pt(i,1),...pt(i+1,1),.019,p.edge,6);
    }
  });
  crest(m,0,.112,.381,.081,p);
}
export function headpiece(m,p,wearer=null){
  const forged=/halo|helm|crown|tiara|circlet/.test(p.base);
  return piece(m,p,forged?finish.metal:garment(p),()=>crownShape(m,p,wearer));
}
function crownShape(m,p,wearer){
  if(p.season)holiday(m,p);
  else if(p.kind==='lantern')lanternCrown(m,p);
  else if(p.base==='moonvine_diadem'||p.family==='dancewear'&&p.base.endsWith('_headdress'))circlet(m,p);
  else if(p.base==='blessed_halo')halo(m,p);
  else if(p.base==='expedition_sentosa')tricorn(m,p);
  else if(p.base==='expedition_tunnels'){
    peaked(m,p);crest(m,0,.131,.354,.073,p);
  }else if(p.base==='expedition_pekanbaru'){
    m.lathe([[0,.356,.341,p.shadow],[.046,.372,.347,p.c],[.193,.323,.308,p.shadow],[.239,.245,.213,p.c],[.239,0,0]],16);
    for(let i=0;i<18;i++)m.group(0,.063,0,tau*i/18,()=>{
      m.tri([-.056,0,.342],[.056,0,.342],[0,.111,.329],i%2?p.gem:p.edge);
    });
  }else if(p.family==='dancewear'||p.base==='raid_straits_crown'||(p.family==='robes'&&p.kind==='monsoon')){
    royal(m,p,p.base==='raid_straits_crown'?9:6+p.rank);
    if(p.base==='raid_straits_crown'){
      m.ellipsoid(0,.076,.404,.103,.122,.032,p.shadow,12,6);
      m.rod(0,.017,.443,0,.151,.443,.014,p.gem);
      m.rod(-.052,.101,.443,.052,.101,.443,.012,p.gem);
      bead(m,0,.153,.443,.022,p.gem);
      for(const d of sides){
        m.rod(0,.017,.443,.062*d,.055,.443,.016,p.gem);
        petal(m,d*.055,.046,.443,.016,.046,p.gem,-.463*d);
      }
    }
    if(p.rank>2)for(const d of sides){
      m.rod(d*.342,.037,.163,d*.418,-.092,.153,.009,p.edge,5);
      bead(m,d*.419,-.105,.154,.035,p.gem);
    }
  }else if(p.family==='robes'){
    pointed(m,p);
    pins(m,p,wearer,false);
  }else if(p.family==='hide'||p.family==='leather'){
    const cloth=coif(m,p);
    pins(m,p,wearer,cloth);
  }else plate(m,p,wearer);
  if(p.kind==='monsoon'){
    m.ellipsoid(0,.092,.397,.091,.091,.029,pearl,10,4);
    imprint(m,{motif:p.mark,c:p.c,accent:p.gem},0,.094,.43,.081);
  }
  if(p.field)inlay(m,.197,.039,.321,.042,p);
}
