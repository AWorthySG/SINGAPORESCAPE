import {surface,finish} from '../../preview-3d/surfaces.js';
import {loop,bead,rigid} from '../../preview-3d/models/figure.js';
import {contour,rosette,marking} from '../creatures/contour.js';
import {iris,sides,pearl,gold,rose,shade} from '../creatures/shapes.js';

const copper=0xab521c,orange=0xff9524,cream=0xffe8a9,stripe=0x13615b;
function visor(m){
  // Narrow leather band behind the sockets. The lenses sit on the brow,
  // leaving the eyes and the jaw free to move.
  m.curve([[-.172,.019,-.011,.026,copper],[-.212,-.054,-.097,.03,0x734335],
    [-.144,-.071,-.198,.034,copper],[0,-.074,-.241,.031,copper],
    [.144,-.071,-.198,.034,copper],[.212,-.054,-.097,.03,0x734335],
    [.172,.019,-.011,.026,copper]],8);
  surface(m,finish.metal,()=>{
    m.rod(-.069,.019,0,.069,.019,0,.022,gold,7);
    for(const d of sides)m.group(.099*d,.016,0,.29*d,()=>{
      m.rod(0,0,-.04,0,0,.024,.098,copper,16);
      loop(m,0,0,.031,.091,.091,.016,gold,16);
      for(let i=0;i<6;i++){
        const a=i*1.047;
        bead(m,.092*Math.cos(a),.092*Math.sin(a),.046,.009,pearl);
      }
      surface(m,finish.crystal,()=>{
        m.ellipsoid(0,0,.024,.083,.084,.036,0x372447,16,7);
        m.ellipsoid(-.019,.034,.055,.036,.017,.008,0x82c3d5,9,4);
        bead(m,-.046,.019,.056,.01,pearl);
        m.curve([[.019,-.069,.043,.002,0xdf7338],[.051,-.051,.045,.006,0xffaf61],
          [.064,-.016,.054,.001,0xe68644]],5);
      });
    });
  });
}
function skull(m,c){
  const skin=contour(m,[[-.174,0,.019,.019],[-.12,.139,-.081,.126],
    [-.045,.203,-.092,.169],[.036,.229,-.086,.158],
    [.122,.197,-.076,.121],[.198,.143,-.057,.061],
    [.269,.083,-.031,.023],[.279,0,-.019,-.019]],
    c,{n:20,belly:cream,bib:-.712,back:shade(c,1.116)});
  for(const d of sides){
    marking(m,skin,[[-.102,d*.942,.001],[.021,d*.883,.016],[.103,d*.761,.019],
      [.188,d*.54,.002]],0x33c7ac);
    for(let j=0;j<4;j++)
      rosette(m,skin,.105-.054*j,(1.864+.263*(j%2))*d,.019,.144,orange);
    m.group(d*.149,.049,.151,.611*d,()=>{
      m.ellipsoid(0,0,0,.076,.076,.037,cream,13,7);
      iris(m,-.011*d,0,.031,.056,0xf7c123,pearl,.429);
      m.curve([[-.11*d,.007,.053,.012,stripe],[-.026*d,.044,.061,.027,c],
        [.056*d,.069,.014,.027,0x22b793],[.1*d,.079,-.049,.004,c]],8);
    });
    m.ellipsoid(d*.053,.013,.247,.012,.009,.011,stripe,8,4);
  }
  m.ellipsoid(0,-.066,.112,.16,.031,.151,0x661933,16,5);
  m.group(0,.166,.041,0,()=>visor(m),1,-.481);
}
function curl(m,p,c){
  const a=.091*Math.sin(4*p.t)-.073*p.hit;
  const path=[[0,0,-.172,.119,c],[0,-.044,-.366,.094,c],
    [.097,-.066,-.536,.085,c],[.252,.024,-.609,.079,c]];
  for(let j=0;j<=20;j++){
    const u=j/20,t=-2.692+6.167*u,r=.273-.183*u;
    path.push([.479+a*u+r*Math.cos(t),.191+r*Math.sin(t),-.616+.249*u,
      .076-.071*u,j%3===1?0xe79137:c]);
  }
  m.sweep(path,11,true);
  for(let j=1;j<=18;j++){
    const [x,y,z,r]=path[j],w=r*.406;
    m.ellipsoid(x,y,z+r*.951,w,w,w*.417,j%2?gold:orange,7,4);
  }
}
export function welder(m,p){
  const {c,step,t,hit,prep}=p;
  const y=.201+.034*Math.abs(step)+.013*Math.cos(5*t)-.064*prep;
  m.group(0,y,.112*hit,0,()=>{
    const skin=contour(m,[[-.433,0,-.023,-.023],[-.337,.083,-.088,.072],
      [-.221,.141,-.127,.106],[-.109,.169,-.132,.149],[.043,.16,-.097,.166],
      [.161,.144,-.077,.143],[.231,.127,-.056,.144],
      [.327+.11*hit,.096,.021,.182],[.38+.11*hit,0,.091,.091]],c,
      {n:18,belly:cream,bib:-.511,back:0x32bbae});
    curl(m,p,c);
    for(const d of sides){
      for(let i=0;i<7;i++){
        const z=.181-.081*i;
        rosette(m,skin,z,d*(.51+.361*(i%2)),.037,.201,orange,0xfdec6a);
        rosette(m,skin,z+.019,d*1.483,.017,.152,orange);
      }
      for(const u of sides){
        const dx=step*u*d,z=u*.269-.089*dx+(u>0?.171*hit:0);
        const pad=[.332*d,.041-y+.084*Math.max(0,dx)+(u>0?.131:.024)*hit,z];
        const w=u>0?.209:-.07;
        m.curve([[d*.108,0,u*.135,.066,c],[.196*d,.012,u*.14,.067,c],
          [d*.241,-.024,w-.061,.053,c],[d*.317,pad[1]+.041,z-.056,.037,0x6dc89b],
          [...pad,.027,orange]],8);
        m.ellipsoid(.226*d,.033,w-.061,.029,.013,.029,orange,8,5);
        m.group(...pad,u>0?.187*d:2.019*d,()=>{
          for(let j=-1;j<=1;j++){
            const x=.088*j,b=.131-.047*j*j;
            m.curve([[0,.006,0,.031,0x90cd75],[x*.607,.007,b*.539,.021,orange],
              [x,-.009,b,.013,orange]],6);
            m.ellipsoid(x,-.007,b,.026,.016,.028,orange,8,5);
          }
        });
      }
    }
    m.group(0,.121+.029*prep,.297+.136*hit,.104*Math.sin(t*3.92),()=>{
      rigid(m,'welder/head/'+c,q=>skull(q,c),m.coarse);
      m.group(0,-.061,.04,0,()=>{
        contour(m,[[-.111,0,0,0],[.029,.179,-.056,.036],[.147,.141,-.043,.024],
          [.211,.078,-.028,.018],[.231,0,.006,.006]],cream,{n:15,back:0x8b183e});
        m.ellipsoid(0,.023,.134,.101,.017,.084,rose,11,6);
      },1,.292+.529*hit);
    },1,-.09+.226*hit);
  });
}
