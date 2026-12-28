import {eye,shade,cheek,pearl,dark,sides,smile} from './shapes.js';
import {bead} from '../../preview-3d/models/figure.js';
import {mantle,walkingLeg} from './shellwork.js';
import {piping} from '../../preview-3d/modelling.js';

// The larger fiddler claw curls inwards. The thumb pivots around the base
// of the palm and meets the fixed finger only at contact.
function claw(m,d,c,edge,snap){
  m.ellipsoid(0,0,0,.148,.162,.13,c,11,7);
  m.curve([[.073*d,.01,-.011,.083,c],[.128*d,.127,-.013,.079],
    [.113*d,.229,.024,.059,edge],[.058*d,.3,.068,.031],[-.014*d,.33,.068,.004]],9);
  m.group(-.084*d,.026,.032,0,()=>{
    m.curve([[0,0,0,.065,c],[-.042*d,.086,.059,.06],[-.024*d,.162,.082,.039,edge],
      [.024*d,.213,.058,.019],[.061*d,.239,.036,.004]],8);
    if(!m.coarse)for(let i=0;i<3;i++)bead(m,d*(-.006+.018*i),.098+.037*i,.074,.021,edge);
  },1,.046,d*(.312-.599*snap));
  if(!m.coarse){
    m.ellipsoid(-d*.072,.029,.117,.02,.041,.011,shade(c,1.821),7,4);
    for(let j=0;j<4;j++){
      const y=.125+.039*j,x=d*(.064-.006*j),z=.012+.012*j;
      m.sweep([[x+d*.019,y,z,.015,c],[x,y,z,.013,edge],[x-d*.026,y-.009,z,.0007,pearl]],6);
    }
    for(const sign of sides)piping(m,t=>[sign*.112*Math.sin(t*Math.PI)*d,
      -.078+.213*t,.112-.041*Math.sin(t*Math.PI)],7,.006,shade(c,1.27),5);
  }
}
const coat={
  fiddler_crab:[0xfc9723,0x278cd1,0xffc23b,0xff7120],
  kelong_crab:[0x247dbf,0x224ba0,0xcaf7fa,0x1f83c1],
  mud_crab:[0x777b38,0x424f31,0xffad54,0x545b34],
  giant_crab:[0xef611b,0xdb4223,0xffb645,0xf67414],
};
export function crab(m,p){
  const {step,key,t,hit}=p;
  const [c,back,k,clamp]=coat[key];
  const fiddle=key==='fiddler_crab',dock=key==='kelong_crab',giant=key==='giant_crab';
  const y=.283+.023*Math.abs(step)+.011*Math.sin(4*t);
  for(const d of sides){
    for(let j=0;j<4;j++){
      const z=j*.116-.221,a=d*(j%2?-step:step);
      const x=d*(.524+.04*Math.sin(j*1.079));
      const knee=y+.037+a*.039;
      if(!m.coarse){
        walkingLeg(m,p,d,[d*.246,y-.029,z*.718],[x,knee+.014,z*1.23],
          [x*1.147,.166+.038*a,z*1.548],[x*1.097+.04*a,.014+.077*Math.max(0,a),z*1.709],c,true);
        continue;
      }
      m.curve([[d*.236,y-.032,z*.716,.059,c],[x*.809,knee,z,.051,k],
        [x,knee-.039,z*1.232,.05,c],[x*1.09,.113+.039*a,z*1.511,.044,shade(c,.778)],
        [x*1.024+.043*a,.022+.079*Math.max(0,a),z*1.618,.006]],7);
    }
  }
  m.ellipsoid(0,y-.056,.058,.377,.153,.247,dock?0xb1ecf9:pearl,12,7);
  if(giant)m.lathe([[y-.063,.251,.204,c],[y-.014,.394,.276,0xf99016],[y+.064,.424,.294,c],
    [y+.155,.382,.27,0xff9522],[y+.251,.282,.226,k],[y+.305,.146,.126,0xffca4b],[y+.327,0,0,k]],18,true,true);
  else m.lathe([[y-.056,.23,.202,c],[y,.404,.298,c],[y+.067,.441,.289,k],[y+.09,.42,.274,back],
    [y+.19,.328,.246,back],[y+.252,.174,.144,shade(back,1.176)],[y+.266,0,0]],17,true);
  if(!m.coarse){
    m.group(0,y-.022,0,0,()=>mantle(m,giant?c:back,false,giant),.978);
    for(let j=0;j<3;j++){
      const r=.89-.115*j;
      piping(m,t=>[Math.sin((t-.5)*2.48)*.385*r,y-.073-.038*j,
        .038+.259*Math.cos((t-.5)*2.48)*r],15,.009,shade(dock?0xb1ecf9:pearl,.765),5);
    }
  }
  for(const d of sides){
    for(let j=0;j<3;j++){
      const x=.228+.059*j;
      if(dock)m.sweep([[d*x,y+.119,-.08,.069,back],[d*(x+.137),y+.179,-.132,.002]],7);
      if(!m.coarse)bead(m,d*x,y+.189-.029*j,-.061+.066*j,.031-j*.007,k);
    }
    const dy=fiddle?.354:giant?.151:.132;
    if(fiddle){
      m.rod(.117*d,y+.123,.157,.136*d,y+dy,.153,.035,k,7);
      bead(m,d*.136,y+dy,.156,.077,k);
    }
    eye(m,.135*d,y+dy,fiddle?.193:giant?.265:.248,.053,giant||key==='mud_crab',dock?0x318392:0x9f4222);
    cheek(m,.2*d,y+(fiddle?.081:.054),giant?.264:.245,giant?.054:.04);
    const master=fiddle&&d===1;
    const ready=.028*Math.sin(6*t)-.08*hit;
    const palm=[d*((giant?.411:.526)-.149*hit),y+(master?.218:fiddle?-.028:giant?.092+.118*d:.132)+ready*d,(giant?.386:.259)+.339*hit];
    m.curve([[d*.24,y+.009,.131,.069,c],[d*.409,y-.051,.226,.062],[...palm,.073,clamp]],7);
    m.group(...palm,-d*.243,()=>claw(m,d,clamp,dock?pearl:k,hit),
      master?1.313:fiddle?.564:dock?.82:giant?1.071:.905,
      (dock?1.136:giant?1.09-.547*d:.305)+.872*hit,(master?-.306:giant?.062:.287)*d);
  }
  smile(m,0,y+(giant?.049:-.024),.308,.057,.012);
  if(giant)m.ellipsoid(-.147,y+.251,.158,.047,.029,.021,0xfff5bd,8,5);
  if(dock) {
    m.group(.069,y+.067,0,0,()=>{
      for(let j=-1;j<2;j++) {
        const a=.133*j;
        m.curve([[-.383,.0,a,.021,0xf1be6c],[-.258,.143,a,.021],[0,.203,a,.019],[.26,.137,a,.02],[.336,0,a,.016]],7);
        m.curve([[a,.019,-.305,.021,0xfade94],[a,.161,-.169,.019],[a,.211,0,.021],[a,.169,.151,.019],[a,.091,.257,.019]],7);
      }
      m.group(.17,.238,-.019,-.342,()=>{
        m.lathe([[-.094,0,0,0xec3531],[-.037,.087,.087,pearl],[.036,.087,.087,0xe43c29],[.095,0,0]],11,true);
      },1,.175,.632);
    },1,0,-.153);
  }
}
function mosquito(m,p) {
  const {t,hit}=p;
  const c=0x8b8096,light=0xe4d7ec;
  m.group(0,.55+.071*Math.sin(t*8)-hit*.221,.219*hit,0,()=>{
    m.curve([[0,-.011,.082,.105,c],[0,.003,-.084,.158,light],[0,.02,-.153,.171,c],
      [0,.046,-.241,.145,light],[0,.092,-.32,.104,c],[0,.13,-.404,.008]],10);
    for(const d of sides){
      m.group(.06*d,.075,-.086,d*.176,()=>{
        m.ellipsoid(.206*d,.012,0,.232,.035,.121,0xffe8bc,12,6);
        m.ellipsoid(.211*d,.031,.003,.19,.024,.09,0xfff6db,9,5);
        if(!m.coarse)m.rod(0,.051,0,d*.366,.049,0,.009,pearl,5);
      },1,.078,d*(.939+.439*Math.sin(t*27)));
      for(let j=0;j<3;j++){
        const z=j*.118-.224;
        m.curve([[d*.079,0,z,.022,dark],[d*.192,-.083,z-.005,.026],[d*.186,-.182,z+.053,.024],[d*.169,-.209,z+.065,.008]],6);
      }
    }
    m.ellipsoid(0,.021,.157,.211,.208,.205,c,13,8);
    for(const d of sides){
      m.curve([[.054*d,.166,.156,.016,dark],[.073*d,.257,.177,.019],[.167*d,.327,.208,.015]],6);
      bead(m,.169*d,.327,.208,.025,dark);
      eye(m,.093*d,.04,.331,.048,true);
      cheek(m,.15*d,-.018,.297,.042);
    }
    smile(m,0,-.056,.362,.039,.009);
    m.curve([[0,.005,.317,.028,dark],[0,.014,.414,.02,dark],[0,.048,.468+.131*hit,.013,dark]],8);
    bead(m,0,.043,.474+.131*hit,.027,dark);
  },1,.164*hit);
}
export function bug(m,p){
  const {key,t,hit,step}=p;
  if(key==='mosquito')return mosquito(m,p);
  const scorp=key.endsWith('scorpion'),sand=key==='sand_scorpion',fuzz=key==='tarantula';
  const c=sand?0xf89c23:scorp?0x7a4885:fuzz?0xd5706c:0xc7693e;
  const k=sand?0xffcc47:scorp?0xc691d6:fuzz?0xffbf8a:0xec935d;
  const shadeC=shade(c,.64);
  const y=.234+.034*Math.abs(step)+.012*Math.sin(5*t);
  if(scorp){
    const tail=[];
    for(let i=0;i<=8;i++){
      const a=i/8,q=a*3.666-.446;
      const x=(1-a)*.136+.125*Math.sin(2*t)*a;
      const u=.39-.249*Math.cos(q)+.078*Math.sin(q);
      const z=-.194-.326*Math.sin(q);
      const point=[x,u+.121*a-hit*.334*a*a,z+hit*.561*a*a];
      tail.push([...point,.059,c]);
      const r=.089+.019*a;
      m.ellipsoid(...point,r,r,r,i%2?c:k,9,6);
    }
    const [x,h,z]=tail[8];
    m.sweep([...tail,[x,h-.051,z+.074,.078,shadeC],[x,h-.128,z+.104,.044],[x,h-.203,z+.089,.003]],8);
  }
  for (const d of sides) {
    for(let j=0;j<4;j++){
      const a=(j%2?-step:step)*d;
      const z=j*.144-.221,x=d*(.452-.021*Math.abs(j-1.5));
      const thickness=fuzz?.068:scorp?.054:.079;
      m.curve([[.124*d,y,z*.777,thickness,c],[x*.726,y+.093+a*.041,z,thickness*1.13],
        [x,y+.044,z*1.32,thickness,k],[x*1.112,.161+.044*a,z*1.483,thickness,shadeC],
        [x*1.163,.084+.069*Math.max(0,a),z*1.554,thickness*.757],[x*(scorp?1.151:1.089),.027+.071*Math.max(0,a),z*1.538,scorp?.014:.032]],7);
    }
    if(scorp){
      m.group(d*(.335-hit*.119),y+.049,.349+hit*.293,-.211*d,()=>claw(m,d,c,k,hit),.681,.555+hit*.685,d*.061);
    }
  }
  m.ellipsoid(0,y+(scorp?0:.067),-.142,.274,.246,.296,shadeC,13,8);
  if(!m.coarse&&scorp)for(let i=-1;i<2;i++)m.ellipsoid(0,y+.139,-.21+i*.098,.186,.072,.035,c,8,5);
  m.ellipsoid(0,y+.041*hit,.149+.082*hit,.226,.203,.212,c,13,8);
  for(const d of sides){
    eye(m,.099*d,y+.037+.041*hit,.334+.082*hit,.049,scorp||hit>.5);
    cheek(m,.151*d,y-.016+.041*hit,.309+.082*hit,.047);
  }
  smile(m,0,y-.041+.041*hit,.359+.082*hit,.039,.012);
}
