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
const vertex=sun=>`
  attribute vec3 position, normal;
  attribute vec4 colour;
  ${placeInWorld}
  uniform vec3 eye, right, up, forward;
  ${sun?.vertex||''}
  ${sun?'varying mediump float cut;':''}
  uniform float parallelView;
  uniform vec2 focal, outline;
  varying mediump vec3 paint, n, view;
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
    gl_Position=vec4(xy+edge*outline*d,d*1.002-.19,d);
    n=N; unpackPaint(); view=-p;
    if (parallelView>0.5) {
      // The match board uses parallel projection. A round's ground contact
      // must stay under the same pointer at every depth on the court.
      gl_Position=vec4(xy+edge*outline,d/64.,1.);
      view=-forward;
    }
  }`;
const fragment=sun=>`
  precision mediump float;
  varying mediump vec3 paint, n, view;
  ${finishFragment}
  uniform float ink;
  uniform vec3 tint;
  ${sun?.fragment||''}
  ${sun?'varying mediump float cut;'+sightFragment:''}
  ${sun?'uniform vec3 mist; uniform float haze,clipFloor;':''}
  void main() {
    ${sun?'if(sunlight.z<clipFloor) discard; reveal(cut);':''}
    if (ink>0.5) { gl_FragColor=vec4(.105,.091,.168,1.); return; }
    vec3 N=normalize(n), V=normalize(view);
    if (dot(N,V)<0.) N=-N;
    float key=dot(N,vec3(-.50,.8124,.30));
    // The portraits have an inked seam at a turned cheek or overlapping
    // petal. Bake the soft transition into the normal response, including
    // instanced animals and plants that have no second silhouette pass.
    float light=.41*smoothstep(-.185,.186,key)+.59*max(0.,key);
    float facing=clamp(dot(N,V),0.,1.);
    vec3 H=vec3(-.5,.8124,.3)+V;
    H*=inversesqrt(max(dot(H,H),.001));
    float spec=max(0.,dot(N,H));
    float rim=pow(1.-facing,3.);
    vec3 colour;
    if(grain.z>.5) {
      colour=portraitLight(N,V,key,spec,facing,rim);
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
    float contour=grain.z>.5?.233*rim+.182*(1.-smoothstep(.035,.24,facing)):
      .44*rim+.34*(1.-smoothstep(.067,.39,facing));
    colour=mix(colour,vec3(.111,.075,.169),contour);
    vec3 lit=colour*tint;
    ${sun?`
      float shade=shadeAt(.00185+.0024*(1.-max(key,0.)));
      lit*=1.-shade*vec3(.197,.168,.092);
      vec3 nearby=lanternLight();
      lit+=nearby*(.134+.64*paint)*(.87+.16*max(0.,N.y));
      float fog=smoothstep(haze+.5,haze+25.,length(view));
      lit=mix(lit,mist,fog*.93);
    `:''}
    gl_FragColor=vec4(lit,1.);
  }`;

// Stamp visible fragments, then inflate the silhouette into untouched pixels.
// Internal details (fingers, eyes, seams) never receive a second black border.
// Only bit 1 is borrowed, leaving bit 0 for the moving ground shadows.
export class Painter {
  constructor(gl,sun=null) {
    this.gl=gl; this.sun=sun;
    this.p=program(gl,vertex(sun),fragment(sun),['position','normal','colour','origin','turn','stepX','stepY','stepZ']);
    this.stencil=gl.getContextAttributes().stencil;
    this.u=uniforms(gl,this.p,'eye right up forward focal outline ink tint parallelView sunGrid canopy softness mist haze clipFloor lamps lampGrid leadWindow otherWindow');
  }
  begin(cam,tint) {
    const {gl,u}=this;
    gl.useProgram(this.p);
    viewpoint(gl,u,cam);
    gl.uniform3fv(u.tint,tint);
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
