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
const flourish=new Set(['wedding_emcee','dancer','karaoke_host','social_influencer']);
const alternating=new Set(['monk','brawler','corsair','rogue','ninja']);
const sweeping=new Set(['iron_tempest','rampage','champions_wrath','cutlass_flurry','thousand_cuts','finishing_cut']);
const rushes=new Set(['riposte','impale','iaijutsu','lance_thrust','backstab','apprehend','umbrella_jab']);
const pulse=(t,a,b,c)=>ease(t,a,b)-ease(t,b,c);

// Keep the supporting foot in place for a whole combination. A short
// transferring step and the hand swing can go in opposite directions.
export function transfer(id,p,skill,hand,stance,tuck) {
  const row=forms[id];
  if(!row||p.gather||p.obstacle||p.diving||p.rack||!stance)return null;
  const [step,twist,weight,lead,advance]=row;
  const t=p.swing||0,hit=p.hitIndex||0,total=p.hitCount||1;
  const first=!hit,last=hit+1>=total;
  const wave=(a,b,c,d)=>(first?ease(t,a,b):1)-(last?ease(t,c,d):0);
  const strong=skill?.key==='B',push=rushes.has(p.skillId);
  const bow=bows.has(id),scoped=stocked.has(id);
  const sit=skill?.id==='second_wind',shield=skill?.kind==='guard'||skill?.kind==='heal';
  const pivot=flourish.has(id);
  const driving=p.strike??(!skill||skill.kind==='attack'||!!skill.strike);
  const weightScale=strong?1.21:push?1.16:shield?.55:driving?1:.72;
  const planted=(1-Math.min(1,Math.abs(p.walk||0)))*(1-tuck);
  const open=wave(0,.281,.768,.997);
  const coil=pulse(t,0,.22+.064*weight,.487);
  const pass=pulse(t,.36,.587+.044*weight,.988);
  const unwind=pulse(t,.49,.716,.988);
  const give=pulse(t,.57,.706,.835);
  const root=wave(.027,.324,.71,.984);
  const ready=wave(.011,.397,.718,.981);
  const front=wave(.086,.374+.037*weight,.761,.978);
  const back=wave(.014,.182,.816,.968);
  const start=first?pulse(t,.062,.229,.402):0;
  const end=last?pulse(t,.728,.824,.975):0;
  const rear=first?pulse(t,0,.091,.218):0;
  const aerial=stance.kick;
  const single=alternating.has(id);
  const side=single?(p.both?0:-hand):sweeping.has(p.skillId)&&hit%2?-1:1;
  // When an offhand alternates, maintain the planted foot and switch
  // shoulder. Never exchange both feet at a hit boundary.
  const hip=stance.lead=aerial?stance.lead:lead;
  // Let the smaller strokes between the lead-in and the finisher
  // come from the elbow. The hips stay low through a burst.
  const rapid=total>2,link=rapid&&!first&&!last;
  const tempo=side*((link?.59:.93)*pass-(rapid&&!first?.447:.91)*coil+.25*unwind);
  const calm=shield&&!driving||sit;
  const knee=weightScale*(.031+weight*.04);
  const bias=weightScale*planted;
  const torque=strong?1.141:1;
  let turn=twist*tempo*torque,lean=advance*(.875*pass-.292*coil);
  let pull=advance*weightScale*(1.021*pass-.418*coil+.091*unwind);
  let rise=-(knee*coil+.427*knee*pass)-.014*root;
  let bank=side*(.054*coil-.045*pass);
  if(bow||scoped||id==='pistoler'){
    const recoil=pulse(t,.529,.619,.802);
    turn=bow||scoped?-twist*ready-.025*pass:twist*side*pass;
    if(id==='pistoler')turn=(p.both?0:-hand)*twist*pass;
    pull=advance*(ready-.31*recoil);
    rise=-(.014+.017*weight)*root-.013*coil;
    lean=0;
    bank=bow?-.012*pass:0;
    if(id==='firefighter') {lean=.038*ready;pull-=.042*pass;}
  }else if(pivot){
    turn=twist*(1.16*tempo-.075*root);
    rise=.039*pass-.034*coil-.026*unwind;
    bank*=1.707;
  }
  if(calm) {
    const low=skill?.motion==='slip'||skill?.motion==='brace'||skill?.motion==='plant';
    const tall=skill?.motion==='rally'||skill?.motion==='salute'||skill?.motion==='prayer';
    turn=(low?-.223:tall?.067:-.103)*root+.093*pass;
    lean=low?.044*ready:tall?-.079*pass:.045*coil-.034*pass;
    rise=low?-.043*root:tall?.039*pass-.028*coil:-.019*coil;
    bank=skill?.motion==='sway'?.149*tempo:0;
    pull=low?-.032*coil+.018*pass:-.029*pass;
  }
  if(aerial) {
    turn=stance.turn;
    pull=-stance.trail;
    lean=-.116*aerial.drive;
    rise=-stance.bend;
    bank=-hip*.082*aerial.lift;
  }else{
    stance.z=step*bias*front;
    stance.rearZ=step*bias*.466*back;
    stance.plant=open;
    stance.wide=(.026+.035*weight)*bias;
    stance.frontWidth=front;
    stance.backWidth=back;
    stance.raise=(.056+.032*weight)*(start+.716*end)*bias;
    stance.frontPitch=(-.237*start+.238*end)*bias;
    stance.backLift=.029*rear*bias;
    stance.heel=(.154+.128*weight)*(scoped||bow?.171:1)*pass*bias;
    stance.pivot=(.118+.176*weight)*back*bias;
    stance.toe=(.091*pass+.096*root)*bias;
  }
  if(rapid&&!aerial&&!calm&&!bow&&!scoped&&id!=='pistoler'){
    const base=wave(.133,.607,.53,.942);
    rise=rise*.56-knee*.426*base;
    pull=pull*(link?.441:.672)+advance*.331*base;
    lean=lean*(link?.41:.712)+advance*.296*base;
    bank*=link?.58:.893;
    stance.heel=stance.heel*.64+.072*base*bias;
  }
  const bridge=(first?0:1-ease(t,0,.372))+(last?0:ease(t,.685,1));
  const brace=(.014*ready+.018*pass-.028*coil)*hip;
  const shock=strong&&driving?.016*give:0;
  stance.turn=turn*(1-tuck)+.095*(1-open)*Math.sin(p.pace??(p.time||0)*13)*(p.walk||0);
  stance.bend=0;
  stance.trail=0;
  stance.pole=ready;
  stance.recoil=give;
  stance.hipX=aerial?-.097*hip*aerial.balance:brace;
  stance.hipZ=pull;
  return {weight,open,coil,pass,unwind,bridge,turn:stance.turn,x:stance.hipX,y:rise-shock,z:pull,
    lean:lean*weightScale,bank,look:turn*(bow||scoped||id==='pistoler'?0:.169)-side*.022*coil,
    // The collar trails the moving chest on acceleration, catches it on
    // deceleration, then overshoots slightly before returning to rest.
    drag:side*(.35*coil-.46*pass+.55*unwind)*weightScale};
}
