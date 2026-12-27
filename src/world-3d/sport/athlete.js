import { sides,rigid,bead,ink,smile,skin,pearl,gold } from '../../preview-3d/models/figure.js';
import { wardrobes } from '../../preview-3d/models/wardrobe.js';

export const home=[0x106f68,0x47d8ad,0x173856];
export const away=[0x952e44,0xf97959,0x4a2d57];
export const goalie=[0x175780,0x36bccc,0x192f58];
export const boots=[0xb12237,0xee493c,0x1b3962];

function shirt(m,colours,mine,role){
  const [shadow,swatch,shorts]=colours;
  smile(m);
  const edge=mine?wardrobes[mine]?.[2]??gold:gold;
  // The shirt wraps the Worthling, including the back facing the camera.
  m.lathe([[.173,.313,.277,ink],[.204,.357,.315,shorts],[.328,.387,.346,shadow],
    [.357,.395,.359,pearl],[.383,.401,.368,swatch],[.548,.441,.408,swatch],
    [.727,.469,.423,shadow],[.784,.466,.414,pearl],[.818,.462,.41,ink],[.832,.411,.39]],18,true);
  for (const d of sides) {
    m.group(0,.559,d*.416,d===1?0:Math.PI,()=>{
      if(role==='keeper'){
        m.box(0,-.013,0,.053,.227,.018,pearl);
        m.rod(-.073,.044,0,-.011,.1,0,.031,pearl,6);
      }else if(mine){
        m.box(0,.075,0,.187,.053,.021,pearl);
        m.rod(.073,.07,0,-.018,-.106,0,.029,pearl,6);
      }else{
        for(const n of [-1,1])m.ellipsoid(0,n*.053,.008,.064,.062,.013,pearl,8,5);
        for(const n of [-1,1])bead(m,0,n*.053,.017,.028,swatch);
      }
    });
  }
  m.lathe([[1.308,.312,.307,shadow],[1.334,.312,.299,swatch],[1.39,.248,.221,edge],
    [1.403,.224,.206]],18);
  if(mine){
    for(const d of sides){
      m.rod(0,1.369,-.226,.138*d,1.307,-.433,.049,swatch,6);
      m.rod(.138*d,1.307,-.433,.134*d,1.278,-.469,.051,edge,6);
    }
    bead(m,0,1.353,-.26,.067,shadow);
  }else {
    // The other team's coiled bun clears the racquet as it passes.
    m.ellipsoid(.041,1.421,-.141,.178,.133,.161,0x422932,10,6);
    m.frustum(.042,1.382,-.133,.151,.153,.044,edge,10);
  }
}
export function athlete(m,shirtTeam,cls,role='player') {
  rigid(m,'games/'+role+'/'+(cls||'visitor'),g=>shirt(g,shirtTeam,cls,role));
}
// Bend from both endpoints. The wrist stays planted on the grip even
// during a short late swing or a save at full stretch.
export function arm(m,d,hand,team,glove=false) {
  const a=[d*.361,.673,.012],b=hand;
  const len=Math.hypot(...b.map((n,i)=>n-a[i]));
  const slack=Math.sqrt(Math.max(0,.239*.239-len*len*.25));
  const elbow=[(a[0]+b[0])*.5+d*slack*.688,(a[1]+b[1])*.5-slack*.873,(a[2]+b[2])*.5-.052];
  const cuff=b.map((n,i)=>n*.752+elbow[i]*.248);
  m.rod(...a,...elbow,.105,team[1],8);
  bead(m,...a,.119,team[1]);
  bead(m,...elbow,.092,team[0]);
  m.rod(...elbow,...b,.076,skin,7);
  m.rod(...cuff,...b,.087,team[0],7);
  if(glove){
    m.block(...b,.234,.216,.207,pearl,.043);
    m.ellipsoid(b[0]-.107*d,b[1]-.034,b[2]+.051,.066,.084,.078,pearl,7,4);
    for(const side of sides)m.box(b[0]+.042*side,b[1]+.016,b[2]+.11,.022,.096,.014,team[0]);
  }else bead(m,...b,.101,skin);
}
export function foot(m,d,knee,heel,team,tilt=0){
  m.rod(.151*d,.306,0,...knee,.105,team[2],7);
  m.rod(...knee,...heel,.085,pearl,7);
  bead(m,...knee,.091,pearl);
  const stripe=heel.map((v,i)=>.65*v+knee[i]*.35);
  m.rod(...stripe,...heel,.09,team[1],7);
  m.group(...heel,d*.171,()=>{
    m.ellipsoid(0,-.031,.049,.135,.061,.182,ink,9,5);
    m.ellipsoid(0,.017,.056,.131,.081,.174,pearl,10,5);
    m.rod(.119*d,.028,-.046,.121*d,.027,.117,.031,team[0],5);
    m.box(0,.026,.182,.132,.056,.052,team[1]);
  },1,tilt);
}
