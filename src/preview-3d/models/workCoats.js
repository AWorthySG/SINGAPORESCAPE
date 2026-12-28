import {sheet,piping,tint} from '../modelling.js';
import {follow} from './regalia.js';
import {bead,brass,gleam,gold,ink,leather,pearl,sides,silver,tau} from './figure.js';

// Cut the apron and its pocket against the same pattern. Keep a little
// ease at the ties. Bunched material forms the return on each side.
const aprons={
  hawker:[0x8e2938,pearl,0xca3941],
  tailor:[0x09492d,0x1f955b,0xf4b9bd],
  barber:[0x691633,0xa41d37,pearl],
  florist:[0x9e2642,0xf7658c,0xf7c565],
  kopitiam_barista:[0x522920,0xc18542,0xffe4b5],
  bubble_tea_barista:[0xb23467,0xf26576,0xffedb7],
};
export function bib(m,id,shade) {
  const [dark,dye,thread]=aprons[id]||[shade,0x774528,pearl];
  const pattern=(u,v)=>{
    const x=u*2-1;
    const hem=.258+.101*Math.pow(x,4);
    const top=.748+.022*x*x;
    const fold=.012*Math.cos(13*x+.33*Math.sin(v*4))*Math.abs(x)*(1-v);
    const angle=x*(.939-.43*v);
    return follow(angle,hem+(top-hem)*v,.038+.025*Math.sin(Math.PI*v)+fold);
  };
  sheet(m,pattern,23,7,(u,v)=>tint(dye,.99+.027*Math.cos(23*u)));
  for(const d of sides){
    const edge=d>0?1:0;
    piping(m,t=>pattern(edge,t),10,.016,dark);
    piping(m,t=>pattern(edge-.026*d,t),10,.005,thread,4);
    const pt=pattern(edge,.961);
    m.rod(...pt,.284*d,.777,.34,.028,dark,7);
    bead(m,pt[0],pt[1],pt[2]+.013,.023,gold);
  }
  piping(m,u=>pattern(u,.983),19,.011,dark);
  piping(m,u=>pattern(u,.023),19,.012,dark);
  const pocket=(u,v)=>{
    const [x,y,z]=pattern(.209+.582*u,.238+.284*v+.017*(2*u-1)**2);
    return [x,y,z+.029+.012*v+.016*Math.sin(Math.PI*u)];
  };
  sheet(m,pocket,16,3,(u,v)=>v>.98?thread:tint(dye,.86));
  for(const v of [0,1])piping(m,t=>pocket(t,v),13,.01,dark);
  for(const u of [0,1])piping(m,t=>pocket(u,t),4,.009,dark);
  for(let i=0;i<7;i++)piping(m,t=>pocket((i+.12+.51*t)/7,.11),2,.0047,thread,4);
  if(id==='tailor') {
    const tape=t=>follow(.428+.09*Math.sin(t*5.9),.782-.412*t,.099+.028*t);
    sheet(m,(u,v)=>tape(v).map((p,j)=>j?p:p+(u-.5)*.065),3,14,0xff8fae,true);
    for(let i=0;i<=11;i++){
      const [x,y,z]=tape(i/12);
      m.rod(x-.026,y,z+.006,x+(i%3?-.001:.021),y,z+.006,.005,ink,4);
    }
  }
  if(id==='barber'){
    for(const d of sides)for(let i=0;i<3;i++)
      m.rod(d*.279,.673,.347,d*(.142+.047*i),.773,.383,.012,pearl);
  }
}

function hoodTrim(m,id,shade,main,edge){
  const rider=id==='delivery_rider',trainer=id==='personal_trainer',driver=id==='grab_driver';
  const tall=rider||trainer||driver;
  const hue=trainer?pearl:rider?0xa5db42:driver?0x8ef1cd:main;
  if(!tall) {
    const neck=(u,v)=>{
      const a=.06+u*(tau-.12);
      const fall=.213*Math.abs(Math.sin(a/2));
      return follow(a,.601+.079*v+fall+.014*Math.sin(a*6),.052+.029*Math.sin(Math.PI*v));
    };
    sheet(m,neck,38,5,(u,v)=>v<.2?shade:hue);
    piping(m,t=>neck(t,1),40,.016,shade);
    piping(m,t=>neck(t,.184),40,.011,edge);
    for(const d of sides){
      const a=d<0?.912:.088;
      const root=neck(a,.514);
      m.rod(...root,d*.193,.483,.436,.012,pearl,6);
      m.frustum(d*.193,.488,.436,.019,.021,.059,edge,8);
      bead(m,...root,.027,pearl);
    }
  } else {
    for(const d of sides){
      const collar=t=>follow(d*(.024+1.372*t),.595+.181*Math.sin(t*1.53),.045);
      piping(m,collar,15,.036,shade);
      piping(m,t=>collar(t).map((v,i)=>i===1?v+.016:v),15,.022,hue);
      const armband=t=>follow(d*(.029+t*1.377),.327+t*.18,.021);
      piping(m,armband,14,.019,hue);
      if(driver||rider)piping(m,t=>armband(t).map((v,i)=>i===1?v+.038:v),15,.009,pearl);
    }
  }
  for(const s of sides){
    const seam=t=>follow(s*(.371+t*.64),.339+.142*t,.027);
    piping(m,seam,8,.015,shade);
    piping(m,t=>seam(t).map((v,i)=>i===1?v+.019:v),8,.008,hue);
  }
}

function armband(m,dark,cloth,edge) {
  const cap=(a,v)=>follow(a,.576+.059*v,.028);
  sheet(m,(u,v)=>cap(tau*u,v),32,2,cloth);
  for(const i of [0,1])piping(m,u=>cap(u*tau,i),32,.008,i?dark:edge);
}

export function workCoat(m,id,[dark,cloth,edge,,cut]) {
  if(cut==='zip')hoodTrim(m,id,dark,cloth,edge);
  if(cut==='suit'||cut==='tunic'){
    const dinner=id==='wedding_emcee'||id==='karaoke_host';
    const teacher=id==='tuition_teacher';
    const nurse=id==='staff_nurse';
    const agent=id==='property_agent';
    const shine=dinner?id==='wedding_emcee'?0x411522:0xe04896:nurse?pearl:teacher?0xe6b4ff:tint(cloth,1.41);
    for(const d of sides){
      const cutaway=(u,v)=>{
        const a=.039+.57*u+.219*v*Math.sin(Math.PI*u);
        const rise=(dinner?.484:.548)+.221*u;
        return follow(d*a,rise+.103*v*(1-.52*u),.083+.018*Math.sin(v*Math.PI)-.042*u);
      };
      if(!nurse){
        sheet(m,cutaway,10,3,(u,v)=>v<.15?dark:shine,d<0);
        piping(m,u=>cutaway(u,0),11,.01,dark);
        piping(m,u=>cutaway(u,1),11,.008,dinner?gold:pearl);
      }
      const hem=t=>follow(d*(.054+.882*t),.275+.105*t+.047*Math.exp(-8*t),.028);
      piping(m,hem,12,.013,dark);
      piping(m,t=>hem(t).map((v,i)=>i===1?v+.015:v),12,.006,shine);
    }
    if(nurse){
      // Rolled mint piping and a pocket fob watch.
      const band=t=>follow((t-.5)*2.69,.622+.142*Math.abs(2*t-1),.057);
      piping(m,band,20,.021,pearl);
      m.rod(-.191,.631,.443,-.171,.531,.451,.01,silver,6);
      m.ellipsoid(-.171,.496,.454,.053,.053,.014,dark,13,6);
      m.ellipsoid(-.171,.496,.465,.043,.043,.012,pearl,13,6);
      m.rod(-.171,.497,.483,-.189,.509,.483,.005,ink,5);
      m.rod(-.171,.497,.483,-.169,.472,.483,.005,ink,5);
    }else if(dinner||agent){
      m.group(.221,.643,.448,.406,()=>{
        if(agent){
          m.block(0,-.013,0,.078,.071,.021,dark,.009);
          for(const d of sides)m.rod(0,.055,0,d*.057,.016,0,.012,0xec3b24);
          m.block(0,-.018,.014,.029,.039,.009,pearl,.003);
        }else if(id==='wedding_emcee'){
          m.curve([[.044,-.076,0,.009,0x276648],[.015,-.012,.014,.027,0x49a56e],[-.023,.025,.014,0]],6);
          for(let j=-2;j<=2;j++)m.ellipsoid(.036*Math.cos(j*1.257),.034+.026*Math.sin(j*1.257),.013,
            .031,.031,.024,pearl,8,4);
          bead(m,0,.031,.039,.023,gleam);
        }else {
          m.rod(-.019,-.031,0,-.019,.055,0,.011,gold);
          m.rod(-.019,.055,0,.033,.043,0,.012,gold);
          m.ellipsoid(-.048,-.028,0,.033,.026,.022,gleam);
        }
      });
    }
  }
  if(id==='queue_marshal')armband(m,dark,edge,pearl);
  if(id==='fisher'||id==='ns_regular'||id==='wildlife_rescuer'){
    const web=id==='wildlife_rescuer'?leather:id==='ns_regular'?0x282e1c:0x584124;
    const sling=(t,v)=>follow(1.084-2.131*t,.706-.352*t+.067*v,.075-.024*v);
    sheet(m,sling,18,2,web,true);
    piping(m,t=>sling(t,.17),19,.006,brass);
    m.group(...sling(.282,.5),.483,()=>{
      m.block(0,0,0,.094,.089,.027,brass,.009);
      m.block(0,0,.018,.063,.058,.024,web,.006);
      m.rod(0,-.031,.023,.024,.011,.037,.006,gleam);
    },1,0,.355);
  }
}
