import { Mesh } from '../preview-3d/mesh.js';
import { bindMesh, program, uniforms, viewpoint } from '../preview-3d/paint.js';
import { elevation } from './view.js';

// The grove of the same species costs one upload. This is deliberately
// WebGL 1 compatible, including mobile devices without instancing extensions.
export class Instances {
  constructor(painter) {
    this.gl=painter.gl;
    this.painter=painter;
    this.bake=new Mesh();
    this.bake.coarse=true;
    this.list=[];
    this.items=new Map();
    this.bytes=0;
    this.frame=0;
  }
  begin() { this.list.length=0; this.frame++; }
  put(key,draw,x,y,z,yaw=0,scale=1) {
    const {gl,items,bake}=this;
    let model=items.get(key);
    if (!model) {
      bake.reset();
      draw(bake);
      const buffer=gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
      gl.bufferData(gl.ARRAY_BUFFER,bake.buffer,gl.STATIC_DRAW);
      this.bytes+=bake.buffer.byteLength;
      model={buffer,count:bake.count,frame:this.frame};
    }
    items.delete(key); items.set(key,model);
    model.frame=this.frame;
    this.list.push({x,y,z,yaw,scale,model});
  }
  draw(view,tint) {
    const {gl,items,list,painter}=this;
    let prior;
    painter.begin(view,tint);
    for (const {model,x,y,z,yaw,scale} of list) {
      if (prior!==model) bindMesh(gl,model.buffer);
      painter.instance(view,0,model.count,0,x,y,z,yaw,scale);
      prior=model;
    }
    while (this.bytes>16*1024*1024 || items.size>144) {
      const [key,old]=items.entries().next().value;
      if (old.frame===this.frame) break;
      gl.deleteBuffer(old.buffer);
      this.bytes-=old.count*36;
      items.delete(key);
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
