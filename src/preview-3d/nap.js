import { finish as F } from './surfaces.js';

// Draw the tiny silhouettes once, into the shared material plate. Depth
// gives a ridge for the light to travel across. The separate value wash
// leaves a dark root and a lighter tip after the ridge itself has faded.
// Everything wraps, including a leaf whose centre lies across a gutter.
export function brushwork(kind,size){
  const leaf=kind===F.foliage,quill=kind===F.feather,grass=kind===0;
  if(!grass&&!leaf&&!quill&&kind!==F.fur)return null;
  const height=new Float32Array(size*size),wash=new Float32Array(size*size);
  let seed=kind*13375;
  const next=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  function stroke(cx,cy,yaw,w,h,bend,colour){
    const sn=Math.sin(yaw),cs=Math.cos(yaw);
    const r=Math.ceil(Math.max(h,w+Math.abs(bend))+2);
    const x0=Math.floor(cx),y0=Math.floor(cy);
    for(let j=y0-r;j<=y0+r;j++)for(let i=x0-r;i<=x0+r;i++){
      const x=i-cx,y=j-cy;
      const v=(y*cs-x*sn)/h;
      if(v<=-1||v>=1)continue;
      const u=(x*cs+y*sn+bend*(1-v*v))/w;
      const edge=(1-v*v)*(quill?1+.27*v:1-.18*v)-Math.abs(u);
      if(edge<=0)continue;
      const cover=Math.min(1,edge*w*1.6);
      const id=((j+size)%size)*size+(i+size)%size;
      if(grass){
        // Shadow at the root, bright tips, occasional silver side on
        // a longer blade. This is read as pigment, never as geometry.
        const side=.191*u+.219*v+.043;
        wash[id]+=cover*(side+colour-wash[id]);
        continue;
      }
      const crest=1-Math.min(1,Math.abs(u)*1.21);
      const midrib=Math.max(0,1-6*Math.abs(u));
      const barb=Math.cos((quill?31:14)*(v+.43*Math.abs(u)));
      const relief=leaf?.31*crest+.093*midrib+.029*barb:
        quill?.171*crest+.079*midrib+.052*barb:.154*crest+.033*barb;
      const value=colour+(leaf?.123:quill?.093:.081)*v+
        .091*crest-.139*(1-cover)+u*.059+.064*midrib;
      height[id]+=cover*(relief-.1-height[id]);
      wash[id]+=cover*(value-wash[id]);
    }
  }

  if(grass){
    // Small asymmetrical fans, with bare patches between the drifts.
    for(let j=0;j<69;j++){
      const x=size*next(),y=size*next(),a=4.371*next()-2.4;
      for(let k=-1;k<=1;k++){
        const yaw=a+k*(.378+next()*.751),length=2.24+next()*3.62;
        stroke(x-.64*length*Math.sin(yaw),y+.64*length*Math.cos(yaw),
          yaw,.91+.55*next(),length,1.23*next()-.6,next()*.216-.134);
      }
    }
    return {height,wash};
  }
  const rows=leaf?4:quill?3:8,columns=leaf?5:quill?5:11;
  for(let j=0;j<rows;j++)for(let i=0;i<columns;i++){
    const x=(i+.46*(j%2)+.47*next())*size/columns;
    const y=(j+.58*next())*size/rows;
    const hue=.116*(next()-.5);
    if(leaf){
      const angle=next()*Math.PI*2;
      for(let k=-1;k<=1;k++){
        const a=angle+k*.858;
        stroke(x-4.13*Math.sin(a),y+4.13*Math.cos(a),a,
          2.82+1.65*next(),6.46+3.61*next(),next()*1.52-.76,hue-.043*Math.abs(k));
      }
    }else if(quill){
      stroke(x,y,next()*.356-.129,6.28,14.58+next()*1.76,1.61*next()-.8,hue-.036);
    }else{
      const a=.37*Math.sin(j*1.676+i*.519)-.32;
      for(let k=-1;k<=1;k++)stroke(x+k*1.54,y+next()*2.77,a+k*.116,
        1.15+next()*.85,5.93+next()*3.98,.403+next()*.93,hue-.04+.065*next());
    }
  }
  return {height,wash};
}
