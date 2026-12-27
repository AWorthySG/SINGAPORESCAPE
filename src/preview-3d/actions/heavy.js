import { steel,silver,ink,leather,gold,gleam,red,brass,mint,blue,teal,sides,tau,pearl,bead,badge,star,stroke,
  loop,pos,ripple,fountain,unit,ease } from './shapes.js';
import { razor,sparks,flashCut,heal,crack,contacts } from './strike.js';

const rust=0x933329,slate=0x374863,coal=0x4e2d3c,fire=0xff802d;
function husk(m,o,n,layer,rough) {
  for(let i=0;i<n;i++){
    const a=i*tau/n+layer*.27;
    const u=unit(o.t*1.37-.113*(i%4));
    const scale=Math.sin(u*Math.PI);
    if(scale<.001)continue;
    const r=rough?.698+.498*u:.65;
    const h=rough?.531+.587*Math.sin(i*1.104)**2:.39;
    m.group(...pos(a,r,h*.5*scale+.013+layer*.28),a,()=>{
      m.block(0,0,0,rough?.308:.38,h,.147,i%2?slate:steel,.046);
      m.block(0,h*.418,.051,rough?.242:.33,.053,.123,rough?fire:silver,.022);
      if(!rough){
        m.rod(0,0,.057,0,0,.124,.044,gold,6);
        m.box(0,-h*.284,.073,.201,.028,.031,silver);
      }else{
        m.frustum(0,h*.561,0,.12,0,h*.248,i%2?coal:slate,5);
      }
    },scale**.64,rough?.285*u:0,rough?.387*Math.cos(i):0);
  }
}
export function juggernaut(m,o){
  const {slot,hit,t,v,c,l}=o;
  if(hit){
    if(slot==='B'){
      husk(m,o,9,0,true);
      crack(m,{...o,c:fire,l:gleam},9,1.593);
      fountain(m,o,7,i=>m.block(0,0,0,.211,.166,.137,i%2?steel:coal,.038),1.541,1.092);
    }else if(slot==='T'){
      for(const d of sides)m.group(d*(.192+.498*t),.322+.494*v,-.391,d*.396,()=>{
        const border=[[d*.283,.292,0],[d*.228,-.191,0],[0,-.333,0],[d*.104,-.051,0],
          [-d*.049,.011,0],[d*.128,.093,0],[0,.342,0],[d*.283,.292,0]];
        for(let j=1;j<border.length;j++)m.tri(border[j-1],border[j],[d*.176,.029,.053],j%2?steel:slate);
        stroke(m,border,.024,fire);
      },v,.413,-d*.965*t);
      sparks(m,o);
    }else{
      crack(m,o,slot==='X'?7:5,1.061);
      for(let i=0;i<3;i++)badge(m,...pos(i*tau/3+4.167*t,.41,1.293+.098*v),.131*v,gold,5);
    }
    return;
  }
  if(slot==='C'||slot==='X'){
    husk(m,o,8,0,false);
    if(slot==='C')husk(m,o,8,1,false);
    else for(const d of sides)star(m,d*.532,.483+.394*t,.266,v*.186,pearl);
  }else if(slot==='T'){
    for(let j=0;j<4;j++)razor(m,[.593,.293+.214*j,.316],[.137,.734,1.512],.049,c,l,v);
  }else{
    const big=slot==='B';
    for(const d of sides)for(let j=0;j<(big?5:3);j++){
      const h=(big?.918:.51)*(.716+.366*Math.cos(2*j));
      const x=d*(.439+.142*j),z=.45-.171*j;
      m.group(x,.087+h*4*t*(1-t),z,j+2*t,()=>{
        m.block(0,0,0,.209,.244,.161,j%2?steel:slate,.055);
        m.box(0,.039,0,.221,.036,.174,big?fire:silver);
      },v,3.51*t,j*.773);
    }
    ripple(m,.544+.413*t,.035,.084*v,big?fire:c);
  }
}
function tooth(m,col) {
  m.sweep([[0,0,0,.086,col],[0,.141,-.027,.116,col],
    [.037,.253,-.109,.062,gleam],[.028,.342,-.172,.001,pearl]],7);
}
function fury(m,o){
  const {t,v}=o;
  for(let i=0;i<8;i++){
    const a=i*tau/8+t*.61;
    const h=.384+.296*(i%2);
    const k=unit(1.447*t-.111*(i%5));
    razor(m,pos(a,.674,.039),pos(a+.128,.587,h+.384*k),.091,red,fire,Math.sin(Math.PI*k));
    star(m,...pos(a+.117,.617,.232+1.12*k),.079*v,gleam);
  }
}
export function berserker(m,o){
  const {hit,t,v,slot}=o;
  if(hit){
    if(slot==='Z'){
      flashCut(m,o,-.824,1.127,0,0,.132,red);
      sparks(m,o,8,.364);
      return;
    }
    return contacts(m,o,slot==='B'?4:2,(m,p,i)=>{
      flashCut(m,p,[-.763,2.569,-.14,-1.33][i],1.038,0,.046*i,.099,i%2?red:fire);
      if(i===3)crack(m,p,7,1.121);
      else sparks(m,p,5,.51);
    });
  }
  if(slot==='T'){
    for(const d of sides)m.group(d*.539,.423,.231,.937*d,()=>{
      for(let j=-1;j<=1;j++)m.group(j*.139,0,0,j*.624,()=>tooth(m,j?brass:gold),.864,0,-j*.194);
      m.box(0,.037,.004,.437,.064,.112,leather);
    },v);
    heal(m,o,mint,3);
  }else if(slot==='C'){
    for(let j=0;j<6;j++){
      const a=j*tau/6+t*2.892;
      const r=.987-.546*t;
      m.group(...pos(a,r,.343+.322*v),a,()=>{
        bead(m,0,0,0,.103,red);
        m.frustum(0,.092,0,.093,.006,.237,red,8);
        star(m,0,0,.11,.055,pearl);
      },v,.169,-.325);
    }
  }else if(slot==='Z'){
    for(let i=0;i<3;i++)razor(m,[.467+.163*i,1.153+i*.079,.011],[-.103+.144*i,.296,.862],.064,red,fire,v);
  }else{
    fury(m,o);
    if(slot==='B')for(const d of sides)m.group(.447*d,.786+.216*v,-.241,d*1.381,()=>{
      tooth(m,red);
      toothFan(m);
    },v*1.56,.171,-d*.37);
  }
}
function toothFan(m){
  for(let j=0;j<3;j++)m.group(0,-.128*j,-.083*j,.806,()=>tooth(m,j===1?red:rust),.773,-.731-j*.266);
}

function cannon(m,k){
  for(const d of sides){
    m.rod(d*.131,.067,0,d*.183,.067,0,.11,leather,10);
    m.rod(d*.181,.067,0,d*.201,.067,0,.054,gold,8);
  }
  m.block(0,.082,-.051,.302,.131,.439,brass,.026);
  m.group(0,.207,-.103*k,0,()=>{
    m.rod(0,0,-.194,0,0,.354,.106,slate,11);
    bead(m,0,0,-.188,.11,slate);
    for(const z of [-.093,.095,.33])m.rod(0,0,z-.016,0,0,z+.017,.127,gold,11);
    m.rod(0,0,.354,0,0,.367,.08,ink,10);
    if(k>.008){
      star(m,0,0,.417,.204*k,gleam);
      razor(m,[0,0,.359],[0,0,.958],.103,fire,gleam,k);
    }
  },1,-.227-.074*k);
}
function foam(m,o){
  for(const d of sides){
    const a=d*(.362+1.43*o.t);
    for(let j=0;j<6;j++){
      const u=unit(1.41*o.t-j*.081);
      const r=.055+.082*Math.sin(u*Math.PI);
      bead(m,...pos(a+j*.217*d,.626+.267*u,.057+r+.053*j),r*o.v,j%2?pearl:blue);
    }
  }
}
export function corsair(m,o){
  const {slot,hit,t,v,c,l}=o;
  if(hit){
    if(slot==='B')return contacts(m,o,6,(m,p,i)=>{
      const x=(i%2?.37:-.37)+.137*Math.sin(i);
      const y=.427+.167*Math.floor(i/2);
      star(m,x,y,-.337,.428*p.v,fire);
      m.group(x,y,-.413,.317,()=>sparks(m,{...p,c:gold,l:pearl},5,0,.537));
    });
    if(slot==='C')return fountain(m,o,7,i=>bead(m,0,0,0,i%2?.086:.071,i%2?gold:pearl),1.115,.704);
    contacts(m,o,slot==='Z'?3:2,(m,p,i)=>{
      flashCut(m,p,[.563,2.473,-1.346][i],.943,0,i*.048,.081,i===2?gold:c);
      if(slot==='X')foam(m,p);
    });
    return;
  }
  if(slot==='B'){
    for(const d of sides)m.group(d*.644,.044,.294,-.151*d,()=>{
      const k=(t*3.087+(d===1?.43:.969))%1;
      cannon(m,Math.sin(Math.PI*unit(k*1.8)));
      bead(m,0,.383+.221*k,.37+.814*k,.097*Math.sin(Math.PI*k),ink);
    },v);
  }else if(slot==='C'){
    m.group(.614,.412+.241*v,.437,.342,()=>{
      m.frustum(0,0,0,.167,.153,.343,leather,10);
      for(const y of [-.128,.116])m.frustum(0,y,0,.174,.174,.051,gold,10);
      loop(m,-.179,.019,0,.094,.131,.034,brass,12);
      for(let j=0;j<7;j++)bead(m,...pos(j*2.4,.102,.167+.021*(j%3)),.083,pearl);
    },v,0,-.576*v);
    heal(m,o,gleam,3);
  }else if(slot==='T'){
    for(const d of sides)m.group(.571*d,.543,.346,d*.611,()=>{
      loop(m,0,.257,0,.077,.069,.022,gold,9);
      m.rod(0,.196,0,0,-.29,0,.041,silver);
      m.rod(-.168,.091,0,.168,.091,0,.034,steel);
      stroke(m,[[-.258,-.094,0],[-.169,-.218,0],[0,-.293,0],[.169,-.218,0],[.258,-.094,0]],.04,steel);
      for(const s of sides)m.tri([.293*s,-.032,0],[.286*s,-.163,0],[.161*s,-.103,0],gold);
    },v,.198,-d*.134);
  }else if(slot==='X'){
    foam(m,o);
    for(let i=0;i<3;i++)ripple(m,.554+.131*i+.104*t,.061+.067*i,.064*v,i%2?pearl:blue,.317+t+i*.766,3.813);
  }else{
    for(let j=0;j<3;j++)m.group(.396,.542,.208,.154,()=>{
      ripple(m,.627+.147*j,0,.041*v,j%2?silver:c,-1.8+t*1.697-j*.211,1.213,8);
    },1,.261,j*.233);
  }
}
