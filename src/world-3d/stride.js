// Bake four quarter steps from the real articulated rig. Deltas live
// next to the local geometry and are shared by a whole pack of animals.
// A moving actor provides just a phase, including in the sun and water.
import { Mesh } from '../preview-3d/mesh.js';

export class Steps {
  constructor(){
    this.pose=new Mesh();
    this.rest=new Mesh();
  }
  begin() {
    const n=this.rest.count;
    this.frame=this.range=0;
    if(!n||n>38000)return false;
    if(!this.bytes||this.bytes.length<12*n){
      this.bytes=new Int8Array(n*12);
      this.words=new Uint32Array(this.bytes.buffer);
    }
    return true;
  }
  // Never generate a full four-pose cycle in one frame. The calling actor
  // can change between frames, but the exact model and pose key must match.
  // null means the next sample is due on a later frame.
  advance(paint) {
    const {rest,pose,bytes:offsets}=this;
    const n=rest.count,base=rest.data,f=this.frame++;
    pose.reset();pose.coarse=rest.coarse;
    paint(pose,f*Math.PI*.5);
    // A dropped prop or a disappearing face changes the topology.
    // Keep the unmixed pose whenever a correspondence is uncertain.
    if(pose.count!==n)return false;
    const frame=pose.data;
    let range=this.range;
    for(let k=0,j=f;k<n*9;k+=9,j+=12){
      const x=frame[k]-base[k],y=frame[k+1]-base[k+1],z=frame[k+2]-base[k+2];
      range=Math.max(range,Math.abs(x),Math.abs(y),Math.abs(z));
      if(range>.5||frame[k+6]!==base[k+6]||frame[k+7]!==base[k+7]||frame[k+8]!==base[k+8])return false;
      offsets[j]=Math.round(x*254);
      offsets[j+4]=Math.round(y*254);
      offsets[j+8]=Math.round(z*254);
    }
    this.range=range;
    return this.frame<4?null:range>.009;
  }
  // The geometry packer scans vertices from front to back so these
  // offsets can be compacted into the same scratch array as they arrive.
  equal(a,b){
    const u=a*3,v=b*3,d=this.words;
    return d[u]===d[v]&&d[u+1]===d[v+1]&&d[u+2]===d[v+2];
  }
  move(out,src){
    if(out===src)return;
    const u=out*3,v=src*3,d=this.words;
    d[u]=d[v];d[u+1]=d[v+1];d[u+2]=d[v+2];
  }
  upload(gl,model,n){
    model.steps=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,model.steps);
    gl.bufferData(gl.ARRAY_BUFFER,this.bytes.subarray(0,n*12),gl.STATIC_DRAW);
    model.bytes+=n*12;
  }
}
export function stepsOn(gl,buffer){
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  for(let i=0;i<3;i++){
    gl.enableVertexAttribArray(i+5);
    gl.vertexAttribPointer(i+5,4,gl.BYTE,true,12,i*4);
  }
}
export function stepsOff(gl){
  for(let i=5;i<=7;i++)gl.disableVertexAttribArray(i);
}
