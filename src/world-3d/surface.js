import { sightFragment, sightUniforms } from '../preview-3d/sight.js';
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
  varying mediump vec3 incident;
  void main() {
    vec3 p=position-eye;
    incident=p;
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
  ${sightFragment}
  uniform sampler2D page;
  uniform vec3 tint,mist;
  uniform float clock,haze,wet;
  varying mediump vec3 uv,paint;
  varying mediump float depth, skim;
  varying highp vec2 world;
  uniform sampler2D mirror;
  uniform mediump vec3 reflectMap;
  uniform mediump vec4 sunRay;
  varying mediump vec3 incident;

  // The target has transparent sky and premultiplied foreground coverage.
  // Project using actual framebuffer pixels, including on high-DPI screens.
  vec3 imageOf(vec2 ripple) {
    vec3 sky=mix(mist,tint*vec3(.357,.689,.828),.617*(1.-skim));
    if(reflectMap.z<=0.)return sky;
    vec2 q=gl_FragCoord.xy*reflectMap.xy;
    vec4 reflected=texture2D(mirror,clamp(q+ripple,vec2(.002),vec2(.998)));
    return reflected.rgb+sky*(1.-reflected.a);
  }
  float highlight(vec2 wave) {
    vec3 normal=normalize(vec3(wave.x,1.,wave.y));
    float light=clamp(dot(reflect(normalize(incident),normal),sunRay.xyz),0.,1.);
    float glow=light*light;
    glow*=glow; glow*=glow; glow*=glow;
    return (.36*glow+.64*glow*glow*glow*glow)*sunRay.w;
  }
  void main() {
    vec4 tex=texture2D(page,uv.xy);
    if (tex.a<.36) discard;
    if(uv.z< -1.5)reveal(-uv.z-1.);
    vec3 lit=tex.rgb*paint*tint;
    float water=uv.z;
    float detail=1.-smoothstep(10.,36.,depth);
    float shadow=shadeAt(.0008);
    if (water>0.) {
      float a=sin(world.y*8.+clock*1.17+sin(world.x*1.62+clock*.54));
      float b=cos(world.y*13.-clock*1.45-sin(world.x*2.8));
      float c=sin(world.x*6.+world.y*2.3+clock*.99);
      float shore=clamp(water-1.,0.,1.);
      float sparkle=smoothstep(1.48,1.91,a+b);
      float tide=.071*sin(clock*2.1+world.x*1.4+world.y*2.7)+.039*b;
      float foam=smoothstep(.745,.808,shore+tide)*(1.-smoothstep(.84,.921,shore+tide));
      float edge=smoothstep(.882,.988,shore+.049*a);
      vec2 wave=vec2(.61*c+.39*b,.68*a+.32*b)*(.43+.57*detail);
      float fresnel=.217+.468*skim*skim;
      vec3 env=imageOf(wave*vec2(.006,.013));
      // Warm shafts travel independently of the foam at the shoreline.
      float caustic=1.-smoothstep(.018,.173,abs(c-.4*a+.35*b));
      lit+=tint*(vec3(.012,.035,.046)*a+vec3(.041,.071,.058)*caustic*shore*detail);
      lit=mix(lit,vec3(.31,.81,.74)*tint,shore*.331);
      lit=mix(lit,env,fresnel*(1.-shore*.169));
      lit+=vec3(1.,.929,.761)*(.136*sparkle*detail+.423*highlight(wave*.115))*(1.-wet*.783);
      lit=mix(lit,vec3(.882,.994,.938)*tint,.382*edge+.371*foam*(.75+.25*a));
    } else if(wet>.02&&water<0.) {
      // Broken puddles. Wood darkens with the rain and compacted paths
      // retain less standing water than the town squares.
      float gain=water< -2.5?.51:water< -1.5?.69:1.;
      float a=sin(world.y*3.17+sin(world.x*1.83));
      float b=cos(world.x*4.81-world.y*.971);
      float c=sin(world.x*16.43+world.y*3.584+clock*2.);
      float pools=smoothstep(.21,1.32,a+b+.112*c+wet*.66);
      vec2 ripple=vec2(.002*a,.0038*c)*detail;
      vec3 env=imageOf(ripple);
      lit*=1.-.128*wet;
      lit=mix(lit,env,wet*gain*(.046+(.188+.346*skim)*pools));
      lit+=.147*wet*gain*skim*pools*vec3(.83,.95,1.)*highlight(ripple*11.);
    }
    lit*=1.-shadow*vec3(.278,.231,.147);
    lit+=lanternLight()*(.255+.71*tex.rgb)*(water > 0. ? .64 : 1.);
    float fog=smoothstep(haze+.5,haze+25.,depth);
    gl_FragColor=vec4(mix(lit,mist,fog*.93),1.);
  }
`;

export class Surfaces {
  constructor(gl,sun,reflection) {
    this.gl=gl; this.sun=sun; this.reflection=reflection;
    // Older mobile WebGL 1 drivers only support mediump for fragments.
    const highp=gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT)?.precision;
    const shader=s=>highp?s:s.replaceAll('highp','mediump');
    this.p=program(gl,shader(vertex),shader(fragment));
    this.u=uniforms(gl,this.p,'eye right up forward focal page clock tint mist haze wet sunGrid canopy softness mirror reflectMap sunRay lamps lampGrid leadWindow otherWindow');
    this.stream=gl.createBuffer();
  }
  start(view,light) {
    const {gl,u}=this;
    gl.useProgram(this.p);
    viewpoint(gl,u,view);
    this.sun.bind(u,view);
    sightUniforms(gl,u,view);
    this.reflection.bind(u);
    gl.uniform4fv(u.sunRay,light.sunRay);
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
