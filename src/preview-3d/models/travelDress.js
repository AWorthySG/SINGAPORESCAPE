// Travel gear wraps around the body and stays attached at the chest.
import {piping,sheet,tint} from '../modelling.js';
import {follow} from './regalia.js';
import {bead,brass,gold,gleam,ink,leather,pearl,sides,tau} from './figure.js';

export function kerchief(m,shadow,silk,trim,rise=0) {
  const line=(u,v)=>{
    const a=(u-.5)*tau;
    const sway=Math.sin(a)+.35*Math.sin(3*a+.117);
    const point=Math.max(0,Math.cos(a-.071))**4;
    const seam=.411+.197*Math.sin(a+.648);
    const fold=.017*Math.exp(-78*(v-seam)**2)+.007*Math.cos(12*v+2.141*a);
    const y=.654+rise+.12*v+.023*sway-(.152*(1-v)+.041)*point;
    const rim=.821-.092*Math.max(0,1-2*Math.abs(a)/Math.PI)+.005*Math.cos(a*5);
    const bias=.056+.041*(1-v)*point+.011*Math.sin(5*a+4*v);
    return follow(a,y+Math.max(0,rim-y)*v*v*v*v,bias+fold-.023*v);
  };
  sheet(m,line,44,10,(u,v)=>{
    const a=(u-.5)*tau;
    return tint(v===0?shadow:silk,.904+.096*Math.sin(a*4+v*7)+.125*Math.cos(13*v+3*a));
  });
  // Turn the upper edge under the chin. This closes the gap that was
  // especially visible when looking down over the Pistoler's shoulder.
  const fold=(t,v)=>{
    const [x,y,z]=line(t,1),s=1-.197*v;
    return [x*s,y+.017*Math.sin(v*Math.PI)-.013*v,z*s];
  };
  sheet(m,fold,44,4,(t,v)=>tint(silk,1.142-.572*v));
  piping(m,t=>line(t,0),42,.012,shadow);
  piping(m,t=>line(t,.118),42,.008,trim);
  if(silk===0xc83219){
    for(let j=-7;j<=7;j++){
      const t=.5+j*.045;
      const spot=(u,v)=>line(t+.012*(u-.5),.371+.221*v+.062*Math.sin(45*t));
      sheet(m,spot,3,4,tint(trim,.91));
    }
    m.group(-.307,.768,-.347,-2.39,()=>{
      m.ellipsoid(0,0,0,.084,.072,.074,shadow,12,6);
      m.ellipsoid(0,.018,.024,.069,.062,.061,silk,11,5);
      for(const d of sides){
        const tail=(u,v)=>[d*(.026+u*.113)+.094*(v-.5),-.174*u+.043*(v-.5)*d,
          .09*u+.028*Math.sin(u*Math.PI)+.02*Math.sin(v*5.721)];
        sheet(m,tail,9,5,(u,v)=>tint(silk,.79+.357*v));
        piping(m,v=>tail(.782,v),7,.006,trim,5);
      }
    });
  }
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
  const at=t=>{
    const a=1.578*Math.sin((t-.5)*Math.PI);
    return follow(a,.675+.061*(2*t-1)**2,.068-.067*(2*t-1)**4);
  };
  if(jade){
    const collar=(t,v)=>{
      const a=(t-.5)*tau;
      const y=.633+.104*v+.082*(1-Math.max(0,Math.cos(a))**3);
      return follow(a,y,.026+.026*Math.sin(v*Math.PI)-.021*v);
    };
    sheet(m,collar,39,7,(t,v)=>tint(0x981944,.769+.298*Math.sin(v*2.71)));
    piping(m,t=>collar(t,.877),38,.009,0xffca58);
    if(!m.coarse)for(let j=-7;j<=7;j++){
      const v=.5+j*.051;
      m.ellipsoid(...at(v),.018,.02,.018,j%2?gold:gleam,8,5);
    }
  }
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
