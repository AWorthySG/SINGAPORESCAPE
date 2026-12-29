import {tau,bead,brass,gold,gleam,leather,pearl,rigid,sides,skin,smile} from '../../preview-3d/models/figure.js';
import {sheet,tint} from '../../preview-3d/modelling.js';
import {animalCoat,finish,surface} from '../../preview-3d/surfaces.js';
import {slipper} from '../../preview-3d/models/mascot.js';
import {mitten} from '../../preview-3d/models/hands.js';

const honey=0xef8f28,sable=0xa45321,white=0xfff4cb;
function dogEar(m,d){
  const c=d<0?0xc36924:honey;
  const rows=[
    [-.224,.019,.029,.174,.098],[-.208,.051,.062,.181,.096],
    [-.162,.084,.099,.197,.076],[-.1,.098,.125,.199,.038],
    [-.037,.124,.127,.173,.018],[.016,.139,.119,.128,.012],
    [.053,.117,.095,.097,.008],[.078,.062,.057,.082,0],[.083,0,0,.081,0]
  ];
  const form=(u,v,b=0)=>{
    const a=tau*u,j=Math.min(7,Math.floor(8*v)),f=8*v-j;
    const k=i=>rows[j][i]+f*(rows[j+1][i]-rows[j][i]);
    const fold=.005*Math.sin(7*a+v*2)*Math.sin(v*Math.PI);
    return [d*k(3)+(k(1)+fold+b)*Math.sin(a),k(0),k(4)+(k(2)+fold+b)*Math.cos(a)];
  };
  sheet(m,form,m.coarse?11:26,m.coarse?8:16,(u,v)=>tint(c,.831+.263*v+.054*Math.sin(tau*7*u+2*v)));
  if(!m.coarse)for(let j=-2;j<=2;j++){
    const u=d*(.103+j*.07);
    const shade=tint(c,1.043+.133*Math.cos(3.07*j));
    m.curve([[...form(u-.022,.798),.007,shade],
      [...form(u,.56,.006),.008],[...form(u+.023,.321+.03*j,.002),.006],
      [...form(u+.021,.187+.039*j),.001]],5);
  }
}
// Only the two story appearances use this little mascot. The two poses
// belong to the same pup, identifiable by his tipped ears and brass bell.
function pup(m,p,found) {
  const {t,step,walk}=p,wag=Math.sin(t*(found?8.361:3.74));
  const bob=.039*step*step+.012*Math.cos(t*3.271);
  for(const d of sides){
    const lift=.075*Math.max(0,d*Math.cos(t*14))*walk,z=d*(step*.14+.052);
    m.rod(.112*d,.24+bob,0,.133*d,.082+lift,z,.054,skin,9);
    m.group(.135*d,.087+lift,z,d*.127,()=>rigid(m,'soles/mascot',slipper),1,-.22*d*step);
  }
  m.group(0,bob+.017,0,.071*step+.055*wag,()=>{
    smile(m,0,0);
    m.group(0,.384,-.215,(found?.863:.272)*wag,()=>{
      m.curve([[0,0,0,.061,sable],[-.064,.088,-.167,.089,honey],
        [-.163,.233,-.231,.093],[-.278,.41,-.169,.091],
        [-.389,.486,-.103,.063,white],[-.448,.467,-.064,.003,pearl]],11);
    },1,found?.166-.114*wag:-1.43+.095*wag);
    surface(m,finish.leather,()=>m.lathe([[.609,.322,.321,leather],[.623,.362,.343,brass],
      [.643,.364,.345,found?0xb51d2a:0x88412c],[.704,.373,.353,found?0xe63437:brass],
      [.721,.372,.351,gold],[.728,.35,.324,leather]],26,true));
    m.group(0,.666,.37,0,()=>{
      m.rod(0,.014,0,0,-.069,0,.017,brass,7);
      surface(m,finish.metal,()=>{
        m.lathe([[-.214,.016,.016,brass],[-.192,.062,.062,brass],[-.166,.09,.09,found?gold:brass],
          [-.119,.096,.097,found?gleam:brass],[-.107,.094,.094,found?gold:brass],
          [-.069,.068,.067,brass],[-.045,.011,.009,gold]],14,true,true);
        m.rod(-.052,-.141,.081,.052,-.141,.081,.016,leather,5);
        bead(m,-.033,-.106,.088,.014,gleam);
      });
    },1,-.13,.245*step+.116*wag);
    for(const d of sides){
      m.group(.25*d,1.328,.012,0,()=>rigid(m,'dog/ear/'+d,b=>dogEar(b,d),m.coarse),
        1.175,.095*Math.sin(t*5.13)-.231*step,d*(found?-.059+.076*wag:-.241+.04*wag));
      const limp=d<0&&!found;
      const x=limp?-.302:.407*d,y=limp?.624:.431+.059*step*d,z=limp?.337:.19-.077*step*d;
      m.curve([[.279*d,.567,.058,.068,skin],[.37*d,.515,.124,.069,skin],[x,y,z,.065,skin]],9);
      m.group(x,y,z,.3*d,()=>{
        mitten(m,d,skin);
        if(limp){
          m.frustum(0,.015,0,.108,.106,.085,pearl,14);
          m.frustum(0,.031,0,.111,.111,.016,0xc9b891,14);
          m.block(0,.01,.113,.076,.024,.011,0xb92738,.005);
          m.block(0,.01,.114,.024,.074,.012,0xb92738,.005);
        }
      },.939,limp?-.257:.363,limp?-.776:.233*d);
    }
  },1,found?.017:.133,found?.056*wag:-.112);
}

export function lucky(m,p){surface(m,animalCoat(finish.fur),()=>pup(m,p,true));}
export function stray(m,p){surface(m,animalCoat(finish.fur),()=>pup(m,p,false));}
