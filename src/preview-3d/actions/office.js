import { drink } from '../models/tools.js';
import { gold,gleam,ink,pearl,steel,brass,leather,red,mint,green,blue,teal,silver,pink,
  sides,tau,bead,loop,badge,stroke,star,pos,ripple,fountain,ease,unit } from './shapes.js';

const chalk=0xfaffdc,violet=0x9e6dde,slate=0x295878;
function tick(m,t,r,c=red) {
  const a=unit(t/.324),b=unit((t-.324)/.676);
  if(a>0)m.rod(-r,r*.124,0,-r+.691*r*a,r*.124-r*.808*a,0,.161*r,c,7);
  if(b>0)m.rod(-r*.309,-r*.684,0,(-.309+1.494*b)*r,(-.684+1.741*b)*r,0,.163*r,c,7);
}
function chalkboard(m,t,quiz){
  m.block(0,0,0,.66,.481,.062,leather,.022);
  for(const d of sides)m.group(0,0,.031*d,d>0?0:Math.PI,()=>{
    m.box(0,0,0,.614,.432,.027,teal);
    if(quiz){
      stroke(m,[[-.09,.061,.026],[-.063,.131,.026],[.057,.139,.026],[.103,.091,.026],[.089,.046,.026],
        [.006,-.01,.026],[.006,-.051,.026]],.02,chalk,6,true);
      bead(m,.006,-.133,.026,.025,chalk);
      for(const s of sides)for(let i=0;i<3;i++)bead(m,s*.23,.092*(i-1),.021,.022,i===2?gold:mint);
    }else{
      stroke(m,[[-.221,.177,.026],[-.221,-.144,.026],[.233,-.144,.026]],.011,chalk,4);
      for(let j=0;j<5;j++)m.box(-.158+.071*j,-.073,.021,.046,.14,.013,0x44887f);
      const path=[[-.208,-.118,.037],[-.138,.008,.037],[-.047,.062,.037],[.059,.043,.037],[.201,.162,.037]];
      stroke(m,path.slice(0,2+Math.floor(t*3)),.016,gleam,6);
    }
  });
}
function sheet(m,c,t,mark=false){
  m.block(0,0,0,.414,.524,.033,pearl,.008);
  for(const d of sides)m.group(0,0,.018*d,d===1?0:Math.PI,()=>{
    m.box(-.062,.179,0,.207,.066,.014,c);
    for(let j=0;j<4;j++){
      const y=.073-.078*j;
      m.box(-.14,y,0,.041,.041,.009,steel);
      m.box(.042,y,0,j%2?.207:.246,.011,.011,ink);
      m.box(.023,y-.021,0,.213,.007,.011,steel);
    }
    if(mark)m.group(.029,.027,.016,0,()=>tick(m,t,.206));
  });
}
export function tuition_teacher(m,o) {
  const {hit,t,slot,v}=o,grade=slot==='B',check=slot==='T';
  const mark=ease(t,.076,.633);
  if(hit){
    for(const d of sides)m.group(d*.466,.527+.39*v,.018,d*.541,()=>{
      if(grade||check){
        loop(m,0,0,0,.27,.26,.024,red,15);
        m.group(0,.016,.028,0,()=>tick(m,mark,.169));
      }else sheet(m,violet,mark,true);
    },v*(grade?1.341:.757),-.233,d*(.42-.48*t));
    if(grade)fountain(m,o,7,(i,u)=>badge(m,0,0,0,.103,i%2?gold:red,5),1.422,.989);
    return;
  }
  if(slot==='C'){
    m.group(.694,.412,.273,-.433,()=>drink(m),v*1.263);
    for(let i=0;i<4;i++)star(m,.676+.182*Math.sin(i*2+t),.927+t*.446+.083*i,.36,.077*v,mint);
  }else if(slot==='X'||slot==='Z'){
    m.group(-.644-.15*v,.542+.301*v,.122,-.665,()=>chalkboard(m,t,slot==='X'),v*1.067,-.243,-.248+.22*t);
  }else if(grade){
    for(const d of sides)m.group(...pos(d*1.21,.966,.513+.287*v),d*.844,()=>sheet(m,violet,mark,true),v,-.11,d*.199);
    for(let i=0;i<3;i++)star(m,(i-1)*.227,1.719+v*.156+(i===1?.086:0),.083,.127*v,gleam);
  }else{
    m.group(.736,.716,.341,.876,()=>tick(m,mark,.253),v);
  }
}

function seal(m,size=1){
  m.group(0,0,0,0,()=>{
    m.frustum(0,.041,0,.196,.181,.077,red,12);
    m.frustum(0,.094,0,.181,.069,.051,brass,12);
    m.frustum(0,.184,0,.051,.041,.161,leather,8);
    m.ellipsoid(0,.26,0,.106,.093,.106,red,9,5);
    m.frustum(0,.139,0,.07,.07,.04,gold);
  },size);
}
function stamp(m,t,v){
  const b=ease(t,.09,.389),down=1-b+.547*ease(t,.41,.81);
  m.group(0,0,0,0,()=>sheet(m,slate,t,false),v*1.45,-Math.PI/2);
  m.group(0,.054+.886*down,0,0,()=>seal(m),1.25*v,-.211*down);
  if(b<.977)return;
  ripple(m,.236+.114*(1-v),.043,.045*v,red);
  m.group(0,.05,0,0,()=>tick(m,1,.129),v,-Math.PI/2);
}
function file(m,open){
  m.block(0,0,0,.562,.408,.056,brass,.012);
  m.box(-.159,.211,0,.214,.067,.044,gold);
  m.group(0,.007,.045,0,()=>sheet(m,teal,1),.739);
  m.group(0,-.188,.068,0,()=>{
    m.block(0,.177,0,.565,.354,.045,gold,.012);
    m.box(-.112,.233,.025,.261,.086,.018,pearl);
    m.box(-.132,.233,.038,.167,.027,.011,leather);
    m.box(.206,.168,.024,.028,.304,.029,red);
  },1,open*.991);
}
export function civil_servant(m,o){
  const {v,hit,t,slot}=o;
  const approval=slot==='B',front=hit?.313:.752;
  if(slot==='C'){
    m.group(0,0,front,0,()=>{
      m.block(0,.279,0,1.056,.533,.224,slate,.041);
      m.block(0,.558,0,1.144,.074,.351,brass,.027);
      for(const d of sides){
        m.box(0,.126,d*.114,.939,.026,.014,gold);
        m.box(0,.342,d*.114,.648,.197,.012,pearl);
        m.group(0,.339,d*.138,d===1?0:Math.PI,()=>tick(m,ease(t,.146,.466),.088));
      }
      m.group(.351,.597,0,0,()=>seal(m,.692));
      m.box(-.267,.604,0,.273,.023,.262,pearl);
    },v);
  }else if(approval||slot==='T'&&hit){
    m.group(hit?.294:-.592,.051,front,.59,()=>stamp(m,t,v),approval?1.281:.986);
    if(approval&&t>.376)for(let i=0;i<6;i++){
      const a=i*tau/6;
      star(m,...pos(a,.343+.484*t,.126+(t-.376)*1.343),.106*v,i%2?gleam:red);
    }
  }else if(slot==='T'){
    m.group(-.69,.947,.233,-.624,()=>sheet(m,slate,ease(t,.226,.59),true),v*1.269,-.216,.177);
  }else{
    const open=ease(t,.055,.636);
    m.group(-.497,.64+.271*v,front,-.769,()=>file(m,slot==='X'?1-open:open),v*1.179,-.235,.093*v);
    if(slot==='X'&&t>.42)ripple(m,.776*t,.017,.096*v,teal);
  }
}

function token(m,c=gold) {
  m.rod(0,0,-.036,0,0,.036,.149,brass,11);
  for(const d of sides){
    m.rod(0,0,.036*d,0,0,.047*d,.124,c,11);
    badge(m,0,0,.049*d,.091,gleam,5);
  }
}
function growth(m,t,hockey){
  const h=hockey?[.091,.127,.166,.329,.711]:[.171,.311,.243,.49,.597];
  const points=[];
  for(let i=0;i<5;i++){
    const a=(i-2)*.146,y=.004+h[i]*ease(t,.038+i*.069,.37+i*.066);
    m.block(a,y*.5,0,.104,y,.134,i===4?gold:i===2?blue:teal,.014);
    points.push([a,.052+y,.094]);
  }
  stroke(m,points,.024,gleam,5,true);
  const [x,y,z]=points[4];
  stroke(m,[[x-.112,y-.029,z],[x,y,z],[x-.012,y-.136,z]],.021,gleam);
}
function wedge(m,i){
  const c=[red,blue,gold,mint][i];
  for(let n=0;n<5;n++){
    const a=(i*5+n)*tau/20,p=pos(a+.014,.282),q=pos(a+.295,.282);
    const top=p=>[p[0],.087,p[2]];
    m.tri([0,0,0],p,q,c);
    m.tri([0,.087,0],top(q),top(p),c);
    m.quad(p,q,top(q),top(p),c);
    if(n===0||n===4){
      const r=n===0?p:q;
      m.quad([0,0,0],[0,.087,0],top(r),r,c);
    }
  }
}
export function financial_advisor(m,o){
  const {hit,slot,t,v}=o;
  const past=slot==='B',grow=slot==='X';
  if(slot==='C'){
    m.group(.679,.713,.386,.526,()=>{
      for(let i=0;i<4;i++)m.group(...pos((i+.5)*tau/4,.057*v),0,()=>wedge(m,i));
    },1.26*v,-1.071,t*1.84);
  }else if(grow||past){
    for(const d of past?sides:[-1])m.group(.812*d,.054,.282,d*.824,()=>growth(m,t,false),v*(past?1.228:1));
    if(hit)fountain(m,o,past?9:4,i=>token(m,i%3?gold:silver),1.214,1.061);
  }else if(slot==='T'){
    m.group(-.761,.471,.2,-.789,()=>{
      m.block(0,0,0,.461,.499,.315,slate,.042);
      m.block(0,0,.156,.382,.406,.067,silver,.026);
      m.rod(0,0,.18,0,0,.241,.108,steel,10);
      for(let i=0;i<3;i++)m.group(0,0,.248,0,()=>m.box(0,0,0,.204,.03,.042,ink),1,0,t*2+i*Math.PI/3);
      for(const d of sides)m.box(.194,d*.112,.19,.048,.07,.045,gold);
    },v,-.097);
    star(m,-.62,1.069+.239*t,.222,.147*v,gleam);
  }else{
    for(let i=0;i<4;i++){
      const k=ease(t,i*.103,i*.103+.321);
      m.group(-.665,.153+.119*i+(1-k)*.834,.203+i*.035,t*1.4,()=>token(m),v,-1.57*k);
    }
    if(hit)ripple(m,.673*t,.05,.05*v,gold);
  }
}

function townhouse(m,c){
  m.block(0,.251,0,.561,.47,.392,c,.019);
  m.box(0,.249,0,.617,.043,.43,pearl);
  for(const d of sides){
    m.group(d*.149,.543,0,0,()=>{
      m.box(0,0,0,.376,.079,.494,red);
      for(let i=-2;i<=2;i++)m.box(0,.041,.087*i,.391,.02,.027,brass);
    },1,0,-d*.451);
    m.group(0,0,d*.196,d===1?0:Math.PI,()=>{
      m.box(0,.124,0,.127,.214,.042,leather);
      bead(m,.036,.135,.027,.013,gold);
      for(const s of sides)for(const y of [.126,.38]){
        m.box(s*(y>.25?.131:.173),y,0,.123,.154,.027,pearl);
        m.box(s*(y>.25?.131:.173),y,.019,.094,.119,.021,slate);
      }
    });
  }
}
function key(m){
  loop(m,0,.192,0,.148,.148,.046,gold,12);
  m.block(0,-.133,0,.089,.415,.086,gold,.018);
  for(const y of [-.14,-.27])m.box(.08,y,0,.138,.072,.079,brass);
}
function calendar(m){
  m.block(0,0,0,.662,.484,.061,pearl,.027);
  m.box(0,.171,0,.659,.105,.084,red);
  for(const d of sides){
    m.rod(d*.204,.164,0,d*.204,.301,0,.029,ink,6);
    for(let j=0;j<3;j++)for(let i=0;i<5;i++)
      m.box((i-2)*.122,.055-j*.111,.032*d,.081,.067,.029,i===3&&j===1?red:steel);
    loop(m,.123,-.051,d*.063,.092,.091,.021,red,12);
  }
}
export function property_agent(m,o){
  const {hit,slot,v,t}=o,close=slot==='B';
  if(close||slot==='T'){
    for(const d of close?sides:[-1])m.group(d*(hit?.69:.769),.53+.396*v,.286,d*.796+3.14*t,
      ()=>key(m),v*1.38,-.182,d*(.271-.74*t));
    if(close){
      if(hit)fountain(m,o,8,i=>token(m),1.312,1.142);
      else m.group(0,.231,.756,.09,()=>sheet(m,teal,ease(t,.295,.56),true),1.258*v,-1.022);
    }
  }else if(slot==='C'){
    m.group(.711,.542+.281*v,.331,.851,()=>calendar(m),v,-.166);
  }else if(slot==='X'){
    for(let i=0;i<5;i++){
      const a=(i-2)*.936,d=hit?.712:.817;
      m.group(...pos(a,d,.144),a,()=>{
        const k=i%2?slate:teal;
        m.frustum(0,.094,0,.129,.067,.231,k);
        bead(m,0,.281,0,.101,pearl);
        m.rod(.058,.116,0,.173,.254+.062*Math.sin(t*11+i),0,.036,k);
      },v);
    }
  }else m.group(-.754,.029,.441,-.708+t*.294,()=>townhouse(m,0xffcb78),1.232*v);
}

function mail(m,c){
  m.block(0,0,0,.398,.261,.044,pearl,.014);
  for(const d of sides){
    const z=.024*d;
    m.tri([-.193,.129,z],[.193,.129,z],[0,-.013,z],c);
    stroke(m,[[-.19,-.117,z],[0,.009,z],[.19,-.117,z]],.008,steel,4);
    m.rod(0,.003,z,0,.003,z*1.73,.034,red,8);
  }
}
function fruit(m,d){
  const x=d*.124;
  bead(m,x,0,0,.119,red);
  bead(m,x+.057,.061,.086,.023,pearl);
  m.rod(x,.09,0,0,.339,0,.019,green,5);
  m.ellipsoid(-x*.63,.341,.007,.133,.047,.066,mint,7,3);
}
function parasol(m,t){
  m.rod(0,0,0,0,.853,0,.028,brass);
  const r=.461*ease(t,.02,.349);
  for(let j=0;j<10;j++){
    const a=j*tau/10,p=pos(a,r,.67),q=pos(a+tau/10,r,.67),c=j%2?pearl:red;
    m.tri(p,q,[0,.857,0],c);
    m.tri(p,q,pos(a+tau/20,r,.568),c);
  }
  bead(m,0,.861,0,.044,gold);
}
export function middle_manager(m,o){
  const {hit,slot,v,t}=o;
  if(slot==='Z'){
    m.group(-.554,.651+.506*v,hit?.283:.566,-.624,()=>{for(const d of sides)fruit(m,d);},v,-.104,Math.sin(8*t)*.49);
  }else if(slot==='C'){
    m.group(.72,.017,.063,-.521,()=>parasol(m,t),v*1.166,-.11,-.209);
    ripple(m,.947,.011,.096*v,blue);
  }else if(slot==='X'){
    m.group(-.481,.714,.597,-.836,()=>{
      for(const s of sides)m.group(s*(.122+.282*(1-ease(t,.043,.433))),.066*s,.012,0,
        ()=>loop(m,0,0,0,.221,.142,.04,s===-1?blue:gold,14),1,s*.545,.341);
    },v*1.122,.133,t*2);
  }else if(slot==='B'){
    for(let i=0;i<7;i++){
      const b=i-3,a=b*.606;
      const r=hit?.348+t*.719:.551+ease(t,.29,.771)*.542;
      m.group(...pos(a,r,.301+v*.206+.131*Math.sin(i*2)),a,()=>mail(m,i%2?blue:gold),v,-.242-t*.48,b*.121);
    }
  }else{
    m.group(.65,.662,.36+t*.398,.617,()=>mail(m,mint),v*1.48,-.333);
    for(let i=0;i<3;i++)m.group(0,.051,.694+(i*.251+.309*t),0,()=>{
      stroke(m,[[-.167,0,-.148],[0,0,0],[.167,0,-.148]],.044,i===1?gold:teal);
    },v);
  }
}
function flight(m,c){
  m.frustum(0,.139,0,.121,.092,.364,pearl,11);
  m.frustum(0,.419,0,.113,.017,.214,c,11);
  m.frustum(0,-.062,0,.109,.081,.083,ink,8);
  m.frustum(0,-.234,0,.002,.077,.316,gold,7);
  for(const d of sides){
    m.rod(0,.17,.093*d,0,.17,.117*d,.083,slate,10);
    m.rod(0,.17,.119*d,0,.17,.125*d,.059,blue,9);
    m.tri([.091*d,.18,0],[.223*d,-.092,0],[.082*d,-.022,0],c);
  }
}
function laptop(m,t){
  m.block(0,0,0,.579,.038,.372,silver,.016);
  for(let i=-2;i<=2;i++)m.box(i*.091,.021,0,.058,.023,.232,ink);
  m.group(0,0,-.164,0,()=>{
    m.block(0,.201,0,.579,.395,.061,steel,.022);
    m.box(0,.207,.033,.511,.337,.026,ink);
    for(let i=0;i<4;i++){
      const w=(i===2?.172:.337)*ease(t,i*.098,.356+i*.096);
      m.box(-.19+w*.5,.297-.061*i,.05,w+.004,.025,.014,i%2?blue:mint);
    }
    badge(m,0,.211,-.033,.106,pearl,6);
  },1,-1.803+1.571*ease(t,.018,.327));
}
export function startup_founder(m,o){
  const {hit,slot,t,v}=o;
  if(slot==='C'){
    for(const d of sides){
      const c=d===1?mint:gold,a=t*5+(d===1?0:Math.PI);
      ripple(m,.817,.038,.093*v,c,a,2.217,11);
      m.tri(pos(a+2.205,.647,.037),pos(a+2.205,.923,.037),pos(a+2.61,.762,.037),c);
    }
  }else if(slot==='Z'){
    m.group(-.726,.457+.137*v,.28,-.901,()=>laptop(m,t),v*1.064,-.071,.17);
    if(hit)fountain(m,o,6,i=>m.box(0,0,0,.108,.108,.108,i%2?mint:blue),1.07,.831);
  }else if(slot==='X'){
    m.group(-.704,.069,.5,-.642,()=>growth(m,t,true),v*1.345);
    star(m,-.431,.162+v*1.071,.731,.131*v,gleam);
  }else{
    const a=slot==='B',k=ease(t,.203,.974);
    for(const d of a?sides:[-1]){
      const c=d===1?blue:red;
      m.group(d*(.647+k*.264),.316+1.726*k,.314+k*.324,-.718*d,()=>flight(m,c),v*(a?1.313:.887),.174,-.242*d);
      for(let j=0;j<5;j++)bead(m,d*(.646+.05*Math.sin(j*2.41)),.121+.144*k*j,.33+.053*Math.cos(j*2.41),
        (.103-.015*j)*v,j>1?gold:silver);
    }
    if(hit&&a)fountain(m,o,6,i=>badge(m,0,0,0,.114,i%2?pink:gold,5),1.283,.916);
  }
}

function coupon(m,t,c){
  m.block(0,0,0,.389,.55,.027,c,.009);
  for(const d of sides){
    m.box(0,.213,d*.016,.337,.072,.016,pearl);
    for(let j=0;j<4;j++)for(let i=0;i<3;i++){
      const punch=i===(j+1)%3&&t>.154+j*.122;
      m.rod(.102*(i-1),.101-.097*j,.011*d,.102*(i-1),.101-.097*j,.027*d,.035,punch?ink:gleam,7);
    }
  }
}
function clock(m,t,late){
  const c=late?red:teal;
  m.rod(0,0,-.041,0,0,.041,.269,c,16);
  for(const d of sides){
    m.rod(0,0,.041*d,0,0,.052*d,.224,pearl,16);
    for(let i=0;i<12;i++)bead(m,.193*Math.sin(i*tau/12),.193*Math.cos(i*tau/12),.052*d,.012,steel);
    m.rod(0,0,.057*d,.098,.051,.057*d,.021,ink);
    m.rod(0,0,.067*d,.169*Math.sin(t*tau),.169*Math.cos(t*tau),.067*d,.014,red);
    bead(m,0,0,.068*d,.035,c);
  }
}
export function carpark_attendant(m,o){
  const {hit,t,v,slot}=o;
  if(slot==='C'||slot==='X'){
    m.group(-.691,.777,.357,-.81,()=>clock(m,t,slot==='X'),v*1.112,-.256);
    if(slot==='X')for(const d of sides)star(m,d*.576,.218+.882*t,.526,.12*v,red);
  }else if(slot==='T'){
    m.group(-.712,.274,.347,-.657,()=>{
      m.rod(0,0,-.088,0,0,.088,.294,ink,12);
      m.rod(0,0,-.11,0,0,.112,.195,silver,10);
      for(let i=0;i<3;i++)m.group(0,0,.123,0,()=>{
        const d=.324+.163*(1-ease(t,.09,.372));
        m.box(0,d*.5,0,.091,d,.071,gold);
        m.box(0,d,-.132,.123,.091,.322,gold);
      },1,0,i*tau/3);
      m.rod(0,0,.117,0,0,.193,.121,brass,8);
      bead(m,0,0,.194,.035,ink);
    },v);
  }else if(slot==='B'){
    fountain(m,o,8,(i,u)=>m.group(0,0,0,0,()=>coupon(m,u,i%2?red:gold),.613),1.596,1.186);
    for(const d of sides)m.group(.851*d,.044,.143,d*.48,()=>{
      m.block(0,.09,0,.411,.17,.236,ink,.022);
      for(const s of sides)m.box(s*.09,.095,0,.089,.188,.254,gold);
    },v);
  }else{
    m.group(-.669,.761,.264,-.987,()=>coupon(m,t,red),v,-.137,.178);
    fountain(m,o,7,i=>bead(m,0,0,0,.039,i%2?red:gold),.876,.784);
  }
}
