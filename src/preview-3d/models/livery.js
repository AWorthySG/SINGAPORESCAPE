// Edges sit on the rounded coat. A shallow folded lip takes the key light
// while the lower, darker edge stays legible on a distant player.
import { bead, brass, gold, gleam, ink, silver, sides, pearl, leather, stroke } from './figure.js';

function cabochon(m,x,y,z,c,edge,r=.027) {
  m.rod(x,y,z-.008,x,y,z+.006,r*1.28,edge,9);
  m.ellipsoid(x,y,z+.009,r,r,.015,c,10,6);
  bead(m,x-r*.29,y+r*.33,z+.02,r*.269,pearl);
}
function front(m,colour,edge) {
  const seam=[[0,.35,.36],[0,.477,.405],[0,.592,.428],[0,.709,.441]];
  stroke(m,seam,.018,colour);
  stroke(m,seam.map(([x,y,z])=>[x+.013,y,z+.011]),.006,edge,4);
}
function flap(m,d,fill,light,shadow,v) {
  const p=([x,y,z])=>[d*x,y,z];
  const [a,b,c,e,f]=v.map(p);
  m.quad(a,b,c,e,fill);
  m.tri(a,e,f,light);
  stroke(m,[b,c,e,f],.008,shadow,5);
  stroke(m,[a,b],.009,light,5);
}
const colours={
  ns_regular:[0x394126,0x899342,0x29301b],
  sniper:[0x3b4c20,0x959845,0x303221],
  wildlife_rescuer:[0x677032,0xbeb451,0x38391d],
  queue_marshal:[0xffcc56,0xffed91,0xa86119],
  event_photographer:[0xda96ae,0xffefdf,0x542d51],
  policeman:[0x1f3b6a,0x4b6a9a,0x0c1634],
  mrt_controller:[0x126143,0x47a48c,0x0b312f],
  fisher:[0xdbc056,0xffdf80,0x794821],
};

// Raised yoke, pocket flaps, shoulder boards and an actual button band
// instead of the broad white shirt used beneath the dress jackets.
export function utility(m,id,[shade,main,edge]) {
  const [fold,lip,welt]=colours[id]||[main,edge,shade];
  const service=id==='policeman'||id==='mrt_controller';
  const army=id==='ns_regular'||id==='sniper';
  const high=id==='queue_marshal'||id==='wildlife_rescuer';
  const rim=service?edge:army?0xd1af57:welt;
  front(m,welt,main);
  for(const d of sides) {
    const a=[0,.716,.443],b=[.191*d,.769,.397],c=[.093*d,.638,.444];
    m.tri(a,b,c,welt);
    const low=high?.583:.622;
    flap(m,d,fold,lip,welt,[[.319,.784,.329],[.134,.75,.439],[.026,low+.023,.46],
      [.173,low,.439],[.292,.724,.375]]);
    if(!high) {
      m.group(.354*d,.748,.278,.889*d,()=>{
        m.block(0,0,0,.141,.052,.047,welt,.017);
        m.block(0,.012,.019,.13,.037,.034,fold,.012);
        if(service)for(const i of [0,1])m.box(.017+i*.029,0,.037,.012,.039,.011,silver);
        bead(m,-.039,.002,.041,.012,rim);
      },1,0,-.259*d);
    }
    m.group(.222*d,.521,.357,.5*d,()=>{
      m.block(0,0,0,.184,.142,.072,welt,.016);
      m.block(0,-.004,.008,.167,.123,.073,main,.014);
      m.block(0,.045,.044,.183,.045,.033,fold,.011);
      m.tri([-.09,.028,.062],[0,-.005,.073],[.09,.028,.062],fold);
      stroke(m,[[-.079,.027,.066],[0,-.002,.073],[.079,.027,.066]],.006,welt,5);
      cabochon(m,0,.012,.071,rim,welt,.014);
    });
  }
  for(const [y,z] of [[.486,.428],[.574,.441],[.657,.454]])
    cabochon(m,0,y,z,service?edge:army?brass:rim,shade,.019);
  if(army){
    // Camouflage shapes follow the side of the jacket and leave the
    // central opening and the pocket tabs visible at game scale.
    for(let i=0;i<17;i++){
      const a=i*.27+.981,x=Math.sin(a),z=Math.cos(a);
      const y=.382+.264*((i*11%17)/17);
      const r=.411+.207*(y-.382);
      m.group(x*r,y,z*r*.912,a,()=>{
        const tint=i%3===0?edge:shade;
        m.ellipsoid(0,0,0,.072,.032,.014,tint,8,4);
        m.ellipsoid(.051,.018,-.003,.036,.027,.015,tint,7,4);
      },1,0,Math.sin(i*1.25)*.57);
    }
  }
  if(id==='wildlife_rescuer') {
    m.ellipsoid(.219,.549,.428,.029,.02,.009,welt,7,4);
    for(let j=-1;j<2;j++)bead(m,.223+.023*j,.581-Math.abs(j)*.008,.427-j*.009,.011,welt);
  }else if(id==='mrt_controller'){
    m.group(.219,.618,.414,.439,()=>{
      m.block(0,0,0,.103,.051,.015,gold,.006);
      for(const d of sides)m.block(d*.019,.003,.011,.029,.021,.012,ink,.004);
    });
  }else if(id==='fisher'){
    m.group(-.26,.63,.38,-.51,()=>{
      m.rod(0,-.045,.029,.042,.121,0,.009,leather,6);
      m.ellipsoid(.008,.017,.024,.032,.046,.029,pearl,8,5);
      m.ellipsoid(.013,.035,.024,.033,.029,.031,0xef4e45,8,4);
    });
  }
}

const jacket={
  middle_manager:[0xe1f2ff,0x6178a4,0x1d3c69],
  property_agent:[pearl,0x971a3d,0xbe282e],
  financial_advisor:[pearl,0xd6eadb,0x276944],
  civil_servant:[0xc4dbff,0x7499c5,0x243965],
  wedding_emcee:[0xfff4d5,0x761934,ink],
  tuition_teacher:[0xead5f6,0xae7bd7,0x6a3286],
  karaoke_host:[pearl,0xc64a88,0xf2cb57],
  staff_nurse:[0xfffbef,0x96dbc0,0x1e8163],
  bus_captain:[0xfee3d5,0xe79cae,0xb17087],
};

export function lapels(m,id,[dark,main,edge,,cut,detail]) {
  const [shirt,flapColour,tie]=jacket[id]||[pearl,main,dark];
  const bow=detail==='bow',medical=detail==='medic';
  const suit=cut==='suit',dress=suit||id==='civil_servant'||id==='middle_manager';
  const hasTie=dress&&!bow&&id!=='financial_advisor'&&id!=='middle_manager';
  const high=medical||id==='financial_advisor';
  const tip=high?.633:bow?.554:dress?.511:.611;
  const v=[0,tip,.456],a=[0,.71,.452];
  front(m,dark,main);
  for(const d of sides) {
    const b=[.182*d,.759,.41],c=[.118*d,.621,.442];
    m.quad(a,b,c,v,shirt);
    const slope=[[.214*d,.768,.413],[.155*d,.682,.445],v];
    stroke(m,slope,.019,dark);
    stroke(m,slope.map(([x,y,z])=>[x,y,z+.014]),.01,high?pearl:flapColour,5);
    if(!medical) {
      const light=suit&&id!=='financial_advisor'&&id!=='tuition_teacher'?flapColour:shirt;
      flap(m,d,flapColour,light,dark,[[.271,.772,.368],[.181,.751,.419],
        [.032,tip+.013,.461],[.15,tip+.059,.454],[.246,.701,.419]]);
      m.tri([0,.71,.465],[.183*d,.776,.433],[.098*d,.647,.478],shirt);
    }
  }
  if(hasTie) {
    m.group(0,.641,.475,0,()=>{
      const end=tip-.617;
      m.quad([-.024,.06,.004],[-.046,end+.031,.002],[0,end,.003],[0,.057,.014],tie);
      m.quad([.023,.06,.004],[.046,end+.031,.002],[0,end,.003],[0,.057,.014],dark);
      m.frustum(0,.055,.004,.029,.05,.053,tie,6);
      if(id==='property_agent')for(let j=0;j<2;j++)m.rod(-.031,j*.05-.049,.01,.029,j*.05-.024,.01,.006,gleam,4);
    });
  }
  if(bow) {
    const colour=id==='wedding_emcee'?ink:dark;
    for(const d of sides)m.group(.08*d,.691,.481,0,()=>{
      m.ellipsoid(0,0,0,.086,.052,.029,colour,11,6);
      m.ellipsoid(.015*d,.007,.023,.048,.022,.009,id==='wedding_emcee'?0x432f43:0x8a54ab,9,4);
    },1,0,d*.327);
    cabochon(m,0,.691,.511,colour,dark,.033);
  }
  if(id!=='tuition_teacher'&&detail!=='pass'&&detail!=='driver'&&!medical)
    for(const [y,z] of [[.362,.382],[.448,.404],[.532,.429]]) {
      if(y+.012>tip)continue;
      cabochon(m,0,y,z,suit?gold:edge,dark,.021);
    }
  if(id==='middle_manager') {
    m.block(-.217,.547,.416,.098,.076,.022,dark,.009);
    m.box(-.217,.545,.433,.093,.046,.011,pearl);
  }
}
