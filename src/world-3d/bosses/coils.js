import {lamellae} from './dragonMane.js';
import {brocade} from './streamers.js';
import {vaneTip} from '../creatures/vanes.js';
import {backLine} from './sinuous.js';
import {throat} from './belly.js';
import {scroll} from './brush.js';
import {joint,bead,gem,badge,loop,shade,flame,bell,sides,brass,gleam,gold,cream,red,pink,teal,slate,ice} from './forms.js';
import {pad,ink,tuft,snow} from './finish.js';
import {plume} from './flight.js';

export function scales(m,p,path,s,broken=false){
  const {c,k}=p;
  const scaled=!p.form?.lair&&(s.eternal||s.dawn||s.censer||s.night||s.zenith);
  const under=s.zenith||s.night?0xbae1ff:s.brick?0xfb9243:s.pale;
  if(s.brick)m.curve(path,12);
  else {
    const rows=[path[0]];
    for(let i=1;i<path.length;i++) {
      const a=path[i-2]||path[0],b=path[i-1],c=path[i],d=path[i+1]||c;
      const mid=j=>(9*(b[j]+c[j])-a[j]-d[j])*.0625;
      if(!m.coarse)rows.push([mid(0),mid(1),mid(2),mid(3),b[4]]);
      rows.push(c);
    }
    throat(m,rows,under,scaled&&!broken?lamellae(m,p,s):null);
  }
  if(broken)return;
  for(let i=1;i<path.length-1;i++){
    const [x,y,z,r]=path[i];
    if(s.song&&i%2===1)for(const d of sides){
      m.curve([[x,y,z+r*.93,.009,brass],[x+.051*d,y+.046,z+r*.976,.012,gold],
        [x,y+.096,z+r*.843,.007,gleam]],5);
    }
    const [u,v,w]=path[i-1], [a,b,h]=path[i+1];
    const angle=Math.atan2(b-v,a-u);
    m.group(x,y,z,0,()=>{
      if(s.brick){
        for(let j=-2;j<=2;j++){
          const a=j*.594;
          m.group(.021*(j%2),r*.96*Math.sin(a),r*.976*Math.cos(a),0,()=>{
            m.block(0,0,0,r*.889,r*.544,.034,(j+i)%2?0xdc5635:0xb7382c,.013);
            m.rod(-r*.427,r*.256,.017,r*.43,r*.256,.017,.005,0xf28957,5);
          },1,-a);
        }
        return;
      }
      const top=s.night?0xa864c7:s.zenith||s.censer?k:s.mane;
      const trim=s.zenith?ice:s.censer?pink:s.night?0xe182e2:s.dawn?0xff6725:gold;
      const r2=(i%2?.181:.123)*(s.eternal?.654:s.song?.579:s.dawn?1.113:.927);
      const spine=s.dawn?1:s.eternal?(i<6?1:-1):s.censer?(i<5?1:-1):
        i>4||s.mist||s.night?-1:1;
      const length=(s.night?1.307:1)*(i<5?.747:1)*r2;
      if(y>.271||Math.abs(x)>.339&&y>.204) {
        const off=r*.867*spine;
        m.curve([[0,off,0,r*.644,shade(top,.719)],[-.007,off+length*.258*spine,-.016,r*.524,top],
          [-.043,off+length*.563*spine,-.025,r*.317,trim],[-.097,off+length*.866*spine,-.044,.003,trim]],8);
        if(!m.coarse)m.curve([[0,off,.031,.012,trim],[-.022,off+length*.36*spine,.033,.01,trim],[-.073,off+length*.727*spine,-.002,.001,cream]],5);
      }
      if((s.zenith||s.censer)&&y>.25)m.group(0,spine*r*.931,.067,0,()=>gem(m,0,0,0,r*.309,trim));
      if(scaled)return;
      if(!m.coarse){
        // Fish-scale rosettes along the outside of the coil.
        for(const d of sides)m.group(0,0,0,0,()=>{
          m.ellipsoid(0,0,-r*.874,r*.556,.503*r,.224*r,shade(c,1.18),8,5);
          m.ellipsoid(-r*.174,.097*r,-r*1.081,.021,.017,.009,shade(c,1.453),6,4);
        },1,d*.631);
      }
      for(const d of sides){
        const hue=i%2?c:shade(c,1.148);
        m.ellipsoid(.023,d*.867*r,r*.501,.079,r*.242,r*.367,hue,8,5);
        if(!m.coarse)m.ellipsoid(-.034,d*.789*r,r*.654,.061,r*.203,r*.231,shade(hue,1.184),8,5);
      }
    },1,0,angle);
  }
}
function hand(m,p,s,d,tip){
  const {c,step,drive,prep}=p;
  const lead=d<0;
  const reach=lead?drive:drive*.312;
  const rest=s.eternal&&p.form?.lair?(lead?[-.279,.544,.314]:[.294,.58,.259]):
    s.eternal?(lead?[-.214,.363,.224]:[.124,.509,.301]):
    s.dawn?(lead?[.023,.448,.302]:[.303,.467,.304]):
    s.censer?[d*.173,.271,.363]:s.song?[d*.306,.367,.24]:
    s.mist?[d*.208,.424,.209]:s.zenith?[d*.23,.314,.263]:[d*.259,.411,.237];
  const x=rest[0]+d*(.024*step+.054*prep+(s.dawn&&lead?.091:.049)*reach);
  const y=rest[1]+.041*prep+.126*reach+(s.dawn?.041*p.beat:0);
  const z=rest[2]+(s.dawn&&!lead?.137*drive:.301*reach-.078*prep);
  const draw=chip=>{
    const elbow=[x+(s.dawn&&lead?.147:.079)*d,y+.079+.137*prep,z-.221];
    const wrist=[x+.036*d,y+.017,z-.089];
    m.curve([[tip[0],tip[1],tip[2],.074,c],
      [(elbow[0]+tip[0])*.5+d*.046,(tip[1]+elbow[1])*.5,tip[2]+.023+(s.dawn?.069:0),.091,c],
      [...elbow,.059,shade(c,.914)],[...wrist,.071,c],[x,y,z,.054,c]],9);
    for(let i=0;i<(s.dawn||s.eternal?3:2);i++){
      const [u,v,w]=elbow,k=s.night?pink:s.zenith?ice:i===1?cream:s.mane;
      vaneTip(m,[u,v-.04,w+.061],[u+d*.062,v+.044*(i-1),w-.057],
        [u+d*(.139-.017*i),v-.023+.083*i,w-.103-.02*i],[.011*d,.027,-.015],k,shade(k,.631));
    }
    if(s.song||s.censer||s.zenith)m.rod(...wrist,x,y,z-.038,.074,gold,9);
    pad(m,x,y,z,s.eternal?.074:.084,c,s.dawn?gold:cream,chip);
  };
  if(lead)joint(m,p,1,x,y,z+.091,.114,draw);
  else draw(false);
}
function bellFace(m,p,chip){
  m.group(0,.397,.287,0,()=>{
    m.lathe([[-.186,.186,.151,brass],[-.169,.21,.166,gold],[-.143,.193,.151,brass],
      [-.083,.172,.131,0x77427d],[.018,.156,.131,0x51204d],
      [.083,.124,.107,brass],[.111,.081,.068,gold],[.119,0,0]],14);
    loop(m,0,.137,0,.042,.053,.014,gold,11);
    loop(m,0,-.023,.132,.114,.114,.016,gold,16);
    if(chip)return;
    badge(m,0,-.014,.162,.101,gold,8);
    gem(m,0,-.019,.185,.044,pink);
    bead(m,0,-.199,0,.049,gold);
  },1,.207*p.beat,.513*p.drive+.114*p.beat);
}
function incense(m,p,chip){
  m.group(0,.133,.401,0,()=>{
    m.lathe([[-.111,.149,.149,brass],[-.09,.164,.164,gold],[-.076,.124,.127,0x8f3845],
      [.012,.186,.186,brass],[.033,.17,.17,gold],[.058,.197,.197,brass],[.079,.189,.189,gold],
      [.092,.147,.147,ink],[.079,0,0]],13);
    for(const d of sides)loop(m,d*.168,.017,0,.06,.041,.014,gold,12);
    if(chip)return;
    gem(m,0,.001,.18,.069,red);
    for(let i=-1;i<=1;i++){
      m.rod(i*.069,.078,.02,i*.084,.218,.016,.008,brass,6);
      bead(m,i*.084,.218,.016,.015,p.rage?red:gold);
      if(m.coarse&&i)continue;
      const h=.31+.04*Math.sin(p.t*3.47+i);
      m.curve([[i*.084,.226,.016,.006,cream],[i*.074+.024,h,.017,.014,cream],
        [i*.094-.041,h+.046,.032,.009,cream],[i*.094+.023,h+.126,-.003,.002,cream]],6);
    }
  });
}
function wish(m,p,s,chip){
  if(s.mist){
    if(chip)return;
    for(const d of sides){
      m.group(d*.16,.497+.021*p.beat,.367,0,()=>{
        scroll(m,0,0,0,d,.707,0xb49ae4,cream,.194*d);
        scroll(m,0,0,0,-d,.533,0xeaddfe,cream,-.037*d);
        m.ellipsoid(0,0,0,.107,.061,.062,0xf2dcff);
      });
    }
    return;
  }
  if(s.censer)return incense(m,p,chip);
  if(s.night)return bellFace(m,p,chip);
  if(chip)return;
  if(s.song){
    for(const d of sides){
      const x=.312*d;
      m.curve([[x,.369,.219,.013,gold],[x+.032*d,.263,.193,.012,gleam],
        [x+.044*d,.189,.233+.049*p.beat,.016,gold]],7);
      bead(m,x+.044*d,.196,.229+.049*p.beat,.029,gold);
      m.frustum(x+.044*d,.137,.232+.049*p.beat,.049,.017,.099,0xf29b32,9);
    }
    for(let i=-2;i<=2;i++){
      const n=.032*Math.sin(3.79*p.t+i);
      const y=.323+.041*i;
      m.curve([[-.289,y+.023,.284,.01,gold],[-.158,y+.019+n,.411,.009,gleam],
        [.142,.304-i*.027+n,.408,.009,gold],[.312,.346-i*.029,.313,.01,gold]],6);
      if(i%2===0)gem(m,i*.084,y+n,.427,.044,i?gold:cream);
    }
    return;
  }
  const x=s.dawn?.168:0;
  const y=.553+.041*p.beat+.045*p.prep;
  m.group(x,y,.361+.137*p.drive,0,()=>{
    const r=s.dawn?.129:.105+.01*p.beat;
    m.ellipsoid(0,0,0,r,r,r,s.dawn?gold:0xff8932,13,9);
    bead(m,-.036,.049,r*.838,.024,cream);
    if(s.dawn){
      m.group(0,0,0,0,()=>{
        for(let j=0;j<16;j++){
          const a=j*Math.PI/8,x=Math.sin(a),y=Math.cos(a),v=j%2?.154:.185;
          vaneTip(m,[x*.094,y*.094,-.046],[x*.131,y*.131,.003],
            [x*v+.016*y,y*v-.016*x,.024],[y*.023,-x*.023,0],gleam,0xf4741e);
        }
        loop(m,0,0,.021,.13,.13,.008,gleam,22);
      },1,-.139,p.t*.72);
      return;
    }
    for(let i=0;i<7;i++)m.group(0,0,0,.8976*i,()=>{
      flame(m,0,-.036,.077,.157+.039*Math.cos(i+p.t*4),i%2?gold:gleam,p.t+i);
    },1,.446);
  });
}

// The coil itself forms the body. The front paws attach to the moving neck
// and the tip is carried all the way around the back during a lunge.
export function coils(m,p,s,head) {
  const {drive}=p;
  const near=s.eternal?7:s.dawn?5:3,far=s.eternal?4:s.dawn?3:5;
  const {path,anchor}=backLine(p,head),tail=path[0];
  joint(m,p,0,anchor[0],anchor[1],anchor[2],anchor[3],chip=>scales(m,p,path,s,chip));
  const end=chip=>{
    if(chip)return;
    if(s.song&&!p.form?.lair)return brocade(m,p,tail);
    if(s.eternal||s.dawn||s.night){
      const [x,y,z]=tail;
      const d=s.eternal&&!p.form?.lair?-1:1,n=s.night?2:3;
      for(let j=-n;j<=n;j++){
        const u=j/n,h=Math.sin(u*1.266)*.113;
        const v=(.189-.045*u*u)*(s.night?.833:1);
        const rise=(s.dawn?.215:s.eternal?.126:.084)+h;
        const tone=s.night?(j%2?0x7d3d9b:0xab63c1):j%2?(s.eternal?0xf79d13:0xf1521b):gold;
        const mid=[x+d*v*.672,y+rise*.376,z-.053*u];
        const end=[x+d*v,y+rise,z+.046*Math.sin(p.t*4+u)-.115*u];
        vaneTip(m,[x,y,z],mid,end,[.017,.026,-.009],tone,s.night?pink:cream);
        m.curve([[x,y,z,.037,tone],[...mid,.023,tone],[...end,.001,gleam]],7);
      }
    }else for(let i=-1;i<=1;i++)plume(m,tail[0],tail[1]-.026,tail[2],.054,.181,i?s.mane:gold,i*.647,-.216,p.k);
    if(s.mist){
      for(const d of sides)m.curve([[...tail,.069,0xcdaede],[tail[0]+d*.136,tail[1]+.141,tail[2],.067,0xebd6ff],
        [tail[0]+d*.107,tail[1]+.229,tail[2]+.049,.038,0xa793e6],[tail[0]+d*.043,tail[1]+.186,tail[2]+.078,.006,cream]],8);
    }
    if(s.zenith)badge(m,tail[0],tail[1]+.111,tail[2]+.031,.113,gleam,5);
  };
  if(s.zenith)joint(m,p,2,tail[0],tail[1]+.083,tail[2],.108,end);
  else{
    end(false);
    const spot=s.night?[0,.396,.412]:s.censer?[0,.139,.526]:s.song?[0,.302,.421]:[s.dawn?.168:0,.555,.396+.137*drive];
    joint(m,p,2,...spot,.129,chip=>wish(m,p,s,chip));
  }
  for(const d of sides){
    const left=s.eternal&&p.form?.lair?d>0:d<0;
    hand(m,p,s,d,path.at(left?-near:-far));
  }
}
