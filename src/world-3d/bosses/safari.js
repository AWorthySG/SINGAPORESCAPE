import {felineMuzzle,pelage,pinna} from '../../preview-3d/models/pelage.js';
import {iris} from '../creatures/shapes.js';
import {surface,finish} from '../../preview-3d/surfaces.js';
import { rig,joint,bead,sides,gold,brass,dark,gleam,cream,loop } from './forms.js';

const stripe=0xffead2,belly=0xffdcac,velvet=0x46539a,blush=0xec7186,shadow=0x29305f;

// A tapered marking laid against an ellipsoid. The coloured patches turn
// with the cheeks, haunches and forepaws even at grazing viewing angles.
function pelt(m,shape,path,tint){
  const [w,h,d]=shape;
  const skin=(a,v)=>{
    const r=Math.sqrt(Math.max(0,1-v*v));
    return [r*(w+.004)*Math.sin(a),v*(h+.004),r*(d+.004)*Math.cos(a)];
  };
  let l,r;
  for(let j=1;j<path.length;j++){
    const [a,v,b]=path[j-1],[c,t,w]=path[j];
    const n=Math.max(1,Math.ceil(Math.max(Math.abs(a-c),Math.abs(v-t))*5));
    for(let k=j===1?0:1;k<=n;k++){
      const u=k/n,q=a+(c-a)*u,y=v+(t-v)*u,h=b+(w-b)*u;
      const lo=skin(q,y-h),hi=skin(q,y+h);
      if(l)m.quad(l,r,hi,lo,tint);
      l=lo;r=hi;
    }
  }
}
function tail(m,p){
  const rows=[],pulse=p.t*3.776;
  for(let i=0;i<=16;i++){
    const u=i/16,phase=u*Math.PI;
    const x=.126+.337*Math.sin(phase*.814)+u*.047*Math.sin(pulse-2.71*u);
    const z=-.217-.189*Math.sin(phase)-.065*u;
    const y=.169+.539*(u*u*(3-2*u))+.038*u*Math.sin(pulse);
    const tint=(i>>1)%2?stripe:p.c;
    rows.push([x,y,z,.079-.013*Math.cos(phase),tint]);
  }
  m.sweep(rows,11);
  bead(m,...rows.at(-1).slice(0,3),.09,p.c);
}
function lantern(m,p,y){
  m.frustum(0,y,.052,.279,.294,.067,gold,19);
  for(const k of sides)m.frustum(0,y+k*.034,.052,.294,.296,.014,k<0?brass:gleam,19);
  m.group(0,y,.342,0,()=>{
    loop(m,0,-.026,0,.053,.051,.016,brass,14);
    loop(m,0,-.025,.007,.046,.046,.011,gold,14);
    const warm=p.windup?0xff7042:p.rage?0xff9a27:0xffda6e;
    m.group(0,-.073,.013,0,()=>{
      m.lathe([[-.198,.071,.058,brass],[-.184,.092,.076,gold],[-.162,.076,.064,dark],
        [-.15,.068,.061,warm],[-.049,.087,.071,dark],[-.032,.101,.083,gold],[.007,.041,.039,brass],[.023,0,0,gold]],8);
      for(let j=0;j<4;j++){
        const a=j*Math.PI/2+.431;
        m.rod(.068*Math.sin(a),-.163,.06*Math.cos(a),.092*Math.sin(a),-.034,.08*Math.cos(a),.009,shadow,6);
      }
      m.ellipsoid(0,-.104,.063,.019,.032+.008*p.beat,.009,gleam,7,5);
      bead(m,0,-.204,0,.018,gold);
    },1,-.154-.552*p.drive+.163*p.prep,.158*p.step+.064*p.beat);
  });
}
function paw(m,p,d,y,z,front){
  const x=(front?.154:.249)*d;
  const attack=front&&d>0;
  const slide=attack?p.drive*.129:0;
  const reach=x-slide;
  const leg=()=>{
    m.curve([[d*.162,.466,.069,.085,p.c],[d*.169,.317,.11,.111,p.c],
      [reach,.109+y,z-.041,.09,p.c],[reach,y,z,.093,p.c]],10);
    // The bands follow the local forearm from elbow to wrist.
    const elbow=[d*.169,.317,.11],wrist=[reach,y,z];
    const ax=wrist[0]-elbow[0],ay=wrist[1]-elbow[1],az=wrist[2]-elbow[2];
    const length=Math.hypot(ax,ay,az);
    if(length>.137)for(const fraction of [.169,.522]){
      const centre=elbow.map((a,j)=>a+(wrist[j]-a)*fraction);
      m.group(...centre,Math.atan2(ax,az),()=>{
        const r=.111-.015*fraction;
        const angle=Math.atan2(d,.265)-Math.atan2(ax,az);
        const path=[];
        for(let i=0;i<=7;i++){
          const t=i/7,q=angle-1.132+2.353*t;
          const width=.004+.022*Math.sin(Math.PI*t);
          path.push([Math.sin(q)*r,.036*t-.016,Math.cos(q)*r,width,stripe]);
        }
        m.sweep(path,7);
      },1,Math.atan2(Math.hypot(ax,az),ay));
    }
  };
  if(front)leg();
  m.ellipsoid(reach,y,z,.106,.081,.137,p.c,12,7);
  if(!front)return;
  joint(m,p,1,reach,y+.023,z+.115,.113,chipped=>{
    for(let j=-1;j<=1;j++){
      const xx=reach+j*.053,zz=z+.079-j*j*.013;
      m.ellipsoid(xx,y-.012,zz,.047,.063,.07,velvet,9,6);
      if(!chipped&&(attack?p.drive+p.prep*.41:p.drive*.3)>.1){
        const rise=attack?p.drive:.137;
        m.curve([[xx,y-.026,zz+.034,.019,stripe],[xx,y-.013,zz+.075,.018,cream],
          [xx,y-.014+rise*.019,zz+.072+rise*.054,.002,gleam]],6);
      }
    }
  });
}
function face(m,p){
  const skull=[.363,.302,.291];
  for(const d of sides){
    m.group(d*.241,.213,-.048,d*.471,()=>{
      pinna(m,d,.117,.126,shadow,0xffb29b,.069);
    },1,-.079,-d*.253);
  }
  m.ellipsoid(0,0,0,...skull,p.c,22,14);
  for(const d of sides){
    pelage(m,skull,.938*d,2.677*d,.621,.366,.236*d,p.c,0x636fbe,12);
    pelage(m,skull,.788*d,2.317*d,-.023,.491,.401*d,velvet,0x7787cd,12);
    pelage(m,skull,.618*d,1.742*d,-.294,.467,.362*d,stripe,cream,9);
    const marks=[[-.224,-.508],[.055,-.222],[.349,.194]];
    for(const [j,[a,b]] of marks.entries()){
      pelt(m,skull,[[d*(.669+.049*j),a,.004],[1.056*d,(2*a+b)/3,.083],
        [1.356*d,(a+b*2)/3,.104],[1.713*d,b,.094],[1.97*d,b+.016,.053],[d*2.2,b+.051,.002]],p.k);
    }
    pelt(m,skull,[[0,.722,.079],[d*.223,.738,.076],[d*.512,.707,.011]],p.k);
    pelt(m,skull,[[0,.51,.072],[d*.238,.521,.041],[d*.419,.512,.001]],p.k);
    m.group(d*.13,.029,.272,.267*d,()=>{
      m.ellipsoid(0,0,0,.059,.054,.027,shadow,13,7);
      iris(m,0,0,.019,.041,0xb96325,cream,.96);
      m.curve([[-.049*d,.016,.029,.005,dark],[0,.047,.029,.011,dark],[.064*d,.022,.006,.003,shadow]],6);
    });
    m.curve([[d*.064,.093,.279,.009,shadow],[d*.1,.106,.268,.018,dark],
      [d*.17,.152,.211,.019,dark],[d*.184,.154,.198,.004,shadow]],7);
    m.group(d*.227,-.034,.223,d*.633,()=>{
      m.ellipsoid(0,0,0,.059,.048,.011,blush,10,6);
      for(let j=-1;j<=1;j++)m.rod(j*.023-.011,-.023,.011,j*.023+.011,.023,.011,.005,0xffc2b1,5);
    });
    joint(m,p,2,d*.225,-.075,.224,.097,chipped=>{
      for(let j=0;j<3;j++){
        const end=chipped?.216:.327+j*.013;
        m.curve([[.124*d,-.062-j*.017,.309,.006,cream],[.212*d,-.065-.022*j,.274,.006,0xf9d8b7],
          [d*end,-.052-.031*j,.224,.002,cream]],5);
      }
    });
  }
  pelt(m,skull,[[-.08,.638,.17],[0,.661,.228],[.08,.638,.17]],stripe);
  const roar=p.drive*.046;
  if(roar>.003) {
    m.ellipsoid(0,-.152,.252,.119,.074,.069,dark,10,6);
    m.ellipsoid(0,-.196,.286,.073,.024,.045,blush,9,5);
    for(const d of sides)m.frustum(.091*d,-.158,.293,.003,.023,.078,cream,7);
  }
  felineMuzzle(m,roar,velvet,cream,dark);
}
function tiger(m,p){
  const stride=p.step,lean=p.drive*.119-.051*p.prep;
  const high=.355+.031*Math.abs(stride)+lean*.388;
  const body=[.302,.334,.288];
  tail(m,p);
  joint(m,p,0,.259,high+.034,-.106,.189,chipped=>{
    m.group(0,high,-.032,0,()=>{
      m.ellipsoid(0,0,0,...body,p.c,16,11);
      if(!chipped)for(const d of sides){
        pelage(m,body,d*.938,d*2.627,.26,.43,.127*d,p.c,velvet,9);
        pelage(m,body,d*1.049,d*2.993,-.014,.6,.199*d,shadow,p.c,12);
      }
      for(const d of sides)for(let j=0;j<4;j++){
        if(chipped&&j%2)continue;
        const v=.422-j*.291;
        pelt(m,body,[[d*1.011,v-.076,.004],[d*1.52,v,.066],[d*2.313,v+.025,.127],
          [d*2.789,v+.05,.083],[d*3.144,v+.061,.041]],stripe);
      }
    });
    for(const d of sides)m.ellipsoid(.223*d,.181,-.107,.173,.172,.222,p.c,11,7);
  });
  m.ellipsoid(0,high,.068,.214,.299,.219,belly,12,8);
  if(!p.arm)for(const d of sides)for(let j=0;j<3;j++){
    m.curve([[.131*d,high+.163-.046*j,.141,.022,shadow],
      [.217*d,high+.116-.054*j,.113,.036,j%2?stripe:velvet],
      [.264*d,high+.094-.041*j,.063,.006,stripe]],7);
  }
  for(const d of sides){
    paw(m,p,d,.079-.044*Math.min(0,d*stride),-.008-d*stride*.07,false);
    const attack=d===1?p.drive:0;
    paw(m,p,d,.081+.081*Math.max(0,d*stride)+.177*attack+.096*p.prep*(d>0),
      .212+d*stride*.093+.305*attack,true);
  }
  surface(m,finish.metal,()=>lantern(m,p,high+.16+.009*p.beat));
  m.group(.024*stride,high+.424+.019*p.beat-.042*p.prep,.06+lean,stepAngle(p),()=>face(m,p),1,.127*p.prep-.095*p.drive,.041*stride);
}
const stepAngle=p=>.1*p.step+.032*p.beat+.101*p.drive;
export const safariTiger=rig(tiger,1.098,1.141,0x464c91,stripe,gold);
