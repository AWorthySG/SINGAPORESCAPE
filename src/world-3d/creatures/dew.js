import {pads} from '../forms/ooze.js';
import {surface,finish} from '../../preview-3d/surfaces.js';
import {syrup} from '../forms/sprouts.js';
// Surface details use the same squash envelope as the main body. The
// moving glints and trapped bubbles follow the jelly even while hopping.
import {blade} from './foliage.js';
import {sides,cheek,iris} from './shapes.js';
import {bead,badge} from '../../preview-3d/models/figure.js';

const deep=0x006e4c,malachite=0x069c48,lime=0x89e838,lemon=0xedfc8b;
const white=0xfaffed,foam=0xa6f6cf,ink=0x102331;

function bud(m,d){
  const tilt=d===1?-.504:-.758;
  const x=.021*d+.016;
  surface(m,finish.leaf,()=>{
    m.sweep([[.02,.009,-.093,.025,deep],[x,.087,-.099,.014,0x498717],
      [x+.063*d,.139,-.087,.01,0x57871b]],6,true);
    m.group(x,.104,-.092,d*1.384,()=>{
      blade(m,d<0?.248:.229,d<0?.092:.078,.172,d<0?0x66c719:0x9ad527,d*.021,true,lemon);
    },1,tilt,-.109*d);
  });
}

// A meniscus where the jelly meets the ground, asymmetric ripples and
// a slight delay between the landing and the crest. Derive normals from
// the moving surface so the displacement is visible in the shading too.
export function puddle(m,p,rows,flutes){
  const n=m.coarse===2?12:m.coarse?20:36;
  const last=rows.length-1;
  const grid=rows.map(([h,w,depth,c,z=0,,x=0],i)=>{
    const v=i/last,phase=p.t*3.1-v*4.54;
    const colour=m.paint?.(c)?.mid??c;
    const rise=(1-v)**3;
    return Array.from({length:n},(_,j)=>{
      const a=j*2*Math.PI/n;
      const f=Math.sin(a*flutes+phase*.319)+.283*Math.cos(3*a-phase*.5);
      const b=1+rise*f*.146+.023*f*Math.sin(2*a)*v;
      return [x+w*Math.sin(a)*b,h*(1+.177*f*rise),z+depth*Math.cos(a)*b,colour];
    });
  });
  for(let i=0;i<=last;i++)for(let j=0;j<n;j++){
    const a=grid[i][(n+j-1)%n],b=grid[i][(j+1)%n];
    const c=grid[Math.max(i-1,0)][j],d=grid[Math.min(i+1,last)][j];
    const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u=d[0]-c[0],v=d[1]-c[1],w=d[2]-c[2];
    const I=y*w-z*v,J=z*u-x*w,K=x*v-y*u;
    const length=Math.hypot(I,J,K)||1;
    const vertex=grid[i][j],tint=vertex.pop();
    vertex.push(I/length,!i?-1:i===last?1:J/length,K/length,tint);
  }
  for(let i=1;i<=last;i++)for(let j=0;j<n;j++){
    const k=(j+1)%n,a=grid[i-1][j],b=grid[i-1][k],c=grid[i][j],d=grid[i][k];
    m.vertex(...a);m.vertex(...b);m.vertex(...d);
    m.vertex(...a);m.vertex(...d);m.vertex(...c);
  }
  // Sample at a world height in local space. All trimmings move with
  // the jelly instead of disappearing into it when it is compressed.
  return (angle,height,lift=0)=>{
    const u=((angle/(2*Math.PI))%1+1)%1*n;
    const a=Math.floor(u),b=u-a;
    const pick=(i,j)=>grid[i][a%n][j]*(1-b)+grid[i][(a+1)%n][j]*b;
    let l=1;
    while(l<last&&pick(l,1)<height)l++;
    const s=pick(l-1,1),v=Math.min(1,Math.max(0,(height-s)/(pick(l,1)-s||1)));
    const sample=j=>pick(l-1,j)*(1-v)+pick(l,j)*v;
    return [sample(0)+lift*Math.sin(angle),height,sample(2)+lift*Math.cos(angle)];
  };
}
function glint(m,x,y,z,r){
  m.ellipsoid(x,y,z,r,r*.94,r*.686,0x29c88e,10,6);
  m.ellipsoid(x,y+.115*r,z+.142*r,r*.924,r*.849,r*.634,0x53edaa,9,5);
  bead(m,x-.258*r,y+.391*r,z+.64*r,r*.25,white);
}
export function dewdrop(m,p,{body,r,mode,ridge,n,lean}){
  const edge=puddle(m,p,[[.007,0,0,deep],[.029,r*.789,r*.79,0x0eba52],
    [body*.139,r*.973,r*.949,lime],[body*.218,r,r,0x339c20],
    [body*.46,r*.927,r*.96,deep],[body*.641,r*.814,r*.827,malachite,-.008],
    [body*.802,r*(.552+ridge),r*(.568+ridge),0x58c737,-.034,0,lean*.631],
    [body*.957,r*.379,r*.371,lime,-.074,0,lean],
    [body+.016,r*.236,r*.246,0x74cc17,-.095,0,.023],
    [body+.064,.053,.053,lime,-.103,0,-.059],
    [body+.102,0,0,0xbcec19,-.108,0,-.131]],n);
  pads(m,p,edge,body,mode);
  m.curve([[.132,body-.052,-.064,.074,malachite],[.048,body+.019,-.076,.076,lime],
    [-.082,body+.052,-.101,.069,lime],[-.19,body+.022,-.091,.044,0x88ca0d],
    [-.2,body-.031,-.063,.026,lemon],[-.156,body-.056,-.049,.003,lime]],9);
  syrup(m,p,body,edge);
  m.group(0,body,0,0,()=>{for(const d of sides)bud(m,d);},p.form?.fan??1,0,.137*Math.sin(p.t*3));
  for(const d of sides){
    // Sample each side independently. The two eyes ride different
    // ripples on landing, so a fixed socket can sink behind the jelly.
    const angle=d*.441;
    m.group(...edge(angle,body*.463,-.011),angle,()=>{
      iris(m,0,0,0,.079,0x118249,white,1.069);
    },1,-.213);
    surface(m,finish.matte,()=>m.group(...edge(d*.559,body*.31,.003),d*.559,()=>cheek(m,0,0,0,.053)));
  }
  surface(m,finish.matte,()=>m.group(...edge(0,body*.342,.004),0,()=>{
    m.ellipsoid(0,0,0,.033,.028,.014,ink,9,6);
    m.ellipsoid(0,-.011,.012,.019,.009,.005,0xff7970,7,4);
  }));
  m.group(...edge(-.5,body*.794,-.018),-.5,()=>{
    m.ellipsoid(0,0,0,.07,.03,.048,0xeaff9b,10,5);
    m.ellipsoid(.012,.016,.005,.047,.021,.034,white,9,5);
  },1,-.664,-.254);
  if(m.coarse===2)return;
  // Keep the interior sparks on the deforming meniscus. The crossed
  // slivers read at a distance without screen effects or point lights.
  for(const [a,f,span] of [[.793,.706,.049],[-.824,.215,.036],[2.46,.61,.047],
    [-2.719,.734,.034],[1.776,.29,.026]]){
    const height=body*(f+.022*Math.sin(p.t*3+a));
    const r=span*(.852+.179*Math.sin(4*p.t+a*3.423));
    m.group(...edge(a,height,.008),a,()=>surface(m,finish.matte,()=>{
      const arm=i=>[(i%2?.16:.72)*r*Math.sin(i*.7853982),
        (i%2?.18:1.185)*r*Math.cos(i*.7853982),0];
      for(let i=0;i<8;i++)m.tri(arm(i+1),arm(i),[0,0,.012],i%2?lemon:white);
    }),1,-.136-.461*f);
  }
  for(let i=0;i<(m.coarse?7:13);i++){
    const a=i*2.4+.11,q=i%4;
    const h=[.209,.372,.584,.731][q]+.028*Math.sin(p.t*4+i);
    if(Math.cos(a)>.69&&h>.232&&h<.57)continue;
    m.group(...edge(a,body*h,-.006),a,()=>{
      glint(m,0,0,0,.023+.013*(i%3));
    });
  }
  if(m.coarse)return;
  for(let i=0;i<6;i++){
    const a=i*1.0472;
    m.group(0,body*.137,0,a,()=>{
      m.curve([[-r*.567,.027,r*.797,.003,malachite],[-r*.217,-.004,r*.934,.009,lemon],
        [0,.018,r*.972,.012,lime],[r*.21,.029,r*.97,.007,lime],[r*.49,-.017,r*.826,.001,malachite]],5);
      badge(m,.049,body*(i%2?.461:.065),r*(i%2?.826:.988),.024+.007*Math.sin(p.t*4+i),white,4);
    });
  }
}
