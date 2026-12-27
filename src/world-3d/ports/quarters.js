import { sides, corners, base, stairs, plank, roof, templeRoof, pillar, archWindow, panes, lantern,
  cream, white, sand, clay, brick, red, teak, wood, gold, brass, sea, jade, steel, glass, navy, ochre,
  stone, ink, cedar, badge, loop, crate, bead, rosette, blossom, plantPot, leaf } from './masonry.js';
import { finish as F, surface } from '../../preview-3d/surfaces.js';
import { courses, mix } from '../../preview-3d/carpentry.js';
import { rail, hull, awning, basket, cask } from './trade.js';

export function wheel(m,x,y,z,r,c=teak) {
  const n=m.coarse===2?12:22;
  m.group(x,y,z,0,()=>{
    surface(m,F.matte,()=>m.lathe([[-.036,r-.019,r-.019,c],[-.031,r+.013,r+.013],
      [0,r+.032,r+.032],[.029,r+.021,r+.021],[.036,r-.017,r-.017],[-.036,r-.019,r-.019]],n,true));
    if(m.coarse!==2)surface(m,F.bronze,()=>m.lathe([[-.032,r-.031,r-.031,gold],
      [.036,r-.031,r-.031],[.036,r-.014,r-.014]],n,true));
  },1,1.571);
  bead(m,x,y,z,r*.169,brass);
  const spokes=m.coarse===2?4:8;
  for(let i=0;i<spokes;i++)m.group(x,y,z,0,()=>m.box(0,0,0,.018,r*1.97,.022,gold),1,0,i*Math.PI/spokes);
}
export function cycle(m,x,y,z,made=false,colour=null) {
  m.group(x,y,z,.138,()=>{
    const col=colour??(made?red:navy);
    for(const d of sides) {
      wheel(m,d*.51,.301,0,.285);
      m.rod(.051,.287,0,.42*d,.696,0,.049,col,6);
      m.rod(.51*d,.301,0,.42*d,.724,0,.042,col,6);
    }
    m.rod(-.51,.301,0,.076,.299,0,.041,col,7);
    m.rod(.394,.691,0,-.361,.591,0,.046,col,6);
    m.rod(.37,.801,-.204,.37,.801,.208,.031,steel,6);
    m.block(-.364,.742,0,.301,.066,.153,teak,.019);
  },made?1:.742);
}
function shopRow(m,p) {
  const {index:i,lod,village}=p;
  const modern=i===3,jonker=i===1,penang=i===2;
  const colors=[[0xf6bd72,0xfadfb0],[0xeaa088,0x6cbbab],[0xf5bf57,0xe7a24e],
    [0xffad75,0xffd493],[0xedc3a2,0x7cb483]][i];
  base(m,3.886,2.73,stone);
  for(const d of sides)m.group(.899*d,0,-.203,0,()=>{
    const wall=colors[d<0?0:1],paint=i===0?d>0?gold:0x316fab:i===2?sea:i===3?glass:teak;
    const decks=modern?2:1;
    m.box(0,.646+.59*decks,0,1.756,1.062+1.134*decks,1.816,wall);
    m.box(0,.648,.937,1.42,.944,.104,teak);
    if(!lod)for(let j=-2;j<=2;j++) m.box(j*.231,.623,.999,.161,.799,.039,j%2?teak:wood);
    for(const s of sides) pillar(m,s*.767,1.191,.152,1.028,.074,wall,cream,false);
    if(i!==2||village) {
      const cloth=i===0||modern?d>0?gold:navy:village?d<0?red:jade:brick;
      if(village) awning(m,0,1.226,.846,1.691,.495,cloth,lod);
      else m.group(0,0,1.018,0,()=>roof(m,1.204,1.758,.717,.196,cloth,cloth,.021,lod));
      if(!lod||village) {
        m.box(0,.389,1.174,1.164,.271,.331,wood);
        for(let j=-2;j<=2;j++)m.ellipsoid(.199*j,.593,1.193,.104,.091,.143,i===4?cream:j%2?gold:0xdc8137,7,4);
      }
    }
    if(jonker||i===4)for(const a of sides)lantern(m,a*.551,.922,1.383,.109);
    for(let j=0;j<decks;j++) {
      const y=1.256+j*1.089;
      m.box(0,y,0,1.807,.156,1.953,cream);
      m.box(0,y+.986,0,1.805,.109,1.99,white);
      for(const b of sides)m.group(0,0,0,b>0?0:Math.PI,()=>{
        for(const a of sides){
          if(modern) panes(m,a*.369,y+.524,.931,.718,.634,glass,navy,lod);
          else {
            archWindow(m,a*.332,y+.159,.919,.496,.673,paint,white,false,lod);
            if(!lod)for(let n=0;n<4;n++) m.box(a*.332,y+.184+.091*n,.975,.467,.034,.053,sea);
          }
          m.box(a*.778,y+.531,.916,.137,1.016,.118,cream);
        }
      });
      if(modern){
        m.box(.602*d,y+.383,1.04,.281,.211,.172,white);
        m.ellipsoid(.602*d,y+.388,1.119,.069,.069,.016,steel,6,4);
      } else if(jonker||penang) for(let k=-3;k<=3;k++)badge(m,k*.184,y+.03,1.011,.064,k%2?gold:cream);
      m.group(.877*d,y,0,d*1.571,()=>{
        for(const b of sides)panes(m,b*.376,.514,0,.447,.6,paint,cream,lod);
      });
    }
    if(modern){
      m.box(0,3.443,0,1.749,.197,1.878,wall);
      m.box(0,3.542,.856,1.169,.261,.167,white);
      m.box(0,3.703,.866,.694,.119,.141,wall);
    }else {
      roof(m,2.362,1.797,2.111,.51,clay,brick,.05,lod);
      for(const b of sides) m.rod(.85*d,2.406,b*1.167,.85*d,2.981,0,.073,cream,7);
    }
  });
  if(penang&&!village) cycle(m,.822,.152,1.114);
}

function kampung(m,p) {
  const {index:i,village,role,paint:[tile,flag,frame],lod}=p;
  const jetty=!village&&role==='feature'&&i!==5;
  const raised=i===4||jetty;
  const h=raised?.732:.519;
  const trim=i===0?cream:i===4?0xa8d3be:i===1?sand:gold;
  const body=village?i===1?0xb66b35:i===3?navy:i===4?0x4c937a:frame:i===5?0xf2bb2f:cedar;
  const ornate=i===5&&!village&&role==='feature';
  const cap=ornate?jade:i===5&&!village&&role==='street'?red:tile;
  if(jetty)m.block(0,.035,0,3.588,.078,2.819,0x2d869e);
  corners(2.848,1.993,(x,z)=>m.box(x,h*.5,z,.172,h,.151,teak));
  m.box(0,h,0,3.368,.157,2.389,frame);
  m.box(0,h+.742,-.227,3.094,1.369,1.788,body);
  for(const d of sides){
    panes(m,.934*d,h+.785,.683,.62,.629,jetty?sea:navy,trim,lod);
    m.group(1.562*d,0,-.227,d*1.571,()=>{
      for(const a of sides)panes(m,.398*a,h+.816,.019,.534,.667,jetty?glass:teak,trim,lod);
    });
    pillar(m,d*1.456,.998,h,1.443,.064,frame,trim,false);
    if(!jetty) pillar(m,d*.543,1.091,h,1.503,.054,body,trim);
    if(!lod)for(let j=0;j<3;j++)
      m.box(d*(.674+.239*j),h+1.248,.914,.142,.151,.097,trim);
  }
  m.box(0,h+.571,.694,.687,1.121,.114,teak);
  m.box(0,h+.563,.767,.031,1.117,.028,trim);
  rail(m,0,h+.081,1.114,3.122,body,trim,true,lod);
  if(jetty) {
    for(let j=0;j<4;j++)m.box(-.397,h+.081,1.159+.172*j,.957,.103,.161,cedar);
    lantern(m,-.658,h+1.2,.859);
    hull(m,.943,.13,1.326,.88,flag,lod);
    roof(m,h+1.468,3.422,2.579,.868,i===4?glass:brick,frame,.141,lod);
  }else {
    stairs(m,0,1.069,.854,h+.084,i===1?navy:wood,5,.105);
    templeRoof(m,h+1.473,3.604,2.589,.734,cap,trim,lod);
    if(ornate)templeRoof(m,h+2.053,2.203,1.888,.754,cap,gold,lod);
    m.group(0,h+1.472,1.031,0,()=>{
      m.tri([-.995,0,.267],[.995,0,.267],[0,.86,.267],body);
      for(const d of sides){
        plank(m,1.081*d,-.007,.258,-.157*d,1.041,.258,.1,.097,trim);
        m.quad([0,.861,.236],[.983*d,.025,.236],[.984*d,.027,-.947],[0,.858,-.919],cap);
      }
      for(let j=-2;j<=2;j++) badge(m,j*.236,.257,.294,.11-.029*Math.abs(j),trim);
    });
    if(i===1) for(const d of sides) {
      cask(m,1.124*d,.084,1.221,.173,navy);
      for(let j=0;j<4;j++)m.box(.098*d,.121+j*.11,1.583-j*.108,.099,.063,.021,white);
    }
  }
}

function guildPots(m,d) {
  const x=d*1.271,z=1.227;
  plantPot(m,x,.144,z,.176,teak);
  m.frustum(x,.222,z,.142,.153,.046,sea,9);
  for(let j=0;j<7;j++){
    const a=2.395*j;
    leaf(m,x,.303,z,a,.288,j%2?jade:0x7eae58,.681,.315);
    if(!(j%2))blossom(m,x+.153*Math.cos(a),.449+.097*Math.sin(a),z+.123*Math.sin(a),.079,j%4?red:0xff7999);
  }
}
function guildSide(m,p,d) {
  m.group(d*1.783,0,-.046,d*Math.PI*.5,()=>{
    for(let i=-1;i<=1;i++){
      const x=i*.518;
      archWindow(m,x,1.477,.014,.341,.663,jade,cream,false,p.lod);
      archWindow(m,x,.351,.014,.343,.671,teak,sand,false,p.lod);
      if(!p.lod){
        for(let j=0;j<5;j++){
          m.box(x,1.559+j*.073,.066,.278,.033,.048,sea);
          m.box(x,.43+j*.078,.064,.278,.035,.07,wood);
        }
        badge(m,x,2.293,.039,.067,cream);
      }
    }
    for(const y of [.266,1.23,2.39])m.box(0,y,.045,1.878,.084,.142,cream);
    if(!p.lod)for(const y of [.169,1.15,2.311])m.box(0,y,.041,1.781,.047,.083,wood);
  });
}
function guild(m,p) {
  base(m,3.94,2.796,stone);
  m.box(0,1.298,-.046,3.55,2.328,1.984,0xf2bc65);
  for(const d of sides){
    m.group(0,0,0,d>0?0:Math.PI,()=>{
      for(let j=-2;j<=2;j++) {
        archWindow(m,j*.641,1.466,1.043,.486,.704,jade,cream,false,p.lod);
        if(!p.lod) for(let t=0;t<5;t++) m.box(j*.641,1.571+.079*t,1.11,.412,.036,.064,0x258778);
      }
      for(let j=-1;j<=1;j++)archWindow(m,j*.98,.203,1.036,.731,.919,j?0x974229:teak,gold,true,p.lod);
      m.box(0,1.262,1.046,3.694,.198,.29,cream);
      m.box(0,.271,1.073,3.459,.22,.164,sea);
      for(let i=-3;i<=3;i++) badge(m,i*.471,.268,1.214,.063,gold,4);
      lantern(m,.929,.902,1.286);
    });
    guildSide(m,p,d);
    if(!p.lod){
      guildPots(m,d);
      m.box(0,2.36,1.004,3.478,.086,.148,cream);
      for(let i=-6;i<=6;i++)m.box(i*.258,2.447,1.042,.078,.119,.161,white);
      for(let i=0;i<=5;i++)badge(m,d*(i+.5)*.258,1.262,1.196,.052,wood);
      m.rod(.925*d,1.228,1.108,.925*d,1.21,1.308,.024,brass,6);
      m.rod(.925*d,1.218,1.304,.925*d,.952,1.293,.016,teak,5);
      if(d<0)lantern(m,-.927,.901,1.284);
    }
    for(const a of sides)pillar(m,d*1.734,a,0,2.49,.124,sand,cream,false);
  }
  roof(m,2.483,3.887,2.506,.633,clay,brick,.671,p.lod);
  for(const d of sides) {
    m.frustum(d*1.683,2.728,.986,.119,.09,.5,cream,7);
    bead(m,1.683*d,3.016,.986,.116,gold);
  }
  stairs(m,0,1.145,.942,.339,stone,3,.084);
}
function villageStalls(m,p) {
  const {index:i,paint:[tile,flag,frame],lod}=p;
  const landing=i===3,market=i===0||i===4;
  const color=landing?navy:i===0?sea:frame;
  const h=i===4?.561:.261;
  corners(2.937,1.793,(x,z)=>pillar(m,x,z,0,1.831,.098,color,sand,false));
  m.box(0,h,0,3.319,.163,2.114,color);
  m.box(0,.914,-.931,3.019,1.704,.143,teak);
  for(const d of sides) {
    m.box(d*1.486,.984,-.144,.111,1.559,1.251,color);
    if(market) {
      m.box(d*.84,h+.253,.501,1.207,.426,.832,frame);
      for(let j=0;j<3;j++) {
        const x=d*(.416+.418*j);
        basket(m,x,h+.454,.583,.204,i===4?glass:gold,lod);
        if(i===0)rosette(m,x,h+.765,.574,.19,jade,5,.918);
        else m.ellipsoid(x,h+1.099,.587,.063,.199,.107,glass,8,5);
        m.rod(x,h+1.263,.598,x,1.759,.598,.013,sand,6);
      }
    }
    if(i===5) {
      for(let j=0;j<3;j++)m.ellipsoid(.937*d,h+.247+j*.371,.579,.379,.23,.217,sand,10,6);
      m.box(.929*d,1.213,.834,.161,.26,.057,brick);
    }
    if(i===1){
      m.group(d*.894,h,.867,0,()=>{
        m.lathe([[0,0,0,cream],[.111,.196,.196,white],[.367,.269,.27,navy],[.411,.249,.254,white],
          [.587,.126,.126,navy],[.68,.144,.138,navy],[.691,0,0]],11);
        blossom(m,0,.223,.219,.107,navy,glass);
      });
      panes(m,.724*d,1.22,-.821,.603,.609,navy,cream,lod);
    }
  }
  m.box(0,1.711,.909,3.309,.18,.14,color);
  if(landing) {
    hull(m,0,.631,.411,1.157,brick,lod);
    for(const a of sides) for(const b of sides)plank(m,.87*a,.319,.598+b*.378,.615*a,.886,.588,.062,.056,sand);
    m.tri([-1.628,1.761,.956],[1.628,1.761,.956],[0,2.703,.956],navy);
    for(let j=-2;j<=2;j++) m.box(j*.369,1.981,.962,.093,.381,.124,glass);
  }
  roof(m,1.878,3.726,2.408,landing?.928:.85,i===1?clay:i===4?0x70a6a5:tile,i===1?cream:flag,landing?.008:.467,lod);
  if(i===1){
    m.box(0,2.243,.883,1.279,.902,.156,cream);
    m.ellipsoid(0,2.651,.881,.61,.371,.117,cream,9,6);
    archWindow(m,0,2.24,.968,.306,.412,teak,wood,true);
  }
  if(!landing)stairs(m,0,1.074,.71,h+.071,i===1?clay:wood,4,.091);
  if(!lod&&i===5)for(const d of sides) rail(m,d*.797,.402,1,1.231,brick,gold,false);
}

function villageYard(m,p) {
  const {index:i,lod,paint:[tile,,frame]}=p;
  const log=i===0,kiln=i===1,spice=i===2,derrick=i===3,fish=i===4;
  if(derrick) {
    lifting(m,p);
    m.frustum(-.847,.126,0,.592,.551,.23,wood,9);
    cask(m,-.618,.229,.097,.273,brass);
    return;
  }
  const w=fish?2.47:2.684;
  corners(w-.68,1.167,(x,z)=>pillar(m,x,z,.031,1.617,.074,frame,teak,false));
  if(spice) awning(m,0,1.958,-.676,w,1.466,jade,lod);
  else roof(m,1.693,w,1.769,log?.747:.616,log?0xe69a31:fish?clay:tile,brass,log?.046:.661,lod);
  if(log) {
    m.box(-.318,.852,-.011,1.741,1.503,1.321,frame);
    m.box(-.318,.777,.676,.736,1.323,.053,wood);
    for(const d of sides)plank(m,-.318-.343*d,.251,.731,-.318+.343*d,1.372,.731,.069,.097,sand);
    m.group(.712,0,.687,.276,()=>{
      wheel(m,.276,.297,.383,.263);
      m.box(0,.366,0,1.213,.099,.712,teak);
      for(let j=0;j<3;j++) for(const d of sides)m.box(0,.471+.124*j,.133*d,1.249,.099,.194,sand);
    });
  } else if(kiln) {
    m.ellipsoid(0,.563,0,.773,.88,.702,clay,11,8);
    for(let j=0;j<7;j++){
      const r=.784-.031*(j-2)*(j-2);
      m.frustum(0,.293+.139*j,0,r,r-.007,.027,brick,12);
    }
    archWindow(m,0,.041,.713,.69,.708,ink,sand,true);
    m.frustum(0,1.439,0,.197,.151,.427,wood,9);
    for(const d of sides)for(let j=0;j<2;j++)cask(m,d*(.729+.379*j),0,.762-.284*j,.212,clay);
  } else if(fish) {
    for(let i=0;i<3;i++){
      const y=.522+.429*i;
      m.rod(-1.107,y,.53,1.107,y,.53,.044,cedar,7);
      for(let j=-4;j<=4;j++){
        m.ellipsoid(j*.197,y-.164,.535,.063,.153,.087,(i+j)%2?glass:cream,7,4);
        m.tri([j*.197,y-.122,.613],[j*.197-.066,y,.613],[j*.197+.066,y,.613],gold);
      }
    }
  } else if(spice){
    m.box(0,.272,0,2.13,.538,1.174,frame);
    for(let j=-1;j<=1;j++) basket(m,.64*j,.538,.12,.295,j?0xc44526:gold,lod);
    for(let j=0;j<6;j++)m.rod(-.798+.163*j,.987,-.169,-.5+.162*j,1.185,-.84,.068,wood,7);
    for(const d of sides)cask(m,.741*d,0,.772,.213,brass);
  } else {
    m.box(-.432,.8,0,1.221,1.48,1.02,wood);
    for(const d of sides) m.box(.618*d,.821,.671,.107,1.659,.137,teak);
    m.rod(.476,.991,-.167,.476,.991,.978,.084,teak,8);
    crate(m,-.913,0,.68,.51);
  }
}

function loadBox(m,x,y,z,paint,lod){
  m.box(x,y,z,.667,.357,.487,paint);
  for(const i of sides){
    m.box(x,y+.166*i,z,.683,.041,.513,steel);
    m.box(x+.312*i,y,z,.041,.364,.508,ink);
  }
  if(lod)return;
  for(const i of sides){
    for(let k=-1;k<=1;k++)m.box(x+i*.338,y,z+k*.116,.023,.298,.039,steel);
    for(let k=-2;k<=2;k++)m.box(x+k*.111,y,z+.251*i,.027,.297,.026,i>0?ink:steel);
    m.box(x+i*.11,y,z+.279,.014,.311,.018,cream);
    m.box(x+.094*i,y-.025,z+.292,.083,.026,.028,gold);
  }
  m.box(x+.223,y+.109,z+.281,.089,.051,.014,white);
}
function gantry(m,ship,lod) {
  for(const d of sides){
    m.box(0,1.804,d*.371,2.823,.074,.094,ink);
    m.box(0,2.05,d*.371,2.803,.072,.085,ship?sand:steel);
    if(lod)continue;
    for(let i=-6;i<=6;i++){
      const x=i*.193;
      plank(m,x-.071,1.846,.387*d,x+.071,2.024,.387*d,.041,.068,i%2?ink:cream);
    }
    for(let i=0;i<3;i++)m.box(-.927+(i-1)*.151,2.235,.251*d,.119,.218,.03,glass);
    m.box(-.927,2.463,0,.562,.052,.573,ink);
    m.box(-.926+d*.252,2.254,0,.021,.207,.32,navy);
    m.box(-.932,2.211+d*.107,.281,.479,.029,.046,cream);
  }
  if(lod)return;
  const posts=ship?sides:[-1];
  for(const s of posts){
    for(let i=0;i<3;i++){
      const y=.396+i*.146;
      m.box(s*(1.131-i*.014),y,.481-i*.017,.187,.064,.223,i%2?gold:ink);
    }
    for(const t of sides){
      const x=1.169*s,z=.507*t;
      m.box(x,.226,z,.364,.04,.306,gold);
      m.box(x,.05,z,.455,.106,.434,ink);
      for(const a of sides)m.box(x+a*.134,.146,z+.217,.056,.047,.023,sand);
    }
    plank(m,s*1.033,1.32,.37,s*.653,1.793,.354,.067,.139,steel);
  }
  for(const k of sides)plank(m,-1.393,.257,.157*k,-1.228,2.296,.157*k,.021,.029,ink);
  for(let i=1;i<=13;i++)m.box(-1.393+i*.0117,.238+.148*i,0,.039,.031,.331,gold);
  m.frustum(-1.134,2.508,-.135,.064,.054,.082,red,7);
  bead(m,-1.132,2.555,-.137,.038,0xffe485);
}
function lifting(m,p) {
  const ship=p.town==='batam',frame=ship?ochre:navy;
  const cols=ship?sides:[-1];
  for(const d of cols){
    for(const t of sides) {
      plank(m,d*1.169,.081,.507*t,d*.988,1.937,t*.297,.165,.199,frame);
      m.box(d*1.169,.104,.507*t,.392,.174,.411,steel);
    }
    m.rod(d*.942,.147,-.472,d*.942,1.881,.271,.048,frame,6);
  }
  gantry(m,ship,p.lod);
  m.box(0,1.936,0,2.786,.298,.742,frame);
  m.box(-.926,2.213,0,.498,.449,.471,frame);
  if(p.lod)m.box(-.927,2.267,.247,.381,.178,.022,glass);
  rail(m,0,2.086,.343,2.664,steel,ink,false,p.lod);
  m.box(0,1.772,.326,2.568,.052,.061,teak);
  if(ship) {
    m.group(0,.016,-.516,1.571,()=>hull(m,0,0,0,.901,brick,p.lod));
    for(const d of sides)loadBox(m,1.089*d,.203,.764,d>0?navy:brick,p.lod);
  }
}

function lift(m,t) {
  const q=.105+.548*Math.sin(t*.721);
  const y=.728+.317*Math.sin(.936*t);
  const centre=q+.019*Math.sin(t*2.387)+.044*Math.sin(t*.721);
  m.box(q,1.696,.131,.309,.186,.449,steel);
  for(const d of sides){
    m.box(q,1.682,.131+.228*d,.337,.087,.027,ink);
    m.rod(q+.124*d,1.725,.223,centre+.059*d,y+.386,.211,.016,teak,5);
    m.rod(q+.124*d,1.725,.033,centre+.059*d,y+.386,.119,.014,ink,5);
    m.box(q+d*.132,1.754,.367,.061,.103,.051,brass);
    for(const e of sides)m.rod(centre,y+.382,.193,centre+.216*d,y+.163,.191+.191*e,.016,ink,5);
  }
  m.box(centre,y+.373,.17,.151,.132,.148,gold);
  m.rod(centre,y+.395,.079,centre,y+.395,.251,.043,ink,7);
  m.group(centre,y-.062,.187,.18*Math.sin(t*.964),()=>{
    crate(m,0,-.218,0,.467);
    m.box(0,.134,.257,.143,.083,.009,cream);
    m.box(-.053,.137,.268,.024,.061,.009,red);
  },1,0,.052*Math.sin(t*2.387));
}
function mill(m,t) {
  m.group(.476,.983,.658,0,()=>{
    for(const d of sides)loop(m,0,0,.221*d,.782,.782,.067,cedar,14);
    for(let i=0;i<12;i++)m.group(0,0,0,0,()=>{
      m.box(0,.796,0,.078,.189,.47,frameWood(i));
      m.rod(0,0,.206,0,.798,.205,.04,sand,6);
    },1,0,i*.5236);
    bead(m,0,0,.222,.117,brass);
  },1,0,-.482*t);
}
const frameWood=i=>i%2?wood:teak;
// Melaka's flower trishaw. The canopy fabric sags between its ribs and
// the bouquet wraps around the carriage and side rails.
function trishaw(m,p) {
  cycle(m,.429,0,-.317,true);
  m.group(-.388,0,.213,0,()=>{
    courses(m,0,0,[[.292,1.036,.733,.133,brass],[.364,1.212,.809,.156,red],
      [.507,1.169,.852,.151,0xad282b],[.55,1.184,.879,.164,gold]],3);
    surface(m,F.leather,()=>{
      m.ellipsoid(0,.551,.059,.545,.136,.338,0xffb229,15,7);
      m.group(0,.878,-.242,0,()=>m.ellipsoid(0,0,0,.56,.412,.152,red,16,7),1,-.257);
      m.ellipsoid(0,.932,-.129,.448,.261,.084,0xffae26,14,7);
    });
    for(const d of sides) {
      wheel(m,.58*d,.349,.356,.311);
      m.rod(.469*d,.441,-.166,.461*d,1.559,-.141,.035,brass,6);
      m.curve([[.518*d,.498,.305,.03,brass],[.492*d,.813,.278,.032],
        [.483*d,.879,.073,.047,gold],[.469*d,.872,-.181,.041]],7);
      if(!p.lod)for(let i=0;i<5;i++)blossom(m,.516*d,.812+i*.153,-.095,.112,i%2?red:0xff839f);
    }
    if(!p.lod)for(let j=-2;j<=2;j++)bead(m,j*.143,.89,-.041,.021,brass);
    const point=(a,t,u=0)=>{
      const l=t*(1-.026*u);
      return [.863*Math.sin(a)*l,1.792-.263*t*t-.058*t*u,.614*Math.cos(a)*l];
    };
    const n=p.lod?8:14,k=2*Math.PI/n;
    surface(m,F.cloth,()=>{
      for(let i=0;i<n;i++){
        const a=k*i,c=i%2?0xffd441:0xffbb34;
        for(let j=0;j<4;j++){
          const t=j/4,b=(j+1)/4;
          const fold=point(a+k*.5,t,1),edge=point(a+k*.5,b,1);
          m.quad(point(a,t),point(a,b),edge,fold,mix(c,cream,.11));
          m.quad(fold,edge,point(a+k,b),point(a+k,t),c);
        }
        if(p.lod)continue;
        const l=point(a,1),r=point(a+k,1),b=point(a+k*.5,1,1);
        m.tri(l,r,[b[0],b[1]-.057,b[2]],0xe77c2f);
      }
    });
    for(let j=0;j<n;j++){
      const a=j*k,b=point(a,1);
      if(!p.lod){
        m.curve([[0,1.797,0,.009,brass],[...point(a,.56),.011],[...b,.012]],5);
        leaf(m,...b,a,.177,0x358440,-.56);
      }
      if(!p.lod||!(j%2))blossom(m,...b,.119,j%3?0xfb526a:0xffacbe);
    }
    bead(m,0,1.807,0,.054,gold);
    for(let j=-4;j<=4;j++){
      const x=.127*j,y=.429+.246*Math.pow(j/4,2);
      if(!p.lod){
        leaf(m,x,y,.482,j*.65,.152,0x34815a,.263);
        blossom(m,x-.028,y+.144,.507,.104,j%3?0xc71f48:0xff9aac);
      }
      blossom(m,x,y,.528,.118,j%3?0xec1072:0xff9386);
    }
  });
}

export function quarters(role,village,i) {
  if(role==='street') {
    if(village&&i!==2)return [villageStalls,3.765,i===1?3.079:2.828];
    if(i===5)return [kampung,3.896,3.114];
    return [shopRow,3.941,i===3?3.852:3.081];
  }
  if(role==='hall'&&village) {
    if(i===2)return [guild,3.968,3.211];
    return [kampung,3.872,3.35];
  }
  if(role==='feature') {
    if(village) return [villageYard,2.863,2.497,1,i===3?lift:i===5?mill:null];
    if(i===1)return [trishaw,2.693,1.822];
    if(i===2||i===4||i===5)return [kampung,2.947,2.78,.763];
    if(i===3)return [lifting,2.884,2.612,1,lift];
  }
}
