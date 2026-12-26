import { program, uniforms, viewpoint, bindMesh } from '../preview-3d/paint.js';

// The same layout as Mesh, with UV and a per-vertex water weight in place
// of the surface normal. Geometry is kept in island coordinates.
const vertex=`
  attribute vec3 position,normal,colour;
  uniform vec3 eye,right,forward,up;
  uniform vec2 focal;
  varying mediump vec3 uv, paint;
  varying mediump float depth;
  varying highp vec2 world;
  void main() {
    vec3 p=position-eye;
    float d=dot(p,forward);
    gl_Position=vec4(focal*vec2(dot(p,right),dot(p,up)),d*1.002-.19,d);
    uv=normal;
    paint=colour;
    world=position.xz;
    depth=d;
  }`;
const fragment=`
  precision highp float;
  uniform sampler2D page;
  uniform vec3 tint,mist;
  uniform float clock,haze;
  varying mediump vec3 uv,paint;
  varying mediump float depth;
  varying highp vec2 world;
  void main() {
    vec4 tex=texture2D(page,uv.xy);
    if (tex.a<.36) discard;
    vec3 col=tex.rgb*paint;
    float water=uv.z;
    if (water>0.) {
      float a=sin(world.y*8.+clock*1.17+sin(world.x*1.62+clock*.54));
      float b=cos(world.y*13.-clock*1.45-sin(world.x*2.8));
      float glint=smoothstep(1.46,1.89,a+b);
      col+=water*(glint*vec3(.19,.21,.18)+vec3(.013,.032,.048)*a);
    }
    vec3 lit=col*tint;
    float fog=smoothstep(haze+.5,haze+25.,depth);
    gl_FragColor=vec4(mix(lit,mist,fog*.93),1.);
  }`;

export class Surfaces {
  constructor(gl) {
    this.gl=gl;
    this.p=program(gl,vertex,fragment);
    this.u=uniforms(gl,this.p,'eye right up forward focal page clock tint mist haze');
    this.stream=gl.createBuffer();
  }
  start(view,light) {
    const {gl,u}=this;
    gl.useProgram(this.p);
    viewpoint(gl,u,view);
    gl.uniform1i(u.page,0);
    gl.uniform1f(u.clock,light.clock);
    gl.uniform1f(u.haze,view.zoom*.88);
    gl.uniform3fv(u.tint,light.tint);
    gl.uniform3fv(u.mist,light.mist);
  }
  page(canvas,existing=null,mipmap=true) {
    const gl=this.gl;
    const tex=existing||gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D,tex);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mipmap?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,canvas);
    if (mipmap) gl.generateMipmap(gl.TEXTURE_2D);
    return tex;
  }
  draw(buffer,tex,count) {
    const gl=this.gl;
    gl.bindTexture(gl.TEXTURE_2D,tex);
    bindMesh(gl,buffer);
    gl.drawArrays(gl.TRIANGLES,0,count);
  }
  moving(mesh,page) {
    if (!mesh.count) return;
    const gl=this.gl;
    gl.bindBuffer(gl.ARRAY_BUFFER,this.stream);
    gl.bufferData(gl.ARRAY_BUFFER,mesh.buffer,gl.STREAM_DRAW);
    this.draw(this.stream,page,mesh.count);
  }
}

export function texturedFace(mesh,a,b,c,d,u0,v0,u1,v1,c0=0xffffff,c1=c0,water=0) {
  const corner=(p,u,v,tint)=>mesh.vertex(p[0],p[1],p[2],u,v,water,tint);
  corner(a,u0,v0,c0); corner(b,u1,v0,c0); corner(c,u1,v1,c1);
  corner(a,u0,v0,c0); corner(c,u1,v1,c1); corner(d,u0,v1,c1);
}
