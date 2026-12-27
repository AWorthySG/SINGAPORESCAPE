import { gameNow, requestGameFrame } from '../core/loop-controller.js';
import { motionOff } from './motion.js';

// Each new line owns its portrait. Losing the 3D renderer, skipping a
// cutscene or closing the dialogue leaves the original illustration intact.
const live=new WeakMap();
export function speakerModel(root,game,id,options={}) {
  if(!root)return false;
  live.get(root)?.();
  const view=game?.camera?.view3d;
  if(!id||!view?.portrait)return false;
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
  if(!ctx)return false;
  canvas.width=canvas.height=game.lowFx?132:216;
  canvas.setAttribute('aria-hidden','true');
  canvas.className='speaker-model';
  const {scene,line,text='',artId,def}=options;
  const subject={type:'speaker',id,artId,def,gesture:/[?？]/.test(text)?'ask':/[!！]/.test(text)?'greet':'speak'};
  const started=gameNow();
  let last=-Infinity;
  function stop() {
    if(live.get(root)!==stop)return;
    live.delete(root);
    canvas.remove();
    root.classList.remove('model-on');
  }
  function paint(now) {
    const still=motionOff(game,true)||scene?.reduce;
    const t=still?0:scene?scene.lineElapsed/1000:(now-started)/1000;
    const yaw=.207+.051*Math.sin(t*1.716);
    subject.speaking=!still&&t<Math.min(8,.582+text.length*.044);
    const visible=view===game.camera.view3d&&view.portrait?.(ctx,{subject,time:t,yaw,tilt:.079});
    if(!visible){stop();return false;}
    last=now;
    if(!still&&(scene||subject.speaking))requestGameFrame(step);
    return true;
  }
  function step() {
    if(live.get(root)!==stop)return;
    if(!canvas.isConnected||scene&&(scene!==game.story?.scene||scene.line!==line)){stop();return;}
    const now=gameNow();
    if(now-last<(game.lowFx||game.desktopEco?109:68)||scene?.paused)requestGameFrame(step);
    else paint(now);
  }
  live.set(root,stop);
  if(!paint(started))return false;
  root.appendChild(canvas);
  root.classList.add('model-on');
  return true;
}
