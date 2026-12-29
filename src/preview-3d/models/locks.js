import { finish, surface } from '../surfaces.js';
import { badge,bead,gleam,gold,ink,sides,tau } from './figure.js';
import {lock} from './tresses.js';
import {sheet,piping,tint} from '../modelling.js';

// The small tufts in the illustrated job portraits sit high on the
// capsule. Leave enough forehead for the cross from every camera pitch.
const blue=[0x171025,0x2a233e,0x413653,0x675478];
const chestnut=[0x481d24,0x783321,0xa55029,0xcf774a];
const copper=[0x84351f,0xab5324,0xe08733,0xffd376];

function part(m,id){
  const dir=id==='property_agent'?1:-1;
  for(let i=-1;i<=1;i++){
    const x=.073*i,y=1.442-.008*i*i;
    lock(m,[[x+.026*dir,y-.045,-.081,.013],[x+.003*dir,y+.022,-.042,.041],
      [x-.012*dir,y+.049,.05,.052],[x-.012*dir,y+.018,.127,.047],
      [x+.007*dir,y-.032,.181,.033],[x+.024*dir,y-.065,.193,.013],
      [x+.031*dir,y-.079,.176,.002]],blue[1+(i===dir?0:1)],[0,1,.387],.824);
    if(!m.coarse)lock(m,[[x-.023*dir,y+.023,.051,.008],[x-.031*dir,y+.013,.11,.019],
      [x-.03*dir,y-.013,.164,.017],[x-.005*dir,y-.044,.191,.011],
      [x+.022*dir,y-.076,.181,.001]],blue[2],[0,.461,1]);
  }
}

function curl(m,small,id){
  const d=id==='startup_founder'?-1:1;
  const path=[[.013,1.405,.036,.016],[.061*d,1.449,.078,.041]];
  for(let j=0;j<=14;j++){
    const a=.817+j*.487,r=.113-.00693*j;
    path.push([Math.sin(a)*r*d,1.504-Math.cos(a)*r,.097+.004*j,.039*(1-(j/14)**4.267)]);
  }
  lock(m,path,copper[1],[0,.011,1],.826);
  if(small)lock(m,[[.045,1.416,.062,.021],[.086,1.478,.105,.03],
    [.132,1.49,.125,.025],[.155,1.462,.128,.022],[.138,1.433,.142,.018],
    [.108,1.451,.144,.012],[.12,1.46,.148,.001]],copper[2],[.203,.366,1]);
  if(!m.coarse)lock(m,[[-d*.065,1.443,.136,.004],[-d*.084,1.494,.159,.015],
    [-d*.049,1.553,.165,.011],[d*.018,1.558,.173,.001]],copper[2],[0,0,1]);
}

function tuft(m,id){
  const d=id==='bus_captain'||id==='middle_manager'?-1:1;
  const flip=id==='personal_trainer'?.056:id==='kopitiam_barista'?-.026:.003;
  for(let j=-1;j<=1;j++){
    const z=.057-.064*j,y=1.444+.007*j;
    lock(m,[[.138*d,y-.061,z,.008],[.109*d,y+.008,z,.044],
      [.054*d,y+.042,z+.016,.072],[-.052*d,y+.049,z+.026,.067],
      [-.131*d,y+.081+flip,z+.055,.038],[-.137*d,y+.136+flip,z+.081,.017],
      [-.117*d,y+.151+flip,z+.086,.001]],blue[j===1?1:2],[0,.676,.652],.816);
  }
  if(!m.coarse)lock(m,[[.096*d,1.404,.098,.003],[.077*d,1.456,.163,.033],
    [-.008*d,1.46,.181,.036],[-.085*d,1.474+flip,.192,.024],
    [-.146*d,1.543+flip,.203,.001]],blue[1],[0,.346,1],.83);
}

function comb(m,id){
  const brown=id==='financial_advisor'||id==='karaoke_host';
  const [root,main,bright]=brown?chestnut:blue;
  const barber=id==='barber',emcee=id==='wedding_emcee',stage=id==='karaoke_host';
  const d=emcee||id==='financial_advisor'?-1:1;
  // Fill the crown first. The asymmetric part turns back into a tapered
  // nape with a second, shorter wave at the lower temple.
  const edge=stage?-.049:emcee?-.113:-.072;
  const base=(u,v)=>{
    const a=u*tau,front=Math.cos(a),k=Math.sin(a)*d;
    const depth=.98+edge*(1-front);
    const angle=(.624+.271*front+.123*k)*(1-v)+Math.PI*.5*v;
    const r=Math.cos(angle)*depth;
    return [.422*r*Math.sin(a),.972+.545*Math.sin(angle),.407*r*front-.017];
  };
  sheet(m,base,32,9,(u,v)=>tint(root,.961+.462*v+.085*Math.cos(tau*12*u)));
  for(let j=0;j<5;j++){
    const z=.196-.078*j,y=1.399+.027*j-.009*j*j;
    const roll=barber?.068:emcee?.043:stage?.034:0;
    const w=j===0?.077:.081;
    const colour=tint(main,.981+.12*Math.cos(j*2.97));
    lock(m,[[.219*d,y-.149,z*.419,.004],[.218*d,y-.058,z*.719,.047],
      [.166*d,y+.011,z*.841,.061],[.091*d,y+.063+roll,z,w*.98],
      [-.061*d,y+.091+roll,z,w*1.07],[-.207*d,y+.044+roll,z*.956,w],
      [-.285*d,y-.054+roll,z*.724,w*.812],[-.311*d,y-.146+roll,z*.636,.029],
      [-.271*d,y-.226+roll,z*.58,.002]],colour,[-.232,.826,j===0?.722:-.139*j],.84);
  }
  for(let j=-2;j<=2;j++){
    const x=.102*j,y=1.411-.023*j*j;
    lock(m,[[x*.411,1.471,-.095,.021],[x*.832-.023*d,y+.025,-.169,.077],
      [x-.031*d,y-.043,-.223,.073],[x-.071*d,y-.118,-.282+.011*j*j,.043],
      [x-.079*d,y-.159,-.249+.012*j*j,.003]],tint(main,.799+.052*j),[x,.196,-1]);
  }
  if(m.coarse)return;
  lock(m,[[.191*d,1.405,.145,.013],[.084*d,1.476,.214,.053],
    [-.038*d,1.476,.24,.062],[-.133*d,1.438,.261,.054],
    [-.245*d,1.408,.225,.037],[-.303*d,1.433,.198,.017],
    [-.309*d,1.486,.19,.003]],bright,[0,.72,1],.693);
  lock(m,[[.208*d,1.453,.131,.019],[.129*d,1.431,.211,.034],
    [.109*d,1.395,.231,.043],[.157*d,1.354,.214,.039],
    [.25*d,1.331,.15,.027],[.266*d,1.296,.141,.001]],main,[.434*d,.013,1]);
  if(emcee||stage){
    lock(m,[[-.176*d,1.408,.18,.041],[-.238*d,1.379,.224,.058],
      [-.323*d,1.408,.199,.043],[-.338*d,1.479,.17,.031],
      [-.298*d,1.536,.153,.015],[-.257*d,1.525,.12,.001]],main,[-d,.431,1]);
  }
}

function bun(m,accent){
  const [root,main,bright]=blue;
  m.ellipsoid(0,1.51,-.053,.109,.091,.096,root,16,9);
  for(let i=-2;i<=2;i++){
    const x=i*.041,y=1.509-.009*i*i;
    lock(m,[[x*.75,1.438,-.096,.019],[x,y+.029,-.143,.044],
      [x+.019,y+.087,-.073,.049],[x-.011,y+.081,.006,.043],
      [x-.024,y+.027,.042,.034],[x,1.43,.056,.006]],i%2?main:bright,[0,1,.043],.771);
  }
  m.frustum(0,1.464,-.038,.113,.122,.041,accent);
  badge(m,0,1.48,.086,.048,gold);
}

function headphones(m){
  surface(m,finish.leather,()=>{
    const band=(u,v,k=0)=>{
      const a=(u-.5)*3.11,r=.402+k;
      return [r*Math.sin(a),1.121+(.46+k)*Math.cos(a),-.092+.117*(v-.5)];
    };
    sheet(m,band,27,3,ink);
    sheet(m,(u,v)=>band(u,v,-.033),27,3,0x4b2d56,true);
    for(const i of [0,1]){
      sheet(m,(u,v)=>band(u,i,-.033*v),27,2,0x473248,i===0);
      piping(m,u=>band(u,i,.003),27,.006,0x76dcce);
    }
  });
  for(const d of sides)m.group(d*.381,1.102,-.044,d*1.571,()=>{
    surface(m,finish.leather,()=>{
      m.ellipsoid(0,0,0,.14,.182,.069,ink,18,9);
      m.ellipsoid(0,0,.019,.137,.169,.072,0x463247,19,10);
    });
    surface(m,finish.metal,()=>{
      m.ellipsoid(0,0,.072,.128,.164,.079,0x098883,18,9);
      m.ellipsoid(0,0,.114,.096,.123,.041,0x6bf0dd,17,9);
      m.ellipsoid(0,0,.121,.083,.103,.042,0x186779,16,8);
      badge(m,0,0,.163,.058,gleam);
      for(const s of sides){
        m.curve([[0,.174,-.023,.019,ink],[.099*s,.134,.021,.017,0x13a49e],
          [.125*s,.032,.055,.016],[.125*s,-.012,.057,.01,gold]],8);
        bead(m,.122*s,.005,.064,.017,gold);
      }
    });
  },1,-.227);
}

export function hairdo(m,id,hat,accent){
  surface(m,finish.hair,()=>{
    if(hat==='part')part(m,id);
    if(hat==='curl'||hat==='curls')curl(m,hat==='curls',id);
    if(hat==='tuft')tuft(m,id);
    if(hat==='comb'||hat==='quiff'||hat==='headphones')comb(m,id);
    if(hat==='bun')bun(m,accent);
  });
  if(hat==='headphones')headphones(m);
}
