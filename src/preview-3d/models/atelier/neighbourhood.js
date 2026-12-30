import {piping,sheet,tint} from '../../modelling.js';
import {finish,surface} from '../../surfaces.js';
import {badge,bead,gleam,gold,ink,leather,loop,pearl,sides,silver,steel,tau} from '../figure.js';
import {follow} from '../regalia.js';
import {flower} from '../headwear.js';
import {knot,leaf,mount,panel} from './trim.js';

function whistle(m){
  for(const d of sides)piping(m,t=>follow(d*(.591-.581*t)+.343*t,.761-.142*t,.07+.042*t),10,.013,0x34213c);
  m.group(.176,.603,.491,.183,()=>{
    loop(m,0,.009,0,.023,.028,.007,gold,9);
    m.rod(-.036,-.05,0,.036,-.05,0,.055,silver,12);
    m.rod(.036,-.05,0,.041,-.05,0,.037,steel,10);
    m.block(0,-.038,.053,.064,.046,.107,silver,.011);
    m.block(0,-.038,.108,.046,.027,.01,ink,.005);
    m.block(0,-.014,.057,.041,.008,.029,ink,.004);
  },1,-.237,.429);
}

function transmitter(m,a,c){
  mount(m,a,.511,.091,()=>{
    m.block(0,.006,0,.133,.235,.081,ink,.023);
    m.rod(.033,.071,0,.048,.26,0,.015,ink,6);
    m.rod(-.033,.097,0,-.033,.14,0,.019,steel,7);
    m.block(0,.054,.049,.085,.044,.009,c,.004);
    for(let i=-1;i<=1;i++)m.block(0,.015*i,.044,.083,.007,.008,steel,.003);
    m.block(0,-.061,.04,.166,.086,.036,c,.018);
    m.block(0,-.044,.06,.177,.029,.021,ink,.006);
  },1,.094,.198*a);
}

function shaker(m){
  mount(m,1.081,.439,.094,()=>{
    surface(m,finish.metal,()=>{
      m.lathe([[-.173,0,0,steel],[-.161,.066,.066,silver],[-.072,.072,.072,steel],
        [.024,.083,.083,silver],[.066,.086,.086,0xf8fbff],[.073,.09,.09,ink],
        [.084,.087,.087,silver],[.116,.064,.064,0xaacbd0],[.134,.045,.045,steel],
        [.177,.048,.048,silver],[.188,0,0]],14,true,true);
    });
    m.frustum(0,-.043,0,.079,.081,.071,0xc4477b,14);
    bead(m,0,-.042,.084,.019,pearl);
  },1,.099,.21);
}

function lens(m){
  mount(m,1.022,.434,.097,()=>{
    surface(m,finish.metal,()=>{
      m.lathe([[-.129,0,0,ink],[-.122,.084,.084,ink],[-.101,.094,.094,steel],
        [-.061,.097,.097,0x1e2937],[.066,.098,.098,ink],[.074,.101,.101,0xf15862],
        [.095,.103,.103,ink],[.113,.092,.092,silver],[.115,.081,.081,ink],[.117,0,0]],14,true);
    });
    m.ellipsoid(0,.116,0,.071,.023,.071,0x3e838d,12,6);
    m.ellipsoid(-.02,.134,.024,.023,.008,.021,0xacf1ed,8,4);
    m.frustum(0,-.018,0,.102,.104,.047,0x554864,14);
    if(!m.coarse)for(let i=0;i<14;i++){
      const a=tau*i/14,x=.101*Math.sin(a),z=.101*Math.cos(a);
      m.rod(x,-.037,z,x,.003,z,.006,ink,4);
    }
  },1,.253,.106);
}

function foldedCloth(m,a,base,edge){
  mount(m,a,.52,.086,()=>{
    const at=(t,v)=>{
      const x=t*2-1;
      return [x*(.112-.014*v),-.211+.365*v+.021*x+.013*Math.sin(9*t),
        .031+.07*(1-v)**2+.021*Math.sin(13*t+.288*v)];
    };
    sheet(m,at,14,7,(t,v)=>tint(base,.89+.099*Math.sin(t*13)+.08*v));
    for(const v of [.059,.17,.93])piping(m,t=>at(t,v),14,.008,edge,5);
    m.rod(-.093,.136,.039,.092,.146,.039,.014,leather,6);
  },1,.15,-.13*a);
}

function traffic(m,id,edge){
  const train=id==='mrt_controller',parking=id==='carpark_attendant';
  if(parking){
    mount(m,-.972,.433,.055,()=>{
      m.block(0,0,0,.173,.196,.099,0x2c3146,.024);
      for(const d of [0,1,2]){
        m.block(.013*d,.068+.028*d,.043-.016*d,.103,.108,.012,pearl,.005);
        m.box(.013*d,.096+.028*d,.049-.016*d,.087,.017,.008,d===1?0x72a8ba:0xe33e29);
      }
      m.block(0,-.025,.041,.171,.123,.044,0x384059,.017);
      bead(m,0,.012,.064,.015,silver);
    },1,.18,.199);
  }else transmitter(m,-.99,train?0x60bbaf:0x49acbb);
  for(const d of sides){
    if(train){
      const t=j=>follow(d*(.18+.872*j),.728+.032*j,.069);
      piping(m,t,12,.012,edge,5);
      mount(m,.603*d,.559,.073,()=>{
        for(const v of [-1,0,1])m.box(v*.032,0,0,.026,.041,.012,v===0?0xd74041:0xffc44d);
      });
    }else if(!parking){
      const shoulder=(u,v)=>follow(d*(.518+.393*v+.19*u),.398+.399*v,.071+.011*Math.sin(u*Math.PI));
      sheet(m,shoulder,4,13,(u,v)=>tint(edge,.919+.147*u),d<0);
      piping(m,t=>shoulder(.5,t),11,.013,pearl,5);
      const rear=(u,v)=>follow(Math.PI+d*(.032+.972*v+.153*u),.502+.282*v,.049);
      sheet(m,rear,4,9,edge,d<0);
      piping(m,v=>rear(.5,v),9,.008,pearl);
    }else{
      const strip=t=>follow(d*(.103+3.027*t),.721-.131*Math.sin(t*3.17),.052);
      piping(m,strip,19,.014,pearl,6);
    }
  }
}

export function neighbourhood(m,id,[dark,cloth,edge]){
  switch(id){
    case 'personal_trainer':whistle(m);break;
    case 'kopitiam_barista':foldedCloth(m,1.073,0xffe7cc,0x704523);break;
    case 'mrt_controller':case 'queue_marshal':case 'carpark_attendant':traffic(m,id,edge);break;
    case 'durian_seller':foldedCloth(m,1.126,0x769644,0xf7d056);break;
    case 'wedding_emcee':
      mount(m,-.591,.634,.098,()=>{
        for(const d of sides)leaf(m,[0,0,0],[d*.074,.119*d,.009],.043,0x357e50,{shaft:0x93c148});
        flower(m,0,0,.026,.084,0xffd1ba);
        bead(m,0,0,.073,.019,gleam);
      });
      break;
    case 'karung_guni':
      panel(m,-1.046,.24,x=>.381+.019*x,.596,0xb08153,{edge:leather,rise:.039,rows:3,steps:7});
      if(!m.coarse)for(const d of sides)for(let j=0;j<5;j++){
        const y=.409+.04*j,x=-1.046+.218*d;
        m.rod(...follow(x-.039,y-.019,.053),...follow(x+.043,y+.009,.053),.005,pearl,4);
      }
      break;
    case 'event_photographer':
      lens(m);
      for(const d of sides)piping(m,t=>follow(d*(.442+.835*t),.651+.098*t,.071),11,.009,0xdaaad9,5);
      break;
    case 'bubble_tea_barista':shaker(m);break;
    case 'karaoke_host':
      for(const d of sides) {
        const lapel=panel(m,v=>d*(.397+.077*v),v=>.307-.196*v,
          x=>.308+.067*x*d,.679,0xb92c65,{rise:.085,edge:dark,steps:10,rows:5});
        piping(m,v=>lapel(d<0?1:0,v,.005),9,.008,gold,5);
      }
      for(const y of [.383,.469])mount(m,0,y,.112,()=>bead(m,0,0,0,.021,gold));
      break;
  }
}

export function localCap(m,id,[dark,cloth,edge]){
  switch(id) {
    case 'kopitiam_barista':
      for(const d of sides){
        const fold=t=>[d*(.264-.194*t),1.365+.217*t,.213+.078*t];
        piping(m,fold,7,.008,0xb97c50,5);
      }
      break;
    case 'mrt_controller':case 'carpark_attendant': {
      const rail=id==='mrt_controller';
      for(const d of sides) {
        const peak=t=>{
          const a=(.271+1.151*t)*d;
          return [.434*Math.sin(a),1.505-.078*t,.395*Math.cos(a)];
        };
        piping(m,peak,11,.014,rail?gold:dark,5);
        if(rail)for(let j=0;j<3;j++){
          m.group(...peak(.162+.094*j),d*.597,()=>{
            leaf(m,[0,0,.004],[d*.061,.059,.001],.019,0xffc63e,{shaft:gleam});
          });
        }
      }
      break;
    }
    case 'queue_marshal':
      m.group(0,1.485,.334,0,()=>{
        m.block(0,0,0,.132,.105,.021,0x145b65,.011);
        for(const d of [-1,0,1])m.rod(.024*d-.011,-.025,.016,.024*d+.011,.025,.016,.006,pearl,5);
      },1,-.232);
      break;
    case 'karung_guni':
      m.group(.274,1.478,.204,.934,()=>{
        m.block(0,0,0,.136,.092,.012,0xb48053,.009);
        for(const d of sides)for(let j=-1;j<2;j++)
          m.rod(.041*j-.01,.032*d,.008,.041*j+.01,.038*d,.011,.004,pearl,4);
      },1,-.293,.149);
      break;
    case 'wedding_emcee':
      m.group(.308,1.346,.137,1.27,()=>leaf(m,[0,0,0],[.114,.072,.017],.034,0xf4ae9c,{shaft:gold}));
      break;
    case 'event_photographer':
      for(const d of sides){
        const seam=t=>{
          const a=d*(.954+t*1.976);
          return [.395*Math.sin(a),1.38+.041*Math.cos(a),.365*Math.cos(a)];
        };
        piping(m,seam,14,.009,0xb193c4,5);
      }
      break;
    case 'bubble_tea_barista':
      m.group(0,1.472,-.294,Math.PI,()=>knot(m,0,0,0,.123,0xef7395,0xffd2b7));
      break;
    case 'karaoke_host':
      for(const d of sides)m.group(d*.381,1.102,-.044,d*1.571,()=>{
        loop(m,0,0,.137,.09,.114,.012,0x1a3e55,15);
        badge(m,0,0,.173,.059,gold,4);
      });
      break;
  }
}
