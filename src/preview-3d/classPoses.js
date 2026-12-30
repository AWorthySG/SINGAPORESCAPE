import { swingTool } from './models/swingTool.js';
import { edge } from './models/edge.js';
import {cast,crystals} from './models/channel.js';
import {carryGuard,starterShield} from './models/shields.js';
import {bow,pistols,rifle,firingLine} from './models/marksmanship.js';
import {blade} from './models/blades.js';
import { freeHand } from './models/finish.js';
import { jobPose, outlets } from './models/professions.js';
import { martial } from './models/arms.js';
import { arm, ease } from './models/joints.js';
export { ease };
// The same local +Z forward axis as the player. Shot effects start at the
// muzzle, nocked arrowhead or crystal when the hands reach the release beat.
export const releasePoint = { ...outlets,
  ...firingLine, ...crystals,
};
const gold = 0xffbc3e, glint = 0xffed92, steel = 0x9cb9cf, silver = 0xe8f5ff;
const leather = 0x7a3b2c;
const sides = [-1, 1];

function panel(m, a, b, c, d, colour) {
  m.tri(a, b, c, colour);
  m.tri(a, c, d, colour);
}

function woodAxe(m,edge) {
  m.frustum(0, .38, 0, .038, .033, 1.07, leather, 7);
  m.ellipsoid(0, -.136, 0, .062, .055, .062, gold, 6, 4);
  m.box(0, .815, -.03, .15, .19, .2, edge||steel);
  for (const d of sides) {
    const x = .066 * d;
    panel(m, [x, .74, .036], [x, .904, .036], [x * .65, .983, .231], [x * .65, .607, .231], edge||0x527692);
    panel(m, [x * .65, .607, .231], [x * .65, .983, .231], [0, .981, .281], [0, .606, .281], silver);
  }
  for (const [y, t] of [[.74,.607],[.904,.983]]) {
    panel(m, [-.066,y,.036], [.066,y,.036], [.043,t,.231], [-.043,t,.231], steel);
    m.tri([-.043,t,.231], [.043,t,.231], [0,t,.281], silver);
  }
  m.frustum(0, .704, 0, .057, .057, .052, gold, 6);
}

import {shieldArm} from './models/balance.js';
import {swordMotion,knifeMotion} from './models/fencing.js';
function sword(m,p) {
  const {axe,implement,trim,kit,stride}=p;
  const pose=swordMotion(p);
  const {hand,yaw,pitch,roll,arc,lift,block,high,strike,guard}=pose;
  if(!guard)edge(m,p,swordMotion);
  arm(m,-1,hand,trim);
  m.group(...hand,yaw,()=>axe?woodAxe(m,implement?.colour):
    m.group(0,0,0,pose.axial||0,()=>blade(m,'swordsman',-1,kit?.pattern)),1,pitch,roll);
  const [a,b,c,angle,tilt]=shieldArm(p,pose,[.482+.086*arc-.362*block, .583+.19*block+.179*high+.093*lift,
    .267-.111*strike-.078*stride+.36*block,.57+.33*strike-.57*block,-.44*high]);
  const shield=[a,b,c];
  arm(m,1,shield,trim);
  if (axe||kit?.shield===false||carryGuard(m,kit,shield,angle,tilt)) return;
  m.group(...shield,angle,()=>{
    starterShield(m,'swordsman',kit?.guard,glint);
  },1,tilt);
}

function knives(m,p) {
  for(const d of sides){
    if(d>0&&p.kit?.dual===false){freeHand(m,p,d);continue;}
    const {hand,yaw,pitch,roll,cut}=knifeMotion(p,d);
    const pattern=d===1?p.kit?.otherPattern:p.kit?.pattern;
    if(cut)edge(m,p,knifeMotion,d,pattern);
    arm(m,d,hand,p.trim);
    m.group(...hand,yaw,()=>blade(m,'rogue',d,pattern),1,pitch,roll);
  }
}

export function wield(m,p) {
  if (p.work==='woodcut') return swingTool(m,p,()=>woodAxe(m,p.implement?.colour));
  if (p.axe) return sword(m,p);
  if (p.id==='novice'||p.kit?.armed===false) {
    for (const d of sides) freeHand(m,p,d);
    return;
  }
  switch(p.id) {
    case 'rogue': return knives(m,p);
    case 'ranger':
    case 'archer': return bow(m,p);
    case 'pistoler': return pistols(m,p);
    case 'sniper': return rifle(m,p);
    case 'sorcerer':
    case 'wizard': return cast(m,p);
    case 'lancer': case 'halberdier': case 'samurai': case 'juggernaut':
    case 'knight': case 'berserker': case 'gladiator': case 'paladin':
    case 'dancer': case 'brawler': case 'ninja': case 'monk': case 'corsair': return martial(m,p);
    case 'swordsman': return sword(m,p);
    default: return jobPose(m,p);
  }
}
