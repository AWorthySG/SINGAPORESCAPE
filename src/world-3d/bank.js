import {TERRAIN as T} from '../data/terrain.js';

// Sample a one-tile apron once, including the other side of a patch seam.
// A pier is a fixed edge even when the map underneath it is open water.
const natural=t=>t===T.WATER||t===T.GRASS||t===T.SAND||t===T.DARKGRASS;
export function shoreline(w,x0,z0,n,height) {
  const stride=n+2,tiles=new Int8Array(stride*stride),points=[];
  let water=0,sandTiles=0;
  for(let z=-1;z<=n;z++)for(let x=-1;x<=n;x++){
    const a=x+x0,b=z+z0,t=w.terrainAt(a,b);
    const tile=t===T.WATER&&w.boardwalkAt(a,b)?T.WOOD:t;
    tiles[(z+1)*stride+x+1]=tile;
    if(tile===T.WATER)water++;
    else if(tile===T.SAND)sandTiles++;
  }
  if((!water&&!sandTiles)||water===tiles.length||sandTiles===tiles.length)return {stride,tiles,points};
  for(let k=0;k<=n;k++)for(let j=0;j<=n;j++){
    const x=x0+j,z=z0+k,i=(k+1)*stride+j+1;
    if(x<=0||z<=0||x>=w.width||z>=w.height)continue;
    const a=tiles[i-stride-1],b=tiles[i-stride],c=tiles[i-1],d=tiles[i];
    // Soften the inland dune edge as well, without shifting any paving.
    const t=a===T.WATER||b===T.WATER||c===T.WATER||d===T.WATER?T.WATER:T.SAND;
    const A=+(a===t),B=+(b===t),C=+(c===t),D=+(d===t);
    const count=A+B+C+D;
    if(!count||count===4||!natural(a)||!natural(b)||!natural(c)||!natural(d))continue;
    // Preserve vertical cliffs, elevated pools and the foot of stairs.
    if(w.relief&&(height(w,x-.001,z-.001)||height(w,x+.001,z-.001)||
      height(w,x-.001,z+.001)||height(w,x+.001,z+.001)))continue;
    const nx=B+D-A-C,nz=C+D-A-B;
    const length=Math.hypot(nx,nz);
    if(!length)continue; // two channels touching at a corner
    const sand=a===T.SAND||b===T.SAND||c===T.SAND||d===T.SAND;
    // Pull a projecting cape back towards land and ease a square inlet
    // out. Account for the width of the sloping wet strip below. The tile
    // centres, stepping rules and interaction boundary stay unchanged.
    const wave=.044*Math.sin(1.419*x+2.116*z)+.033*Math.sin(3.83*x-1.967*z);
    const drift=(t===T.SAND?(2-count)*.25:count===1?.198:count===3?-.416:-.064)+wave;
    const run=(sand?.163:.121)+.039*Math.cos(4.645*x+2.73*z);
    points[i]={x:x+drift*nx/length,z:z+drift*nz/length,dx:run*nx/length,dz:run*nz/length,bend:count-2};
  }
  return {stride,tiles,points};
}

// The tangent changes along a beach. Interpolate both ends of the wet
// strip so adjoining sections meet exactly, including around corners.
// Sample the dry tile along its original axes to avoid pulling the next
// patch's blue water texture across the bank.
export function bank(mesh,a,b,u,v,n,sand,lean,dx,dz,left,right) {
  const steps=lean?3:7;
  let previous;
  for(let i=0;i<=steps;i++){
    const t=i/steps,x=a[0]+t*(b[0]-a[0]),z=a[2]+t*(b[2]-a[2]);
    const bow=Math.sin(x*2.854+z*3.094)+.49*Math.sin(x*8.71-z*9.642)+.19*Math.sin(x*21.1+z*25.442);
    const curvature=(left?.bend||0)*(1-t)+(right?.bend||0)*t;
    const bulge=4*t*(1-t)*Math.max(-.063,(sand?.026:.019)+.017*bow+.108*curvature);
    const offsetX=(left?.dx||0)*(1-t)+(right?.dx||0)*t+dz*bulge;
    const offsetZ=(left?.dz||0)*(1-t)+(right?.dz||0)*t-dx*bulge;
    const along=.5+.768*(t-.5);
    const row=(f,h,tone)=>{
      const q=.456-.328*f;
      return [x+f*offsetX,h,z+f*offsetZ,
        u+(.5+dx*(along-.5)+dz*q)/n,v+(.5+dz*(along-.5)-dx*q)/n,-6-f,tone];
    };
    const here=[row(0,0,0xffffff),row(.43,-.006+.003*bow,sand?0xf4dfbe:0xdaa967),row(1,-.054,0x9f8271)];
    if(previous)for(let j=0;j<2;j++){
      mesh.vertex(...previous[j]);mesh.vertex(...here[j]);mesh.vertex(...here[j+1]);
      mesh.vertex(...previous[j]);mesh.vertex(...here[j+1]);mesh.vertex(...previous[j+1]);
    }
    previous=here;
  }
}
