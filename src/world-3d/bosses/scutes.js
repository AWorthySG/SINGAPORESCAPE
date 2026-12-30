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
    const colour=paint(tone),shadow=shade(colour,.652),sun=shade(colour,1.228);
    const flank=coat?.(i,paint);
    const row=rings.map(([s,c],j)=>{
      const nx=-az*s-ax*c*along,ny=c*up,nz=ax*s-az*c*along;
      const scute=(i+j*2)%4,broken=damaged&&(i+3*j)%7<2;
      // Stagger adjacent rows along the tangent, with a raised keel
      // and a recessed lip. Keep the same ring count for coiling poses.
      const under=c<-.29;
      const fold=m.coarse||under||broken?0:scute===0?.081:scute===2?-.036:.012;
      const f=r*(under?1-.038*(i%2):1+fold);
      const stagger=i&&i+1<rows.length?Math.min(.14*len,.24*r):0;
      const q=under||m.coarse?0:stagger*(j%2?1:-1);
      const lean=fold*3.9;
      const pigment=flank?.(Math.abs(s),c,j);
      const keel=Math.min(j,n-j);
      const saddle=(i+(m.coarse?keel:keel>>1))%(m.coarse?5:8);
      const saddleInk=saddle===0?shadow:saddle===1?sun:colour;
      const col=pigment??(under?(i%2?cream:low):broken?shadow:
        m.coarse||c>.37?saddleInk:scute===0?sun:scute===2?shadow:colour);
      return [x+f*nx+q*ax*up,y+f*ny+q*along,z+f*nz+q*az*up,
        nx+lean*ax*up,ny+lean*along,nz+lean*az*up,col];
    });
    if(previous)for(let j=0;j<n;j++){
      const k=(j+1)%n;
      m.vertex(...previous[j]);m.vertex(...row[j]);m.vertex(...row[k]);
      m.vertex(...previous[j]);m.vertex(...row[k]);m.vertex(...previous[k]);
    }
    previous=row;
  }
}
