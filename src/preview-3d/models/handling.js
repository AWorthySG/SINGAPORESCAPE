import {track} from './leverage.js';
import {bundle,kettlebell,shakeTea} from './inertia.js';
import {poseOf} from './workingPoses.js';
import {ease} from './joints.js';

// Per profession: rest at the hip, preparatory position, then the relative
// handling of the load. Six routes are basic, Z, X, C, B and technique.
// A route describes travel BETWEEN poses, not the effect of the ability.
const grips={
  tailor:[[-.483,.56,.347,.084,.085,.076],[-.291,.677,.574,.089,.246,-.122],
    'reach thread draw cradle draw thread'],
  civil_servant:[[-.564,.605,.267,.091,.093,.062],[-.561,.839,.478,-.376,.319,.09],
    'swing read press brace display pass'],
  policeman:[[-.471,.585,.186,.085,.393,.214],[-.586,.869,.275,-.717,.587,.192],
    'thrust cut hook brace sweep lift'],
  unemployed:[[-.535,.544,.221,.168,.376,.204],[-.606,.811,.239,-.549,.512,.224],
    'thrust thrust sweep open open lift'],
  staff_nurse:[[-.547,.593,.21,.112,.079,.051],[-.532,.758,.359,-.201,-.062,.164],
    'reach pitch press cradle lift brace'],
  estate_technician:[[-.487,.593,.246,.137,.263,.163],[-.561,.876,.361,-.443,.273,.222],
    'cut chop turn brace chop turn'],
  barber:[[-.469,.562,.277,.107,.429,.112],[-.437,.836,.429,-.238,.674,.341],
    'snip snip cut open snip thread'],
  florist:[[-.014,.461,.53,.018,.064,.021],[-.237,.545,.476,-.679,-.042,.054],
    'pass pitch display cradle sweep reach'],
  wildlife_rescuer:[[-.514,.547,.218,.187,.314,.29],[-.673,.901,.142,-.84,.184,.357],
    'reach cast hook brace sweep draw'],
  social_influencer:[[-.44,.537,.327,.187,.119,.131],[-.58,.608,.433,-.613,.26,.361],
    'display display pan read wave turn'],
  financial_advisor:[[-.481,.521,.263,.082,.059,.109],[-.319,.631,.463,.261,-.396,.142],
    'pass press thread brace lift read'],
  property_agent:[[-.506,.574,.277,.205,.084,.161],[-.629,.656,.237,-.647,.19,.35],
    'pan press wave read chop display'],
  middle_manager:[[-.485,.554,.237,.064,.291,.178],[-.494,.801,.413,-.333,.981,.084],
    'reach flick circle cradle sweep pass'],
  startup_founder:[[-.097,.459,.561,.161,.034,.026],[-.077,.457,.607,-.053,.049,.018],
    'pass type display pan lift display'],
  personal_trainer:[[-.033,.582,.539,.081,.094,.048],[-.068,.646,.499,.121,-.216,.086],
    'heave curl press read squat brace'],
  mrt_controller:[[-.497,.539,.237,.188,.104,.105],[-.556,.684,.292,-.432,.134,.471],
    'display wave reverse reverse flag reverse'],
  queue_marshal:[[-.552,.546,.274,.214,.137,.223],[-.641,.716,.314,-.721,.423,.51],
    'swing thrust post brace sweep post'],
  wedding_emcee:[[-.482,.571,.293,.112,.105,.095],[-.319,.69,.458,.132,-.321,-.103],
    'speak speak display sing sing pass'],
  carpark_attendant:[[-.478,.581,.319,.104,.081,.066],[-.331,.616,.519,.281,-.433,-.134],
    'pass thread press read wave reach'],
  karung_guni:[[-.566,.648,.261,.151,.022,.138],[-.613,.741,.218,-.411,.537,.284],
    'swing heave heft brace swing cradle'],
  bubble_tea_barista:[[-.412,.569,.347,.113,.09,.028],[-.382,.804,.412,-.294,.19,-.353],
    'shake shake pour cradle pitch shake'],
  karaoke_host:[[-.51,.576,.248,.127,.117,.123],[-.52,.816,.326,-.307,.361,.196],
    'pass flick lift press sing brace'],
};
const index={Z:1,X:2,C:3,B:4,T:5};
for(const row of Object.values(grips))row[2]=row[2].split(' ');
const pulse=(t,a,b,c)=>ease(t,a,b)-ease(t,b,c);
const offset=(v,x,y,z,a=0,b=0,c=0)=>[v[0]+x,v[1]+y,v[2]+z,v[3]+a,v[4]+b,v[5]+c];
const mix=(u,v,f)=>u.map((x,i)=>x+(v[i]-x)*f);
const baton=new Set(['swing','sweep','cut','thrust','chop','hook','cast','flick']);
const careful=new Set(['cradle','brace','post','read','thread','type','speak','sing','press','snip','turn','reverse','open']);

function strike(p,route,wind,goal,first,last){
  const heavy=route==='swing'||route==='chop',wide=route==='sweep'||route==='cast';
  const direction=p.hit%2?-1:1;
  const side=wide?.999:heavy?.744:.527;
  const rake=route==='hook';
  let load=wind,into,after,exit;
  if(route==='thrust'){
    load=offset(wind,.101,-.18,-.074,.267,.65);
    into=offset(goal,-.192,.011,-.369,-.09,-.092);
    after=offset(goal,.026,-.02,.049,.038,.042);
    exit=offset(load,-.053,-.066,.174,.249,-.236);
  }else if(route==='chop'){
    load=offset(wind,.103,.389,.033,-.224,-.432,.047);
    into=offset(goal,-.131,.371,-.076,-.378,-.729);
    after=offset(goal,.041,-.066,-.032,.123,.127);
    exit=offset(wind,.042,-.246,.195,.159,.677,-.19);
  }else{
    const under=p.id==='civil_servant'||p.id==='karung_guni';
    const basket=p.id==='florist';
    if(direction<0)load=offset(goal,.291,.146,-.15,.784,-.212,-.238);
    into=offset(goal,-direction*side*.29,rake?.207:.143,-.07,-direction*side*.53,
      basket?-.021:under?.551:-.396,direction*.173);
    after=offset(goal,direction*side*.32,rake?.124:-.068,rake?-.162:-.045,direction*side*.811,
      basket?.018:under?.181:.167,-direction*.203);
    exit=mix(after,wind,.419);
    exit[1]-=.103;
    exit[2]+=.086;
    if(under)exit[4]=-.061;
  }
  const stop=route==='chop'?.571:route==='thrust'?.578:heavy?.682:.638;
  return track(p.t,[[0,first],[.13,mix(first,load,.469)],[heavy?.29:.262,load],[.429,into],
    [.53,goal,heavy?1.257:1.484],[stop,after],[.796,exit],[1,last]]);
}

function precision(p,route,wind,goal,first,last){
  const {t}=p;
  const tight=route==='brace'||route==='cradle'||route==='post';
  const down=route==='press'||route==='post';
  const fine=route==='thread'||route==='snip'||route==='type';
  const show=route==='reverse'||route==='open';
  const into=down?offset(goal,-.044,.226,-.098,-.086,-.19):mix(wind,goal,show?.314:.739);
  const settle=offset(goal,.021,down?.044:tight?-.033:-.013,tight?-.037:.019,.018,tight?.042:.027,-.033);
  const durable=route==='speak'||route==='sing'||route==='read'||show;
  const motion=track(t,[[0,first],[.128,mix(first,wind,.516)],[.241,into],
    [down?.517:fine?.371:.423,goal],[durable?.746:.632,settle],[.844,mix(settle,wind,.643)],[1,last]]);
  if(route==='snip'||route==='thread'){
    motion[0]+=.066*(pulse(t,.236,.381,.516)-pulse(t,.531,.659,.803));
    motion[2]-=.068*pulse(t,.346,.432,.513)+.039*pulse(t,.536,.684,.811);
  }else if(route==='reverse'){
    // The red stop face remains turned out through the held part.
    motion[3]=first[3]+(goal[3]-first[3])*(ease(t,.172,.432)-ease(t,.732,.955));
  }else if(route==='sing'){
    motion[1]+=.057*pulse(t,.427,.543,.693)-.028*pulse(t,.601,.719,.812);
  }else if(route==='turn'){
    const turn=pulse(t,.132,.347,.537)-.716*pulse(t,.538,.662,.821);
    motion[5]-=.643*turn;
    motion[3]+=.156*turn;
  }
  return motion;
}

function liftTool(p,route,wind,goal,first,last){
  const hold=route==='display'||route==='lift',raise=hold||route==='flag'||route==='wave';
  const pull=route==='draw',pour=route==='pour',lob=route==='pitch';
  let load=wind;
  if(pull)load=offset(goal,.249,-.078,.178,.483,-.26);
  if(lob)load=offset(wind,-.084,-.184,-.042,-.093,-.324,.162);
  if(raise)load=offset(wind,.051,-.117,.108,.085,-.163);
  if(pour)load=offset(wind,.024,.141,.021,-.061,-.093);
  if(route==='pan')load=offset(wind,-.027,.066,.038,-.213,.058);
  const settle=offset(goal,pull?-.083:.058,raise?-.061:lob?.156:pull?.047:-.037,
    pull?-.102:lob?.103:hold?-.037:.086,route==='pan'?.608:.122,pour?.047:lob?.159:.048,-.054);
  const path=track(p.t,[[0,first],[.273,load],[.53,goal,1.173],[pour?.706:.647,settle],
    [.814,mix(wind,settle,.468)],[1,last]]);
  if(route==='wave'||route==='flag'){
    const bend=pulse(p.t,.233,.409,.531)-pulse(p.t,.531,.632,.8);
    path[5]+=(p.hit%2?-.504:.504)*bend;
    path[0]-=.061*bend;
  }
  return path;
}

export function handling(p,motion,recovery,amount) {
  const {id,t,stride}=p;
  const [rest,wind,routes]=grips[id]||grips.policeman;
  const route=routes[index[p.slot]||0];
  const goal=poseOf(id,motion)||wind;
  const first=p.hit?wind:rest,last=p.hit+1<p.total?wind:rest;
  let frame;
  if(!t&&!p.hit)frame=rest.slice();
  else if(recovery){
    frame=mix(rest,recovery.grip,amount);
    frame[1]+=.082*pulse(t,.034,.203,.397)-.041*pulse(t,.693,.806,.971);
    frame[2]+=.088*pulse(t,.073,.231,.43)+.066*pulse(t,.665,.814,.981);
  }else if(id==='karung_guni')frame=bundle(p,motion,rest,goal);
  else if(id==='personal_trainer')frame=kettlebell(t,motion,rest,goal);
  else if(id==='bubble_tea_barista')frame=shakeTea(p,motion,rest,goal);
  else{
    frame=(baton.has(route)?strike:careful.has(route)?precision:liftTool)(p,route,wind,goal,first,last);
  }
  const walk=stride*(1-(p.flow?.open??p.active));
  frame[1]+=.027*walk;
  frame[2]+=.077*walk;
  return frame;
}
