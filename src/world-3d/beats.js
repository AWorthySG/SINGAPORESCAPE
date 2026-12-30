import { clamp } from '../preview-3d/camera.js';

// HERO_CLIPS stores the main-hand contacts first, even on the variants
// that start on the other side. Keep time order separate from hand order.
// Closely paired blades use one crossing stroke, not two one-frame jerks.
// A shot has to arrive before the clip finishes, even on the last
// release of a fast combo. Reactions and study controls share this time.
export const flightSpan=release=>Math.min(.263,(1-release)*.674);

const rhythms=new WeakMap();
const normalBeat=[{at:.53,hand:0}];
function sequence(beats) {
  if(!beats?.length)return normalBeat;
  if(rhythms.has(beats))return rhythms.get(beats);
  const order=beats.map((at,i)=>({at,hand:i%2})).sort((a,b)=>a.at-b.at);
  const result=[];
  for(const beat of order) {
    const prev=result[result.length-1];
    if(prev&&beat.at-prev.at<.056&&prev.hand!==beat.hand) {
      prev.both=true;
      prev.at=(prev.at+beat.at)*.5;
    } else result.push(beat);
  }
  rhythms.set(beats,result);
  return result;
}
// Multiple melee contacts only. A shotgun volley, area damage or a
// passive extra strike still comes from the original single release.
const repeated={dinner_rush:3,finishing_cut:3,overtime:2,never_skip_leg_day:1,
  queue_marshal_b:2,karung_guni_b:3,assassinate:3,cutlass_flurry:3,sea_legs:2,berserk_rage:2,
  champions_wrath:3,iron_tempest:3,phalanx:4,rampage:4,rend:2,adrenaline_rush:2,twin_fists:2,grand_finale:5};
const multi=[null,null,[.355,.672],[.262,.509,.753],[.222,.417,.613,.807],[.199,.354,.507,.66,.811]];
// Several rolls can be delivered by the same physical pass. Wind up
// once and group the shortest cuts in pairs, with time to return to guard.
// Pass the primary impact at the centre of the strip. No damage events
// or projectiles are generated here.
const flurries={
  broadside:[.245,.484,.74],
  thousand_cuts:[.256,.525,.728],
  feral_frenzy:[.251,.413,.565,.749],
  hundred_fists:[.221,.38,.525,.738],
};
export function actionBeats(id,beats,count){
  if(Object.hasOwn(flurries,id)&&(!count||count>1)){
    const chain=flurries[id];
    if(chain.length>(beats?.length||1))return chain;
  }
  if(!id||!Object.hasOwn(repeated,id))return beats;
  const n=Math.min(5,count||repeated[id]);
  return n>(beats?.length||1)?multi[n]:beats;
}
export function contactPose(u,beats,id,count) {
  beats=actionBeats(id,beats,count);
  const seq=sequence(beats);
  let i=0;
  while (i+1<seq.length && u>(seq[i].at+seq[i+1].at)*.5)i++;
  const {at,hand,both}=seq[i];
  const start=i===0?0:(seq[i-1].at+at)*.5;
  const end=i===seq.length-1?1:(at+seq[i+1].at)*.5;
  const swing=u<=at?.53*(u-start)/Math.max(.0001,at-start):
    .53+.47*(u-at)/Math.max(.0001,end-at);
  return {swing:clamp(swing,0,1),hitIndex:i,hitCount:seq.length,hand,both,nextHand:seq[i+1]?.hand};
}

