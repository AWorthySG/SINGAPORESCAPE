import {Sunprint} from './sunprint.js';
import {Mesh} from './mesh.js';
import {Perspective} from './perspective.js';

// Bake the street's colours once. Preserve addressable ranges for each
// tree and stump, including their camera cutaway and respawn conditions.
function batch(mesh,part,start,count){
  const {data:d}=mesh;
  const stream=new Float32Array(count*6);
  let minX=Infinity,minY=Infinity,minZ=Infinity,maxX=-Infinity,maxY=-Infinity,maxZ=-Infinity;
  for(let i=start*9,j=0;i<(start+count)*9;i+=9,j+=6) {
    const x=stream[j]=d[i],y=stream[j+1]=d[i+1],z=stream[j+2]=d[i+2];
    minX=Math.min(minX,x);minY=Math.min(minY,y);minZ=Math.min(minZ,z);
    maxX=Math.max(maxX,x);maxY=Math.max(maxY,y);maxZ=Math.max(maxZ,z);
    const nx=d[i+3],ny=d[i+4],nz=d[i+5],inv=1/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1);
    const normal=(-.5*nx+.8124*ny+.3*nz)*inv;
    // Roof undersides and the far face of a leaf are double-sided.
    const facing=Math.abs(normal)*.864+Math.max(0,normal)*.136;
    const top=Math.max(0,ny*inv);
    const warm=.27+.73*facing;
    const toe=.888+.112*Math.min(1,Math.max(y,0)*2.35);
    stream[j+3]=255*d[i+6]*(.709+.044*top+.391*warm)*toe;
    stream[j+4]=255*d[i+7]*(.746+.054*top+.327*warm)*toe;
    stream[j+5]=255*d[i+8]*(.817+.043*top+.235*warm)*toe;
  }
  const x=(minX+maxX)/2,y=(minY+maxY)/2,z=(minZ+maxZ)/2;
  return {array:stream,x,y,z,r:Math.hypot(maxX-x,maxY-y,maxZ-z),
    bounds:part.bounds,absent:part.hidden};
}

export class PortableDistrict {
  constructor(canvas){
    this.screen=new Perspective(canvas);
    this.moving=new Mesh();
    this.moving.coarse=1;
    this.software=true;
  }
  setTown({mesh,parts}){
    const batches=this.parts=[];
    for(const p of parts) {
      // Most of an avenue is off-camera. Each packet bounds consecutive
      // triangles in model order. It can be skipped with a single test.
      for(let i=0;i<p.count;i+=1728)batches.push(batch(mesh,p,p.start+i,Math.min(1728,p.count-i)));
    }
    this.screen.sun=new Sunprint();
    this.static=batches;
    this.sunlight();
  }
  sunlight(){
    this.screen.background=null;
    this.screen.sun.bake(this.parts);
  }
  draw(cam,player){
    const {moving,screen}=this;
    const scale=Math.min(1.42,Math.sqrt(362000/(cam.width*cam.height)));
    screen.begin(cam,Math.max(1,Math.round(cam.width*scale)),Math.max(1,Math.round(cam.height*scale)));
    screen.town(this.static,cam,player);
    screen.draw(moving,moving.firstActor,moving.firstActor+moving.actorCount);
    screen.end();
  }
}
