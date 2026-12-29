import {vane,vaneTip} from './vanes.js';
import {streamer} from './vapours.js';
import { badge, bead } from '../../preview-3d/models/figure.js';
import { eye, cheek, smile, sides, dark, shade } from './shapes.js';

// A kinked shaft carries two overlapping vanes. The barbs and the tip
// lag the face as the quill dives. The underside has its own lilac edge.
export function quill(m,p) {
  const {hit,t}=p;
  const astral=p.form?.stock==='astral_quill'||p.art==='astral_quill';
  const field=!!p.form?.habitat;
  const ink=astral?0x322067:0x4e217f, tip=astral?0xff97db:0x80dbff;
  const swing=Math.sin(t*3.3),lift=Math.sin(t*5.1);
  const spot=(u,d=0)=>[(astral?.486:.266)*u+(field?-.217:.183)*u*u+.032*swing*u+d,
    .071+(astral?.511:.713)*u+(field?.114*u:0),.072*Math.sin(4*u+t)*u-.082*u];
  m.group(-.147,.376+.061*swing-.094*hit,.257*hit,.216*swing,()=>{
    const n=astral?12:field?8:10;
    const colours=astral?[0x6035a6,0x3347ad,0x6041b4,0x7845c8,0x4726a3]:
      [0x9966ea,0x6956d7,0x5677e8,0x8b4ada,0xc16ee3];
    for(const d of sides)for(let i=0;i<n;i++){
      const u=i/n;
      const [x,y,z]=spot(u);
      const span=Math.sin(.524+2.583*u);
      const reach=(d===1?(astral?.363:.282):(field?.271:.184))*span*(astral&&i%3===1?.487:1)+.025;
      const rise=(d===1?.196:.311)*(1-u*.606)*(.949+.176*Math.sin(i*2.467));
      const w=astral?.043:.069,arc=(i%3===0?.073:.026)*lift;
      const rows=[0,.187,.369,.582,.792,.916,1].map(v=>{
        const width=w*(.051+Math.sin(Math.PI*v)**.768);
        return sides.map(q=>[x+d*reach*v+.057*v-.037*d*v**4+q*width*(d===1?.081:1.126),
          y+rise*v+q*width*(d===1?1.006:.839)+.021*Math.sin(v*4.398)+arc*v*v,
          z+.049*Math.sin(2.41*v)+q*.016]);
      });
      const tone=colours[(i+(d===1?1:0))%colours.length];
      const at=vane(m,rows,tone,i%4===0?tip:ink,{camber:.014,vein:shade(tone,1.241),band:.054});
      if(!m.coarse&&i%2===0)m.sweep([0,.21,.43,.62,.87,1].map(v=>[
        ...at(v,.45,.002),.006-.004*v,v>.66?tip:shade(tone,1.453)]),5);
    }
    m.curve(Array.from({length:13},(_,i)=>{
      const [x,y,z]=spot(i/12);
      return [x,y,z+.026,.025-.0017*i,i<6?0xffbd75:0xffeeba];
    }),7);
    for(let i=0;i<3;i++) {
      const a=.243*i;
      streamer(m,p,[[-.027,.011,0,.067],[.037,-.118+a*.11,-.01,.089],
        [.228+a*.253,-.219+a*.167,-.009,.065],[.386+a*.21,-.138+a*.193,.044,.044],
        [.382+a*.138,-.061+.211*a,.071,.002]],astral?0x6543be:0xa741d5,i===1?tip:ink,.792*i);
    }
    m.lathe([[-.124,0,0,ink,.041],[-.106,.061,.077,0xd08af1,.039],
      [-.047,.138,.116,0xc17df5,.04],[.026,.153,.122,0xe3a8fc,.043],
      [.076,.12,.101,0xac63de,.036],[.149,.056,.045,ink,.017],[.192,0,0,ink]],
      14,true,true);
    for (const d of sides){
      for(let j=0;j<3;j++){
        const y=.048-j*.059;
        vaneTip(m,[d*.066,y,.027],[d*.149,y-.011,.06],[d*.222,y+.059,.032],
          [.01*d,.039,.006],j===1?tip:0xa554e1,ink);
      }
      eye(m,.069*d,.012,.153,.036);
      cheek(m,d*.106,-.025,.137,.029);
      const x=d*.212+.163,y=.486+.095*d;
      m.sweep([[x,y-.051,.067,0,tip],[x,y,.067,.016,0xfff6ae],[x,y+.051,.067,0,tip]],5);
      m.sweep([[x-.039,y,.066,0,tip],[x,y,.066,.014,0xfff6ae],[x+.039,y,.066,0,tip]],5);
      if(!m.coarse)for(let j=1;j<=8;j++){
        const [u,v,w]=spot(.087*j);
        const x=u+.129*d*(.3+.68*Math.sin(1.321*j+.415*d)**2);
        bead(m,x,v+.071,w+.089,.007+.008*(j%3===1),j%3?0xffd9ff:0xffdf99);
        bead(m,x,v+.071,w-.087,.008+.006*(j%3===1),j%3?0xe8cbff:0xffdf99);
        if(j%3===2){
          const r=.028+.006*lift;
          m.sweep([[x,v+.071-r,w+.099,.001,0xffefb3],[x,v+.071,w+.099,.012,0xfffded],
            [x,v+.071+r,w+.099,.001,0xffefb3]],5);
          m.rod(x-r*.749,v+.071,w+.099,x+r*.749,v+.071,w+.099,.004,0xfffcef,5);
        }
      }
    }
    smile(m,0,-.031,.164,.038,.007);
    if(!astral)badge(m,.043,.12,.168,.041,0xffe088);
    m.sweep([[-.011,-.042,.023,.033,dark],[-.053,-.149,.065,.024,0xffc457],[-.1,-.253,.139,.002]],6);
  },.924,.861*hit,-.153+.095*swing);
}
