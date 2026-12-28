// Travel gear wraps around the body and stays attached at the chest.
import {piping,sheet,tint} from '../modelling.js';
import {follow} from './regalia.js';
import {bead,brass,gold,gleam,ink,leather,pearl,sides,tau} from './figure.js';

export function kerchief(m,shadow,silk,trim,rise=0) {
  const line=(u,v)=>{
    const a=(u-.5)*tau,fold=Math.sin(v*8.4+2*a);
    const point=Math.max(0,Math.cos(a))**4;
    const y=.687+rise+.079*v+.025*Math.sin(a)-(.177*(1-v)+.048)*point;
    return follow(a,y,.063+.013*fold+.028*(1-v)*point);
  };
  sheet(m,line,44,6,(u,v)=>v<.306?shadow:tint(silk,.944+.072*Math.sin(u*31+v*7)));
  piping(m,t=>line(t,.072),42,.012,trim);
  piping(m,t=>line(t,.993),42,.016,silk);
}

function ammunition(m,d) {
  // Each loop holds a single short, rimmed cartridge.
  const band=(t,v)=>follow(d*(1.15-2.17*t),.696-.416*t+.101*v,.056);
  sheet(m,band,24,3,(u,v)=>v===0?0x532522:leather,true);
  for(const side of [0,1])piping(m,t=>band(t,side),24,.009,0xefaa4d);
  for(let i=0;i<6;i++){
    const a=.084+i*.11;
    m.group(...band(a,.531),d*(1.15-a*2.17),()=>{
      m.frustum(0,0,.021,.025,.025,.113,0xf3aa3d,9);
      m.frustum(0,-.045,.021,.029,.028,.016,gold,9);
      m.frustum(0,.066,.021,.021,.012,.025,0xb3522b,9);
      m.frustum(0,.002,.023,.03,.032,.061,0x923d26,8);
      m.rod(-.016,.016,.05,.015,.016,.05,.005,0xefb67e,5);
    },1,-.12,d*.338);
  }
}

function charm(m,id) {
  const jade=id==='merchant',golden=jade?0xffcb68:0xff7928;
  const at=t=>follow(1.46*Math.sin((t-.5)*Math.PI),.675+.09*(2*t-1)**2,.072);
  piping(m,at,26,jade?.01:.013,jade?gold:0x943426);
  if(!jade)return;
  m.group(0,.58,.502,0,()=>{
    m.rod(0,.027,0,0,.104,0,.012,gold);
    const round=t=>[Math.sin(t*tau)*.057,Math.cos(t*tau)*.057,0];
    piping(m,round,20,.027,0x056850,8);
    piping(m,t=>round(t).map((x,i)=>i===2?.013:x),20,.017,0x1cc899,6);
    bead(m,-.029,.044,.03,.011,0xafffec);
    for(const d of sides){
      m.rod(0,-.056,0,d*.028,-.119,0,.009,0x8b1333);
      bead(m,d*.03,-.115,.005,.017,golden);
      m.frustum(d*.027,-.164,-.003,.029,.009,.07,0xe9352e,7);
    }
  });
}

export function journey(m,id){
  switch(id){
    case 'pistoler':
      ammunition(m,1);kerchief(m,0x86132a,0xc83219,0xffba6a,.035);break;
    case 'sniper':{
      // A loose scrim complements the boonie. Stop short of the cheek weld.
      kerchief(m,0x233c20,0x515e27,0x9f9c41,.018);
      for(let j=0;j<9;j++){
        const a=(j-4)*.243;
        const [x,y,z]=follow(a,.661+.054*Math.sin(9*a),.078);
        m.group(x,y,z,a,()=>{
          const L=.078+.049*Math.cos(j*3.25);
          m.curve([[0,.026,0,.021,0x283828],[.014,-.023,.01,.031,j%2?0x8d9437:0x636825],
            [-.02,-L,.017,0,0x989445]],5);
        },1,.148,Math.cos(j*2.32)*.53);
      }
      break;
    }
    case 'rogue':
    case 'archer':
    case 'ranger':{
      const dark=id==='rogue',long=id==='ranger';
      const trim=dark?0xffb578:long?0xf2bd3a:0xa6d356;
      const c=dark?0x591451:long?0x034532:0x416417;
      const y=long?.68:.633;
      for(const d of sides){
        const line=t=>follow(d*(.042+t*1.04),y+.09*t+.023*t*t,.117-.055*t);
        piping(m,line,15,.016,c);
        piping(m,t=>line(t).map((x,k)=>k===2?x+.011:x),15,.008,trim);
      }
      if(dark){
        m.group(0,.659,.543,0,()=>{
          m.block(0,0,0,.118,.118,.041,brass,.017);
          m.block(0,0,.024,.093,.093,.042,gold,.017);
          const pt=i=>[.046*Math.sin(Math.PI*i/2),.046*Math.cos(Math.PI*i/2),.051];
          for(let i=0;i<4;i++)m.tri(pt(i+1),pt(i),[.008,.011,.081],[0xf8216a,0x9e165b,0xb2184d,0xff93bd][i]);
        },1,0,.785);
      }else{
        const x=long?-.237:-.28;
        m.group(x,.688,.457,-.42,()=>{
          m.ellipsoid(0,0,0,.078,.079,.023,leather,13,6);
          m.ellipsoid(0,0,.018,.061,.063,.02,trim,13,6);
          m.curve([[.009,-.047,.041,.012,c],[0,.009,.043,.03,c],[-.025,.043,.04,0,0x293820]],6);
        });
      }
      break;
    }
    case 'monk':
    case 'merchant':charm(m,id);break;
    case 'ninja':{
      kerchief(m,0x2b0e4a,0x812793,0xc962cf,.039);
      for(let i=-1;i<=1;i++){
        const a=.524+i*.166;
        m.group(...follow(a,.449,.116),a,()=>{
          m.frustum(0,0,0,.021,.019,.151,ink,6);
          for(const j of [0,1,2])m.frustum(0,.048+.025*j,0,.022,.021,.011,gleam,6);
          m.frustum(0,-.081,0,.025,.026,.032,leather,7);
        },1,-.3,-.52);
      }
      break;
    }
    case 'dancer':
      // Loops of seed pearls sit on the bodice.
      for(const d of sides)for(let j=0;j<7;j++) {
        const k=j/7;
        bead(m,...follow(d*(.174+k*.943),.616+.152*k*k-.072*Math.sin(Math.PI*k),.117-.073*k),.019,pearl);
      }
      break;
  }
}
