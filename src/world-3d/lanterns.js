// A small top-down light map for one neighbourhood. Draw every lamp as
// two triangles once, then shade actors, buildings and paving with one
// lookup per fragment. A row of lit windows costs no per-lamp uniforms.
import { program, uniforms } from '../preview-3d/paint.js';

const vertex=`
  attribute vec3 centre, colour;
  attribute vec2 radius;
  uniform vec3 grid;
  varying mediump vec2 uv;
  varying mediump vec4 glow;
  void main() {
    vec2 p=(centre.xz-grid.xy+radius)*grid.z;
    gl_Position=vec4(p*2.,0.,1.);
    float k=max(abs(radius.x),abs(radius.y));
    uv=radius/k;
    float power=max(max(colour.r,colour.g),colour.b);
    glow=vec4(colour,power*clamp((centre.y+.15)/5.,0.,1.));
  }`;
const fragment=`
  precision mediump float;
  varying mediump vec2 uv;
  varying mediump vec4 glow;
  void main(){
    float f=max(0.,1.-dot(uv,uv));
    gl_FragColor=glow*f*f*(.835+.165*f);
  }`;

const plane=[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]];
export class Lanterns {
  constructor(gl) {
    this.gl=gl;
    this.p=program(gl,vertex,fragment,['centre','colour','radius']);
    this.u=uniforms(gl,this.p,'grid');
    this.tex=gl.createTexture();
    this.stream=gl.createBuffer();
    this.data=new Float32Array(8*6*256);
    this.n=0;
    gl.bindTexture(gl.TEXTURE_2D,this.tex);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    for(const key of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])
      gl.texParameteri(gl.TEXTURE_2D,key,gl.LINEAR);
    for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
    gl.bindTexture(gl.TEXTURE_2D,null);
  }
  begin(scene) {
    this.view=scene.view;
    this.n=0;
    this.active=false;
    this.ambient=Math.max(0,Math.min(1,(scene.light.night-.08)*1.34));
    this.enabled=!this.failed&&!scene.game.lowFx&&!scene.game.desktopEco&&!scene.game.fxTrim;
    this.limit=scene.small?112:256;
  }
  add(x,y,z,r,colour,power,ambient=true) {
    if(!this.enabled||this.n>=this.limit*48||r<=0)return;
    const intensity=power*(ambient?this.ambient:1);
    if(intensity<.008)return;
    const {view,data}=this;
    const reach=Math.min(25,view.distance*1.15+5)+r;
    if (Math.abs(view.x-x)>reach||Math.abs(view.z-z)>reach)return;
    const q=intensity/255;
    const red=((colour>>16)&255)*q,green=((colour>>8)&255)*q,blue=(colour&255)*q;
    for(const [a,b] of plane) {
      let n=this.n;
      data[n++]=x; data[n++]=y; data[n++]=z;
      data[n++]=red; data[n++]=green; data[n++]=blue;
      data[n++]=r*a; data[n++]=r*b;
      this.n=n;
    }
  }
  init(small) {
    const gl=this.gl;
    this.map=gl.createFramebuffer();
    if(!this.map){this.failed=true;return;}
    const size=this.size=small?160:304;
    gl.bindTexture(gl.TEXTURE_2D,this.tex);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,size,size,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    gl.bindTexture(gl.TEXTURE_2D,null);
    gl.bindFramebuffer(gl.FRAMEBUFFER,this.map);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,this.tex,0);
    this.failed=gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE;
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  }
  paint(scene,grid) {
    if(!this.enabled||!this.n)return;
    const {gl,canvas}=scene;
    gl.activeTexture(gl.TEXTURE3);
    gl.bindTexture(gl.TEXTURE_2D,null);
    gl.activeTexture(gl.TEXTURE0);
    if(!this.map)this.init(scene.small);
    if(this.failed)return;
    this.scale=grid[2];this.active=true;
    gl.bindFramebuffer(gl.FRAMEBUFFER,this.map);
    gl.viewport(0,0,this.size,this.size);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE,gl.ONE);
    gl.useProgram(this.p);
    gl.uniform3fv(this.u.grid,grid);
    gl.bindBuffer(gl.ARRAY_BUFFER,this.stream);
    gl.bufferData(gl.ARRAY_BUFFER,this.data.subarray(0,this.n),gl.STREAM_DRAW);
    for(let i=0;i<3;i++){
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i,i===2?2:3,gl.FLOAT,false,32,i*12);
    }
    gl.drawArrays(gl.TRIANGLES,0,this.n/8);
    gl.disable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
    gl.enable(gl.DEPTH_TEST);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    gl.viewport(0,0,canvas.width,canvas.height);
  }
  bind(u,view) {
    const gl=this.gl;
    const inScene=view===this.view||view.reflectionPlane!=null;
    gl.activeTexture(gl.TEXTURE3);
    gl.bindTexture(gl.TEXTURE_2D,this.tex);
    gl.uniform1i(u.lamps,3);
    gl.uniform1f(u.lampGrid,this.active&&inScene?this.scale:0);
    gl.activeTexture(gl.TEXTURE0);
  }
}

export function lampAt(scene,o,rail,port,decor,x,y,z,w,h) {
  const {lamps:lit}=scene,type=o.def?.type,id=o.objId;
  if(!lit.enabled||o.siege?.hp===0)return;
  if(o.siege?.burning) {
    const pulse=scene.calm?0:.04*Math.sin(scene.clock*7.1+x);
    lit.add(x,y+.56*h,z,2.2+w*.52,0xff652b,.603+pulse,false);
  } else if(type==='furnace'||type==='kiln'||type==='range'||type==='fire'||id==='void_brazier') {
    lit.add(x,y+.47*h,z+.393,1.82,0xff8129,.324,false);
  } else if(lit.ambient) {
    if(id==='lamp'||id==='heritage_lamp'||id==='bollard_light'||id?.includes('lantern')||id==='home_altar') {
      const colour=id==='ghost_lantern'?0x7beec4:id==='cloud_lantern'?0x94bcff:0xffb65e;
      lit.add(x,y+.68*h,z,2.12+h*.357,colour,id==='bollard_light'?.366:.606);
    } else if(rail||type==='transport') {
      lit.add(x,y+1.052,z+.816,Math.min(3.584,w+.378),0x8bdaff,.392);
    } else if(type==='gate'||type==='gate_shrine'||id==='rift_crystal'){
      lit.add(x,y+.81,z+.23,2.372,0xb18aff,.492);
    } else if(type==='foodcounter'||(port&&w>1.54&&h>1.23)||type==='bank'||type==='shop'||(decor&&h>2.19&&w>2.132)) {
      const hue=(o.x*7+o.y*3)%5;
      lit.add(x,y+Math.min(1.3,.45*h),z+Math.min(.91,.469*w),Math.min(3.161,1.66+.386*w),
        port?0xffa04f:hue===3?0xff926e:hue===2?0xffcf92:0xffae50,.332);
    }
  }
}
export function headlights(scene,{classId,yaw,x,y,z,scale,braking}){
  if(!scene.lamps.ambient)return;
  const cycle=classId==='delivery_rider',front=cycle?.47:classId==='bus_captain'?1.24:.993;
  const dx=Math.sin(yaw),dz=Math.cos(yaw);
  for(const side of cycle?[0]:[-1,1]){
    const a=x+scale*(front*dx+dz*.449*side),b=z+scale*(front*dz-dx*.449*side);
    const at=y+scale*(cycle?.89:.412);
    scene.lamps.add(a,at,b,.86,0xffda85,.401);
    scene.lamps.add(a+dx*1.408,y+.194,b+dz*1.408,1.765,0xffe49b,cycle?.32:.267);
    scene.overlay.light(scene.view.onScreen(a,at,b),.353);
  }
  if(braking)scene.lamps.add(x-dx*front,y+.373,z-dz*front,1.19,0xff4c37,.41);
}
