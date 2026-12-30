import {piping,sheet,tint} from '../../modelling.js';
import {surface,finish} from '../../surfaces.js';
import {bead,gleam,gold,ink,leather,loop,pearl,sides,silver,tau} from '../figure.js';
import {follow} from '../regalia.js';
import {flower} from '../headwear.js';
import {buckle,leaf,mount,panel} from './trim.js';

// A jacket opens at the lower button, with a separate lining and slant
// pockets. A vent at the back allows the tails to flare as the waist turns.
const cuts={
  financial_advisor:[0x116148,0x083a35,0xb59d58,.204,.951],
  property_agent:[0xd8954b,0x8b4d23,0xfcc567,.239,.883],
  middle_manager:[0x2a456c,0x152845,0x7c93b9,.226,.904],
  wedding_emcee:[0x911f45,0x4c122d,0xeb7290,.196,.869],
  karaoke_host:[0x59204b,0x320e38,0xdb4792,.257,.746]
};
function blazer(m,id,[cloth,lining,silk,low,reach],covered) {
  const tails=id==='wedding_emcee'||id==='karaoke_host';
  for(const d of sides){
    const flap=panel(m,t=>d*(reach+.131*t),t=>.76-.443*t,
      x=>low+.042*x*x-.035*x*d,.69,cloth,
      {edge:lining,rise:v=>.064-.045*v,puff:.008,folds:2,rows:7,steps:14});
    piping(m,t=>flap(t,.076,.005),15,.006,silk,5);
    if(!m.coarse&&!tails)for(const t of [.17,.32,.47,.62,.77,.92])
      piping(m,v=>flap(t,v*.892,.003),9,.0034,tint(cloth,1.34),4);
    mount(m,d*.771,.417,.089,()=>{
      m.block(0,0,0,.188,.042,.023,lining,.009);
      m.rod(-.083,.014,.013,.084,.014,.013,.007,silk,5);
      if(d===-1||id==='middle_manager'){
        for(const i of [0,1,2]){
          const x=.044*(i-1),h=i===1?.074:.059;
          m.tri([x-.033,.017,.01],[x+.031,.017,.01],[x+.013,h,.012],i===1?silk:pearl);
        }
      }
    },1,.206,.115*d);
    if(covered)continue;
    const skirt=panel(m,v=>Math.PI+d*(.759+.081*v),t=>.723-.064*t,
      x=>tails?.196+.075*(x*d-.139)**2:.227+.062*x*x,.45,cloth,
      {rise:v=>.091-.072*v,folds:2,puff:.018,edge:lining,rim:.009,steps:14});
    if(tails)piping(m,t=>skirt(t,.132,.004),14,.006,silk,5);
  }
}

function keyring(m) {
  mount(m,.931,.423,.129,()=>{
    surface(m,finish.metal,()=>{
      loop(m,0,0,0,.046,.055,.009,silver,10);
      for(const d of sides)m.group(.013*d,-.059,.01*d,0,()=>{
        const c=d<0?silver:gold;
        loop(m,0,0,0,.031,.033,.011,c,9);
        m.rod(0,-.029,0,0,-.139,0,.014,c,6);
        for(const y of [-.119,-.087])m.box(.016,y,0,.042,.018,.02,c);
      },1,0,d*.333);
    });
  });
}

// A short hanging leather holster clears the forearm on the forward cut.
function scissors(m){
  mount(m,-1.01,.438,.061,()=>{
    m.block(0,0,0,.178,.203,.065,0x552636,.026);
    m.block(0,-.019,.03,.169,.145,.037,0x8b493d,.019);
    for(const d of sides) {
      loop(m,.043*d,.14,.018,.039,.048,.011,silver,10);
      m.rod(.043*d,.106,.014,-.021*d,.037,.026,.012,silver,6);
    }
    m.block(0,.037,.052,.174,.03,.016,leather,.005);
    bead(m,0,.037,.065,.016,gold);
  },1,.207,.145);
}

function garland(m){
  for(const d of sides) {
    const at=u=>follow(Math.PI+d*(.294+1.554*u),.527+.194*u-.054*Math.sin(u*Math.PI),.051);
    piping(m,at,14,.009,0x46753b);
    for(let i=1;i<5;i++){
      const a=i*.204;
      m.group(...at(a),Math.PI+d*(.294+1.554*a),()=>{
        leaf(m,[0,0,0],[.051*d,-.104,.013],.039,0x89bc43,{shaft:0x496d2b});
        if(i%2===0)flower(m,0,.017,.017,.063,i===2?0xffe482:pearl);
      });
    }
  }
}

function canteen(m){
  mount(m,-1.068,.43,.077,()=>{
    m.lathe([[-.124,0,0,leather],[-.122,.086,.054,leather],[-.1,.096,.064,0x285545],
      [.042,.096,.062,0x387363],[.091,.084,.054,0x69946f],[.119,.044,.041,silver],
      [.139,.042,.04,leather],[.162,.044,.042,leather],[.172,0,0]],12,true,true);
    m.block(0,0,.055,.154,.066,.022,0xa28542,.011);
    m.rod(-.067,-.027,.066,.066,-.027,.066,.006,pearl,5);
    m.curve([[-.03,.144,0,.008,ink],[-.111,.131,0,.008],[-.095,.079,0,.008]],6);
  },1,.172,.171);
}

function heart(m,c){
  for(const d of sides)m.ellipsoid(d*.029,.024,0,.037,.039,.018,c,10,6);
  m.tri([-.064,.02,.008],[0,-.063,.008],[.064,.02,.008],c);
  bead(m,-.031,.035,.018,.011,pearl);
}

export function tailcoat(m,id,[dark,cloth,edge],covered){
  const form=cuts[id];
  if(form)blazer(m,id,form,covered);
  switch(id) {
    case 'barber':scissors(m);break;
    case 'florist':if(!covered)garland(m);break;
    case 'wildlife_rescuer':canteen(m);break;
    case 'social_influencer':
      for(const d of sides) {
        panel(m,d*.629,.362,x=>.273+.09*x*x,.464,0xd63f70,{edge:0xff95b9,steps:9,rows:3});
        mount(m,.623*d,.396,.07,()=>heart(m,d===1?pearl:0xff8ba3),.85,0,.231);
      }
      break;
    case 'financial_advisor':
      // A lapel chain connects the pen to the jacket pocket.
      surface(m,finish.metal,()=>{
        const chain=t=>follow(.152+.664*t,.587-.192*Math.sin(2.612*t)-.037*t,.112);
        piping(m,chain,15,.007,gold,5);
        for(const t of [0,1])bead(m,...chain(t),.018,gleam);
      });break;
    case 'property_agent':keyring(m);break;
    case 'middle_manager':
      for(const d of sides)mount(m,.373*d,.512,.091,()=>bead(m,0,0,0,.017,silver));
      break;
    case 'startup_founder':
      for(const d of sides) {
        const seam=panel(m,d*.592,.384,x=>.25+.057*x*x,x=>.497-.087*d*x,0x27273a,
          {rise:.039,edge:0x111727,steps:9,rows:4});
        piping(m,t=>seam(t,1,.003),10,.011,edge,5);
        piping(m,t=>follow(d*(.133+1.236*t),.652+.14*t,.072),12,.021,edge);
      }
      break;
  }
}

export function studioCap(m,id){
  switch(id){
    case 'barber':{
      // A folded plum quiff over the temples. The comb on the side cuts
      // across the last lock, visibly embedded in the hair.
      for(let j=0;j<4;j++){
        const at=(t,v)=>{
          const a=(t-.5)*2.741,r=.33-.018*j-.041*v;
          return [Math.sin(a)*r+.069*v,1.353+.031*j+.083*Math.cos(a)+.065*v+.046*Math.sin(5*t),
            Math.cos(a)*r+.082-.026*j+.039*Math.sin(v*Math.PI)];
        };
        sheet(m,at,19,4,(u,v)=>tint(0x381936,.824+.548*v+.136*Math.sin(7*u)));
        piping(m,t=>at(t,1),17,.009,0x773453,5);
      }
      break;
    }
    case 'florist':
      m.group(-.234,1.381,.295,-.52,()=>{
        for(const d of sides)leaf(m,[0,0,0],[d*.187,.123*d,.021],.048,0x59913e,{shaft:0xa7cb55});
        for(let i=0;i<9;i++){
          const a=i*tau/9;
          leaf(m,[0,0,.047],[.145*Math.sin(a),.145*Math.cos(a),.026],.036,
            i%2?pearl:0xffeed2,{lift:.03});
        }
        m.ellipsoid(0,0,.062,.058,.056,.024,0xffbb32,12,6);
      });break;
    case 'wildlife_rescuer':
      m.group(-.325,1.454,.207,-1.073,()=>{
        for(const d of sides)leaf(m,[0,-.085,.019],[.061*d,.193,.012],.05,
          d<0?0x598537:0xa3af38,{shaft:gleam,twist:.02});
        m.block(0,-.05,.047,.116,.052,.032,leather,.007);
        bead(m,0,-.05,.068,.014,gold);
      });break;
    case 'social_influencer':
      m.group(-.192,1.541,.282,-.43,()=>heart(m,0xffb3bc),1.018,-.163,.39);
      break;
    case 'startup_founder':
      m.group(.034,1.327,.402,0,()=>buckle(m,0,0,0,.1,.073,gold));
      break;
  }
}
