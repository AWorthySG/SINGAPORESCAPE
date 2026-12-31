import { sightFragment, sightUniforms } from '../preview-3d/sight.js';
import { bindRelief, grainSample } from '../preview-3d/relief.js';
import { sampleVertex, sampleFragment } from './sun.js';
import { program, uniforms, viewpoint, bindMesh } from '../preview-3d/paint.js';
import { terrainVertex, terrainFragment } from './compact.js';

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
const fragment=fine=>`
  precision highp float;
  ${sampleFragment}
  ${sightFragment}
  ${fine?grainSample:`
    const float relief=0.;
    vec4 microSample(float kind,vec2 p) {return vec4(.5);}
  `}
  uniform sampler2D page;
  ${fine?'uniform float relief;':''}
  uniform float illustration;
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
  // Ripples are tied to a patch of water, with a separate impact time
  // for each droplet. They stop with the weather and reduced motion.
  vec2 rainRing(vec2 point) {
    vec2 cell=floor(point),q=fract(point)-.5;
    vec2 seed=fract(cell*vec2(.1733,.3141)+cell.yx*vec2(.467,.241));
    float phase=fract(1.67*clock+dot(seed,vec2(3.092,4.177)));
    q+=.24*(seed-.5);
    float r=length(q);
    float band=r-.343*phase;
    return q*(1.-smoothstep(.0,.051,abs(band)))*cos(band*68.)*(1.-phase)*6.;
  }
  void main() {
    vec4 tex=texture2D(page,uv.xy);
    if (tex.a<.36) discard;
    if(illustration>.5&&uv.z< -1.5)reveal(-uv.z-1.);
    vec3 lit=tex.rgb*paint*tint;
    float water=illustration>.5?0.:uv.z;
    float detail=1.-smoothstep(10.,36.,depth);
    float shadow=shadeAt(.0008);
    if (water>0.) {
      float a=sin(world.y*8.+clock*1.17+sin(world.x*1.62+clock*.54));
      float b=cos(world.y*13.-clock*1.45-sin(world.x*2.8));
      float c=sin(world.x*6.+world.y*2.3+clock*.99);
      float shore=clamp(water-1.,0.,1.);
      float sparkle=smoothstep(1.48,1.91,a+b);
      float tide=.071*sin(clock*2.1+world.x*1.4+world.y*2.7)+.039*b;
      float chop=0.;
      vec2 wave=vec2(.61*c+.39*b,.68*a+.32*b)*(.43+.57*detail);
      // Crossing swell carries short wind waves. Use the same normal for
      // the moving reflection, the sun path and grazing-angle reflectance.
      if(relief>.5&&detail>.04){
        vec3 r0=microSample(31.,world*.548+clock*vec2(.037,-.048)).rgb-.5;
        vec3 r1=microSample(31.,world.yx*1.43+clock*vec2(-.089,.063)).grb-.5;
        wave+=detail*(1.+wet*.91)*(r0.xy*1.76+r1.xy*.896);
        chop=detail*(r0.z+.73*r1.z+.69*r1.x);
        if(wet>.08)wave+=wet*detail*.76*rainRing(world*2.37);
      }
      float glance=clamp(1.-dot(-normalize(incident),normalize(vec3(wave.x*.126,1.,wave.y*.126))),0.,1.);
      float fresnel=.186+.184*glance+.571*glance*glance*glance*glance*glance;
      vec3 env=imageOf(wave*vec2(.006,.013));
      // Warm shafts travel independently of the foam at the shoreline.
      float caustic=1.-smoothstep(.012,.147,abs(c-.4*a+.35*b+.413*chop));
      float lens=1.-smoothstep(.007,.132,abs(b*.77-c*.536+a*.49-.54*chop));
      float caustics=caustic*.67+lens*.43+caustic*lens*.84;
      vec3 sand=tint*vec3(.697,.806,.549);
      float bed=smoothstep(.33,1.,shore+.038*c);
      lit=mix(lit*vec3(.537,.777,.894),lit,shore);
      lit=mix(lit,vec3(.219,.828,.749)*tint,shore*.463);
      lit=mix(lit,sand,.418*bed);
      lit+=tint*(vec3(.012,.035,.046)*a+vec3(.091,.151,.127)*caustics*shore*detail*(1.-wet*.79));
      lit=mix(lit,env,fresnel*(1.-shore*.169));
      lit+=vec3(1.,.929,.761)*(.136*sparkle*detail+.423*highlight(wave*.115))*(1.-wet*.783);
      // Two breaking edges travel through the same crossing swells.
      // Reuse their height field for torn lace and very small, sunlit tips.
      float wash=shore+.67*tide+.126*chop;
      float edge=smoothstep(.814,.957,wash);
      float foam=1.-smoothstep(.009,.086,abs(.746-wash));
      float flecks=smoothstep(-.72,.91,a+b+.54*c+chop*2.47);
      float salt=(.389+.61*flecks)*(.77*edge+.663*foam);
      lit=mix(lit,vec3(.903,.994,.959)*tint,salt);
      lit+=tint*detail*(.142+.26*sparkle)*smoothstep(.371,.711,chop+.19*c)*sunRay.w;
    } else if(water< -5.5) {
      float f=clamp(-water-6.,0.,1.);
      float run=sin(4.3*world.x+5.2*world.y+.81*clock);
      float toe=smoothstep(.044,.79,f);
      float w=.65+.125*sin(2.1*clock+world.x*1.4+world.y*2.7)+.052*run;
      float lip=1.-smoothstep(.005,.094,abs(w-f));
      lit=mix(lit,tint*vec3(.541,.457,.337),toe*.367);
      lit=mix(lit,mist,skim*toe*.492);
      lit=mix(lit,tint*vec3(.923,.982,.94),lip*detail*(.484+.177*run));
      if(relief>.5)lit*=.891+.202*microSample(0.,world*1.7).b;
    } else if(water<0.) {
      float paved=step(-3.5,water);
      if(relief>.5&&detail>.03){
        // Height variation on the original paving, boards and earth.
        bool meadow=water< -4.5;
        float kind=water< -3.5?0.:water< -2.5?12.:water< -1.5?22.:17.;
        vec2 pattern=world*(kind==22.?vec2(2.32,.82):vec2(1.096));
        // Sample a continuous, oblique field across tiles. Follow the
        // broad colour underneath to interrupt repetitions in the sward.
        if(meadow)pattern=mat2(.762,.256,-.256,.762)*world+.26*tex.rb;
        vec4 grain=microSample(kind,pattern);
        vec2 slope=grain.rg-.5;
        float ridge=dot(slope,sunRay.xz)*sunRay.w;
        float cavity=(grain.b-.5)*(meadow?.273:.394);
        if(meadow){
          float blade=grain.a-.5;
          // Dunes and path colours can feather into a grass tile. Fade
          // the upright blades on the painted edge instead of the grid.
          float lawn=smoothstep(.012,.168,tex.g-tex.b)*smoothstep(-.158,.072,tex.g-tex.r);
          float nearField=1.-smoothstep(11.,21.,depth);
          vec3 dye=vec3(1.15,.792,.296)*blade;
          dye+=vec3(-.061,-.017,.042)*(1.-smoothstep(.37,.791,tex.g));
          lit+=tint*dye*(.681*lawn*nearField);
        }
        lit*=1.+detail*(cavity+.348*ridge);
        lit+=tint*detail*max(ridge,0.)*.054;
      }
      if(wet>.02&&paved>.5) {
        // Wood and compacted paths hold less water than town squares.
        float gain=water< -2.5?.51:water< -1.5?.69:1.;
        float a=sin(world.y*3.17+sin(world.x*1.83));
        float b=cos(world.x*4.81-world.y*.971);
        float c=sin(world.x*16.43+world.y*3.584+clock*2.);
        float pools=smoothstep(.21,1.32,a+b+.112*c+wet*.66);
        vec2 ripple=vec2(.002*a,.0038*c)*detail;
        if(relief>.5&&pools>.01)ripple+=.018*detail*wet*rainRing(world*2.597);
        vec3 env=imageOf(ripple);
        lit*=1.-.128*wet;
        lit=mix(lit,env,wet*gain*(.046+(.188+.346*skim)*pools));
        lit+=.147*wet*gain*skim*pools*vec3(.83,.95,1.)*highlight(ripple*11.);
      }else if(paved<.5)lit*=1.-wet*.119;
    }
    lit*=1.-shadow*vec3(.298,.259,.18);
    lit+=lanternLight()*(.255+.71*tex.rgb)*(water > 0. ? .64 : 1.);
    gl_FragColor=vec4(throughAir(lit,mist,haze),1.);
  }
`;

export class Surfaces {
  constructor(gl,sun,reflection) {
    this.gl=gl; this.sun=sun; this.reflection=reflection;
    if(!sun){
      this.p=program(gl,terrainVertex,terrainFragment);
      this.u=uniforms(gl,this.p,'eye right up forward focal page illustration clock tint mist haze leadWindow otherWindow');
      this.stream=gl.createBuffer();
      return;
    }
    // Older mobile WebGL 1 drivers only support mediump for fragments.
    const highp=gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT)?.precision;
    const shader=s=>highp?s:s.replaceAll('highp','mediump');
    // A small fragment budget should cost ripples and surface grain only.
    // Keep terrain, the sun and illustrated props on the basic shader.
    if(highp){
      try{this.p=program(gl,vertex,fragment(true));}catch{ /* try the smaller shader */ }
    }
    this.p??=program(gl,shader(vertex),shader(fragment(false)));
    this.u=uniforms(gl,this.p,'eye right up forward focal page craft relief illustration clock tint mist haze wet sunGrid sunSlope canopy softness mirror reflectMap sunRay lamps lampGrid leadWindow otherWindow');
    this.stream=gl.createBuffer();
  }
  start(view,light,illustration=false) {
    const {gl,u}=this;
    gl.useProgram(this.p);
    viewpoint(gl,u,view);
    if(this.sun){
      this.sun.bind(u,view);
      bindRelief(gl,u);
      gl.uniform1f(u.relief,this.sun.detail?1:0);
      this.reflection.bind(u);
      gl.uniform4fv(u.sunRay,light.sunRay);
      gl.uniform1f(u.wet,light.wet);
    }
    gl.uniform1f(u.illustration,illustration?1:0);
    sightUniforms(gl,u,view);
    gl.uniform1i(u.page,0);
    gl.uniform1f(u.clock,light.clock%12000);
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
    if(canvas.pixels)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,canvas.width,canvas.height,0,gl.RGBA,gl.UNSIGNED_BYTE,canvas.pixels);
    else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,canvas);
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
