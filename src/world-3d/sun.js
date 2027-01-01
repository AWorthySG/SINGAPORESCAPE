// A camera-relative sun atlas. Project along the same light vector used
// by the figure painter. A texel records the highest point along its ray,
// so trees can shade a staircase or a boat on a different water level.
import { Lanterns } from './lanterns.js';
import { daylight } from './daylight.js';
import { program, uniforms, bindMesh, placeInWorld } from '../preview-3d/paint.js';

export const sampleVertex=`
  uniform vec3 sunGrid;
  uniform mediump vec2 sunSlope;
  varying mediump vec3 sunlight;
  vec3 sunUV(vec3 world) {
    vec2 floorAt=world.xz-sunGrid.xy+sunSlope*world.y;
    return vec3(floorAt*sunGrid.z+.5,(world.y+2.)*.05);
  }
`;
export const sampleFragment=`
  uniform sampler2D canopy,lamps;
  uniform float lampGrid;
  uniform vec3 softness;
  uniform mediump vec2 sunSlope;
  varying mediump vec3 sunlight;
  vec3 lanternLight() {
    if(lampGrid<=0.)return vec3(0.);
    float y=sunlight.z*20.-2.;
    vec2 p=sunlight.xy-sunSlope*y*lampGrid;
    float rim=max(abs(p.x-.5),abs(p.y-.5));
    if(rim>.493)return vec3(0.);
    vec4 s=texture2D(lamps,p);
    float scale=max(.029,max(max(s.r,s.g),s.b));
    float diff=s.a*5./scale-.15-y;
    return s.rgb*(1.-smoothstep(.392,.493,rim))/(1.+diff*diff*.42);
  }
  float gapAt(vec2 sampleAt,float height) {
    vec2 high=texture2D(canopy,sampleAt).rg;
    return dot(high,vec2(1.,.00392157))-height;
  }
  float blocked(vec2 sampleAt,float height) {
    return smoothstep(.0004,.00196,gapAt(sampleAt,height));
  }
  float shadeAt(float bias) {
    if(softness.y<=0.) return 0.;
    vec2 uv=sunlight.xy;
    float edge=max(abs(uv.x-.5),abs(uv.y-.5));
    if(edge>.496) return 0.;
    float h=sunlight.z+bias;
    // Use the local blocker height. A roof high above the pavement gets
    // a softer penumbra than a boot in contact with it. Keep the small
    // atlas at four taps and avoid temporal noise on the camera orbit.
    vec2 tx=vec2(softness.x,.39*softness.x);
    vec2 ty=vec2(-tx.y,tx.x);
    float shade=blocked(uv+tx,h)+blocked(uv-tx,h)+blocked(uv+ty,h)+blocked(uv-ty,h);
    shade*=.25;
    if(softness.z>0.){
      float gap=gapAt(uv,h);
      float spread=softness.z*mix(.61,2.52,smoothstep(.002,.119,gap+.038*shade));
      vec2 a=(tx+ty)*spread;
      vec2 b=(tx-ty)*spread;
      float outer=blocked(uv+a,h)+blocked(uv-a,h)+blocked(uv+b,h)+blocked(uv-b,h);
      shade=.49*shade+.10*smoothstep(.0004,.00196,gap)+.1025*outer;
    }
    return shade*softness.y*(1.-smoothstep(.374,.496,edge));
  }
`;
const vertex=`
  attribute vec3 position;
  ${placeInWorld}
  ${sampleVertex}
  void main() {
    vec3 pos=posed(position);
    sunlight=sunUV(pos);
    gl_Position=vec4(sunlight.xy*2.-1.,1.-2.*sunlight.z,1.);
  }`;
const fragment=`
  precision mediump float;
  void main(){
    float h=(1.-gl_FragCoord.z)*255.;
    gl_FragColor=vec4(floor(h)/255.,fract(h),0.,1.);
  }`;

// The map uses a colour attachment instead of requiring depth textures.
// ECO and reduced effects keep the soft contact shadows on their own.
export class Sun {
  constructor(gl) {
    this.gl=gl;
    // A duel may ask for the world painter before the first field frame.
    this.light=daylight(.5,1,0,0);
    this.lanterns=new Lanterns(gl);
    this.vertex=sampleVertex; this.fragment=sampleFragment;
    this.p=program(gl,vertex,fragment,['position','normal','colour','origin','turn','stepX','stepY','stepZ']);
    this.u=uniforms(gl,this.p,'sunGrid sunSlope');
    this.tex=gl.createTexture();
    this.grid=[0,0,0];
    gl.bindTexture(gl.TEXTURE_2D,this.tex);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    for(const x of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])
      gl.texParameteri(gl.TEXTURE_2D,x,gl.NEAREST);
    for(const x of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D,x,gl.CLAMP_TO_EDGE);
    gl.bindTexture(gl.TEXTURE_2D,null);
  }
  init(compact) {
    const gl=this.gl;
    const n=this.size=Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE),gl.getParameter(gl.MAX_RENDERBUFFER_SIZE),compact?768:1536);
    this.map=gl.createFramebuffer();
    if(!this.map){this.failed=true;return;}
    gl.bindTexture(gl.TEXTURE_2D,this.tex);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,n,n,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    gl.bindTexture(gl.TEXTURE_2D,null);
    gl.bindFramebuffer(gl.FRAMEBUFFER,this.map);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,this.tex,0);
    const depth=gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER,depth);
    gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,n,n);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);
    this.failed=gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE;
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  }
  cast(scene) {
    const {gl,view,stream,figures,game,instances,canvas}=scene;
    this.amount=0;
    this.light=scene.light;
    this.soft=!scene.crowd&&!scene.small&&!(game.autoRenderStep>=1);
    this.detail=!game.lowFx&&!game.desktopEco&&!game.fxTrim&&!(game.autoRenderStep>=2);
    // Keep the cheap ground shadows and local lights even without the
    // second geometry pass for the directional shadow map.
    if(game.lowFx||game.desktopEco||game.fxTrim)return;
    if(!(scene.crowd>1)&&!this.map&&!this.failed&&this.light.direct>.025)this.init(scene.small);
    // Snap to the atlas, independent of view rotation, to avoid visible
    // crawling along window sills and fingers as the camera follows.
    const span=Math.min(46,Math.ceil(view.distance*1.15+4)*2);
    const step=span/(this.size||768);
    this.grid=[Math.round(view.x/step)*step,Math.round(view.z/step)*step,1/span];
    this.lanterns.paint(scene,this.grid);
    if(scene.crowd>1||this.failed||this.light.direct<=.025||this.light.moon&&scene.small)return;
    this.amount=this.light.direct;
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D,null);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindFramebuffer(gl.FRAMEBUFFER,this.map);
    gl.viewport(0,0,this.size,this.size);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.useProgram(this.p);
    gl.uniform3fv(this.u.sunGrid,this.grid);
    gl.uniform2fv(this.u.sunSlope,this.light.slope);
    instances.render(true,this);
    if(figures.count) {
      bindMesh(gl,stream);
      gl.vertexAttrib3f(3,0,0,0);
      gl.vertexAttrib2f(4,1,0);
      gl.drawArrays(gl.TRIANGLES,0,figures.count);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    gl.viewport(0,0,canvas.width,canvas.height);
  }
  bind(u,view) {
    const gl=this.gl;
    this.lanterns.bind(u,view);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D,this.tex);
    gl.uniform1i(u.canopy,1);
    gl.uniform3f(u.softness,.74/(this.size||1),view.parallelView?0:this.amount||0,
      this.soft&&view.reflectionPlane==null?1+this.light.wet*.42:0);
    gl.uniform2fv(u.sunSlope,this.light.slope);
    gl.uniform3fv(u.sunGrid,this.grid);
    gl.activeTexture(gl.TEXTURE0);
  }
}
