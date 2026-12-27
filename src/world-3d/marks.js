import { Mesh } from '../preview-3d/mesh.js';
import { bindMesh, program, uniforms, viewpoint } from '../preview-3d/paint.js';
import { inHazard } from '../game/bossmech.js';
import { jobStation,queueField,manualCue } from './jobFields.js';
import { jobPosition } from '../game/jobs/index.js';
import { skillPreviewLabel } from '../render/skillPreview.js';
import { directions } from './directions.js';
import { elevation } from './view.js';
import { travelCues } from '../render/travelCues.js';

const edge=0x1e253c, sun=0xffdf66, mint=0x6bffd5, cyan=0x80edff, red=0xff5244;
const vertex=`
  attribute vec3 position, normal, colour;
  uniform vec3 eye, right, up, forward;
  uniform vec2 focal;
  varying mediump vec4 paint;
  void main() {
    vec3 p=position-eye;
    float d=dot(p,forward);
    gl_Position=vec4(focal*vec2(dot(p,right),dot(p,up)),d*1.002-.1902,d);
    paint=vec4(colour,normal.x);
  }`;
const fragment=`
  precision mediump float;
  varying mediump vec4 paint;
  void main() { gl_FragColor=paint; }`;

// Lay indicators on the actual walkable grid, following the elevation of
// both sides of each edge. Combat rules use inclusive Chebyshev distance.
export class Marks {
  constructor(gl) {
    this.gl=gl;
    this.buffer=gl.createBuffer();
    this.mesh=new Mesh();
    this.glass=new Mesh();
    this.p=program(gl,vertex,fragment);
    this.u=uniforms(gl,this.p,'eye right up forward focal');
  }
  begin(scene) {
    this.mesh.reset();
    this.glass.reset();
    this.world=scene.game.world;
    this.scene=scene;
  }
  point(x,z,col,a=1) {
    this.mesh.vertex(x,elevation(this.world,x,z)+.031,z,a,0,0,col);
  }
  tile(x,z,c,a,inset=.036) {
    const l=x+inset,r=x+1-inset,u=z+inset,v=z+1-inset;
    this.point(l,u,c,a); this.point(r,u,c,a); this.point(r,v,c,a);
    this.point(l,u,c,a); this.point(r,v,c,a); this.point(l,v,c,a);
  }
  line(x,z,u,v,width,c,alpha=1) {
    const dx=u-x,dz=v-z,len=Math.hypot(dx,dz);
    if (len<.001) return;
    const a=dz/len*width*.5,b=-dx/len*width*.5,n=Math.ceil(len);
    for (let j=0;j<n;j++) {
      const l=x+dx*j/n,h=z+dz*j/n,r=l+dx/n,k=h+dz/n;
      this.point(l-a,h-b,c,alpha); this.point(l+a,h+b,c,alpha); this.point(r+a,k+b,c,alpha);
      this.point(l-a,h-b,c,alpha); this.point(r+a,k+b,c,alpha); this.point(r-a,k-b,c,alpha);
    }
  }
  square(x,z,r,c,w=.057,fill=0) {
    const l=x-r+.014,h=z-r+.014,R=x+1+r-.014,b=z+1+r-.014;
    for (const d of [l,R]) this.line(d,h,d,b,w,c);
    for (const d of [h,b]) this.line(l,d,R,d,w,c);
    if (fill>0) for (let j=z-r;j<=z+r;j++) for (let i=x-r;i<=x+r;i++) this.tile(i,j,c,fill);
  }
  ring(x,z,r,c,w=.036,alpha=1) {
    if (!Number.isFinite(r)||r<=0) return;
    const n=Math.min(96,Math.max(22,Math.ceil(r*13)));
    let a=x,b=z+r;
    for (let step=1;step<=n;step++) {
      const t=step*6.283185/n;
      const u=x+Math.sin(t)*r,v=z+Math.cos(t)*r;
      this.line(a,b,u,v,w,c,alpha);
      a=u; b=v;
    }
  }
  arrow(x,z,u,v,c) {
    const dist=Math.hypot(x-u,z-v);
    if (dist<.3) return;
    const a=(u-x)/dist,b=(v-z)/dist;
    for (const w of [.168,.089]) {
      const col=w>.1?edge:c;
      this.line(x,z,u,v,w,col);
      for (const d of [-1,1]) this.line(u,v,u-a*.348+b*d*.208,v-b*.348-a*d*.208,w,col);
    }
  }
  hazard(h) {
    const {view,game,overlay,calm,clock,bounds:[l,t,r,b]}=this.scene;
    const {cx,cy,r:span,safe}=h;
    const k=Math.min(1,Math.max(0,(game.playMs-h.start)/(h.dur||1)));
    const tint=game.colourBlind?0xff7926:0xee3438;
    const alpha=.214+.256*k+(calm?0:.072*Math.sin(clock*13));
    for (let z=Math.max(t,cy-span);z<=Math.min(b,cy+span);z++) {
      for (let x=Math.max(l,cx-span);x<=Math.min(r,cx+span);x++) {
        if (inHazard(h,x,z)) this.tile(x,z,tint,alpha);
      }
    }
    this.square(cx,cy,span,red,.097);
    if (safe) this.square(safe.cx,safe.cy,safe.r,mint,.069,.112);
    if (h.sign) overlay.tag(view.project(cx+.5,cy+.5,.18),
      '⚠ '+(Math.max(0,h.dur-(game.playMs-h.start))/1000).toFixed(1)+'s',13,'danger');
  }
  aim(aim) {
    const {game,view,heroPos:p,overlay}=this.scene;
    const col=aim.invalid||aim.cancel?red:sun,src=game.player;
    const target=aim.foe?.alive?aim.foe:aim.spot;
    overlay.tag(view.project(p.x,p.z,2.11),skillPreviewLabel(aim),15,aim.cancel||aim.invalid?'danger':'select');
    if (aim.cancel||aim.self) this.ring(p.x,p.z,.62,aim.cancel?red:cyan,.085);
    if (aim.cancel) return;
    if (aim.reach) this.square(src.x,src.y,aim.reach,aim.invalid&&aim.basic?red:cyan,.076,aim.sweep?.113:0);
    if (aim.cleave) this.square(src.x,src.y,aim.cleave,cyan,.043);
    let x,z;
    if (target) {
      x=target.x+.5; z=target.y+.5;
      const area=Math.max(aim.secondary||0,aim.radius||0,aim.cleave||0);
      if (area&&aim.round) this.ring(x,z,area,col,.075);
      else if (area) this.square(target.x,target.y,area,col,.077,.136);
      this.ring(x,z,.404,col,.075);
      if (aim.pierce) {
        const length=Math.hypot(x-p.x,z-p.z)||1;
        const dx=(x-p.x)/length,dz=(z-p.z)/length;
        const w=aim.pierce.width||.547,d=aim.pierce.end||3;
        for (const sign of [-1,1]) this.line(x+dz*w*sign,z-dx*w*sign,x+dz*w*sign+dx*d,z-dx*w*sign+dz*d,.051,col);
      }
    } else if (aim.dir&&aim.reach&&!aim.self) {
      const k=aim.reach/(Math.max(Math.abs(aim.dir.x),Math.abs(aim.dir.y))||1);
      x=p.x+aim.dir.x*k; z=p.z+aim.dir.y*k;
    }
    if (x!=null) this.arrow(p.x,p.z,x,z,col);
  }
  prepare() {
    const {game,view,calm,clock}=this.scene, p=game.player;
    if (game.photoMode) return;
    const path=p.path||[];
    if (p.stick || path.length && path === game._manualWalk) {
      travelCues(game, (x,z,a,b,arrow) => {
        if (!view.inFrame(view.project(x,z))) return;
        if (arrow) {
          for (const sign of [-1,1]) {
            const u=x-a*.226+b*.224*sign,v=z-b*.226-a*.224*sign;
            this.line(x,z,u,v,.158,edge);
            this.line(x,z,u,v,.083,mint);
          }
        } else {
          this.line(x-a*.071,z-b*.071,x+a*.071,z+b*.071,.149,edge);
          this.line(x-a*.049,z-b*.049,x+a*.049,z+b*.049,.094,sun);
        }
      });
    }
    for (let i=0;i<Math.min(65,path.length);i++) {
      const {x,y}=path[i];
      if (!view.inFrame(view.project(x+.5,y+.5))) continue;
      if (i===path.length-1) this.square(x,y,0,sun,.054,.145);
      if (path === game._manualWalk && i!==path.length-1) continue;
      const r=calm?.073:.074+.028*Math.sin(i*.701-clock*5);
      this.tile(x,y,edge,.63,.5-r-.032);
      this.tile(x,y,sun,.951,.5-r);
    }
    directions(this.scene);
    if (game.hover?.x!=null&&game.hover?.y!=null&&!game.aim)
      this.square(game.hover.x,game.hover.y,0,sun,.038,.064);
    const f=game.classField;
    if (f&&game.tickCount<f.until) {
      if (f.kind==='smoke') this.ring(f.x+.5,f.y+.5,f.radius,0xb192f4,.081);
      if (f.kind==='queue') {
        this.line(f.x+.5,f.y+.5,f.x2+.5,f.y2+.5,.095,sun);
        queueField(this.scene,f);
      }
    }
    const at=!game.aim&&!game.pvpScene&&!game.arenaDuel&&jobPosition(game);
    if (at) {
      const c=at.ready?mint:cyan;
      if (at.kind==='signal') this.square(at.x,at.y,2,c);
      if (at.kind==='pickup') for (const r of [1,6]) this.square(at.x,at.y,r,c);
      this.ring(at.x+.5,at.y+.5,.316,c,.084);
      jobStation(this.scene,at);
    }
    if(!at&&!game.aim&&!game.pvpScene&&!game.arenaDuel)manualCue(this.scene);
    for (const h of game.hazards||[]) this.hazard(h);
    if (game.aim&&p.alive) this.aim(game.aim);
  }
  draw(view,mesh=this.mesh) {
    const {gl}=this;
    if (!mesh.count) return;
    gl.useProgram(this.p);
    viewpoint(gl,this.u,view);
    bindMesh(gl,this.buffer);
    gl.bufferData(gl.ARRAY_BUFFER,mesh.buffer,gl.STREAM_DRAW);
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    gl.drawArrays(gl.TRIANGLES,0,mesh.count);
    gl.depthMask(true); gl.disable(gl.BLEND);
  }
}
