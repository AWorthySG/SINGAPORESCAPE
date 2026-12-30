import {track} from './leverage.js';
import {ease} from './joints.js';
import {gold,pearl} from './figure.js';

// The strap carries the shield while the hand leaves its bar. Hold
// the neck of the flask at the smile as the base swings up to pour.
function drink(m,p,guard){
  const {t,flow}=p;
  const g=ease(t,.058,.254)-ease(t,.841,.971);
  if(!g||m.rack)return;
  const sip=ease(t,.254,.476)-ease(t,.624,.833);
  const pour=ease(t,.402,.554)-ease(t,.593,.748);
  const dip=ease(t,.025,.181)-ease(t,.199,.334)+ease(t,.746,.846)-ease(t,.859,.976);
  const angle=-.159-1.042*sip-.683*pour;
  const reach=-.196*Math.sin(angle);
  const neckX=.359*Math.sin(flow?.look||0);
  const neckY=.93-.349*Math.sin(flow?.nod||0);
  const hand=[.464-.056*dip,.568-.24*dip,.238-.141*dip+.112*g];
  hand[0]+=(neckX+.309*reach-hand[0])*sip;
  hand[1]+=(neckY-.196*Math.cos(angle)-hand[1])*sip;
  hand[2]+=(.361+.951*reach-hand[2])*sip;
  const visible=ease(t,.142,.212)-ease(t,.829,.891);
  if(visible>0)m.group(...hand,.314,()=>{
    m.lathe([[-.096,.057,.057,0x90334a],[-.068,.092,.092,0xda4456],
      [.053,.091,.091,0xed5e6a],[.09,.075,.075,0xfba06b],[.114,.042,.042,0x9be4e8],
      [.171,.042,.042,0xadedef],[.181,.055,.055,gold],[.196,.057,.057,pearl]],12,true,true);
    m.frustum(0,.072,0,.091,.087,.022,gold,12);
    m.ellipsoid(-.043,.045,.073,.023,.041,.014,pearl,9,5);
  },visible,angle);
  const [a,b,c]=guard;
  const grip=[a+(hand[0]-a)*g,b+(hand[1]-b)*g,c+(hand[2]-c)*g];
  // Follow the forearm behind the fist, with the rim swung to the outside.
  guard[0]=grip[0]+(.079+.212*sip)*g;
  guard[1]=grip[1]+(.092*dip-.191*sip)*g;
  guard[2]=grip[2]-(.112+.051*sip)*g;
  guard[3]+=(1.144-guard[3])*g;
  guard[4]*=1-g;
  return grip;
}

const ready=[.52,.591,.238,.441,0];
const poses={
  shield_wall:[[0,ready],[.153,[.321,.699,.422,.159,-.227]],
    [.305,[.248,.667,.345,.38,.047]],[.402,[.144,.782,.521,.193,-.019]],
    [.53,[.043,.826,.788,-.062,-.086]],[.604,[.113,.735,.584,.041,.139]],
    [.778,[.19,.761,.521,.116,-.121]],[1,ready]],
  hold_fast:[[0,ready],[.185,[.382,.602,.491,.136,.096]],
    [.379,[.089,.68,.509,-.161,-.091]],[.665,[.068,.646,.48,-.192,-.13]],
    [.793,[.198,.717,.538,.074,-.105]],[1,ready]],
  holy_aura:[[0,ready],[.277,[.444,.934,.301,.569,-.353]],
    [.493,[.537,.716,.315,.782,-.155]],[.716,[.252,.875,.442,.216,-.253]],[1,ready]],
  lay_on_hands:[[0,ready],[.295,[.097,.742,.443,.014,-.224]],
    [.498,[.478,.745,.422,.331,-.106]],[.719,[.156,.78,.476,-.196,-.438]],[1,ready]],
  paladin_technique:[[0,ready],[.286,[.287,.619,.53,.336,.213]],
    [.484,[.156,1.028,.545,.018,-.696]],[.676,[.131,.977,.514,-.09,-.602]],[1,ready]],
};
export function wieldShield(m,p,guard){
  if(p.skill==='knight_technique'&&p.support)return drink(m,p,guard);
  const motion=poses[p.skill];
  if(!motion||!p.flow)return;
  const row=track(p.t,motion);
  for(let i=0;i<5;i++)guard[i]=row[i];
}
