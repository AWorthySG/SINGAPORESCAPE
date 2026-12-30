import {sheet,piping} from '../../preview-3d/modelling.js';
import {surface,finish} from '../../preview-3d/surfaces.js';
import {vane,vaneTip} from '../creatures/vanes.js';
import {contour} from '../creatures/contour.js';
import {robe} from '../creatures/drapery.js';
import {streamer} from '../creatures/vapours.js';
import {shade,sides,cream,red,gold,brass,teal,ice,gem,bead,slate} from './forms.js';

function drape(m,p,s){
  const c=s.war||s.bake?0xaf223a:s.navy?0x185779:s.goblin?red:s.bear?0x60263f:p.k;
  const hem=s.navy?ice:s.bake?cream:s.war?0x9a4432:gold;
  const length=s.bake?.376:s.war?.528:s.goblin?.32:s.bear?.484:.421;
  const width=s.war?2.064:s.goblin?1.46:s.bake?1.831:2.18;
  const folds=s.bear?9:s.war?11:7;
  const n=m.coarse?folds*2:folds*4;
  // Unbroken back panel. Phase rolls across the hem while the neck
  // stays sewn to the shoulders. The two lips turn over at the front.
  const shape=(u,v)=>{
    const a=(2*u-1)*width;
    const flutter=p.t*3.303+1.723*a-3*v;
    const roll=Math.cos(folds*a+v*.33*Math.cos(flutter));
    const edge=Math.abs(2*u-1);
    const r=.179+v*(s.war?.253:s.goblin?.163:.196)+.037*roll*v;
    const sway=(.052*Math.sin(flutter)+.026*p.beat)*v*v;
    const train=(s.war?.263:s.bear?.153:.098)+.189*p.drive;
    const lift=.042*edge*edge+.032*Math.sin(a*5+p.t*3)+.021*roll;
    return [r*1.087*Math.sin(a)+sway,
      .174-v*length+lift*v*v-.051*edge*(1-v),
      -r*Math.cos(a)-v*.061-train*v*v*(1-.526*edge)];
  };
  sheet(m,shape,n,m.coarse?4:8,(u,v)=>shade(c,.943+.086*Math.cos(folds*(2*u-1)*width-.331*v)));
  if(!m.coarse)sheet(m,shape,n,7,shade(c,.517),true);
  piping(m,u=>shape(u,1),n,.009,hem);
  for(const edge of [0,1])piping(m,v=>shape(edge,v),7,.012,hem);
  if(s.war)for(let j=-4;j<=4;j++){
    const a=(5+j)/10;
    const [x,y,z]=shape(a,.787);
    vaneTip(m,[x,y+.041,z+.042],[x,y-.036,z],[x*1.122,y-.125-.037*Math.cos(j*3.826),z-.044],
      [.046,0,x*.131],j%2?red:0x882b32,0x511e39);
  }
}
export function costume(m,p,s){
  if(s.reef){
    for(let j=0;j<8;j++){
      const a=j*.785,d=Math.sin(a),z=Math.cos(a);
      const len=.341+.042*Math.sin(j*4.17);
      streamer(m,p,[[.149*d,-.071,.132*z,.11],[.199*d,-.198,.184*z,.097],
        [.167*d,-len+.063,.144*z,.08],[.202*d,-len,.122*z-.021,.052],
        [.291*d,-len+.013,.178*z-.08,.029],[.309*d,-len+.089,.158*z-.079,.002]],
        j%2?0x188e8e:teal,0x8effe9,j,[d,.13,z]);
    }
  }
  surface(m,finish.cloth,()=>{
    if(s.mage||s.black){
      m.group(0,.163,-.013,0,()=>robe(m,p,s.mage?0x493172:0x402452,s.mage?gold:0xba77d8,
        {length:s.mage?.586:.489,pleats:s.mage?10:7,wind:s.mage?.066:.173,
          width:s.mage?.355:.291,ragged:s.black,flare:.057}));
    }else drape(m,p,s);
  });
}

export function pennant(m,p) {
  const {beat}=p;
  m.curve([[-.238,-.194,-.167,.018,brass],[-.314,.14,-.158,.019,brass],
    [-.406,.622,-.153,.017,brass],[-.426,.766,-.151,.007,gold]],8);
  const rows=[];
  for(let i=0;i<=6;i++) {
    const u=i/6,y=.691-.374*u;
    rows.push([[-.403+.077*u,y,-.138],[-.697+.043*u+.028*beat,y-.037-.041*u*u,-.164+.068*Math.sin(7*u+p.t*5)]]);
  }
  const at=vane(m,rows,red,0x902330,{vein:0xe23829,band:.048,camber:.037});
  piping(m,u=>at(0,u),8,.011,gold);
  m.group(...at(.454,.49,.012),.121,()=>{
    contour(m,[[-.079,0,0,0],[-.041,.054,-.061,.056],[0,.074,-.044,.082],[.024,.057,-.047,.054],[.032,0,-.014,-.014]],cream,{n:10});
    for(const d of sides){
      bead(m,.029*d,.009,.026,.016,0x481c2a);
      m.rod(-.069*d,-.117,.01,.067*d,-.058,.022,.009,cream,5);
    }
  });
  for(let i=0;i<5;i++){
    const u=(i+.5)*.2,[x,y,z]=at(.974,u);
    vaneTip(m,[x+.014,y+.059,z],[x-.006,y,z+.017],
      [x-.053-.012*beat,y-.126-.05*(i%2),z+.046],[.038,0,.012],
      i%2?0xdf2b2f:0xc31f32,0x8b1428);
  }
  gem(m,-.416,.721,-.153,.05,cream);
}

export function epaulette(m,p,s,d,chip){
  if(chip)return;
  const guard=s.war||s.goblin,metal=s.navy||guard;
  const tint=s.war?slate:s.bake?cream:s.goblin?0xe8cb9c:s.bear?0x742d36:s.navy?brass:p.k;
  m.group(d*.244,.123,.008,d*.163,()=>{
    surface(m,metal?finish.metal:finish.cloth,()=>{
      const n=s.war?3:s.bear||s.goblin?2:1;
      for(let i=n-1;i>=0;i--) {
        const u=.026*i;
        m.group(d*u,-u*1.426,0,0,()=>{
          m.lathe([[-.061,0,0,tint],[-.041,.137,.152,shade(tint,.668)],
            [-.018,.137,.151,s.bake?red:gold],[-.007,.137,.146,tint],
            [.051,.103,.129,tint],[.079,.061,.094,tint],[.103,0,0,tint]],12,false,true);
        });
      }
      if(s.navy||s.bear||s.band)for(let i=0;i<7;i++){
        const a=.16+i*.391,x=.124*Math.sin(a)*d,z=.143*Math.cos(a);
        m.curve([[x,-.014,z,.016,gold],[x*1.13,-.073,z*1.1,.017,brass],[x*1.19,-.109+.019*p.beat,z*1.09,.006,gold]],6);
      }
      if(guard)for(let j=-1;j<=1;j++){
        const x=.061*(j+.3)*d;
        m.curve([[x,.043,.067*j,.039,brass],[x+.031*d,.097,.071*j,.031,gold],
          [x+.097*d,.163,.054*j-.031,.025,cream],[x+.134*d,.217-.051*j*j,-.064,.002,cream]],7);
      }
      if(!m.coarse&&guard)gem(m,d*.027,.033,.136,.036,red);
    });
  },s.war?1.183:s.goblin?.941:s.mage||s.black?.836:1,0,d*(s.bear?.211:-.211));
}
