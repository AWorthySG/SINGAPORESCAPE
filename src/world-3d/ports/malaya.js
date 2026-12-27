import { churchDetails,fortDetails } from './crafts.js';
import { sides, cream, white, plaster, sand, clay, brick, red, teak, gold, brass, sea, jade, wood, stone, glass, navy,
  indigo, paver, slate, ink, corners, base, stairs, roof, templeRoof, pillar, archWindow, panes,
  dome, dial, lantern, badge, bead, plank } from './masonry.js';

function minaret(m,x,z,s,lod) {
  m.group(x,.129,z,0,()=>{
    m.box(0,.853,0,.493,1.707,.506,white);
    for(let j=0;j<2;j++){
      const y=1.698+.624*j;
      m.box(0,y+.287,0,.483-j*.091,.562,.47-j*.097,cream);
      m.box(0,y,0,.637-j*.063,.105,.63-j*.065,stone);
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
    m.group(0,0,0,s<0?Math.PI:0,()=>{
      m.box(0,1.033,1.019,1.148,1.861,.498,white);
      for(let i=-3;i<=3;i++) {
        if(i===0) continue;
        const x=Math.sign(i)*(.412+.439*Math.abs(i));
        archWindow(m,x,.227,.957,.316,.83,navy,cream,true,p.lod);
        pillar(m,x+.211,.948,.16,1.19,.047,white,sand);
      }
      for(let j=-1;j<=1;j++) archWindow(m,j*.348,.339,1.27,.273,.964,navy,plaster,true,p.lod);
      m.box(0,1.35,1.249,1.341,.128,.309,cream);
      m.tri([-.674,1.423,1.327],[.674,1.423,1.327],[0,1.912,1.327],white);
      for(const d of sides)plank(m,0,1.96,1.341,.697*d,1.406,1.341,.064,.081,plaster);
      dial(m,0,1.597,1.338,.12);
    });
  }
  corners(4.019,1.756,(x,z)=>minaret(m,x,z,z>0?.987:.86,p.lod));
  m.frustum(0,2.172,0,.66,.627,.437,white,12);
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
      m.box(d*1.866,.952,-.651+i*.613,.046,.734,.326,navy);
    }
    m.box(d*.276,1.79,0,.671,3.303,1.994,plaster);
    m.box(d*.295,1.236,.984,.671,2.271,.583,cream);
  }
  for(let i=0;i<4;i++){
    const w=1.281-i*.213,h=2.709+i*.323,dep=2.209-i*.156;
    m.box(0,h,0,w,.416,dep,plaster);
    m.box(0,h+.217,0,w+.056,.061,dep+.045,sand);
  }
  for(let j=-2;j<=2;j++){
    const h=3.682-Math.abs(j)*.369;
    const z=1.329-Math.abs(j)*.015;
    m.box(j*.189,h*.5,z,.111,h,.071,cream);
    m.box(j*.19,h-.851,z+.021,.046,1.49,.071,teak);
  }
  archWindow(m,0,.347,1.401,.427,.893,teak,sand,true);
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
      m.box((.684+a*.5)*d,.176+.288*i,0,a,.289,1.821-i*.032,i%2?0xb59273:block);
      if(!p.lod)for(let j=-1;j<=1;j++) {
        m.box((.79+.191*(j+1)+.096*(i%2))*d,.145+.281*i,.924-.016*i,.207,.127,.063,(i+j)%3?0x907262:plaster);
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
  for(let i=0;i<12;i++){
    const a=i*.2618;
    m.group(.834*Math.cos(a+.131),1.047+.836*Math.sin(a+.131),0,0,()=>{
      m.box(0,0,0,.373,.247,1.822,i%2?0xc8a98d:0xceb99c);
    },1,0,a+.131);
  }
  m.box(0,2.221,0,2.219,.554,1.489,0xb9957a);
  m.box(0,2.531,0,2.925,.159,1.626,0x806956);
  m.box(0,2.836,0,.864,.519,.614,block);
  archWindow(m,0,2.639,.321,.342,.391,ink,plaster,true);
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
    for(const d of sides) for(const q of sides) m.frustum(1.687*d,2.78,.947*q,.107,.011,.361,cream,8);
    m.box(0,1.261,1.135,1.572,.177,.618,white);
    for(let i=-5;i<=5;i++)m.rod(.124*i,1.32,1.385,.124*i,1.621,1.385,.026,white,6);
    m.box(0,1.628,1.392,1.493,.063,.063,plaster);
    m.group(0,0,.818,0,()=>{
      m.box(0,2.626,0,1.423,.346,.941,white);
      m.ellipsoid(0,2.762,0,.641,.377,.462,cream,10,6);
      badge(m,0,2.819,.438,.179,white,5);
      for(const d of sides)m.frustum(.693*d,2.923,.387,.072,0,.369,cream,8);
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
    m.box(.94*d,.287,0,.47,.571,.541,sand);
    pillar(m,.94*d,0,.541,1.131,.146,red,gold);
    templeRoofAt(m,p,.94*d);
  }
  m.box(0,1.598,0,1.81,.269,.399,red);
  m.box(0,1.589,.225,.762,.211,.056,jade);
  for(let j=-1;j<=1;j++)badge(m,j*.223,1.589,.266,.069,gold);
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
