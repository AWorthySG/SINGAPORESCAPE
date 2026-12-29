import { shade,gleam } from './forms.js';

// One continuous skin. Project the forward direction onto each ring of
// the moving spine so the throat bends with the bite and the cream bands
// never come through the scales. Rows run from the tail or base to the head.
const rings=[8,24].map(n=>Array.from({length:n+1},(_,i)=>{
  const a=(i/n-.5)*Math.PI*2;
  return [Math.sin(a),Math.cos(a)];
}));
// Subdivide short hand-posed spines only. Long dragon tails and freely
// swimming serpents already supply a sampled path with coloured bands.
function spine(knots){
  const rows=[knots[0]];
  for(let i=1;i<knots.length;i++){
    const a=knots[i-2]||knots[0],b=knots[i-1],c=knots[i],d=knots[i+1]||c;
    for(let j=1;j<4;j++){
      const t=j*.25;
      const blend=k=>b[k]+.5*t*(c[k]-a[k]+t*(2*a[k]-5*b[k]+4*c[k]-d[k]+t*(3*(b[k]-c[k])+d[k]-a[k])));
      rows.push([blend(0),blend(1),blend(2),blend(3),j===3?c[4]:b[4]]);
    }
    rows.push(c);
  }
  return rows;
}
export function throat(m,knots,cream,trim) {
  const coarse=!!m.coarse,ring=rings[coarse?0:1],n=ring.length-1;
  const rows=coarse||knots.length>7?knots:spine(knots);
  const left=n*3/8,right=n*5/8;
  const belly=m.paint?.(cream)?.mid??cream;
  const shadow=shade(belly,.721),shine=shade(belly,1.098),rim=shade(belly,.842);
  let previous;
  for(let i=0;i<rows.length;i++){
    const [x,y,z,r,c]=rows[i],a=rows[i-1]||rows[i],b=rows[i+1]||rows[i];
    const dx=(b[0]-a[0])*.67,dy=b[1]-a[1],dz=(b[2]-a[2])*.76;
    const xy=Math.hypot(dx,dy)||1,len=Math.hypot(xy,dz);
    const edge=dy/xy,tip=dx/xy,v=dz/len,w=xy/len;
    const slope=(a[3]-b[3])/len;
    const current=ring.map(([s,t],j)=>{
      const ux=s*edge-t*tip*v,uy=-s*tip-t*edge*v,uz=t*w;
      const under=j>=left&&j<=right;
      const relief=coarse?1:under?1.031+.053*Math.sin(i*2.094):
        1+.026*Math.cos(j*1.571-i*3.142);
      const f=r*relief;
      return [x+f*ux,y+f*uy,z+f*uz,ux+slope*tip*w,uy+slope*edge*w,uz+slope*v];
    });
    if(previous){
      const base=a[4]??c,pigment=m.paint?.(base);
      const scales=pigment?.mid??base,rear=pigment?.low??shade(base,.876);
      const ridge=shade(scales,1.124);
      for(let j=0;j<n;j++){
        const inside=j>=left&&j<right,back=Math.abs(j+.5-n/2)>.399*n;
        const skin=back?rear:scales;
        const row=(points,k,index)=>{
          let col=skin;
          if(inside){
            const lip=k===left||k===right;
            col=lip?rim:coarse?belly:index%3===0?shadow:index%3===1?shine:belly;
          }else if(!coarse&&!back&&(k+2*index)%4===0)col=ridge;
          const v=points[k];
          if(!coarse&&inside){
            const lift=index%3===0?-.192:index%3===1?.218:0;
            m.vertex(v[0],v[1],v[2],v[3],v[4]+lift,v[5],col);
          }else m.vertex(...v,col);
        };
        row(previous,j,i-1);row(previous,j+1,i-1);row(current,j+1,i);
        row(previous,j,i-1);row(current,j+1,i);row(current,j,i);
      }
    }
    // A fin or coloured stripe samples the exact swept ring. This keeps
    // its base under the same scale when the neck leans forward to bite.
    if(trim&&!coarse)trim(current,i,rows.length);
    previous=current;
  }
}

// These arcs sit just proud of the outer coil. Cached with the resting
// body so the small scale pattern costs no per-frame trigonometry.
export function scales(m,r,tone,bright,lotus) {
  if(m.coarse)return;
  const shadow=shade(tone,.696),light=shade(tone,1.24);
  for(let j=-1;j<=1;j++) {
    m.group(0,0,0,0,()=>{
      const x=j===0?.028:-.016,z=r*1.018;
      m.curve([[x-.047,.021,z-.004,.002,shadow],[x-.029,-.003,z,.005,shadow],
        [x,-.017,z,.006,shadow],[x+.031,-.002,z,.005,shadow],[x+.051,.018,z-.005,.001]],5);
      m.ellipsoid(x-.013,.015,z,.023,.012,.008,bright?gleam:light,6,4);
    },1,-.471*j);
  }
  if(lotus){
    m.curve([[-.059,-r*.731,r*.734,.012,0xeae457],
      [0,-r*.731,r*.734,.012,0xffe289],[.059,-r*.731,r*.734,.012,0xe2d155]],6);
  }
}
