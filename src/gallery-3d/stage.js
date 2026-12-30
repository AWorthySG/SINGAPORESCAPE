import { withStudy } from '../preview-3d/models/atelier/pigment.js';
import { linked, partners } from '../arena/teamViews.js';
import { duration } from '../preview-3d/awakening/timeline.js';
import { displayModel } from '../world-3d/display.js';
import { training, subjectOf } from './catalogue.js';
import { dress } from './outfits.js';
import { stageHero } from '../world-3d/moveStage.js';

export function select(row,look) {
  if(row.job)return dress({classId:row.id,action:'idle',variant:0,effects:true,target:true,period:3.2},look);
  return {...subjectOf(row),period:row.section==='animal'||row.section==='boss'?2.4:5.5};
}
export function action(row,s,key,lookFor){
  s.duet=null;
  if(key.startsWith('team/')){
    const [,guest,map]=key.split('/');
    const options=partners(row.id);
    const other=options.find(o=>o.id===guest)||options[0];
    if(other){
      const b=dress({classId:other.id},lookFor?.(other.id));
      const figure=state=>({cls:state.classId,kit:state.kit,roundId:state.roundId,ammo:state.ammo});
      s.duet=linked(figure(s),figure(b),map);
      key='team/'+other.id+'/'+s.duet.boss.id;
    }else key='idle';
  }
  s.action=key;
  s.emote=key.startsWith('greet/')?key.slice(6):null;
  s.path=key.startsWith('path/')?row.paths[Number(key.slice(5))]:null;
  s.move=row.job.skills.find(a=>a.id===key);
  s.period=s.duet?s.duet.period:s.emote?2:s.path?duration:s.move&&s.move.kind!=='passive'?2.1:key==='attack'?1.55:key==='dodge'?1.3:Math.PI*18/13;
}
export function stage(m,row,s,time,yaw,tilt,width,height) {
  if(s.duet){
    s.duet.effects=s.effects;
    const cam=displayModel(training,m,s.duet,time,yaw,tilt,width,height);
    s.floor=s.duet.floor;s.actorsEnd=s.duet.actorsEnd;
    return cam;
  }
  if(row.job&&!s.path){
    if(s.trial)return withStudy(s.trial,()=>stageHero(s,m,time,yaw,tilt,width,height));
    return stageHero(s,m,time,yaw,tilt,width,height);
  }
  if(s.path)s.type='awakening';
  const cam=displayModel(training,m,s,time%s.period,yaw,tilt,width,height);
  if(!cam||!m.count)return null;
  return cam;
}
