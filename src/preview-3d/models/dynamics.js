import {ease} from './joints.js';
import {track} from './leverage.js';

// The three platforms have different wheelbases and loads. Each row
// sets approach, steering lock, weight transfer, impact and deceleration.
// All distances are offsets on the model. The player, path and collision
// volume always stay where the simulation put them.
const bus_captain={
  basic:[.427,.096,.146,.712,.367],
  Z:[.493,.196,.367,.656,.438],
  X:[.457,.421,.609,.877,.517],
  C:[.268,.038,.056,.557,1],
  V:[-.061,-.033,-.101,0,.32],
  T:[.222,-.074,-.197,.45,.773],
};
const grab_driver={
  basic:[.424,-.081,-.186,.562,.362],
  Z:[.497,-.193,-.493,.537,.581],
  X:[.38,.267,.553,.586,.891],
  C:[.441,-.383,-.587,.589,.418],
  V:[-.127,.041,.104,0,.424],
  T:[.589,.073,.19,.843,.453],
};
const delivery_rider={
  basic:[.176,-.045,-.114,.258,.106],
  Z:[.222,-.074,-.136,.349,.182],
  X:[.272,.174,.369,.341,.21],
  C:[.096,-.088,-.17,.113,.14],
  V:[-.064,.029,.077,0,.063],
  T:[.326,.119,.231,.241,.23],
};
const routes={bus_captain,grab_driver,delivery_rider};
const wave=(t,a,b,c)=>ease(t,a,b)-ease(t,b,c);
const clamp=(x,k)=>Math.max(-k,Math.min(k,x));

export function manoeuvre(p){
  const {id,slot,t,walk,time}=p;
  const bus=id==='bus_captain',rider=id==='delivery_rider';
  const defensive=slot==='V',door=bus&&slot==='T';
  const swerve=id==='grab_driver'&&slot==='C';
  const wide=bus&&slot==='X';
  const [run,arc,lock,force,brake]=routes[id][slot]||routes[id].basic;
  // Hands and tyres take lock first. The rear axle follows through the
  // turn. At the stop, the front wheels unwind before the body settles.
  const load=wave(t,.016,.212,.447);
  const drive=wave(t,.189,.421,.551);
  const line=wave(t,.104,.475,.889);
  const back=wave(t,.522,.72,.931);
  const look=wave(t,0,.235,.682)-.649*back;
  const aim=wave(t,.024,.303,.654)-(swerve?1.216:wide?.721:.532)*back;
  const sweep=wave(t,.093,wide?.519:.471,.929)-(swerve?.336:.101)*wave(t,.651,.809,.989);
  // The step already translates the platform. Show the steering input,
  // change in tyre load and brake release without adding a second dash.
  const slip=p.dodge||0,sign=(p.steer||p.evasion?.across||0)<0?-1:1;
  const avoid=sign*(wave(slip,0,.242,.543)-.741*wave(slip,.384,.649,.943));
  const recover=wave(slip,.465,.712,.973);
  const turn=arc*sweep+.105*avoid;
  const wheel=clamp((p.steer||0)*(1-.393*line)+lock*aim+.381*avoid,.631);
  const impact=wave(t,.53,bus?.607:.577,bus?.753:.676)*force;
  const recoil=wave(t,bus?.616:.591,bus?.76:.705,bus?.924:.844)*force;
  const settle=wave(t,.741,.85,.983)*force;
  const slow=p.brakeTime?1-ease(.19-p.brakeTime,.036,.191):p.braking?1:0;
  const brakeTime=wave(t,brake>.7?.304:.418,brake>.7?.528:.594,.81);
  const stop=Math.min(1,brake*brakeTime+.58*slow+.612*recover);
  const travel=defensive?run*line:run*(
    (door?ease(t,.137,.409):ease(t,.174,.541))-ease(t,door?.738:.643,1));
  const advance=travel-(defensive?0:rider?.03:.046)*load-.064*impact+.017*recoil;
  // Chassis rides on the axles. A heavier bus takes longer to compress
  // and to restore its normal ride height. Never move the tyres with it.
  const pitch=(.012*load-.036*drive+.051*stop+.055*impact-.037*recoil+.01*settle)
    *(bus?.864:1);
  const road=.007*walk*Math.sin(time*12.7);
  const spring=road-.012*load-.018*stop-.027*impact+.014*recoil-.006*settle;
  const roll=bus?.076:.061;
  const bank=roll*turn+.029*wheel+.03*arc*wave(t,.321,.588,.886);
  const glance=(bus?.31:.378)*lock*look+.23*(p.steer||0)+.102*avoid;
  const nod=.09*stop+.139*impact-.077*recoil+.016*settle;
  const doorOpen=door?ease(t,.411,.537)-ease(t,.648,.76):0;
  return {wheel,turn,look:glance,bump:impact,stop,bank,pitch,spring,advance,nod,
    check:defensive?line:0,door:doorOpen,drive,back,load,recoil,settle};
}

const stowed=[-.568,.641,.132,.012,.026,.101];
const cocked=[-.749,.893,-.088,-.668,.771,.217];
const tuck=[-.508,.787,.232,.161,.077,.076];
const dip=[-.631,.571,.239,-.173,.312,.148];
const level=[-.612,.886,.441,-.171,-.497,.341];
// The controls and the shoulder turn first. The bag swings from
// the hand and its base rolls under the strap on the follow-through.
export function riderPose(p,steer){
  const {t,slot}=p;
  const wide=slot==='X',cover=slot==='C',drop=slot==='Z',fast=slot==='T';
  const safe=slot==='V';
  const wind=wide?[-.803,.858,-.167,-.889,.821,.347]:drop?
    [-.657,1.153,.191,-.47,.733,.154]:cocked;
  const meet=wide?[-.31,.921,.671,.509,-1.414,.218]:drop?
    [-.468,.731,.653,.223,-1.622,.046]:fast?
    [-.291,.831,.77,.242,-1.493,.111]:[-.472,.876,.661,.227,-1.471,.071];
  const finish=wide?[-.246,.998,.521,1.131,-2.337,-.363]:drop?
    [-.514,.638,.506,.217,-1.937,-.253]:[-.395,.849,.518,.716,-2.201,-.173];
  const guard=[-.483,.977,.51,.27,-.946,-.281];
  const path=!t?stowed.slice():safe?
    track(t,[[0,stowed],[.231,dip],[.46,tuck],[.748,tuck],[1,stowed]]):
    cover?track(t,[[0,stowed],[.193,dip],[.351,level],[.48,guard],
      [.64,[-.441,.963,.437,.161,-1.096,-.329]],[.813,tuck],[1,stowed]]):
    track(t,[[0,stowed],[.127,dip],[fast?.212:.276,wind],[.397,level],
      [.53,meet,1.296],[wide?.689:.63,finish],[.752,[-.541,.736,.474,.339,-1.107,-.227]],
      [.867,[-.693,.719,.28,-.012,-.238,-.204]],[1,stowed]]);
  const load=wave(t,.004,.252,.459),carry=wave(t,.162,.43,.736);
  const hit=wave(t,.441,.589,.779),hold=wave(t,.243,.511,.979);
  const follow=wave(t,.543,.712,.937),swing=wave(t,.676,.789,.977);
  const loose=safe?.173:cover?.438:1;
  const phase=p.time*5.81+.032;
  const coast=(1-hold)*p.walk;
  path[2]+=.055*Math.sin(phase)*coast;
  path[4]+=.073*Math.sin(phase-.659)*coast;
  const lag=(.627*wave(t,.193,.389,.552)-.536*wave(t,.463,.602,.776)
    +.317*wave(t,.642,.752,.882)-.091*wave(t,.759,.852,.981))*loose;
  const tilt=(.262*load-.26*hit+.141*follow)*loose;
  const shoulders=(wide?.623:.479)*loose*(-load+.806*carry+.361*hit-.226*swing);
  const pitch=.023*p.walk+(safe?-.084:fast?.146:wide?.108:.094)*hold-.083*load+.052*hit-.029*swing;
  const bank=-.138*steer+(-.127*load+.092*hit-.041*swing)*loose;
  const look=.359*steer-.087*shoulders;
  const z=-.057*load+(fast?.093:.064)*carry-.019*follow;
  const dipHeight=.069*load+.041*follow+.024*hit-.016*swing;
  return {path,pitch,bank,look,shoulders,z,dip:dipHeight,drag:.389*load-.393*follow,
    lag,tilt,foot:.056*load+.047*hit,sway:-.047*load+.055*follow,hold};
}
