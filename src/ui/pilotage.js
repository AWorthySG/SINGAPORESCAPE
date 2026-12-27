import {activityModel} from './activityModel.js';
import {motionOff} from './motion.js';

// The two chart halves call the same real helm buttons as keyboard
// users. Never submit a choice while a player is scrolling the panel.
export function pilotage(body,game,attempt) {
  if(!game.camera?.view3d?.portrait)return;
  const track=body.querySelector('.island-voyage');
  const {passage,title,from,to,last,recover}=attempt;
  const model=activityModel(game,track,{
    type:'pilot',name:title,passage,from,destination:to,last,recover,night:game.isNight(),calm:motionOff(game,true),
  },{yaw:0,tilt:.736,width:710,height:502,rotate:false,duration:Infinity,interval:50});
  if(!model)return;
  const {canvas}=model;
  canvas.title='Choose port on the left or starboard on the right';
  let start;
  canvas.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    start={id:e.pointerId,x:e.clientX,y:e.clientY};
  };
  canvas.onpointercancel=()=>{start=null;};
  canvas.onpointerup=e=>{
    const a=start;
    start=null;
    if(!canvas.isConnected||!a||a.id!==e.pointerId||Math.hypot(e.clientX-a.x,e.clientY-a.y)>8)return;
    const box=canvas.getBoundingClientRect();
    const k=(e.clientX-box.left)/box.width;
    if(k<0||k>1||Math.abs(k-.5)<.046)return;
    const side=k<.5?0:1;
    body.querySelector('[data-island="helm:'+side+'"]')?.click();
  };
}
