// Describe what drives each action. A wake-up jab, a draw cut and a
// weighted throw can share a weapon without sharing their footwork.
// Entries are basic, Z, X, C, B, technique. V uses the recovery gesture.
// The mounted skills have their own suspension and steering tracks.
const phrases={
  swordsman:'cut lunge cut brace overhead brace',
  knight:'cut lunge brace brace crush lift',
  paladin:'overhead crush lift cradle crush brace',
  rogue:'quick lunge slip slip flurry cross',
  corsair:'cut flurry cross lift sweep quick',
  berserker:'overhead sweep cross crush flurry brace',
  juggernaut:'crush crush brace brace crush sweep',
  gladiator:'cut sweep lift cradle flurry cross',
  lancer:'thrust lunge lift brace thrust brace',
  samurai:'cut draw salute cradle flurry draw',
  halberdier:'sweep sweep brace brace flurry pull',
  monk:'jab jab cradle brace flurry cross',
  brawler:'cross cross jab brace flurry jab',
  ninja:'flick toss slip slip flick cross',
  dancer:'ribbon ribbon pivot cradle pivot ribbon',
  merchant:'signal signal lift flick sweep salute',
  archer:'loose loose loose slip loose loose',
  ranger:'loose loose loose brace loose loose',
  pistoler:'fire fire fire slip fire fire',
  sniper:'sight sight sight sight sight sight',
  wizard:'cast cast lift brace summon cast',
  sorcerer:'flick cast pivot pull summon flick',
  priest:'cast lift lift cradle summon cradle',
  zealot:'sweep sweep lift cradle summon pivot',

  hawker:'quick jab sweep brace flurry toss',
  fisher:'cast flick pull brace pull release',
  tailor:'flick jab pull cradle cross flick',
  tuition_teacher:'signal signal toss cradle sweep flick',
  civil_servant:'tap tap press brace press tap',
  policeman:'cut cross lunge brace sweep thrust',
  ns_regular:'fire sight sight brace fire sight',
  unemployed:'thrust lunge cross brace pivot press',
  firefighter:'hose hose sweep brace hose hose',
  staff_nurse:'toss toss press cradle toss signal',
  estate_technician:'tap quick pull brace cross press',
  barber:'quick quick cross pivot flurry flick',
  florist:'release toss lift cradle pivot flick',
  wildlife_rescuer:'toss sweep pull brace lunge pull',
  social_influencer:'pose pose pivot salute lift pose',
  financial_advisor:'tap tap lift cradle toss brace',
  property_agent:'thrust thrust sweep brace crush press',
  middle_manager:'signal signal sweep slip pivot flick',
  startup_founder:'tap press lift pivot release signal',
  personal_trainer:'pull lift press cradle kick brace',
  kopitiam_barista:'release lift sweep cradle toss release',
  mrt_controller:'signal flick sweep brace lift brace',
  queue_marshal:'thrust jab sweep brace lunge thrust',
  durian_seller:'toss tap toss brace release toss',
  wedding_emcee:'salute signal lift brace pivot sweep',
  carpark_attendant:'tap press flick cradle toss pull',
  karung_guni:'sweep sweep lift cradle flurry pull',
  event_photographer:'focus focus focus cradle focus focus',
  bubble_tea_barista:'flick press toss cradle release cross',
  karaoke_host:'signal flick lift brace pivot brace',
  delivery_rider:'sweep cut pivot brace salute lunge',
  bus_captain:'brace pivot sweep press salute signal',
  grab_driver:'flick signal release slip salute lift',
};
for(const id of Object.keys(phrases))phrases[id]=phrases[id].split(' ');
const bySlot={Z:1,X:2,C:3,B:4,T:5};

// Horizontal travel, rotation, vertical loading, follow-through and
// acceleration through the strike. Distances are multiples of the
// class's own build in footwork.js. Signed rotation reverses a draw.
const effort={
  cut:      [1.18,1.21,1.10,1.09,.72],
  lunge:    [1.56,.94,1.32,.44,1.28],
  thrust:   [1.25,.81,1.05,.39,.98],
  draw:     [1.16,-1.34,1.42,1.19,1.34],
  overhead: [1.22,.73,1.34,.81,.97],
  crush:    [1.23,.63,1.51,.78,1.15],
  sweep:    [1.02,1.44,1.13,1.38,.69],
  cross:    [1.21,1.25,1.04,1.06,.88],
  quick:    [.94,1.05,.83,.57,.57],
  jab:      [1.14,1.08,.93,.46,.89],
  flurry:   [1.16,1.26,1.11,.99,.53],
  slip:     [.67,1.11,1.19,.99,.44],
  brace:    [.59,.48,1.15,.31,-.43],
  lift:     [.74,.76,.67,1.07,.01],
  salute:   [.62,.77,.61,.88,-.32],
  cradle:   [.38,.46,.59,.51,-.44],
  loose:    [1,1.32,.76,.51,-.31],
  sight:    [.94,1.14,.94,.43,-.43],
  fire:     [.98,1.16,.85,.46,-.34],
  hose:     [.97,1.05,1.31,.6,-.04],
  focus:    [.71,.94,.86,.54,-.34],
  pose:     [.63,1.07,.66,1.11,-.26],
  ribbon:   [1.09,1.26,.98,1.39,.82],
  pivot:    [1.02,1.47,1.17,1.46,.54],
  flick:    [1.01,1.19,.87,.94,.87],
  toss:     [1.34,1.27,1.16,1.15,.96],
  release:  [1.13,.92,1.11,1.14,.49],
  pull:     [-.71,-1.09,1.15,.81,.76],
  signal:   [.93,1.01,.79,.88,.53],
  cast:     [1.19,1.14,1.16,1.11,.61],
  summon:   [.88,1.06,1.47,1.34,.37],
  press:    [.92,.73,1.08,.49,.71],
  tap:      [.81,.78,.82,.32,.47],
  kick:     [1,1,1,1,0],
};
const rest={prayer:'cradle',brace:'brace',salute:'salute',plant:'brace',slip:'slip',
  sway:'pivot',rally:'lift',nock:'loose',pour:'release'};

export function phrasing(id,skill,driving){
  if(skill?.key==='V'||skill?.motion&&!driving)return rest[skill.motion]||'cradle';
  const slot=skill?.alternate?5:bySlot[skill?.key]||0;
  return phrases[id]?.[slot]||'cut';
}

export function effortOf(form){return effort[form];}

// A continuous clock with exact fixed points at ready, contact and end.
// There is no hold frame at .53. A second hand, the string and the tip
// trail all sample the very same clock, also while scrubbing backwards.
export function handTime(t,form,chain){
  const amount=effort[form][4]*(chain?.736:1);
  return t+amount*t*(t-.53)*(1-t);
}
