// Each spray shares a midrib. Bent halves of a leaf pick up different
// amounts of sun when the tree turns. The flower tubes face out and up.
import { blade, whorl, leaflet } from '../../botany.js';
import { mix } from '../../carpentry.js';
import { finish as F,surface } from '../../surfaces.js';
import {spray} from './newGrowth.js';
import {boughTips} from './boughTips.js';

export const tau=2*Math.PI;
export const polar=(a,r,y)=>[Math.sin(a)*r,y,Math.cos(a)*r];
export const pair=[-1,1];
const bright=0xfff8c4;

export function lance(m,w,h,len,fall,c,d,vein=false) {
  blade(m,w,h,len,fall,c,d,.045*len,vein?5:3,vein);
}
export function frill(m,p,len,count,tilt,seed,veins=false){
  whorl(m,p,len,count,tilt,seed,veins?5:3);
}
export function floret(m,r,petal,lip,throat,pink=false,sides=pink?5:6) {
  // Round folded petals, each rising from a recessed pollen cup.
  for(let j=0;j<sides;j++){
    const a=j*tau/sides;
    const [x,,z]=polar(a,r*.602,0);
    const edge=(u,v,k)=>[x+r*(Math.cos(a)*u+Math.sin(a)*v),k*r,z+r*(-Math.sin(a)*u+Math.cos(a)*v)];
    const point=edge(0,-.074,.258);
    const outline=[edge(0,-.544,-.029),edge(-.259,-.217,.112),edge(-.302,.137,.275),
      edge(-.158,.343,.354),edge(0,.374,.312),edge(.179,.347,.409),edge(.316,.128,.296),edge(.209,-.249,.103)];
    for(let k=0;k<8;k++)m.tri(point,outline[k],outline[(k+1)%8],k===0||k===7?throat:k<=3?lip:petal);
  }
  const centre=[0,.327*r,0];
  for(let i=0;i<sides;i++){
    const tip=k=>polar(k*tau/sides,r*.317,.108*r);
    m.tri(centre,tip(i),tip(i+1),i%2?throat:mix(throat,bright,.39));
  }
}
function star(m,r,c){
  for(let i=0;i<10;i++){
    const edge=k=>polar(k*Math.PI/5,r*(k%2?.51:1),0);
    m.tri(edge(i),edge(i+1),[0,r*.384,0],i%2?bright:c);
  }
}
function cluster(m,type,c,p,w,i,lod) {
  switch(type) {
    case 'acorns':case 'berries':case 'cones':case 'samaras':{
      for(let k=0;k<(lod?1:2);k++){
        const x=.05*(k-1),y=k===1?-.068:0,z=k===1?.064:0;
        const seed=type==='acorns',r=seed?.064:.056;
        const long=type==='cones'||type==='samaras';
        m.ellipsoid(x,y,z,r,long?.094:r*1.131,r,k===2&&seed?p[4]:c,7,4);
        if(!lod){
          m.tri([x-.02,y+.01,z+r],[x-.024,y+.025,z+r*.96],[x+.005,y+.027,z+r*.959],0xffedaa);
          if(seed)m.frustum(x,y+.036,z,.063,.035,.04,w[1],7);
          if(long)for(const d of pair)
            m.tri([x,y+.011,z],[x+.069*d,y+.141,z],[x+.024*d,y+.167,z+.02],p[3]);
        }
      }
      break;
    }
    case 'daisy':case 'fans':case 'cotton':case 'trumpet':{
      const white=c===0xfff8ce||c===0xfff8e9||c===0xfff5cd;
      const trumpet=type==='trumpet',ball=type==='cotton';
      const r=ball?.142:trumpet?.172:.149;
      const lip=white?0xffdb98:trumpet?0xffb1cd:c===0xff6919?0xff9b22:c===0xfffeed?0xffcaaa:0xffdd61;
      const centre=c===0xfffeed?0xdc2b2b:white||trumpet?0xffbd35:0xf99228;
      floret(m,r,c,lip,centre,trumpet);
      if(!lod&&ball){
        for(let k=0;k<7;k++){
          const u=k*tau/7;
          m.tri([0,.012,0],polar(u-.084,.067,.084),polar(u+.084,.076,.093),k%2?lip:bright);
        }
      }
      if(!lod&&(trumpet||type==='fans')) m.group(-.103,-.018,-.017,1,()=>{
        floret(m,r*.711,c,lip,centre,trumpet);
      },1,-.311);
      break;
    }
    case 'stars':star(m,.118,c);break;
    case 'russet':case 'wings': {
      for(const d of pair)m.group(0,0,0,.762*d,()=>{
        lance(m,.059,.066,.171,-.056,d===1?c:0xc8542c,0xffb345);
      });
      break;
    }
  }
}
const farPlain=new Set(['','resin','flecks','pearls','pods']);
export function clusters(m,t,i,r,h,lod,top) {
  const {ornament:type,colour,p,w,spin}=t;
  if(farPlain.has(type)||t.id==='tree'||lod&&i%2)return;
  const n=lod?1:top?6:type==='trumpet'||type==='stars'||type==='daisy'?4:3;
  for(let j=0;j<n;j++) {
    const a=top?tau*j/n+(spin*.13):(.563+.133*Math.sin(i*4))*(j-(n-1)*.5)+.19*Math.cos(j*8+i);
    const lower=/berries|acorns|cones|samaras/.test(type);
    const tilt=lower?1.49:.774+.364*Math.cos(j*1.183+spin+i);
    const angle=lower?-.45:.427+.35*Math.sin((j+1)*3.51+i+spin);
    const y=h*angle;
    const depth=lower?.936:.997-.076*Math.cos(2.53*j+i)-.161*angle;
    const size=(lod?1.14:1.061)*(.887+.235*Math.sin((j+3)*(i+1)));
    const point=polar(a,r*depth*(lod?.839:1),y*(lod?.772:1));
    if(lod)m.tri([0,0,0],[point[0]-.05,point[1],point[2]],[point[0]+.05,point[1],point[2]],p[1]);
    if(!lod)m.group(...point,a,()=>{
      // Join the corolla to its branch and recess the stalk behind sepals.
      const stem=[0,-h*.359,-r*.531];
      if(!lower)m.rod(...stem,0,0,0,.016,p[1],4);
      for(const side of pair){
        m.tri(stem,[side*.023,0,-.017],[0,.019,.011],lower?w[2]:p[2]);
        leaflet(m,[0,0,-.031],[.061*side,.014,-.012],[side*.142,-.031,.051],
          [0,.413,1],.041,p[1],p[3]);
      }
    });
    m.group(...point,a,()=>cluster(m,type,colour,p,w,i,lod),size,tilt);
  }
}


// A lobe is a skewed, scalloped volume with distinct leaf groups, not an
// ellipsoid. Turn successive rings a little, vary their height and pull the
// highlights onto the tips where they would catch light above a branch.
export function crown(m,p,r,h,seed,lod=false){
  if(!m.material)return surface(m,F.foliage,()=>crown(m,p,r,h,seed,lod));
  const inks=m.paint?p.map(c=>m.paint(c)?.mid??c):p;
  const n=lod?9:17,levels=lod?4:7;
  const v=(i,j)=>{
    const a=(i+.254*Math.sin(j*1.537+seed))*tau/n,b=j*Math.PI/levels-Math.PI*.5;
    const u=Math.sin(a),w=Math.cos(a),x=Math.cos(b),y=Math.sin(b);
    const lobe=Math.sin(3*a+seed+.39*y)+.83*Math.cos(5*a+seed*2-y*.613);
    const leaf=Math.sin(7*a+j*.83+seed)*.873;
    const ripple=1+x*(.118*lobe+.086*leaf);
    const dx=u*x*ripple+.128*y*Math.sin(2.2*seed);
    const dz=w*x*ripple+.116*y*Math.cos(1.31*seed);
    const dy=y*(.951+.214*x)+x*(.166*lobe+.087*leaf);
    const tint=Math.min(4,Math.max(0,1.483+1.811*y+x*(.599*lobe+.48*leaf)));
    const s=Math.floor(tint);
    return [r*dx,h*dy,r*dz,dx+.173*x*Math.sin(3*a),y+.228*dy+.114*x*leaf,dz+.172*x*Math.cos(a*5),
      mix(inks[s],inks[Math.min(4,s+1)],tint-s)];
  };
  const rings=[];
  for(let j=0;j<=levels;j++)rings.push(Array.from({length:n},(_,i)=>v(i,j)));
  for(let j=0;j<levels;j++)for(let i=0;i<n;i++){
    const next=(i+1)%n,a=rings[j][i],b=rings[j][next],c=rings[j+1][next],d=rings[j+1][i];
    if(j){m.vertex(...a);m.vertex(...b);m.vertex(...d);}
    if(j<levels-1){m.vertex(...b);m.vertex(...c);m.vertex(...d);}
  }
}

const sun=[0x29532b,0x68931a,0xbacf19,0xf8dc24,0xfff57c];
function flush(m,t,r,h,seed,top){
  const {p,id,shape}=t,small=id==='tree',mangrove=shape==='stilts';
  const n=top?12:small||mangrove?9:7;
  surface(m,F.foliage,()=>{
    for(let j=0;j<n;j++){
      const a=top?j*tau/n:((j-(n-1)*.5)*3.748/n)+.234*Math.cos(seed+3*j);
      const u=.5+.5*Math.sin(seed*1.991+2.385*j);
      const q=.5+.5*Math.cos(j*4.169+seed);
      const v=j%3===0?0:j%3===1?.56:.94;
      const where=polar(a,r*(.843-.319*v*v+.07*q),h*(-.176+v*.966+.119*(q-.5)));
      const elevated=small&&(v>.4||top)&&u>.338;
      const c=elevated?sun:v>.7?[p[1],p[2],p[3],p[3],p[4]]:v>.4?p:[p[0],p[0],p[1],p[2],p[3]];
      const [x,y,z]=where;
      const edge=polar(a+Math.PI/2,.079*r,0);
      m.tri([0,.158*h,0],[x+edge[0],y,z+edge[2]],[x-edge[0],y,z-edge[2]],c[1]);
      m.group(...where,a+.419*u-.196,()=>{
        const len=r*(.359+.163*u);
        if(j%2===0||v>.7){
          spray(m,c,len*(mangrove?.967:1.091),seed+j);
        }else if(small||mangrove){
          whorl(m,c,len*1.118,small?7:5,-.178,seed+j,3);
        }else{
          for(let k=-1;k<=1;k++){
            m.group(0,0,-.042,k*.729,()=>{
              blade(m,len*.276,h*.119,len*(k?.948:1.166),-len*(.291+.239*q),
                c[1],c[3+(k===0?1:0)],len*.187*(q-.56),3);
            });
          }
        }
      },1,1.118-.841*v+.233*Math.sin(a*3),.619*(u-.5));
    }
  });
}

export function foliage(m,t,i,r,h,lod,top=false){
  const {p,spin,shape}=t,seed=i*1.78+spin;
  const broad=shape==='rosette'||shape==='paper'||t.id==='port_mangrove';
  // The interior stays in cool shade. Individual shoots make the outside
  // silhouette, even on the smallest cached version.
  boughTips(m,t,r,h,seed,top,lod,broad);
  if(broad){
    crown(m,p,r*.616,h*.637,seed,lod);
    m.group(0,h*.219,0,seed,()=>frill(m,p,r*1.16,lod?7:12,-.524,spin,!lod));
    if(!lod)m.group(0,h*.564,0,seed+.217,()=>frill(m,[p[0],p[2],p[3],p[3],p[4]],r*.928,8,-.16,spin,true));
  }else{
    const shade=[p[0],p[0],mix(p[1],p[2],.416),p[2],p[3]];
    crown(m,shade,r*(lod?.683:.65),h*(lod?.634:.61),seed,lod);
    if(!lod)flush(m,t,r,h,seed,top);
    else if(!top){
      // Thin splays across the face of each fork cover gaps between
      // the underside shoots and the crown at the normal camera angle.
      for(let j=-1;j<=1;j++)m.group(...polar(j*.923,r*.552,h*.231),j*.964+.12*Math.sin(seed),()=>{
        whorl(m,p,r*.471,3,-.504,seed+j,2);
      });
    }
    const tint=t.id==='tree'?sun:p;
    m.group(.07*r,h*(lod?.736:.713),0,seed,()=>whorl(m,tint,r*.697,lod?6:8,-.236,seed,lod?2:4));
    if(top&&!lod)for(let j=0;j<5;j++){
      const angle=seed+j*tau/5;
      m.group(...polar(angle,r*.32,h*.713),angle,()=>
        spray(m,tint,r*(.432+.081*Math.cos(angle)),seed+j),1,-.161+.147*Math.cos(j),.267*Math.sin(angle));
    }
  }
  clusters(m,t,i,r,h,lod,top);
}
