import { sampleVertex, sampleFragment } from './sun.js';
import { program, uniforms, viewpoint, bindMesh } from '../preview-3d/paint.js';

// The same layout as Mesh, with UV and a per-vertex water weight in place
// of the surface normal. Geometry is kept in island coordinates.
const vertex=`
  attribute vec3 position,normal,colour;
  ${sampleVertex}
  uniform vec3 eye,right,forward,up;
  uniform vec2 focal;
  varying mediump vec3 uv, paint;
  varying mediump float depth, skim;
  varying highp vec2 world;
  void main() {
    vec3 p=position-eye;
    float d=dot(p,forward);
    gl_Position=vec4(focal*vec2(dot(p,right),dot(p,up)),d*1.002-.19,d);
    sunlight=sunUV(position);
    uv=normal;
    paint=colour;
    world=position.xz;
    skim=1.-clamp(-normalize(p).y,0.,1.);
    depth=d;
  }`;
const fragment=`
  precision highp float;
  ${sampleFragment}
  uniform sampler2D page;
  uniform vec3 tint,mist;
  uniform float clock,haze,wet;
  varying mediump vec3 uv,paint;
  varying mediump float depth, skim;
  varying highp vec2 world;
  void main() {
    vec4 tex=texture2D(page,uv.xy);
    if (tex.a<.36) discard;
    vec3 col=tex.rgb*paint;
    float water=uv.z;
    if (water>0.) {
      float a=sin(world.y*8.+clock*1.17+sin(world.x*1.62+clock*.54));
      float b=cos(world.y*13.-clock*1.45-sin(world.x*2.8));
      float shore=clamp(water-1.,0.,1.);
      float glint=smoothstep(1.46,1.89,a+b);
      float tide=.071*sin(clock*2.1+world.x*1.4+world.y*2.7)+.039*b;
      float foam=smoothstep(.745,.808,shore+tide)*(1.-smoothstep(.84,.921,shore+tide));
      float edge=smoothstep(.882,.988,shore+.049*a);
      col=mix(col,mist,skim*skim*.464);
      col+=glint*vec3(.19,.21,.18)+vec3(.013,.032,.048)*a;
      col=mix(col,vec3(.32,.812,.773),shore*.374);
      col=mix(col,vec3(.882,.994,.938),.382*edge+.371*foam*(.75+.25*a));
    }
    if(wet>.02&&water==0.){
      // Thin, broken reflections on rainy paving.
      float gleam=.5+.5*sin(world.y*18.+sin(world.x*6.3)+clock*.634);
      col=mix(col,mist,.19*wet*skim*(.352+gleam));
    }
    vec3 lit=col*tint;
    lit*=1.-shadeAt(.0008)*vec3(.278,.231,.147);
    float fog=smoothstep(haze+.5,haze+25.,depth);
    gl_FragColor=vec4(mix(lit,mist,fog*.93),1.);
  }`;

export class Surfaces {
  constructor(gl,sun) {
    this.gl=gl; this.sun=sun;
    // Older mobile WebGL 1 drivers only support mediump for fragments.
    const highp=gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT)?.precision;
    const shader=s=>highp?s:s.replaceAll('highp','mediump');
    this.p=program(gl,shader(vertex),shader(fragment));
    this.u=uniforms(gl,this.p,'eye right up forward focal page clock tint mist haze wet sunGrid canopy softness');
    this.stream=gl.createBuffer();
  }
  start(view,light) {
    const {gl,u}=this;
    gl.useProgram(this.p);
    viewpoint(gl,u,view);
    this.sun.bind(u,view);
    gl.uniform1i(u.page,0);
    gl.uniform1f(u.clock,light.clock%12000);
    gl.uniform1f(u.wet,light.wet);
    gl.uniform1f(u.haze,view.distance*.88);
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
