import {ease} from './joints.js';
const arc=(t,a,b,c)=>ease(t,a,b)-ease(t,b,c);

// The Archer shoots on the move. The Ranger draws the heavier bow from
// the ground up and checks the wind or the sight picture while planted.
export function bowStance(id,p,stance,flat){
  const t=p.swing||0,hit=p.hitIndex||0,last=hit+1>=(p.hitCount||1);
  const hold=(a,b,c,d)=>(hit?1:ease(t,a,b))-(last?ease(t,c,d):0);
  const set=hold(.015,.328,.746,.983),still=hold(.254,.44,.637,.834);
  const follow=arc(t,.53,.652,.816);
  const across=arc(t,.135,.426,.627)-arc(t,.53,.739,.911);
  let turn=0,x=0,y=0,z=0,bank=0,pitch=0,nod=0;
  let width=0,rear=0,front=0,heel=0;
  switch(p.skillId){
    case 'quick_volley': {
      const d=hit%2?-1:1;
      turn=-.182*set;
      bank=.078*d*across;
      x=.083*d*across;
      z=.082*set+.023*follow;
      front=.084;
      break;
    }
    case 'eagle_eye':
      turn=-.115*set;
      pitch=-.046*still;
      y=.061*set;
      z=-.069*still;
      nod=-.038*still;
      rear=.057;
      break;
    case 'disengage':
      turn=-.227*set;
      bank=.146*set;
      pitch=-.146*still;
      nod=.11*still;
      x=-.087*still;
      z=-.217*set-.057*follow;
      rear=.201;
      break;
    case 'arrow_rain':
      turn=.196*set;
      pitch=-.129*set;
      nod=-.129*still;
      z=-.081*set;
      x=.074*still;
      rear=.089;
      width=.067;
      break;
    case 'archer_technique':
      turn=.269*set;
      pitch=.104*set;
      y=-.072*set;
      z=.132*still;
      front=.139;
      rear=.052;
      width=.053;
      heel=.433;
      break;
    case 'aimed_shot':
      z=.062*set;
      turn=-.212*still;
      x=.054*set;
      front=.112;
      break;
    case 'steady_aim':
      pitch=-.106*arc(t,.024,.331,.804);
      nod=.13*still;
      x=-.087*set;
      z=-.056*set;
      break;
    case 'camouflage':
      bank=.152*still;
      nod=.197*still;
      pitch=.104*still;
      x=-.096*set;
      z=-.103*set;
      rear=.141;
      width=.058;
      break;
    case 'deadeye':
      turn=-.174*set;
      pitch=.056*still;
      y=-.074*set;
      z=.146*still;
      front=.168;
      width=.073;
      heel=.333;
      break;
    case 'ranger_technique':
      turn=.473*across;
      x=.117*across;
      bank=.102*across;
      nod=-.083*still;
      break;
    case 'second_wind':
      turn=(id==='ranger'?.496:-.264)*set;
      nod=(id==='ranger'?-.143:.196)*still;
      y=.042*still;
  }
  stance.wide+=flat*width;
  stance.z+=front*flat*stance.frontWidth;
  stance.rearZ+=rear*flat*stance.backWidth;
  stance.heel+=heel*flat*still;
  return {x,y,z,turn,bank,pitch,nod};
}
