import {effortOf,handTime,phrasing} from './phrasing.js';
import {bowStance} from './bowStance.js';
import {serviceStance} from './serviceStance.js';
import {shootingStance} from './shootingStance.js';
import {plant} from './plant.js';
import {ease} from './joints.js';

// Distance between guards, shoulder turn, weight of the implement, lead
// foot and forward weight transfer. All distances are in mascot space.
// Only the visible stance changes. Collision, range and hit time stay with
// the simulation. The load, step, shoulder and wrist have separate peaks.
const forms={
  rogue:            [.168,.46,.22, 1,.118],
  swordsman:        [.186,.46,.58,-1,.131],
  corsair:          [.162,.52,.36, 1,.106],
  paladin:          [.131,.35,.72, 1,.083],
  knight:           [.169,.36,.66, 1,.113],
  berserker:        [.173,.61,.83,-1,.114],
  juggernaut:       [.142,.44,1,  -1,.093],
  gladiator:        [.149,.51,.89,-1,.133],
  lancer:           [.222,.38,.57,-1,.172],
  brawler:          [.15, .48,.26, 1,.104],
  samurai:          [.184,.64,.38,-1,.119],
  halberdier:       [.156,.55,.77,-1,.122],
  monk:             [.157,.51,.19, 1,.107],
  merchant:         [.106,.26,.29,-1,.048],
  archer:           [.118,.48,.31, 1,.031],
  ranger:           [.139,.57,.54, 1,.036],
  pistoler:         [.124,.15,.28,-1,.042],
  sniper:           [.146,.39,.61, 1,.048],
  ninja:            [.138,.39,.13,-1,.094],
  wizard:           [.106,.29,.47,-1,.056],
  sorcerer:         [.124,.38,.28, 1,.061],
  priest:           [.085,.17,.22,-1,.026],
  zealot:           [.138,.49,.68, 1,.097],
  dancer:           [.158,.56,.18,-1,.088],
  hawker:           [.121,.37,.5,  1,.086],
  fisher:           [.155,.45,.47,-1,.089],
  tailor:           [.096,.29,.13, 1,.052],
  tuition_teacher:  [.072,.16,.11,-1,.024],
  civil_servant:    [.108,.29,.36,-1,.067],
  policeman:        [.154,.44,.47,-1,.095],
  ns_regular:       [.145,.32,.51, 1,.048],
  unemployed:       [.16, .37,.49,-1,.119],
  firefighter:      [.158,.26,.84, 1,.063],
  staff_nurse:      [.112,.31,.21,-1,.049],
  estate_technician:[.152,.46,.74,-1,.097],
  barber:           [.116,.29,.16, 1,.074],
  florist:          [.115,.28,.33, 1,.056],
  wildlife_rescuer: [.164,.54,.62, 1,.126],
  social_influencer:[.116,.33,.23,-1,.057],
  financial_advisor:[.086,.22,.19,-1,.035],
  property_agent:   [.127,.32,.61, 1,.065],
  middle_manager:   [.104,.31,.23,-1,.042],
  startup_founder:  [.102,.19,.48, 1,.036],
  personal_trainer: [.174,.58,.77, 1,.108],
  kopitiam_barista: [.132,.27,.45, 1,.039],
  mrt_controller:   [.09, .24,.27,-1,.046],
  queue_marshal:    [.147,.38,.69,-1,.093],
  durian_seller:    [.111,.33,.72, 1,.072],
  wedding_emcee:    [.093,.27,.13,-1,.052],
  carpark_attendant:[.082,.26,.17, 1,.038],
  karung_guni:      [.154,.49,.85,-1,.095],
  event_photographer:[.114,.22,.45,1,.035],
  bubble_tea_barista:[.09,.35,.24,-1,.046],
  karaoke_host:     [.133,.36,.19, 1,.064],
  // On foot in the wardrobe, while working or when dismounted.
  bus_captain:      [.102,.23,.35,-1,.037],
  grab_driver:      [.107,.27,.34, 1,.043],
  delivery_rider:   [.15, .35,.45, 1,.071],
};
const bows=new Set(['archer','ranger']);
const stocked=new Set(['sniper','ns_regular','event_photographer','firefighter']);
const alternating=new Set(['monk','brawler','corsair','rogue','ninja']);
const pulse=(t,a,b,c)=>ease(t,a,b)-ease(t,b,c);
const limit=(x,max)=>Math.max(-max,Math.min(x,max));

// Time is sampled analytically. No per-actor history, even for a compound
// strike. The player, a distant rival and the practice yard can be drawn
// at different frame rates without carrying a previous pose across targets.
export function transfer(id,p,skill,hand,stance,tuck) {
  const row=forms[id];
  if(!row||p.gather||p.obstacle||p.diving||p.rack||!stance)return null;
  const [step,twist,weight,lead,advance]=row;
  const t=p.swing||0,hit=p.hitIndex||0,total=p.hitCount||1;
  const first=!hit,last=hit+1>=total;
  const wave=(a,b,c,d)=>(first?ease(t,a,b):1)-(last?ease(t,c,d):0);
  const driving=p.strike??(!skill||skill.kind==='attack'||!!skill.strike);
  const form=phrasing(id,skill,driving);
  const [distance,rotation,load,carry]=effortOf(form);
  const bow=bows.has(id),scoped=stocked.has(id),pistol=id==='pistoler',aim=bow||scoped||pistol;
  const soft=!driving,heavy=form==='crush'||form==='overhead';
  const pivot=form==='pivot'||form==='ribbon';
  const long=form==='lunge'||form==='thrust';
  const block=form==='brace',slip=form==='slip';
  const strong=skill?.key==='B'&&!soft;
  const aerial=stance.kick;
  const moving=Math.min(1,Math.abs(p.walk||0)),planted=(1-moving)*(1-tuck);
  const power=strong?1.103:soft?.694:1;
  const size=power*(1-.458*moving)*(1-tuck);
  const orient=alternating.has(id)?(p.both?0:-hand):
    !long&&(form==='flurry'||form==='sweep'||id==='samurai')&&hit%2?-1:1;
  const hip=aerial?stance.lead:lead;
  const open=wave(0,.28,.768,1);
  const ready=wave(.013,aim?.374:.314,.716,.982);
  const bridge=(first?0:1-ease(t,0,.366))+(last?0:ease(t,.681,1));
  // Load the hip first. It passes centre while the implement is still
  // moving back. Then shoulder, hand at .53 and trailing cloth, in order.
  const knee=pulse(t,0,.173+.05*weight,.423);
  const coil=pulse(t,0,.242+.057*weight,.472);
  const push=pulse(t,.192+.039*weight,long?.511:.473,.842);
  const pass=pulse(t,.324+.038*weight,long?.56:.596+.021*weight,.961);
  const follow=pulse(t,.497,.678+.046*weight,.989);
  const give=pulse(t,.53,.587+.032*weight,.726+.04*weight);
  const recover=pulse(t,.693,.829,.978);
  // Lengthen the finish without straightening up between short contacts.
  const span=total>1;
  const stroke=span?wave(.19,.536,.535,.914):0;
  const parts=span?(first?.84:last?.915:.61):1;
  const arc=orient*rotation*parts;
  const loadSide=hip*(.046+.027*weight);
  const stepBias=power*planted;
  const base=span?.342*stroke:0;
  const slow=soft||aim;
  const pressure=span?.57*pass+.43*stroke:pass;
  const footing=aerial?0:plant(stance,p,step,weight,stepBias,form,
    (.548*push+.452*pressure)*(slow?.34:1),open,hip,aim);
  const wind=coil*(first?1:.644),thrust=push*(span?.58:1)+base;
  const stop=.019*power*give*(first||last?1:.62);
  const depth=load*(.035+weight*.038);
  const rotationAtHit=arc*(1.052*pass-wind+.384*carry*follow-.127*recover);
  let turn=twist*limit(rotationAtHit,1.51);
  let shift=loadSide*(thrust-.781*knee+.411*follow*carry-.207*recover);
  let pull=advance*distance*(1.17*thrust+.347*carry*pressure-.564*knee+.118*follow-.168*recover);
  let rise=-depth*(knee+.244*ready+.393*pressure-.13*thrust+.247*recover)-stop;
  let lean=advance*distance*(.829*pressure-.586*wind+.44*carry*follow-.219*recover);
  let bank=arc*(.09*wind-.076*pass-.063*carry*follow+.038*recover);
  let nod=.033*wind-.048*thrust-.019*follow+.017*recover;
  let gaze=orient*(.082*pulse(t,.024,.302,.583)-.059*follow);
  if(heavy){
    // Open the chest under the load, then absorb the landing through
    // both legs. Large weapons do not carry the face into the floor.
    const raised=pulse(t,.137,.321,.505);
    const arrest=pulse(t,.397,.555,.834);
    rise+=.074*raised-.043*arrest+.019*recover;
    lean+=.067*arrest-.041*raised;
    nod-=.047*arrest;
    bank*=.571;
  }
  if(pivot){
    rise+=.062*push-.044*follow;
    bank*=1.277;
    shift+=orient*.052*(push-follow);
  }
  if(form==='summon'||form==='lift'||form==='salute'){
    const up=wave(.184,.528,.594,.957);
    rise+=.072*up-.021*recover;
    lean-=.113*up;
    gaze+=.086*orient*up;
    turn*=.646;
  }
  if(block||form==='cradle'){
    const draw=wave(.039,.389,.733,.981);
    turn=(block?-.279:-.144)*draw+.109*pressure;
    shift*=.434;
    lean=(block?.073:-.033)*draw-.059*give;
    rise=-(block?.061:.023)*draw-.037*give+.011*recover;
    bank=.033*wind-.031*pressure;
    pull=(block?.039:-.025)*draw-.079*give;
    nod=.062*wind+.044*give;
  }
  if(aim){
    // Track the target before discharge. Recoil follows it, with the
    // shoulders taking the impulse before the trunk and knees do.
    const shot=driving&&!bow&&id!=='event_photographer';
    const impulse=shot?pulse(t,.533,.601,.748):0;
    const brace=shot?pulse(t,.566,.661,.869):0;
    const draw=wave(.013,.413,.726,.952);
    turn=pistol?(p.both?0:-hand)*twist*(.775*pass-.268*coil):
      -twist*(bow?1.304:1.089)*ready-.073*pressure;
    shift=hip*(.046*draw+.017*push-.029*knee-.023*brace);
    pull=advance*(1.261*draw-.34*knee)-(.02+.047*weight)*impulse;
    rise=-(.021+.028*weight)*ready-.026*knee-.023*brace+.01*recover;
    lean=-(.034+.048*weight)*impulse+.016*brace;
    bank=bow?-.025*pass:pistol?hand*.033*impulse:0;
    nod=.014*wind-.009*recover;
    gaze=0;
    if(id==='firefighter'){lean=.053*ready-.062*brace;pull-=.056*pressure;}
  }
  if(aim&&skill&&t){
    const stanceFor=bow?bowStance:pistol||id==='sniper'?shootingStance:serviceStance;
    const position=stanceFor(id,p,stance,planted);
    turn+=position.turn;
    rise+=position.y;
    lean+=position.pitch;
    nod+=position.nod;
    bank+=position.bank;
    shift+=position.x;
    pull+=position.z;
  }
  if(id==='knight'&&skill){
    if(p.skillId==='shield_wall'){
      // Strike with the boss of the shield, brace after the rebound.
      const charge=pulse(t,.278,.526,.786);
      turn-=.324*charge;
      pull+=.167*charge;
      rise-=.046*charge;
      lean+=.105*charge;
      shift-=.066*charge;
    }else if(p.skillId==='knight_technique'){
      const sip=wave(.356,.521,.644,.779);
      nod-=.131*sip;
      gaze*=1-sip;
      turn*=1-.86*sip;
    }
  }
  if(slip){
    shift+=orient*.131*coil;
    pull-=.131*pass;
    bank-=orient*.092*coil;
  }
  if(aerial){
    turn=stance.turn;
    pull=-stance.trail;
    shift=-.112*hip*aerial.balance;
    lean=-.136*aerial.drive;
    rise=-stance.bend;
    bank=-hip*.097*aerial.lift;
    nod=.039*aerial.drive;
  }
  stance.turn=turn*(1-tuck)+.095*(1-open)*Math.sin(p.pace??(p.time||0)*13)*(p.walk||0);
  stance.bend=0;
  stance.trail=0;
  stance.pole=ready;
  stance.recoil=give;
  stance.hipX=footing+shift*size;
  stance.hipY=limit(rise*size,.077);
  stance.hipZ=limit(pull*size,.283);
  stance.lead=hip;
  stance.form=form;
  const nocking=bow&&(driving||id==='archer'||p.skillId==='aimed_shot'||p.skillId==='deadeye');
  if(nocking){
    const at=handTime(t,form,span),pick=driving?at:Math.min(at,1-at);
    stance.pickArrow=first&&pick>.005&&pick<.31;
    stance.drawn=first&&pick>=.107&&pick<.91;
  }
  stance.shoulder=limit((.056*push+.044*pass-.052*wind+.029*follow)*parts,-.072,.089)*size;
  stance.drive=orient;
  stance.lift=(heavy?.076:form==='cast'?.058:.033)*wind-.034*give;
  const drag=orient*size*(.474*coil-.648*push-.234*pass+.679*carry*follow-.214*recover);
  return {form,clock:handTime(t,form,span),weight,open,coil,pass,unwind:follow,bridge,
    turn:stance.turn,x:stance.hipX,y:stance.hipY,z:stance.hipZ,lean:lean*size,bank:bank*size,
    look:aim?(p.skillId==='ranger_technique'?.412*turn:0):
      limit(.128*turn+gaze*size,-.191,.191),nod:nod*size,
    // A headdress follows the face. The hem, case and crest coast
    // through the turn; the second swing opposes the first.
    drag};
}
