import {contour} from '../creatures/contour.js';
import {ruff} from '../creatures/detail.js';
import {grin} from './phantoms.js';
import {joint,bead,badge,sides,brass,red,gold,slate,gleam,dark,cream,loop} from './forms.js';
import {gaze,ink,tuft,sculpture} from './finish.js';

const palm=0x59485c,skin=0x766174,lid=0xc3ad9c,black=0x211a2a;
function head(m,c){
  contour(m,[[-.218,0,-.016,-.016],[-.143,.143,-.149,.187],[-.023,.204,-.184,.224],
    [.071,.212,-.183,.197],[.171,.147,-.131,.116],[.196,0,.013,.013]],c,{n:16});
  // A dark, flat mask with a continuous brow and a small, forward lip.
  contour(m,[[.061,0,.011,.011],[.093,.171,-.137,.124],[.144,.185,-.144,.111],
    [.197,.149,-.12,.078],[.221,.082,-.079,.026],[.236,0,-.024,-.024]],palm,{n:14});
  for(const d of sides){
    m.ellipsoid(.073*d,.021,.19,.078,.071,.033,black,10,7);
    gaze(m,d*.077,.028,.214,.041,.961,ink,.242);
    m.curve([[0,.062,.227,.014,skin],[.073*d,.088,.203,.023,lid],
      [.136*d,.082,.166,.019,skin],[.152*d,.062,.113,.014,palm]],8);
    m.ellipsoid(.023*d,-.01,.234,.021,.012,.009,black,7,4);
    m.ellipsoid(.186*d,.034,.005,.047,.067,.049,skin,9,6);
    loop(m,.213*d,-.018,.036,.028,.037,.007,gold,10);
    for(let j=0;j<5;j++)tuft(m,(.181-.013*j)*d,.089-.047*j,.071,.527,d,c,0x625673,-d*(1.414+j*.211));
  }
  m.frustum(0,.128,-.017,.224,.207,.057,red,16);
  m.frustum(0,.099,-.017,.23,.218,.009,gold,16);
  for(let i=-2;i<=2;i++)tuft(m,.048*i,.164,-.062,.51,i<0?-1:1,c,0x5b4c62,-.206*i);
  for(let j=0;j<2;j++)m.curve([[.166,.128,-.058,.036,red],[.244,.139,-.106,.048,red],
    [.296+.049*j,.057+j*.079,-.23,.031,red],[.339+j*.033,-.016+j*.116,-.272,.004,gold]],7);
}
function jacket(m,p,broken){
  const c=p.c;
  m.lathe([[-.28,0,0,c,-.047],[-.222,.151,.125,c,-.069],[-.111,.132,.141,c,-.071],
    [.017,.18,.166,c,-.068],[.161,.237,.18,c,-.053],[.222,.179,.124,c,-.014],
    [.259,.108,.082,c],[.266,0,0,c]],18,true,true);
  for(const d of sides){
    ruff(m,.14*d,.121,.049,d*1.322,.097,.089,.187,c,0x594560,6);
    m.curve([[d*.154,.176,-.079,.038,brass],[.118*d,.09,.102,.039,gold],
      [.159*d,-.053,.172,.026,brass],[.188*d,-.156,.28,.022,red]],8);
  }
  if(broken)return;
  const sash=[[.167,.216,-.076],[.185,.192,.063],[.083,.093,.149],
    [-.057,.019,.14],[-.164,-.078,.062],[-.158,-.136,-.119],[-.051,-.07,-.224],
    [.073,.097,-.226],[.176,.204,-.116],[.167,.216,-.076]];
  m.curve(sash.map(q=>[...q,.056,red]),9);
  for(const d of sides)m.curve(sash.map(([x,y,z])=>[x,y+.039*d,z+(z<0?-.037:.037),.009,gold]),6);
  for(let i=0;i<=2;i++){
    m.curve([[-.173,-.064,-.082,.047,red],[-.23,-.133,-.221,.046,red],
      [-.279-i*.031,-.286+.048*i,-.201,.005,brass]],7);
  }
}
function barrel(m,broken){
  m.lathe([[-.156,0,0,brass],[-.147,.168,.168,brass],[-.133,.178,.178,red],
    [.031,.211,.211,0xaf261f],[.138,.201,.201,red],[.147,0,0,red]],14,true,true);
  for(const d of sides)m.frustum(0,d*.146,0,d>0?.212:.18,d>0?.216:.194,.042,brass,14);
  m.frustum(0,.17,0,.194,.194,.012,broken?dark:cream,14);
  for(let j=0;j<12;j++)m.group(0,0,0,j*.5236,()=>{
    m.rod(-.043,-.128,.174,.057,.141,.206,.01,gleam,5);
    if(!m.coarse)m.rod(-.043,-.128,.174,-.057,.141,.206,.008,gold,5);
    bead(m,0,.141,.211,.016,gold);
  });
  if(broken)m.rod(-.104,.177,.086,.107,.179,-.096,.019,slate,5);
  else {
    badge(m,0,0,.222,.081,gold,7);
    loop(m,0,0,.216,.092,.092,.012,brass,13);
  }
}
function fist(m,d,broken){
  m.ellipsoid(0,.01,0,.072,.073,.061,palm,10,7);
  if(broken)return;
  for(let i=-1;i<=2;i++){
    const x=i*.031-.015;
    m.curve([[x,.036,.003,.021,palm],[x,.029,.038,.024,skin],[x,-.024,.043,.021,palm],
      [x,-.049,.012,.018,skin]],7);
  }
  m.ellipsoid(-.051*d,.018,.052,.031,.039,.029,skin,7,5);
  m.rod(0,0,-.098,0,0,.126,.015,brass,7);
  bead(m,0,0,.134,.035,gold);
}

export function ferryDrummer(m,p){
  const {step,swing,prep,drive,c}=p;
  const note=Math.sin(3*Math.PI*swing)**2;
  const y=.437+.044*Math.abs(step)+.067*prep-.047*note;
  const angle=.206;
  const z=.328;
  for(const d of sides){
    const h=.064+.087*Math.max(d*step,0),front=.112+.118*d*step;
    m.curve([[d*.073,y-.178,-.046,.094,c],[d*.146,y-.213,-.009,.092,c],
      [d*.211,y-.208,front,.081,c],[d*.231,h+.083,front-.119,.071,c],[d*.229,h,front-.038,.05,palm]],9);
    m.ellipsoid(.229*d,h,front,.081,.044,.12,palm,9,6);
    for(let i=-1;i<=1;i++)m.ellipsoid(.229*d+.041*i,h-.021,front+.087,.026,.027,.057,skin,7,5);
  }
  joint(m,p,0,.132,y+.106,.099,.137,broken=>m.group(0,y,0,0,()=>
    sculpture(m,'siamang/sash/'+c+broken,q=>jacket(q,p,broken))));
  m.group(0,y+.351,.046+.041*drive,.184*step,()=>{
    sculpture(m,'siamang/mask/'+c,q=>head(q,c));
    // The exposed throat sac expands with the call.
    const breath=.021*(1+p.beat)+.024*prep;
    m.ellipsoid(0,-.169,.052,.11+breath,.085+breath,.086+breath,0x504256,12,8);
    grin(m,0,-.084,.221,.068,.652+.346*note,false);
  },1,.17*note-.144*prep);
  m.group(0,y-.108,z,0,()=>joint(m,p,2,0,.012,.144,.169,b=>
    sculpture(m,'siamang/barrel/'+b,q=>barrel(q,b))),1,angle);
  for(const d of sides){
    // The alternating hands reach the actual head of the tilted drum.
    // Relax the opposite arm at the ends of the three beat windows.
    const pulse=d===1?swing>1/3&&swing<2/3:swing<=1/3||swing>=2/3;
    const u=pulse?note:0;
    const strike=[d*.099,y+.19,.247],rest=[d*.49,y+.377-.104*d+.098*prep,.155];
    const to=rest.map((v,i)=>v+(strike[i]-v)*u);
    const elbow=[d*(.449-.014*u),y+.104-.157*u,.012+.073*u];
    const draw=b=>{
      m.curve([[.176*d,y+.163,-.046,.097,c],[d*.304,y+.148-.052*u,-.055,.088,c],
        [...elbow,.067,c],[(elbow[0]+to[0])*.5,(elbow[1]+to[1])*.5,.162,.081,c],
        [...to,.049,c]],10);
      ruff(m,...elbow,d*1.367,.084,.063,.119,c,0x655674,5);
      m.group(...to,d*(.227-.227*u),()=>sculpture(m,'siamang/fist/'+d+b,q=>fist(q,d,b)),
        1,-.517+1.552*u,d*.116*(1-u));
    };
    if(d<0)joint(m,p,1,...to,.12,draw);else draw(false);
  }
}
