// Edges sit on the rounded coat. A shallow folded lip takes the key light
// while the lower, darker edge stays legible on a distant player.
import {piping,sheet,tint} from '../modelling.js';
import {follow} from './regalia.js';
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

function dickie(m,tip,c,lapel,dark,satin){
  const height=.738-tip;
  // The two panels return under the coat along the edges of the V. A
  // raised fabric roll traces the break on each lapel up to the notch.
  const placket=(u,v)=>{
    const a=(2*u-1)*.492*v;
    return follow(a,tip+height*v+.052*a*a,.043+.006*Math.cos(u*14));
  };
  sheet(m,placket,12,7,(u,v)=>tint(c,.826+.139*v+.067*Math.cos(2*u*Math.PI)));
  for(const d of sides){
    const leaf=(u,v,k=0)=>{
      const width=.428*u*(1+.05*Math.sin(u*3.14));
      const notch=Math.max(0,1-Math.abs((u-.75)*8));
      const a=width+(.341-.18*notch)*v*Math.sin(2.697*u);
      const y=tip+u*(height+.02)+.023*u*v-.089*Math.sin(Math.PI*u)*v+.017*v*notch;
      return follow(d*a,y,.076-.036*v-.022*u+.018*Math.sin(v*4)+k);
    };
    sheet(m,(u,v)=>leaf(u,v,-.017),16,5,dark,d>0);
    sheet(m,leaf,16,6,(u,v)=>tint(lapel,.971+.168*Math.sin(v*5)+.097*u),d>0);
    piping(m,t=>leaf(t,0),17,.009,tint(lapel,1.35));
    piping(m,t=>leaf(t,1),17,.009,dark);
    if(!m.coarse&&!satin)for(let j=1;j<11;j++)
      piping(m,t=>leaf((j+t*.537)/12,.831,.006),2,.0028,tint(lapel,1.531),4);
    const collar=(u,v)=>{
      const a=.034+.376*u*(1-v)+.22*v;
      return follow(d*a,.745+.016*u-(.105+.015*u)*v,.088+.024*v+.008*Math.sin(4*u));
    };
    sheet(m,collar,7,6,(u,v)=>tint(c,.911+.137*v),d>0);
    piping(m,t=>collar(1,t),6,.006,dark);
    piping(m,t=>collar(0,t),7,.0046,tint(c,.758));
  }
}

function bowTie(m,c,lining){
  for(const d of sides){
    const at=(u,v)=>{
      const a=v*6.283185;
      const w=(.038+.052*u-.014*u**4)*Math.sin(a);
      return [d*(.014+.151*u)-d*w*.092,.026*u+w,
        .021+.036*Math.cos(a)*(.556+.637*u)+.011*Math.sin(u*4.13)];
    };
    sheet(m,at,10,15,(u,v)=>tint(c,.87+.392*Math.sin(u*2.242)+.166*Math.cos(12.566*v)),d>0);
    sheet(m,(t,u)=>{
      const [x,y,z]=at(1,t);
      return [x+.003*d,.026+(y-.026)*u,.011+(z-.011)*u];
    },16,3,lining,d>0);
    piping(m,t=>at(1,t),16,.006,tint(c,1.284));
    if(!m.coarse)for(const j of sides)
      piping(m,t=>at(.844*t,j*.079),7,t=>.011-.009*t,lining,4);
  }
  m.lathe([[-.048,.037,.026,lining,.06],[-.039,.043,.034,c,.059],
    [.013,.038,.038,tint(c,1.351),.057],[.056,.046,.031,c,.053],[.062,.025,.023,lining,.052]],12,true,true);
}

function tieKnot(m,c,tip,agent){
  const at=(u,v)=>{
    const w=u*2-1;
    const t=tip+.013+(.656-tip)*v+Math.abs(w)*.021;
    return follow(.104*w*(1-.337*v),t,.085+.012*(1-Math.abs(w)));
  };
  sheet(m,at,8,5,(u,v)=>tint(c,.876+.204*u+.146*v));
  if(agent)for(const j of [.153,.522])piping(m,u=>at(u,j+.2*u).map((x,i)=>i===2?x+.003:x),9,.005,gleam);
  m.group(0,.676,.511,0,()=>m.lathe([[-.043,.029,.021,tint(c,.7)],[-.033,.039,.031,c],
    [.023,.061,.037,tint(c,1.174)],[.031,.061,.03,c],[.036,0,0]],9,true,true));
}

export function lapels(m,id,[dark,main,edge,,cut,detail]) {
  const [shirt,flapColour,tie]=jacket[id]||[pearl,main,dark];
  const bow=detail==='bow',medical=detail==='medic';
  const suit=cut==='suit',dinner=id==='wedding_emcee'||id==='karaoke_host';
  const hasTie=id==='civil_servant'||id==='property_agent'||id==='karaoke_host';
  const open=id==='financial_advisor'||id==='bus_captain';
  const tip=medical?.624:open?.563:bow?.505:.482;
  const shade=dinner?flapColour:medical?pearl:tint(main,1.148);
  front(m,dark,main);
  dickie(m,tip,shirt,shade,dark,dinner);
  if(hasTie)tieKnot(m,tie,tip,id==='property_agent');
  if(bow)m.group(0,.65,.511,0,()=>{
    if(dinner)bowTie(m,0x362137,0x170f26);
    else bowTie(m,0x763981,0x45245e);
  },dinner?1.039:.894);
  if(id!=='tuition_teacher'&&detail!=='pass'&&detail!=='driver'&&!medical){
    for(const y of [.336,.418,.507]){
      if(y+.032>tip)continue;
      const [x,at,z]=follow(0,y,.045);
      cabochon(m,x,at,z,suit?gold:edge,dark,.024);
    }
  }
}
