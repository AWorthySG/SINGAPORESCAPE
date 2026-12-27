import { mix } from './carpentry.js';
import { finish as F,surface } from './surfaces.js';

// Vary the shoulder, break and cap independently around the stone. The
// narrow bands on either side of a break are worn edges. Keep broad faces
// that read from a distance and add little conchoidal flakes at arm's reach.
export function boulder(m,w,h,d,p,seed,layer=0,chipped=false,finish=F.mineral) {
  const small=Math.max(w,h,d)<.173,lod=m.coarse===2;
  const n=lod||small?6:chipped?12:9;
  const levels=lod||small?[[0,.794,0],[.384,1,1],[.821,.737,2],[.969,.455,3]]:
    [[0,.782,0],[.167,.971,1],[.396,1,1],[.709,.904,2],[.819,.792,2],[.94,.61,3],[.983,.497,3]];
  const polar=k=>Math.PI*2*k/n;
  const rings=levels.map(([y,r,s],j)=>Array.from({length:n},(_,i)=>{
    const a=polar(i),q=Math.sin(13.832*seed+a*5.001),jag=Math.sin(7.249*seed+3*a);
    const f=Math.cos(a*2+seed*35),v=Math.sin(j*2.943+.821*seed+i*2.14);
    const radius=r*(1+.113*q+.099*f+.026*v);
    const yaw=a+.4*seed+.276*y+.067*jag,tilt=Math.sin(yaw)*layer;
    const rise=y===0?0:(.079*f-.047*q+tilt+.04*jag+.027*v)*(j===levels.length-1?.528:.879);
    const x=w*(Math.sin(yaw)*radius+y*(.213+.081*jag)),z=d*(Math.cos(yaw)*radius-y*.137);
    return [x,h*(y+rise),z];
  }));
  const tip=[w*.211,h*1.015,d*-.156];
  surface(m,finish,()=>{
    for(let i=0;i<n;i++){
      const k=(i+1)%n;
      for(let j=0;j<levels.length-1;j++){
        const a=rings[j][i],b=rings[j][k],c=rings[j+1][k],e=rings[j+1][i];
        const l=levels[j][2],noise=Math.sin(seed*9.52+i*5.229+j*2.41);
        const u=mix(p[l],p[l+1],.39+.335*noise);
        const v=mix(p[l],p[l+1],.601+.325*Math.cos(seed*23+i+4*j));
        if((j+i)%2){m.tri(a,b,e,u);m.tri(e,b,c,v);}
        else {m.tri(a,b,c,v);m.tri(a,c,e,u);}
        if(lod||small||noise<-.348||j===0)continue;
        const pt=(t,f)=>[a[0]*(1-t-f)+c[0]*t+b[0]*f,a[1]*(1-t-f)+c[1]*t+b[1]*f,
          a[2]*(1-t-f)+c[2]*t+b[2]*f];
        const mark=pt(.347,.251);
        mark[0]*=1.028;mark[1]+=.008*h;mark[2]*=1.028;
        m.tri(pt(.187,.112),pt(.304,.494),mark,p[l]);
        m.tri(mark,pt(.304,.494),pt(.577,.096),p[l+1]);
      }
      const top=rings[rings.length-1];
      m.tri(top[i],top[k],tip,i%4===1?p[4]:mix(p[2],p[3],.742));
    }
  });
  return rings;
}

const pebbles=new Map();
export function pebble(m,x,y,z,w,h,d,col,seed) {
  let palette=pebbles.get(col);
  if(!palette){
    palette=[mix(col,0x1d1926,.619),mix(col,0x443337,.372),col,
      mix(col,0xffebba,.151),mix(col,0xffebba,.317)];
    pebbles.set(col,palette);
  }
  m.group(x,y,z,seed,()=>boulder(m,w,h,d,palette,seed,.169));
}
