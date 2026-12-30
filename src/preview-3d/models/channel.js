import {arm,ease} from './joints.js';
import {spellPages} from './offhand.js';
import {focus} from './foci.js';
import {track} from './leverage.js';
import {socket} from './contact.js';

// The Sorcerer's casting primer is part of the basic costume. A fitted
// off-hand takes its place and continues to own the grip and page turn.
const primer={guardPattern:{id:'sorcerer-study',tome:true,c:0x542963,shadow:0x301934,
  edge:0xffbe56,gem:0xff78b4,shine:0xffedbe,rank:2,mark:'moon',seed:17}};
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

// Direct the crystal at one emitter position from different wrist angles.
// Inverse of the local Y-X-Z weapon mount at contact. The Wizard lifts a
// braced shaft from low guard. A Sorcerer can pinch, hook or draw inward.
const angles={
  elemental_bolt:[-.096,1.103,.097],arcane_power:[.171,1.739,-.073],
  hex:[-.233,1.429,.128],dark_pact:[.326,1.794,-.117],
  soul_siphon:[.132,1.112,-.059],sorcerer_technique:[-.19,1.249,.164],
};
function castingGrip(id,skill,reach){
  const [a,b,c]=crystals[id],pose=angles[skill];
  if(!pose)return [a,b,c-reach,0,Math.PI*.5,0];
  const [yaw,pitch,roll]=pose;
  const h=reach*Math.cos(roll),dx=-reach*Math.sin(roll),d=h*Math.sin(pitch);
  return [a-dx*Math.cos(yaw)-d*Math.sin(yaw),b-h*Math.cos(pitch),
    c-d*Math.cos(yaw)+dx*Math.sin(yaw),yaw,pitch,roll];
}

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
  if(skill==='elemental_bolt'){
    return track(t,[[0,atRest],[.156,[-.339,.589,.46,-.393,.872,.197]],
      [.293,[-.195,.445,.582,-.296,1.94,.233]],
      [.403,[-.133,.571,.63,-.197,1.8,.176]],[.53,bolt,1.085],
      [.659,[-.248,1.069,.563,-.131,.55,.143]],[.819,across],[1,atRest]]);
  }
  const hex=skill==='hex',siphon=skill==='soul_siphon',pact=skill==='dark_pact';
  const strong=skill==='arcane_power',cover=skill==='sorcerer_technique';
  const load=hex?across:strong?high:pact?inner:cover?ward:ready;
  const wind=hex?[-.431,1.043,.512,-.434,.388,.57]:cover?across:pact?high:siphon?stamp:strong?out:[-.597,.894,.23,-.49,-.077,.329];
  const after=siphon?[-.338,.886,.54,-.283,.672,.119]:
    pact?[-.35,.802,.512,.622,1.287,-.242]:
    hex?[-.423,.809,.554,.782,1.648,-.125]:
    cover?ward:[-.221,strong?.752:.906,.565,.346,1.773,-.034];
  return track(t,[[0,atRest],[.187,load],[.316,wind],[.53,bolt,1.48],
    [.623,after],[.8,siphon||pact?inner:cover?across:ready],[1,atRest]]);
}
export function cast(m,p) {
  const {t,id,time,kit,skill,release,trim,tuck,stride}=p;
  const wizard=id==='wizard',reach=wizard?.806:.662;
  const sky=skill==='wizard_meteor'||skill==='chaos_storm';
  const [x,y,z,turn,angle,tilt]=raise(p,castingGrip(id,skill,reach),sky);
  const load=pulse(t,.036,.27,.445),drive=pulse(t,.317,.468,.53);
  const stop=pulse(t,.53,.619,.738),settle=pulse(t,.663,.798,.971);
  const pull=skill==='soul_siphon'||skill==='dark_pact';
  const u=2*Math.PI*ease(t,.052,.502);
  const circle=(ease(t,.051,.194)-ease(t,.366,.503))*(p.support?.481:1);
  const back=p.hit?1-ease(t,0,.31):0;
  const next=p.hit+1<p.total?ease(t,.693,1):0;
  const keep=back+next,loose=1-(p.flow?.open??p.active);
  // A staff is levered up from below. A wand can turn its tip all
  // the way around the wrist before opening the fingers to release.
  const grip=wizard?[x-.08*load+.05*drive-.038*settle,
    y+.132*load-.088*drive-.09*stop+.066*settle,
    z+.101*load+.061*drive-.083*stop+.049*settle]:
    [x+.211*Math.cos(u)*circle+.131*stop,
      y+.171*Math.sin(u)*circle-.048*stop,
      z+.178*circle-.068*stop];
  const returnTo=wizard?ready:across;
  for(let i=0;i<3;i++)grip[i]+=(returnTo[i]-grip[i])*keep;
  grip[2]+=.069*stride*loose;
  const yaw=turn+(wizard?-.266*load+.122*stop:.571*circle*Math.cos(u)+.384*stop-.193*settle)
    +(returnTo[3]-turn)*keep;
  const pitch=angle+(wizard?-.24*load-.266*drive+.139*stop-.081*settle:
    -.413*circle*Math.sin(u)+.132*stop-.126*settle)
    +(returnTo[4]-angle)*keep;
  const roll=tilt+(wizard?.19*load-.098*stop:circle*.578-.271*stop+.152*settle)
    +(returnTo[5]-tilt)*keep;
  arm(m,-1,grip,trim);
  const channel=pulse(t,.109,.467,.842);
  m.group(...grip,yaw,()=>{
    focus(m,wizard,time,kit?.pattern,.54*release+.46*channel);
    socket(m,id,0,reach,0);
  },1,pitch+.615*tuck,roll);
  // The balancing hand begins the gathering gesture before the wrist turns.
  // Draw a siphoned spell back towards the heart, or support the tome.
  const gather=pulse(t,.001,.251,.473),reachOut=pulse(t,.243,.476,.893);
  const receive=(skill==='soul_siphon'||skill==='dark_pact'||!!p.recovery)?pulse(t,.494,.708,.963):0;
  const wide=skill==='arcane_power'||skill==='hex'||skill==='chaos_storm';
  const defend=skill==='mana_shield'||skill==='sorcerer_technique';
  const hand=[.448-.275*gather+(wide?.157:defend?-.294:-.202)*reachOut-.293*receive,
    .529+(skill==='dark_pact'?.465:.191)*gather+(sky?.624:defend?.395:.292)*reachOut+.102*receive,
    .256+.232*gather+(sky||wide?.195:.419)*reachOut-.041*receive-.061*stride*loose];
  hand[0]+=(wizard?.094:-.157)*stop+.037*keep;
  hand[1]+=(pull?.172:.069)*settle+.166*keep-.042*stop;
  hand[2]+=.079*drive-.083*stop+.113*keep;
  if(wizard&&skill==='elemental_bolt'&&!kit?.guardPattern?.tome){
    // The back hand travels with a point on the butt until the staff
    // lifts past level. Catch on the way up and let go during the recoil.
    const hold=ease(t,.061,.298)-ease(t,.562,.764);
    const dist=-.264,h=Math.cos(roll)*dist,dx=-Math.sin(roll)*dist;
    const a=pitch+.615*tuck,d=h*Math.sin(a);
    hand[0]+=(grip[0]+dx*Math.cos(yaw)+d*Math.sin(yaw)-hand[0])*hold;
    hand[1]+=(grip[1]+h*Math.cos(a)-hand[1])*hold;
    hand[2]+=(grip[2]-dx*Math.sin(yaw)+d*Math.cos(yaw)-hand[2])*hold;
  }else if(wizard&&!sky&&!defend&&!p.recovery&&!kit?.guardPattern?.tome){
    // Catch the lower end in the free hand during the wind-up and
    // open it as the weighted end rolls forward.
    const brace=.754*pulse(t,.084,.253,.482);
    hand[0]+=(grip[0]+.293-hand[0])*brace;
    hand[1]+=(grip[1]-.21-hand[1])*brace;
    hand[2]+=(grip[2]+.166-hand[2])*brace;
  }
  const book=id==='sorcerer'&&!kit?.guardPattern&&!kit?.shield&&!kit?.dual?primer:kit;
  if(book?.guardPattern?.tome){
    hand[0]=Math.max(.315,hand[0]);
    hand[1]=Math.min(.633,hand[1]);
  }
  arm(m,1,hand,trim);
  spellPages(m,book,hand,time,t,p.active);
}
