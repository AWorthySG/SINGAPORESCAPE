import {ease} from './joints.js';

const beat=(t,a,b,c)=>ease(t,a,b)-ease(t,b,c);

// Seat the support foot for the whole action. A hose continues to push
// after it opens. A shutter has no kick at all. A service rifle comes back
// into the same pocket of the shoulder throughout a burst.
export function serviceStance(id,p,stance,flat){
  const t=p.swing||0,key=p.skillId,hit=p.hitIndex||0,total=p.hitCount||1;
  const hold=(a,b,c,d)=>(hit?1:ease(t,a,b))-(hit+1<total?0:ease(t,c,d));
  const set=hold(.007,.339,.771,.996),reach=hold(.156,.431,.716,.931);
  const absorb=beat(t,.519,.638,.828);
  let turn=0,x=0,y=0,z=0,nod=0,pitch=0,bank=0;
  let width=0,toe=0,rear=0;
  if(id==='ns_regular'){
    if(key==='sighting_shot'){
      x=-.046*reach;
      z=.089*reach;
      turn=-.191*set;
      pitch=.102*beat(t,.018,.181,.398);
      toe=.081;
    }else if(key==='precision_fire'){
      width=.039;
      rear=.151;
      x=-.067*set;
      y=-.087*reach;
      turn=-.29*set;
      bank=-.046*reach;
      stance.heel+=.394*flat*reach;
    }else if(key==='section_burst'){
      width=.068;
      x=.054*reach;
      z=.116*reach-.036*absorb;
      turn=-.167*set;
      rear=.073;
      stance.heel+=.207*flat*reach;
    }else if(key==='field_dressing'||key==='second_wind'){
      const wrap=key==='field_dressing'?beat(t,.001,.206,.442)+beat(t,.623,.772,.991):set;
      y=-.036*set;
      nod=.214*wrap;
      turn=.297*wrap;
      pitch=.137*wrap;
      x=-.059*wrap;
      rear=.169;
    }else if(key==='ns_regular_technique'){
      turn=.446*beat(t,.028,.212,.495);
      z=.09*set;
      toe=.074;
    }
  }else if(id==='event_photographer'){
    const pan=beat(t,.069,.317,.53)-beat(t,.53,.723,.965);
    if(key==='event_photographer_z'){
      bank=-.168*set;
      x=-.069*reach;
      turn=.158*reach;
    }else if(key==='event_photographer_x'){
      z=.091*reach;
      turn=-.227*set;
      y=-.066*set;
      toe=.135;
      rear=.073;
    }else if(key==='event_photographer_b'){
      x=.149*Math.sin(2*Math.PI*(hit+t)/total)*set;
      turn=-1.238*x;
      bank=-.65*x;
      width=.065;
    }else if(key==='event_photographer_technique'){
      turn=-.38*pan;
      x=-.122*pan;
      z=-.105*reach;
      pitch=-.079*reach;
      width=.05;
    }else if(key==='second_wind'||key==='event_photographer_c'){
      nod=.193*(key==='second_wind'?reach:beat(t,.02,.247,.451));
      turn=(key==='second_wind'?-.203:.249)*set;
      pitch=.061*reach;
    }
  }else if(id==='firefighter'){
    const open=beat(t,.493,.653,.879);
    if(key==='nozzle_pulse'){
      z=.134*reach-.09*absorb;
      x=-.073*set;
      turn=-.093*set;
      toe=.127;
    }else if(key==='sweep_the_line'){
      const arc=beat(t,.025,.313,.53)-beat(t,.53,.712,.949);
      turn=-.452*arc;
      x=-.141*arc;
      bank=.129*arc;
      width=.074;
    }else if(key==='deluge'){
      width=.109;
      rear=.143;
      y=-.065*reach;
      z=.097*reach-.184*open;
      pitch=.132*reach-.179*open;
      turn=-.205*set;
    }else if(key==='protective_gear'||key==='second_wind'){
      nod=.117*set;
      x=.112*reach;
      bank=-.093*set;
      turn=.406*reach;
      rear=.087;
    }else if(key==='firefighter_technique'){
      z=.094*set;
      nod=.161*set;
      pitch=.117*reach;
      turn=.181*reach;
      toe=.116;
    }
  }
  stance.wide+=width*flat;
  stance.z+=toe*flat*stance.frontWidth;
  stance.rearZ+=rear*flat*stance.backWidth;
  return {x,y,z,turn,bank,pitch,nod};
}
