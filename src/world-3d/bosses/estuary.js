// The mud vent, garland and claw plates are separate pieces of anatomy.
// Keep each one on its own moving joint when the shell is damaged.
import {joint,sides,gold,gleam,brass,bead,cream,dark} from './forms.js';
import {sculpture,ink} from './finish.js';

const wet=0x7e462f,clay=0xb87a4b,silt=0xdaaa75,shoot=0x82b529;
function mudCap(m,x,y,z,r,turn){
  m.group(x,y,z,turn,()=>{
    m.ellipsoid(0,0,0,.096,.037,.081,clay,11,6);
    for(let i=0;i<5;i++){
      const a=1.257*i,h=i===0?.089:i%2?.044:.067;
      m.group(0,0,0,a,()=>{
        m.curve([[0,.004,.028,.032,silt],[.013,-.007,.073,.033,clay],
          [.022,-h*.69,.086,.022,clay],[.012,-h,.085,.014,wet]],7);
        m.ellipsoid(.012,-h,.085,.019,.019,.018,clay,7,4);
      });
    }
    if(!m.coarse)m.ellipsoid(-.034,.026,.038,.029,.009,.012,cream,7,4);
  },r,.313);
}
function sprig(m,x,y,z,r){
  m.group(x,y,z,0,()=>{
    for(const d of sides)m.curve([[0,-.02,0,.01,0x5f7e21],[.044*d,.042,0,.035,shoot],
      [.088*d,.065,.006,.031,0xaccf34],[d*.132,.077,.011,.001,shoot]],7);
    m.curve([[0,0,0,.007,0x506d29],[0,.069,.01,.027,shoot],[-.017,.128,.022,.001,0xe3e860]],7);
  },r);
}
function plume(m){
  m.group(-.111,.271,-.053,0,()=>{
    m.curve([[0,-.061,0,.018,wet],[0,.04,0,.022,cream],
      [-.019,.154,.009,.051,0xf7e6c3],[-.018,.212,.014,.043,cream],
      [0,.297,.009,.001,gleam]],9);
    for(const d of sides)for(let i=0;i<4;i++){
      const y=.049+.038*i;
      m.curve([[-.012,y,.008,.012,clay],[-.011+.031*d,y+.041,.01,.024,cream],
        [-.015+d*(.08-i*.007),y+.094,.014,.002,gleam]],6);
    }
    m.curve([[0,.009,.018,.006,wet],[-.016,.128,.062,.007,silt],
      [-.018,.201,.057,.005,silt],[0,.293,.012,.001,cream]],5);
  },1,-.22,.819);
}
export function mangrove(m){
  plume(m);
  for(const d of sides){
    mudCap(m,.19*d,.193,.106,1.18,d*.59);
    sprig(m,.154*d,.247,.062,.792);
    for(let j=0;j<3;j++) {
      m.curve([[.022*d,.211,-.162,.014,0xde7826],[d*(.174+.027*j),.192-j*.027,-.217,.021,0xe6902b],
        [d*(.222+.041*j),.081-.024*j,-.206,.021,0xe8993d],
        [d*(.281+.028*j),.062-.047*j,-.145,.004,wet]],6);
    }
  }
  for(let i=0;i<5;i++)bead(m,(i-2)*.051,.219-.008*Math.abs(2-i),.178-.003*i,.031,shoot);
  sprig(m,.217,.386,-.571,.911);
}
function fumarole(m,hurt){
  m.lathe([[-.09,0,0,wet],[-.064,.138,.118,wet],[.011,.107,.097,clay],
    [.048,.086,.081,silt],[.049,.059,.055,wet],[.022,.052,.046,dark],[.01,0,0]],11);
  if(hurt)return;
  for(let i=0;i<5;i++){
    const a=i*1.257;
    m.group(0,0,0,a,()=>{
      m.curve([[0,.031,.076,.029,silt],[-.018,-.023,.118,.022,clay],
        [-.036,-.074,.117,.026,wet],[-.012,-.116,.136,.006,clay]],7);
    });
  }
}
export function mudVent(m,p,y){
  joint(m,p,2,.185,y+.288,-.563,.132,hurt=>{
    m.group(.185,y+.288,-.563,0,()=>{
      sculpture(m,'bakau/fumarole/'+hurt,q=>fumarole(q,hurt));
      if(hurt)return;
      for(let j=0;j<4;j++){
        const u=(p.t*1.35+.25*j)%1,r=.038*(1-u);
        m.ellipsoid(.053*Math.sin(j*3+u*5),.061+.177*u,.048*u,r,r,r,cream,7,5);
      }
    });
  });
  // Wet earth wells up under the tail. Leave the moving feet unobscured.
  m.group(0,.016,-.162,0,()=>{
    sculpture(m,'bakau/earth',q=>{
      q.ellipsoid(.032,0,0,.343,.087,.37,wet,13,6);
      for(let j=0;j<8;j++){
        const r=.077+.013*(j%3),a=.7854*j;
        q.ellipsoid(.021+.23*Math.sin(a),.043,.239*Math.cos(a),r,.063,r,j%2?clay:wet,8,5);
      }
    });
  });
}
export function spottedClaw(m,d,chip){
  if(!chip)m.group(.061*d,.081,-.079,0,()=>mudCap(m,0,0,0,.994,d*.17),1,-1.341);
  for(let j=0;j<3;j++){
    const y=.047-j*.037,x=d*(j%2?.096:.051);
    m.ellipsoid(x,y,.102-(j%2)*.017,.016,.021,.014,j%2?silt:clay,7,4);
  }
}

export function proa(m,worn){
  m.group(0,.221,.253,0,()=>{
    for(const d of sides){
      m.curve([[0,-.02,.063,.054,wet],[.114*d,.004,.044,.041,clay],
        [.193*d,.063,.021,.009,wet]],9);
      m.curve([[0,.011,.088,.021,brass],[.115*d,.033,.067,.017,gold],
        [.201*d,.084,.026,.002,ink]],7);
      m.curve([[.089*d,.009,-.042,.014,wet],[.192*d,.029,-.113,.012,brass],
        [.292*d,.01,-.221,.008,gold]],7);
    }
    if(worn)return;
    m.rod(0,-.021,.018,0,.257,.018,.013,brass,8);
    bead(m,0,.254,.018,.015,gold);
    for(const d of sides){
      const c=d===1?0xdb282f:cream;
      const h=d===1?.217:.243,w=d===1?.119:.162;
      for(let i=0;i<5;i++){
        const t=i/5,s=(i+1)/5;
        const corner=(u,v)=>[d*(.012+(1-u*u)*(1+.079*u)*w*v),.053+(h-.053)*u,
          .01+.043*Math.sin(v*3.14)*(1-u)];
        for(let j=0;j<4;j++){
          const v=j/4,b=v+.25;
          m.quad(corner(t,v),corner(t,b),corner(s,b),corner(s,v),c);
        }
      }
    }
  },1,-.094);
}
export function circlet(m,s){
  const c=s.coral?gold:0x159795;
  for(const d of sides){
    if(!s.coral){
      m.curve([[d*.017,.146,.376,.021,brass],[d*.071,.174,.363,.039,gold],
        [d*.139,.245,.334,.019,brass],[d*.203,.274,.295,.002,gold]],7);
      bead(m,d*.087,.22,.361,.023,gold);
    }
    m.ellipsoid(d*.141,.142,.32,.091,.099,.047,brass,10,6);
    m.ellipsoid(d*.141,.14,.341,.079,.077,.049,c,11,6);
    if(!m.coarse){
      m.ellipsoid(d*.14,.135,.381,.059,.053,.017,s.coral?0xffbe29:0x49efe4,9,5);
      for(let j=0;j<2;j++)bead(m,d*(.115-.058*j),.006+.029*j,.374,.017,0xf18954);
    }
  }
  m.curve([[-.046,-.027,.385,.01,ink],[-.029,-.042,.386,.011,ink],
    [0,-.047,.384,.012,ink],[.029,-.042,.386,.011,ink],[.046,-.027,.385,.01,ink]],8);
}
