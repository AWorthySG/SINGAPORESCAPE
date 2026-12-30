import {exchange} from './exchange.js';
import {balance} from './balance.js';
import {track} from './leverage.js';

// A guard, a point-first thrust, a sliding bind and a descending diagonal
// cut. Keep the cross-guard in front of the hand, including the recovery.
export function swordMotion(p){
  const {t,skill,stride,ready,release,active,tuck}=p;
  const high=skill==='swordsman_technique',guard=p.support;
  const top=skill==='heroic_strike',lunge=skill==='riposte',low=skill==='battle_focus';
  const idle=[-.484,.568,.236,-.682,.527,.213];
  const set=[-.458,.696,.428,-.208,.646,-.239];
  const line=[-.348,.757,.462,.043,.545,-.481];
  const rest=[-.441,.61,.461,-.379,.483,-.123];
  let frames;
  if(guard) {
    const cover=high?[-.423,.904,.509,.119,.157,-.917]:
      p.recovery?[-.391,.611,.493,-.181,.276,.038]:line;
    const yieldToBlow=cover.slice();
    yieldToBlow[1]-=.06;yieldToBlow[2]-=.084;yieldToBlow[4]+=.069;
    frames=[[0,idle],[.212,rest],[.413,cover],[.592,yieldToBlow],[.714,cover],[1,idle]];
  }else if(lunge){
    // Catch at the forte, extend the elbow and bring the hilt home
    // along the same line. The buckler clears the point before extension.
    frames=[[0,idle],[.205,line],[.309,[-.516,.687,.332,.494,1.353,.016]],
      [.53,[-.113,.734,.67,.067,1.376,.012],1.2],[.594,[-.094,.733,.721,.019,1.421,-.016]],
      [.784,[-.296,.616,.509,.226,1.289,.019]],[1,idle]];
  }else if(top) {
    frames=[[0,idle],[.194,[-.602,.787,.202,-.952,.571,.246]],
      [.312,[-.462,1.23,.426,-.283,-.066,.324]],
      [.437,[-.332,1.055,.563,-.331,.568,.19]],[.53,[-.16,.816,.642,-.121,1.307,.062],1.52],
      [.682,[-.113,.487,.574,.531,1.712,-.067]],
      [.862,[-.453,.453,.408,.289,1.231,.133]],[1,idle]];
  }else{
    frames=[[0,idle],[.28,[-.641,low?.72:.899,.171,-1.41,low?1.325:.899,.27]],
      [.419,[-.506,low?.699:.839,.431,-.924,1.154,.185]],
      [.53,[-.185,low?.579:.701,.621,.041,1.45,.005],1.128],
      [.691,[.091,low?.75:.501,.496,low?1.54:1.325,low?1.413:1.756,-.134]],
      [.849,[-.21,.479,.464,.459,1.144,.127]],[1,idle]];
  }
  const [x,y,z,yaw,pitch,roll]=track(t,frames),motion=(1-active)*stride;
  return balance(p,{hand:[x,y+.027*motion,z+.056*motion],yaw,pitch:pitch*(1-tuck),roll,
    arc:guard?0:p.flow?.unwind||0,lift:ready,block:guard?active:lunge?ready:0,
    high:high?active:0,strike:guard?0:release,guard});
}

// A dagger and the opposing parrying hand share the same contact clock.
// The arm behind the stroke recovers to a high guard, ready to take over
// without dropping both wrists at the turnaround of a flurry.
export function knifeMotion(p,d) {
  const {side,skill,t,stride,active}=p;
  const thrust=skill==='backstab'||skill==='shadow_step';
  const cross=p.both||skill==='vanish'||skill==='rogue_technique';
  const cut=!p.support&&(d===side||cross);
  const guard=[d*.354,.767,.402,d*.254,.517,d*-.293];
  const rest=[d*.464,.537,.281,d*.43,.74,-d*.245];
  const first=!p.hit,last=p.hit+1===p.total;
  const start=first?rest:guard,end=last?rest:guard;
  const feint=skill==='rogue_technique';
  const lift=[.598*d,feint?.633:.86,.183,1.279*d,thrust?1.189:.61,-.201*d];
  const height=(p.hit%2?.613:.793)+(cross?.131*d:0);
  const deliver=[(cross?.066:.184)*d,height,thrust?.752:.677,-d*(cross?.47:.107),1.409,-.129*d];
  const stop=[(cross?-.127:thrust?.127:-.013)*d,height+(feint?.109:-.088),.604,
    (thrust?-.041:-1.288)*d,1.644,-.145*d];
  const counter=[.357*d,.824,.443,d*.397,.385,-.231*d];
  const frames=p.recovery?[[0,rest],[.305,lift],[.616,[.336*d,.628,.468,-d*.52,.764,-d*.592]],[1,rest]]:
    cut?[[0,start],[.26,lift],[.53,deliver,1.433],[.661,stop],[.847,guard],[1,end]]:
    [[0,start],[.29,counter],[.559,[.503*d,.65,.186,.815*d,.53,-.156*d]],[1,end]];
  const [x,y,z,yaw,pitch,roll]=track(t,frames);
  const idle=1-(p.flow?.open??active);
  return exchange(p,{hand:[x,y,z+.076*d*stride*idle],yaw,pitch,roll,cut},d);
}
