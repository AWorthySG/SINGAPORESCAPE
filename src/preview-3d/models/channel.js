import {arm,ease} from './joints.js';
import {spellPages} from './offhand.js';
import {focus} from './foci.js';
import {track} from './leverage.js';
import {socket} from './contact.js';

export const crystals={wizard:[-.26,1.04,1.4],sorcerer:[-.22,.96,1.25]};
const atRest=[-.501,.612,.222,0,.283,.129];
const ready=[-.585,.787,.356,-.298,.263,.204];
const across=[-.294,.698,.494,.333,.671,-.613];
const stamp=[-.497,.572,.443,-.289,.093,.101];
const high=[-.552,1.121,.354,-.512,-.126,.372];
const inner=[-.177,.724,.489,.296,.926,-.314];
const out=[-.653,.822,.423,-.783,.841,.371];
const ward=[-.306,.913,.598,.329,.374,-.733];
const flare=[-.414,1.202,.554,-.198,.19,-.19];
const pulse=(t,a,b,c)=>ease(t,a,b)-ease(t,b,c);

// Follow the weight of the staff head with the wrist. A wand can make a
// tighter cut. Keep the crystal at the actual bolt origin at the contact.
function raise(p,bolt,sky){
  const {id,skill,t}=p;
  if(!t)return atRest;
  if(sky) {
    const circle=id==='sorcerer';
    return track(t,[[0,atRest],[.181,circle?across:stamp],[.309,circle?out:ready],[.501,circle?high:flare],
      [.577,flare],[.733,circle?across:inner],[.896,ready],[1,atRest]]);
  }
  if(p.recovery){
    return track(t,id==='wizard'?
      [[0,atRest],[.243,inner],[.408,ward],[.55,high],[.71,out],[.824,stamp],[1,atRest]]:
      [[0,atRest],[.233,out],[.448,ward],[.633,inner],[.823,across],[1,atRest]]);
  }
  if(skill==='mana_shield'||skill==='wizard_technique'){
    const protect=skill==='mana_shield';
    return track(t,[[0,atRest],[.239,protect?across:high],[.49,protect?ward:inner],
      [.581,protect?[-.375,.907,.551,.32,.191,-.731]:inner],[.811,ready],[1,atRest]]);
  }
  const hex=skill==='hex',siphon=skill==='soul_siphon',pact=skill==='dark_pact';
  const strong=skill==='arcane_power',cover=skill==='sorcerer_technique';
  const load=hex?out:strong?high:pact?inner:cover?ward:ready;
  const wind=hex||cover?across:pact?high:siphon?stamp:strong?out:[-.597,.894,.23,-.49,-.077,.329];
  const after=siphon?[-.176,.944,.646,.122,1.54,.072]:
    cover?ward:[hex?-.091:-.221,strong?.752:.906,.565,.346,1.773,-.034];
  return track(t,[[0,atRest],[.187,load],[.316,wind],[.53,bolt,1.48],
    [.623,after],[.8,siphon||pact?inner:cover?across:ready],[1,atRest]]);
}
export function cast(m,p) {
  const {t,id,time,kit,skill,release,trim,tuck,stride}=p;
  const wizard=id==='wizard',reach=wizard?.806:.662;
  const [a,b,c]=crystals[id];
  const sky=skill==='wizard_meteor'||skill==='chaos_storm';
  const [x,y,z,yaw,pitch,roll]=raise(p,[a,b,c-reach,0,Math.PI*.5,0],sky);
  const grip=[x,y,z+.069*stride*(1-p.active)];
  arm(m,-1,grip,trim);
  const channel=pulse(t,.109,.467,.842);
  m.group(...grip,yaw,()=>{
    focus(m,wizard,time,kit?.pattern,.54*release+.46*channel);
    socket(m,id,0,reach,0);
  },1,pitch+.615*tuck,roll);
  // The free hand begins the gathering gesture before the wrist turns.
  // Draw a siphoned spell back towards the heart, or support the tome.
  const gather=pulse(t,.001,.251,.473),drive=pulse(t,.298,.497,.894);
  const receive=(skill==='soul_siphon'||skill==='dark_pact'||!!p.recovery)?pulse(t,.494,.708,.963):0;
  const wide=skill==='arcane_power'||skill==='hex'||skill==='chaos_storm';
  const defend=skill==='mana_shield'||skill==='sorcerer_technique';
  const hand=[.448-.275*gather+(wide?.157:defend?-.294:-.202)*drive-.293*receive,
    .529+(skill==='dark_pact'?.465:.191)*gather+(sky?.624:defend?.395:.292)*drive+.102*receive,
    .256+.232*gather+(sky||wide?.195:.419)*drive-.041*receive-.061*stride*(1-p.active)];
  if(kit?.guardPattern?.tome){
    hand[0]=Math.max(.315,hand[0]);
    hand[1]=Math.min(.633,hand[1]);
  }
  arm(m,1,hand,trim);
  spellPages(m,kit,hand,time,t,p.active);
}
