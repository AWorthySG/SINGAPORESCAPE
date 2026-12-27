import { gold,gleam,pearl,steel,silver,red,brass,ink,mint,sides,tau,bead,loop,badge,star,stroke,
  pos,ripple,unit,ease,fountain } from './shapes.js';
import { razor,sparks,flashCut,heal,contacts,ward } from './strike.js';

function paw(m,col){
  m.ellipsoid(0,-.048,0,.156,.123,.049,col,9,4);
  for(let j=0;j<4;j++){
    const a=(j-1.5)*.681;
    bead(m,Math.sin(a)*.212,Math.cos(a)*.211,0,.062,col);
  }
}
export function brawler(m,o){
  const {slot,t,hit,c,l,v}=o;
  const wild=slot==='B',claw=slot==='Z'||wild;
  if(hit){
    const n=wild?8:slot==='C'?1:2;
    return contacts(m,o,n,(m,p,i)=>{
      if(claw){
        const a=i%2?2.427:.714;
        for(let j=-1;j<=1;j++)flashCut(m,p,a,.66+.097*(1-Math.abs(j)),.041*(j+1),.128*j,.045,j?c:l);
      }else if(slot==='C'){
        m.group(0,.738,-.411,.093,()=>paw(m,gold),1.914*p.v,0,.376);
        sparks(m,p,4);
      }else{
        for(const d of sides){
          const b=d*.711+(i?Math.PI:0);
          razor(m,[0,.582,-.166],[Math.cos(b)*p.t,.582+Math.sin(b)*p.t,-.376],.101,c,l,p.v);
        }
        sparks(m,p,6,.52);
      }
    });
  }
  if(slot==='C'){
    for(const d of sides)m.group(.558*d,.556+.367*t,.066,d*.541,()=>paw(m,gold),v,0,.21*d);
    ripple(m,.544+.242*t,.046,.065*v,c);
  }else if(slot==='T'){
    for(const d of sides)m.group(.519*d,.497,.211,d*.837,()=>{
      for(let j=0;j<2;j++)m.group(0,0,0,0,()=>{
        ripple(m,.439,j*.048,.111*v,j?gold:c,t*5+Math.PI*j,2.52,14);
      },1,Math.PI/2);
    },v);
    heal(m,o,mint,3);
  }else if(slot==='X'){
    for(const d of sides)for(let j=0;j<3;j++){
      const u=unit(t*1.477-.22*j),x=d*.621;
      const y=.226+j*.131+.573*u;
      stroke(m,[[x-.122,y,-.173],[x,y+.128,-.173],[x+.121,y,-.173]],.029*Math.sin(u*Math.PI),j%2?red:gold);
    }
  }else{
    const n=wild?8:2;
    for(let i=0;i<n;i++){
      const d=i%2?1:-1;
      const k=unit((t-i*.684/n)*2.477);
      if(k<=0||k>=1)continue;
      for(let j=-1;j<=1;j++){
        const y=.585+.096*j+.189*Math.sin(i*.948);
        razor(m,[.71*d,y+.101,.253],[d*(.611-.616*k),y-.147,.463+.566*k],.052,
          j?c:gold,l,Math.sin(k*Math.PI));
      }
    }
  }
}

function openHand(m,d){
  m.ellipsoid(0,0,0,.137,.132,.047,gold,9,4);
  for(let j=0;j<4;j++){
    const x=(j-1.5)*.072;
    stroke(m,[[x,.051,0],[1.2*x,.211+.066*Math.sin(j*1.139),0]],.032,gleam,6,true);
  }
  stroke(m,[[d*.087,-.031,0],[d*.194,.079,0]],.047,gleam,6,true);
  star(m,0,0,.058,.097,pearl);
}
function chi(m,d,v,h,r) {
  const a=d*v*tau;
  m.group(...pos(a,r,h),a,()=>{
    bead(m,0,0,0,.116,d>0?ink:pearl);
    bead(m,0,.042,.104,.036,d>0?pearl:ink);
    for(let j=0;j<5;j++)bead(m,.051*d*j,-.053,-.035*j*j,.087-.014*j,d>0?ink:pearl);
  });
}
export function monk(m,o){
  const {slot,t,v,c,l,hit}=o;
  if(hit){
    if(slot==='X'){
      for(let i=0;i<8;i++)star(m,...pos(i*tau/8+t,.473+.327*t,.496+.426*v*(i%2)),v*.162,i%2?gleam:c);
      ripple(m,.363+.499*t,.13,.086*v,gold);
      return;
    }
    return contacts(m,o,slot==='B'?7:2,(m,p,i)=>{
      const a=i*2.383,r=slot==='B'?.383:.303;
      m.group(...pos(a,r,.716+.211*Math.sin(a)),0,()=>{
        loop(m,0,0,-.272,.094+p.t*.319,.094+p.t*.319,.037*p.v,i%2?c:gleam,12);
        star(m,0,0,-.302,p.v*.184,pearl);
      });
      if(i===6)sparks(m,p,9,.816);
    });
  }
  if(slot==='C')for(const d of sides)m.group(.546*d,.494+.232*v,.461,d*.407,()=>{
    openHand(m,d);
    loop(m,0,.019,0,.326,.343,.019,gold,15);
  },v,-.166,-.24*d);
  else if(slot==='T'||slot==='X'){
    m.group(0,0,0,0,()=>{
      for(const d of sides)chi(m,d,t*.924+(d>0?0:.5),.474+.302*v,.674-.111*t);
    },v);
    if(slot==='T')heal(m,o,mint,3);
    else for(let i=0;i<10;i++){
      const a=t*3.14+i*tau/10;
      bead(m,...pos(a,.651,.091+.321*t),.071*v,i%2?gold:gleam);
    }
  }else{
    const n=slot==='B'?7:2;
    for(let j=0;j<n;j++){
      const k=unit((t-j*.668/n)*2.81);
      if(k<=0||k>=1)continue;
      const d=j%2?1:-1;
      const x=d*(.469-.147*k);
      const y=.603+.197*Math.sin(j*1.439);
      const z=.287+k*.883;
      m.group(x,y,z,0,()=>{
        if(n>2){
          m.block(0,0,0,.278,.188,.17,gold,.061);
          for(let i=0;i<4;i++)bead(m,(i-1.5)*.071,.06,.054,.046,gleam);
        }
        loop(m,0,0,.118,.227,.222,.021,j%2?c:l,12);
      },Math.sin(k*Math.PI),0,d*.385);
    }
  }
}

function coin(m,r=1){
  m.group(0,0,0,0,()=>{
    m.rod(0,0,-.032,0,0,.032,.149,brass,12);
    for(const d of sides){
      m.rod(0,0,.03*d,0,0,.044*d,.138,gold,12);
      badge(m,0,0,.047*d,.086,gleam,4);
    }
  },r);
}
function purse(m){
  m.lathe([[-.192,.107,.097,brass],[-.131,.228,.202,0xe58a22],[.003,.231,.197,gold],
    [.092,.17,.147,gold],[.172,.101,.087,brass],[.256,.166,.143,gold]],9);
  m.frustum(0,.157,0,.124,.125,.056,red,10);
  for(const d of sides)m.group(0,0,.179*d,d>0?0:3.1416,()=>coin(m,.762));
}
function coinShower(m,o){
  for(let i=0;i<17;i++){
    const u=unit((o.t-.0312*i)*2.01);
    if(u<=0||u>=1)continue;
    const a=i*2.4,r=.211+.225*(i%5),y=2.119*(1-u*u);
    m.group(...pos(a,r,.047+y),a+u*3.471,()=>coin(m),Math.sin(Math.PI*u)**.561,u*3.27,-a);
    if(u>.632)star(m,...pos(a,r,.086),.136*Math.sin((u-.632)*8.536),gleam);
  }
}
export function merchant(m,o){
  const {slot,hit,c,t,v}=o;
  if(hit){
    if(slot==='B')return coinShower(m,o);
    if(slot==='C'){
      m.group(0,1.281-.746*ease(t,.016,.37),-.436,t,()=>purse(m),v*1.263,-.19,t*.87);
      for(let j=0;j<3;j++)star(m,...pos(j*tau/3+t*3.911,.399,1.341),v*.164,gleam);
    }else fountain(m,o,slot==='Z'?8:5,()=>coin(m,.792),1.216,.932);
    return;
  }
  if(slot==='X'||slot==='B'){
    const n=slot==='X'?3:4;
    for(let i=0;i<n;i++){
      const a=1.287+(tau-2.574)*i/(n-1);
      m.group(...pos(a,.716+.251*t,.241+.321*v),a*.96,()=>{
        if(n===3){
          ward(m,c,gold,false);
          m.group(0,.031,.084,0,()=>coin(m,.879));
        }else{
          const h=.096*(i+1);
          m.frustum(0,h*.5,0,.211,.216,h,gold,10);
          for(let j=0;j<=i;j++)m.frustum(0,.093*j,0,.222,.222,.021,brass,10);
          star(m,0,.164+h,0,.108,gleam);
        }
      },v);
    }
  }else if(slot==='C'){
    m.group(.698,.572+.198*v,.336,t,()=>purse(m),v,0,-.366*v);
  }else if(slot==='T'){
    for(let j=0;j<6;j++){
      const a=t*2.431+j*tau/6;
      m.group(...pos(a,.686,.439+.057*Math.sin(a)),a,()=>{
        coin(m,1.261);
        loop(m,0,0,0,.216,.216,.026,gleam,12);
      },v);
    }
    heal(m,o,mint,3);
  }else{
    for(const d of sides)for(let j=0;j<3;j++){
      const u=unit(t*1.486-.151*j-(d===1?.161:0));
      m.group(.491*d,.621+.355*Math.sin(u*Math.PI),.233+.721*u,u*6+j,()=>coin(m,.713),Math.sin(u*Math.PI));
    }
  }
}
