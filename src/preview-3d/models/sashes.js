// Tied silk follows the curve of the crown. Model both lips of the
// folded ends so they have thickness from above and from behind.
import { sheet,piping,tint } from '../modelling.js';
import { finish,surface,animalCoat } from '../surfaces.js';
import { gold,ink,pearl,sides,tau } from './figure.js';

export function headTie(m,id) {
  const chef=id==='hawker', boxer=id==='brawler';
  const d=boxer?1:-1;
  const low=chef?0x941328:0x801328, main=boxer?0xda2546:0xd8172c, lip=chef?0xff8567:0xff5948;
  const band=(u,v,add=0)=>{
    const a=tau*u,c=Math.cos(a),s=Math.sin(a);
    // The costume group is 24 mm above the face. Cut the inner band
    // on the crown ellipse, including at the lowest point of the knot.
    const rise=.016*c+.031*s*d+.012*Math.sin(3*a+.2);
    const y=1.262+rise+(.112+.009*s)*v;
    const fold=.006*Math.sin(v*11+d*s*2)+.003*Math.cos(a*5+v*3);
    const head=Math.sqrt(1-((y+.024-.973)/.523)**2);
    const seam=.022+fold+.007*Math.sin(Math.PI*v)+add;
    return [s*(.371*head+seam),y,c*(.343*head+seam)];
  };
  sheet(m,band,44,8,(u,v)=>v===0?low:v<.24?tint(main,.8):v>.91?lip:
    tint(main,1+.116*Math.sin(v*11+d*Math.sin(tau*u)*2)));
  for(const edge of [0,1]){
    sheet(m,(u,v)=>band(u,edge,-.044*v),44,1,low);
    piping(m,u=>band(u,edge,.003),44,.005,edge?lip:low,5);
  }
  piping(m,u=>band(u,.285+.102*Math.sin(u*tau*2),.001),44,.0037,0xe43332,5);
  m.group(d*.282,1.314,.057,d*.36,()=>{
    for(const side of sides){
      const fall=side===-1, length=(fall?.23:.209)*(chef?.65:1);
      const fold=(u,v,off=0)=>{
        const t=v*2-1;
        const fan=(.039+.069*u)*(chef?.761:1);
        const end=fall?(.042*Math.cos(Math.PI*t*.7)-.145):-.053*t*t;
        return [d*(u*length+.037*Math.sin(Math.PI*u)+end*u*u*u)+d*side*t*fan*.38,
          side*u*(fall?.276:.083)+t*fan+.064*Math.sin(Math.PI*u),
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
  // The whole toque now gathers into the tied cotton band. The low
  // front lip leaves the mascot mark clear from a high camera.
  const top=(u,v)=>{
    const a=tau*u,fold=Math.cos(a*9+v*.61),loft=Math.sin(Math.PI*v);
    const r=(.318+.103*Math.sin(v*3.31)+(.006+.026*loft)*fold)*Math.cos(Math.PI*.5*v**3.7);
    return [r*Math.sin(a)+.05*v,1.32+.397*v+(.033*Math.cos(a*3)+.019*fold)*loft-.031*loft*Math.sin(a),
      r*.901*Math.cos(a)-.043*v];
  };
  sheet(m,top,m.coarse?36:72,12,(u,v)=>tint(pearl,.864+.148*v+.118*Math.sin(v*3.14)*Math.cos(9*tau*u+.61*v)));
  if(!m.coarse)for(let j=0;j<9;j++){
    piping(m,t=>top((j+.494-.041*t)/9,.149+.428*t),7,t=>.006*(1-t*t),0xd5bdaf,4);
  };
  const cuff=(u,v)=>{
    const a=tau*u,r=.333+.018*v;
    return [r*Math.sin(a),1.297+.089*v+.017*Math.cos(a),.923*r*Math.cos(a)];
  };
  sheet(m,cuff,32,4,(u,v)=>v<.5?low:main);
  piping(m,t=>cuff(t,.85),32,.009,pearl);
  piping(m,t=>cuff(t,0),32,.011,low);
}

// Layer a broken silhouette over a compact skin. Each lock has a high
// centre and two flattened sides. The tips follow the grain of the ruff,
// combed out from the throat and then down over the two shoulder pads.
function tuft(m,x,y,z,slant,width,drop,depth,tone,shadow) {
  const lock=(u,v)=>{
    const w=2*u-1;
    const belly=Math.sin(Math.PI*v);
    const s=width*(1+.382*belly-v*v);
    return [x+s*w+slant*v*v,y-drop*v+.24*width*w-.012*w*w,
      z+depth*(.14+.67*belly+.57*v)-w*w*s*.52+.092*w*width];
  };
  sheet(m,lock,m.coarse?2:4,5,(u,v)=>v===0?shadow:
    tint(tone,1.051-.324*Math.abs(u-.52)+.141*v-.507*Math.max(0,.6-v)),true);
}
function ruff(m,cap,side) {
  m.group(cap,.734,0,side*1.57,()=>{
    m.ellipsoid(0,0,.042,.18,.083,.117,0xc6874d,11,6);
    for(let j=-3;j<=3;j++){
      const y=.095-Math.abs(j)*.014,z=.065-.01*Math.abs(j);
      tuft(m,j*.049,y,z,.011*j,.052,.177+.021*Math.cos(j*11.31),.103,
        j%3?pearl:0xffcb7c,0x924c24);
    }
  });
}

export function pelt(m,cap,side) {
  surface(m,animalCoat(finish.fur),()=>{
    if(side)return ruff(m,cap,side);
    const hide=(u,v)=>{
      const a=u*tau,t=v*Math.PI-.38,r=Math.sin(t)*.072;
      const s=Math.sin(a),c=Math.cos(a);
      return [(r+.451)*s,.736-.092*c+.083*Math.cos(t),(.424+r)*c];
    };
    sheet(m,hide,32,8,(u,v)=>v<.5?0xf5ce8d:0xb5713f,true);
    for(let row=0;row<(m.coarse?2:3);row++){
      const count=[16,23,26][row],w=[.103,.076,.055][row];
      for(let j=0;j<count;j++){
        const a=tau*(j+.42*row+.033*Math.sin(j*7))/count;
        const s=Math.sin(a),c=Math.cos(a);
        const sweep=s*.062+.032*Math.cos(7*a-row*.43);
        const edge=.734-.088*c+.013*Math.sin(4*a);
        const shade=row===0?0x914928:0xcd9155;
        const col=row===0?0xe79c59:row===1?0xffdeac:pearl;
        const h=.222-.038*row+.033*Math.sin(a*7.1)+.019*Math.cos(a*3.96-row);
        m.group(.462*s,edge,.424*c,a,()=>{
          tuft(m,0,.018+row*.038,.003+row*.006,sweep,w,h,.108-row*.016,col,shade);
          if(!m.coarse&&row===1){
            tuft(m,.026,.044,.061,sweep*.67,.026,h*.753,.067,0xffeec8,col);
          }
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
    sheet(m,form,18,9,(u,v)=>u<.08||v===0?shade:tint(0xab5427,.824+.217*v+.064*Math.sin(11*u-3*v)),d<0);
    for(const v of [0,1])piping(m,t=>form(t,v),13,.009,thread);
    piping(m,t=>form(0,t),10,.011,thread);
    const welt=(t,h=0)=>{
      const [x,y,z]=form(.713+.212*(1-t)**2,t);
      return [x+d*(.006+h),y,z+.005+h];
    };
    piping(m,t=>welt(t),11,.013,0x542124,5);
    if(!m.coarse)for(let i=0;i<7;i++)piping(m,t=>welt((i+.17+.512*t)/7,.01),2,.0046,0xe8a24d,4);
    for(let i=0;i<6;i++) {
      const pt=t=>form(.049,(i+.144+t*.61)/6);
      m.rod(...pt(0),...pt(1),.004,0xffce79,4);
    }
  });
}
