// Canvas-only rotation. The range control below the skill preview and the
// character's live world camera retain their own pointer and keyboard input.
export function turnModel(canvas,home,onTurn) {
  let drag,angle=home;
  const change=next=>{ angle=next; onTurn(next); };
  canvas.classList.add('turn-model');
  canvas.tabIndex=0;
  canvas.title='Drag or use the arrow keys to rotate. Home resets the angle.';
  canvas.onpointerdown=e=>{
    if (e.button!==0) return;
    canvas.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,yaw:angle};
  };
  canvas.onpointermove=e=>{
    if(drag?.id===e.pointerId)change(drag.yaw+(e.clientX-drag.x)*.021);
  };
  canvas.onpointerup=canvas.onlostpointercapture=canvas.onpointercancel=()=>{drag=null;};
  canvas.ondblclick=()=>change(home);
  canvas.onkeydown=e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'||e.key==='Home') {
      e.preventDefault(); e.stopPropagation();
      change(e.key==='Home'?home:angle+(e.key==='ArrowRight'?1:-1)*Math.PI/6);
    }
  };
  return {face:change,turn:by=>change(angle+by)};
}
