import {crag} from '../creatures/masonry.js';
import {undyed} from '../paint/palette.js';
import {shade,brass,gold,ice,cream,sides,bead,gem,loop,slate} from './forms.js';
import {sculpture,tau} from './finish.js';
const rim=0x313346,steel=0x76676a,teeth=0xeec385,coal=0x41313a;

function vent(m,p){
  // A ring of cooling basalt columns leaves a clear, open crater.
  const base=p.c;
  for(let i=0;i<9;i++){
    const a=(i+.5)*tau/9,x=.236*Math.sin(a),z=.207*Math.cos(a);
    const y=.411+.068*Math.cos(3.82*i)-.088*Math.cos(a);
    m.group(x,.174,z-.212,a,()=>{
      m.frustum(0,(y-.174)*.5,0,.143,.101,y-.174,shade(base,.9+.081*(i%4)),6);
      m.frustum(0,y-.202,0,.113,.101,.024,p.k,6);
      crag(m,0,y-.174,0,.107,.074,.102,coal,a);
      m.sweep([[-.054,.034,.136,.01,brass],[.026,.094,.129,.02,p.k],
        [.019,(y-.19)*.86,.109,.011,p.k],[-.033,y-.141,.097,.003,gold]],5);
    },1,.183+.187*Math.sin(i*1.74));
  }
  m.frustum(0,.314,-.211,.198,.231,.044,coal,10);
}
function kiln(m,p){
  for(const d of sides){
    // Split, exhaust-facing coppices with their own inspection doors.
    const x=.303*d;
    m.group(x,.192,-.167,d*.164,()=>{
      m.frustum(0,.123,0,.151,.117,.341,steel,10);
      m.frustum(0,.311,0,.121,.147,.083,brass,10);
      m.frustum(0,.348,0,.149,.158,.031,gold,10);
      m.frustum(0,.356,0,.131,.131,.022,rim,10);
      for(let j=0;j<3;j++)m.frustum(0,.051+j*.083,0,.156-.012*j,.152-.012*j,.023,rim,10);
      loop(m,0,.121,.128,.083,.076,.013,gold,12);
      gem(m,0,.127,.133,.059,p.k);
      for(let j=0;j<3;j++)m.rod(.107*d,j*.11,.066,.189*d,.109*j,.069,.011,brass,6);
      m.rod(.178*d,0,.067,.178*d,.258,.067,.017,slate,6);
      const tip=[d*.172,.454,-.029];
      m.curve([[0,.344,0,.063,rim],[.083*d,.419,0,.057,brass],
        [...tip,.054,steel],[.19*d,.529,-.036,.051,rim]],9);
    },1,0,-d*.374);
  }
}
function portal(m,p){
  m.group(0,.297,-.243,0,()=>{
    for(let i=0;i<7;i++){
      const a=(i-3)*.496;
      m.group(0,0,0,0,()=>{
        m.block(0,.379,0,.192,.137,.149,i%2?p.c:slate,.019);
        m.block(0,.371,.078,.083,.089,.019,rim,.006);
        m.sweep([[-.021,.384,.091,.009,cream],[-.021,.347,.091,.009,ice],
          [.023,.362,.091,.008,ice],[.023,.404,.091,.005,cream]],5);
        m.frustum(0,.469,0,.067,0,.167,i%2?ice:p.k,4);
      },1,0,a);
    }
    for(const d of sides)m.rod(.371*d,-.032,0,.343*d,-.214,0,.09,p.c,7);
  });
}
export function forge(m,p,s){
  sculpture(m,'forge/'+p.key+'/'+p.c,q=>{
    if(s.rune)portal(q,p);
    else if(s.slag)kiln(q,p);
    else vent(q,p);
  });
  if(p.spent)return;
  if(s.molten){
    undyed(m,()=>{
      m.ellipsoid(0,.376,-.207,.21,.053+.023*p.beat,.181,0xff8720,13,6);
      for(let i=-2;i<=2;i++){
        const u=(p.t*1.429+.273*i+1)%1;
        const r=.043*(1-.63*u);
        bead(m,i*.039+i*u*.116,.346+(.274+.194*p.drive)*4*u*(1-u),-.233+.08*Math.cos(i),r,i%2?0xf55923:0xffc743);
      }
    });
  }else if(s.slag){
    for(const d of sides)for(let i=0;i<3;i++){
      const u=(p.t*.976+.333*i+.233*d+1)%1;
      const x=d*(.644+u*.123),y=.608+.149*u;
      m.ellipsoid(x,y,-.238-.119*u,.071*(1-u),.076*(1-u),.068*(1-u),shade(p.c,1.68),7,4);
    }
  }
}
export function gauntletTool(m,p,s,d){
  if(s.rune){
    for(let i=-1;i<=1;i++){
      m.group(.089*i,0,.114,0,()=>{
        m.rod(0,.068,0,0,.116,.149,.036,slate,7);
        m.sweep([[0,.116,.124,.04,p.c],[0,.093,.171,.054,p.c],
          [0,.028,.227,.041,p.k],[0,-.037,.263,.001,ice]],5,true);
      },1,.096,-d*.138);
    }
  }else if(s.slag){
    // Ratcheted, broken-edged cuffs around the two pouring spouts.
    for(let i=0;i<9;i++){
      m.group(0,0,.048,0,()=>{
        m.block(0,.151,0,.051,.064,.078,i%3?steel:teeth,.009);
      },1,0,tau*i/9+p.t*.319*d+.531*p.drive);
    }
  }
}
