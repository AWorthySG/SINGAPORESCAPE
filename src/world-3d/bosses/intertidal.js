import {vane,vaneTip} from '../creatures/vanes.js';
import {blade} from '../creatures/foliage.js';
import {sides,wood,brass,bead,gold,gleam,red,teal,cream,ice,pearl} from './forms.js';
import {sculpture} from './finish.js';
import {fin} from './fins.js';

// The mesh of the fishing trap stretches between real floats. A gap
// opens in the weave with each tier rather than using an alpha texture.
function net(m){
  for(const d of sides){
    m.rod(.136*d,.127,-.136,.473*d,.542,-.288,.02,wood,7);
    m.frustum(.473*d,.546,-.288,.031,.019,.041,gold,7);
  }
  const pos=(i,j)=>{
    const u=i/8,v=j/4;
    const w=.19+.25*(1-v);
    return [w*(2*u-1),.506-.296*v-.082*Math.sin(u*Math.PI),-.267+.059*v];
  };
  for(let j=0;j<=4;j++)for(let i=0;i<=8;i++){
    const a=pos(i,j);
    if(j===0){
      if(i<8)m.rod(...a,...pos(i+1,j),.01,wood,5);
      bead(m,...a,.037,i%2?cream:red);
    }
    if(j===4)continue;
    if(i<8)m.rod(...a,...pos(i+1,j+1),.005,cream,4);
    if(i>0)m.rod(...a,...pos(i-1,j+1),.005,brass,4);
  }
}
export function reefBack(m,p,s){
  if(p.form?.lair||p.arm)return;
  if(s.net&&!p.spent)sculpture(m,'fish/trap',net);
  for(const d of sides){
    if(s.mud){
      for(let j=0;j<3;j++){
        const h=.369-.044*j;
        m.group(.244*d,.142,-.107*j,.39*d,()=>{
          m.lathe([[-.024,.066,.061,0xbd4d2f],[.094,.074,.064,0xbc4534],
            [h-.045,.048,.044,0xf39043],[h,.069,.056,0xffc476],
            [h+.015,.034,.031,0x522530],[h-.053,.021,.021,0x32192c]],7);
        },1,-.124-.16*j,-d*(.312+.127*j));
      }
    }
    if(s.hot&&!p.spent){
      m.curve([[.117*d,.157,-.082,.034,0x367231],[.226*d,.291,-.069,.018,0x98af24],
        [.317*d,.353,-.108,.06,red],[.347*d,.494,-.104,.037,0xff5932],
        [.268*d,.567,-.107,.002,0xfba44c]],8);
      vaneTip(m,[.161*d,.227,-.067],[.223*d,.423,-.173],[.128*d,.522,-.274],
        [.039,.026,.056],0x528529,0xabbd2a);
    }
    if(s.sand)for(let i=0;i<3;i++){
      const x=.143+.076*i,z=-.034-.079*i;
      m.sweep([[x*d,.104,z,.076,brass],[d*(x+.073),.191,z-.052,.058,gold],
        [d*(x+.129),.297-.026*i,z-.159,.002,cream]],6,true);
    }
    if(s.pearls){
      // Bivalve shells cup a single strand of pearls at the midline.
      m.group(.052*d,.163,-.133,0,()=>{
        const rays=[];
        for(let j=0;j<11;j++){
          const a=.236+.157*j;
          const r=.417-.161*(a-.844)**2;
          const pt=[d*r*Math.sin(a),r*Math.cos(a),-.116+.046*(j%2)];
          rays.push([[d*.049,.04,.019],pt]);
          if(j%2===0)bead(m,...pt,.023,pearl);
        }
        fin(m,rays,0xd6b4ea,cream,.008,0xf697ab);
      },1,-.223-d*.092*p.beat);
    }
    if(s.coral)for(let i=0;i<2;i++){
      m.group(d*.244,.097,-.124+.137*i,d*.479,()=>{
        const h=.423-.141*i;
        m.curve([[0,0,0,.051,0x9c2b32],[.221*d,.087,0,.041,red],[d*.196,h*.693,.021,.031,0xfa8357],
          [d*.298,h,.027,.014,cream]],8);
        for(let j=-1;j<=1;j+=2)m.curve([[.204*d,h*.444,0,.028,red],
          [d*(.199+.101*j),h*.513,-.036,.021,0xf25d38],
          [d*(.204+.116*j),h*.746,-.049,.014,0xffb66a]],7);
      });
    }
    if(s.queen)for(let j=0;j<4;j++){
      const t=.73+.359*j;
      const x=d*Math.sin(t);
      m.group(x*.227,.159,.205*Math.cos(t),t*d,()=>{
        m.lathe([[-.077,.022,.021,0x325295],[.099,.079,.041,pearl],
          [.172,.064,.026,ice],[.241,.02,.012,0x254e9a],[.267,0,0,gold]],8,true);
      },1,.445);
    }
    if(s.kelp){
      for(let j=0;j<4;j++){
        m.group(d*.114,.169,-.216+j*.061,d*(1.81+j*.23),()=>
          blade(m,.538-j*.044,.082,.11,j%2?0x669c1c:teal,-.041,true,0xaacd42),
          1,-.862+j*.259+.212*Math.sin(p.t*3+d+j));
      }
    }
    if(s.cap){
      // Epaulettes form a high ridge with three hanging knots.
      m.curve([[.177*d,.119,.117,.019,brass],[.288*d,.241,-.017,.041,0x286192],
        [ .42*d,.384,-.149,.028,0x163751]],7);
      for(let j=0;j<3;j++)m.sweep([[d*(.262+j*.062),.209+.042*j,-.021*j,.022,gold],
        [d*(.295+j*.064),.143+.029*j,-.039*j,.027,gleam],
        [d*(.312+j*.069),.066+.029*j,-.012*j,.005,brass]],6);
    }
    if(s.admiral){
      m.rod(d*.214,.091,-.113,d*.318,.544,-.197,.014,wood,6);
      const rows=[];
      for(let j=0;j<=6;j++){
        const t=j/6;
        const x=d*(.302+.281*t);
        const z=-.196+.047*Math.sin(6*t+p.t*3.5);
        rows.push([[x,.337+.124*t,z],[x,.503-.023*t,z]]);
      }
      vane(m,rows,0x1d508c,gold,{camber:.032,vein:ice});
    }
    if(s.shear){
      for(let i=0;i<4;i++){
        const h=.212-.049*i;
        vaneTip(m,[d*.098,.128,-.111*i],[d*.276,h,-.141*i],
          [d*(.542-.016*i),h+.223,-.161*i-.074],[.036,.053,.021],
          [red,teal,0xffad21,0xd53590][i],cream);
      }
    }
    if(s.coil){
      // The steep twin shoulders recall the rails of the slipway.
      for(let i=0;i<2;i++){
        const x=.196+.094*i;
        m.curve([[d*x,.19,.094,.041,brass],[d*x,.223,-.073,.044,gold],
          [d*x,.211,-.229,.04,brass],[d*(x+.082),.126,-.299,.024,wood]],7);
        m.group(x*d,.306,-.104,.013,()=>{
          m.frustum(0,.03,0,.08,.074,.231,wood,10);
          for(let j=0;j<3;j++)m.frustum(0,.064*j,0,.087,.083,.033,j===1?red:brass,9);
        },1,.126,-d*.262);
      }
    }
  }
}
