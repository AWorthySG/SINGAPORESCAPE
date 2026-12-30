import {apronBands,pocket} from './pockets.js';
import {sheet,piping,tint} from '../modelling.js';
import {surface,finish} from '../surfaces.js';
import {follow} from './regalia.js';
import {bead,brass,gleam,gold,ink,leather,pearl,sides,silver,tau} from './figure.js';

// Cut the apron and its pocket against the same pattern. Keep a little
// ease at the ties. Bunched material forms the return on each side.
const aprons={
  durian_seller:[0x4e561c,0x93532c,0xcad556],
  hawker:[0x8e2938,pearl,0xca3941],
  tailor:[0x09492d,0x1f955b,0xf4b9bd],
  barber:[0x691633,0xa41d37,pearl],
  florist:[0x9e2642,0xf7658c,0xf7c565],
  kopitiam_barista:[0x522920,0xc18542,0xffe4b5],
  bubble_tea_barista:[0x802556,0xad5887,0xffddb4],
};
export function bib(m,id,shade) {
  const [dark,dye,thread]=aprons[id]||[shade,0x774528,pearl];
  const pattern=(u,v)=>{
    const x=u*2-1;
    const hem=.236+.094*Math.pow(x,4);
    const top=.748+.022*x*x;
    const fold=.012*Math.cos(13*x+.33*Math.sin(v*4))*Math.abs(x)*(1-v);
    const angle=x*(1.181-.626*v);
    return follow(angle,hem+(top-hem)*v,.043+.032*Math.sin(Math.PI*v)+fold+.036*(1-v)**2);
  };
  sheet(m,pattern,23,7,(u,v)=>tint(dye,.941+.044*v+.068*Math.cos(26*u-13)));
  sheet(m,(u,v)=>{const [x,y,z]=pattern(u,0);return [x*(1-.217*v),y+.018*v,z*(1-.232*v)];},
    20,2,tint(dark,.588),true);
  for(const d of sides){
    const edge=d>0?1:0;
    piping(m,t=>pattern(edge,t),10,.016,dark);
    piping(m,t=>pattern(edge-.026*d,t),10,.005,thread,4);
  }
  piping(m,u=>pattern(u,.983),19,.011,dark);
  piping(m,u=>pattern(u,.023),19,.012,dark);
  apronBands(m,pattern,dark,thread);
  pocket(m,id,pattern,dye,dark,thread);
  if(id==='tailor') {
    const tape=t=>follow(.428+.09*Math.sin(t*5.9),.782-.412*t,.099+.028*t);
    sheet(m,(u,v)=>tape(v).map((p,j)=>j?p:p+(u-.5)*.065),3,14,0xff8fae,true);
    for(let i=0;i<=11;i++){
      const [x,y,z]=tape(i/12);
      m.rod(x-.026,y,z+.006,x+(i%3?-.001:.021),y,z+.006,.005,ink,4);
    }
  }
  if(id==='barber'){
    // A rolled, striped cotton towel drapes over the left apron strap.
    const towel=(u,v)=>{
      const a=.531+.276*u-.228*v+.051*Math.sin(v*Math.PI);
      const y=.784-.309*v+.039*u-.017*Math.sin(4.67*u)*v;
      return follow(a,y,.084+.018*Math.cos(u*9.45)+.037*v*v);
    };
    sheet(m,towel,9,8,u=>tint(pearl,.916+.061*Math.cos(u*9.45)),true);
    for(const t of [0,1])piping(m,v=>towel(t,v),9,.009,pearl,5);
    for(const t of [.738,.844,.984])piping(m,u=>towel(u,t),12,.008,t>.91?pearl:0x49648e,5);
    if(!m.coarse)for(let j=0;j<7;j++){
      const [x,y,z]=towel(.072+.142*j,1);
      m.rod(x,y,z,x-.006,y-.027,z+.004,.006,pearl,5);
    }
  }
}

function stethoscope(m){
  const tube=0x1b475b;
  for(const d of sides){
    m.curve([[.389*d,.741,.257,.021,tube],[.301*d,.786,.381,.022,tube],
      [.16*d,.721,.491,.022,tube],[.117*d,.617,.523,.023,tube],
      [.076*d,.563,.531,.024,tube]],8);
    surface(m,finish.metal,()=>m.curve([[.093*d,.589,.524,.022,silver],
      [.063*d,.541,.524,.018,silver],[0,.518,.511,.016,silver]],8));
  }
  m.curve([[0,.52,.512,.022,tube],[-.018,.411,.482,.019,tube],
    [.021,.369,.454,.019,tube],[.112,.398,.449,.017,tube],[.15,.444,.452,.017,tube]],8);
  m.group(.145,.452,.463,.212,()=>{
    surface(m,finish.metal,()=>{
      m.rod(0,0,-.038,0,0,.005,.063,ink,14);
      m.rod(0,0,-.007,0,0,.016,.055,silver,14);
      m.ellipsoid(0,0,.018,.043,.043,.012,pearl,12,6);
    });
  });
}
function captain(m,dark){
  const silk=0x5f234a;
  // Folded route tie between the shirt points. Keep the radio badge visible.
  m.lathe([[.378,0,0,dark,.43],[.409,.069,.014,silk,.454],
    [.56,.044,.019,silk,.49],[.639,.031,.017,silk,.502],
    [.689,.073,.031,0x942960,.509],[.714,.052,.016,silk,.491]],8,true,true);
  surface(m,finish.metal,()=>m.block(0,.518,.509,.119,.022,.013,gold,.005));
  for(const d of sides){
    const seam=(u,v)=>follow(d*(.788+.674*u),.736+.067*v+.016*u,.059-.019*u);
    sheet(m,seam,9,2,silk,d<0);
    for(const t of [.222,.343,.465])piping(m,v=>seam(t,v),4,.008,gleam,5);
    bead(m,...seam(.81,.5),.018,gold);
  }
}

function armband(m,dark,cloth,edge) {
  const cap=(a,v)=>follow(a,.576+.059*v,.028);
  sheet(m,(u,v)=>cap(tau*u,v),32,2,cloth);
  for(const i of [0,1])piping(m,u=>cap(u*tau,i),32,.008,i?dark:edge);
}

export function workCoat(m,id,[dark,cloth,edge,,cut]) {
  if(cut==='suit'||cut==='tunic'){
    const dinner=id==='wedding_emcee'||id==='karaoke_host';
    const teacher=id==='tuition_teacher';
    const nurse=id==='staff_nurse';
    const agent=id==='property_agent';
    const shine=dinner?id==='wedding_emcee'?0x411522:0xe04896:nurse?pearl:teacher?0xe6b4ff:tint(cloth,1.41);
    for(const d of sides){
      const hem=t=>follow(d*(.054+.882*t),.275+.105*t+.047*Math.exp(-8*t),.028);
      piping(m,hem,12,.013,dark);
      piping(m,t=>hem(t).map((v,i)=>i===1?v+.015:v),12,.006,shine);
    }
    if(nurse){
      stethoscope(m);
      // Rolled mint piping and a pocket fob watch.
      for(const d of sides){
        const band=t=>follow(d*(.626+.739*t),.687+.07*t,.026);
        piping(m,band,10,.017,pearl);
      }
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
  if(id==='bus_captain')captain(m,dark);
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
