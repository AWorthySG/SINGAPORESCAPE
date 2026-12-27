// Axes exactly match IslandView (+x east, +z south). The chart remains in
// CSS pixels even on high density screens and on a reduced GPU viewport.
export function chartFrame(s,sheet,scale,width,height){
  const {w,h,yaw,tilt,x,z,zoom}=s;
  const c=Math.cos(yaw),v=Math.sin(yaw),a=Math.cos(tilt),b=Math.sin(tilt);
  const W=sheet.right,H=sheet.front;
  const fit=chartFit(s,W,H);
  const focal=fit*zoom,unit=focal*scale;
  const ox=x*scale,oz=z*scale;
  const mid=.027*sheet.gain;
  const offX=(Math.abs(c)*w+Math.abs(v)*h/b)*.5/focal+.3;
  const offZ=(Math.abs(v)*w+Math.abs(c)*h/b)*.5/focal+.3;
  const outside=(x,z,r)=>{
    const X=x-ox,Z=z-oz;
    return Math.abs(c*X+v*Z)>w*.5/focal+r||Math.abs(c*Z-v*X)>h*.5/(focal*b)+r;
  };
  const project=(tx,ty,raise=0)=>{
    const X=tx-x,Z=ty-z,y=sheet.heightAt(tx,ty)+raise;
    return {u:w*.5+unit*(c*X+v*Z),v:h*.5+unit*b*(c*Z-v*X)-focal*(y-mid)*a,y};
  };
  const inverse=(u,t,level=0)=>{
    const X=(u-w*.5)/unit,Z=((t-h*.5)/focal+a*(level-mid))/(b*scale);
    return {x:x+c*X-v*Z,z:z+v*X+c*Z};
  };
  const hit=(u,t)=>{
    // Start above the highest terrace. Descend along the ray, stopping on
    // the first visible top or step wall, including the raised bank by water.
    let at;
    for(let i=24;i>=0;i--){
      const level=i*.013*sheet.gain;
      at=inverse(u,t,level);
      if(sheet.heightAt(at.x,at.z)>=level-.0001) {
        const top=sheet.heightAt(at.x,at.z);
        const exact=inverse(u,t,top);
        if(sheet.heightAt(exact.x,exact.z)===top)at=exact;
        return {x:Math.floor(at.x),y:Math.floor(at.z)};
      }
    }
    return null;
  };
  const right=[c,0,v],up=[v*b,a,-c*b],forward=[v*a,-b,-c*a];
  const eye=[ox,0,oz].map((p,i)=>p+mid*up[i]-forward[i]*17);
  const cam={width,height,parallelView:true,eye,right,up,forward,focal:focal*width/w};
  return {cam,mid,cx:x,cz:z,project,inverse,hit,outside,scale,unit,focal,
    extent:{x0:ox-offX,z0:oz-offZ,x1:ox+offX,z1:oz+offZ}};
}

export function chartFit({w,h,tilt,yaw},W,H){
  const c=Math.abs(Math.cos(yaw)),a=Math.abs(Math.sin(yaw));
  return Math.min(w/(c*W+a*H+.631),h/((a*W+c*H)*Math.sin(tilt)+.849));
}
