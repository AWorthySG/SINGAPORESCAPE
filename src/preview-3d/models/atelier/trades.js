import {finish} from '../../surfaces.js';
import {piping,sheet,tint} from '../../modelling.js';
import {bead,gleam,gold,ink,leather,pearl,sides,silver,tau} from '../figure.js';
import {follow} from '../regalia.js';
import {buckle,knot,leaf,mount,panel} from './trim.js';

// Work clothes have different front and back patterns. The long apron
// ties pick up the back seam, with the loose end over the right hip.
export function waistTie(m,cloth,rim) {
  const tie=(u,v)=>follow(.754+u*(tau-1.508),.447+.033*Math.cos(u*tau)+.081*v,
    .034+.017*Math.sin(v*Math.PI)+.009*Math.sin(u*17+v*4));
  sheet(m,tie,m.coarse?18:33,4,(_,v)=>tint(cloth,.8+.26*v));
  for(const k of [0,1])piping(m,u=>tie(u,k),26,.008,k?rim:tint(cloth,.64),5);
}

function towel(m) {
  const cloth=(u,v)=>{
    const a=-1.063+.394*u-.148*v+.082*Math.sin(5*v);
    return follow(a,.233+.023*Math.sin(8*u)+.306*v,.063+.106*(1-v)**2+.019*Math.sin(u*11+.5*v));
  };
  sheet(m,cloth,12,7,(u,v)=>tint(0xfffae6,.869+.128*v+.091*Math.sin(u*11+.5*v)));
  for(const v of [.107,.19])piping(m,t=>cloth(t,v),11,.007,0xca2338,4);
  piping(m,t=>cloth(t,0),11,.009,pearl,4);
  if(!m.coarse)for(let j=0;j<=9;j++){
    const [x,y,z]=cloth(j/9,0);
    m.rod(x,y,z,x-.008,y-.026-.009*(j%2),z,.006,pearl,4);
  }
}

function tackle(m,c,edge) {
  // The pockets flare over the waistband. A loose spoon and a fly are
  // clipped above the flap on the side opposite the fishing pole.
  for(const d of sides) {
    const flap=panel(m,d*.622,.297,x=>.403+.047*x*x,.51,c,
      {edge,folds:2,rise:v=>.098-.028*v,puff:.018,material:finish.leather,steps:9,rows:3});
    bead(m,...flap(.5,.312,.012),.019,gold);
  }
  mount(m,.787,.63,.087,()=>{
    m.rod(-.072,.062,0,.073,.062,0,.013,leather,6);
    for(const d of sides){
      const x=d*.047;
      m.rod(x,.062,0,x,.018,.014,.008,silver,6);
      leaf(m,[x,.043,.017],[x-.021,-.057,.026],.036,d<0?0xef4228:0x13a5a2,
        {shaft:gleam,twist:.009*d});
      if(!m.coarse)m.curve([[x,-.023,.022,.007,silver],[x,-.085,.034,.006],
        [x+.039,-.077,.047,.006],[x+.036,-.054,.044,.002]],5);
    }
  });
}

export function shoulderStrap(m,sign,c,trim,height=.102) {
  const at=(t,v)=>follow(sign*(1.25-2.517*t),.691-.321*t+height*v,
    .058+.041*Math.sin(Math.PI*t)+.012*Math.sin(Math.PI*v));
  sheet(m,at,19,4,(t,v)=>tint(c,.78+.223*v+.12*Math.sin(9*t)),sign>0);
  for(const k of [.114,.886])piping(m,t=>at(t,k),19,.006,trim,4);
  m.group(...at(.305,.5),sign*.481,()=>buckle(m,0,0,.007,.116,height+.018,silver),1,.164,sign*.283);
}

export function trades(m,id,[dark,,edge,,cut],covered) {
  if(cut==='apron')waistTie(m,dark,edge);
  switch(id){
    case 'hawker':towel(m);break;
    case 'fisher':tackle(m,0x846139,0xe7b15f);break;
    case 'tailor':
      // Roll the unused tape round the hip, the marked end is on the bib.
      mount(m,1.084,.49,.054,()=>{
        m.rod(0,0,-.022,0,0,.047,.084,0xff859f,11);
        m.rod(0,0,.048,0,0,.058,.063,0xffeed4,12);
        m.rod(0,0,.059,0,0,.064,.036,dark,10);
        if(!m.coarse)piping(m,t=>[.057+.027*Math.cos(t*5),-.179*t,.023+.022*Math.sin(t*6)],9,.016,edge,5);
      });break;
    case 'delivery_rider':
      shoulderStrap(m,-1,0x184739,0xc6ed90);
      if(!m.coarse)for(const d of sides)
        piping(m,t=>follow(d*(.15+1.31*t),.682+.095*t,.053),14,.015,0xebffbe,5);
      break;
    case 'tuition_teacher':
      for(const d of sides) {
        panel(m,v=>d*(.873-.376*v),v=>.363-.237*v,x=>.237+.099*x*x,.74,0x6f3d93,
          {rise:.043,puff:.018,edge:0xe1a2ff,folds:2});
        mount(m,d*.739,.432,.069,()=>m.block(0,0,0,.141,.035,.024,0x412158,.008),1,.239);
      }
      break;
    case 'civil_servant':
      // Brass pins hold up the epaulettes above the staff pass.
      for(const d of sides){
        const seam=panel(m,d*1.026,.326,x=>.704+d*x*.023,.782,dark,
          {edge:0x628ab8,steps:8,rows:3,rise:.048});
        bead(m,...seam(d===1?.214:.786,.45,.008),.019,gold);
      }
      if(!covered) mount(m,Math.PI+.733,.487,.065,()=>{
        m.block(0,0,0,.153,.166,.082,0x583326,.017);
        m.rod(0,.068,0,0,.11,0,.061,0x86252d,12);
        m.lathe([[.104,.053,.053,0x972130],[.118,.029,.029,0xb2272c],
          [.163,.032,.032,0xc52c32],[.185,.065,.065,0xe9473b],[.21,.058,.058,0xe9473b],[.225,0,0]],11,true);
        m.block(0,.034,.051,.162,.042,.02,0xb77249,.007);
        bead(m,0,.032,.066,.016,gold);
      },1,-.13);
  }
}

export function tradesCap(m,id,[dark,cloth,edge]){
  switch(id) {
    case 'fisher': {
      // Red binding at the peak and a stitched welt around the woven brim.
      m.lathe([[1.536,.157,.146,0x643a24],[1.555,.137,.13,0xcd4b2b],
        [1.563,.126,.118,0xffb355],[1.581,.104,.095,0xc04e25],[1.623,.04,.04,leather],[1.625,0,0]],16,true);
      for(const d of sides)piping(m,t=>{
        const a=t*tau;
        return [.561*Math.sin(a),1.299+.069*Math.max(0,1-4*Math.min(t,1-t))+.009*d*Math.sin(24*a),.522*Math.cos(a)];
      },m.coarse?28:56,.012,d<0?0x813a21:0xeca544,5);
      break;
    }
    case 'tailor':{
      const arc=(u,v)=>{
        const a=u*tau,w=.382-.052*v+.009*Math.sin(5*a);
        return [Math.sin(a)*w,1.28+.12*v+.05*Math.cos(a),Math.cos(a)*w*.912];
      };
      sheet(m,arc,26,4,(u,v)=>tint(0x69342a,.837+.31*v+.067*Math.cos(9*tau*u)));
      piping(m,t=>arc(t,.09),27,.013,0xb76148);
      if(!m.coarse)piping(m,t=>arc(t,.26),29,.005,edge,4);
      break;
    }
    case 'delivery_rider':{
      // A slim rain peak with its own dark return and bright rolled edge.
      const peak=(u,v)=>{
        const a=(u-.5)*1.97,c=Math.cos(a);
        return [(.397+.129*v)*Math.sin(a),1.323+.026*c-.031*v,(.354+.143*v)*c];
      };
      sheet(m,peak,15,4,0x355439,true);
      piping(m,u=>peak(u,1),18,.014,0xb6ec4c,6);
      for(const d of sides)m.rod(.032*d,1.293,-.367,.154*d,1.318,-.361,.02,0xfa6b39,6);
      break;
    }
    case 'tuition_teacher':{
      m.group(0,.84,-.455,Math.PI,()=>knot(m,0,0,0,.134,edge,0xca4278));
      const band=(u,v)=>{
        const a=u*Math.PI;
        return [.367*Math.cos(a),1.284+(.241+.012*v)*Math.sin(a),.077+.093*v-.034*Math.cos(a)];
      };
      sheet(m,band,24,4,0x392548);
      for(const v of [0,1])piping(m,t=>band(t,v),23,.011,v?edge:dark,5);
      break;
    }
    case 'civil_servant':{
      // Soft peaked side cap. The upper fold tapers into the crown at
      // the opposite temple, leaving room for the rectangular frames.
      const at=(u,v)=>{
        const a=tau*u,w=(.374+.04*Math.sin(3.29*v))*Math.cos(1.571*v**2.34);
        return [w*Math.sin(a)-.077*v*v,1.283+.341*v+(.046*Math.cos(a)+.055*Math.sin(a))*(1-v),
          .937*w*Math.cos(a)-.045*v];
      };
      sheet(m,at,32,10,(u,v)=>tint(dark,.811+.372*v+.055*Math.cos(u*19)));
      for(const v of [.043,.272])piping(m,t=>at(t,v),33,v<.1?.017:.011,v<.1?ink:cloth,6);
      m.group(...at(.063,.399),.395,()=>{
        m.block(0,0,.004,.114,.086,.019,0xe3b258,.006);
        for(const d of [-1,0,1])m.box(d*.029,0,.018,.013,.053,.01,dark);
      });
      break;
    }
  }
}
