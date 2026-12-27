import { grab_driver,delivery_rider,bus_captain } from './rides.js';
import { social_influencer,karaoke_host,wedding_emcee,event_photographer } from './stage.js';
import { karung_guni,estate_technician } from './repair.js';
import { personal_trainer,fisher,florist,tailor,barber } from './craft.js';
import { policeman,ns_regular,unemployed,queue_marshal } from './patrol.js';
import { tuition_teacher,civil_servant,financial_advisor,property_agent,middle_manager,startup_founder,carpark_attendant } from './office.js';
import { mrt_controller } from './transit.js';
import { hawker,durian_seller,bubble_tea_barista,kopitiam_barista } from './market.js';
import { firefighter,staff_nurse,wildlife_rescuer } from './rescue.js';

import { swordsman,rogue,samurai,gladiator } from './duel.js';

import { paladin,knight,lancer,halberdier } from './orders.js';

import { juggernaut,berserker,corsair } from './heavy.js';

import { brawler,monk,merchant } from './martial.js';

import { archer,ranger } from './archery.js';

import { pistoler,sniper } from './gunplay.js';

import { dancer,ninja } from './silk.js';

import { wizard,sorcerer } from './arcane.js';

import { priest,zealot } from './faith.js';

const catalogue={
  priest,zealot,
  wizard,sorcerer,
  dancer,ninja,
  pistoler,sniper,
  archer,ranger,
  brawler,monk,merchant,
  juggernaut,berserker,corsair,
  paladin,knight,lancer,halberdier,
  swordsman,rogue,samurai,gladiator,
  grab_driver,delivery_rider,bus_captain,
  social_influencer,karaoke_host,wedding_emcee,event_photographer,
  karung_guni,estate_technician,
  personal_trainer,fisher,florist,tailor,barber,
  policeman,ns_regular,unemployed,queue_marshal,
  tuition_teacher,civil_servant,financial_advisor,property_agent,middle_manager,startup_founder,carpark_attendant,
  mrt_controller,
  hawker,durian_seller,bubble_tea_barista,kopitiam_barista,
  firefighter,staff_nurse,wildlife_rescuer,
};
export function motionFor(cls,skill){
  if(!skill||skill.kind==='passive'||!Object.hasOwn(catalogue,cls))return;
  if(!skill.cls&&cls==='dancer'&&['crack','tempo','brace','grand_finale'].includes(skill.id))return dancer;
  if(skill.cls!==cls)return;
  return catalogue[cls];
}
