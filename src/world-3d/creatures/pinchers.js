import {eye,shade,cheek,pearl,dark,sides,smile} from './shapes.js';
import {bead} from '../../preview-3d/models/figure.js';
import {jointedLeg,spiderFace,abdomen,sting} from './arachnids.js';
import {mantle,walkingLeg} from './shellwork.js';
import {carapace,chela} from './carapace.js';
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
  m.group(0,y,0,0,()=>carapace(m,giant?c:back,c,dock?0xb1ecf9:pearl,
    {tall:giant,spots:!dock}),.899);
  if(!m.coarse){
    m.group(0,y-.022,0,0,()=>mantle(m,giant?c:back,false,giant),.978);
  }
  for(const d of sides){
    for(let j=0;j<3;j++){
      const x=.228+.059*j;
      if(dock)m.sweep([[d*x,y+.119,-.08,.069,back],[d*(x+.137),y+.179,-.132,.002]],7);
      if(!m.coarse)bead(m,d*x,y+.189-.029*j,-.061+.066*j,.031-j*.007,k);
    }
    const dy=fiddle?.354:giant?.115:.102;
    if(fiddle){
      m.rod(.117*d,y+.123,.157,.136*d,y+dy,.153,.035,k,7);
      bead(m,d*.136,y+dy,.156,.077,k);
    }
    m.group(.132*d,y+dy,fiddle?.194:.292,d*.39,()=>{
      if(!fiddle)m.ellipsoid(0,0,-.016,.064,.063,.041,shade(c,.546),11,6);
      eye(m,0,0,.009,.044,giant||key==='mud_crab',dock?0x318392:0x9f4222);
    });
    cheek(m,.206*d,y+.021,.269,giant?.034:.031);
    const master=fiddle&&d===1;
    const ready=.028*Math.sin(6*t)-.08*hit;
    const palm=[d*((giant?.411:.526)-.149*hit),y+(master?.218:fiddle?-.028:giant?.092+.118*d:.132)+ready*d,(giant?.386:.259)+.339*hit];
    m.curve([[d*.24,y+.009,.131,.069,c],[d*.409,y-.051,.226,.062],[...palm,.073,clamp]],7);
    m.group(...palm,-d*.243,()=>chela(m,d,clamp,dock?pearl:k,hit),
      master?1.313:fiddle?.564:dock?.82:giant?1.071:.905,
      (dock?.723:giant?.539-.382*d:.181)+.801*hit,(master?-.306:giant?.062:.287)*d);
  }
  smile(m,0,y-.012,.351,.057,.009);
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
  const y=.234+.034*Math.abs(step)+.012*Math.sin(5*t);
  if(scorp){
    const tail=[];
    for(let i=0;i<=8;i++){
      const a=i/8,q=a*3.666-.446;
      const x=(1-a)*.136+.125*Math.sin(2*t)*a;
      const u=.39-.249*Math.cos(q)+.078*Math.sin(q);
      const z=-.194-.326*Math.sin(q);
      const point=[x,u+.121*a-hit*.334*a*a,z+hit*.561*a*a];
      tail.push(point);
    }
    sting(m,tail,c,k);
  }
  for(const d of sides){
    for(let j=0;j<4;j++){
      const a=(j%2?-step:step)*d;
      const z=j*.158-.227,x=d*(.469-.036*Math.abs(j-1.5));
      const lift=.074*Math.max(0,a)+(j===3?.112*hit:0);
      jointedLeg(m,d,[.107*d,y-.011,.027+z*.381],
        [x*.932,y+.138+.042*a,z*1.15],[x*1.174,.133+.717*lift,z*1.645],
        [x*1.247,.018+lift,z*1.83+.047*a+(j===3?.137*hit:0)],c,fuzz?.058:scorp?.042:.046,k,fuzz);
    }
    if(scorp){
      const x=d*(.359-hit*.114),z=.354+hit*.293;
      m.curve([[d*.108,y,.127,.059,c],[d*.269,y-.031,.211,.048,c],
        [x,y+.024,z,.035,k]],7);
      m.group(x,y+.049,z,-.211*d,()=>chela(m,d,c,k,hit),.673,.562+hit*.681,d*.061);
    }
  }
  m.group(0,y,0,0,()=>abdomen(m,c,k,!scorp,fuzz));
  m.group(0,y+.014*hit,.152+.079*hit,0,()=>{
    spiderFace(m,c,k,scorp||hit>.5,false,scorp);
    smile(m,0,-.033,.232,.039,.006);
  },1,.112*hit);
}
