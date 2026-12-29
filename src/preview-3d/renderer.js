import { program, Painter } from './paint.js';
import { Mesh } from './mesh.js';
import { finishFragment } from './finishLight.js';

// Directional light in a fixed orthographic volume around the district.
// Encode depth as two colour channels, including on WebGL 1 phones without
// a depth texture extension. Only the static town casts into this map.
const lightSpace = `
  const vec3 sunDirection = vec3(-.5, .8124, .3);
  vec3 lightPoint(vec3 p) {
    return vec3(dot(p, vec3(.5145,0.,.8575)) / 27.,
                dot(p, vec3(.6966,.5831,-.418)) / 27., -dot(p,sunDirection) / 32.);
  }`;
const shadowVertex = `
  attribute vec3 position;
  ${lightSpace}
  void main() { gl_Position = vec4(lightPoint(position),1.); }`;
const shadowFragment = `
  precision highp float;
  void main() {
    float d = gl_FragCoord.z * 255.;
    gl_FragColor = vec4(floor(d)/255.,fract(d),0.,1.);
  }`;
// Moving silhouettes are projected from the current pose. The stencil lets
// even overlapping limbs shade the paving once, without rebaking the town.
const castVertex = `
  attribute vec3 position;
  uniform vec3 eye, right, up, forward;
  uniform vec2 focal;
  ${lightSpace}
  void main() {
    vec3 p = position - sunDirection * (position.y - .013) / sunDirection.y - eye;
    float d = dot(p,forward);
    gl_Position = vec4(focal*vec2(dot(p,right),dot(p,up)), d*1.002-.19, d);
  }`;
const castFragment = `
  precision mediump float;
  void main() { gl_FragColor=vec4(.095,.085,.20,.24); }`;
const sceneVertex = `
  attribute vec3 position, normal, colour;
  uniform vec3 eye, right, up, forward;
  uniform vec2 focal;
  varying highp vec3 shadow;
  varying mediump vec3 paint, n, view;
  varying mediump float distanceZ, altitude;
  varying mediump vec3 grain;
  ${lightSpace}
  void main() {
    vec3 p = position - eye;
    float d = dot(p,forward);
    gl_Position = vec4(focal*vec2(dot(p,right),dot(p,up)), d*1.002-.19, d);
    vec3 code=floor(colour*.5+.0625);
    paint=colour-2.*code;
    grain=vec3((code.xy-512.)/144.,code.z);
    n = normalize(normal);
    view = -p;
    distanceZ = d;
    altitude = position.y;
    shadow = lightPoint(position)*.5+.5;
  }`;
const sceneFragment = `
  precision highp float;
  uniform sampler2D shade;
  uniform float texel, ceiling;
  varying highp vec3 shadow;
  varying mediump vec3 paint, n, view;
  varying mediump float distanceZ, altitude;
  ${lightSpace}
  // The standalone district has a fixed daytime key and a baked shadow
  // map. Its material evaluator is shared with the travelling world.
  const vec4 keyLight=vec4(sunDirection,1.);
  const vec2 climate=vec2(0.);
  ${finishFragment}
  float lit(vec2 offset, float depth) {
    vec2 encoded = texture2D(shade, shadow.xy + offset * texel).rg;
    return step(depth, encoded.x + encoded.y / 255.);
  }
  void main() {
    if (altitude > ceiling) discard;
    vec3 N = normalize(n), V = normalize(view);
    if (dot(N,V)<0.) N=-N;
    float key = max(dot(N,sunDirection),0.);
    float depth = shadow.z - (.0008 + .0016*(1.-key));
    float daylight = .25 * (lit(vec2(-.5,-.5),depth)+lit(vec2(.5,-.5),depth)
                     + lit(vec2(-.5,.5),depth)+lit(vec2(.5,.5),depth));
    if (max(abs(shadow.x-.5),abs(shadow.y-.5))>.497) daylight=1.;
    vec3 ambient = vec3(.71,.746,.817) + max(N.y,0.) * .052;
    float rim = pow(1.-clamp(dot(N,V),0.,1.),3.);
    vec3 sunbeam = vec3(.42,.35,.24) * daylight * (.27 + .73*key);
    vec3 rgb = paint * (ambient + sunbeam - .09*max(-N.y,0.));
    rgb += vec3(.092,.080,.052)*rim*daylight;
    if(grain.z>.5){
      vec3 H=sunDirection+V;
      H*=inversesqrt(max(dot(H,H),.001));
      rgb=portraitLight(N,V,dot(N,sunDirection),max(0.,dot(N,H)),clamp(dot(N,V),0.,1.),rim,.54,0.,0.);
      rgb*=.819+.181*daylight;
    }
    // Soft aerial perspective keeps the distant blocks behind the street.
    rgb = mix(rgb,vec3(.83,.91,.93),smoothstep(17.,54.,distanceZ)*.82);
    gl_FragColor=vec4(rgb,1.);
  }`;

export class DistrictRenderer {
  constructor(canvas) {
    const gl=this.gl=canvas.getContext('webgl',{antialias:true,alpha:true,stencil:true,powerPreference:'high-performance'});
    if (!gl) throw Error('WebGL unavailable');
    this.painter=new Painter(gl);
    this.scene=program(gl,sceneVertex,sceneFragment);
    this.depth=program(gl,shadowVertex,shadowFragment);
    if (gl.getContextAttributes().stencil) {
      this.cast=program(gl,castVertex,castFragment);
      this.pose={};
      for (const name of ['eye','right','up','forward','focal']) this.pose[name]=gl.getUniformLocation(this.cast,name);
    }
    this.u={};
    for (const name of ['eye','right','up','forward','focal','texel','ceiling']) this.u[name]=gl.getUniformLocation(this.scene,name);
    this.size=Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE),gl.getParameter(gl.MAX_RENDERBUFFER_SIZE),
      matchMedia('(pointer: coarse)').matches ? 1024 : 2048);
    this.frame=gl.createFramebuffer();
    this.texture=gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D,this.texture);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,this.size,this.size,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    for (const param of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D,param,gl.NEAREST);
    for (const param of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D,param,gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER,this.frame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,this.texture,0);
    const depthBuffer=gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER,depthBuffer);
    gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,this.size,this.size);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depthBuffer);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE) throw Error('Cannot prepare shade');
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
    this.staticBuffer=gl.createBuffer(); this.stream=gl.createBuffer();
    this.moving=new Mesh();
  }
  bind(buffer, lightPass=false) {
    const gl=this.gl;
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    for (let i=0;i<3;i++) {
      if (i && lightPass) gl.disableVertexAttribArray(i);
      else {
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,i*12);
      }
    }
  }
  setTown({mesh,parts}) {
    this.parts=parts;
    const gl=this.gl;
    gl.bindBuffer(gl.ARRAY_BUFFER,this.staticBuffer);
    gl.bufferData(gl.ARRAY_BUFFER,mesh.litBuffer,gl.STATIC_DRAW);
    this.sunlight();
  }
  sunlight() {
    const gl=this.gl;
    gl.bindTexture(gl.TEXTURE_2D,null);
    gl.bindFramebuffer(gl.FRAMEBUFFER,this.frame);
    gl.viewport(0,0,this.size,this.size);
    gl.clearColor(1,1,1,1); gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.useProgram(this.depth);
    this.bind(this.staticBuffer,true);
    for (const p of this.parts) if (!p.hidden?.()) gl.drawArrays(gl.TRIANGLES,p.start,p.count);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    gl.bindTexture(gl.TEXTURE_2D,this.texture);
  }
  draw(cam, player) {
    const {gl,u}=this;
    gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight);
    gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT);
    gl.useProgram(this.scene);
    for (const key of ['eye','right','up','forward']) gl.uniform3fv(u[key],cam[key]);
    gl.uniform2f(u.focal,cam.focal*2/cam.width,cam.focal*2/cam.height);
    gl.uniform1f(u.texel,1/this.size);
    this.bind(this.staticBuffer);
    for (const p of this.parts) {
      if (p.hidden?.()) continue;
      gl.uniform1f(u.ceiling,p.bounds && cam.obstructs(p.bounds,player) ? .66 : 100);
      gl.drawArrays(gl.TRIANGLES,p.start,p.count);
    }
    gl.uniform1f(u.ceiling,100);
    this.bind(this.stream);
    gl.bufferData(gl.ARRAY_BUFFER,this.moving.litBuffer,gl.STREAM_DRAW);
    if (this.cast) {
      gl.useProgram(this.cast);
      for (const key of ['eye','right','up','forward']) gl.uniform3fv(this.pose[key],cam[key]);
      gl.uniform2f(this.pose.focal,cam.focal*2/cam.width,cam.focal*2/cam.height);
      gl.enable(gl.STENCIL_TEST);
      gl.stencilFunc(gl.EQUAL,0,255);
      gl.stencilOp(gl.KEEP,gl.KEEP,gl.INCR);
      gl.depthMask(false);
      gl.enable(gl.BLEND);
      gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
      gl.drawArrays(gl.TRIANGLES,this.moving.firstActor,this.moving.actorCount);
      gl.disable(gl.BLEND);
      gl.depthMask(true);
      gl.disable(gl.STENCIL_TEST);
      gl.useProgram(this.scene);
    }
    const {firstActor,actorCount,count}=this.moving;
    gl.drawArrays(gl.TRIANGLES,0,firstActor);
    this.painter.draw(cam,firstActor,actorCount,Math.min(1.8,.74+6/cam.zoom));
    gl.useProgram(this.scene);
    gl.drawArrays(gl.TRIANGLES,firstActor+actorCount,count-firstActor-actorCount);
  }
}
