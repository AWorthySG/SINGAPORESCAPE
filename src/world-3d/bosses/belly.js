import { shade,gleam } from './forms.js';

// One continuous skin. Project the forward direction onto each ring of
// the moving spine so the throat bends with the bite and the cream bands
// never come through the scales. Rows run from the tail or base to the head.
const rings=[8,16].map(n=>Array.from({length:n+1},(_,i)=>{
  const a=(i/n-.5)*Math.PI*2;
  return [Math.sin(a),Math.cos(a)];
}));
export function throat(m,rows,cream) {
  const coarse=!!m.coarse,ring=rings[coarse?0:1],n=ring.length-1;
  const left=n*3/8,right=n*5/8;
  const belly=m.paint?.(cream)?.mid??cream;
  const bellyShade=shade(belly,.814);
  let previous;
  for(let i=0;i<rows.length;i++){
    const [x,y,z,r,c]=rows[i],a=rows[i-1]||rows[i],b=rows[i+1]||rows[i];
    const dx=(b[0]-a[0])*.61,dy=b[1]-a[1],dz=(b[2]-a[2])*.52;
    const xy=Math.hypot(dx,dy)||1,len=Math.hypot(xy,dz);
    const edge=dy/xy,tip=dx/xy,v=dz/len,w=xy/len;
    const point=([s,t])=>{
      const ux=s*edge-t*tip*v,uy=-s*tip-t*edge*v,uz=t*w;
      return [x+r*ux,y+r*uy,z+r*uz,ux,uy,uz];
    };
    const current=ring.map(point);
    if(previous){
      const base=a[4]??c;
      const pigment=m.paint?.(base);
      const scales=pigment?.mid??base, rear=pigment?.low??shade(base,.876);
      for(let j=0;j<n;j++){
        const inside=j>=left&&j<right;
        const col=inside?belly:Math.abs(j+.5-n/2)>.399*n?rear:scales;
        const row=(r,k)=>m.vertex(...r[k],col);
        row(previous,j);row(previous,j+1);row(current,j+1);
        row(previous,j);row(current,j+1);row(current,j);
      }
      if(!coarse&&i%3===0&&i<rows.length-2){
        for(let j=left;j<right;j++)m.rod(...current[j].slice(0,3),...current[j+1].slice(0,3),.005,bellyShade,5);
      }
    }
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
