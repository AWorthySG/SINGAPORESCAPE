import { Steps, stepsOn, stepsOff } from './stride.js';
import { Mesh } from '../preview-3d/mesh.js';
import { ModelCache } from '../preview-3d/modelCache.js';
import { bindMesh, program, uniforms, viewpoint } from '../preview-3d/paint.js';
import { elevation } from './view.js';

// Cached geometry stays local to a model. Store normals and sRGB as
// normalised bytes. A vertex costs 20 bytes, including float XYZ.
// A roof tile, an eye and a leaf each reuse a tiny neighbourhood of
// vertices. Compact on the initial upload only. Never weld across normals
// or colour boundaries. A cache collision simply emits another vertex.
class StationaryMesh {
  constructor(gl){
    this.wide=!!gl.getExtension('OES_element_index_uint');
    this.recent=new Int32Array(1024);
    this.capacity=this.quietMs=0;
  }
  age(dt){
    // GPU buffers own the uploaded data. A single ornate boss need not
    // pin a large staging buffer for the rest of the play session.
    if(this.capacity<32768||(this.quietMs+=dt)<30000)return;
    this.pos=this.normal=this.bytes=this.words=this.small=this.large=null;
    this.capacity=this.quietMs=0;
  }
  grow(count){
    if(count*4>=this.capacity)this.quietMs=0;
    if(this.capacity>=count)return;
    const n=this.capacity=Math.max(count,Math.min(65535,this.capacity*2),1024);
    const data=new ArrayBuffer(n*20);
    this.pos=new Float32Array(data);
    this.normal=new Int8Array(data);
    this.bytes=new Uint8Array(data);
    this.words=new Uint32Array(data);
    this.small=new Uint16Array(n);
    if(this.wide&&n>65535)this.large=new Uint32Array(n);
  }
  upload(gl,mesh,steps){
    const n=mesh.count,raw=mesh.data;
    this.grow(n);
    const {pos,normal,bytes,words,recent}=this;
    const indices=n<24?null:n<=65535?this.small:this.large;
    if(indices)recent.fill(-1);
    let out=0,r2=0;
    for(let v=0,i=0;v<n;v++,i+=9){
      const k=out*5,b=out*20;
      pos[k]=raw[i];pos[k+1]=raw[i+1];pos[k+2]=raw[i+2];
      r2=Math.max(r2,raw[i]*raw[i]+raw[i+1]*raw[i+1]+raw[i+2]*raw[i+2]);
      const x=raw[i+3],y=raw[i+4],z=raw[i+5],d=127/(Math.sqrt(x*x+y*y+z*z)||1);
      normal[b+12]=Math.round(x*d);normal[b+13]=Math.round(y*d);normal[b+14]=Math.round(z*d);
      bytes[b+16]=Math.round(255*raw[i+6]);bytes[b+17]=Math.round(255*raw[i+7]);bytes[b+18]=Math.round(255*raw[i+8]);
      bytes[b+19]=mesh.marked?mesh.surfaces[v]&255:0;
      if(indices){
        const a=words[k],u=words[k+1],w=words[k+2];
        const slot=(Math.imul(a,16777619)^Math.imul(u,73856093)^Math.imul(w,83492791)^words[k+3])>>>22;
        const old=recent[slot];
        if(old>=0&&a===words[old]&&u===words[old+1]&&w===words[old+2]&&
          words[k+3]===words[old+3]&&words[k+4]===words[old+4]&&(!steps||steps.equal(old/5,v))){
          indices[v]=old/5;
          continue;
        }
        recent[slot]=k;
        indices[v]=out;
      }
      steps?.move(out,v);
      out++;
    }
    const buffer=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,bytes.subarray(0,out*20),gl.STATIC_DRAW);
    // A stride displaces at most half a unit per axis (placeInWorld).
    const radius=Math.sqrt(r2)+(steps?Math.sqrt(.75):0);
    const model={buffer,count:n,frame:-1,at:[],bytes:out*20,radius};
    if(indices){
      model.faces=gl.createBuffer();
      model.type=indices.BYTES_PER_ELEMENT===2?gl.UNSIGNED_SHORT:gl.UNSIGNED_INT;
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,model.faces);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices.subarray(0,n),gl.STATIC_DRAW);
      model.bytes+=indices.BYTES_PER_ELEMENT*n;
    }
    steps?.upload(gl,model,out);
    return model;
  }
}

function bindPacked(gl,buffer,depth) {
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.vertexAttribPointer(0,3,gl.FLOAT,false,20,0);
  if(depth)return;
  gl.vertexAttribPointer(1,3,gl.BYTE,true,20,12);
  gl.vertexAttribPointer(2,4,gl.UNSIGNED_BYTE,true,20,16);
}

// Project a conservative bounding sphere with the same slope and snapped
// centre as sunUV. Include scale, elevation, wind and a border for rounding.
// A distant tower can still cast into the atlas at a low sun angle.
function outsideSun(at,i,radius,sun) {
  const {grid,light:{slope}}=sun;
  const dx=at[i]-grid[0]+slope[0]*at[i+1],dz=at[i+2]-grid[1]+slope[1]*at[i+1];
  const gap=Math.max(Math.abs(dx),Math.abs(dz))-.5/grid[2]-.125;
  if(gap<=0)return false;
  const tilt=Math.max(Math.abs(slope[0]),Math.abs(slope[1]))+Math.abs(at[i+6]);
  const scale2=at[i+4]*at[i+4]+at[i+5]*at[i+5];
  return gap*gap>radius*radius*scale2*(1+tilt*tilt);
}

// Group by model for a single draw of each grove, flock or set of lights.
// Local transforms are shared by the light pass and the colour pass.
// ANGLE is optional. WebGL 1 can supply a constant attribute per draw.
export class Instances {
  constructor(painter) {
    const gl=this.gl=painter.gl;
    this.painter=painter;
    this.bake=new Mesh();
    this.packer=new StationaryMesh(gl);
    this.list=[];
    this.items=new ModelCache();
    this.bytes=0;
    this.frame=0;
    this.activeMs=this.nextTrim=0;
    this.ext=gl.getExtension('ANGLE_instanced_arrays');
    this.stream=gl.createBuffer();
    this.transforms=new Float32Array(8*512);
    this.steps=new Steps();
  }
  begin(scene) {
    this.list.length=0; this.frame++;
    this.scene=scene;
    this.view=scene.view;
    // A suspended tab shouldn't come back to an empty model cache.
    const dt=Math.min(100,Math.max(0,scene.dt||0));
    this.activeMs+=dt;
    this.packer.age(dt);
    this.bake.reset(dt);
    if(!this.learning){
      this.steps.rest.reset(dt);
      this.steps.pose.reset(dt);
    }
    this.compact=scene.small||scene.game.lowFx||scene.game.desktopEco;
    this.qty=0;
    this.vertexCount=0;
    this.pendingStride=null;
    this.late=false;
    this.newFoes=this.built=0;
  }
  put(key,draw,x,y,z,yaw=0,scale=1,lean=0,cut=0,phase=0,sample=null,reduced=false,close=false) {
    const {gl,items,view,scene}=this;
    const dx=view.x-x,dz=view.z-z;
    const npc=typeof key==='string'&&key.startsWith('npc/');
    let far=reduced||dx*dx+dz*dz>(this.compact?88:180);
    // Give a newly arrived wave its own lighter silhouettes immediately.
    // Promote the nearest first, without rebaking existing models when
    // pressure changes. Selected actors are posed outside this cache.
    if(npc&&!far&&!scene.game.photoMode&&scene.game.graphicsProfile!=='ultra'&&!items.has(key)){
      if(this.newFoes>=(scene.crowd>1?1:scene.crowd||this.compact?2:4))far=true;
      else if(scene.detailDeadline>0){
        this.late ||= performance.now()>=scene.detailDeadline;
        // Don't build two versions on an expensive frame. Still promote
        // one actor periodically even if the device stays under load.
        if(this.late&&(this.frame%4||this.newFoes))far=true;
      }
    }
    // Give the object under inspection its studio silhouette, without
    // rebuilding the entire district or changing the poses of the crowd.
    const full=close&&!far&&!sample;
    const id=far?'far/'+key:full?'close/'+key:key;
    let model=items.get(id);
    const coarse=far?2:full?0:1;
    if(!model) {
      // Keep one matching rest mesh for the next quarter step. All other
      // uploads can continue to share the ordinary scratch mesh.
      const learn=sample&&!this.learning&&!this.pendingStride;
      const bake=learn?this.steps.rest:this.bake;
      bake.reset();
      bake.coarse=coarse;
      draw(bake);
      if(!bake.count)return false;
      if(npc&&!far)this.newFoes++;
      this.built++;
      model=this.packer.upload(gl,bake);
      items.set(id,model);
      this.bytes+=model.bytes;
      if(learn){
        if(this.steps.begin())this.learning=model;
        else model.learned=true;
      }
    }
    if(sample&&!model.learned&&(!this.pendingStride||model===this.learning)){
      // Use the live actor only within this frame. Never hold an actor, a
      // world or its mutable wind-up state in a deferred animation job.
      this.pendingStride={model,draw,sample,coarse};
    }
    if(model.frame!==this.frame){
      model.frame=this.frame;
      model.seen=this.activeMs;
      model.at.length=0;
      this.list.push(model);
    }
    model.at.push(x,y,z,model.steps&&sample?2+phase:1,Math.cos(yaw)*scale,Math.sin(yaw)*scale,lean,1+cut);
    this.qty++;
    this.vertexCount+=model.count;
    return true;
  }
  release(model) {
    const {gl}=this;
    gl.deleteBuffer(model.buffer);
    if(model.faces)gl.deleteBuffer(model.faces);
    if(model.steps)gl.deleteBuffer(model.steps);
    this.bytes-=model.bytes;
    if(this.learning===model)this.learning=null;
  }
  stride() {
    const job=this.pendingStride;
    this.pendingStride=null;
    if(!job||this.built>(this.scene.crowd?1:3))return;
    const deadline=this.scene.detailDeadline;
    if(deadline>0&&this.frame%4!==1&&performance.now()>=deadline)return;
    const {model,draw,sample,coarse}=job,{steps}=this;
    if(this.learning!==model) {
      const {rest}=steps;
      rest.reset();rest.coarse=coarse;
      draw(rest);
      this.learning=null;
      if(rest.count===model.count&&steps.begin())this.learning=model;
      else model.learned=true;
      return;
    }
    const complete=steps.advance(sample);
    if(complete===null)return;
    this.learning=null;
    model.learned=true;
    if(!complete)return;
    // Packed vertices that coincide at rest can move independently. Pack
    // again once, welding only vertices with identical motion. Keep the
    // queued transforms and share this buffer with resting actors too.
    const next=this.packer.upload(this.gl,steps.rest,steps);
    this.release(model);
    Object.assign(model,next,{frame:model.frame,at:model.at});
    this.bytes+=model.bytes;
  }
  prepare() {
    this.stride();
    const {gl,items,frame,compact}=this;
    // Only discard entries which were not used in this frame. Include
    // modest headroom on either side of a detail transition.
    const budget=(compact?19:36)*1024*1024;
    while(this.bytes>budget||items.size>(compact?156:256)){
      if(items.oldest.frame===frame)break;
      this.release(items.shift());
    }
    // After leaving a district the old buffers could otherwise stay until
    // the next crowded area. Retire at most one cold model per interval,
    // including its optional face and stride data. Hits keep it at the tail.
    if(this.activeMs>=this.nextTrim){
      this.nextTrim=this.activeMs+250;
      const cold=items.oldest;
      const {game}=this.scene;
      const pressure=game.graphicsProfile==='automatic'&&!game.photoMode&&
        (game.heatLevel>=2||game.autoRenderStep>=2||game.performanceStats?.hitches?.easing('memory'));
      const age=pressure?20000:compact||this.scene.compact?45000:90000;
      if(cold&&cold.frame!==frame&&this.activeMs-cold.seen>=age){
        this.release(items.shift());
      }
    }
    if(!this.ext)return;
    if(this.transforms.length<this.qty*8)this.transforms=new Float32Array(this.qty*10);
    let n=0;
    for(const model of this.list){
      if(model.at.length<=8)continue;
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
  render(depth,sun=null) {
    const {gl,list,ext}=this;
    if(!list.length)return;
    gl.enableVertexAttribArray(0);
    if(depth) {gl.disableVertexAttribArray(1);gl.disableVertexAttribArray(2);}
    else {gl.enableVertexAttribArray(1);gl.enableVertexAttribArray(2);}
    for(const {buffer,count,faces,type,at,steps,radius} of list){
      if(ext&&at.length>8||!count)continue;
      let first=0;
      if(sun)while(first<at.length&&outsideSun(at,first,radius,sun))first+=8;
      if(first===at.length)continue;
      bindPacked(gl,buffer,depth);
      if(faces)gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,faces);
      if(steps)stepsOn(gl,steps);
      for(let i=first;i<at.length;i+=8){
        if(sun&&i!==first&&outsideSun(at,i,radius,sun))continue;
        gl.vertexAttrib4f(3,at[i],at[i+1],at[i+2],at[i+3]);
        gl.vertexAttrib4f(4,at[i+4],at[i+5],at[i+6],at[i+7]);
        if(faces)gl.drawElements(gl.TRIANGLES,count,type,0);
        else gl.drawArrays(gl.TRIANGLES,0,count);
      }
      if(steps)stepsOff(gl);
    }
    if(!ext||this.qty===list.length)return;
    for(let i=3;i<=4;i++){
      gl.enableVertexAttribArray(i);
      ext.vertexAttribDivisorANGLE(i,1);
    }
    for(const {buffer,count,faces,type,offset,at,steps,radius} of list){
      if(at.length<=8||!count)continue;
      // Trim the ends in place. Keep the original order and a single draw
      // for mixed groups, sharing the very same buffer with the colour pass.
      let first=0,end=at.length;
      if(sun){
        while(first<end&&outsideSun(at,first,radius,sun))first+=8;
        if(first===end)continue;
        while(end>first+8&&outsideSun(at,end-8,radius,sun))end-=8;
      }
      const start=offset+first*4,qty=(end-first)/8;
      gl.bindBuffer(gl.ARRAY_BUFFER,this.stream);
      gl.vertexAttribPointer(3,4,gl.FLOAT,false,32,start);
      gl.vertexAttribPointer(4,4,gl.FLOAT,false,32,start+16);
      bindPacked(gl,buffer,depth);
      if(steps)stepsOn(gl,steps);
      if(faces){
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,faces);
        ext.drawElementsInstancedANGLE(gl.TRIANGLES,count,type,0,qty);
      }else ext.drawArraysInstancedANGLE(gl.TRIANGLES,0,count,qty);
      if(steps)stepsOff(gl);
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
