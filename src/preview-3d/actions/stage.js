import { gold,gleam,ink,pearl,steel,brass,red,mint,blue,teal,silver,pink,plum,
  sides,tau,bead,loop,stroke,star,pos,ripple,fountain,ease,unit } from './shapes.js';

const purple=0x994ac8,ruby=0xbc2545;
function brackets(m,x,y,z,r,h,c,v){
  for(const d of sides)for(const f of sides){
    const a=x+r*d,b=y+h*f;
    stroke(m,[[a-.146*d*v,b,z],[a,b,z],[a,b-.127*f*v,z]],.021*v,c,5);
  }
}
function print(m,s){
  m.block(0,0,0,.386,.441,.029,pearl,.011);
  for(const d of sides)m.group(0,.034,d*.021,d>0?0:Math.PI,()=>{
    m.box(0,0,0,.327,.317,.016,s?teal:blue);
    m.rod(-.089,.091,.008,-.089,.091,.024,.043,gleam,10);
    m.tri([-.162,-.156,.009],[-.037,.021,.021],[.124,-.156,.013],mint);
    m.tri([-.052,-.156,.019],[.087,.072,.022],[.162,-.156,.019],ink);
    m.box(-.027,-.204,0,.225,.014,.016,steel);
  });
}
function cell(m,c){
  m.frustum(0,0,0,.094,.094,.361,c,9);
  m.frustum(0,.115,0,.099,.099,.077,gold,9);
  m.frustum(0,.192,0,.051,.051,.037,silver,8);
  m.box(0,.032,0,.099,.027,.201,pearl);
  m.box(0,.032,0,.027,.096,.201,pearl);
}
export function event_photographer(m,o){
  const {slot,t,v,hit}=o;
  const flash=slot==='Z',burst=slot==='B',wide=slot==='T';
  if(slot==='C'){
    if(!hit)for(const d of sides)m.group(d*.613,.553+.282*v,.191,d*.25,()=>{
      cell(m,d===1?red:teal);
    },v,-.196,d*.164);
    return;
  }
  if(hit){
    if(burst||slot==='X'){
      const n=burst?4:1;
      for(let j=0;j<n;j++){
        const a=n===1?-.641:(j-1.5)*.827,u=unit(t*1.483-.149*j);
        m.group(...pos(a,.367+.467*u,.536+.516*Math.sin(Math.PI*u)),a,()=>print(m,j%2),v,-.211,-a*.413);
      }
    }else brackets(m,0,.713,-.244,(wide?.716:.543)*v,.51*v,wide?pink:gleam,v);
    return;
  }
  const u=burst?(t*4)%1:t;
  const r=wide?.451+.365*v:slot==='X'?.47-.233*ease(t,.062,.516):.389;
  brackets(m,-.086,.932,.919,r,.272,flash?gleam:mint,v);
  if(u>.25&&u<.689)star(m,-.127,1.129,.949,.173*v*Math.sin((u-.25)*Math.PI/.439),pearl);
  if(wide)for(const d of sides)ripple(m,.884,.04,.079*v,pink,d*1.536-.317,.634,9);
}
function heart(m){
  for(const d of sides)m.ellipsoid(.064*d,.027,0,.092,.096,.053,red,9,5);
  for(const d of sides){
    m.tri([-.157,.029,0],[0,.048,.056*d],[0,-.161,0],red);
    m.tri([.157,.029,0],[0,.048,.056*d],[0,-.161,0],ruby);
  }
  bead(m,-.092,.063,.036,.021,pearl);
}
function comment(m){
  m.block(0,0,0,.379,.211,.117,pearl,.054);
  m.tri([.061,-.072,.023],[.119,-.202,0],[-.013,-.067,-.011],pearl);
  for(let i=-1;i<=1;i++)for(const d of sides)bead(m,.083*i,.004,.059*d,.022,plum);
}
function bell(m){
  m.lathe([[-.117,.142,.142,brass],[-.091,.162,.162,gold],[-.062,.131,.131,brass],
    [.051,.104,.104,gold],[.124,.073,.073,gold],[.148,0,0]],10,true);
  bead(m,0,-.138,0,.042,red);
  loop(m,0,.165,0,.046,.046,.014,gold,11);
}
function gift(m,c,open){
  m.block(0,.133,0,.364,.26,.34,c,.025);
  m.box(0,.143,0,.066,.253,.354,gleam);
  m.box(0,.131,0,.369,.255,.068,gleam);
  m.group(-.026*open,.277+.161*open,0,0,()=>{
    m.block(0,0,0,.391,.09,.369,ruby,.019);
    m.box(0,0,0,.073,.097,.381,gleam);
    m.box(0,0,0,.401,.102,.063,gleam);
    for(const d of sides)m.group(d*.061,.096,0,0,()=>loop(m,0,0,0,.073,.044,.016,gold,10),1,0,.483*d);
  },1,-.314*open,.095*open);
}
export function social_influencer(m,o){
  const {hit,v,t,slot}=o;
  if(slot==='B'){
    for(let i=0;i<3;i++){
      const a=(i-1)*1.324,u=unit(t*1.68-i*.321);
      if(u<=0||u>=1)continue;
      m.group(...pos(a,.776+.226*u,.664+.647*Math.sin(Math.PI*u)),a*.728,
        ()=>[heart,comment,bell][i](m),Math.sin(u*Math.PI)*1.411,-.216,i===2?.437*Math.sin(21*u):-.12);
    }
  }else if(slot==='C'){
    m.group(-.711,.113,.261,-.835,()=>gift(m,pink,v),1.168*v);
  }else if(slot==='X'){
    fountain(m,o,9,i=>i%3?heart(m):comment(m),1.512,1.106);
  }else if(slot==='T'){
    brackets(m,.021,hit?.686:.976,hit?-.242:.792,.612-.286*v,.395-.137*v,pink,v);
    if(hit)star(m,0,.757,-.273,.231*v,gleam);
  }else{
    for(let i=0;i<3;i++){
      const a=i*tau/3+1.391*t;
      const r=.229+.131*v;
      star(m,Math.sin(a)*r-.142,1.078+r*Math.cos(a),hit?-.293:.978,.118*v,i?pearl:gold);
    }
  }
}

function flute(m,t){
  m.frustum(0,.019,0,.089,.076,.027,gold,10);
  m.frustum(0,.106,0,.019,.018,.172,silver,8);
  m.frustum(0,.252,0,.039,.084,.127,gleam,10);
  m.frustum(0,.353,0,.084,.097,.103,pearl,10);
  m.frustum(0,.407,0,.109,.113,.025,gold,10);
  for(let i=0;i<3;i++)bead(m,.036*Math.sin(i*3),.386+.141*((t+i*.361)%1),.014*i,.014,gleam);
}
function note(m,c){
  m.ellipsoid(-.041,-.078,0,.089,.061,.052,c,8,5);
  m.rod(.029,-.078,0,.029,.177,0,.021,c);
  m.tri([.029,.177,0],[.158,.083,0],[.032,.041,0],c);
}
function echo(m,t,v,y,z,double,c){
  for(const d of double?sides:[-1])for(let i=0;i<3;i++){
    const a=Math.sin((t+.23*i)*Math.PI);
    const r=.204+.136*i+.119*t;
    m.group(0,y,z,d*1.03,()=>{
      ripple(m,r,0,.038*v,i===1?gleam:c,-.71+t*.147,1.31+.367*a,9);
    },1,0,d*1.41);
  }
}
export function wedding_emcee(m,o){
  const {slot,t,hit,v}=o;
  if(slot==='B'||slot==='X'){
    const three=slot==='B';
    if(hit){
      fountain(m,o,three?12:6,i=>m.block(0,0,0,.057,.114,.014,[red,pink,gold,pearl][i%4],.006),1.58,1.092);
      if(three)ripple(m,.357+.574*t,.027,.122*v,ruby);
      return;
    }
    const k=ease(t,.064,.381);
    for(const d of sides)m.group(.718*d,.574+k*.36,.266,d*.67,()=>{
      for(const j of sides)m.group(j*(.239-.119*k),0,0,0,()=>flute(m,t),v,0,j*(.417*k-.129));
      if(k>.809)star(m,0,.51,0,.119*v,gleam);
    },three?1.134:.873);
    if(three)m.group(0,1.731+.111*v,0,0,()=>heart(m),v,-.099);
  }else if(slot==='C'){
    for(let j=0;j<3;j++)m.group(...pos((j-1)*1.103,.773,.261+.488*t),j-1,()=>heart(m),v);
  }else{
    echo(m,t,v,hit?.72:.885,hit?0:.627,slot==='T',pink);
    if(hit)for(const d of sides)m.group(.463*d,.582+.37*t,.114,d*.721,()=>note(m,d<0?gold:red),v,-.184,.391*d);
  }
}
function speaker(m,mute,v){
  m.block(0,.323,0,.427,.656,.297,ink,.051);
  for(const d of sides)m.group(0,0,d*.139,d<0?Math.PI:0,()=>{
    for(const y of [.206,.495]){
      const r=y>.26?.097:.153;
      m.rod(0,y,0,0,y,.041,r,steel,12);
      loop(m,0,y,.044,r,r,.016,mute?red:mint,13);
      m.rod(0,y,.036,0,y,.058+.023*v,r*.57,ink,10);
    }
    if(mute)m.rod(.219,.04,.083,-.221,.586,.083,.039,red);
  });
}
export function karaoke_host(m,o){
  const {hit,slot,t,v}=o;
  if(slot==='T'||slot==='C'){
    const mute=slot==='C';
    for(const d of mute?[-1]:sides)m.group(.684*d,.034,.184,d*.719,()=>speaker(m,mute,v),v);
    if(!mute)ripple(m,.811,.018,.042*v,blue);
  }else if(slot==='Z'){
    m.group(-.68,.593+.224*v,.261,-.783,()=>{
      m.block(0,0,0,.596,.363,.058,ink,.022);
      for(const d of sides)m.group(0,0,d*.033,d<0?Math.PI:0,()=>{
        for(let i=-1;i<=1;i++){
          const c=i===0?mint:steel;
          bead(m,-.211,.093*i,.021,.026,c);
          m.box(-.036,.093*i,.021,.219,.034,.024,c);
        }
        m.group(.171,0,.034,0,()=>note(m,pink),.541);
      });
    },v,-.089);
  }else if(slot==='B'){
    for(const d of sides)m.group(.741*d,.027,.029,d*.742,()=>speaker(m,false,v),v);
    if(hit)fountain(m,o,9,i=>note(m,[pink,gold,mint][i%3]),1.413,1.208);
    else{
      for(let i=0;i<7;i++){
        const u=(t+.192*i)%1,h=.1+.35*Math.sin(u*Math.PI);
        m.block(.137*(i-3),h*.5,.727,.097,v*h,.104,i%2?pink:mint,.018);
      }
      echo(m,t,v,.897,.447,true,purple);
    }
  }else{
    for(let i=0;i<4;i++){
      const a=i-.5;
      m.group(.535*Math.sin(a*1.3),.38+t*.449+i*.174,hit?0:.793,.721*a,()=>note(m,i%2?mint:pink),v,-.24,-.29+i*.067);
    }
    if(hit)ripple(m,.344+.634*t,.018,.048*v,pink);
  }
}
