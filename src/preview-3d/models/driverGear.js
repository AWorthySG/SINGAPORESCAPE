// The steering wheel, key and sling bag can also be lifted out of the rig
// and viewed as inventory pieces. Start the strap exactly at the palm.
import {loop,rigid,ink,pearl,silver,bead,stroke,tau,sides,gold} from './figure.js';
import {crest,inlay} from './etching.js';
const fleet=0x008d67,navy=0x1f3142;
const original={c:fleet,edge:gold,shadow:0x0a674b,gem:0x96db48,mark:'stars',rank:1};
export function slingBag(m,pattern) {
  const p=pattern||original;
  rigid(m,'sling:'+p.id,m=>{
    for(const d of sides){
      stroke(m,[[0,0,0],[d*.077,-.014,0],[d*.247,-.189,0],[d*.244,-.266,0]],.021,navy,6);
      m.group(.241*d,-.228,0,Math.PI/2,()=>loop(m,0,0,0,.036,.046,.013,p.edge,8));
    }
    m.block(0,-.355,0,.483,.371,.348,p.shadow,.041);
    m.block(0,-.329,0,.493,.287,.352,p.c,.038);
    m.block(0,-.189,0,.504,.087,.367,p.shadow,.024);
    m.block(0,-.177,0,.501,.059,.369,p.c,.019);
    m.box(0,-.221,0,.477,.014,.371,p.edge);
    for(const d of sides){
      m.group(0,-.336,.178*d,d===1?0:Math.PI,()=>{
        m.box(0,-.104,.001,.457,.031,.013,pearl);
        m.block(0,-.006,.011,.276,.139,.023,p.shadow,.011);
        m.block(0,.021,.022,.278,.074,.013,p.c,.006);
        inlay(m,0,.004,.032,.054,p);
        m.box(.184,.083,.009,.031,.054,.017,p.edge);
        m.box(-.184,.079,.009,.031,.055,.017,p.edge);
      });
      m.group(.248*d,-.338,0,d*Math.PI/2,()=>{
        m.block(0,-.018,0,.209,.191,.04,p.shadow,.017);
        crest(m,0,0,.022,.071,p);
      });
    }
  });
}
export function keyFob(m,pattern){
  const p=pattern||original;
  rigid(m,'phv-key:'+p.id,m=>{
    loop(m,0,.261,0,.077,.092,.016,p.edge,17);
    m.block(0,.038,0,.213,.309,.117,p.shadow,.047);
    m.block(0,.043,.014,.223,.277,.063,p.c,.029);
    m.box(0,-.252,0,.096,.356,.046,silver);
    m.box(.022,-.251,.021,.027,.33,.012,p.shadow);
    for(let i=0;i<3;i++)m.box(-.056,-.374+i*.068,0,.039,.031,.041,i%2?p.c:silver);
    for(const d of sides)m.group(0,.038,.062*d,d===1?0:Math.PI,()=>{
      if(d<0)crest(m,0,0,0,.071,p);
      else{
        for(const f of sides){
          m.block(0,f*.056,0,.159,.082,.021,navy,.01);
          m.box(0,f*.056,.014,.061,.041,.015,f>0?p.gem:pearl);
          stroke(m,[[-.021,f*.056,.018],[-.021,f*.082+(f<0?.052:0),.018],
            [.021,f*.082+(f<0?.052:0),.018],[.021,f*.056+(f<0?.026:0),.018]],.006,pearl,6);
        }
      }
    });
  });
}
export function steeringWheel(m,pattern){
  const p=pattern||original;
  rigid(m,'steering-wheel:'+p.id,m=>{
    loop(m,0,0,0,.317,.317,.037,ink,24);
    for(let i=0;i<3;i++){
      const a=i*tau/3;
      m.group(0,0,0,0,()=>{
        m.block(0,-.189,0,.098,.249,.076,p.c,.017);
        m.box(0,-.224,.039,.057,.047,.007,navy);
        for(const d of sides)bead(m,.017*d,-.224,.043,.009,p.gem);
      },1,0,a);
    }
    for(const d of sides)for(let j=0;j<4;j++){
      const a=.175+.203*j,b=a+.21;
      m.rod(d*.317*Math.sin(a),.317*Math.cos(a),0,d*.317*Math.sin(b),.317*Math.cos(b),0,.041,j===0?p.edge:p.c,8);
    }
    m.ellipsoid(0,0,.013,.142,.136,.063,p.shadow,13,6);
    m.rod(0,0,.043,0,0,.078,.084,p.c,12);
    crest(m,0,0,.08,.071,p);
  });
}
export function fleetTrim(m,bus,p){
  if(!p)return;
  rigid(m,'pinstripe:'+bus+':'+p.id,m=>{
    // Fleet paint stays recognisable. A narrow belt, roof detail and hood
    // ornament reflect the key or wheel equipped in the driver's hand.
    for(const d of sides){
      m.block(.628*d,.462,0,.018,.034,bus?2.113:1.679,p.c,.007);
      m.block(.631*d,.496,0,.019,.013,bus?2.128:1.687,p.edge,.005);
      if(bus){
        for(let i=0;i<3;i++)m.block(.633*d,.701,-.386*i,.021,.042,.308,p.c,.007);
        m.block(d*.596,1.322,-.457,.047,.076,1.441,p.c,.016);
      }else{
        m.block(.637*d,.633,-.197,.019,.066,.544,p.c,.006);
        m.group(.653*d,.411,.066,d*Math.PI/2,()=>inlay(m,0,0,0,.049,p));
      }
    }
    if(bus){
      for(const d of sides)m.box(.434*d,.556,1.239,.248,.061,.022,p.c);
      m.block(0,1.484,-.599,.579,.047,.476,p.c,.023);
    }else{
      m.group(0,.771,.66,0,()=>crest(m,0,0,0,.073,p),1,-Math.PI/2);
      for(const d of sides)m.block(.148*d,1.272,-.462,.049,.123,.177,p.c,.019);
    }
  });
}
