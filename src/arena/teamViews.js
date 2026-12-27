// Shared card data for the offline gallery and the party panel. Keep
// WebGL, the 3D world and the party client out of these descriptions.
import { CLASSES } from '../data/classRoster.js';
import { raidKit, raidPair, RAID_BOSSES } from './islandRaid.js';

export const duoDuration=4.75;
export const duoSteps=[.482,1.753,2.596];
const regular=new Set(['Second wind','Hold the line','Quick change','Open flank','Guard crusher','Double strike']);
const duos=new Map();
export function partners(cls){
  if(!duos.has(cls)){
    const choices=[];
    for(const {id,name} of CLASSES){
      const skill=raidPair(cls,id);
      if(skill)choices.push({id,name,skill,special:!regular.has(skill.name)});
    }
    choices.sort((a,b)=>Number(b.special)-Number(a.special)||a.name.localeCompare(b.name));
    duos.set(cls,choices);
  }
  return duos.get(cls);
}
export function linked(a,b,bossId='merlion'){
  const pair=raidPair(a?.cls,b?.cls);
  if(!pair)return null;
  const members=[a,b];
  const boss=Object.hasOwn(RAID_BOSSES,bossId)?RAID_BOSSES[bossId]:RAID_BOSSES.merlion;
  return {type:'duet',pair,boss,members,period:duoDuration,
    steps:[raidKit(a.cls),raidKit(b.cls),pair],name:pair.name};
}
export function duoLabel(s,t){
  const v=t%duoDuration;
  if(v<duoSteps[0])return s.boss.name;
  if(v<duoSteps[1])return s.steps[0].name;
  if(v<duoSteps[2])return s.steps[1].name;
  return s.pair.name;
}

