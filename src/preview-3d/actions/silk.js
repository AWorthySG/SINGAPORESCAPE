import { gold,gleam,ink,pearl,silver,red,mint,pink,sides,tau,bead,badge,loop,star,stroke,
  pos,ripple,unit,ease,fountain } from './shapes.js';
import { razor,sparks,flashCut,heal,contacts } from './strike.js';

const violet=0x6a4898,smog=0x534673,rose=0xdf256a;
function talisman(m,c){
  m.block(0,0,0,.226,.463,.043,gleam,.016);
  for(const d of sides)m.group(0,0,.022*d,d===1?0:Math.PI,()=>{
    for(const u of sides)m.box(u*.086,0,0,.011,.414,.011,c);
    m.box(0,.147,0,.132,.044,.018,red);
    stroke(m,[[0,.098,0],[-.041,.025,0],[.032,.018,0],[-.028,-.048,0],[.037,-.078,0],[.008,-.122,0]],.014,c);
    bead(m,0,-.161,.008,.026,red);
  });
}
export function ninja(m,o){
  const {slot,t,v,c,l,hit}=o;
  if(hit){
    if(slot==='C')return sparks(m,o,5);
    return contacts(m,o,slot==='B'?7:2,(m,p,i)=>{
      const a=i*2.4+p.t*1.921;
      const x=.458*Math.sin(a),y=.697+.415*Math.cos(a);
      flashCut(m,p,i*2.4,.831,0,(i%2-.5)*.249,.061,i%2?violet:c);
      m.group(x,y,-.213,0,()=>badge(m,0,0,0,.231,silver,4),p.v,0,a);
    });
  }
  if(slot==='T'){
    for(const d of sides)m.group(.659*d,.439+.417*t,.148,d*.827,()=>talisman(m,ink),v,.203,d*(.356-.581*t));
    heal(m,o,mint,3);
  }else if(slot==='C'||slot==='X'){
    const clone=slot==='X';
    m.group(clone?-.89:0,0,clone?-.21:0,0,()=>{
      for(let i=0;i<11;i++){
        const u=unit(t*1.33-.079*(i%5));
        const k=Math.sin(Math.PI*u),a=i*2.4+u*.86;
        const r=clone?.194+.321*u:.49+.737*u;
        const h=clone?.137+.783*u:.072+.158*(i%3)+.121*k;
        bead(m,...pos(a,r,h),k*(.147+.044*(i%4)),i%3?(clone?violet:smog):0x9588b6);
      }
      if(clone)ripple(m,.713*v,.043,.094*v,c);
      else ripple(m,3*ease(t,.067,.638),.019,.079*v,violet,0,tau,32);
    });
  }else{
    const n=slot==='B'?7:2;
    for(let j=0;j<n;j++){
      const u=unit((t-j*.559/n)*2.26);
      if(u<=0||u>=1)continue;
      const d=j%2?1:-1,a=(.962+j*.311)*d;
      const y=.611+.293*Math.sin(a*1.977);
      const tip=[d*(.676-.408*u),y,.211+.841*u];
      razor(m,pos(a,.818,y),tip,.058,violet,l,Math.sin(Math.PI*u));
      star(m,...tip,.092*Math.sin(Math.PI*u),silver);
    }
  }
}

function note(m,c){
  m.rod(-.094,0,0,-.094,.274,0,.022,c);
  m.rod(.103,.054,0,.103,.326,0,.022,c);
  stroke(m,[[-.094,.248,0],[.103,.302,0]],.048,c);
  m.ellipsoid(-.144,0,0,.086,.06,.037,c,8,4);
  m.ellipsoid(.049,.047,0,.084,.06,.037,c,8,4);
}
function silk(m,o,d,low,c){
  const {t,v}=o;
  const length=low?2.686:4.394;
  const r=low?.607:.833;
  const start=3.633*t+.361;
  let p=null,q=null;
  for(let j=0;j<=17;j++){
    const a=j/17,b=a*length+start;
    const width=.096*v*Math.sin(a*2.972);
    const at=h=>pos(d*b,r+.147*Math.cos(b*2.91),
      (low?.278:.511)+(.148+.24*a)*Math.sin(b*1.699)+h);
    const u=at(-width),w=at(width);
    if(p)m.quad(p,q,w,u,j%4?c:gleam);
    if(j===17)star(m,...u,.148*v,gold);
    p=u;q=w;
  }
}
export function dancer(m,o){
  const {hit,slot,t,v,c,l}=o;
  if(hit){
    if(slot==='B'){
      return contacts(m,o,5,(m,p,i)=>{
        flashCut(m,p,Math.PI*i/5,.918,0,.132*(i%3-1),.091,i%2?rose:gold);
        fountain(m,p,3,j=>badge(m,0,0,0,.09,j%2?pink:gleam,5),1.261,.831);
      });
    }
    if(slot==='X')return fountain(m,o,4,i=>note(m,i%2?gold:rose),1.111,.744);
    for(let i=0;i<4;i++){
      const a=i*1.571+t*3.193;
      star(m,...pos(a,.513,.708+.347*v),.157*v,i%2?gold:pink);
    }
    flashCut(m,o,.632,.928);
    return;
  }
  if(slot==='X'){
    for(let j=0;j<5;j++){
      const a=j*2.4+t*3.21;
      m.group(...pos(a,.731,.249+.774*t-.139*(j%2)),a,()=>note(m,j%2?gold:rose),v,0,.271);
    }
  }else if(slot==='T'){
    for(let j=0;j<4;j++){
      const k=unit(t*1.75-.249*j);
      const x=j%2?.532:-.541,z=.734-j*.429;
      m.group(x,.039,z,j%2?.267:-.266,()=>{
        m.ellipsoid(0,0,0,.101,.026,.188,pink,9,3);
        bead(m,0,.012,-.162,.068,gold);
      },Math.sin(k*Math.PI));
    }
  }else if(slot==='C'){
    for(const d of sides)m.group(0,.491,0,0,()=>{
      ripple(m,.638,.106,.134*v,d===1?rose:gold,t*5.2,3.836);
    },1,d*.584);
  }else{
    silk(m,o,1,slot!=='B',rose);
    if(slot==='B'){
      silk(m,o,-1,false,gold);
      for(let i=0;i<5;i++){
        const a=i*tau/5+t*2.648;
        m.group(...pos(a,.834,.363+.236*Math.sin(a*3)),a,()=>note(m,i%2?rose:gold),v,0,a);
      }
    }
  }
}
