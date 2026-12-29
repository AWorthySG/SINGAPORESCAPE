import {badge,bead,brass,gold,ink,leather,loop,pearl,sides,silver,steel,tau} from '../../preview-3d/models/figure.js';
import {piping,sheet,tint} from '../../preview-3d/modelling.js';
import {finish,surface} from '../../preview-3d/surfaces.js';
import {leaves} from '../../preview-3d/models/headwear.js';

const red=0xe62e36;
function festivalLantern(m) {
  const n=m.coarse?13:26;
  const at=(u,v,z=0)=>{
    const a=tau*u,s=2*v-1;
    const radius=.197*Math.sqrt(1-.813*s*s)+z+.0022*Math.cos(18*a);
    return [Math.sin(a)*radius,.053+.198*s,Math.cos(a)*radius];
  };
  surface(m,finish.paper,()=>{
    sheet(m,at,n,m.coarse?9:18,(u,v)=>tint(v<.149||v>.863?0xbd1932:red,
      .931+.104*Math.cos(8*tau*v)+.117*Math.sin(Math.PI*v)));
    for(let j=0;j<(m.coarse?3:7);j++){
      const v=(j+1)/(m.coarse?4:8);
      piping(m,t=>at(t,v,.003),n,.004,0xff8453,4);
    }
    if(!m.coarse)for(let j=0;j<7;j++)piping(m,t=>at(j/7,t,.007),12,.005,0xe99034,4);
  });
  surface(m,finish.metal,()=>{
    for(const d of sides){
      const y=.053+d*.196;
      m.frustum(0,y,0,.105,.102,.049,brass,13);
      m.frustum(0,y,0,.11,.111,.031,gold,14);
      if(!m.coarse)for(let i=0;i<11;i++){
        const a=tau*i/11;
        bead(m,.111*Math.sin(a),y,.111*Math.cos(a),.008,0xffec9f);
      }
    }
  });
  piping(m,t=>[.071*Math.sin(tau*t),.302+.081*Math.cos(tau*t),0],14,.017,leather);
  m.frustum(0,-.184,0,.041,.032,.065,red,10);
  for(let j=-2;j<=2;j++)m.curve([[.011*j,-.189,0,.009,brass],[.017*j,-.243,.003*j,.011,gold],
    [.024*j,-.299+.008*Math.abs(j),.007*j,.007]],5);
}

export function keepsake(m,s){
  const {id,trade:k}=s;
  switch(k) {
    case 'castnet': {
      const p=(x,t)=>[x*(.062+.15*t),.248-.629*t,.05+.061*Math.cos(x*1.51)];
      for(let i=-4;i<=4;i++){
        const a=i*.25;
        m.rod(...p(a,0),...p(a,1),.013,pearl,5);
        bead(m,...p(a,1),.031,brass);
        if(i===4)continue;
        for(let j=0;j<5;j++){
          const t=j/5;
          m.rod(...p(a,t),...p(a+.25,t+.105),.009,gold,4);
          m.rod(...p(a+.25,t+.105),...p(a,t+.2),.009,pearl,4);
        }
      }
      loop(m,0,.215,0,.107,.107,.02,brass,12);return true;
    }
    case 'cable':
      for(let i=0;i<4;i++)loop(m,.013*i,-.064,.035*i,.177,.23,.021,i%2?red:0x952437,12);
      m.block(0,.173,.051,.073,.128,.152,ink,.022);
      m.rod(0,.209,.036,.075,.359,.037,.042,silver,7);
      return true;
    case 'coral':
      for(const d of [-1,0,1]){
        const x=.117*d,y=d?.248:.341;
        m.rod(0,.06,0,x,y,0,.039,0xfb586d,7);
        m.rod(x,y,0,x,y+.101,0,.036,0xff7285,7);
        bead(m,x,y+.096,0,.042,0xffb288);
      }
      return true;
    case 'rice':
      m.block(0,0,0,.551,.058,.339,0x3e7e2b,.022);
      m.ellipsoid(-.047,.065,.006,.149,.107,.139,pearl,11,5);
      for(const d of sides)bead(m,.159,.076,d*.074,.075,d===1?red:gold);
      return true;
    case 'pineapple':
      m.ellipsoid(0,.034,0,.201,.203,.161,gold,12,6);
      for(let j=0;j<6;j++)for(const d of sides){
        const a=(j-2.5)*.48;
        m.group(.185*Math.sin(a),.034+.073*d,.149*Math.cos(a),a,()=>badge(m,0,0,0,.043,brass));
      }
      leaves(m,0,.221,0,1.53);
      return true;
    case 'flour':case 'sago':
      m.lathe([[-.156,.165,.124,leather],[-.135,.205,.163,pearl],[.042,.242,.187,pearl],
        [.114,.171,.131,0xdba367],[.169,.224,.164,pearl],[.17,0,0]],12,true);
      if(k==='flour')for(const d of [-1,0,1])
        m.rod(0,-.064,.188,d*.069,.072,.191,.018,gold,5);
      else for(const d of sides)for(const j of [-1,0,1])bead(m,.07*j,d*.036,.181,.029,gold);
      return true;
    case 'net':
      m.block(0,.013,0,.529,.315,.084,0x277478,.033);
      for(let i=-3;i<=3;i++)m.rod(.076*i,-.139,.055,.076*i,.177,.055,.01,pearl,5);
      for(let j=-2;j<=2;j++)m.rod(-.26,.07*j,.055,.26,.07*j,.055,.009,gold,5);
      for(let i=-2;i<=2;i++)bead(m,i*.108,.172,.03,.041,i%2?red:pearl);
      return true;
    case 'seeds':
      m.frustum(0,0,0,.081,.145,.137,0xa16933,9);
      leaves(m,0,.073,0,1.33);return true;
    case 'spray':
      m.frustum(0,.072,0,.142,.128,.298,pearl,10);
      m.frustum(0,.235,0,.106,.075,.043,gold,9);
      m.rod(0,.253,0,-.186,.348,0,.036,ink,7);
      m.rod(-.186,.348,0,-.212,.459,0,.034,brass,7);
      leaves(m,0,.034,.142,.537);
      return true;
    case 'lantern':festivalLantern(m);return true;
    case 'stool':
      m.frustum(0,0,0,.239,.239,.069,brass,14);
      for(const d of sides)for(const k of sides)
        m.rod(.126*d,0,.126*k,.166*d,-.439,.166*k,.037,leather,6);
      return true;
    case 'letter':
      if(id!=='town_chinatown_hock')return false;
      m.block(0,-.081,0,.579,.044,.264,leather,.014);
      for(const d of sides){
        m.block(.121*d,.029,0,.212,.171,.172,0xffcc61,.013);
        m.box(.121*d,.03,0,.021,.183,.184,red);
        m.box(.121*d,.03,0,.218,.023,.184,red);
      }
      return true;
    default:return false;
  }
}
