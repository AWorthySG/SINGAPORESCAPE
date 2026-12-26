// Keep the district independent of the item registries, saved gear and XP.
// The action bar, linked effects, SP costs and base timings belong to the
// normal game. Only the practice weapons and their animation lengths live here.
import { abilitiesFor, CLASS_TECHNIQUES } from '../data/abilities.js';
import { abilityTiming } from '../game/skillTiming.js';

const practiceText={
  elemental_bolt:'Cast a powerful fire bolt from your practice staff.',
  quickdraw:'Fire three quick shots, alternating between your two revolvers.',
  arrow_rain:'Drop six volleys on the target area. The rain continues even if the first foe falls.',
  heroic_strike:'Deliver a heavy overhead strike to your target and all foes within 3 metres of it.',
};

function job(id,name,style,weapon,range,damage,seconds,desc) {
  const skills=[...abilitiesFor(style,id),CLASS_TECHNIQUES[id]].map((a,index)=>{
    const timing=abilityTiming(a);
    const description=practiceText[a.id]||a.desc.replaceAll('tiles','metres');
    return {...a, desc:description, slot:index+1, costSP:timing.sp, cooldown:timing.cdMs/1000,
      code:a.alternate?'T':a.key, attack:a.kind==='attack'?a:a.strike};
  });
  return {id,name,style,weapon,range,damage,seconds,desc,skills};
}

export const ROSTER=[
  job('swordsman','Swordsman','melee','sword',1.85,6,.54,
    'Parry a red wind-up, then answer with Riposte. Battle Focus strengthens your next attacks.'),
  job('rogue','Rogue','melee','dagger',1.57,3,.32,
    'Alternate daggers. Use Shadow Step to speed up, then Backstab or Assassinate below 35% life for double damage.'),
  job('archer','Archer','ranged','bow',7.5,5,.76,
    'Each shortbow volley can hit two extra foes. Fire Quick Volley into a group, then use Eagle Eye and Arrow Rain.'),
  job('ranger','Ranger','ranged','longbow',9,8,.94,
    'Stack longbow buffs as you shoot. Line up enemies for piercing shots and combine Steady Aim, Focused Draw and Deadeye.'),
  job('pistoler','Pistoler','ranged','pistol',6.8,3,.32,
    'Alternate revolvers at close range. Chain Quickdraw and Fan the Hammer into an eight-shot Bullet Hell.'),
  job('sniper','Sniper','ranged','rifle',10.5,10,1.16,
    'Line up a piercing shot from a distance. Hold Your Breath, fire Deadshot, then finish with Collateral.'),
  job('wizard','Wizard','magic','staff',7.8,6,.81,
    'Cast fire bolts through your staff. Arcane Power bursts among nearby foes. Drop Meteor to stun your target.'),
  job('sorcerer','Sorcerer','magic','wand',7.6,6,.76,
    'Curse a foe with Hex. Soul Siphon drains extra life from it. Chaos Storm spreads the curse to nearby foes.'),
];

export const jobById=id=>ROSTER.find(j=>j.id===id);
