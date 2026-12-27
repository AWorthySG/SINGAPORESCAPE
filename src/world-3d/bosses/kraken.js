import {joint,bead,gem,shade,loop,sides,gold,gleam,brass,pink,teal,cream,ice,red,amethyst} from './forms.js';
import {sculpture,coronet,gaze,blush,frown,ink,snow} from './finish.js';
const pigment=[pink,teal,amethyst,gold,ice,0xe86a42,0x304bbc,red];
function headdress(m,p,artist,emperor){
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

function arm(m,p,j,y,artist,emperor){
  const {t,drive,prep,c,k}=p;
  const a=(j+.5)*.785398,wave=Math.cos(t*(p.rage?5.81:3.47)+j);
  const lash=j===7,tool=j===0,sign=j>3?-1:1;
  const pull=lash?drive:.044*wave,lift=.048*wave+(lash?.227*prep+.084*drive:0);
  const to=.477+.261*pull,base=.166-y+.157,end=base+lift;
  m.group(.134*Math.sin(a),y-.157,.134*Math.cos(a),a,()=>{
    const curl=chip=>{
      const col=artist?pigment[j]:c;
      const liftArm=artist&&!tool&&!lash&&j%3!==0?.298:emperor&&j%2?.138:0;
      const path=[[0,.061,0,.134,c],[.012*sign,-.063,.117,.128,c],[.041*sign,base,.239,.109,c],
        [.088*sign,base+.019+lift*.519,chip?.26:to-.094,.088,c]];
      if(!chip){
        path.push([.119*sign,end+.124+liftArm*.51,to,.079,c],[.065*sign,end+.214+liftArm,to-.013,.073,col],
          [-.012*sign,end+.183+liftArm,to-.073,.047,col],[-.017*sign,end+.123+liftArm,to-.072,.021,col]);
        if(artist){
          bead(m,.068*sign,end+.217+liftArm,to-.013,.067,col);
          if(liftArm){
            m.curve([[.052*sign,end+.222+liftArm,to,.013,col],
              [.074*sign,end+.283+liftArm,to+.069,.027,col],[.15*sign,end+.316+liftArm,to+.08,.004,col]],7);
            bead(m,.153*sign,end+.337+liftArm,to+.096,.023,col);
          }
          if(lash&&drive>.39)bead(m,.054*sign,end+.239,to+.122*drive,.029,col);
        }
      }
      m.curve(path,10);
      if(chip)return;
      for(let i=2;i<7;i++){
        const [x,h,z,r]=path[i];
        const w=r*.372;
        const edge=i<4?-sign*r*.855:-sign*r*.364;
        const Z=i<4?z+.016:z+r*.861;
        m.ellipsoid(x+edge,h-.01,Z,w,w,w,emperor?0xc574ae:k,8,5);
        if(!m.coarse)m.ellipsoid(x+edge-.007*sign,h-.017,Z+w*.788,w*.581,w*.491,w*.301,shade(c,.697),7,4);
      }
    };
    if(lash)joint(m,p,1,-.059,end+.112,to,.121,curl);
    else curl(false);
  },1,tool?-.136:0,.062*wave);
}

function wheel(m,chip) {
  loop(m,0,0,.006,.172,.172,.028,brass,21);
  if(!chip){
    loop(m,0,0,.024,.166,.166,.017,gold,21);
    for(let i=0;i<8;i++)m.group(0,0,0,0,()=>{
      m.rod(0,.01,0,0,.222,0,.014,brass,6);
      m.ellipsoid(0,.216,0,.025,.041,.024,gold,8,6);
      bead(m,0,.165,.032,.014,gleam);
    },1,0,i*.7854);
  }
  m.frustum(0,0,.02,.046,.037,.037,brass,7);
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
    joint(m,p,0,0,.229,.083,.214,chip=>sculpture(m,key+'/head/'+c+'/'+chip,q=>{
      q.ellipsoid(0,0,0,.375,.358,.339,c,17,11);
      q.ellipsoid(0,-.161,.041,.349,.202,.293,shade(c,1.138),15,9);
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
      for(const d of sides){
        gaze(q,d*.151,.033,.309,.059,1.25,ink,.421);
        blush(q,d*.214,-.036,.275,.056,.588,emperor?0xd75b9f:0xff917f);
        for(let i=0;i<4;i++)q.ellipsoid(d*(.281+i*.021),.114-i*.033,.162-.024*i,.023-i*.002,.016,.015,k,7,4);
      }
      frown(q,0,-.062,.343,.093);
      if(!q.coarse)q.ellipsoid(-.182,.177,.238,.029,.022,.017,cream,9,6);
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
  }else m.group(0,.308+.027*beat,.481,0,()=>{
    joint(m,p,2,0,0,.031,.133,chip=>wheel(m,chip));
  },1,.038,.277*beat+1.206*drive);
}
