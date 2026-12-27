// The panel profile changes along the body. The flare at the wheel arches
// narrows into the waist and rolls over the bonnet in one continuous skin.
import { finish,surface,tailoring } from '../surfaces.js';
import { ink,pearl,silver,sides } from './figure.js';

const dark=0x142e41,steel=0x50667b,chrome=0xceecee,glass=0x306089,black=0x171f30;
export const enamel=new Map([...tailoring,[ink,finish.matte],[dark,finish.matte],
  [0x245372,finish.crystal],[0x346184,finish.crystal],[glass,finish.crystal],
  [0xfff9e3,finish.horn],[0xe83935,finish.crystal],[0x19304a,finish.matte]]);

// Each station is [height, half-width, nose, tail, corner radius, enamel].
// Blend the normals along both curves. Keep a sharp transition at the sills.
function shell(m,stations){
  const last=stations.length-1;
  let prev;
  for(let i=0;i<=last;i++){
    const band=stations[i],a=stations[Math.max(i-1,0)],b=stations[Math.min(i+1,last)];
    const row=[];
    for(let corner=0;corner<4;corner++){
      const side=corner<2?1:-1,end=corner===0||corner===3?1:-1;
      for(let s=0;s<=5;s++){
        const angle=(corner+s/5)*Math.PI/2,u=Math.sin(angle),v=Math.cos(angle);
        const x=r=>side*r[1]+r[4]*(u-side),z=r=>end*r[end===1?2:3]+r[4]*(v-end);
        const slope=((x(a)-x(b))*u+(z(a)-z(b))*v)/(b[0]-a[0]);
        row.push([x(band),band[0],z(band),u,slope,v,band[5]]);
      }
    }
    if(prev)for(let j=0;j<row.length;j++){
      const k=(j+1)%row.length;
      m.vertex(...prev[j]);m.vertex(...prev[k]);m.vertex(...row[k]);
      m.vertex(...prev[j]);m.vertex(...row[k]);m.vertex(...row[j]);
    }
    if(i===0||i===last){
      const p=i?1:-1;
      for(let j=0;j<row.length;j++){
        const k=(j+row.length+p)%row.length;
        m.vertex(0,band[0],(band[2]-band[3])*.5,0,p,0,band[5]);
        m.vertex(row[j][0],band[0],row[j][2],0,p,0,band[5]);
        m.vertex(row[k][0],band[0],row[k][2],0,p,0,band[5]);
      }
    }
    prev=row;
  }
}

export function pressedPanels(m,bus,c,end){
  const low=bus?0x559430:0x075d52;
  shell(m,[
    [.153,.482,end-.084,end-.073,.148,dark],[.177,.548,end-.019,end-.017,.162,dark],
    [.215,.584,end+.016,end+.011,.153,steel],[.243,.594,end+.021,end+.015,.143,dark],
    [.291,.605,end+.008,end+.012,.142,dark],[.323,.603,end,end,.167,low],
    [.42,.607,end,end-.004,.153,c],[.503,.608,end-.024,end-.014,.16,c],
    [.542,.604,end-.038,end-.019,.177,c],[.576,.593,end-.059,end-.039,.194,c],
    [.614,.572,end-.101,end-.067,.199,c],[.626,.553,end-.14,end-.089,.19,c]
  ]);
  for(const d of sides){
    m.curve([[d*.586,.506,-end+.108,.028,pearl],[d*.612,.497,-end+.243,.027],
      [d*.608,.484,.024,.023],[d*.612,.497,end-.223,.021],[d*.58,.504,end-.108,.011]],7);
    m.ellipsoid(.429*d,.408,end-.013,.161,.081,.056,dark,14,7);
    m.ellipsoid(.429*d,.415,end+.004,.139,.063,.055,chrome,14,7);
    for(const j of sides){
      const x=d*(.423+j*.052);
      m.rod(x,.416,end+.04,x,.416,end+.057,.039,glass,12);
      m.rod(x,.416,end+.056,x,.416,end+.062,.029,0xffefb3,12);
    }
    m.curve([[d*.31,.35,end+.018,.008,chrome],[d*.421,.357,end+.036,.009],
      [d*.538,.377,end+.043,.008]],7);
    m.ellipsoid(.45*d,.407,-end+.019,.145,.087,.065,0xbe2c30,14,7);
    m.ellipsoid(.452*d,.433,-end-.024,.086,.014,.022,0xffecd5,10,5);
    const x=bus?.691:.689,z=bus?.977:.427,h=bus?1.071:.819;
    m.curve([[.531*d,h-.143,z-.025,.03,dark],[.611*d,h-.086,z+.007,.023],
      [x*d,h-.034,z,.023]],8);
    m.ellipsoid(x*d,h,z,bus?.074:.104,bus?.112:.067,.062,c,14,8);
    m.ellipsoid(x*d,h,z-.037,bus?.066:.096,bus?.105:.059,.041,dark,14,7);
    m.ellipsoid(x*d,h,z-.052,bus?.054:.085,bus?.094:.05,.033,chrome,14,7);
    m.rod(x*d-.032,h-.02,z-.084,x*d+.023,h+.026,z-.084,.007,pearl,5);
    m.rod(d*.556,.205,.113,d*.553,.205,-.118,.039,dark,8);
  }
  m.ellipsoid(0,.384,end,.273,.091,.039,dark,22,8);
  for(let i=-1;i<=1;i++){
    m.curve([[-.23,.384+.033*i,end+.018,.006,silver],[0,.384+.032*i,end+.044,.009],
      [.23,.384+.033*i,end+.018,.006]],6);
  }
  for(const d of sides)m.block(0,.259,d*(end+.022),.263,.091,.031,dark,.012);
  if(bus)return;
  // Separate bonnet and rear deck. Broad rolled shoulders taper around
  // the seat so the trim and steering wheel remain visible from above.
  shell(m,[[.605,.581,.913,-.263,.194,c],[.636,.566,.893,-.287,.181,c],
    [.672,.533,.838,-.321,.176,c],[.694,.406,.763,-.358,.142,c],
    [.706,.271,.659,-.386,.113,c],[.713,.146,.591,-.399,.073,c]]);
  shell(m,[[.612,.582,-.409,.909,.162,c],[.658,.552,-.444,.883,.139,c],
    [.72,.506,-.509,.856,.13,c],[.759,.439,-.553,.804,.087,c]]);
  for(const d of sides){
    m.curve([[.439*d,.612,.887,.009,low],[.391*d,.682,.701,.009,c],
      [.323*d,.704,.503,.011,0x35bc90],[.312*d,.7,.374,.004]],7);
    m.curve([[.578*d,.636,.368,.031,c],[.555*d,.834,.197,.041],
      [.525*d,1.026,-.023,.038],[.501*d,1.145,-.301,.044]],10);
    m.curve([[.608*d,.382,.307,.006,dark],[.612*d,.456,.327,.006],
      [.607*d,.531,.326,.006],[.596*d,.607,.284,.006]],6);
  }
}
export function tyre(m,scooter){
  const rim=scooter?.049:.078,r=scooter?.132:.207;
  surface(m,finish.matte,()=>{
    m.group(0,0,0,0,()=>m.lathe([
      [-rim,0,0,black],[-rim,r*.764,r*.764,black],[-rim*.867,r*.922,r*.922,0x293242],
      [-rim*.581,r,r,0x292c39],[rim*.564,r,r,0x202632],[rim*.881,r*.934,r*.934,0x383d46],
      [rim,r*.807,r*.807,0x1d2334],[rim,r*.666,r*.666,black],[rim,0,0,black]
    ],24,true),1,Math.PI/2);
  });
  m.rod(0,0,rim,0,0,rim+.011,r*.678,steel,22);
  m.rod(0,0,rim+.011,0,0,rim+.013,r*.584,black,22);
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3;
    m.group(0,0,rim+.013,0,()=>{
      m.sweep([[0,.128*r,0,.094*r,silver],[0,.359*r,0,.089*r,chrome],
        [.085*r,.594*r,0,.043*r,silver]],7,true);
    },1,0,a);
  }
  m.rod(0,0,rim+.013,0,0,rim+.031,r*.259,silver,14);
  m.rod(0,0,rim+.031,0,0,rim+.036,r*.142,dark,12);
}

export function cabin(m,c){
  // A shallow visor keeps the driver's smile in view from high angles.
  shell(m,[[1.527,.537,.192,1.137,.157,dark],[1.576,.603,.213,1.185,.173,c],
    [1.662,.611,.218,1.19,.18,pearl],[1.698,.573,.189,1.134,.174,pearl],
    [1.729,.467,.114,1.039,.149,pearl],[1.742,.334,.04,.91,.126,pearl]]);
  for(const d of sides){
    // The two return rails frame the cab without running a bar through
    // the face as the player orbits from the horizontal to a high view.
    m.curve([[.555*d,1.59,.105,.084,pearl],[.563*d,1.56,.377,.058,pearl],
      [.548*d,1.424,.756,.045,c],[.54*d,1.16,1.011,.046,c],
      [.55*d,.932,1.078,.041,dark],[.552*d,.634,1.106,.061,dark]],12);
    m.curve([[.557*d,.588,1.111,.019,c],[.568*d,.931,1.085,.023],
      [.554*d,1.127,1.047,.019]],8);
    m.curve([[.585*d,.641,.161,.047,dark],[.58*d,1.118,.154,.042],
      [.568*d,1.574,.147,.044]],9);
    m.curve([[.585*d,.641,.161,.047,dark],[.58*d,1.118,.154,.042],
      [.568*d,1.574,.147,.044]],9);
    m.curve([[.569*d,.624,.119,.042,c],[.574*d,.609,.936,.037],
      [.551*d,.615,1.105,.039]],9);
    m.curve([[.585*d,1.483,-1.056,.031,c],[.573*d,1.517,.184,.034],
      [.57*d,1.486,.431,.021]],9);
    m.rod(.523*d,.781,1.11,.474*d,.946,1.09,.007,chrome,6);
    m.rod(.5*d,.798,1.112,.472*d,.891,1.099,.004,pearl,6);
    m.rod(.387*d,.643,1.112,.251*d,.728,1.143,.014,steel,7);
    m.rod(.441*d,.683,1.148,.086*d,.751,1.152,.012,dark,7);
    m.rod(.567*d,.592,.24,.552*d,1.573,.21,.029,dark,10);
    m.curve([[d*.588,.592,.262,.019,steel],[d*.602,.827,.237,.013,chrome],
      [d*.581,1.442,.211,.012,chrome]],7);
    surface(m,finish.leather,()=>{
      m.ellipsoid(.174*d,.72,.478,.235,.091,.211,0x395a72,14,6);
      m.ellipsoid(.177*d,.89,.267,.2,.28,.059,0x33576a,16,7);
    });
    if(d>0){
      m.block(.577,.729,.697,.067,.249,.862,0x609240,.033);
      m.block(.578,.836,.688,.078,.078,.848,0x7fc03a,.027);
      m.block(.61,.768,.701,.027,.034,.796,pearl,.013);
      m.rod(.59,.813,.396,.604,.814,.624,.019,chrome,8);
    }
    for(let j=0;j<3;j++)m.block(d*.594,1.255+.082*j,-.517,.026,.018,1.042,steel,.009);
  }
  m.rod(0,.863,.884,0,.65,1.049,.063,dark,14);
  m.block(0,.669,1.067,1.071,.145,.192,dark,.051);
  m.ellipsoid(0,.738,1.028,.307,.083,.112,steel,16,7);
}
