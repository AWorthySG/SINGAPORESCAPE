import { CLASS_BY_ID, starterWeapon } from '../data/classes.js';
import { canDualWield } from '../game/equipment.js';
import { sampleActiveSkill } from '../render/heroanim.js';
import { arenaVolley } from '../render/skills/arenaFx.js';
import { duelSkill } from './duelSkills.js';

// Sample the very same contacts as the class preview, once per accepted
// action. The models are observers of the fight, never sources of damage.
export function strikeInfo(classId,skillId,variant,attack,volley) {
  const weapon=CLASS_BY_ID[classId]?.weapon;
  const dual=canDualWield(starterWeapon(classId),classId);
  const {hits}=sampleActiveSkill(skillId,0,{jobClass:classId,weapon,dual,variant,strike:attack});
  return {skillId,attack,volley,hits};
}

const clamp=x=>Math.max(0,Math.min(1,x));
function laneAt(oldLane,lane,t) {
  const u=clamp(t/126);
  return oldLane+(lane-oldLane)*u*u*(3-2*u);
}

export function expeditionModels(game,stage,run,id,calm) {
  const view=game.camera?.view3d;
  if(!view?.portrait)return null;
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
  if(!ctx)return null;
  canvas.className='ex-pieces';
  canvas.setAttribute('aria-hidden','true');
  stage.appendChild(canvas);
  const classId=run.cls,cls=CLASS_BY_ID[classId];
  const close=run.stats.mode==='melee';
  let strikes=0,action,oldLane=run.lane,lane=run.lane,moved=-Infinity;
  let last=-Infinity,hit=-Infinity,marked=0;
  function swing(burst) {
    const skill=burst?duelSkill(classId,'T')?.id:null;
    const shot=close?null:arenaVolley(classId,cls.weapon,skill);
    action={...strikeInfo(classId,skill,++strikes,true,shot),at:run.elapsed};
  }
  return {
    action(key,previous) {
      if(run.lastStrike!==previous)swing(key==='burst');
      if(lane!==run.lane){
        oldLane=laneAt(oldLane,lane,run.elapsed-moved);
        moved=run.elapsed;lane=run.lane;
      }
      last=-Infinity;
    },
    draw(){
      if(game.camera?.view3d!==view||!view.portrait){
        stage.classList.remove('ex-models');return false;
      }
      const now=run.elapsed;
      if(run.danger){marked=run.danger;hit=run.next;}
      if(run.hitAt===now&&action?.at!==now&&close)swing(false);
      if(now-last<(game.lowFx||game.desktopEco||calm?60:29))return stage.classList.contains('ex-models');
      const w=stage.clientWidth,h=stage.clientHeight;
      if(!w||!h)return false;
      last=now;
      const scale=Math.min(2,window.devicePixelRatio||1,976/Math.max(w,h));
      const width=Math.round(w*scale),height=Math.round(h*scale);
      if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
      const progress=action?(now-action.at)/Math.min(516,run.stats.speed):1;
      const moving=calm?1:clamp((now-moved)/126);
      const l=calm?lane:laneAt(oldLane,lane,now-moved);
      const dash=!calm&&close&&progress<1?.796*Math.sin(Math.PI*progress)**2:0;
      const remaining=hit-now;
      const size=Math.min(h*.299,w*.286);
      const x=w*(l+.5)/3,y=.871*h;
      const fighter={x:x+(w*.5-x)*dash,y:y-dash*(y-h*.538),size,
        classId,mine:true,walk:moving<1||dash>0?1:0,guard:run.guarding,
        ...(progress<1?{...action,u:progress}:null),hurt:clamp(1-(now-run.hurtAt)/225)};
      const foe={id,x:w*.5,y:h*.432,size:Math.min(h*.392,w*.396),
        hp:run.foeHp,maxHp:run.foeMax,phase:run.fury?2:1,windup:!!run.danger,
        attack:remaining>=-257&&remaining<=277?clamp((277-remaining)/534):0,
        hurt:clamp(1-(now-run.hitAt)/259)};
      const subject={type:'squad',width:w,height:h,team:[fighter],foe,calm,
        lanes:marked,impact:remaining,windup:run.windup};
      const visible=view.portrait(ctx,{subject,time:calm?0:now/1000});
      stage.classList.toggle('ex-models',visible);
      return visible;
    },
  };
}
