import {joint,sides,cream,ice,shade} from './forms.js';
import {sculpture} from './finish.js';
import {scroll} from './brush.js';

const sea=0x2672bf,surf=0x67bff2,white=0xfffdfa,moon=0x475897,sky=0x8fd2f3;
const equinoxBend=[
  [0,.369,.044,.178],[-.07,.282,-.149,.248],[-.208,.209,-.254,.197],
  [-.365,.166,-.269,.163],[-.504,.207,-.254,.137],[-.596,.303,-.217,.113],
  [-.607,.41,-.166,.082],[-.576,.482,-.117,.054],
];

const harbour=[
  [0,.369,.044,.178],[-.106,.286,-.136,.252],[-.238,.238,-.266,.211],
  [-.414,.186,-.274,.178],[-.579,.214,-.271,.151],[-.72,.306,-.236,.129],
  [-.769,.472,-.223,.094],[-.756,.597,-.217,.066],
];

// Put the individual scale plates on the outside of the bend. Their
// cross sections follow the tangent instead of forming a grid at the hip.
function curl(m,equinox){
  const beds=equinox?equinoxBend:harbour;
  const seaBlue=equinox?moon:sea,pale=equinox?0xe1eee6:ice;
  m.curve(beds.map(([x,y,z,r],i)=>[x,y,z,r,i>5?sky:seaBlue]),14);
  for(let i=1;i<beds.length-1;i++){
    const [x,y,z,r]=beds[i],a=beds[i-1],b=beds[i+1];
    const angle=Math.atan2(a[1]-b[1],a[0]-b[0]);
    m.group(x,y,z,0,()=>{
      const n=m.coarse?6:12;
      for(let j=0;j<n;j++) {
        const turn=(j+.5*(i%2))*Math.PI*2/n;
        const sheen=Math.cos(turn);
        const tone=sheen>.39?pale:sheen>-.16?sky:sheen>-.7?equinox?0x7094cd:surf:seaBlue;
        m.group(0,0,0,0,()=>{
          const length=i===1?.124:i<4?.106:i===4?.091:.066;
          const w=(m.coarse?.588:.359)*r;
          m.ellipsoid(0,r*.973,0,length,.032,w,tone,8,5);
          if(!m.coarse)m.curve([[-length*.304,r+.021,-w*.721,.002,seaBlue],
            [-length*.763,r+.014,-w*.453,.005,seaBlue],[-length*.893,r+.014,0,.005,shade(tone,.613)],
            [-length*.782,r+.013,w*.487,.005,seaBlue],[-length*.298,r+.02,w*.727,.001,seaBlue]],5);
        },1,turn);
      }
    },1,0,angle);
  }
  if(!equinox){
    // Rolled white crests above and below the near-facing scales.
    for(const d of sides){
      m.group(-.26,.222,-.231+d*.185,d<0?Math.PI:0,()=>{
        m.curve([[.043*d,.121,-.026,.044,surf],[-.039*d,.016,.008,.064,sky],
          [-.116*d,-.071,.013,.054,surf],[-.226*d,-.121,-.035,.046,sky],
          [-.343*d,-.109,-.071,.006,white]],9);
        for(let i=0;i<3;i++)scroll(m,(-.066+.056*i)*d,.053*i-.097,.021,-d,.49,sky,white,
          d*(.17-i*.241),-.228*d);
      });
    }
  }
}
function fin(m,equinox,chip){
  const base=equinox?0x707db5:sea,glaze=equinox?0xffdda2:ice;
  for(const d of sides){
    if(chip&&d===-1)continue;
    m.group(0,-.02,0,1.568,()=>{
      const h=d<0?.309:.239;
      m.lathe([[-.042,0,0,base,0],[0,.047,.053,base,0],
        [h*.312,.054,.074,surf,d*.071],[h*.545,.049,.082,sky,d*.105],
        [h*.746,.033,.064,glaze,d*.127],[h*.934,.014,.023,white,d*.168],
        [h,0,0,white,d*.188]],12,true);
      for(const i of sides){
        m.curve([[i*.041,0,0,.007,base],[i*.056,h*.323,d*.064,.012,glaze],
          [i*.047,h*.536,d*.092,.014,white],[i*.036,h*.763,d*.123,.01,white],
          [i*.009,h*.941,d*.169,.002,white]],6);
        if(!m.coarse)m.curve([[i*.021,0,d*.031,.009,base],[i*.024,h*.324,d*.139,.007,base],
          [i*.014,h*.561,d*.179,.006,glaze],[0,h*.723,d*.182,.001,white]],6);
      }
    },chip?.577:1,-.088);
  }
}
export function flukes(m,p,equinox=false){
  const lift=.044*Math.sin(3.2*p.t)+.091*p.prep-.067*p.drive;
  m.group(0,0,0,(equinox?-.156:-.411)+.094*p.step,()=>{
    sculpture(m,'scales/'+p.key,q=>curl(q,equinox));
    const [x,y,z]=(equinox?equinoxBend:harbour).at(-1);
    m.group(x,y,z,-.153+lift*2,()=>{
      const draw=chip=>fin(m,equinox,chip);
      if(equinox)joint(m,p,2,0,.128,0,.144,draw);
      else draw(false);
    },equinox?1:1.194,-.061+.121*p.step,-.097+lift*1.694);
  },1,0,-lift*.593);
}
