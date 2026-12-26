import { clamp } from '../preview-3d/camera.js';

// HERO_CLIPS stores the main-hand contacts first, even on the variants
// that start on the other side. Keep time order separate from hand order.
// Closely paired blades use one crossing stroke, not two one-frame jerks.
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
export function contactPose(u,beats) {
  const seq=sequence(beats);
  let i=0;
  while (i+1<seq.length && u>(seq[i].at+seq[i+1].at)*.5)i++;
  const {at,hand,both}=seq[i];
  const start=i===0?0:(seq[i-1].at+at)*.5;
  const end=i===seq.length-1?1:(at+seq[i+1].at)*.5;
  const swing=u<=at?.53*(u-start)/Math.max(.0001,at-start):
    .53+.47*(u-at)/Math.max(.0001,end-at);
  return {swing:clamp(swing,0,1),hitIndex:i,hitCount:seq.length,hand,both};
}

