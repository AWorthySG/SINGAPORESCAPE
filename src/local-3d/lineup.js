import { CLASSES,CLASS_BY_ID } from '../data/classRoster.js';
import { gearFor } from '../world-3d/kit.js';
import { dress } from '../gallery-3d/outfits.js';
import { classRows } from './play.js';

export const validClass=id=>typeof id==='string'&&Object.hasOwn(CLASS_BY_ID,id);
export const roster=classRows(CLASSES);
export function wear(host,seat,i){
  const {cls}=seat,game=host.ui?.game;
  const kit=!i&&game?.jobClass===cls?gearFor(game,cls):dress({classId:cls},host.lookFor?.(cls)).kit;
  const from=host.costumes?.find(m=>m.cls===cls);
  return {...seat,kit,ammo:from?.ammo,roundId:from?.roundId,spell:from?.spell};
}
