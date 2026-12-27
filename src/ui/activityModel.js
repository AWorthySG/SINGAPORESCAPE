// Enhance a live panel only for the duration of its mount. Leave the
// original drawing intact behind the 3D view for 2.5D and context loss.
import { gameNow, requestGameFrame } from '../core/loop-controller.js';
import { motionOff } from './motion.js';
import { turnModel } from './turnModel.js';

const running=new WeakMap();
export function activityModel(game,original,subject,opts={}) {
  if(!original)return;
  running.get(original)?.stop();
  const view=game.camera?.view3d;
  if(!view?.portrait)return;
  const canvas=original.ownerDocument.createElement('canvas');
  canvas.width=opts.width||428;
  canvas.height=opts.height||336;
  canvas.className='activity-'+subject.type;
  canvas.setAttribute('aria-label',(subject.name||'Activity')+' in 3D. Drag to turn.');
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  const home=opts.yaw??-.265;
  let yaw=home,tilt=opts.tilt??.28;
  let started=gameNow(),last=-Infinity,alive=true,pending=false;
  const active=time=>time<(typeof opts.duration==='function'?opts.duration():opts.duration??6);
  const calm=motionOff(game,true);
  const api={update,stop,canvas,subject};
  function stop() {
    alive=false;
    if(running.get(original)!==api)return;
    running.delete(original);
    original.classList.remove('activity-flat');
    canvas.remove();
    opts.onStop?.();
  }
  function draw(now) {
    if(!alive)return;
    const time=calm?(opts.stillTime??1.65):Math.max(0,(now-started)/1000);
    if(view!==game.camera?.view3d||!view.portrait?.(ctx,{subject,yaw,tilt,time})){
      stop();return false;
    }
    last=now;
    opts.onDraw?.(subject,canvas,time);
    if(!calm&&!pending&&active(time)){
      pending=true;
      requestGameFrame(step);
    }
    return true;
  }
  function step() {
    pending=false;
    if(!alive)return;
    if(!canvas.isConnected||!original.isConnected||view!==game.camera?.view3d){stop();return;}
    const now=gameNow(),delay=game.lowFx||game.desktopEco?114:(opts.interval||52);
    if(now-last<delay||canvas.getClientRects().length===0) {
      if(active((now-started)*.001)){pending=true;requestGameFrame(step);}
    } else draw(now);
  }
  function update(changes,restart=true) {
    if(!alive)return;
    Object.assign(subject,changes);
    if(restart){started=gameNow();subject.bounds=null;}
    draw(gameNow());
  }
  running.set(original,api);
  if(!draw(started))return;
  original.after(canvas);
  original.classList.add('activity-flat');
  if(opts.rotate!==false)api.orbit=turnModel(canvas,home,next=>{yaw=next;draw(gameNow());});
  else canvas.setAttribute('aria-hidden','true');
  return api;
}
