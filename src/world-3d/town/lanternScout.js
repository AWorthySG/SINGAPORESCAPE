import {closedHand} from '../../preview-3d/models/hands.js';
import {bead,brass,gold,ink,leather,pearl,rigid,sides} from '../../preview-3d/models/figure.js';
import {finish,surface} from '../../preview-3d/surfaces.js';
import {sheet,piping,tint} from '../../preview-3d/modelling.js';
import {eye} from '../creatures/shapes.js';
import {lock} from './hair.js';
import {keepsake} from './keepsakes.js';

const chin=0xcdd96b,green=0x8eae3e,lime=0xa1c63e,forest=0x516923,hood=0x256351;
function ear(m,d) {
  const p=(u,v)=>{
    const h=(.126+.052*Math.sin(u*3.14))*(1-u*u)+.007;
    return [d*(.231+.393*u),.045+.223*u*u+.032*u+(v-.5)*2*h,
      -.04-.145*u+.075*Math.sin(Math.PI*u)+.074*(1-u)*Math.abs(v*2-1)];
  };
  sheet(m,p,12,8,(u,v)=>v<.16||v>.84?green:v<.26||v>.74?0xb0b442:0xad6d37,d<0);
  sheet(m,(u,v)=>{const [x,y,z]=p(u,v);return [x,y,z-.089*Math.sin(v*Math.PI)*(1-u*u)];},10,6,green,d>0);
  for(const v of [0,1])piping(m,t=>p(t,v),11,t=>.028*(1-t)+.006,v?lime:forest,6);
  if(d<0)m.group(...p(.481,.017),0,()=>{
    bead(m,0,0,.025,.023,gold);
    piping(m,t=>[.044*Math.sin(6.283*t),-.032+.048*Math.cos(6.283*t),.026],13,.011,gold,6);
  });
  piping(m,t=>p(.062+.739*t,.371+.118*Math.sin(3*t)),11,t=>.017*(1-t),0xc57737);
}
function scoutHead(m) {
  surface(m,finish.skin,()=>{
    m.lathe([[-.221,.061,.053,forest],[-.194,.188,.186,chin,.04],
      [-.16,.267,.249,green,.023],[-.078,.307,.283,lime,.024],
      [.024,.309,.282,lime],[.156,.294,.267,green],
      [.216,.217,.22,green],[.256,.063,.091,forest]],21,true);
    for(const d of sides){
      ear(m,d);
      m.group(.138*d,.023,.253,.479*d,()=>{
        m.ellipsoid(0,.018,.003,.073,.064,.027,0x6e8725,11,6);
        eye(m,0,0,.019,.059,false,0x854e28);
        m.curve([[-.068,-.006,.043,.006,forest],[-.044,.032,.053,.009,ink],
          [0,.054,.058,.009],[.043,.036,.052,.008],[.069,.005,.039,.005]],6);
      });
      m.curve([[.066*d,.104,.248,.014,forest],[.127*d,.137,.257,.024,forest],
        [.204*d,.132,.216,.014],[.248*d,.105,.162,.002]],7);
      for(let j=0;j<3;j++)bead(m,(.175+.032*j)*d,-.065+.023*(j%2),.254-.029*j,.009,0xa45836);
      m.curve([[.092*d,-.142,.285,.021,0xd0b486],[.108*d,-.115,.297,.019,pearl],
        [.114*d,-.087,.299,.012],[.111*d,-.065,.307,0]],8);
      m.ellipsoid(.029*d,-.059,.336,.012,.008,.006,forest,8,4);
    }
    m.ellipsoid(0,-.041,.298,.078,.049,.044,0xb2c95e,12,6);
    m.curve([[-.115,-.099,.277,.009,ink],[0,-.136,.303,.011],[.112,-.096,.284,.009]],6);
  });
  surface(m,finish.hair,()=>{
    const c=0x66342b;
    m.ellipsoid(0,.184,-.079,.266,.146,.231,c,13,7);
    for(let i=-3;i<=3;i++) {
      const x=i*.074,h=.443-.038*Math.abs(i);
      lock(m,[[x,.185,.155,.059],[x,.251,.169,.089],[x-.032,h-.105,.081,.084],
        [x-.088,h-.03,-.061,.052],[x-.054,h,-.166,.001]],i%2?0x613323:0x7c4132,[0,.274,1],.817);
    }
    if(!m.coarse)for(let i=-3;i<=3;i++){
      const x=i*.071;
      lock(m,[[x*.754,.287,-.136,.026],[x,.207,-.235,.077],[x*1.131,.093,-.231,.068],
        [x*1.166,.012,-.213,.056],[x*1.043,-.083,-.157,.006]],tint(c,1+.138*Math.cos(5*i)),[0,.32,-1]);
    }
    for(const d of sides)lock(m,[[d*.234,.224,.047,.083],[d*.264,.072,-.015,.101],
      [d*.305,-.095,-.113,.071],[d*.352,-.135,-.17,.003]],c,[d,.191,1]);
  });
}
function outfit(m){
  const neck=(u,v,b=0)=>{
    const a=u*6.2832,r=.282+.021*Math.sin(v*7+2*a)+b;
    return [Math.sin(a)*r,.522+.123*v+.026*Math.sin(a-.74),Math.cos(a)*r*.917];
  };
  sheet(m,neck,28,9,(u,v)=>tint(hood,.998+.129*Math.sin(v*7+u*12.56)));
  for(const k of [0,1])piping(m,u=>neck(u,k,.004),26,.008,k?lime:0x164831,5);
  m.group(...neck(.913,.427,.019),-.483,()=>{
    m.rod(0,0,0,0,0,.021,.043,brass,11);
    m.ellipsoid(0,0,.019,.034,.034,.013,gold,11,6);
    bead(m,0,0,.034,.019,0x2ca986);
  });
  for(const d of sides){
    const strap=t=>[d*(.077+.083*t),.327+.219*t,.211+.021*Math.sin(t*3.14)];
    piping(m,strap,9,.026,leather,7);
    if(!m.coarse)piping(m,t=>{
      const [x,y,z]=strap(t);return [x+.012*d,y,z+.022];
    },9,.005,0xf1ae49,5);
    m.group(...strap(.46),.317*d,()=>{
      m.block(0,0,.021,.068,.057,.018,gold,.008);
      m.block(0,0,.033,.043,.028,.011,leather,.005);
    });
    m.block(.136*d,.449,-.379,.052,.207,.022,leather,.008);
    m.block(.136*d,.459,-.391,.077,.069,.018,brass,.007);
    m.block(.136*d,.459,-.407,.049,.041,.014,leather,.006);
    if(!m.coarse)piping(m,t=>[.271*d,.564+.058*Math.sin(t*13.47)*(1-t),-.299+.058*Math.cos(t*13.47)*(1-t)],
      22,.007,brass,5);
  }
}
export function scout(m,p) {
  const {t,step,walk}=p;
  for(const d of sides){
    const x=d*.126,lift=.077*Math.max(0,walk*d*Math.cos(t*14)),z=.122*d*step+.028*d;
    m.sweep([[x,.279,0,.083,forest],[x,.163+lift,.023+z*.5,.073,green],[x,.057+lift,z,.069,leather]],10);
    m.lathe([[lift,.087,.127,ink,z+.021],[.016+lift,.112,.152,ink,z+.037],
      [.048+lift,.114,.156,leather,z+.038],[.083+lift,.103,.121,brass,z+.022],
      [.104+lift,.09,.08,leather,z]].map(r=>[...r,0,x]),13,true);
    m.block(x,.072+lift,z+.141,.068,.036,.019,brass,.008);
    m.frustum(x,.128+lift,z,.083,.097,.064,brass,10);
  }
  const air=.012*Math.sin(t*3.136)+.026*step*step;
  m.group(0,air,0,.107*step,()=>{
    m.lathe([[.184,.171,.154,ink],[.21,.237,.196,0x552d2a],[.238,.249,.215,brass],
      [.295,.219,.19,leather],[.436,.244,.209,0xa35536],[.519,.253,.217,leather],
      [.543,.282,.238,0x173e33],[.596,.287,.242,hood],[.626,.221,.216,0x6c9c4f]],19,true);
    m.frustum(0,.318,0,.242,.237,.068,0x462427,15);
    m.block(0,.316,.23,.093,.076,.019,gold,.014);
    m.block(0,.445,-.227,.417,.303,.189,leather,.053);
    m.block(0,.499,-.318,.448,.141,.127,brass,.031);
    m.rod(-.273,.564,-.299,.264,.564,-.299,.076,pearl,11);
    rigid(m,'corner/clothes',outfit,m.coarse);
    for(const d of sides){
      const hand=[d*.32,d===-1?.659+.028*Math.sin(t*2.6):.377-.065*step,d===-1?.276:.116];
      m.sweep([[d*.188,.511,.02,.09,hood],[d*.314,.422,.03,.086,green],[...hand,.063,green]],9);
      m.group(...hand,d*.388,()=>closedHand(m,d,lime,chin),.789,d<0?-.326:.177,d<0?-1.981:-.361);
      if(d===-1)m.group(...hand,.194,()=>{
        m.group(0,-.345,0,0,()=>rigid(m,'corner/lantern',b=>keepsake(b,{trade:'lantern'}),m.coarse));
      },.918,.214*step,.046*Math.sin(t*3.2));
    }
    m.group(0,.815,.016,.181*Math.sin(t*1.437),()=>rigid(m,'corner/portrait',scoutHead,m.coarse),1,.048*Math.cos(t*2.96));
  });
}
