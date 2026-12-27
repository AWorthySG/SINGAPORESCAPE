import { firefighter,staff_nurse,wildlife_rescuer } from './rescue.js';

const catalogue={firefighter,staff_nurse,wildlife_rescuer};
export function motionFor(cls,skill){
  if(!skill||skill.kind==='passive'||skill.cls!==cls||!Object.hasOwn(catalogue,cls))return;
  return catalogue[cls];
}
