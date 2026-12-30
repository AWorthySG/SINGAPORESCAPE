import { bindMesh } from '../preview-3d/paint.js';

const flip=([x,y,z])=>[x,-y,z];
function camera(view,plane) {
  const {distance,width,height,focal,eye,right,up,forward,mist}=view;
  return {distance,width,height,focal,mist,
    eye:[eye[0],2*plane-eye[1],eye[2]],right:flip(right),up:flip(up),forward:flip(forward),
    reflectionPlane:plane};
}

// Share the sun and main pass buffers. No copying from a canvas, and no
// second round of animation, terrain generation, or scene traversal.
export class Reflection {
  constructor(gl) {
    this.gl=gl;
    this.amount=0;
    this.tex=gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D,this.tex);
    for(const key of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])
      gl.texParameteri(gl.TEXTURE_2D,key,gl.LINEAR);
    for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    gl.bindTexture(gl.TEXTURE_2D,null);
  }
  resize(scene) {
    const {gl,canvas,game,small}=scene;
    const budget=game.photoMode?792000:small?119000:322000;
    const scale=Math.min(.5625,Math.sqrt(budget/(canvas.width*canvas.height)));
    const w=Math.max(1,Math.ceil(scale*canvas.width)),h=Math.max(1,Math.ceil(scale*canvas.height));
    if(w===this.w&&h===this.h)return;
    this.w=w;this.h=h;
    this.target??=gl.createFramebuffer();
    this.depth??=gl.createRenderbuffer();
    if(!this.target||!this.depth){this.failed=true;return;}
    gl.bindTexture(gl.TEXTURE_2D,this.tex);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    gl.bindTexture(gl.TEXTURE_2D,null);
    gl.bindRenderbuffer(gl.RENDERBUFFER,this.depth);
    gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,w,h);
    gl.bindFramebuffer(gl.FRAMEBUFFER,this.target);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,this.tex,0);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,this.depth);
    this.failed=gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE;
    gl.bindRenderbuffer(gl.RENDERBUFFER,null);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  }
  draw(scene) {
    const {gl,view,stream,figures,game,ground,instances,light,horizon,canvas}=scene;
    this.amount=0;
    if (scene.crowd||this.failed||game.lowFx||game.desktopEco||game.fxTrim||!ground.shore&&!ground.street)return;
    if(scene.small&&!game.photoMode&&(view.pitch>1.01||!ground.shore))return;
    const plane=ground.shore?-.044:0;
    const reflected=camera(view,plane);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D,null);
    gl.activeTexture(gl.TEXTURE0);
    this.resize(scene);
    if(this.failed)return;
    gl.bindFramebuffer(gl.FRAMEBUFFER,this.target);
    gl.viewport(0,0,this.w,this.h);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    try {
      horizon.paint(reflected);
      instances.draw(reflected,light.tint);
      if(figures.count) {
        bindMesh(gl,stream);
        scene.painter.draw(reflected,0,figures.count,0,light.actor);
      }
      this.amount=1;
    } finally {
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);
      gl.viewport(0,0,canvas.width,canvas.height);
    }
  }
  bind(u) {
    const gl=this.gl;
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D,this.tex);
    gl.uniform1i(u.mirror,2);
    gl.uniform3f(u.reflectMap,1/gl.drawingBufferWidth,1/gl.drawingBufferHeight,this.amount);
    gl.activeTexture(gl.TEXTURE0);
  }
}
