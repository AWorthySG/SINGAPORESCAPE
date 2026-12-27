import { catchModel } from '../models/catches.js';
import { shaker } from '../models/tools.js';
import { gold,gleam,ink,pearl,steel,brass,leather,red,mint,green,blue,teal,silver,pink,plum,
  sides,tau,bead,loop,badge,stroke,star,pos,ripple,fountain,ease } from './shapes.js';

const flame=0xfa6722,ivy=0x276f4e,purple=0xae4eca;
function weight(m,guard){
  m.rod(-.446,0,0,.446,0,0,.034,silver);
  for(const d of sides){
    m.rod(.227*d,0,0,.34*d,0,0,.163,ink,11);
    m.rod(.256*d,0,0,.307*d,0,0,.173,guard?blue:red,11);
    m.rod(.34*d,0,0,.374*d,0,0,.105,steel,11);
    m.rod(.379*d,0,0,.409*d,0,0,.051,gold,8);
  }
}
function heat(m,o){
  const {hit,t,v}=o;
  for(let i=0;i<9;i++){
    const a=i*2.393,y=(t*1.479+.374*i)%1;
    const p=pos(a,.542+.233*y,.094+y*.68);
    if(!hit)p[2]=.786+p[2]*.424;
    const width=.093*v*(1-y*.778);
    m.sweep([[...p,width,red],[p[0]+.029,p[1]+.072,p[2],width*.8,flame],
      [p[0]-.063,p[1]+.236,p[2]+.05,.001,gold]],6);
  }
}
export function personal_trainer(m,o){
  const {slot,v,hit,t}=o;
  if(slot==='B'){
    if(hit){
      for(let j=0;j<5;j++){
        const a=j*tau/5;
        m.group(...pos(a,.416+.3*t,.476+.342*v),a,()=>badge(m,0,0,0,.144,gold,5),v,-.264,t*1.3);
      }
    }else{
      for(let i=0;i<2;i++)m.group(0,.242+i*.086,.26+.411*t,0,()=>{
        ripple(m,.477+i*.131,0,.053*v,i?gold:pearl,-1.191,2.482,12);
      },1,-.298);
    }
  }else if(slot==='C'){
    m.group(.774,.522,.241,.59,()=>shaker(m),v*1.506,-.163,.441*v);
    for(let j=0;j<4;j++)star(m,.693+.169*Math.sin(j*2.41),.939+.446*t+.079*j,.097,.087*v,mint);
  }else if(slot==='X'){
    heat(m,o);
    if(hit)ripple(m,.287+.557*t,.032,.069*v,flame);
  }else{
    const guard=slot==='T';
    m.group(guard||hit?0:-.626,guard?.446:.223+.496*v,guard?.704:hit?.303:.408,guard?0:-.511,()=>weight(m,guard),v,0,guard?.061:.369-.603*t);
    if(guard)for(const d of sides)m.rod(.292*d*v,.033,.704,.292*d*v,.435*v,.704,.033,gold);
  }
}

function bobber(m) {
  m.ellipsoid(0,0,0,.137,.162,.137,red,10,5);
  m.frustum(0,.023,0,.138,.139,.077,pearl,10);
  m.frustum(0,.181,0,.029,.018,.197,ink,7);
  bead(m,0,.274,0,.034,gold);
  stroke(m,[[0,-.133,0],[0,-.289,0],[.054,-.331,0],[.109,-.283,0],[.109,-.239,0]],.019,silver);
}
function water(m,o){
  for(let j=0;j<3;j++){
    const u=o.t-j*.162;
    if(u<=0)continue;
    ripple(m,.266+u*.618,.012+j*.006,.032*o.v,j===1?pearl:blue);
  }
}
export function fisher(m,o){
  const {slot,hit,t,v}=o;
  if(slot==='B'){
    const h=.134+1.021*v;
    m.group(hit?0:-.323,.031,hit?0:1.276,0,()=>{
      water(m,o);
      if(!hit){
        const pitch=-.843+1.746*t;
        m.group(.239*(t-.5),h,.42-.728*t,3.089,()=>catchModel(m,'dragon_arowana',t*1.56,true),.931*v,pitch,-.202);
      }else{
        for(const d of sides)star(m,d*.417,h,.113,.158*v,gold);
      }
    });
    fountain(m,o,10,i=>bead(m,0,0,0,.063,i%2?blue:pearl),.742,1.084);
  }else if(slot==='C'){
    water(m,o);
    for(const d of sides)m.group(.526*d,.036,.369,-d*.22,()=>{
      m.frustum(0,.184,0,.081,.061,.386,brass,9);
      m.frustum(0,.312,0,.083,.082,.084,gleam,10);
      m.frustum(0,.402,0,.092,.093,.068,leather,9);
    },v);
    stroke(m,[[-.533,.331*v,.371],[0,.289*v,.483],[.533,.331*v,.371]],.024*v,gold);
  }else if(slot==='X'||slot==='T'){
    const r=.41+(slot==='X'?1-t:t)*.606;
    m.group(0,hit?.59:.211,hit?0:.416,0,()=>{
      const length=18;
      let prev;
      for(let i=0;i<=length;i++){
        const a=i*tau/length+t*4.1;
        const p=pos(a,r*v,.217*i/length);
        if(prev)m.rod(...prev,...p,.017*v,i%4?pearl:mint,5);
        prev=p;
      }
      m.group(...prev,0,()=>bobber(m),.771*v);
    },1,-.251);
  }else{
    const z=hit?0:1.086;
    m.group(-.256,.021,z,0,()=>{
      water(m,o);
      m.group(0,.126+.484*v,0,-.41,()=>bobber(m),v,-.277+.523*t);
    });
  }
}

function bloom(m,c,n=5){
  for(let i=0;i<n;i++)m.group(0,0,0,0,()=>{
    m.ellipsoid(0,.105,0,.072,.11,.053,c,6,4);
  },1,.153,i*tau/n);
  m.rod(0,0,-.037,0,0,.063,.065,gold,8);
  bead(m,.012,.017,.048,.039,gleam);
}
function shoot(m,c,k,thorn=false,n=5){
  const h=.533*k,b=[-.047,h*.55,0],d=[.051,h,0];
  stroke(m,[[0,0,0],b,d],.021,ivy,6);
  for(const s of sides){
    const y=h*(s===1?.311:.564);
    m.group(.067*s,y,0,0,()=>{
      m.ellipsoid(0,0,0,.133,.053,.036,green,7,4);
    },k,0,s*.611);
    if(thorn) m.tri([-.025,y-.07,.017],[-.025,y+.03,.017],[-.021+.123*s,y-.061,.017],gleam);
  }
  m.group(...d,0,()=>bloom(m,c,n),k,-.452);
}
const petals=[purple,pearl,red];
export function florist(m,o){
  const {t,v,hit,slot}=o,display=slot==='B',thorns=slot==='T';
  if(slot==='Z'){
    fountain(m,o,9,i=>m.ellipsoid(0,0,0,.057,.109,.033,petals[i%3],7,4),1.397,.847);
  }else if(display||thorns){
    const count=display?9:5;
    for(let i=0;i<count;i++){
      const a=(i+.5)*tau/count;
      const k=ease(t,.039*i,.449+.039*i)*(1-ease(t,.653,.973));
      if(k<.012)continue;
      m.group(...pos(a,.741+.071*(i%3),-.008),a,()=>{
        shoot(m,thorns?pink:petals[i%3],k,thorns,i%3===2?7:5);
      },(display?1.164:.874)*(1+.127*Math.sin(i*5)),.173,-.214);
    }
    if(display&&hit)fountain(m,o,9,i=>star(m,0,0,0,.089,petals[i%3]),1.116,.96);
  }else if(slot==='X'){
    for(let i=-1;i<=1;i++){
      m.group(-.707+.243*i*t,.126+.642*t,hit?.248:.282,-.641,()=>{
        shoot(m,petals[i+1],v);
      },v,-.616,-.651*i);
    }
    if(hit)fountain(m,o,7,i=>bloom(m,petals[i%3]),1.393,1.078);
  }else{
    m.group(.695,.138,.183,.813,()=>{
      m.frustum(0,.175,0,.196,.144,.358,teal,10);
      m.frustum(0,.356,0,.138,.176,.074,gold,10);
      for(let i=-1;i<=1;i++)m.group(.071*i,.34,0,i*.292,()=>shoot(m,petals[i+1],v),.842,0,-.417*i);
    },v);
  }
}

function shears(m,t,c){
  const k=(1-ease(t,.14,.457))+.493*ease(t,.61,.907);
  for(const d of sides)m.group(0,0,.013*d,0,()=>{
    loop(m,0,-.198,0,.09,.097,.019,c,11);
    m.rod(0,-.118,0,0,.049,0,.023,steel);
    m.tri([-.036,.034,0],[.019,.034,.01],[.016,.396,0],silver);
    m.rod(-.029,.028,0,.012,.392,0,.012,pearl);
  },1,0,d*(.224+k*.417));
  bead(m,0,0,.032,.039,gold);
}
function thread(m,v,t,c,backward=false){
  const span=tau*1.35*(backward?1-t:t),r=.314+.193*v;
  const n=24;
  let prev;
  for(let j=0;j<=n;j++){
    const a=span*j/n+t*.744,p=pos(a,r,.222+.566*j/n);
    if(prev)m.rod(...prev,...p,.021*v,c,6);
    prev=p;
  }
  m.group(...prev,span+t*.744,()=>{
    m.rod(-.098,0,0,.232,0,0,.016,silver);
    loop(m,-.136,0,0,.049,.031,.011,pearl,8);
  },v,0,.174);
}
function swatch(m,t,open,c,trim){
  for(const d of sides){
    const edge=d*(.025+.203*open);
    const point=(i,w)=>{
      const y=.481*i/7;
      return [edge+w*d+.043*open*Math.sin(6*y),y,.046*Math.sin(i*.731+6*t)];
    };
    for(let i=0;i<7;i++){
      const p=point(i,0),q=point(i+1,0),u=point(i,.292),w=point(i+1,.292);
      m.quad(p,q,w,u,c);
      m.rod(...u,...w,.013,trim,5);
      m.rod(...p,...q,.011,trim,5);
      if(i%2===0&&(1-i/8)>open)m.rod(...p,-q[0],q[1],q[2],.013,pearl,5);
    }
  }
}
export function tailor(m,o){
  const {v,slot,hit,t}=o;
  if(slot==='Z'||slot==='X'){
    m.group(0,0,hit?0:.359,0,()=>thread(m,v,t,slot==='Z'?pink:gleam,slot==='X'));
    if(slot==='X')m.group(-.696,.369,.263,-.731,()=>swatch(m,t,ease(t,.23,.625),plum,pink),v,-.181);
  }else if(slot==='B'){
    m.group(.376,.709,hit?.217:.734,.582,()=>shears(m,t,plum),1.302*v,-.311,t*1.84-.574);
    for(const d of sides)m.group(.523*d,.384,hit?.191:.516,d*.932,()=>swatch(m,t,ease(t,.197,.572),hit?purple:teal,gleam),v*.762);
    if(hit)fountain(m,o,7,i=>m.box(0,0,0,.109,.038,.168,i%2?pink:mint),.91,1.012);
  }else if(slot==='C'){
    for(let i=0;i<2;i++)m.group(-.419+i*.654,.176,.508,.682*i-.395,()=>{
      swatch(m,t,0,i?purple:plum,gold);
    },v,-.165);
  }else{
    m.group(-.603,.441,.397,-.879,()=>{
      swatch(m,t,1-ease(t,.07,.5),teal,mint);
      m.box(.143,.281,.043,.133,.044,.02,pearl);
      m.box(.143,.281,.045,.041,.133,.02,pearl);
    },v,-.113);
  }
}
function razor(m,t) {
  m.block(.111,-.099,0,.331,.061,.052,leather,.021);
  m.group(-.037,-.093,0,0,()=>{
    m.box(.156,.062,0,.332,.116,.041,steel);
    m.box(.151,.113,0,.322,.041,.049,silver);
    m.box(.151,.134,0,.335,.018,.027,pearl);
  },1,0,ease(t,0,.461)*2.718);
  bead(m,-.037,-.096,.023,.041,gold);
}
export function barber(m,o){
  const {hit,v,t,slot}=o;
  if(slot==='C'){
    if(hit){star(m,0,.773,-.211,.152*v,pearl);return;}
    // A barber pole in candy stripes.
    m.group(.621,.037,.294,-.101,()=>{
      m.frustum(0,.421,0,.127,.127,.688,pearl,12);
      for(const c of [red,blue]){
        const row=[];
        for(let i=0;i<=21;i++)row.push(pos(t*4+i*.517+(c===red?0:Math.PI),.127,.101+i*.031));
        stroke(m,row,.034,c,6);
      }
      for(const y of [.062,.771])m.frustum(0,y,0,.161,.161,.081,brass,12);
      bead(m,0,.884,0,.119,pearl);
    },v);
  }else if(slot==='X'){
    if(!hit)m.group(-.724,.463,.244,-.681,()=>razor(m,t),.93*v,.112,t*1.14);
    else fountain(m,o,7,i=>bead(m,0,0,0,i%2?.091:.076,i%3?pearl:silver),1.043,.669);
  }else{
    const burst=slot==='B',detail=slot==='T',k=burst?(t*3)%1:t;
    const p=burst?(Math.floor(3*t)-1):0;
    if(!hit){
      const z=.924+.079*k,y=.737+.156*p;
      for(const d of sides){
        const ry=y+d*.227*v;
        stroke(m,[[d*.193,ry,z],[d*.067,y+d*.04,z+.09],[0,y,z+.12]],
          .016*v,detail?gold:pearl,5);
      }
      star(m,0,y,z+.12,.081*v,gleam);
    }
    if(hit)fountain(m,o,burst?5:4,i=>{
      stroke(m,[[-.069,.047,0],[-.052,-.026,.026],[0,-.064,.031],[.072,-.047,0]],.019,i%2?leather:ink,5);
    },1.243,.923);
    if(detail)star(m,-.409,.957,.91,.132*v,gleam);
  }
}
