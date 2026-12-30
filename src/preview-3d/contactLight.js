import { bindMesh, placeInWorld, program, uniforms, viewpoint } from './paint.js';

// Camera-space cavities, rebuilt from the current pose. A visor shades a
// cheek, a shield shades the arm behind it and a moving foot meets the
// street. The main canvas keeps its own depth, multisampling and stencil.
// No depth texture, float colour target or readback is needed on WebGL 1.
const shapeVertex=`
  attribute vec3 position,normal;
  ${placeInWorld}
  uniform vec3 eye,right,up,forward;
  uniform vec2 focal;
  uniform float parallelView,terrain;
  varying highp vec3 facet;
  void main(){
    vec3 p=posed(position)-eye;
    float d=dot(p,forward);
    vec2 xy=focal*vec2(dot(p,right),dot(p,up));
    gl_Position=parallelView>.5?vec4(xy,d/64.,1.):vec4(xy,d*1.002-.19,d);
    // Foreground roofs with an opening must never shade the hero through it.
    if(turn.w>1.5)gl_Position=vec4(3.,3.,3.,1.);
    vec3 n=vec3(turn.x*normal.x+turn.y*normal.z,length(turn.xy)*normal.y,
      -turn.y*normal.x+turn.x*normal.z);
    n.y-=dot(n.xz,vec2(.929,.369))*turn.z;
    n=n*inversesqrt(max(dot(n,n),1.e-16));
    if(terrain>.5)n=vec3(0.,1.,0.);
    if(dot(n,parallelView>.5?forward:p)>0.)n=-n;
    facet=vec3(dot(n,right),dot(n,up),d);
  }
`;
const shapeFragment=`
  precision highp float;
  varying highp vec3 facet;
  void main(){
    float h=clamp((facet.z+16.)/112.,.0001,1.)*255.;
    gl_FragColor=vec4(floor(h)/255.,fract(h),.5+.5*facet.xy);
  }
`;
const screenVertex=`
  attribute vec2 position;
  varying highp vec2 uv;
  void main(){
    uv=position*.5+.5;
    gl_Position=vec4(position,0.,1.);
  }
`;
const ambientFragment=`
  precision highp float;
  uniform sampler2D profile;
  uniform vec2 extent;
  uniform vec3 lens;
  varying highp vec2 uv;
  float depthOf(vec2 ba){
    return dot(ba,vec2(112.,112./255.))-16.;
  }
  float exposure(vec2 delta,vec3 pos,vec3 normal,float radiusSq){
    vec2 at=uv+delta;
    float z=depthOf(texture2D(profile,at).rg);
    vec2 xy=(at-.5)*extent*mix(z,1.,lens.z);
    vec3 dir=vec3(xy-pos.xy,pos.z-z);
    float d=dot(dir,dir);
    float cover=(dot(normal,dir)-.0035)*inversesqrt(max(d,.00001));
    return max(0.,cover-.096)*(1.-smoothstep(.045*radiusSq,radiusSq,d));
  }
  void main(){
    vec4 sampleAt=texture2D(profile,uv);
    float z=depthOf(sampleAt.rg);
    if(z< -15.99||z>46.){
      gl_FragColor=vec4(1.);
      return;
    }
    vec2 xy=sampleAt.ba*2.-1.;
    vec3 n=vec3(xy,sqrt(max(0.,1.-dot(xy,xy))));
    float projection=mix(z,1.,lens.z);
    vec3 p=vec3((uv-.5)*extent*projection,z);
    float radius=clamp(lens.y*projection*.23,.128,.52);
    float r2=radius*radius;
    // A fixed spiral avoids crawling noise when the camera is still.
    vec2 axis=vec2(1.,0.);
    vec2 stepUV=radius/(projection*extent);
    float occlusion=0.;
    for(int i=0;i<6;i++){
      float span=.061+.027*float(i*i);
      vec2 s=axis*max(span*stepUV,vec2(lens.x)*vec2(extent.y/extent.x,1.));
      occlusion+=exposure(s,p,n,r2)+exposure(-s,p,n,r2);
      axis=mat2(.36236,.93204,-.93204,.36236)*axis;
    }
    float occ=min(.42,occlusion*.085)*(1.-smoothstep(14.,38.,z)*(1.-lens.z));
    gl_FragColor=vec4(1.-vec3(1.,.916,.764)*occ,1.);
  }
`;
const composite=`
  precision highp float;
  uniform sampler2D profile;
  uniform float fade;
  varying highp vec2 uv;
  void main(){gl_FragColor=mix(texture2D(profile,uv),vec4(1.),fade);}
`;

function page(gl,filter){
  const tex=gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D,tex);
  for(const key of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,key,filter);
  for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
  return tex;
}

class Contacts {
  constructor(gl) {
    this.gl=gl;
    this.shape=program(gl,shapeVertex,shapeFragment,
      ['position','normal','colour','origin','turn','stepX','stepY','stepZ']);
    this.u=uniforms(gl,this.shape,'eye right up forward focal parallelView terrain');
    this.ambient=program(gl,screenVertex,ambientFragment,['position']);
    this.a=uniforms(gl,this.ambient,'extent lens profile');
    this.blend=program(gl,screenVertex,composite,['position']);
    this.sampler=gl.getUniformLocation(this.blend,'profile');
    this.fade=gl.getUniformLocation(this.blend,'fade');
    this.screen=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,this.screen);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    this.frame=gl.createFramebuffer();
    this.depth=gl.createRenderbuffer();
    this.shapeMap=page(gl,gl.NEAREST);
    this.colourMap=page(gl,gl.LINEAR);
    if(!this.frame||!this.depth||!this.screen||!this.shapeMap||!this.colourMap)throw Error('No contact map');
  }
  size(width,height) {
    if(width===this.w&&height===this.h)return;
    const {gl,shapeMap,colourMap}=this;
    for(const tex of [shapeMap,colourMap]){
      gl.bindTexture(gl.TEXTURE_2D,tex);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,width,height,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    }
    gl.bindTexture(gl.TEXTURE_2D,null);
    gl.bindRenderbuffer(gl.RENDERBUFFER,this.depth);
    gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,width,height);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,this.depth);
    gl.bindRenderbuffer(gl.RENDERBUFFER,null);
    for(const tex of [colourMap,shapeMap]){
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);
      if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Contact map unavailable');
    }
    this.w=width;this.h=height;
  }
  draw(cam,stream,end,width,height,scene,fade) {
    const {gl,u,a}=this;
    const studio=!scene;
    const budget=studio?312000:scene.game.photoMode?671000:285000;
    const scale=Math.min(1,Math.sqrt(budget/(width*height)));
    const w=Math.max(1,Math.round(width*scale)),h=Math.max(1,Math.round(height*scale));
    gl.bindFramebuffer(gl.FRAMEBUFFER,this.frame);
    this.size(w,h);
    gl.bindTexture(gl.TEXTURE_2D,null);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,this.shapeMap,0);
    gl.viewport(0,0,w,h);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.useProgram(this.shape);
    viewpoint(gl,u,cam);
    gl.uniform1f(u.parallelView,cam.parallelView?1:0);
    gl.vertexAttrib3f(3,0,0,0);gl.vertexAttrib4f(4,1,0,0,1);
    if(scene){
      gl.uniform1f(u.terrain,1);
      for(const p of scene.ground.active){
        bindMesh(gl,p.buffer);
        gl.drawArrays(gl.TRIANGLES,0,p.count);
      }
      gl.uniform1f(u.terrain,0);
      scene.instances.render(false);
      gl.vertexAttrib3f(3,0,0,0);gl.vertexAttrib4f(4,1,0,0,1);
    }
    if(end){
      bindMesh(gl,stream);
      gl.drawArrays(gl.TRIANGLES,0,end);
    }
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,this.colourMap,0);
    gl.disable(gl.DEPTH_TEST);
    gl.useProgram(this.ambient);
    gl.uniform1i(a.profile,5);
    gl.uniform2f(a.extent,cam.width/cam.focal,cam.height/cam.focal);
    gl.uniform3f(a.lens,1.3/h,cam.height/cam.focal,cam.parallelView?1:0);
    gl.bindTexture(gl.TEXTURE_2D,this.shapeMap);
    gl.bindBuffer(gl.ARRAY_BUFFER,this.screen);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0,2,gl.FLOAT,false,8,0);
    gl.drawArrays(gl.TRIANGLES,0,3);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    gl.viewport(0,0,width,height);
    gl.useProgram(this.blend);
    gl.uniform1f(this.fade,fade);
    gl.uniform1i(this.sampler,5);
    gl.bindTexture(gl.TEXTURE_2D,this.colourMap);
    gl.enable(gl.BLEND);
    // A multiplicative pass never writes into the transparent sky or
    // replaces alpha around an antialiased edge in the inventory viewer.
    gl.blendFuncSeparate(gl.ZERO,gl.SRC_COLOR,gl.ZERO,gl.ONE);
    gl.drawArrays(gl.TRIANGLES,0,3);
  }
}

const studioPass=new WeakMap(),worldPass=new WeakMap();
export function contactLight(gl,cam,stream,end,scene=null,target=scene?.canvas) {
  const {game}=scene||{};
  if(scene&&(scene.crowd||game.lowFx||game.desktopEco||game.fxTrim||
    !game.photoMode&&(scene.small||game.autoRenderStep>=1||cam.distance>18)))return;
  // Don't render a dense district a second time for a few fading creases.
  // Count repeated instances as well as the unique buffers. Fade gently
  // on approach to the limit so zooming out does not pop the shading.
  const fade=scene&&!game.photoMode?
    Math.max(0,(cam.distance-14)/4,((scene.instances.vertexCount||0)+end-1120000)/690000):0;
  if(fade>=1)return;
  const w=target?.width??cam.width,h=target?.height??cam.height;
  if(Math.min(w,h)<166)return;
  const cache=scene?worldPass:studioPass;
  if(cache.get(gl)===false)return;
  gl.activeTexture(gl.TEXTURE5);
  try{
    if(!cache.has(gl)){
      if(!gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT)?.precision){
        cache.set(gl,false);
        return;
      }
      cache.set(gl,new Contacts(gl));
      gl.canvas?.addEventListener?.('webglcontextlost',()=>cache.delete(gl),{once:true});
    }
    cache.get(gl).draw(cam,stream,end,w,h,scene,fade);
  }catch(error){
    console.warn('Using direct lighting only',error);
    cache.set(gl,false);
  }finally{
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    gl.viewport(0,0,w,h);
    gl.disable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    gl.enable(gl.DEPTH_TEST);
    gl.activeTexture(gl.TEXTURE0);
    bindMesh(gl,stream);
  }
}
