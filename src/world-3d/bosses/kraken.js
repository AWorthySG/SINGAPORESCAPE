import {wreck} from './fieldCrowns.js';
import {surface,finish} from '../../preview-3d/surfaces.js';
import {seaArms} from './saltwater.js';
import {finsOfTheDeep} from './reefcourt.js';
import {joint,bead,gem,shade,loop,sides,gold,gleam,brass,pink,teal,cream,ice,red,amethyst} from './forms.js';
import {sculpture,coronet,gaze,blush,frown,ink,snow} from './finish.js';
const pigment=[pink,teal,amethyst,gold,ice,0xe86a42,0x304bbc,red];
function headdress(m,p,artist,emperor){
  if(p.form?.lair&&p.key==='sentosa_kraken')return wreck(m);
  if(artist) {
    m.group(-.034,0,.017,.02,()=>{
      m.ellipsoid(0,.041,.003,.314,.117,.289,0x332766,14,9);
      m.frustum(0,-.008,0,.284,.282,.058,0x2b1b42,15);
      bead(m,0,.163,.04,.043,red);
      for(let i=0;i<7;i++){
        const a=i*1.795;
        m.ellipsoid(.302*Math.sin(a),.026+.014*Math.sin(a*2),.277*Math.cos(a),.041,.03,.034,pigment[i],8,6);
      }
    },1,0,.26);
  }else if(emperor){
    m.lathe([[-.117,.336,.303,ink],[-.093,.343,.314,gold],[-.075,.342,.312,brass],[-.053,.332,.307,0x341b53],
      [.017,.311,.277,gold],[.032,.314,.274,0x522572],[.113,.227,.209,0x613987],[.172,0,0]],16,true);
    m.block(0,.15,-.017,.642,.051,.519,0x542561,.019);
    m.block(0,.172,-.017,.667,.018,.542,gold,.009);
    for(let i=0;i<8;i++){
      const a=(i+.5)*.7854;
      const x=.328*Math.sign(Math.sin(a))*Math.pow(Math.abs(Math.sin(a)),.588);
      const z=.276*Math.sign(Math.cos(a))*Math.pow(Math.abs(Math.cos(a)),.588)-.017;
      if(Math.abs(x)<.188&&z>0)continue;
      m.rod(x,.172,z,x,-.052,z,.009,brass,5);
      for(let j=0;j<4;j++)bead(m,x,.132-j*.064,z,.022,j%2?gold:0xf58e1d);
    }
    for(const d of sides) {
      m.curve([[.056*d,-.029,.279,.024,gold],[.193*d,.074,.237,.023,brass],
        [.196*d,.158,.212,.027,gold],[.122*d,.241,.191,.023,gold],[.061*d,.228,.169,.002,gleam]],7);
      m.frustum(.168*d,.202,.183,.044,.013,.08,gold,6);
    }
    gem(m,0,-.018,.317,.101,0xc25bfe);
    m.ellipsoid(0,.199,.079,.121,.069,.128,gold,11,7);
    gem(m,0,.202,.188,.069,red);
  }else coronet(m,.19,red);
}

// The suction disc faces the underside of the arm. Project its direction
// onto the moving cross section, so the rim follows the curve in a lash.
function disc(m,path,i,side,emperor,c,k){
  const a=path[i-1],b=path[i+1],[x,y,z,r]=path[i];
  const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
  const nx=side,ny=i<4?-1.32:-.33,nz=i<4?.265:1.61;
  const t=(dx*nx+dy*ny+dz*nz)/(dx*dx+dy*dy+dz*dz||1);
  const u=nx-dx*t,v=ny-dy*t,w=nz-dz*t,len=Math.hypot(u,v,w)||1;
  const arm=r*.85/len,rim=emperor?0xde95b9:shade(k,1.14);
  const h=shade(c,.56);
  m.group(x+u*arm,y+v*arm,z+w*arm,Math.atan2(u,w),()=>{
    m.lathe(m.coarse?[[0,.69,.64,k],[.64,1,1,rim],[.71,.6,.61,h],[.68,0,0,h]]:
      [[0,.64,.61,k],[.39,.84,.8,k],[.66,1,.96,rim],[.76,.87,.85,rim],
        [.74,.59,.56,shade(k,.81)],[.5,.43,.4,h],[.45,0,0,h]],m.coarse?6:8,true);
  },r*(i>4?.443:.383),Math.acos(Math.min(1,Math.max(-1,v/len))));
}
// Pale skin runs under the rows of suckers. Use the normals in the arm's
// own frame so it follows the curl, independent of the camera and facing.
function armSkin(m,path,sides,colour){
  const start=m.count;
  m.curve(path,sides);
  if(m.coarse)return;
  const a=m.mat,data=m.data,light=m.paint?.(colour)?.mid??colour;
  const r=(light>>16)/255,g=(light>>8&255)/255,b=(light&255)/255;
  const inv=1/(a[3]*a[3]+a[4]*a[4]+a[5]*a[5]||1);
  const x=-a[3]*inv,y=-a[4]*inv,z=-a[5]*inv;
  for(let i=start*9;i<m.count*9;i+=9){
    const down=data[i+3]*x+data[i+4]*y+data[i+5]*z;
    if(down<.204)continue;
    const t=Math.min(.72,(down-.204)*.96);
    data[i+6]+=(r-data[i+6])*t;
    data[i+7]+=(g-data[i+7])*t;
    data[i+8]+=(b-data[i+8])*t;
  }
}

// Groups of pigment cells lie flush with the mantle. The lobes of all
// three octopuses use the same ring sampler, including the swept beret.
function mantleSpots(m,rows,c,k){
  const rim=shade(c,.747),freckle=shade(k,1.176);
  const mark=(a,y,r,col)=>{
    let j=1;
    while(j<rows.length-1&&rows[j][0]<y)j++;
    const lo=rows[j-1],hi=rows[j],t=(y-lo[0])/(hi[0]-lo[0]);
    const value=i=>(lo[i]||0)*(1-t)+(hi[i]||0)*t;
    const x=value(1)*Math.sin(a)+value(6),z=value(2)*Math.cos(a)+value(4);
    m.group(x,y,z,a,()=>m.ellipsoid(0,0,0,r,r*.841,.004+r*.092,col,7,4),1,-.13-y*1.72,a*.73);
  };
  for(const d of sides){
    for(let j=0;j<5;j++){
      const a=d*(1.183+j*.408),y=.089-.011*j+.047*Math.sin(j*2.017+d*.246);
      const r=.022+.006*Math.sin(3.983*j);
      mark(a,y,r,rim);
      mark(a+.077*d,y-.036,r*.58,freckle);
      mark(a-.063*d,y-.03,r*.439,k);
      if(j>0)mark(a-.097*d,y+.041,r*.729,shade(c,.879));
    }
    for(let i=0;i<6;i++)mark(d*(1.612+.249*i),-.123+.053*Math.cos(i*2.3),.01+.006*(i%2),k);
  }
}
function arm(m,p,j,y,artist,emperor){
  const {t,drive,prep,c,k}=p;
  const a=(j+.5)*.785398,wave=Math.cos(t*(p.rage?5.81:3.47)+j);
  const lash=j===7,tool=j===0,sign=j>3?-1:1;
  if(tool&&!artist&&!emperor)return grip(m,p,y);
  const pull=lash?drive:.044*wave,lift=.048*wave+(lash?.227*prep+.084*drive:0);
  const to=(artist?.553:emperor?.49:.521)+(p.form?.lair?.046:0)+.261*pull,base=.166-y+.157,end=base+lift;
  m.group(.134*Math.sin(a),y-.157,.134*Math.cos(a),a,()=>{
    const curl=chip=>{
      const col=artist?pigment[j]:shade(c,1.154);
      const liftArm=p.form?.lair?(artist&&!tool&&!lash&&j%3!==0?.298:emperor&&j%2?.138:0):
        lash||tool?0:artist?(j===2||j===5?.164:.487):
        emperor?(j===1||j===6?.407:.07):j===2||j===5?.294:.031;
      const path=[[0,.061,0,.134,shade(c,.79)],[.012*sign,-.063,.117,.121,shade(c,.934)],[.041*sign,base,.239,.097,c],
        [.088*sign,base+.019+lift*.519,chip?.26:to-.099,chip?.058:.079,c]];
      if(!chip){
        path.push([.119*sign,end+.124+liftArm*.47,to,.067,c],[.076*sign,end+.242+liftArm,to-.013,.052,col],
          [-.017*sign,end+.208+liftArm,to-.073,.035,col],[-.031*sign,end+.135+liftArm,to-.079,.02,col],
          [.021*sign,end+.128+liftArm,to-.051,.004,col]);
        if(liftArm>.381){
          // Long mantle arms narrow into a whorl behind the head. The
          // artist carries the paint into the stroke, the emperor coils in.
          for(let i=4;i<path.length;i++){
            path[i][0]+=sign*(i-4)*(artist?.019:.039);
            path[i][2]+=artist?.086:-.019;
          }
        }
        if(artist){
          bead(m,path[5][0],end+.243+liftArm,path[5][2],.048,col);
          if(liftArm){
            const [x,h,z]=path[5];
            m.curve([[x,h,z,.013,col],[x+.051*sign,h+.054,z+.069,.027,col],[x+.086*sign,h+.096,z+.082,.004,col]],7);
            bead(m,x+.111*sign,h+.122,z+.087,.023,col);
          }
          if(lash&&drive>.39)bead(m,.054*sign,end+.239,to+.122*drive,.029,col);
        }
      }
      armSkin(m,path,10,k);
      if(chip)return;
      for(let i=m.coarse===2?3:2;i<(m.coarse?6:7);i++){
        disc(m,path,i,-sign,emperor,c,k);
        if(!m.coarse&&i<6)disc(m,path,i,sign,emperor,c,k);
      }
    };
    if(lash)joint(m,p,1,-.059,end+.112,to,.121,curl);
    else curl(false);
  },1,tool?-.136:0,.062*wave);
}

function helmPose(p){
  return [.308+.027*p.beat,.277*p.beat+1.206*p.drive];
}

// Keep one arm hooked over the moving rim. Its root follows the mantle,
// the middle flexes with the reach and the opposite arm stays free to lash.
function grip(m,p,y){
  const [height,angle]=helmPose(p),{c,k}=p;
  const ca=Math.cos(angle),sa=Math.sin(angle),tilt=.038;
  const hook=(radius,tangent,z,r,colour)=>{
    const h=radius*sa+tangent*ca;
    return [radius*ca-tangent*sa,height+h*Math.cos(tilt)-z*Math.sin(tilt),
      .481+z*Math.cos(tilt)+h*Math.sin(tilt),r,colour];
  };
  const path=[[.068,y-.124,.138,.131,c],[.137,y-.27,.237,.116,c],
    [.229,.144+.067*p.drive,.311,.093,c],hook(.264,-.088,-.058,.078,c),
    hook(.249,.009,.015,.063,c),hook(.185,.032,.066,.046,c),
    hook(.134,.019,.055,.036,c),hook(.111,.003,.008,.022,k),hook(.128,-.009,-.022,.005,k)];
  armSkin(m,path,11,k);
  if(m.coarse===2)return;
  for(let i=2;i<6;i++)disc(m,path,i,1,false,c,k);
}
function wheel(m,chip) {
  surface(m,finish.wood,()=>loop(m,0,0,.006,.172,.172,.028,0x793619,29));
  if(!chip){
    loop(m,0,0,.024,.166,.166,.014,gold,27);
    if(!m.coarse)loop(m,0,0,.024,.188,.188,.007,gleam,27);
    for(let i=0;i<8;i++)m.group(0,0,0,0,()=>{
      surface(m,finish.wood,()=>m.lathe([[.029,.019,.019,brass],[.066,.015,.015,brass],
        [.079,.019,.019,gold],[.133,.011,.011,brass],[.181,.018,.018,brass],
        [.201,.013,.013,gold],[.223,.019,.019,0xbb6525],[.248,.012,.012,gold],[.253,0,0,gleam]],7,true));
      bead(m,0,.165,.032,.014,gleam);
    },1,0,i*.7854);
  }
  m.group(0,0,.013,0,()=>m.frustum(0,0,0,.056,.062,.049,brass,12),1,1.571);
  gem(m,0,0,.028,.064,chip?ink:gold);
}
function brush(m,chip,artist){
  m.rod(0,-.199,0,0,.378,0,.026,brass,10);
  for(const i of [0,.299,.364,-.19])m.frustum(0,i,0,.031,.031,.032,gold,8);
  if(chip)return;
  m.frustum(0,.383,0,.039,.056,.079,gold,10);
  m.lathe([[.411,.058,.059,cream],[.477,.079,.082,artist?0xff857d:0xd7c6fa],
    [.522,.071,.069,artist?red:0x83509e],[.571,.04,.038,artist?pink:ink,.018,0,.019],
    [.631,0,0,ink,.031,0,.054]],10,true);
  m.curve([[-.021,.491,.079,.002,snow],[-.007,.526,.067,.008,cream],[.021,.583,.049,.001,snow]],6);
}
export function tentacles(m,p) {
  const {key,c,k,beat,drive,prep}=p;
  const emperor=key==='ink_emperor',artist=key==='my_mural_kraken';
  const y=.598+beat*.038-.073*drive+.043*prep;
  m.group(0,y,-.023+.061*drive,.111*beat,()=>{
    finsOfTheDeep(m,p);
    seaArms(m,p);
    joint(m,p,0,0,.229,.083,.214,chip=>sculpture(m,(p.form?.id??key)+'/head/'+c+'/'+chip,q=>{
      const dark=shade(c,.69),light=shade(c,1.138);
      // A flared skirt runs into the face. The mantle gathers toward
      // the crown, with a swept-back lobe under the painter's beret.
      const mantle=[[-.396,0,0,dark],[-.32,.217,.24,dark],[-.278,.328,.307,c,.013],
        [-.244,.343,.313,light,.017,.026],[-.221,.309,.292,c,.015,.023],
        [-.164,.302,.306,c,.017,.014],[-.086,.363,.335,c,.011],
        [-.014,.383,.346,c],[.073,.369,.336,light],[.155,.326,.315,c,-.017,.026],
        [.237,emperor?.318:.263,.272,c,-.046,.054,artist?-.027:0],
        [.313,artist?.139:.197,.183,dark,-.066,.022,artist?-.063:0],
        [.365,0,0,dark,-.093]];
      q.lathe(mantle,20,true,true);
      for(const d of sides){
        q.curve([[d*.292,-.143,.11,.005,dark],[d*.351,-.078,.084,.028,light],
          [d*.377,-.011,.039,.025,c],[d*.353,.074,-.057,.015,dark],[d*.285,.121,-.151,.002,dark]],7);
        q.curve([[d*.036,.074,.341,.007,dark],[d*.141,.102,.309,.022,c],
          [d*.211,.135,.243,.019,light],[d*.267,.162,.165,.002,c]],7);
      }
      if(artist&&!chip)for(const d of sides){
        q.curve([[.284*d,-.058,.124,.013,brass],[.22*d,-.146,.284,.018,gold],
          [.043*d,-.206,.34,.016,brass]],6);
        q.group(d*.213,-.223,.372,0,()=>{
          q.frustum(0,0,0,.064,.077,.111,brass,10);
          q.frustum(0,.01,0,.066,.076,.073,d<0?red:teal,10);
          q.frustum(0,.059,0,.077,.074,.014,gold,11);
          q.ellipsoid(0,.061,0,.062,.014,.063,d<0?pink:ice,9,5);
        });
      }
      if(!chip)q.group(0,.286,-.019,0,()=>headdress(q,p,artist,emperor));
      if(!q.coarse)mantleSpots(q,mantle,c,k);
      for(const d of sides){
        gaze(q,d*.151,.033,.309,.059,1.25,ink,.421);
        blush(q,d*.214,-.036,.275,.056,.588,emperor?0xd75b9f:0xff917f);
        for(let i=0;i<4;i++)q.ellipsoid(d*(.281+i*.021),.114-i*.033,.162-.024*i,.023-i*.002,.016,.015,k,7,4);
      }
      frown(q,0,-.062,.343,.093);
      if(!q.coarse)for(const d of sides)for(let j=0;j<4;j++){
        const a=(.714+.171*j)*d;
        q.ellipsoid(Math.sin(a)*.321,.158-.017*j,Math.cos(a)*.312-.018,.012+.002*j,.009,.013,k,6,4);
      }
    }));
  },1,drive*.232-.119*prep);
  for(let j=0;j<8;j++)arm(m,p,j,y,artist,emperor);
  if(emperor||artist){
    if(emperor){
      joint(m,p,2,0,.181,.45,.137,chip=>{
      m.lathe([[.033,.115,.115,ink,.399],[.182,.092,.092,0x654284,.399],[.21,.102,.102,gold,.399],
        [.238,.102,.102,ink,.399],[.239,0,0,ink,.399]],11);
      if(!chip)gem(m,0,.149,.496,.052,amethyst);
      });
    }
    m.group(.243,.349+.11*prep,.416-.19*prep+.13*drive,0,()=>{
      if(emperor)brush(m,p.spent,false);
      else joint(m,p,2,0,.392,0,.13,chip=>brush(m,chip,true));
    },1,.192+drive*1.016-.551*prep,-.623+.076*beat);
  }else{
    const [height,angle]=helmPose(p);
    m.group(0,height,.481,0,()=>{
      joint(m,p,2,0,0,.031,.133,chip=>sculpture(m,'wheel/'+chip,
        q=>surface(q,finish.metal,()=>wheel(q,chip))));
    },1,.038,angle);
  }
}
