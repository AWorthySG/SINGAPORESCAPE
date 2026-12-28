import {shade} from '../creatures/shapes.js';

// An almost horizontal coil needs a stable up direction. The rolling frame
// of a generic tube twists the belly into view on every change of curve.
// Rows [x,y,z,r,colour] are ordered from the outer tip to the shoulders.
export function coilSkin(m,rows,belly,damaged=false,coat=null){
  const n=m.coarse?8:16;
  const paint=c=>m.paint?.(c)?.mid??c;
  const rings=Array.from({length:n},(_,i)=>[Math.sin(i*Math.PI*2/n),Math.cos(i*Math.PI*2/n)]);
  const cream=paint(belly),low=shade(cream,.69);
  let previous;
  for(let i=0;i<rows.length;i++){
    const [x,y,z,r,tone]=rows[i],a=rows[i-1]??rows[i],b=rows[i+1]??rows[i];
    const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
    const run=Math.hypot(dx,dz)||1,len=Math.hypot(run,dy);
    const ax=dx/run,az=dz/run,along=dy/len,up=run/len;
    const colour=paint(tone),shadow=shade(colour,.677),sun=shade(colour,1.155);
    const flank=coat?.(i,paint);
    const row=rings.map(([s,c],j)=>{
      const nx=-az*s-ax*c*along,ny=c*up,nz=ax*s-az*c*along;
      const scute=(i+j*2)%4,broken=damaged&&(i+3*j)%7<2;
      const f=r*(m.coarse?1:c<-.29?1-.033*(i%2):scute===0&&!broken?1.043:.984);
      const pigment=flank?.(Math.abs(s),c,j);
      const col=pigment??(c<-.29?(i%2?cream:low):broken?shadow:
        m.coarse?colour:scute===0?sun:scute===2?shadow:colour);
      return [x+f*nx,y+f*ny,z+f*nz,nx,ny,nz,col];
    });
    if(previous)for(let j=0;j<n;j++){
      const k=(j+1)%n;
      m.vertex(...previous[j]);m.vertex(...row[j]);m.vertex(...row[k]);
      m.vertex(...previous[j]);m.vertex(...row[k]);m.vertex(...previous[k]);
    }
    previous=row;
  }
}
