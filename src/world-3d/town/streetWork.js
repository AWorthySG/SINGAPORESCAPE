// Two-hand occupations. The grip is authoritative, and every working
// edge, jug lip and utensil is placed relative to that moving grip.
import {brass,bead,ink,leather,pearl,rigid,sides,silver,steel} from '../../preview-3d/models/figure.js';
import {finish,surface} from '../../preview-3d/surfaces.js';
import {ease} from '../../preview-3d/models/joints.js';
import {piping} from '../../preview-3d/modelling.js';
import {tool} from './tools.js';
import {cargo} from './cargo.js';

function pitcher(m,d){
  surface(m,finish.metal,()=>{
    m.group(-d*.177,0,0,0,()=>{
      m.lathe([[-.14,0,0,ink],[-.14,.114,.114,steel],[-.13,.124,.124,silver],
        [-.113,.125,.125,steel],[.114,.139,.139,silver],[.129,.145,.145,pearl],
        [.139,.143,.143,steel],[.142,.135,.135,pearl],[.126,.128,.128,steel],
        [.061,.126,.126,0x743417],[.065,.118,.118,0xe6a75b],[.063,0,0]],19,true);
      m.curve([[.119*d,.078,0,.017,steel],[.165*d,.091,0,.018,silver],
        [.201*d,.072,0,.019],[.208*d,-.023,0,.018],[.193*d,-.083,0,.019],
        [.121*d,-.072,0,.018,steel]],7);
    });
  });
}
function teh(m,s,p,arm,busy){
  const offset=(p.t+.923)%4.58;
  const lift=busy*(ease(offset,.31,1.43)-ease(offset,2.67,3.9));
  const pour=busy*(ease(offset,.595,1.302)-ease(offset,2.51,3.184));
  const angle=-.051-1.04*pour;
  const high=[-.474-.124*lift,.701+.313*lift,.427+.12*lift];
  const low=[.448-.225*lift,.607-.151*lift,.502+.129*lift];
  for(const d of sides){
    const pt=d<0?high:low;
    arm(d,pt);
    m.group(...pt,0,()=>rigid(m,'tarik/'+d,b=>pitcher(b,d)),1,0,d<0?angle:.039);
  }
  if(pour>.386){
    const start=[high[0]+.316*Math.cos(angle)-.134*Math.sin(angle),
      high[1]+.316*Math.sin(angle)+.134*Math.cos(angle),high[2]];
    const end=[low[0]-.177,low[1]+.066,low[2]];
    // A short ballistic arc lengthens into a thin vertical stream as he
    // raises the mug. Keep the far end inside the moving receiving cup.
    const flow=ease(pour,.386,.739),dx=end[0]-start[0],dy=end[1]-start[1];
    surface(m,finish.wet,()=>{
      const path=t=>[start[0]+dx*t,start[1]+dy*t*t,start[2]+(end[2]-start[2])*t];
      piping(m,path,10,t=>(.033-.017*t)*flow,0xe69338,8);
      if(!m.coarse&&flow>.86){
        piping(m,t=>{const [x,y,z]=path(t);return [x-.009,y,z+.024-.012*t];},10,.005,0xffdf8e,5);
        for(let i=0;i<7;i++){
          const a=i*2.399+.356*p.t;
          bead(m,end[0]+.077*Math.sin(a),end[1]+.014+.012*Math.sin(i+p.t*11),
            end[2]+.077*Math.cos(a),.021*flow,0xf9c487);
        }
      }
    });
  }
}

function brush(m){
  surface(m,finish.wood,()=>m.lathe([[-.149,.009,.021,leather],[-.137,.024,.035,brass],
    [.106,.023,.021,0xca7541],[.166,.048,.021],[.185,.061,.021]],12,true));
  surface(m,finish.metal,()=>{
    m.block(0,.198,0,.131,.077,.041,steel,.008);
    for(const d of sides)m.block(0,.198+d*.023,0,.132,.011,.046,silver,.004);
  });
  for(let j=-3;j<=3;j++)m.sweep([[j*.016,.233,0,.015,0xf7c371],[j*.017,.298,0,.015,0xe7922b],
    [j*.018-.018,.335+.006*Math.cos(j*2),.006,.013,j>1?0xffc55a:0x21549a]],6);
}
function paint(m,s,p,arm,busy){
  const t=p.t;
  const ready=busy*(.5+.5*Math.cos(3.83*t));
  const touch=busy*ease(.5+.5*Math.sin(1.369*t),.57,.952);
  const palette=[.402-.074*touch,.573+.041*ready,.422+.141*touch];
  const at=[-.565+.075*ready+.54*touch,.713+.092*ready+.12*touch,.395+.056*ready+.235*touch];
  arm(-1,at);arm(1,palette);
  m.group(...palette,-.49,()=>rigid(m,'palette/'+s.id,b=>tool(b,s)),1.177,-.67-.412*touch,-.136);
  m.group(...at,-.134,()=>rigid(m,'tools/brush',brush),s.skin?1:.796,.173-.064*ready,.474-.123*ready-2.672*touch);
}
function turner(m,wok){
  surface(m,finish.wood,()=>m.frustum(0,.017,0,.028,.036,.247,leather,9));
  surface(m,finish.metal,()=>{
    m.frustum(0,.18,0,.017,.015,.179,silver,9);
    if(wok) {
      m.block(0,.328,.032,.166,.18,.036,silver,.014);
      m.block(0,.414,.045,.161,.012,.019,pearl,.003);
      for(let i=-1;i<=1;i++)m.block(i*.04,.329,.051,.014,.073,.009,steel,.004);
    }else{
      m.ellipsoid(0,.31,0,.072,.086,.032,silver,12,7);
      m.ellipsoid(0,.312,.012,.055,.073,.026,steel,12,7);
    }
  });
}
function cook(m,s,p,arm,busy){
  const wok=s.trade==='wok',t=p.t;
  const dip=busy*ease(.5+.5*Math.sin(t*2.369),.143,.951);
  const tilt=wok?busy*.149*Math.cos(t*2.369):0;
  const high=[-.488+.199*dip,.67+.137*dip,.419+.193*dip];
  const center=wok?[-.049,.495+.039*dip,.578]:[.322,.671+.043*dip,.466];
  const lower=wok?[center[0]+.417,center[1]+.151,center[2]]:[center[0]+.018,center[1]-.111,center[2]];
  arm(-1,high);arm(1,lower);
  m.group(...center,0,()=>rigid(m,'load/'+s.id,g=>cargo(g,s)),wok?1.111:.994,tilt);
  m.group(...high,-.232,()=>rigid(m,'tool/'+s.trade+'/stir',g=>turner(g,wok)),
    1,wok?.293-.23*dip:.206,wok?-1.192-.969*dip:.313-.406*dip);
}

export function portWork(m,s,p,arm,greeting){
  const k=s.trade;
  const busy=1-Math.min(1,p.walk+Math.max(p.hit,p.hurt)+(p.calling?1:0));
  if(k==='tarik')teh(m,s,p,arm,busy);
  else if(k==='palette')paint(m,s,p,arm,busy);
  else if(k==='wok'||k==='soup')cook(m,s,p,arm,busy);
  else if(k==='bell'||k==='paddle'||k==='castnet'||k==='cable'){
    const t=p.t,bell=k==='bell',paddle=k==='paddle',net=k==='castnet';
    const d=net?-1:1;
    const swing=busy*(bell?Math.sin(10*t)*ease(Math.cos(t*1.12),-.174,.419):Math.sin(2.04*t));
    const grip=[d*(paddle||bell?.575:.582),bell?.835+.088*swing:net?.842:paddle?.63:.711,.262+(net?.123:.081)];
    const free=greeting||[.451,.451+.048*swing,.113];
    arm(d,grip);arm(-d,[free[0]*-d,free[1],free[2]],!!greeting);
    m.group(...grip,0,()=>rigid(m,'prop/'+s.id,b=>tool(b,s)),paddle?1.312:net?1.156:1.024,
      .105+.053*swing+.222*p.step,bell?-.253-.588*swing:net?.159+.056*swing:paddle?-.061-.09*swing:.124+.054*swing);
  }else return false;
  return true;
}
