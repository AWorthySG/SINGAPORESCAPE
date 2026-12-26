import {tau,sides,shade,pearl,teak,wood,brass,silver,steel,ink,gold,sky,slate,red,jade,glass,jute,
  stroke,hoop,bead,badge,sidesOf} from './materials.js';
import {pump,wheel,clockFace,fieldBox} from './workshop.js';

function sorter(m,c,trim,t){
  const rumble=Math.sin(t*18.336);
  m.block(0,.088,0,.814,.154,.588,c);
  sidesOf((x,z)=>{
    const h=.441+x*.063;
    m.frustum(x*.312,h*.546,z*.211,.039,.049,h,trim,7);
    for(let j=0;j<3;j++)m.frustum(x*.312,h-j*.048,z*.211,.059,.059,.021,slate,7);
  });
  m.group(.028*rumble,.436+rumble*.023,0,0,()=>{
    for(const d of sides)m.box(0,.043,d*.233,.777,.166,.077,shade(c,1.089));
    m.box(.352,.052,0,.057,.153,.461,c);
    for(let i=-3;i<=3;i++)m.rod(i*.099,0,-.238,i*.099,0,.236,.019,steel,6);
    for(let j=0;j<5;j++){
      const h=.131+.062*Math.abs(Math.sin(t*16.292+j*2.4));
      m.ellipsoid(.251*Math.sin(j*2.391),h,.107*Math.cos(j*2.333),.083,.093,.079,j%3?slate:gold,6,4);
    }
  },1,.016,.137);
  wheel(m,.116,.244,.303,.122,trim,8,t*9.17,5);
  wheel(m,-.096,.209,.326,.094,brass,7,-t*10.48,4);
}
function winch(m,c,edge,t){
  const roll=t*2.358;
  m.block(0,.092,0,.812,.128,.391,teak,.022);
  for(const d of sides){
    m.block(d*.313,.247,0,.091,.362,.271,c);
    m.rod(d*.262,.444,0,d*.304,.444,0,.244,edge,12);
  }
  m.rod(-.311,.444,0,.319,.444,0,.121,wood,12);
  for(let j=-3;j<=3;j++){
    m.rod(j*.065-.021,.444,0,j*.065+.023,.444,0,.16,jute,12);
    m.group(j*.065,.444,0,0,()=>m.box(0,.158,0,.04,.011,.063,wood),1,roll+j*.26);
  }
  const x=.17*Math.sin(t*1.163),p=.196+.113*Math.sin(t*2.358);
  m.rod(x,.444,.156,x,p,.251,.023,jute,7);
  m.curve([[x,p,.253,.022,steel],[x-.028,p-.121,.247,.029],[x+.059,p-.127,.25,.024],[x+.072,p-.067,.246,.007]]);
  for(const d of sides)m.group(.329*d,.444,0,1.571*d,()=>{
    wheel(m,0,0,.026,.192,c,11,-roll*d,5);
    if(d<0)return;
    m.group(0,0,.071,0,()=>{
      m.block(0,.106,0,.053,.297,.036,edge);
      m.rod(0,.232,0,0,.232,.124,.037,teak);
    },1,0,-roll);
  });
}
function spring(m,c,edge,t){
  const phase=t*.719%1,hit=Math.max(0,Math.min(1,(phase-.32)*14,(.963-phase)*2.921));
  m.block(0,.09,0,.619,.119,.663,wood);
  m.frustum(0,.157,0,.171,.162,.033,edge,9);
  m.frustum(0,.192,0,.116,.116,.036,slate,10);
  for(const d of sides){
    m.group(0,.187,0,0,()=>{
      const p=j=>[d*.311*Math.cos(j*Math.PI/12),0,.304*Math.sin(j*Math.PI/12)];
      for(let j=-6;j<6;j++) {
        m.rod(...p(j),...p(j+1),.043,c,7);
        const [x,y,z]=p(j);
        if(j%2===0)m.frustum(x,.059,z,.039,.003,.103,silver,5);
      }
    },1,0,d*(.097+1.314*hit));
    m.rod(-.213,.181,d*.288,.213,.181,d*.288,.041,slate,7);
    for(let j=0;j<6;j++)m.rod(-.147+.05*j,.181,d*.291,-.111+.05*j,.181,d*.291,.064,edge,9);
  }
}
function planter(m,c,edge,t){
  const angle=t*2.77;
  for(const d of sides){
    wheel(m,.176,.216,d*.265,.193,c,12,angle,6);
    wheel(m,-.183,.216,d*.265,.193,edge,12,angle,6);
  }
  m.block(0,.263,0,.621,.151,.451,wood);
  m.lathe([[.316,.114,.109,ink],[.389,.149,.139,c],[.66,.264,.25,c],[.701,.269,.255,edge],
    [.68,.233,.226,teak],[.577,.182,.181,teak]],9);
  for(let j=0;j<9;j++){
    const a=j*2.397;
    bead(m,.143*Math.cos(a),.648+j%2*.034,.137*Math.sin(a),.054,j%2?jute:gold);
  }
  const dy=.068*Math.cos(angle*2);
  m.frustum(0,.156+dy,0,.011,.093,.242,steel,9);
  for(let i=0;i<3;i++)m.frustum(0,.113+dy+i*.04,0,.086,.089,.017,c,7);
  for(const d of sides)m.rod(-.251,.263,d*.161,-.483,.663,d*.161,.023,brass,5);
  m.rod(-.483,.663,-.206,-.483,.663,.206,.044,teak,6);
}
function bellows(m,c,edge,t){
  const lift=.161+.093*Math.sin(t*4.611);
  m.group(0,.394,0,.06,()=>{
    m.rod(-.533,0,0,-.266,0,0,.057,steel,8);
    m.rod(-.535,0,0,-.504,0,0,.066,edge,9);
    for(const d of sides){
      m.group(-.309,0,0,0,()=>{
        m.ellipsoid(.303,0,0,.342,.059,.238,c,11,5);
        m.rod(.533,0,0,.787,0,0,.042,wood,7);
        m.rod(.672,0,0,.797,0,0,.048,teak,7);
      },1,0,d*(.197+lift*.749));
      const pt=(j,k)=>[-.263+k*.618,(j-2)*(.021+k*lift*.482),d*(.069+Math.sin(k*2.92)*.116+j%2*.032)];
      for(let i=0;i<4;i++)for(let j=0;j<4;j++){
        m.quad(pt(i,j*.25),pt(i+1,j*.25),pt(i+1,(j+1)*.25),pt(i,(j+1)*.25),i%2?0xac4537:0x723124);
      }
    }
    m.rod(-.274,.005,-.119,-.274,.005,.116,.064,edge,9);
  },1,0,-.643);
}
function drone(m,c,edge,t){
  const beat=.062*Math.sin(t*3.728);
  m.group(0,.499+beat,0,.193*Math.sin(t*2.715),()=>{
    m.ellipsoid(0,0,0,.199,.143,.231,c,10,5);
    m.frustum(0,0,0,.223,.221,.059,edge,10);
    m.ellipsoid(0,.026,.169,.165,.084,.092,ink,9,4);
    for(const d of sides){
      m.ellipsoid(d*.074,.028,.255,.024,.034,.018,glass,7,4);
      m.rod(d*.069,-.086,0,d*.134,-.193,0,.019,steel);
      m.ellipsoid(.131*d,-.198,0,.028,.017,.138,slate,6,3);
    }
    sidesOf((d,k)=>{
      const x=.281*d,z=.234*k;
      m.rod(d*.077,0,.075*k,x,.093,z,.029,c);
      m.frustum(x,.111,z,.042,.048,.113,ink,8);
      hoop(m,x,.184,z,.188,.013,edge,12);
      m.group(x,.176,z,k*d*t*21,()=>{
        m.ellipsoid(0,0,0,.172,.014,.032,sky,8,4);
        bead(m,0,0,0,.042,gold);
      });
    });
    m.frustum(0,-.214,0,.029,.061,.141,brass,9);
    for(let j=0;j<4;j++)bead(m,.041*Math.sin(j*1.571),-.279,.032*Math.cos(j*1.571),.036,gold);
  });
}
function camera(m,c,edge,t){
  for(let j=0;j<3;j++){
    const a=tau*j/3;
    const x=.336*Math.sin(a),z=.31*Math.cos(a);
    m.rod(x,.041,z,0,.518,0,.036,steel,6);
    m.frustum(x,.047,z,.044,.042,.071,ink);
  }
  m.frustum(0,.483,0,.073,.061,.111,brass,9);
  m.group(0,.664,0,.362*Math.cos(t*2.453),()=>{
    m.block(0,0,0,.615,.341,.262,c,.048);
    m.block(-.231,0,.038,.136,.307,.241,ink,.022);
    m.block(.063,.201,0,.19,.091,.171,edge,.023);
    m.rod(.049,0,.112,.049,0,.239,.14,ink,12);
    m.rod(.049,0,.228,.049,0,.277,.139,edge,12);
    m.ellipsoid(.049,0,.277,.112,.116,.047,0x335875,10,5);
    m.ellipsoid(.009,.032,.312,.062,.039,.016,glass,8,4);
    bead(m,.205,.101,.132,.027,red);
    m.block(0,.004,-.126,.35,.213,.054,ink);
    m.box(0,.004,-.154,.304,.157,.016,glass);
    if(t%2.478>2.303)badge(m,.052,.204,.192,.215,pearl);
  });
}
function tideChart(m,c,edge,t){
  m.group(0,.39,0,.078,()=>{
    m.block(0,0,0,.763,.567,.099,c);
    m.box(0,0,.043,.716,.517,.033,jute);
    m.box(.011,0,.066,.624,.454,.016,0x8ad2ce);
    for(let j=0;j<3;j++)m.ellipsoid(.149*Math.cos(j*2.413),.123*Math.sin(j*2.413),.073,.101,.069,.012,jade,7,3);
    const route=[[-.229,.072,.093],[-.076,-.16,.095],[.086,-.077,.098],[.259,.124,.098]];
    stroke(m,route,.011,pearl);
    const f=t*.733%3,i=Math.floor(f),u=f-i;
    const p=route[i].map((a,j)=>a+(route[i+1][j]-a)*u);
    bead(m,...p,.034,red);
    for(const d of sides)m.rod(d*.367,-.323,.039,d*.367,.323,.039,.054,edge);
    badge(m,-.21,.156,.089,.061,ink);
  },1,-.381);
}
const schemes={
  basic:[0x60748f,0xc37f4e,1],fine:[0x3280bc,silver,2],master:[0xc95235,gold,3],grand:[0x6644a4,0x93eff3,4]
};
const animate={ore_sorter:sorter,log_winch:winch,tide_clock:clockFace,spring_trap:spring,
  dowsing_compass:clockFace,bellows_pump:pump,seed_drill:planter,fire_bellows:bellows,
  toolkit:fieldBox,pollinator_drone:drone,camera_rig:camera,tide_chart:tideChart};
export function gadgetArt(m,gadget,t=.184) {
  const {grade,kind}=gadget;
  const [c,trim,count]=schemes[grade];
  if(kind==='toolkit')fieldBox(m,c,trim,count,t);
  else if(kind==='tide_clock'||kind==='dowsing_compass')clockFace(m,kind,c,trim,t);
  else animate[kind](m,c,trim,t);
}
