// Tied silk follows the curve of the crown. Model both lips of the
// folded ends so they have thickness from above and from behind.
import { sheet,piping,tint } from '../modelling.js';
import { finish,surface } from '../surfaces.js';
import { gold,ink,pearl,sides,tau } from './figure.js';

export function headTie(m,id) {
  const chef=id==='hawker', boxer=id==='brawler';
  const d=boxer?1:-1;
  const low=chef?0x941328:0x801328, main=boxer?0xda2546:0xd8172c, lip=chef?0xff8567:0xff5948;
  const band=(u,v,add=0)=>{
    const a=tau*u,c=Math.cos(a),s=Math.sin(a);
    const fold=.008*Math.sin(v*8+d*s*2)+.004*Math.cos(a*5+v*3);
    const rise=.041*c+.022*s*d+.013*Math.sin(3*a+.2);
    const r=.378-.041*v+fold+add;
    return [s*r,1.254+rise+(.111+.016*s)*v,c*(r*.94+.008)];
  };
  sheet(m,band,36,6,(u,v)=>v===0?low:v<.24?tint(main,.8):v>.86?lip:main);
  for(const edge of [0,1]){
    sheet(m,(u,v)=>band(u,edge,-.078*v),36,1,low);
    piping(m,u=>band(u,edge,.003),36,.006,edge?lip:low,5);
  }
  piping(m,u=>band(u,.29+.16*Math.sin(u*tau*2.1),.002),36,.003,0xfb4742,5);
  m.group(d*.347,1.314,.057,d*.36,()=>{
    for(const side of sides){
      const fall=side===-1, length=(fall?.23:.209)*(chef?.65:1);
      const fold=(u,v,off=0)=>{
        const t=v*2-1;
        const fan=(.032+.064*u)*(chef?.761:1);
        const end=fall?(.064*Math.cos(Math.PI*t*.7)-.12):-.041*t*t;
        return [d*(u*length+.037*Math.sin(Math.PI*u)+end*u*u*u)+d*side*t*fan*.38,
          side*u*(fall?.238:.151)+t*fan+.051*Math.sin(Math.PI*u),
          -.045+(.066*t*t-.015)*(.41+.59*u)-.029*u+.028*Math.sin(u*4+t)+off];
      };
      sheet(m,fold,9,6,(u,v)=>v===0||v===1?low:v>.68?lip:main);
      sheet(m,(u,v)=>fold(u,v,-.032),9,6,tint(main,.69),true);
      for(const e of [0,1])sheet(m,(u,v)=>fold(u,e,-.032*v),9,1,low);
      sheet(m,(u,v)=>fold(1,u,-.032*v),8,1,low);
      piping(m,t=>fold(t,.84,.004),10,.006,lip,5);
    }
    m.lathe([[-.083,.037,.04,low],[-.062,.084,.067,main],[-.019,.073,.082,main],
      [.024,.077,.078,lip],[.066,.082,.068,main],[.084,.042,.033,low],[.085,0,0]],14,true,true);
  },1,0,-.241*d);
  if(!chef)return;
  // The hawker's toque is gathered at a band and pleated, like the
  // cotton cap in the job portrait.
  m.group(.13,1.429,-.031,0,()=>{
    m.lathe([[0,.115,.122,ink],[.026,.161,.152,0xe4ded2],[.09,.16,.153,pearl],
      [.105,.171,.166,0xc2ac95],[.115,.166,.156,pearl]],26,true);
    sheet(m,(u,v)=>{
      const a=u*tau,r=(.205+.019*Math.cos(a*10+.62*v))*Math.sin(1.013+v*2.128);
      return [r*Math.sin(a),.091+.202*v+.017*Math.sin(v*3.14)*Math.cos(3*a),r*Math.cos(a)];
    },50,8,(u,v)=>v<.12?0xd3c6b4:Math.cos(10*tau*u+.62*v)>.1?0xfffdf6:0xeee4de);
  },1,0,-.204);
}

function leatherRuff(m,cap,side) {
  for(let j=0;j<5;j++) {
    const z=.13-j*.065;
    const y=.781-Math.abs(j-2)*.017;
    const x=cap+.034*side;
    m.sweep([[x,y-.068,z,.021,0x915338],[x+.046*side,y,z,.07,0xf4c488],
      [x+.119*side,y-.036,z,.047,pearl],[x+.144*side,y-.11-.021*(j%2),z+.013,.001,0xffdb93]],8,true);
  }
}

export function pelt(m,cap,side) {
  surface(m,finish.fur,()=>{
    if(side)return leatherRuff(m,cap,side);
    for(let row=0;row<2;row++){
      const count=row?22:17;
      for(let j=0;j<count;j++){
        const a=tau*(j+.5)/count;
        const edge=.744-.09*Math.cos(a);
        const tilt=Math.sin(a)*.04;
        const tone=row?0xffdfaa:0xca8452;
        const tip=(row?.134:.174)+.052*Math.cos(a*7.1);
        m.group(.402*Math.sin(a),edge+.032*row,.373*Math.cos(a),a,()=>{
          m.sweep([[0,.042,-.045,.033,0x8d4826],[0,.016,.036,.081,tone],
            [tilt,-.018,.079,.069,row?pearl:0xfaba73],[tilt*1.57,-.062,.105,.042,tone],
            [tilt*2,-tip+.036*row,.103-.035*row,.001,row?0xffe0a1:0xda9760]],8,true);
        });
      }
    }
  });
}

// Bindings of the split jerkin use the same curve on the front and back.
export function vestOpening(m,d,shade,thread) {
  surface(m,finish.leather,()=>{
    const form=(u,v)=>{
      const a=d*(.299+.84*u-.156*v);
      const h=.288+.083*u+.447*v-.051*(1-u)*v;
      const r=.369+.13*(1-(1-v)**2)+.05*u*(1-v)+.013*Math.sin(Math.PI*u);
      return [r*Math.sin(a),h,(r*.917+.022)*Math.cos(a)];
    };
    sheet(m,form,14,6,(u,v)=>u<.08||v===0?shade:(v<.34?0x8c3f1e:0xb35626));
    for(const v of [0,1])piping(m,t=>form(t,v),13,.009,thread);
    piping(m,t=>form(0,t),10,.011,thread);
    for(let i=0;i<6;i++) {
      const pt=t=>form(.049,(i+.144+t*.61)/6);
      m.rod(...pt(0),...pt(1),.004,0xffce79,4);
    }
  });
}