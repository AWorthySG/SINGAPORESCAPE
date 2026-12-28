import { contactLight } from '../preview-3d/contactLight.js';
import { Painter, bindMesh } from '../preview-3d/paint.js';
import { Software } from './software.js';

export function makePainter(fallback) {
  const canvas=document.createElement('canvas');
  const gl=canvas.getContext('webgl',{alpha:true,antialias:true,depth:true,stencil:true,
    premultipliedAlpha:true,preserveDrawingBuffer:false});
  if(!gl)return new Software();
  try{
    const program=new Painter(gl),stream=gl.createBuffer();
    gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(0,0,0,0);
    canvas.addEventListener('webglcontextlost',()=>fallback(new Software()),{once:true});
    return {draw(m,cam,s){
      if(canvas.width!==cam.width||canvas.height!==cam.height){
        canvas.width=cam.width; canvas.height=cam.height;
      }
      gl.viewport(0,0,cam.width,cam.height);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT);
      bindMesh(gl,stream);
      gl.bufferData(gl.ARRAY_BUFFER,m.litBuffer,gl.STREAM_DRAW);
      const first=s.floor||0,after=s.actorsEnd??m.count;
      const weight=Math.min(3.3,Math.max(1,cam.height*.00273));
      program.draw(cam,0,first,0);
      program.draw(cam,first,after-first,s.edge??weight);
      contactLight(gl,cam,stream,after);
      program.draw(cam,after,m.count-after,0);
      return canvas;
    }};
  }catch(error){
    console.warn('Opening the software model viewer',error);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return new Software();
  }
}
