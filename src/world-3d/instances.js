import { Mesh } from '../preview-3d/mesh.js';
import { bindMesh, program, uniforms, viewpoint } from '../preview-3d/paint.js';
import { elevation } from './view.js';

// Cached geometry stays local to a model. Store normals and sRGB as
// normalised bytes. A vertex costs 20 bytes, including float XYZ.
function packed(mesh) {
  const n=mesh.count;
  const data=new ArrayBuffer(n*20),raw=mesh.data;
  const pos=new Float32Array(data),normal=new Int8Array(data),rgb=new Uint8Array(data);
  for(let v=0,i=0;v<n;v++,i+=9){
    const k=v*5,b=v*20;
    pos[k]=raw[i];pos[k+1]=raw[i+1];pos[k+2]=raw[i+2];
    const x=raw[i+3],y=raw[i+4],z=raw[i+5],d=127/(Math.sqrt(x*x+y*y+z*z)||1);
    normal[b+12]=Math.round(x*d);normal[b+13]=Math.round(y*d);normal[b+14]=Math.round(z*d);
    rgb[b+16]=Math.round(255*raw[i+6]);rgb[b+17]=Math.round(255*raw[i+7]);rgb[b+18]=Math.round(255*raw[i+8]);
  }
  return data;
}

function bindPacked(gl,buffer,depth) {
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0,3,gl.FLOAT,false,20,0);
  if(depth)return;
  gl.enableVertexAttribArray(1);
  gl.enableVertexAttribArray(2);
  gl.vertexAttribPointer(1,3,gl.BYTE,true,20,12);
  gl.vertexAttribPointer(2,3,gl.UNSIGNED_BYTE,true,20,16);
}

// Group by model for a single draw of each grove, flock or set of lights.
// Local transforms are shared by the light pass and the colour pass.
// ANGLE is optional. WebGL 1 can supply a constant attribute per draw.
export class Instances {
  constructor(painter) {
    const gl=this.gl=painter.gl;
    this.painter=painter;
    this.bake=new Mesh();
    this.list=[];
    this.items=new Map();
    this.bytes=0;
    this.frame=0;
    this.ext=gl.getExtension('ANGLE_instanced_arrays');
    this.stream=gl.createBuffer();
    this.transforms=new Float32Array(7*512);
  }
  begin(scene) {
    this.list.length=0; this.frame++;
    this.view=scene.view;
    this.compact=scene.small||scene.game.lowFx||scene.game.desktopEco;
    this.qty=0;
  }
  put(key,draw,x,y,z,yaw=0,scale=1,lean=0,cut=0) {
    const {gl,items,bake,view}=this;
    const dx=view.x-x,dz=view.z-z;
    const far=dx*dx+dz*dz>(this.compact?88:180);
    const id=far?'far/'+key:key;
    let model=items.get(id);
    if(!model) {
      bake.reset();
      bake.coarse=far?2:1;
      draw(bake);
      if(!bake.count)return false;
      const buffer=gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
      const data=packed(bake);
      gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
      this.bytes+=data.byteLength;
      model={buffer,count:bake.count,frame:-1,at:[]};
    }
    if(model.frame!==this.frame){
      items.delete(id);items.set(id,model);
      model.frame=this.frame;
      model.at.length=0;
      this.list.push(model);
    }
    model.at.push(x,y,z,Math.cos(yaw)*scale,Math.sin(yaw)*scale,lean,1+cut);
    this.qty++;
    return true;
  }
  prepare() {
    const {gl,items,frame,compact}=this;
    // Only discard entries which were not used in this frame. Include
    // modest headroom on either side of a detail transition.
    const budget=(compact?19:36)*1024*1024;
    while(this.bytes>budget||items.size>(compact?156:256)){
      const [key,old]=items.entries().next().value;
      if(old.frame===frame)break;
      gl.deleteBuffer(old.buffer);
      this.bytes-=old.count*20;
      items.delete(key);
    }
    if(!this.ext)return;
    if(this.transforms.length<this.qty*7)this.transforms=new Float32Array(this.qty*8);
    let n=0;
    for(const model of this.list){
      if(model.at.length<=7)continue;
      model.offset=n*4;
      this.transforms.set(model.at,n);
      n+=model.at.length;
    }
    if(!n)return;
    gl.bindBuffer(gl.ARRAY_BUFFER,this.stream);
    gl.bufferData(gl.ARRAY_BUFFER,this.transforms.subarray(0,n),gl.STREAM_DRAW);
  }
  draw(view,tint) {
    this.painter.begin(view,tint);
    this.render(false);
  }
  render(depth) {
    const {gl,list,ext}=this;
    if(depth) {gl.disableVertexAttribArray(1);gl.disableVertexAttribArray(2);}
    for(const {buffer,count,at} of list){
      if(ext&&at.length>7||!count)continue;
      bindPacked(gl,buffer,depth);
      for(let i=0;i<at.length;i+=7){
        gl.vertexAttrib3f(3,at[i],at[i+1],at[i+2]);
        gl.vertexAttrib4f(4,at[i+3],at[i+4],at[i+5],at[i+6]);
        gl.drawArrays(gl.TRIANGLES,0,count);
      }
    }
    if(!ext||this.qty===list.length)return;
    for(let i=3;i<=4;i++){
      gl.enableVertexAttribArray(i);
      ext.vertexAttribDivisorANGLE(i,1);
    }
    for(const {buffer,count,offset,at} of list){
      if(at.length<=7||!count)continue;
      gl.bindBuffer(gl.ARRAY_BUFFER,this.stream);
      gl.vertexAttribPointer(3,3,gl.FLOAT,false,28,offset);
      gl.vertexAttribPointer(4,4,gl.FLOAT,false,28,offset+12);
      bindPacked(gl,buffer,depth);
      ext.drawArraysInstancedANGLE(gl.TRIANGLES,0,count,at.length/7);
    }
    for(let i=3;i<=4;i++){
      ext.vertexAttribDivisorANGLE(i,0);
      gl.disableVertexAttribArray(i);
    }
  }
}

// A soft contact shadow stays the same size in the world as the model,
// sitting on the ramp below it, including under billboards and other players.
const vertex=`
  attribute vec3 position,normal;
  uniform vec3 eye,right,up,forward;
  uniform vec2 focal;
  varying mediump vec3 uv;
  void main() {
    vec3 p=position-eye;
    float d=dot(p,forward);
    gl_Position=vec4(focal*vec2(dot(p,right),dot(p,up)),d*1.002-.19015,d);
    uv=normal;
  }`;
const fragment=`
  precision mediump float;
  varying mediump vec3 uv;
  void main() {
    float r=dot(uv.xy,uv.xy);
    float a=1.-smoothstep(.31,1.,r);
    gl_FragColor=vec4(.13,.108,.195,uv.z*a*(.68+.32*(1.-r)));
  }`;
export class Shadows {
  constructor(gl) {
    this.gl=gl;
    this.p=program(gl,vertex,fragment,['position','normal']);
    this.u=uniforms(gl,this.p,'eye right up forward focal');
    this.mesh=new Mesh();
    this.buffer=gl.createBuffer();
  }
  begin(world) { this.world=world; this.mesh.reset(); }
  at(x,z,rx,rz=rx,opacity=.38) {
    const centre=elevation(this.world,x,z);
    const emit=(u,v)=>{
      const a=x+u*rx,b=z+v*rz,h=elevation(this.world,a,b);
      this.mesh.vertex(a,(Math.abs(h-centre)>.44?centre:h)+.008,b,u,v,opacity,0);
    };
    emit(-1,-1); emit(1,-1); emit(1,1);
    emit(-1,-1); emit(1,1); emit(-1,1);
  }
  draw(view) {
    const {gl,mesh}=this;
    if (!mesh.count) return;
    gl.useProgram(this.p);
    viewpoint(gl,this.u,view);
    bindMesh(gl,this.buffer);
    gl.bufferData(gl.ARRAY_BUFFER,mesh.buffer,gl.STREAM_DRAW);
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    gl.drawArrays(gl.TRIANGLES,0,mesh.count);
    gl.disable(gl.BLEND);
    gl.depthMask(true);
  }
}
