import { churchDetails,fortDetails } from './crafts.js';
import { courses, facing, mix, windowLight } from '../../preview-3d/carpentry.js';
import { finish as F, surface } from '../../preview-3d/surfaces.js';
import { sides, cream, white, plaster, sand, clay, brick, red, teak, gold, brass, sea, jade, wood, stone, glass, navy,
  indigo, paver, slate, ink, corners, base, stairs, roof, templeRoof, pillar, archWindow, panes,
  dome, dial, lantern, badge, bead, plank } from './masonry.js';

function minaret(m,x,z,s,lod) {
  m.group(x,.129,z,0,()=>{
    courses(m,0,0,[[0,.622,.627,.084,stone],[.119,.597,.609,.081,cream],
      [.183,.513,.532,.062,white],[1.503,.486,.504,.045,white],
      [1.556,.559,.568,.047,plaster],[1.661,.59,.6,.04,cream]],2);
    if(!lod)for(let i=0;i<4;i++)m.group(0,0,0,i*Math.PI/2,()=>{
      archWindow(m,0,.692,.267,.172,.656,glass,cream,false,true);
      for(const d of sides)m.box(d*.188,.838,.263,.04,1.312,.046,cream);
      m.box(0,.579,.278,.36,.061,.066,plaster);
    });
    for(let j=0;j<2;j++){
      const y=1.698+.624*j;
      m.box(0,y+.287,0,.483-j*.091,.562,.47-j*.097,cream);
      const w=.637-j*.065;
      courses(m,0,0,[[y-.086,w-.117,w-.117,.041,plaster],[y-.029,w,w,.058,cream],
        [y+.026,w,w,.058,white],[y+.049,w-.047,w-.047,.047,stone]],1);
      for(let i=0;i<4;i++) m.group(0,y,0,i*Math.PI/2,()=>{
        archWindow(m,0,.043,.24-j*.045,.177,.432,navy,white,false,lod||i!==0);
      });
    }
    m.box(0,2.892,0,.634,.117,.623,cream);
    dome(m,0,2.976,0,.312,0x273f7e);
  },s);
}
function stateMosque(m,p) {
  base(m,4.86,2.87);
  m.box(0,.864,0,4.211,1.386,1.898,white);
  roof(m,1.609,4.343,2.206,.627,clay,brick,.48,p.lod);
  for(const s of sides) {
    m.group(s*2.108,0,0,s*Math.PI/2,()=>{
      for(const j of [-1,0,1])archWindow(m,j*.391,.321,0,.222,.876,glass,plaster,false,p.lod);
    });
    m.group(0,0,0,s<0?Math.PI:0,()=>{
      m.box(0,1.033,1.019,1.148,1.861,.498,white);
      for(let i=-3;i<=3;i++) {
        if(i===0) continue;
        const x=Math.sign(i)*(.412+.439*Math.abs(i));
        archWindow(m,x,.227,.957,.316,.83,navy,cream,false,p.lod);
        pillar(m,x+.211,1.098,.16,1.19,.047,white,sand);
        if(!p.lod)archWindow(m,x,1.295,.951,.131,.164,glass,sand,false,true);
      }
      m.box(0,1.222,1.012,4.313,.122,.318,cream);
      m.box(0,1.16,1.125,4.337,.036,.158,plaster);
      m.box(0,.215,1.008,4.324,.114,.358,cream);
      for(let j=-1;j<=1;j++) archWindow(m,j*.348,.339,1.27,.273,.932,navy,plaster,!j,p.lod);
      m.box(0,1.35,1.249,1.341,.128,.309,cream);
      m.tri([-.674,1.423,1.327],[.674,1.423,1.327],[0,1.912,1.327],white);
      for(const d of sides)plank(m,0,1.96,1.341,.697*d,1.406,1.341,.064,.081,plaster);
      dial(m,0,1.597,1.338,.12);
    });
  }
  corners(4.019,1.756,(x,z)=>minaret(m,x,z,z>0?.987:.86,p.lod));
  m.frustum(0,2.172,0,.66,.627,.437,white,12);
  if(!p.lod)for(let j=0;j<14;j++)m.group(0,2.231,0,j*Math.PI/7,()=>{
    facing(m,0,0,.652,.075,.155,glass);
    facing(m,0,0,.659,.014,.155,cream);
  });
  dome(m,0,2.356,0,.669,0x284688);
  stairs(m,0,1.294,1.096,.351,paver,3,.084);
}
function ibrahim(m,p) {
  base(m,3.92,2.861,sand);
  m.box(0,.835,0,3.679,1.441,2.117,plaster);
  roof(m,1.572,3.786,2.289,.461,clay,brick,.29,p.lod);
  for(const d of sides) {
    for(let i=0;i<3;i++) {
      const x=d*(.871+i*.346);
      archWindow(m,x,.244,1.069,.239,.746,navy,cream,true,p.lod);
      panes(m,x,1.315,1.067,.186,.217,teak,cream,p.lod);
      m.group(d*1.851,0,-.632+i*.613,d*1.571,()=>{
        archWindow(m,0,.251,0,.315,.78,navy,cream,false,p.lod);
        panes(m,0,1.298,0,.271,.188,teak,cream,p.lod);
      });
      m.group(0,0,0,Math.PI,()=>{
        archWindow(m,x,.249,1.077,.222,.786,navy,cream,false,p.lod);
        panes(m,x,1.315,1.072,.182,.207,teak,cream,p.lod);
      });
    }
    m.box(d*.276,1.79,0,.671,3.303,1.994,plaster);
    m.box(d*.295,1.236,.984,.671,2.271,.583,cream);
  }
  for(let i=0;i<4;i++){
    const w=1.281-i*.213,h=2.709+i*.323,dep=2.209-i*.156;
    m.box(0,h,0,w,.416,dep,plaster);
    m.box(0,h+.217,0,w+.056,.061,dep+.045,sand);
  }
  // The long vertical windows continue around the tower, above
  // the lower pitched wings. Each setback has a narrow cap and a reveal.
  for(const d of sides){
    m.group(d*.655,0,0,d*Math.PI/2,()=>{
      for(let j=-2;j<=2;j++)panes(m,.344*j,2.596,0,.163,.438,glass,sand,true);
    });
    m.group(0,0,0,d>0?0:Math.PI,()=>{
      m.box(0,1.146,1.059,3.73,.069,.134,cream);
      m.box(0,1.506,1.063,3.786,.077,.179,cream);
      const front=d>0?1.385:1.188;
      m.box(0,.815,front-.218,1.002,1.361,.396,plaster);
      for(let j=-2;j<=2;j++){
        const z=front-.029*Math.abs(j),x=j*.189;
        const high=3.847-Math.abs(j)*.278;
        m.box(x,(high+1.383)/2,z-.286,.187,high-1.383,.568,cream);
        if(Math.abs(j)<2){
          windowLight(m,x,(high+1.464)/2,z+.012,.088,high-1.624,0x513e42,false);
          if(!p.lod)for(let k=0;k<4;k++)facing(m,x,1.783+.467*k,z+.014,.092,.042,sand);
        }
        m.box(x,1.334,front,.064,.141,.046,teak);
      }
      for(const j of sides)pillar(m,.393*j,front,.248,1.069,.078,plaster,cream,false);
      archWindow(m,0,.347,front+.011,.427,.893,teak,sand,true,p.lod);
    });
  }
  stairs(m,0,1.325,.556,.361,stone,3,.1);
}

function redChurch(m,p) {
  if(!p.lod)churchDetails(m);
  base(m,4.542,2.883,stone);
  m.box(0,1.146,-.163,3.74,2.074,2.058,brick);
  m.group(0,0,-.139,0,()=>roof(m,2.229,4.038,2.426,.711,clay,brick,.203,p.lod));
  // Stepped Dutch gable. The bell is inset above the three shutters.
  for(let i=0;i<9;i++){
    const w=[3.721,3.111,2.689,2.427,2.221,1.757,1.503,1.188,.786][i];
    m.box(0,2.071+i*.116,.961,w,.174,.275,clay);
    for(const d of sides) {
      const next=[3.111,2.689,2.427,2.221,1.757,1.503,1.188,.786,.586][i];
      m.rod(w*.5*d,2.162+.116*i,1.119,next*.5*d,2.278+.116*i,1.119,.04,cream,6);
    }
  }
  m.box(0,1.169,.933,3.762,2.045,.392,clay);
  for(const y of [1.103,2.137])m.box(0,y,1.091,3.916,.081,.196,plaster);
  for(let j=-1;j<=1;j++){
    archWindow(m,j*1.021,.161,1.139,.776,.866,j===0?teak:white,plaster,true,p.lod);
    archWindow(m,j*1.025,1.295,1.139,.523,.663,white,sand,false,p.lod);
    if(!p.lod) for(let i=1;i<6;i++)m.box(j*1.025,1.277+i*.081,1.197,.449,.024,.018,0xc3c6ce);
  }
  for(const d of sides){
    m.group(d*1.883,0,-.191,d*1.571,()=>{
      for(let j=-1;j<=1;j++)archWindow(m,j*.58,.469,0,.322,1.209,white,cream,false,p.lod);
    });
    m.box(d*1.773,1.121,1.111,.167,2.02,.177,brick);
    m.box(d*1.764,.29,1.128,.282,.349,.234,clay);
  }
  // The Dutch gable faces the square. Continue the side windows and
  // the colour bands around the plainer rear wall, under the short eave.
  m.group(0,0,-1.212,Math.PI,()=>{
    m.box(0,1.16,.001,3.694,2.007,.049,clay);
    m.box(0,2.116,.016,3.798,.081,.122,plaster);
    m.box(0,.281,.031,3.711,.233,.083,brick);
    for(const d of sides){
      m.box(1.782*d,1.13,.074,.162,2.069,.117,brick);
      m.box(1.774*d,.297,.084,.244,.263,.173,clay);
      for(let j=0;j<2;j++){
        const x=d*(.689+.659*j);
        archWindow(m,x,.525,.041,.413,1.278,white,cream,false,p.lod);
        if(!p.lod)for(let k=0;k<8;k++)m.box(x,.606+k*.117,.1,.357,.031,.017,0x91969f);
      }
    }
    archWindow(m,0,.164,.037,.702,1.261,teak,cream,true,p.lod);
    if(!p.lod){
      m.box(0,1.61,.081,.753,.07,.136,brick);
      m.box(0,1.744,.067,.046,.317,.061,white);
      m.box(0,1.786,.067,.223,.048,.057,white);
      stairs(m,0,.073,.799,.16,stone,2,.056);
    }
  });
  archWindow(m,0,2.286,1.121,.446,.625,teak,cream,true);
  m.frustum(0,2.48,1.187,.154,.078,.236,brass,9);
  bead(m,0,2.36,1.206,.056,gold);
  m.rod(0,3.161,1.029,0,3.671,1.029,.051,white,7);
  m.rod(-.166,3.501,1.029,.166,3.501,1.029,.05,white,7);
}

function santiago(m,p) {
  if(!p.lod)fortDetails(m);
  const block=0xae8267;
  for(const d of sides){
    for(let i=0;i<8;i++){
      const a=.981-i*.029;
      surface(m,F.masonry,()=>m.box((.684+a*.5)*d,.176+.288*i,0,a,.296,1.821-i*.032,i%2?0xb59273:block));
      if(!p.lod)for(let j=-1;j<=1;j++) {
        const tone=(i+j)%3?0x907262:0xc9a488;
        const x=(.823+.264*(j+1)+.054*(i%2))*d;
        m.box(x,.156+.288*i,.924-.016*i,.228,.149,.061,tone);
        m.box(x,.181+.288*i,-.923+.016*i,.231,.19,.052,mix(tone,plaster,.132));
      }
    }
    m.box(.947*d,1.341,.931,.331,2.414,.258,0xbc9573);
    m.box(.943*d,2.411,.928,.47,.187,.426,stone);
    m.group(d*1.481,0,1.098,d*.237,()=>{
      m.box(0,.208,0,.486,.24,.522,teak);
      m.rod(0,.306,-.169,0,.532,.388,.129,ink,9);
      for(const a of sides)m.group(.259*a,.187,0,0,()=>m.frustum(0,0,0,.181,.184,.08,wood,9),1,0,1.57);
    });
  }
  // Each stone in the semicircular arch tapers into the opening. Leave
  // the tunnel open through both walls and project the central keystone.
  const n=p.lod?9:15;
  for(let i=0;i<n;i++){
    const a=i*Math.PI/n,b=(i+1)*Math.PI/n;
    const centre=i===(n-1)/2;
    const outer=centre?1.045:.964,depth=centre?.947:.913+i%3*.008;
    const cut=(t,r,z)=>[r*Math.cos(t),1.026+r*Math.sin(t),z];
    const tint=centre?0xe4c391:i%2?0xc8a98d:0xbc997c;
    for(const d of sides)m.quad(cut(a,.675,d*depth),cut(b,.675,d*depth),cut(b,outer,d*depth),cut(a,outer,d*depth),tint);
    for(const r of [.675,outer])m.quad(cut(a,r,-depth),cut(a,r,depth),cut(b,r,depth),cut(b,r,-depth),mix(tint,teak,.22));
    for(const t of [a,b])m.quad(cut(t,.675,depth),cut(t,outer,depth),cut(t,outer,-depth),cut(t,.675,-depth),stone);
  }
  surface(m,F.masonry,()=>m.box(0,2.221,0,2.219,.554,1.489,0xb9957a));
  courses(m,0,0,[[2.418,2.731,1.531,.042,block],[2.525,2.961,1.67,.073,0x806956],
    [2.596,2.931,1.637,.095,0xb59c87]],2);
  for(const d of sides){
    m.box(.312*d,2.819,0,.238,.498,.618,block);
    m.box(.314*d,2.625,0,.312,.077,.711,plaster);
    m.rod(.311*d,3.042,.326,0,3.163,.326,.069,0xe2be91,7);
  }
  m.frustum(0,2.891,0,.107,.061,.243,brass,8);
  m.frustum(0,2.772,0,.136,.116,.048,0x71554a,9);
  m.box(0,3.044,0,.901,.118,.675,0x9f7b62);
  roof(m,3.132,1.014,.816,.237,stone,teak,.731,p.lod);
  if(p.lod)m.group(0,2.203,.835,0,()=>badge(m,0,0,0,.216,0xd4b596,6));
}

function pinang(m,p) {
  const blue=p.role==='centre',inkwork=blue?indigo:cream,trim=blue?gold:white;
  const w=blue?4.785:3.902;
  base(m,w,2.828);
  m.box(0,1.236,-.126,w-.281,2.236,1.838,inkwork);
  for(let i=0;i<2;i++){
    const y=.183+i*1.085;
    m.box(0,y+1.012,0,w-.134,.161,2.31,blue?navy:white);
    for(const d of sides) {
      m.group(0,0,0,d>0?0:Math.PI,()=>{
        for(let j=-2;j<=2;j++) {
          const x=j*(blue?.831:.694);
          archWindow(m,x,y+.089,(d>0?.817:1.063),blue?.56:.41,.81,i?blue?sea:glass:teak,trim,!i,p.lod);
          if(j<2) pillar(m,x+(blue?.411:.347),d>0?1.08:1.118,y,1.012,.08,inkwork,trim,!blue);
          if(blue&&i&&!p.lod)for(const a of sides)for(let n=0;n<5;n++)
            m.box(x+.121*a,y+.171+n*.081,(d>0?.88:1.132),.184,.024,.049,0x239183);
        }
      });
      m.group(d*(w*.5-.135),0,-.143,d*1.571,()=>{
        for(const j of sides) panes(m,.38*j,y+.477,.021,.442,.637,blue?sea:glass,trim,p.lod);
      });
    }
  }
  if(blue){
    templeRoof(m,2.426,w,2.524,.669,clay,navy,p.lod);
    m.group(0,0,1.077,0,()=>roof(m,1.274,4.606,.552,.206,clay,brass,.1,p.lod));
    m.box(0,.928,1.21,.84,.287,.124,teak);
    for(const d of sides)lantern(m,d*.578,.917,1.281);
    for(let i=-3;i<=3;i++)bead(m,i*.369,3.111,0,.077,i%2?sea:gold);
  } else {
    m.box(0,2.461,0,3.721,.218,2.178,white);
    m.box(0,2.613,1.074,3.792,.091,.123,sand);
    for(const d of sides) for(const q of sides) {
      const x=1.698*d,z=.975*q;
      m.frustum(x,2.687,z,.116,.074,.229,plaster,8);
      bead(m,x,2.842,z,.092,cream);
      m.frustum(x,2.972,z,.062,.007,.139,sand,8);
    }
    m.box(0,1.261,1.135,1.572,.177,.618,white);
    for(let i=-5;i<=5;i++)m.rod(.124*i,1.32,1.385,.124*i,1.621,1.385,.026,white,6);
    m.box(0,1.628,1.392,1.493,.063,.063,plaster);
    // The balustrade follows the sides as well as the front. Above the
    // projecting bay, a moulded pediment rises to the centre crest.
    for(const d of sides){
      m.box(.679*d,1.629,1.099,.079,.068,.571,plaster);
      if(!p.lod)for(let j=0;j<4;j++)m.rod(.679*d,1.331,.966+.104*j,.679*d,1.612,.966+.104*j,.025,white,5);
      for(const q of sides)m.group(0,0,0,q>0?0:Math.PI,()=>{
        if(!p.lod)for(let j=0;j<8;j++)facing(m,d*(.921+.095*j),2.536,1.101,.031,.09,stone);
        m.box(1.203*d,2.32,1.158,1.121,.074,.211,cream);
      });
    }
    m.group(0,0,.783,0,()=>{
      courses(m,0,0,[[2.348,1.624,.857,.096,plaster],[2.433,1.74,.883,.088,cream],
        [2.59,1.619,.887,.119,white],[2.625,1.503,.86,.104,cream]],3);
      for(const d of sides){
        pillar(m,.721*d,.341,2.509,.297,.062,cream,plaster);
        bead(m,.721*d,2.862,.341,.061,white);
        m.curve([[.861*d,2.593,.443,.057,cream],[.533*d,2.689,.457,.041],
          [.338*d,2.865,.461,.053],[0,2.961,.467,.054]],7);
      }
      m.ellipsoid(0,2.619,.197,.613,.344,.234,0xffefdb,14,7);
      if(!p.lod){
        dial(m,0,2.737,.444,.119,white,sand);
        for(const d of sides)badge(m,.312*d,2.708,.443,.084,sand,6);
      }
      m.frustum(0,2.994,.326,.117,.087,.066,sand,9);
      bead(m,0,3.077,.33,.079,cream);
    });
  }
}

function timepiece(m,p) {
  const jubilee=p.town==='george_town',tint=jubilee?cream:clay;
  m.box(0,.101,0,1.123,.202,1.087,stone);
  for(let i=0;i<3;i++) {
    const y=.194+.699*i,w=.86-.063*i;
    m.box(0,y+.338,0,w,.7,w,tint);
    m.box(0,y+.677,0,w+.091,.094,w+.077,white);
    for(let j=0;j<4;j++)m.group(0,y,0,j*1.571,()=>{
      if(i===2)dial(m,0,.33,w*.5,.173,white,slate);
      else archWindow(m,0,.014,w*.5,.25,.473,jubilee?navy:brick,white,true,p.lod);
    });
  }
  if(jubilee) {
    dome(m,0,2.271,0,.337,gold);
    corners(.666,.666,(x,z)=>m.frustum(x,2.341,z,.084,.016,.291,cream,6));
  } else roof(m,2.318,.951,.951,.318,navy,slate,1,p.lod);
}
function gateway(m,p) {
  for(const d of sides) {
    const x=d*.94;
    courses(m,x,0,[[0,.613,.641,.072,stone],[.083,.586,.611,.061,sand],
      [.119,.476,.502,.044,plaster],[.299,.468,.492,.04,sand],
      [.338,.531,.544,.059,plaster],[.378,.484,.503,.064,cream]],2);
    for(const s of sides)m.group(x,0,0,s>0?0:Math.PI,()=>{
      facing(m,0,.207,.255,.31,.126,mix(sand,cream,.31));
      if(!p.lod)badge(m,0,.207,.277,.057,brass);
    });
    pillar(m,x,0,.368,1.086,.162,red,brass);
    m.frustum(x,.485,0,.182,.161,.061,gold,12);
    m.frustum(x,1.201,0,.181,.201,.069,gold,12);
    for(const a of sides) {
      m.box(x,1.324,a*.262,.759,.12,.088,brick);
      m.box(x,1.275,a*.268,.735,.026,.093,gold);
      if(!p.lod)for(let j=-2;j<=2;j++)m.box(x+j*.142,1.302,a*.311,.062,.081,.026,gold);
      plank(m,x-d*.079,1.074,a*.119,d*.436,1.617,a*.122,.089,.105,red);
    }
    templeRoofAt(m,p,.94*d);
  }
  m.box(0,1.598,0,1.81,.269,.399,red);
  for(const d of sides)m.group(0,0,0,d>0?0:Math.PI,()=>{
    m.box(0,1.583,.235,.849,.274,.051,gold);
    m.box(0,1.589,.266,.785,.213,.046,jade);
    for(let j=-1;j<=1;j++)badge(m,j*.223,1.589,.301,.069,gold);
    m.box(0,1.758,.342,1.816,.121,.209,brick);
    if(!p.lod)for(let j=-6;j<=6;j++)m.box(.13*j,1.742,.452,.068,.068,.057,gold);
  });
  templeRoof(m,1.831,1.978,1.281,.401,jade,gold,p.lod);
}
function templeRoofAt(m,p,x) {
  m.group(x,0,0,0,()=>templeRoof(m,1.381,1.081,.946,.324,sea,gold,p.lod));
}
function royal(m) {
  for(const d of sides)for(const s of sides){
    m.curve([[.611*d,0,.481*s,.113,brass],[.563*d,.224,.421*s,.111,cream],
      [.386*d,.607,.332*s,.094,cream],[0,.891,0,.079,cream]],9);
  }
  m.frustum(0,.945,0,.45,.493,.197,gold,14);
  m.ellipsoid(0,1.126,0,.486,.228,.478,indigo,12,7);
  for(let j=0;j<8;j++)m.group(0,0,0,.7854*j,()=>{
    m.curve([[0,.937,.362,.049,gold],[0,1.204,.516,.041,gold],
      [0,1.356,.311,.041,gold],[0,1.359,0,.029,gold]],6);
    bead(m,0,.977,.455,.057,j%2?red:sea);
  });
  m.frustum(0,1.453,0,.116,.019,.243,gold,7);
}
export const malaya={
  johor_bahru:{centre:[stateMosque,4.915,3.621],hall:[ibrahim,3.972,4.011],rest:[royal,1.526,1.55],feature:[gateway,3.03,2.34]},
  melaka:{centre:[redChurch,4.613,3.717],hall:[santiago,3.798,3.517],rest:[timepiece,1.143,2.741]},
  george_town:{centre:[pinang,4.928,3.211],hall:[pinang,3.91,3.172],rest:[timepiece,1.149,2.911]},
};
