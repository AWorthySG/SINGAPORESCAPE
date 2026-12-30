import { bindRelief, reliefFragment } from './relief.js';
import { finishFragment, finishVertex } from './finishLight.js';
import { sightFragment, sightUniforms } from './sight.js';
// Hand-painted lighting for the pose viewer, the district and the adventure.
// Keep the lit colours in sRGB like the inventory illustrations. A cool
// underside, warm key, narrow cinched edge and a second soft bounce give the
// little figures volume without washing out their expressions in the shade.
export function program(gl, vs, fs, attributes=['position','normal','colour']) {
  const p=gl.createProgram();
  for (const [stage,source] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]) {
    const shader=gl.createShader(stage);
    gl.shaderSource(shader,source); gl.compileShader(shader);
    if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(p,shader); gl.deleteShader(shader);
  }
  attributes.forEach((name,i)=>gl.bindAttribLocation(p,i,name));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
  return p;
}

export function uniforms(gl,p,names) {
  return Object.fromEntries(names.split(' ').map(k=>[k,gl.getUniformLocation(p,k)]));
}

export function viewpoint(gl,u,cam) {
  for (const key of ['eye','right','up','forward']) gl.uniform3fv(u[key],cam[key]);
  gl.uniform2f(u.focal,cam.focal*2/cam.width,cam.focal*2/cam.height);
}

export function bindMesh(gl,buffer) {
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  for (let i=0;i<3;i++) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,i*12);
  }
}

// The third component is the local gust at the plant. A two-component
// constant supplied by a rigid actor has a zero there by WebGL convention.
// Use the same displacement in the sun atlas so shadows follow the leaves.
export const placeInWorld=`
  attribute vec4 turn, origin;
  attribute vec4 stepX, stepY, stepZ;
  vec3 posed(vec3 p) {
    // XYZ origins default to a fourth component of one. Only a walking
    // instance carries a cyclic phase in the interval [2,6).
    if (origin.w>=2.) {
      vec4 d=abs(vec4(2.,3.,4.,5.)-origin.w);
      vec4 mixSteps=max(vec4(0.),vec4(1.)-min(d,4.-d))*.5;
      p+=vec3(dot(stepX,mixSteps),dot(stepY,mixSteps),dot(stepZ,mixSteps));
    }
    vec3 q=vec3(turn.x*p.x+turn.y*p.z,length(turn.xy)*p.y,-turn.y*p.x+turn.x*p.z);
    q.xz+=vec2(.929,.369)*turn.z*max(q.y-.064,0.);
    return q+origin.xyz;
  }
`;
const vertex=(sun,detail)=>`
  attribute vec3 position, normal;
  attribute vec4 colour;
  ${placeInWorld}
  uniform vec3 eye, right, up, forward;
  ${sun?.vertex||''}
  ${sun?'varying mediump float cut;':''}
  uniform float parallelView;
  uniform vec2 focal, outline;
  varying mediump vec3 paint, n, view;
  ${detail?'varying highp vec3 reliefPoint;':''}
  ${finishVertex}
  void main() {
    vec3 p=posed(position)-eye;
    ${sun?'sunlight=sunUV(p+eye); cut=turn.w-1.;':''}
    float d=dot(p,forward);
    vec3 nrm=vec3(turn.x*normal.x+turn.y*normal.z,length(turn.xy)*normal.y,
      -turn.y*normal.x+turn.x*normal.z);
    nrm.y-=dot(nrm.xz,vec2(.929,.369))*turn.z;
    vec3 N=nrm*inversesqrt(max(dot(nrm,nrm),1.e-16));
    vec2 edge=vec2(dot(N,right),dot(N,up));
    vec2 xy=focal*vec2(dot(p,right),dot(p,up));
    n=N; unpackPaint(); view=-p;
    if(abs(grain.z-112.)<.5)edge*=.14;
    gl_Position=vec4(xy+edge*outline*d,d*1.002-.19,d);
    ${detail?'reliefPoint=p;':''}
    if (parallelView>0.5) {
      // The match board uses parallel projection. A round's ground contact
      // must stay under the same pointer at every depth on the court.
      gl_Position=vec4(xy+edge*outline,d/64.,1.);
      view=-forward;
    }
  }`;
const fragment=(sun,detail)=>`
  ${detail?'#extension GL_OES_standard_derivatives : enable':''}
  precision ${detail?'highp':'mediump'} float;
  uniform vec4 keyLight;
  uniform vec2 climate;
  varying mediump vec3 paint, n, view;
  ${finishFragment}
  ${detail?'uniform float smoothOnly;'+reliefFragment:''}
  uniform float ink;
  uniform vec3 tint;
  ${sun?.fragment||''}
  ${sun?'varying mediump float cut;'+sightFragment:''}
  ${sun?'uniform vec3 mist; uniform float haze,clipFloor;':''}
  void main() {
    // Ink is uniform for the whole draw. The silhouette needs the same
    // clipping rules, but no texture gradients, relief or lighting.
    if (ink>0.5) {
      ${sun?'if(sunlight.z<clipFloor) discard; reveal(cut);':''}
      vec3 pen=vec3(.105,.091,.168);
      ${sun?'pen=throughAir(pen,mist,haze);':''}
      gl_FragColor=vec4(pen,1.);
      return;
    }
    vec3 N=n*inversesqrt(max(dot(n,n),.00001)), V=normalize(view);
    if (dot(N,V)<0.) N=-N;
    float cavity=1.,roughness=.54;
    // Projected size of a thread in this view. Measure the original
    // coordinates before any discard or branching on a material. The
    // broad colour and silhouette still work on small, moving actors.
    ${detail?`vec2 pixel=fwidth(grain.xy);
    float px=max(pixel.x,pixel.y);
    float fine=(1.-smoothstep(.0024,.0105,px))*(1.-smoothOnly);
    float resolved=(1.-smoothstep(.009,.028,px))*(1.-smoothOnly);`
      :'float fine=0.,resolved=0.;'}
    vec3 shape=N;
    ${detail?'if(smoothOnly<.5)N=reliefNormal(N,cavity,roughness);':''}
    ${sun?'if(sunlight.z<clipFloor) discard; reveal(cut);':''}
    float key=dot(N,keyLight.xyz);
    // The portraits have an inked seam at a turned cheek or overlapping
    // petal. Bake the soft transition into the normal response, including
    // instanced animals and plants that have no second silhouette pass.
    float light=.41*smoothstep(-.185,.186,key)+.59*max(0.,key);
    float facing=clamp(dot(shape,V),0.,1.);
    vec3 H=keyLight.xyz+V;
    H*=inversesqrt(max(dot(H,H),.001));
    float spec=clamp(dot(N,H),0.,1.);
    float rim=pow(1.-facing,3.);
    vec3 colour;
    if(grain.z>.5) {
      colour=portraitLight(N,V,key,spec,facing,rim,roughness,fine,resolved)*cavity;
    } else {
    // Buildings and landscape retain the district's illustrated lighting.
    float gold=smoothstep(.15,.44,paint.r-paint.b)*smoothstep(.41,.64,paint.g);
    float steel=smoothstep(.021,.093,paint.b-paint.r)*smoothstep(.441,.763,paint.r);
    float metal=max(gold,steel);
    float gloss=pow(spec,26.+29.*metal)*(.51+.79*metal);
    vec3 fill=vec3(.665,.681,.789)+.101*max(0.,N.y);
    colour=paint*(fill+vec3(.451,.401,.243)*light);
    colour+=vec3(.042,.031,.018)*smoothstep(.775,.93,key);
    colour+=paint*vec3(.129,.068,.024)*max(0.,-N.y);
    float back=smoothstep(.08,.94,dot(N,vec3(.604,.488,-.63)));
    colour+=vec3(.172,.155,.12)*gloss+.17*rim*max(key,0.);
    colour+=vec3(.142,.19,.207)*(1.-facing)*back;
    }
    // Curve the upper values towards paper white instead of clipping
    // warm cream cloth, gold thread and direct sun to the same white.
    vec3 peak=max(colour-.891,vec3(0.));
    vec3 span=vec3(.162,.151,.139);
    colour=min(colour,vec3(.891))+span*peak/(peak+span);
    float contour=grain.z>.5?.186*rim+.164*(1.-smoothstep(.02,.243,facing)):
      .44*rim+.34*(1.-smoothstep(.067,.39,facing));
    if(grain.z>95.5)contour+=.121*(1.-smoothstep(.04,.253,facing));
    else if(grain.z>63.5){
      float shell=step(abs(grain.z-65.),.5)+step(abs(grain.z-79.),.5);
      contour+=mix(.117,.32,shell)*(1.-smoothstep(.012,.237,facing));
    }
    colour=mix(colour,vec3(.111,.075,.169),contour);
    vec3 lit=colour*tint;
    ${sun?`
      float shade=shadeAt(.00085+.0021*(1.-max(key,0.)));
      lit*=1.-shade*vec3(.274,.232,.158);
      vec3 nearby=lanternLight();
      lit+=nearby*(.134+.64*paint)*(.87+.16*max(0.,N.y));
      // Luminous parts are behind the glass or mounted on the sign. Lift
      // those surfaces after the daylight shadows but before the haze, so
      // the same windows and headlights appear in the water reflection.
      if(grain.z>31.5&&grain.z<63.5&&abs(grain.z-60.)>=.5){
        float power=smoothstep(.078,.53,climate.y+.143*climate.x);
        float tag=floor(grain.z+.5);
        if(tag==50.){
          vec2 room=grain.xy+clamp(V.xy,vec2(-.56),vec2(.56))*.043;
          float blind=smoothstep(.12,.27,abs(fract(room.y*9.83)-.5));
          float post=smoothstep(.023,.068,abs(fract(room.x*3.19)-.5));
          vec3 interior=vec3(1.,.646,.284)*(.801+.124*blind)*(.826+.174*post);
          lit=mix(lit,interior+.178*lit,power*(.378+.397*facing));
        }else if(tag==34.){
          float centre=smoothstep(.05,.89,facing);
          vec3 silk=paint*vec3(1.17,1.04,.851)+centre*vec3(.253,.179,.042);
          lit=mix(lit,max(lit,silk),power);
        }else{
          vec3 source=tag==47.?paint*1.089:tag==42.?vec3(1.,.953,.819):vec3(.751,.936,1.);
          lit=mix(lit,max(lit,source),power*.946);
        }
      }
    `:''}
    // Flames keep their own temperature in shadow and in the gallery.
    if(abs(grain.z-60.)<.5)lit=mix(lit,paint,.91);
    ${sun?'lit=throughAir(lit,mist,haze);':''}
    gl_FragColor=vec4(lit,1.);
  }`;

// Stamp visible fragments, then inflate the silhouette into untouched pixels.
// Internal details (fingers, eyes, seams) never receive a second black border.
// Only bit 1 is borrowed, leaving bit 0 for the moving ground shadows.
export class Painter {
  constructor(gl,sun=null,relief=true) {
    this.gl=gl; this.sun=sun;
    const compile=detail=>program(gl,vertex(sun,detail),fragment(sun,detail),
      ['position','normal','colour','origin','turn','stepX','stepY','stepZ']);
    // Relief is optional on WebGL 1. Keep a derivative-free painter for
    // older GPUs and drivers with small per-fragment instruction budgets.
    if(relief&&gl.getExtension('OES_standard_derivatives')&&gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT)?.precision){
      try{this.p=compile(true);}catch{ /* use the lightweight pass below */ }
    }
    this.p??=compile(false);
    this.stencil=gl.getContextAttributes().stencil;
    this.u=uniforms(gl,this.p,'eye right up forward focal outline ink tint parallelView keyLight climate craft smoothOnly sunGrid sunSlope canopy softness mist haze clipFloor lamps lampGrid leadWindow otherWindow');
  }
  begin(cam,tint) {
    const {gl,u}=this;
    gl.useProgram(this.p);
    viewpoint(gl,u,cam);
    gl.uniform3fv(u.tint,tint);
    bindRelief(gl,u);
    // Skip the fine normal map for the lower-resolution mirror and as
    // soon as adaptive quality steps down, even during an existing scene.
    // A uniform branch keeps the derivative calculation coherent.
    gl.uniform1f(u.smoothOnly,this.sun?.detail===false||cam.reflectionPlane!=null?1:0);
    const sky=this.sun?.light;
    if(sky){
      const [x,y,z]=sky.sunRay;
      const blend=Math.min(1,y*3.2);
      const a=x*blend,b=y*blend+1-blend,c=z*blend;
      const k=1/Math.hypot(a,b,c);
      gl.uniform4f(u.keyLight,a*k,b*k,c*k,sky.direct);
      gl.uniform2f(u.climate,sky.wet,sky.night);
    }else{
      gl.uniform4f(u.keyLight,-.50,.8124,.30,1);
      gl.uniform2f(u.climate,0,0);
    }
    gl.uniform1f(u.parallelView,cam.parallelView?1:0);
    gl.uniform2f(u.outline,0,0);
    gl.uniform1f(u.ink,0);
    if(this.sun){
      this.sun.bind(u,cam);
      sightUniforms(gl,u,cam);
      gl.uniform3fv(u.mist,cam.mist||[1,1,1]);
      gl.uniform1f(u.clipFloor,cam.reflectionPlane==null?-32:(cam.reflectionPlane+2.001)*.05);
      gl.uniform1f(u.haze,cam.parallelView?90:cam.distance*.88);
    }
  }
  draw(cam,start,count,width=1.3,tint=[1,1,1]) {
    if (!count) return;
    this.begin(cam,tint);
    this.instance(cam,start,count,width);
  }
  instance(cam,start,count,width,x=0,y=0,z=0,yaw=0,scale=1,cut=0) {
    const {gl,u}=this;
    gl.vertexAttrib3f(3,x,y,z);
    gl.vertexAttrib4f(4,Math.cos(yaw)*scale,Math.sin(yaw)*scale,0,1+cut);
    const border=this.stencil && width>0;
    if (border) {
      gl.enable(gl.STENCIL_TEST);
      gl.stencilMask(2);
      gl.stencilFunc(gl.ALWAYS,2,2);
      gl.stencilOp(gl.KEEP,gl.KEEP,gl.REPLACE);
    }
    gl.drawArrays(gl.TRIANGLES,start,count);
    if (!border) return;
    gl.stencilFunc(gl.EQUAL,0,2);
    gl.stencilOp(gl.KEEP,gl.KEEP,gl.KEEP);
    gl.uniform2f(u.outline,2*width/cam.width,2*width/cam.height);
    gl.uniform1f(u.ink,1);
    gl.depthMask(false);
    gl.drawArrays(gl.TRIANGLES,start,count);
    gl.depthMask(true);
    gl.stencilMask(255);
    gl.disable(gl.STENCIL_TEST);
    gl.uniform2f(u.outline,0,0);
    gl.uniform1f(u.ink,0);
  }
}
