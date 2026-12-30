import {arm,ease} from './joints.js';
import {track} from './leverage.js';
import {toolSpace} from './toolSpace.js';
import {implementInHand} from './tools.js';
import {socket} from './contact.js';
import {stroke,pearl,silver,ink} from './figure.js';

const rest=[-.287,.594,.42,.089,.266,.142];
const high=[-.526,.966,.262,-.661,-.422,.267];
const back=[-.62,.814,.168,-.563,-.767,.207];
const forward=[-.271,.723,.648,.133,1.094,.075];
const low=[-.306,.555,.683,.173,1.296,.146];
const reel=[-.293,.668,.573,.124,.825,.138];
const pulled=[-.405,.822,.413,-.106,.163,.239];
const slip=[-.258,.534,.524,.224,.489,.094];
const hold=[-.414,.63,.453,-.217,.729,.432];
const trophy=[-.54,1.027,.439,-.236,-.151,.417];
const step=(t,a,b,c)=>ease(t,a,b)-ease(t,b,c);

function rodPath(p,mode){
  const t=p.t;
  if(!t)return rest;
  if(mode==='cast'||mode==='flick'){
    const short=mode==='flick';
    return track(t,[[0,rest],[.132,short?slip:reel],[short?.257:.303,short?high:back],
      [.41,[-.411,.923,.389,-.259,.019,.224]],[.53,forward,1.35],
      [.618,short?[-.283,.687,.654,.16,1.196,.129]:low],[.776,reel],[1,rest]]);
  }
  if(mode==='haul'||mode==='reel'){
    const heavy=mode==='haul';
    return track(t,[[0,rest],[.158,reel],[.328,low],[.419,reel],
      [.53,heavy?trophy:pulled],[.602,heavy?pulled:hold],[.74,reel],[.864,slip],[1,rest]]);
  }
  if(mode==='set')return track(t,[[0,rest],[.226,pulled],[.408,hold],[.683,hold],[.818,slip],[1,rest]]);
  if(mode==='wind')return track(t,[[0,rest],[.26,slip],[.438,reel],[.778,slip],[1,rest]]);
  return track(t,[[0,rest],[.23,pulled],[.515,low],[.738,forward],[1,rest]]);
}

// The float hangs vertically under gravity even when the handle turns.
// During a cast the game takes over both float and line at release.
function float(m,tip,t,casting,pull,stride,pattern){
  const carry=casting?1-ease(t,.441,.531)+ease(t,.792,.983):1;
  if(carry<.005)return;
  const a=.173*stride+.591*step(t,.093,.362,.509)-.156*step(t,.528,.773,1);
  const length=carry*(.452-.192*pull);
  const [x,y,z]=tip;
  const end=[x-.046*Math.sin(a),y-length*Math.cos(a),z+length*Math.sin(a)];
  stroke(m,[tip,[(x+end[0])*.5,y-.55*length,z+.428*length*Math.sin(a)],end],.005,pearl,4);
  m.group(...end,0,()=>{
    m.frustum(0,0,0,.012,.012,.18,ink,6);
    m.ellipsoid(0,0,0,.046,.062,.046,0xeb4141,9,6);
    m.frustum(0,-.013,0,.046,.048,.024,pearl,9);
    m.frustum(0,.035,0,.044,.039,.013,pattern?.edge||0xffca5c,9);
    m.curve([[0,-.077,0,.007,silver],[0,-.112,0,.007],[.023,-.131,0,.006],[.041,-.1,0,.004]],5);
  },carry,-a*.7);
}
export function angler(m,p,motion) {
  const mode=p.recovery?'wind':motion;
  const casting=mode==='cast'||mode==='flick';
  const haul=mode==='haul'||mode==='reel';
  const {t,trim,stride,active}=p;
  const [x,y,z,yaw,pitch,roll]=rodPath(p,mode);
  const pull=step(t,.271,.522,.801);
  const relax=step(t,.536,.614,.704)-.32*step(t,.674,.733,.806);
  // The blank loads against the acceleration. Let the tip pass the rod
  // when the wrist stops, then spring back once at much lower amplitude.
  const flex=casting?-.325*step(t,.295,.438,.526)+.174*relax:
    haul?.349*pull-.103*relax:.048*pull;
  const turns=mode==='lower'?-1:haul||mode==='wind'?2:casting?0:1;
  const phase=turns*Math.PI*2*(haul?.34*ease(t,.117,.321)+.66*ease(t,.543,.903):ease(t,.111,.848));
  const crank=[.159,.147+.077*Math.sin(phase),.048+.077*Math.cos(phase)];
  const hand=[x,y+.026*stride*(1-active),z+.055*stride*(1-active)];
  const grip=toolSpace(hand,yaw,pitch,roll);
  const support=grip(...crank);
  const slide=casting?step(t,.083,.291,.786):mode==='set'?step(t,.094,.39,.892):0;
  if(slide){
    const butt=grip(.016,-.181,0);
    for(let i=0;i<3;i++)support[i]+=(butt[i]-support[i])*slide;
    support[0]+=.066*Math.sin(slide*Math.PI);
  }
  arm(m,-1,hand,trim);
  arm(m,1,support,trim);
  const tip=[0,1.276,.145+flex];
  m.group(...hand,yaw,()=>{
    implementInHand(m,p.id,{...p,tackle:{crank,flex}});
    socket(m,p.id,...tip);
  },1,pitch,roll);
  float(m,grip(...tip),t,!p.support,pull,stride*(1-active),p.kit?.pattern);
}
