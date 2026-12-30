import {ease} from './joints.js';

const arc=(t,a,b,c)=>ease(t,a,b)-ease(t,b,c);

// Work from each skill's actual contact markers. The ankles stay set
// for the whole volley. One short impulse can then travel from the
// firing wrist to the shoulder without popping the body up between shots.
export function shootingStance(id,p,stance,flat) {
  const t=p.swing||0,first=!p.hitIndex,last=(p.hitIndex||0)+1===(p.hitCount||1);
  const hold=(a,b,c,d)=>(first?ease(t,a,b):1)-(last?ease(t,c,d):0);
  const base=hold(.021,.311,.789,.99);
  const seat=hold(.132,.412,.697,.926);
  const back=arc(t,.53,.647,.804);
  const skill=p.skillId;
  let x=0,y=0,z=0,turn=0,pitch=0,bank=0,nod=0,width=0;
  if(id==='pistoler'){
    const side=(p.hand??p.hitIndex??0)%2?1:-1;
    const snap=arc(t,.126,.467,.766);
    if(skill==='quickdraw'){
      const hip=first?arc(t,0,.168,.391):0;
      turn=side*(.189*snap-.13*back)-.231*hip;
      x=-.064*hip+.041*side*snap;
      y=-.06*hip+.021*snap;
      bank=.113*hip-.047*side*snap;
      z=.049*snap;
    }else if(skill==='fan_the_hammer'){
      width=.049;
      y=-.062*base;
      z=-.039*seat;
      turn=-.168*base+.066*side*back;
      pitch=.071*seat-.054*back;
      bank=-.049*seat;
    }else if(skill==='bullet_hell'){
      width=.113;
      y=-.079*base+.03*back;
      z=.091*seat;
      x=side*(.053*snap-.019*back);
      turn=side*(.286*snap-.103*back);
      bank=side*(-.078*snap+.047*back);
      pitch=.093*base-.094*back;
      stance.heel+=.219*flat*seat;
    }else if(skill==='dive_roll'){
      y=-.032*base;
      z=.044*seat;
      turn=side*.124*snap;
      width=.036;
    }else if(skill==='pistoler_technique'){
      width=.087;
      x=.068*base;z=-.093*base;
      bank=-.107*base;
      pitch=.128*seat;
      nod=.095*seat;
    }else if(skill==='second_wind'){
      const air=arc(t,.131,.417,.854);
      y=.052*air;
      pitch=-.091*air;
      turn=-.261*arc(t,0,.36,.71)+.186*arc(t,.46,.69,.947);
    }
  }else if(skill==='hold_breath'){
    // Reach a still point before the shot, with just a soft exhalation
    // as the bolt hand leaves the stock.
    const inhale=hold(.021,.306,.64,.896),release=arc(t,.578,.758,1);
    y=.057*inhale-.033*release;
    z=-.022*inhale+.043*release;
    turn=-.142*seat;
    nod=-.048*arc(t,.024,.217,.408)+.038*release;
    pitch=-.069*arc(t,.024,.217,.408)+.063*release;
  }else if(skill==='ghillie'||skill==='sniper_technique'){
    const low=skill==='ghillie';
    const kneel=hold(.022,.285,.813,.986);
    width=low?.067:.04;
    y=-(low?.064:.122)*kneel;
    z=(low?-.109:.108)*kneel;
    x=(low?-.101:.092)*kneel;
    turn=(low?-.262:.157)*base;
    bank=(low?.117:-.044)*base;
    stance.rearZ+=(low?.036:.167)*flat*kneel;
    stance.heel+=(low?.192:.626)*flat*kneel;
    stance.z+=(low?.126:.046)*flat*seat;
  }else if(skill==='collateral'){
    width=.091;
    y=-.054*base-.027*back;
    z=.13*seat-.087*back;
    x=.061*base;
    turn=-.208*base;
    pitch=-.078*back+.052*arc(t,.681,.778,.931);
    stance.heel+=.303*flat*seat;
  }else if(skill==='deadshot'){
    z=.096*seat;
    y=-.038*base;
    turn=-.114*base;
    stance.heel+=.234*flat*seat;
    stance.z+=.092*flat*seat;
  }else if(skill==='second_wind'){
    const rise=arc(t,.086,.483,.918);
    y=.061*rise;
    turn=.38*rise;
    pitch=-.082*rise;
    nod=.132*rise;
  }
  stance.wide+=flat*width;
  return {x,y,z,turn,pitch,bank,nod};
}
