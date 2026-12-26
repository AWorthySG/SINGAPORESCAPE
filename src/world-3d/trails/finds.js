import {gold,pearl,teak,brass,jade,glass,lime,wood,rosette,leaf,badge,loop,sides,tau} from '../field/details.js';
import {gem} from './caves.js';

// The six keepsakes from real Hidden Trails inventory items.
export function keepsake(m,id) {
  switch(id){
    case 'orchard':
      m.group(0,.29,0,.168,()=>{
        m.frustum(0,0,0,.218,.231,.582,wood,10);
        for(let i=0;i<7;i++) {
          const a=i*tau/7;
          m.rod(Math.sin(a)*.189,-.268,Math.cos(a)*.189,Math.sin(a)*.219,.279,Math.cos(a)*.219,.026,gold);
        }
        m.frustum(0,.291,0,.199,.197,.019,gold,12);
        m.frustum(0,.306,0,.125,.134,.017,brass,12);
        leaf(m,.135,.121,.134,1.177,.36,lime,.608,.337);
        leaf(m,.147,.161,.135,.451,.254,jade,.833,.358);
      },1,0,.478);
      break;
    case 'hollow':
      m.lathe([[.014,0,0,brass],[.08,.179,.19],[.271,.221,.222,0xf7901b],
        [.461,.141,.146,gold],[.576,0,0]],13,true);
      badge(m,0,.28,.218,.088,pearl);
      for(const d of sides)leaf(m,0,.443,0,d*1.38,.352,jade,.532);
      break;
    case 'mangrove':
      rosette(m,0,.045,0,.376,jade,7);
      for(let i=0;i<11;i++)leaf(m,0,.096,0,i*tau/11,.349,i%2?pearl:glass,.72+i%2*.736,.337);
      m.ellipsoid(0,.342,0,.078,.186,.078,gold);break;
    case 'prism':
      gem(m,0,.018,0,.698,3);
      for(const d of sides)gem(m,d*.134,.011,0,.421,d===1?2:4);
      break;
    case 'platform':
      m.group(0,.327,0,0,()=>{
        m.frustum(0,0,0,.296,.296,.094,0xabc7ef,21);
        for(const d of sides) {
          m.group(0,.061*d,0,0,()=>{
            loop(m,0,0,0,.25,.25,.019,pearl);
            m.box(0,0,0,.271,.224,.055,0x345577);
            m.box(0,.036,.042,.186,.065,.029,glass);
            for(const k of sides)m.ellipsoid(.083*k,-.068,.033,.026,.026,.026,gold);
          },1,-d*Math.PI*.5);
        }
      },1,-Math.PI*.5);
      break;
    case 'tide':
      for(let i=-3;i<=3;i++)m.group(0,.099,-.161,0,()=>{
        m.ellipsoid(0,.171,0,.122,.258,.121,i%2?0xea85aa:0xffb1ab);
      },1,0,i*.416);
      m.ellipsoid(0,.097,0,.353,.102,.291,0xffb2ae);
      m.ellipsoid(0,.25,.068,.183,.183,.183,pearl);
      m.ellipsoid(-.088,.31,.212,.046,.046,.046,glass);
  }
}
