// Trim on the actual surface. Ridges, rivets and coloured stone sockets are
// visible in profile when the character turns. Local Z points out of a panel.
import {finish,surface,piece} from '../surfaces.js';
import {pearl,ink,brass,gold,gleam,sides,tau,badge} from './figure.js';

export const ironwork={c:0x485675,edge:gold,gem:0x35d5cc,shine:0x9bbbd5,shadow:ink,rank:1,mark:'stars'};
export function inlay(m,x,y,z,r,p=ironwork,roll=0) {
  const c=p.gem,edge=p.field?gold:p.edge,cut=p.field?6:p.rank<2?4:5;
  m.group(x,y,z,0,()=>{
    // Facet and rim in one pass. The stone is flat on the underside.
    const pt=(i,k,z)=>[k*Math.sin(i*tau/cut),k*Math.cos(i*tau/cut),z];
    for(let i=0;i<cut;i++){
      m.quad(pt(i,1,0),pt(i,.76,.173),pt(i+1,.76,.173),pt(i+1,1,0),i===cut-1?gleam:edge);
      surface(m,finish.crystal,()=>{
        const a=pt(i,.39,.468),b=pt(i+1,.39,.468);
        m.quad(pt(i,.76,.173),a,b,pt(i+1,.76,.173),c);
        m.tri(a,[0,0,.519],b,c);
      });
    }
    m.tri([-.37,.02,.364],[-.12,.14,.506],[-.18,.35,.371],pearl);
    if(p.field)for(const d of sides)m.ellipsoid(d*.902,0,.07,.169,.184,.15,edge,5,3);
  },r,0,roll);
}

// Folded blades & feathers can be stamped onto cuffs, gauntlets and stocks.
export function petal(m,x,y,z,w,h,c,a=0,bend=0){
  const s=Math.sin(a),q=Math.cos(a);
  const tip=[x-h*s+bend*q,y+h*q+bend*s,z],base=[x,y,z];
  const mid=[x-h*.42*s,y+h*.42*q,z+w*.438];
  for(const d of sides){
    const side=[mid[0]+w*d*q,mid[1]+w*d*s,z];
    if(d>0){m.tri(base,side,mid,c);m.tri(mid,side,tip,c);}
    else {m.tri(base,mid,side,c);m.tri(mid,tip,side,c);}
  }
}
export function crest(m,x,y,z,r,p=ironwork,roll=0) {
  const c=p.edge,g=p.gem,k=p.mark;
  m.group(x,y,z,0,()=>{
    switch(k){
      case 'leaf':case 'reed':case 'wings':case 'bird':case 'lotus':case 'flower':case 'bud':
        for(let i=-2;i<=2;i++)petal(m,0,-.52,.01,.194,1.51-.167*Math.abs(i),i%2?g:c,i*.628);
        break;
      case 'scales':case 'fang':case 'bolt':case 'rain':case 'knot':
        for(const d of sides)for(let i=0;i<3;i++){
          const y=.835-i*.438;
          m.tri([0,y-.381,.028],[.812*d,y,.02],[0,y-.759,.027],i===1?g:c);
        }
        break;
      case 'moon':case 'wave':
        m.curve([[-.57,.751,0,.024,c],[-.63,.07,0,.26],[-.34,-.502,0,.273],[.367,-.737,0,.16],[.861,-.243,0,.017]],6);
        badge(m,.303,.325,.013,.521,g);
        break;
      case 'sun':case 'stars':
        badge(m,0,0,0,.989,c,k==='sun'?8:5);
        inlay(m,0,0,.29,.434,p);
        break;
      case 'rivets':case 'bar':
        for(let j=-1;j<=1;j++)m.box(j*.495,0,0,.281,1.152-.429*Math.abs(j),.12,j===0?g:c);
        break;
      default:inlay(m,0,0,0,.911,p);
    }
  },r,0,roll);
}
export function binding(m,x,y,z,r,length,p=ironwork){
  const n=4+p.rank;
  piece(m,p,finish.leather,()=>{
    m.frustum(x,y,z,r*.93,r*.93,length,p.shadow,12);
    for(let i=0;i<n;i++){
      const h=length/n,tip=i===0||i===n-1;
      m.group(x,y-length*.5+h*(i+.5),z,0,()=>{
        m.lathe([[-.48*h,.914*r,.914*r,p.shadow],[-.36*h,r,r,tip?p.edge:i%2?brass:p.c],
          [.142*h,1.039*r,1.039*r,tip?p.shine:p.shadow],[.424*h,.937*r,.937*r]],12,true);
      },1,0,tip?0:.19);
    }
  });
}
