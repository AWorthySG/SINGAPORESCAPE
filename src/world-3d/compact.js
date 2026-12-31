// WebGL 1 path for small devices. Render the same meshes, instanced walk
// cycles, poses, targeting windows and cameras as the full scene. Light
// vertices once instead of compiling the studio materials for every pixel.
import { placeInWorld, program, uniforms, viewpoint } from '../preview-3d/paint.js';
import { sightFragment, sightUniforms } from '../preview-3d/sight.js';

export const LITE_PIXELS = 580000;

const modelVertex = `
  attribute vec3 position, normal;
  attribute vec4 colour;
  ${placeInWorld}
  uniform vec3 eye, right, up, forward, keyLight;
  uniform vec2 focal;
  uniform float parallelView;
  varying mediump vec4 lit;
  void main() {
    vec3 delta=posed(position)-eye;
    float d=dot(delta,forward);
    vec2 xy=focal*vec2(dot(delta,right),dot(delta,up));
    gl_Position=parallelView>.5 ? vec4(xy,d/64.,1.) : vec4(xy,d*1.002-.19,d);
    // Animated figures store the surface coordinates above the RGB
    // fraction. Packed instanced models store ordinary normalised RGB.
    vec3 dye=colour.rgb;
    if(colour.a>=.5)dye-=2.*floor(dye*.5+.0625);
    vec3 n=vec3(turn.x*normal.x+turn.y*normal.z,length(turn.xy)*normal.y,
      turn.x*normal.z-turn.y*normal.x);
    n*=inversesqrt(max(dot(n,n),1.e-16));
    vec3 v=parallelView>.5 ? -forward : -delta*inversesqrt(max(dot(delta,delta),.00001));
    if(dot(n,v)<0.)n=-n;
    float face=clamp(dot(n,v),0.,1.);
    float direct=dot(n,keyLight);
    float sun=.36*smoothstep(-.22,.31,direct)+.64*max(0.,direct);
    vec3 ambient=vec3(.65,.68,.78)+.097*max(0.,n.y)+vec3(.12,.055,.019)*max(0.,-n.y);
    vec3 shade=dye*(ambient+vec3(.41,.363,.236)*sun);
    float edge=1.-face;
    shade*=1.-.24*edge*edge*edge;
    shade+=vec3(.051,.069,.082)*edge*max(0.,-n.x);
    lit=vec4(shade,turn.w-1.);
  }`;
const modelFragment = `
  precision mediump float;
  varying mediump vec4 lit;
  uniform vec3 tint, mist;
  uniform float haze;
  ${sightFragment}
  void main() {
    reveal(lit.w);
    gl_FragColor=vec4(throughAir(lit.rgb*tint,mist,haze),1.);
  }`;

export class CompactPainter {
  constructor(gl) {
    this.gl=gl;
    this.p=program(gl,modelVertex,modelFragment,
      ['position','normal','colour','origin','turn','stepX','stepY','stepZ']);
    this.u=uniforms(gl,this.p,'eye right up forward focal parallelView tint mist haze keyLight leadWindow otherWindow');
  }
  begin(cam,tint) {
    const {gl,u}=this;
    gl.useProgram(this.p);
    viewpoint(gl,u,cam);
    sightUniforms(gl,u,cam);
    gl.uniform1f(u.parallelView,cam.parallelView?1:0);
    gl.uniform3fv(u.tint,tint);
    gl.uniform3fv(u.mist,cam.mist||[1,1,1]);
    gl.uniform1f(u.haze,cam.distance&&cam.mist&&!cam.parallelView ? cam.distance*.88 : 96);
    const ray=cam.mist&&this.light?.sunRay;
    if(ray)gl.uniform3f(u.keyLight,ray[0],ray[1],ray[2]);
    else gl.uniform3f(u.keyLight,-.5,.8124,.3);
  }
  draw(cam,start,count,width,tint=[1,1,1]) {
    if (!count) return;
    this.begin(cam,tint);
    this.instance(cam,start,count,width);
  }
  instance(cam,start,count,width,x=0,y=0,z=0,yaw=0,scale=1,cut=0) {
    const gl=this.gl;
    gl.vertexAttrib3f(3,x,y,z);
    gl.vertexAttrib4f(4,Math.cos(yaw)*scale,Math.sin(yaw)*scale,0,1+cut);
    gl.drawArrays(gl.TRIANGLES,start,count);
  }
}

// No depth texture, derivatives, reflection targets or fragment highp.
// Ground and painted props share a single texture unit.
export const terrainVertex = `
  attribute vec3 position, normal, colour;
  uniform vec3 eye, right, up, forward;
  uniform vec2 focal;
  uniform float clock;
  varying mediump vec3 uv, paint;
  void main() {
    vec3 delta=position-eye;
    float d=dot(delta,forward);
    gl_Position=vec4(focal*vec2(dot(delta,right),dot(delta,up)),d*1.002-.19,d);
    uv=normal;
    paint=colour;
    if(uv.z>0.)paint*=1.+.044*sin(2.68*position.x+3.36*position.z+clock*1.4);
  }`;
export const terrainFragment = `
  precision mediump float;
  varying mediump vec3 uv, paint;
  uniform sampler2D page;
  uniform float illustration, haze;
  uniform vec3 tint, mist;
  ${sightFragment}
  void main() {
    vec4 tex=texture2D(page,uv.xy);
    if(tex.a<.36)discard;
    if(illustration>.5)reveal(-uv.z-1.);
    vec3 dye=tex.rgb;
    if(uv.z>0.) {
      float shore=smoothstep(1.12,2.,uv.z);
      dye=mix(dye,vec3(.34,.8,.76),.34*shore);
      dye+=vec3(.21,.185,.14)*smoothstep(1.77,2.,uv.z);
    }
    gl_FragColor=vec4(throughAir(dye*paint*tint,mist,haze),1.);
  }`;
