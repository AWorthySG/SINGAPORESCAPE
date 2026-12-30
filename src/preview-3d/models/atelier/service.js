import {piping,sheet,tint} from '../../modelling.js';
import {finish,surface} from '../../surfaces.js';
import {badge,bead,gleam,gold,ink,leather,pearl,sides,silver,steel,tau} from '../figure.js';
import {follow} from '../regalia.js';
import {buckle,mount,panel} from './trim.js';

function fieldPack(m,dark) {
  mount(m,-1.923,.481,.062,()=>{
    m.block(0,0,0,.177,.216,.102,0x35452b,.029);
    m.block(0,.058,.05,.172,.076,.036,dark,.013);
    m.block(0,-.026,.054,.082,.086,.012,0xe9e4bd,.014);
    for(const d of sides)m.box(0,-.026,.065,d<0?.063:.022,d<0?.022:.063,.013,0xb3422d);
    for(const d of sides)m.rod(d*.073,.071,-.019,d*.073,.093,.049,.009,0xa88345,5);
    m.group(-.015,.134,-.028,.142,()=>{
      m.rod(-.108,0,0,.108,0,0,.054,pearl,10);
      for(const d of sides){
        m.rod(.048*d,0,0,.07*d,0,0,.056,0x5b6438,10);
        m.rod(.108*d,0,0,.11*d,0,0,.022,leather,10);
      }
    });
  },1,.219,-.079);
}

function bodyCam(m) {
  mount(m,.065,.573,.089,()=>{
    m.block(0,0,.005,.134,.153,.053,ink,.014);
    m.block(0,0,.036,.111,.136,.024,0x37425a,.012);
    m.rod(0,.022,.044,0,.022,.062,.042,silver,10);
    m.rod(0,.022,.059,0,.022,.068,.033,0x18202f,10);
    bead(m,-.011,.033,.068,.009,0xaeeaff);
    m.block(.028,-.04,.05,.025,.014,.011,0xfd5d43,.004);
  },1,.11);
}

// The folded hood has a dark lining and an opening above the shoulder.
function lining(m,dark,cloth,edge) {
  const at=(t,v)=>{
    const a=(t-.5)*3.493,k=Math.cos(a*.78);
    return follow(Math.PI+a,.722-.239*k+.283*v*k+.019*Math.sin(7*a),
      .041+.059*k+.071*Math.sin(v*2.811)+.019*k*Math.cos(4*a));
  };
  sheet(m,at,23,6,(u,v)=>tint(cloth,.673+.252*v+.06*Math.cos(20*u)));
  const inside=(u,v)=>{
    const [x,y,z]=at(u,1),s=1-.279*v;
    return [x*s,y-.037*v,z*s];
  };
  sheet(m,inside,23,3,dark);
  piping(m,t=>at(t,1),24,.024,edge,6);
  piping(m,t=>at(t,0),24,.012,dark,5);
}

function pressureGauge(m) {
  m.curve([[.436,.735,.149,.021,ink],[.446,.654,.279,.022],[.365,.528,.368,.024],
    [.297,.482,.394,.024],[.24,.487,.452,.018]],8);
  mount(m,.456,.496,.118,()=>{
    m.rod(0,0,-.036,0,0,.029,.074,ink,14);
    m.rod(0,0,.028,0,0,.038,.065,0xe1a543,14);
    m.rod(0,0,.038,0,0,.041,.052,pearl,14);
    m.rod(-.014,-.009,.044,.032,.026,.044,.006,0xd32620,5);
    bead(m,0,0,.045,.008,ink);
  });
}

function tapeMeasure(m) {
  mount(m,.887,.403,.091,()=>{
    m.block(0,0,0,.186,.183,.101,ink,.034);
    m.block(0,0,.038,.167,.165,.093,0xffba28,.031);
    m.rod(0,0,.084,0,0,.098,.056,0x273e4b,13);
    m.rod(0,0,.096,0,0,.1,.042,0x789ca5,12);
    m.block(0,.089,.041,.059,.029,.051,ink,.007);
    m.block(-.097,-.058,.044,.048,.013,.043,gleam,.004);
    m.block(-.12,-.064,.044,.012,.036,.051,silver,.004);
  },1,.204,-.25);
}

export function serviceCoat(m,id,[dark,cloth,edge],covered){
  switch(id){
    case 'policeman':
      bodyCam(m);
      if(!covered)panel(m,Math.PI,.768,.569,.748,0x0e2344,
        {edge:0x4f6683,steps:12,rows:3,folds:2,rise:.026});
      break;
    case 'ns_regular':fieldPack(m,dark);break;
    case 'unemployed':
      if(!covered)lining(m,dark,cloth,edge);
      for(const d of sides) {
        const pocket=panel(m,d*.481,.35,x=>.242+.081*x*x,x=>.47-.104*x*d,tint(cloth,1.11),
          {rise:.037,edge:dark,folds:2,steps:9,rows:4});
        piping(m,u=>pocket(u,.931,.006),9,.012,d===1?edge:0x38919a,5);
      }
      break;
    case 'firefighter':
      pressureGauge(m);
      for(const d of sides)mount(m,.875*d,.36,.065,()=>buckle(m,0,0,0,.143,.078,silver),1,0,.24);
      break;
    case 'staff_nurse':
      for(const d of sides){
        panel(m,d*.63,.211,x=>.327+.031*x*x,.5,0x147560,
          {edge:0x9ddebe,steps:8,rows:4,rise:.041});
      }
      mount(m,.662,.56,.079,()=>{
        m.block(0,0,0,.141,.176,.018,0x124448,.013);
        m.block(0,-.017,.011,.125,.124,.015,pearl,.006);
        m.block(0,.06,.011,.124,.035,.012,0xce3649,.004);
        m.block(0,.082,.018,.036,.038,.01,silver,.003);
        for(const d of sides)m.box(0,-.01,.021,d===1?.084:.031,d===1?.031:.084,.009,0xe14e5a);
      },1,.076,-.116);
      break;
    case 'estate_technician':tapeMeasure(m);break;
  }
}

export function serviceCap(m,id,[dark,cloth,edge]){
  switch(id){
    case 'policeman':
      surface(m,finish.metal,()=>{
        m.rod(0,1.517,.418,0,1.517,.436,.061,0x243856,14);
        m.rod(0,1.517,.435,0,1.517,.441,.055,silver,14);
        m.rod(0,1.517,.44,0,1.517,.447,.046,0x244776,12);
        badge(m,0,1.517,.448,.041,pearl,5);
        for(const d of sides) {
          const path=t=>{
            const a=.167+1.145*t;
            return [d*.426*Math.sin(a),1.481-.043*t,.394*Math.cos(a)];
          };
          piping(m,path,12,.009,0x9fbacd,5);
        }
      });
      break;
    case 'ns_regular':
      for(const d of sides)m.curve([[d*.034,1.271,-.36,.012,dark],
        [.08*d,1.181,-.372,.01],[.106*d,1.119,-.356,.008],[.098*d,1.081,-.347,.004]],6);
      break;
    case 'unemployed':{
      // Two-colour ribs change pitch towards the gathered crown.
      for(let j=0;j<20;j++){
        if(m.coarse&&j%2)continue;
        const a=tau*j/20;
        piping(m,u=>{
          const v=.1+.802*u,t=v*Math.PI*.5;
          const r=.377*Math.cos(t)+.038*Math.sin(3*v*Math.PI)*(1-v);
          return [Math.sin(a)*r-.131*v*v,1.347+.339*Math.sin(t)+.024*Math.cos(a)*(1-v),
            .926*r*Math.cos(a)-.092*v*v];
        },8,t=>.008*(1-.65*t),j%2?0x338693:0x205564,5);
      }
      m.ellipsoid(-.131,1.68,-.092,.068,.038,.057,cloth,10,5);
      break;
    }
    case 'firefighter':case 'estate_technician': {
      const fire=id==='firefighter';
      // Reflective segments follow the convex shell. Stop the arc at
      // the lamp clamp and behind the large front shield.
      for(const d of sides){
        const strip=(u,v)=>{
          const a=d*(.574+2.51*u),s=.269+.178*v,h=s*Math.PI*.5;
          const r=(.406+.014*Math.cos(a*6)**6)*Math.cos(h);
          return [r*Math.sin(a),1.313+.339*Math.sin(h)+.041*Math.cos(a)*(1-s),r*.934*Math.cos(a)];
        };
        for(const [a,b] of [[0,.248],[.504,.73],[.751,1]])sheet(m,(u,v)=>strip(a+u*(b-a),v),
          9,3,fire?edge:0xf7fcce,d<0);
      }
      if(!fire)surface(m,finish.metal,()=>{
        m.rod(0,1.418,.421,0,1.426,.449,.091,steel,14);
        m.rod(0,1.424,.447,0,1.43,.456,.081,dark,14);
        m.ellipsoid(0,1.435,.451,.069,.066,.038,0xc4f2ff,12,6);
        m.ellipsoid(-.013,1.451,.483,.029,.026,.009,pearl,9,4);
      });
      break;
    }
    case 'staff_nurse':{
      const fold=(u,v)=>{
        const a=(u-.5)*2.72,r=.402+.021*v;
        return [Math.sin(a)*r,1.311+.035*Math.cos(a)+.037*v+.046*Math.abs(2*u-1)*v,.922*r*Math.cos(a)];
      };
      sheet(m,fold,22,3,0x99e0c2);
      piping(m,t=>fold(t,1),22,.01,pearl,5);
      break;
    }
  }
}
