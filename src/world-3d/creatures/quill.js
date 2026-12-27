import { badge, bead } from '../../preview-3d/models/figure.js';
import { eye, cheek, smile, sides, dark, shade } from './shapes.js';

// A kinked shaft carries two overlapping vanes. The barbs and the tip
// lag the face as the quill dives. The underside has its own lilac edge.
export function quill(m,p) {
  const {hit,t}=p;
  const astral=p.art==='astral_quill';
  const ink=astral?0x322067:0x4e217f, tip=astral?0xff97db:0x80dbff;
  const swing=Math.sin(t*3.3),lift=Math.sin(t*5.1);
  const spot=(u,d=0)=>[.21*u+.162*u*u+.03*swing*u+d,.071+.689*u,.04*Math.sin(4*u+t)*u-.079*u];
  m.group(-.147,.376+.061*swing-.094*hit,.257*hit,.216*swing,()=>{
    for(const d of sides){
      for(let i=0;i<9;i++){
        const u=i/10, v=.247*Math.sin(.62+2.83*u)*(1-.278*u);
        const c=[0x9966ea,0x6956d7,0x5677e8,0x8b4ada,0xc16ee3][(i+(d===1?1:0))%5];
        const [x,y,z]=spot(u),curl=d*v+.037*u;
        m.group(x,y,z,0,()=>{
          m.curve([[0,0,0,.041,ink],[curl*.59,.063,.002,.095,c],
            [curl,.143,.005,.078,shade(c,1.18)],[curl+.018,.212+.028*lift,.012,.033,tip],
            [curl-.029*d,.249+.037*lift,.005,.001]],8);
          if(!m.coarse)for(const face of sides)m.curve([[0,.005,.046*face,.013,tip],
            [curl*.59,.077,.094*face,.009],[curl,.144,.078*face,.002]],5);
        },1,.08*lift);
      }
    }
    m.curve(Array.from({length:11},(_,i)=>{
      const [x,y,z]=spot(i*.1);
      return [x,y,z+.076,.024-.0016*i,i<5?0xffbd75:0xffeeba];
    }),7);
    if(!m.coarse)m.curve(Array.from({length:10},(_,i)=>{
      const [x,y,z]=spot(i*.1);
      return [x,y,z-.086,.016-.001*i,i<4?0xf4a371:0xf9d597];
    }),6);
    for(let i=0;i<3;i++) {
      const a=.243*i;
      m.curve([[-.027,.011,0,.067,ink],[.037,-.118+a*.11,-.01,.084,0x723ccb],
        [.228+a*.253,-.219+a*.167,-.009,.061,0x9c83fb],[.386+a*.21,-.138+a*.193,.044,.044,tip],
        [.382+a*.138,-.061+.211*a,.071,.002]],7);
    }
    m.ellipsoid(0,0,.044,.16,.135,.119,0xb677ee,13,8);
    for (const d of sides){
      for(let j=0;j<3;j++){
        const y=.048-j*.059;
        m.curve([[d*.062,y,.019,.032,ink],[d*.114,y-.01,.049,.046,0xa264f1],
          [d*.168,y-.016,.071,.037,0xe39bfa],[d*.222,y+.015,.063,.014,tip],
          [d*.226,y+.059,.059,.001,tip]],7);
      }
      eye(m,.069*d,.012,.153,.036);
      cheek(m,d*.106,-.025,.137,.029);
      badge(m,d*.212+.163,.486+.095*d,.044,.056+.009*lift,0xfff2b7);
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
