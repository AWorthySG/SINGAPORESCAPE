// The practice district uses the original move book. Reach, damage and
// recovery below apply only to its loan weapons, never to a saved character.
import { CLASSES } from '../data/classRoster.js';
import { abilitiesFor, CLASS_TECHNIQUES } from '../data/abilities.js';
import { JOB_KITS } from '../data/jobs/index.js';
import { abilityTiming } from '../game/skillTiming.js';

const practiceText={
  elemental_bolt:'Cast a powerful fire bolt from your practice staff.',
  quickdraw:'Fire three quick shots, alternating between your two revolvers.',
  arrow_rain:'Drop six volleys on the target area. The rain continues even if the first foe falls.',
  heroic_strike:'Deliver a heavy overhead strike to your target and all foes within 3 metres of it.',
};
const practice={
  swordsman:[1.85,6,.54], rogue:[1.57,3,.32], corsair:[1.85,4,.37],
  paladin:[1.9,6,.64], knight:[3,7,.68], berserker:[2.2,8,.78],
  juggernaut:[2.1,10,.96], gladiator:[2.5,8,.83], lancer:[4,7,.72],
  brawler:[1.56,3,.31], samurai:[2.25,7,.62], halberdier:[3,8,.82],
  monk:[1.5,3,.3], merchant:[7,5,.66], archer:[7.5,5,.76],
  ranger:[9,8,.94], pistoler:[6.8,3,.32], sniper:[10.5,10,1.16],
  ninja:[6.4,3,.34], wizard:[7.8,6,.81], sorcerer:[7.6,6,.76],
  priest:[7.7,6,.77], zealot:[7.3,6,.76], dancer:[3,5,.53],
  hawker:[2,5,.51], fisher:[8,6,.8], tailor:[7.4,5,.61],
  delivery_rider:[2.15,5,.5], tuition_teacher:[7.5,6,.77], civil_servant:[1.95,7,.74],
  policeman:[2.12,5,.51], ns_regular:[8.4,4,.48], unemployed:[2.45,6,.62],
  firefighter:[7.7,4,.52], staff_nurse:[7.2,5,.65], estate_technician:[1.95,7,.69],
  bus_captain:[2.85,9,.88], barber:[1.6,4,.39], florist:[7.4,6,.76],
  wildlife_rescuer:[6.8,6,.75], social_influencer:[7,5,.62], financial_advisor:[7.4,6,.76],
  property_agent:[2.45,6,.65], middle_manager:[8,5,.59], startup_founder:[7.5,5,.65],
  personal_trainer:[1.88,8,.78], grab_driver:[2.45,7,.67], kopitiam_barista:[7,6,.72],
  mrt_controller:[7.7,6,.69], queue_marshal:[2.6,6,.64], durian_seller:[2.1,8,.79],
  wedding_emcee:[7.8,6,.76], carpark_attendant:[7.1,5,.59], karung_guni:[2.32,7,.67],
  event_photographer:[8.6,7,.87], bubble_tea_barista:[7.38,5,.63], karaoke_host:[7.4,6,.75],
};

function job({id,name,style,weapon,desc}) {
  const skills=[...abilitiesFor(style,id),CLASS_TECHNIQUES[id]].map((a,index)=>{
    const timing=abilityTiming(a);
    const fieldDesc=a.desc.replaceAll('tiles','metres').replaceAll(' tile',' metre');
    return {...a, fieldDesc, desc:practiceText[a.id]||fieldDesc, slot:index+1, costSP:timing.sp, cooldown:timing.cdMs/1000,
      cast:timing.castMs/1000, code:a.alternate?'T':a.key, attack:a.kind==='attack'?a:a.strike};
  });
  const [range,damage,seconds]=practice[id];
  return {id,name,style,weapon,range,damage,seconds,skills,
    desc:(JOB_KITS[id]?.summary||desc).replaceAll('tiles','metres').replaceAll(' tile',' metre'),
    ride:skills.find(a=>a.ride)?.ride};
}
export const ROSTER=CLASSES.map(job);
const jobs=new Map(ROSTER.map(j=>[j.id,j]));
export const jobById=id=>jobs.get(id);
