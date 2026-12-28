// The goblin has a body of his own. The other brutes are dressed upright
// figures. He crouches bare-chested behind a plank shield, so the shape of
// the muscle, ears and grin has to carry him instead of clothing.
import {finish,surface} from '../../preview-3d/surfaces.js';
import {sheet} from '../../preview-3d/modelling.js';
import {bead} from '../../preview-3d/models/figure.js';
import {iris,lock,shade,dark,sides} from './shapes.js';

const skin=0x8dbf2b,light=0xa9d43c,deep=0x5f8c1c,claw=0xf1e0a6;
const hide=0x6b3a20,belt=0x54301f,trim=0xa8683a,brass=0xd08b34;
const plank=[0xb0642f,0xc67a3c],stone=0xc3c0c8,flint=0x9a98a4,tuft=0x8a4a22;

// One closed strip for a hoop. Joined rods would cost four times as much.
function hoop(m,x,y,z,r,w,col,n){
  m.sweep(Array.from({length:n+1},(_,i)=>{
    const a=i/n*Math.PI*2;
    return [x+r*Math.sin(a),y+r*Math.cos(a),z,w,col];
  }),m.coarse?4:5);
}
function foot(m,d,x,h,z){
  m.group(x,h,z,d*.31,()=>{
    m.ellipsoid(0,.037,.021,.074,.047,.112,skin,12,7);
    if(!m.coarse)for(let i=-1;i<=1;i++){
      const u=i*.047;
      m.ellipsoid(u,.026,.119-.012*i*i,.031,.029,.052,light,7,4);
      if(!m.coarse)m.sweep([[u,.031,.153-.012*i*i,.017,claw],[u*1.07,.018,.194-.012*i*i,.002,claw]],5);
    }
  });
}
function leg(m,d,y,step){
  const lift=Math.max(0,d*step)*.105,z=d*step*.14;
  const x=d*.232,knee=[d*.243,.247+lift*.67,.137+z*.6];
  m.curve([[d*.089,y-.024,.006,.099,skin],[d*.186,(y+knee[1])*.52,.102+z*.31,.105,skin],
    [...knee,.069,light],[d*.228,.143+lift,.041+z,.068,skin],[x,.066+lift,.007+z,.043,skin]],11);
  if(!m.coarse)m.ellipsoid(knee[0],knee[1]+.006,knee[2]+.038,.042,.045,.036,light,9,6);
  foot(m,d,x,lift,z+.012);
  // Torn shorts end above the knee. The hem has a dark lining.
  surface(m,finish.leather,()=>{
    m.group(d*.142,y-.093,.056+z*.17,0,()=>{
      const n=m.coarse?10:16;
      sheet(m,(u,v)=>{
        const a=u*Math.PI*2,r=(m.coarse?.147:.114)+.022*(1-v);
        const rag=(1-v)*.031*Math.sin(u*Math.PI*12);
        return [Math.sin(a)*r,-.058+v*.145+rag,Math.cos(a)*r*1.02];
      },n,2,(u,v)=>v<.1?belt:hide);
    },1,-.29,-d*.27);
  });
}

function torso(m){
  m.lathe([[-.073,.119,.105,skin,0],[-.012,.126,.111,skin,.004],[.074,.147,.121,skin,.012],
    [.157,.184,.137,light,.021],[.226,.192,.134,skin,.021],[.281,.142,.107,skin,.015],
    [.327,.075,.069,skin,.02],[.351,0,0]],20,true,true);
  if(!m.coarse){
    for(const d of sides){
      m.group(d*.074,.189,.121,d*.367,()=>m.ellipsoid(0,0,0,.084,.061,.045,light,13,8),1,-.16,d*.13);
      for(let i=0;i<3;i++)
        m.ellipsoid(d*.036,.107-.054*i,.123-.012*i,.037,.026,.022,i?skin:light,7,4);
      m.sweep([[d*.022,.257,.142,.014,light],[d*.081,.284,.121,.017,light],[d*.151,.281,.063,.006,skin]],6);
    }
  }
  surface(m,finish.leather,()=>{
    m.lathe([[-.139,.121,.114,belt],[-.104,.147,.132,hide],[-.044,.146,.131,hide],[-.031,.136,.121,hide]],20,true);
    m.lathe([[-.064,.144,.131,belt],[-.059,.157,.143,trim],[-.021,.157,.143,belt],[-.015,.143,.13,belt]],20,true);
    // The bandolier crosses the spear shoulder and passes behind him.
    const strap=u=>{
      const a=u*Math.PI*2,s=Math.sin(a),c=Math.cos(a);
      const y=.126-.151*s,w=.153+.047*Math.min(1,Math.max(0,(y+.01)/.18));
      return [s*w,y,c*(.127+.028*Math.min(1,Math.max(0,(y+.01)/.18)))+.021];
    };
    sheet(m,(u,v)=>{
      const p=strap(u),q=Math.sin(v*Math.PI)*.011;
      return [p[0]*(1+q*3),p[1]+(v-.5)*.053,p[2]*(1+q*2)];
    },m.coarse?12:20,2,(u,v)=>v===.5?trim:belt);
  });
  if(!m.coarse)surface(m,finish.metal,()=>{
    for(const [x,y,z,r] of [[0,-.04,.151,.043],[.058,.081,.178,.029]]){
      m.group(x,y,z,x?.32:0,()=>{
        for(const d of sides){
          m.block(d*r*.83,0,0,r*.36,r*1.77,.017,brass,.006);
          m.block(0,d*r*.72,0,r*1.7,r*.36,.017,brass,.006);
        }
        m.block(0,0,.004,r*.27,r*1.4,.013,0xf0bd62,.004);
      },1,0,x?.69:0);
    }
  });
}

function shield(m){
  const r=.262,dome=.052;
  const at=(x,y)=>dome*(1-(x*x+y*y)/(r*r));
  surface(m,finish.wood,()=>{
    m.group(0,0,-.013,0,()=>m.frustum(0,0,0,r,r,.028,belt,m.coarse?12:24),1,1.571);
    const count=m.coarse?4:6;
    for(let i=0;i<count;i++){
      const w=2*r/count,a=-r+i*w;
      sheet(m,(u,v)=>{
        const x=a+w*(.02+.96*u),h=Math.sqrt(Math.max(0,r*r-x*x));
        const y=(2*v-1)*h;
        return [x,y,at(x,y)+.006*Math.sin(u*Math.PI)];
      },m.coarse?1:4,m.coarse?4:5,u=>u===0||u===1?belt:plank[i%2]);
    }
  });
  if(!m.coarse)surface(m,finish.leather,()=>{
    for(const d of sides)sheet(m,(u,v)=>{
      const x=(2*u-1)*.246,y=d*.112+(v-.5)*.044;
      return [x*(1-.09),y,at(x*.91,y)+.009+.006*Math.sin(v*Math.PI)];
    },8,2,(u,v)=>v===.5?0x74401f:belt);
  });
  surface(m,finish.metal,()=>{
    hoop(m,0,0,.004,r,.022,0xb67536,m.coarse?12:20);
    if(!m.coarse)hoop(m,0,0,.021,r*.985,.009,0xf0bd62,18);
    if(!m.coarse)for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      bead(m,Math.sin(a)*r,Math.cos(a)*r,.024,.014,0xffd98a);
    }
    m.group(0,0,dome,0,()=>m.lathe([[0,.091,.091,0x9d5c28],[.013,.092,.092,brass],
      [.031,.073,.073,0xf0bd62],[.034,.052,.052,brass]],m.coarse?10:20,true),1,1.571);
  });
  surface(m,finish.crystal,()=>{
    m.ellipsoid(0,0,dome+.031,.049,.057,.033,0x1fb79c,14,8);
    if(!m.coarse)m.ellipsoid(-.017,.022,dome+.057,.014,.011,.007,0xd6fff2,6,4);
  });
}

function spear(m){
  surface(m,finish.wood,()=>m.curve([[0,-.427,0,.021,0x6d3b1f],[.004,-.13,0,.025,0x8a4d27],
    [-.003,.18,0,.024,0x7a4322],[0,.419,0,.026,0x6d3b1f]],9));
  surface(m,finish.leather,()=>{
    if(m.coarse)return m.frustum(0,.369,0,.036,.036,.1,0x8d4d28,6);
    for(let i=0;i<4;i++)m.frustum(0,.329+.027*i,0,.036,.036,.021,i%2?0xc07a42:0x8d4d28,10);
  });
  // A split river stone: broad flat facets, a spine and swept shoulders.
  surface(m,finish.stone,()=>{
    const pts=[[-.097,.494],[-.119,.466],[-.026,.427],[.026,.427],[.119,.466],[.097,.494]];
    const tip=[0,.846,0];
    for(const d of m.coarse?[1]:sides){
      const spine=[[.013,.451,.045*d],[-.009,.571,.052*d],[.006,.703,.036*d]];
      const left=[[-.119,.466,0],[-.088,.605,0],[-.047,.739,0]],right=left.map(p=>[-p[0],p[1]+.008,0]);
      for(let i=0;i<2;i++){
        m.tri(left[i],spine[i],spine[i+1],i?stone:0xdad7dc);m.tri(left[i],spine[i+1],left[i+1],i?0xe5e2e5:stone);
        m.tri(right[i],spine[i+1],spine[i],i?flint:stone);m.tri(right[i],right[i+1],spine[i+1],i?stone:flint);
      }
      m.tri(left[2],spine[2],tip,0xeae7ea);m.tri(right[2],tip,spine[2],stone);
      m.tri(spine[0],left[0],[pts[2][0],pts[2][1],0],flint);
      m.tri(spine[0],[pts[3][0],pts[3][1],0],right[0],0x83818f);
      m.tri(spine[0],[pts[2][0],pts[2][1],0],[pts[3][0],pts[3][1],0],flint);
    }
  });
}

function arm(m,d,p){
  const {hit,step,windup,swing}=p,leading=d<0;
  const prep=windup?1:Math.max(0,1-Math.abs((swing||0)-.24)*4.11),draw=leading?hit:0;
  const hand=leading?[-.367+.092*draw,.071+.021*step+.074*draw+.063*prep,.141+.391*draw-.116*prep]:
    [.381,.039+.046*step+.031*prep,.167];
  const elbow=leading?[-.341,.103-.036*prep+.057*draw,-.014+.151*draw]:[.337,.094,.021];
  m.ellipsoid(d*.187,.236,.004,.091,.087,.088,light,14,8);
  m.curve([[d*.191,.228,.002,.071,skin],[d*.273,.169+.021*draw,-.004+.054*draw,.075,skin],
    [...elbow,.052,light],[(elbow[0]*.52+hand[0]*.48),(elbow[1]*.55+hand[1]*.45),
      elbow[2]*.52+hand[2]*.48,.066,skin],[...hand,.041,skin]],11);
  m.group(...hand,0,()=>{
    m.ellipsoid(0,0,0,.064,.066,.063,skin,12,7);
    if(!m.coarse&&leading){
      for(let i=0;i<4;i++)m.ellipsoid(.008,.043-.029*i,.052,.047,.018,.029,light,6,4);
      m.sweep([[.056,-.012,.017,.022,skin],[.036,.021,.064,.021,light],[.004,.034,.071,.012,light]],6);
    }
  });
  if(leading)m.group(hand[0],hand[1],hand[2]+.012,-.09,()=>spear(m),1,.09+1.44*draw-.36*prep,.11*(1-draw));
  else m.group(hand[0]+.037,hand[1]-.014,hand[2]+.067,.71,()=>shield(m),.94);
}

function ear(m,d){
  m.group(d*.189,.021,-.027,d*.34,()=>{
    m.lathe([[-.041,.031,.028,skin],[.021,.074,.037,skin],[.091,.091,.033,light],
      [.173,.069,.026,skin],[.257,.034,.017,skin],[.331,0,0,deep]],m.coarse?8:16,true,true);
    m.group(0,.012,.019,0,()=>m.lathe([[-.014,.021,.012,0xb04a45],[.031,.051,.021,0xd97866],
      [.088,.062,.02,0xf09a80],[.157,.043,.014,0xe08069],[.229,.014,.007,0xc05c50],[.262,0,0]],m.coarse?7:14,true,true));
    if(d>0&&!m.coarse)surface(m,finish.metal,()=>hoop(m,-.061,.079,.027,.022,.007,brass,10));
  },1,-.13,-d*1.16);
}
function head(m){
  m.lathe([[-.201,0,0,skin,.087],[-.187,.056,.049,skin,.089],[-.143,.119,.108,skin,.066],
    [-.081,.166,.149,skin,.041],[-.012,.204,.178,skin,.021],[.061,.213,.187,light,.007],
    [.127,.189,.173,light,-.006],[.183,.117,.112,skin,-.014],[.207,0,0,skin,-.017]],24,true,true);
  for(const d of sides){
    ear(m,d);
    m.ellipsoid(d*.121,-.036,.139,.061,.047,.046,light,12,7);
    // Slanted amber eyes sit under the brow, never on top of it.
    m.group(d*.083,.027,.197,d*.31,()=>{
      surface(m,finish.wet,()=>m.ellipsoid(0,0,-.004,.061,.05,.031,0xfff3cf,13,8));
      iris(m,-d*.007,-.002,.017,.034,0xe0891c,0xfffef0,.43);
      // The street model has no modelled iris, so give it a plain pupil.
      if(m.coarse)m.ellipsoid(-d*.007,-.004,.047,.017,.021,.009,dark,6,4);
    },1,0,d*.33);
    // At street distance a rounded ridge would shade the whole eye.
    if(!m.coarse)m.curve([[d*.017,.039,.196,.021,skin],[d*.057,.071,.203,.024,light],
      [d*.119,.099,.179,.026,light],[d*.169,.111,.119,.011,skin]],8);
    m.curve([[d*.021,.059,.226,.007,dark],[d*.057,.095,.223,.012,dark],
      [d*.113,.127,.196,.013,dark],[d*.158,.141,.145,.003,dark]],7);
  }
  // Long bridge, round bulb and flared nostrils.
  m.curve([[0,.053,.183,.024,skin],[0,.006,.219,.026,light],[0,-.041,.253,.034,light],[0,-.067,.247,.021,skin]],10);
  for(const d of sides){
    m.ellipsoid(d*.029,-.054,.231,.022,.019,.023,skin,9,6);
    if(!m.coarse)m.ellipsoid(d*.024,-.066,.249,.009,.006,.007,0x3d5414,6,4);
  }
  // One wide crooked grin: gum line, separate teeth and a pulled-up corner.
  const mouth=(u,v)=>{
    const x=(u-.44)*.241,s=Math.abs(2*u-1),rise=.047*s*s+.019*u;
    const open=.049*Math.sqrt(Math.max(0,1-s**2.4));
    return [x,-.119+rise-v*open,.193-2.9*x*x+.004-.014*v];
  };
  surface(m,finish.wet,()=>sheet(m,mouth,m.coarse?6:14,m.coarse?1:2,
    // A pale gum line stands in for the separate teeth further away.
    m.coarse?(u,v)=>v?0x4a1420:0xfff6d8:0x4a1420,true));
  if(!m.coarse)surface(m,finish.horn,()=>{
    for(let i=0;i<8;i++){
      const u=.13+i*.106,[x,y,z]=mouth(u,.06),long=i===1||i===6;
      const h=.024+(long?.017:0)-.0016*Math.abs(i-3.5);
      m.group(x,y+.003,z+.004,-(u-.44)*1.2,()=>m.lathe([[-h,long?.002:.007,.004,claw],
        [-h*.6,.011,.007,0xfff6d8],[0,.0125,.007,0xfff6d8]],7,true));
    }
  });
  m.curve([[...mouth(0,0),.004,deep],[...mouth(.25,0),.01,deep],[...mouth(.5,0),.009,deep],
    [...mouth(.75,0),.01,deep],[...mouth(1,0),.004,deep]],7);
  m.curve([[...mouth(.08,1),.004,deep],[...mouth(.3,1.12),.013,light],[...mouth(.5,1.14),.015,light],
    [...mouth(.7,1.12),.013,light],[...mouth(.92,1),.004,deep]],7);
  surface(m,finish.hair,()=>{
    const hairs=[[-.021,.187,.083,-.121,.081,.079,.027],[.019,.197,.061,.031,.177,.053,.027],
      [-.013,.201,.021,-.053,.217,-.031,.031],[.036,.193,-.004,.137,.121,-.041,.026],
      [-.051,.187,-.007,-.157,.063,-.043,.025],[.004,.192,-.047,.041,.171,-.119,.029],
      [.047,.187,.049,.119,.061,.057,.022],[-.031,.187,-.061,-.081,.097,-.137,.027]];
    for(const h of m.coarse?hairs.slice(0,4):hairs.slice(0,6))lock(m,...h,tuft,0xb86d34);
  });
}

export function goblin(m,p){
  const {step,hit,t}=p,y=.407+.031*Math.abs(step)+.012*Math.sin(t*4)-.027*hit;
  surface(m,finish.skin,()=>{
    for(const d of sides)leg(m,d,y,step);
    m.group(0,y,.067*hit,0,()=>{
      torso(m);
      for(const d of sides)arm(m,d,p);
      m.group(0,.418-.041*hit,.093+.071*hit,-.09,()=>head(m),1.13,-.09+.11*hit,.041*step+.04);
    },1,.11+.13*hit);
  });
}
