import {balance} from './balance.js';

// Grip tracks share one time coordinate with the hit and the blade trail.
// Hermite tangents at the intermediate keys let the wrist pass THROUGH
// contact. A stop and a return to rest are deliberate zero-velocity keys.
export function track(t,frames) {
  let i=0;
  while(i+2<frames.length&&t>frames[i+1][0])i++;
  const [a,p]=frames[i],[b,q]=frames[i+1],span=b-a;
  const u=Math.min(1,Math.max(0,(t-a)/span)),v=u*u*(3-2*u);
  const slope=(j,k)=>{
    if(!j||j===frames.length-1)return 0;
    const [ta,x]=frames[j-1],[tb,y,gain=1]=frames[j],[tc,z]=frames[j+1];
    const l=(y[k]-x[k])/(tb-ta),r=(z[k]-y[k])/(tc-tb);
    // Shape-preserving tangent at a change in tempo. In particular a
    // reversal must not add velocity in the wrong direction.
    return l*r<=0?0:gain*2*l*r/(l+r);
  };
  return p.map((x,k)=>x+(q[k]-x)*v+u*(1-u)*span*((1-u)*slope(i,k)-u*slope(i+1,k)));
}

export const moveSet={
  paladin:['chop','smite','salute','prayer','skyfall','guard'],
  knight:['cut','thrust','wall','guard','skyfall','prayer'],
  berserker:['chop','wide','rage','drain','alternate','guard'],
  juggernaut:['smite','crush','brace','guard','skyfall','swing'],
  gladiator:['cut','wide','salute','drain','cascade','ring'],
  lancer:['thrust','pierce','salute','set','volley','wall'],
  samurai:['cut','draw','salute','prayer','alternate','sheath'],
  halberdier:['swing','wide','set','brace','alternate','hook'],
};
const slot={Z:1,X:2,C:3,B:4,T:5};
const raised=new Set(['salute','prayer','wall','guard','brace','set','sheath','ring','drain','rage']);
const relief={paladin:'prayer',knight:'wall',berserker:'rage',juggernaut:'brace',
  gladiator:'salute',lancer:'set',samurai:'sheath',halberdier:'guard'};

// x,y,z of the pommel hand followed by yaw, pitch and roll. The weapon
// runs along +Y in its own space. The other hand is derived from this
// frame instead of interpolated independently of it.
function posture(act,two,pole) {
  const wall=act==='wall',high=act==='salute',spell=act==='prayer',rage=act==='rage';
  const low=act==='sheath',level=act==='guard'||act==='set'||act==='ring';
  const tilt=low?.112:wall?.331:level?.261:spell?.164:.281;
  if(!two){
    if(wall)return [-.423,.751,.391,-.498,.31,.21];
    if(high)return [-.49,1.115,.376,-.183,-.11,.184];
    if(spell)return [-.359,.724,.502,-.352,.228,.108];
    return [-.423,.541,.409,-.731,.478,.078];
  }
  if(rage)return [-.032,1.081,.54,-.296,.142,.987];
  if(high)return [-.294,.945,.494,-.511,.197,.323];
  if(low)return [.327,.528,.41,.642,1.017,-.482];
  if(act==='set'&&pole)return [.401,.493,.329,-.053,.064,.091];
  if(level)return [.143,.587,.538,-.262,.374,1.271];
  if(act==='drain')return [.146,.373,.448,-.285,.779,.85];
  if(spell)return [.102,.537,.514,-.247,.173,.047];
  return [.088,.673,.539,-.1,tilt,.594];
}

function parried(id,action,p,two,pole,rest) {
  const brace=action==='wall'||action==='guard'||action==='set'||action==='brace'||action==='sheath';
  const pose=posture(action,two,pole);
  const ready=two?[.073,.514,.489,-.433,.786,.37]:[-.477,.525,.226,-.658,.894,.127];
  const settle=pose.slice();settle[1]-=brace?.039:.061;settle[4]+=.082;
  const result=track(p.t,[[0,rest],[.204,ready],[brace?.385:.481,pose],[.704,settle],[1,rest]]);
  return {result,brace,restore:action==='prayer'||action==='drain'};
}

function thrust(p,id,two,pole,rest,act) {
  const long=act==='pierce',chained=act==='volley';
  const depth=two?.562:.676;
  const y=chained?[.766,.531,.703,.591][p.hit%4]:.681;
  // Recover along the line of thrust. Keep both hands on the grip while
  // cycling the spear for the next lunge. The front ends never cross.
  const load=two?[.294,.543,.355,-.531,1.278,.429]:[-.514,.769,.22,.451,1.329,-.033];
  const pull=two?[.169,.603,.426,-.272,1.308,.319]:[-.38,.721,.334,.34,1.447,.06];
  if(long){
    // Take the butt past the back hip. Don't push both hands the
    // same distance while the shaft slides through the front palm.
    return track(p.t,[[0,rest],[.191,[.126,.72,.538,-.711,.383,.309]],
      [.334,[.301,.488,.278,-.309,1.159,.173]],
      [.421,[.241,.431,.33,-.128,1.281,.047]],
      [.53,[.052,.563,.641,.032,1.418,.122],1.45],
      [.592,[.037,.607,.693,.028,1.436,.081]],[.704,[.083,.584,.636,.026,1.396,.154]],
      [.823,[.295,.582,.278,-.28,1.367,.136]],[1,rest]]);
  }
  if(chained){
    const left=!!(p.hit%2),finish=p.hit+1>=p.total;
    // Reuse the preceding beat's end guard. A high outside thrust and
    // the low inside thrust use different amounts of elbow extension.
    const inside=[.272,.477,.343,-.143,1.281,.146];
    const outside=[.034,.705,.446,-.418,1.069,.431];
    const home=left?inside:outside,other=left?outside:inside;
    const line=left?[.28,.438,.273,-.092,1.465,.174]:[.111,.819,.391,-.343,1.156,.209];
    const end=[left?.164:-.022,y,finish?.609:left?.489:.533,.052,1.386,.111];
    return track(p.t,[[0,p.hit?home:rest],[p.hit?.204:.279,line],
      [.379,[left?.207:.078,y-.047,.427,-.044,1.353,.207]],[.53,end,1.257],
      [.587,[end[0],y+.029,end[2]+.053,.059,1.408,.087]],
      [.814,other],[1,finish?rest:other]]);
  }
  const drive=[two?.055:-.118,y,depth,two?.092:.078,pole?1.384:1.373,two?.135:.042];
  const peak=drive.slice();
  peak[2]+=.039;peak[1]+=.018;peak[4]+=.034;
  const start=p.hit?pull:rest;
  const finish=p.hit+1<p.total?pull:rest;
  return track(p.t,[[0,start],[p.hit?.192:.299,load],[.425,pull],[.53,drive,1.32],
    [.575,peak],[.768,pull],[1,finish]]);
}

function overhead(p,id,two,pole,rest,action) {
  const heavy=id==='juggernaut',axe=id==='berserker',hammer=heavy||axe;
  const smash=action==='skyfall'||action==='crush';
  const up=smash?1.21:1.061;
  const reach=two?.564:.666;
  const stop=heavy?1.664:axe?1.684:two?1.769:1.806;
  const pitch=hammer?1.26:1.369;
  // An offset path around the temple avoids passing a hammer head or
  // axe through the helmet. Clear the leading knee on the way back.
  const loop=two?[-.228,.571,.429,-1.063,.636,.218]:[-.532,.649,.205,-1.026,.537,.209];
  const raised=two?[-.188,up,.525,-.651,.126,.316]:[-.524,up,.336,-.798,-.219,.302];
  if(heavy&&smash){
    // The contact is the lower face of the hammer at .53, not the
    // moment the shaft is horizontal. The player sinks into the stop,
    // wrists yield, then lift the head just clear of the pavement.
    const strong=action==='skyfall';
    const wind=strong?[-.203,1.279,.438,-.674,-.207,.241]:raised;
    const stop=[-.055,.664,.577,.052,1.688,.041];
    const settle=[-.081,.657,.56,.061,1.66,.044];
    return track(p.t,[[0,rest],[.144,loop],[strong?.284:.241,wind],
      [.381,[-.167,1.079,.549,-.381,strong?.281:.498,.192]],
      [.464,[-.1,.902,.609,-.123,.966,.077],1.211],
      [.515,[-.054,.728,.596,.019,1.531,.049],1.21],[.53,stop,0],
      [.566,[-.068,.691,.569,.044,strong?1.566:1.609,.063]],
      [.622,settle],[.713,[-.099,.657,.544,-.05,1.624,.094]],
      [.862,[-.064,.537,.46,-.41,1.233,.359]],[1,rest]]);
  }
  const swing=[two?-.113:-.396,.947,.593,-.452,.614,.149];
  const drive=[two?-.051:-.165,.715,reach+.041,-.065,pitch,.013];
  const arrest=[two?-.071:-.201,hammer?.664:.591,reach,.141,stop,.082];
  const recover=[two?.045:-.445,.529,.488,-.32,1.377,.28];
  return track(p.t,[[0,rest],[.164,loop],[.281+(smash?.047:0),raised],[.449,swing],
    [.53,drive,1.41],[smash?.655:.632,arrest],[.814,recover],[1,rest]]);
}

// For a draw cut the off hand checks the mouth of the scabbard
// while the other sweeps out. Keep the edge low until it clears the
// shoulder. The second hand returns to the hilt on the follow-through.
function drawCut(p,rest) {
  const low=[.238,.487,.436,1.832,1.819,-.277];
  const drawn=[.334,.536,.604,1.437,1.692,-.198];
  const strike=[.014,.718,.677,.084,1.352,-.081];
  const finish=[-.289,.982,.511,-1.157,1.005,.199];
  const fold=[-.238,.773,.469,-.919,.426,.36];
  return track(p.t,[[0,rest],[.151,[.226,.531,.524,.757,1.197,-.046]],
    [.298,low],[.391,drawn],[.47,[.242,.614,.689,.821,1.543,-.137],1.18],
    [.53,strike,1.15],[.658,finish],[.81,fold],[1,rest]]);
}

function sweep(p,id,two,rest,act) {
  if(act==='draw')return drawCut(p,rest);
  const katana=id==='samurai',hook=act==='hook';
  const wide=act==='wide'||act==='alternate'||act==='cascade';
  const edge=katana?.193:id==='gladiator'?.274:.236;
  const chained=p.total>1,first=!p.hit,last=p.hit+1===p.total;
  const d=p.hit%2?1:-1;
  const depth=two?.562:.639;
  // The end guard on one side is exactly the next stroke's starting
  // guard, including all three angles. Do not teleport to idle in a flurry.
  const link=sign=>[two?.264*sign:-.291+.172*sign,.643,.492,1.344*sign,1.021,-sign*.158];
  const coil=[two?.331*d:-.594,.78+(wide?.061:0),two?.411:.162,
    d*(wide?1.783:1.354),1.041,-.091*d];
  const cut=[two?d*.203:-.42,.833,.519,d*.861,1.212,-.115*d];
  const strike=[two?-.021:-.164,.702+(p.hit%2?.087:0),depth,d*.046,1.44,two?.016:.048];
  const end=[two?-d*edge:-.013,hook?.527:.562,.522,-d*(wide?1.617:1.147),1.706,.089*d];
  if(hook){
    cut[1]=.732;cut[3]=-.459;
    strike[2]=.671;strike[4]=1.319;
    end[2]=.369;end[3]=.854;end[4]=1.389;
  }
  const finish=[two?.133:-.26,.513,.509,-.136*d,.904,.313];
  const begin=first?rest:link(d),out=last?rest:link(-d);
  const frames=[[0,begin],[chained&&!first?.169:.269,coil],[.437,cut],
    [.53,strike,1.105],[.689,end]];
  if(last)frames.push([.841,finish]);
  frames.push([1,out]);
  return track(p.t,frames);
}

// The mace can meet the same strike on a diagonal, behind a blessing,
// or after a full shoulder lift. Carry the flanges outside the shield rim.
function paladinBeat(p,rest){
  const t=p.t;
  switch(p.skill){
    case 'smite':
      return track(t,[[0,rest],[.217,[-.626,.642,.171,-1.073,.437,.308]],
        [.348,[-.564,1.069,.303,-1.134,.62,.081]],
        [.452,[-.387,.954,.526,-.717,1.011,.052]],
        [.53,[-.151,.807,.63,.013,1.236,-.045],1.294],
        [.675,[.019,.567,.529,.781,1.677,.036]],[.852,[-.391,.545,.495,.103,1.045,.232]],[1,rest]]);
    case 'holy_aura':
      return track(t,[[0,rest],[.174,[-.514,.733,.247,-.924,.511,.404]],
        [.305,[-.459,1.206,.213,-.481,.107,.062]],
        [.442,[-.498,.927,.481,-.642,.446,.214]],
        [.53,[-.314,.85,.623,-.116,1.285,.027],1.24],
        [.601,[-.213,.793,.671,.125,1.45,-.061]],
        [.777,[-.518,1.012,.346,-.37,.353,.247]],[1,rest]]);
    case 'lay_on_hands':
      return track(t,[[0,rest],[.219,[-.468,.516,.365,-.762,1.334,.122]],
        [.39,[-.367,.428,.486,-.731,1.676,.152]],
        [.53,[-.225,.677,.657,-.089,1.331,.008],1.18],
        [.642,[-.164,.89,.544,.118,.63,-.037]],
        [.836,[-.5,.749,.396,-.542,.347,.047]],[1,rest]]);
    case 'divine_hammer':
      return track(t,[[0,rest],[.186,[-.621,.926,.118,-.883,.429,.262]],
        [.324,[-.45,1.284,.283,-.467,-.12,.148]],
        [.441,[-.357,1.081,.569,-.312,.514,.197]],
        [.53,[-.197,.536,.727,.055,1.563,.018],1.106],
        [.602,[-.187,.476,.662,.076,1.576,.019]],
        [.749,[-.336,.548,.643,-.21,1.364,.104]],
        [.882,[-.537,.59,.373,-.661,.922,.322]],[1,rest]]);
  }
}

// Some buffs also land a hit. Use the actual class guard as the
// preparatory pose, then deliver before settling back into that guard.
function counterstroke(p,id,act,two,pole,rest){
  const guard=posture(act,two,pole);
  const wall=act==='wall';
  const closed=act==='prayer'||act==='set'||act==='brace';
  const start=guard.slice();
  start[1]=Math.min(1.04,start[1]);
  const end=guard.slice();
  end[1]=Math.min(.838,end[1])-.041;
  // A raised weapon is driven from the elbow. A polearm slides forward
  // with the point level even when planted defensively at either end.
  const strike=[two?.054:wall?-.431:-.199,wall?.694:.722,wall?.407:.568,
    wall?-.63:.064,wall?.49:pole?1.376:1.325,wall?.195:.091];
  const arrest=[two?.083:-.236,.629,.544,closed?.152:.623,pole?1.426:1.581,.132];
  const frames=[[0,rest],[.269,start],[.53,strike,1.25]];
  if(!wall)frames.push([.62,arrest]);
  frames.push([.779,end],[1,rest]);
  return track(p.t,frames);
}

export function weaponMotion(p) {
  const {id,t,stride,tuck}=p;
  const two=id!=='paladin'&&id!=='knight',pole=id==='lancer'||id==='halberdier';
  const chosen=p.recovery?relief[id]:moveSet[id][slot[p.slot]||0];
  const action=p.support&&!raised.has(chosen)?'guard':chosen;
  const rest=two?[.032,.431,.523,-.23,pole?1.16:1.014,.578]:[-.492,.596,.291,-.648,.437,.149];
  const high=action==='crush'||action==='skyfall'||action==='smite'||action==='chop';
  const drive=action==='thrust'||action==='volley'||action==='pierce';
  const support=p.support;
  const hold=support?parried(id,action,p,two,pole,rest):null;
  const wind=!support&&raised.has(action);
  const oath=id==='knight'&&support&&p.skill==='knight_technique'?
    track(t,[[0,rest],[.257,[-.427,.633,.413,-.406,.86,.091]],
      [.558,[-.525,.568,.341,-.608,1.336,.113]],
      [.762,[-.569,.493,.301,-.519,1.352,.214]],[1,rest]]):
    id==='paladin'&&!support&&paladinBeat(p,rest);
  const result=oath|| (wind?counterstroke(p,id,action,two,pole,rest):hold?hold.result:drive?thrust(p,id,two,pole,rest,action):
    high?overhead(p,id,two,pole,rest,action):sweep(p,id,two,rest,action));
  const [x,y,z,yaw,pitch,roll]=result;
  const loose=(p.hit>0&&t<.53||p.hit+1<p.total&&t>.53)?0:1-p.active;
  const step=stride*.056*loose;
  return balance(p,{hand:[x,y+.43*step,z+step],yaw,pitch:pitch+.38*tuck,roll,
    shift:two?.213:0,action,two,active:hold?.brace||wind&&action==='wall'?p.active:0,restore:hold?.restore,
    swing:!support&&!drive&&action!=='wall',drive});
}
