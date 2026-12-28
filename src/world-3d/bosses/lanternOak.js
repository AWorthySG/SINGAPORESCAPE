// Twelve Oaks. The gold between the ribs is visible through the whole cage
// including from behind. The crown tilts at the joint, leaving the feet planted.
import {spray} from '../../preview-3d/models/groves/newGrowth.js';
import {joint,rosette,sides,cream,gold} from './forms.js';
import {tau,sculpture} from './finish.js';
import {crown,frill} from '../../preview-3d/models/groves/foliage.js';

const moss=[0x1c3823,0x285329,0x518128,0x92ae2a,0xd6dd39];
const dark=0x321b29,wood=0x8c4725,light=0xbd7737,rim=0xe8ad51;
function crownPad(m,x,y,z,w,i) {
  m.group(x,y,z,i*.68,()=>{
    crown(m,moss,w,w*.413,i,true);
    if(m.coarse)return;
    for(let j=0;j<6;j++){
      const a=j*tau/6;
      m.group(.663*w*Math.sin(a),.006*w,.664*w*Math.cos(a),a,()=>{
        spray(m,moss,w*(.481+.068*Math.sin(i+j)),i+.267*j);
      });
    }
    m.group(0,.327*w,0,0,()=>frill(m,moss,.891*w,9,.082,i*.416,true));
  });
}
function bower(m,p,broken){
  for(let i=0;i<12;i++){
    const lower=i%2===0;
    const r=lower?.531:.341,h=(lower?.243:.406)+.051*Math.sin(i*4.228);
    const w=lower?.148:.193;
    m.group(0,0,0,(i+.5)*tau/12,()=>{
      if(broken&&i%3===0){
        m.curve([[0,-.141,.163,.041,wood],[0,.017,.241,.027,p.c],[.02,.071,.311,.019,rim]],7);
        return;
      }
      m.curve([[0,-.173,.157,.031,p.c],[0,-.033,.231,.036,light],[0,h*.443,r*.782,.029,wood],
        [0,h*.711,r*.9,.024,light],[0,h,r,.016,wood]],8);
      for(const d of sides)m.curve([[0,h*.413,r*.749,.019,p.c],
        [d*w*.343,h*.676,r*.974,.018,light],[d*w*.757,h*.885,r,.011,wood]],6);
      if(!m.coarse)m.curve([[0,-.112,.218,.004,rim],[0,.013,.262,.009,light],
        [0,h*.483,r*.811+.022,.007,rim],[0,h*.83,r+.012,.001,rim]],5);
      crownPad(m,0,h,r,w,i);
    });
  }
  if(!broken){
    for(const d of sides){
      m.curve([[0,-.099,0,.097,p.c],[d*.034,.223,.014,.071,wood],[d*.111,.491,-.047,.032,light]],8);
      crownPad(m,d*.117,.519-.034*d,-.046,.217,d);
    }
  }
}
function lantern(m,p,chip) {
  const c=p.c;
  m.lathe([[.042,0,0,c],[.053,.359,.352,c],[.173,.313,.298,wood],
    [.35,.2,.188,dark],[.587,.157,.153,dark],[.74,.176,.176,c],[.784,0,0]],15,true);
  if(!chip){
    m.ellipsoid(0,.647,0,.183,.204,.187,0xf49622,14,8);
    m.ellipsoid(0,.773,0,.225,.106,.22,0xffc847,14,8);
  }
  for(let i=0;i<12;i++)m.group(0,0,0,tau*(i+.5)/12,()=>{
    if(chip&&i%3===1)return;
    const y=i%2?.156:.261;
    m.curve([[0,.032,.365,.064,c],[0,.109,.322,.061,wood],[.017,.308,.216,.047,c],
      [0,.527,.188,.039,wood],[0,.65,.211,.034,light],[0,.765,.274,.029,wood],
      [0,.857,.363,.023,light]],8);
    m.curve([[0,.079,.409,.009,light],[0,.211,.319,.018,light],[.016,.32,.261,.014,rim],
      [0,.52,.223,.011,light],[0,.638,.242,.01,rim],[0,.755,.303,.008,light],[0,.843,.388,.004,rim]],6);
    if(i%2===0){
      if(!m.coarse)m.curve([[0,.3,.253,.018,wood],[.066,.374,.221,.013,light],[.099,.401,.178,.007,wood]],6);
      rosette(m,.034,y+.023,.381-y*.253,.147,moss[3],6,-.298,.331);
    }
    if(!chip&&i%2===1)m.ellipsoid(-.061,.767,.207,.038,.072,.028,0xffed87,8,5);
  });
  for(const [y,r] of [[.637,.235],[.77,.298],[.866,.391]]){
    const points=[];
    for(let i=0;i<=24;i++)points.push([Math.sin(i*tau/24)*r,y,Math.cos(i*tau/24)*r,.014,light]);
    m.curve(points,6);
  }
  for(const d of sides){
    m.group(.086*d,.564,.229,.347*d,()=>{
      m.ellipsoid(0,0,0,.102,.055,.045,dark,10,6);
      m.ellipsoid(.003*d,0,.036,.063,.032,.019,chip?0xbe5424:gold,11,6);
      if(!chip)m.ellipsoid(.005*d,.003,.043,.046,.026,.017,cream,10,5);
      m.curve([[-.1*d,.014,.044,.017,dark],[0,.042,.052,.026,dark],[.138*d,.081,-.004,.004,dark]],7);
    },1,0,.228*d);
  }
}
function feet(m,p,chip){
  for(let i=0;i<9;i++){
    const a=(i+.5)*tau/9;
    const slam=i===8;
    if(chip&&(slam||i%3===1))continue;
    const h=.06+.076*Math.max(0,p.step*Math.sin(a))+(slam?.197*p.prep:0);
    const z=.487+.036*Math.cos(i*3)+(slam?.389*p.drive:0);
    m.group(0,0,0,a,()=>{
      m.curve([[0,.286,.206,.063,p.c],[0,.172,.308,.084,wood],[0,h+.064,z*.807,.079,light],
        [0,h,z,.068,wood],[0,h-.034,z+.087,.012,p.c]],8);
      for(const d of sides)m.curve([[0,.189,z*.691,.011,light],[d*.047,h+.107,z*.872,.011,rim],
        [d*.047,h+.034,z+.043,.009,light],[d*.036,h-.018,z+.068,.003,wood]],6);
      rosette(m,0,h+.155,z*.841,.112,moss[3],6,-.358);
    });
  }
}
export function lanternOak(m,p){
  const tilt=.079*p.drive-.043*p.prep;
  joint(m,p,1,-.176,.113+.197*p.prep,.465+.364*p.drive,.156,chip=>feet(m,p,chip));
  m.group(0,0,.035*p.drive,0,()=>{
    joint(m,p,0,-.066,.406,.23,.165,chip=>
      sculpture(m,'oaks/trunk/'+p.c+'/'+chip,q=>lantern(q,p,chip)));
    m.group(0,.678+.018*p.beat-.057*p.drive,.011,.067*p.beat,()=>{
      joint(m,p,2,.067,.246,.218,.198,chip=>
        sculpture(m,'oaks/crown/'+p.c+'/'+chip,q=>bower(q,p,chip)));
    },1,.143*p.drive,.04*p.beat);
  },1,tilt,.022*p.step);
}
