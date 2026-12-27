import { drink,durian } from '../models/tools.js';
import { gold,gleam,ink,pearl,steel,brass,leather,red,mint,green,blue,teal,silver,pink,plum,
  sides,tau,bead,star,pos,ripple,fountain,ease,unit } from './shapes.js';

const curry=0xf96918,husk=0x6a941f,cream=0xffcf92;
function rind(m) {
  m.ellipsoid(0,0,0,.119,.154,.051,husk,7,5);
  for(let j=0;j<3;j++)for(const d of sides)m.group(0,.079*(j-1),0,0,()=>{
    m.frustum(d*.047,.069,0,.037,0,.086,husk,5);
  },1,.997);
  m.ellipsoid(0,0,-.033,.116,.14,.044,pearl,8,5);
  for(const d of sides)m.ellipsoid(.043*d,.02*d,-.069,.056,.094,.053,gleam,7,4);
}
export function durian_seller(m,o) {
  const {slot,hit,t,v}=o,all=slot==='B';
  if(slot==='C'&&!hit){
    for(let j=-3;j<=3;j++)m.group(...pos(.461*j,.737,.47),.461*j,()=>rind(m),v*1.483,.113,.216*j);
    return;
  }
  if(hit||slot==='X'||slot==='T'){
    fountain(m,o,all?9:slot==='Z'?3:5,i=>{
      if(all&&i%3===1){
        m.block(0,0,0,.36,.099,.036,i===4?brass:leather,.01);
        m.box(-.14,0,.019,.027,.026,.018,steel);
      }else if(!all||i%3===2)rind(m);
      else durian(m,.147,i?green:husk);
    },all?1.421:.817,all?1.15:.723);
    ripple(m,.236+.69*t,.023,.061*v,gleam);
  }else{
    for(let j=0;j<(all?8:4);j++){
      const f=unit(t*1.673-(j%4)*.191);
      const a=j*2.441,r=.223+f*(all?.56:.267);
      star(m,Math.cos(a)*r,.71+Math.sin(a)*r,.743,.132*Math.sin(f*Math.PI),j%2?gleam:green);
    }
  }
}

function flame(m,x,y,z,r,h,t,i){
  const wind=Math.sin(t*12+i*3)*.081;
  m.sweep([[x,y,z,.048*r,red],[x+wind*.38,y+h*.29,z+.048,.115*r,curry],
    [x-wind*.311,y+h*.61,z+.122,.067*r,gold],[x+wind,y+h,z+.196,0]],6);
  if(i%2)bead(m,x+wind,y+h+.081,z+.168,.037*r,gleam);
}
export function hawker(m,o){
  const {t,v,slot,hit}=o,rush=slot==='B',swipe=slot==='X';
  if(slot==='C'&&!hit){
    m.group(.192,.361,.779,.29,()=>{
      m.lathe([[-.043,.492,.492,ink],[.001,.497,.497,silver],[.064,.42,.42,steel],
        [.138,.176,.176,brass],[.149,.064,.064,leather],[.202,.087,.087],[.221,0,0]],18);
      ripple(m,.431,.066,.022,gold);
    },v*.861,1.394);
    return;
  }
  const fire=slot==='T'||rush||swipe;
  const n=rush?9:fire?6:3;
  for(let i=0;i<n;i++){
    const a=hit?i*tau/n:(i/(n-1)-.5)*(swipe?2.671:1.417)+(swipe?1.3*(t-.5):0);
    const r=(hit?.372+t*.483:.763+.13*v);
    const x=Math.sin(a)*r,z=Math.cos(a)*r;
    if(fire){
      const k=hit?v:v*(.68+.32*Math.cos(t*6*Math.PI-i*.299));
      flame(m,x,hit?.079:.279,z,k,(.48+.162*(i%3))*k,t,i);
    }else star(m,x,.529+t*.391,z,.132*v,i%2?gold:gleam);
  }
  if(hit)fountain(m,o,rush?10:5,(i,u)=>{
    if(i%3===0){
      m.ellipsoid(0,0,0,.096,.027,.073,pearl,7,4);bead(m,0,.028,0,.041,gold);
    }else if(i%2)m.box(0,0,0,.118,.056,.071,mint);
    else m.curve([[-.093,.021,0,.014,gleam],[0,.076,0,.017],[.098,-.016,0,.014]],5);
  },rush?1.108:.684,.926);
}

function steam(m,x,y,z,t,v,c) {
  for(let j=0;j<2;j++){
    const path=[];
    for(let i=0;i<=7;i++){
      const u=i/7;
      path.push([x+Math.cos(u*7+t*9)*.039+(j-.5)*.081,y+u*(.314+.151*j),z+.041*j,
        .017*v*(1-u*u),c]);
    }
    m.sweep(path,5);
  }
}
function saucer(m,t,v,egg){
  m.lathe([[-.071,.131,.131,teal],[-.053,.132,.132,pearl],[-.009,.247,.247,blue],[.008,.246,.246,pearl],
    [.011,.21,.21],[-.014,.147,.147],[-.017,0,0]],13);
  if(egg) {
    m.ellipsoid(0,.014,0,.188,.061,.146,pearl,9,5);
    for(const d of sides)bead(m,.072*d,.057,0,.076,gold);
  }else drink(m);
  steam(m,0,egg?.119:.286,0,t,v,pearl);
}

export function kopitiam_barista(m,o){
  const {slot,t,v,hit}=o,rush=slot==='B';
  if(hit){
    // A slosh follows each rim, breaking into coffee and condensed milk.
    const r=.347+t*(rush?.649:.485);
    for(let j=0;j<3;j++){
      const a=j*2.094+t*.747;
      let prev;
      for(let k=0;k<=8;k++){
        const b=a+k*.265,h=v*(.104+.049*((j+k)%3));
        const row=[pos(b,r,.016),pos(b,r+.062,h),pos(b,r+.077,h+.059*v)];
        if(prev){
          m.quad(prev[0],prev[1],row[1],row[0],0x924718);
          m.quad(prev[1],prev[2],row[2],row[1],cream);
        }
        if(k%3===1)bead(m,...pos(b,r+.101,h+.132*v),.038*v,cream);
        prev=row;
      }
    }
    if(rush)fountain(m,o,7,(i,u)=>bead(m,0,0,0,.054,i%2?cream:leather),.91);
  }else if(slot==='Z'||slot==='T'){
    steam(m,-.484,.986,.556,t,v,pearl);
    if(slot==='T')for(let i=0;i<3;i++)star(m,-.326+.291*i,.732+t*.5,.724,.121*v,gold);
  }else{
    const egg=slot==='C',n=egg?1:rush?5:3;
    for(let j=0;j<n;j++){
      const a=n===1?.029:(j/(n-1)-.5)*(rush?3.46:2.29);
      const u=ease(t,j*.063,j*.063+.271)-ease(t,.78,.996);
      if(u<=.02)continue;
      m.group(...pos(a,.874,.117+u*.206),a,()=>saucer(m,t+j,u,egg),u*(egg?1.33:1));
    }
  }
}
function pearlTea(m,t){
  drink(m,true);
  for(let i=0;i<5;i++)bead(m,.079*Math.cos(i*3.11),.088+.054*Math.sin(t*14+i),.064*Math.sin(i*3.11),.027,plum);
}
export function bubble_tea_barista(m,o){
  const {slot,t,v,hit}=o,ice=slot==='C'||slot==='T',rush=slot==='B';
  if(ice){
    fountain(m,o,slot==='C'?5:9,i=>{
      m.block(0,0,0,.174,.186,.174,0x77d4ed,.025);
      m.box(-.058,.033,.089,.026,.072,.014,pearl);
      m.box(0,.095,0,.12,.007,.107,0xc5f7ff);
    },slot==='C'?.646:1.012,.775);
  }else{
    const n=rush?17:slot==='Z'?6:13;
    for(let j=0;j<n;j++){
      const a=j*2.4+t*2.633,u=(t*.943+j/n)%1;
      const r=(hit?.369+u*.574:.833);
      const x=r*Math.sin(a),y=.061+u*(rush?1.17:.665),z=r*Math.cos(a);
      const k=(.058+.016*(j%3))*v;
      bead(m,x,y,z,k,j%3?0x472033:pink);
      bead(m,x-k*.62,y+k*.504,z+k*.499,k*.262,pearl);
    }
    if(rush&&!hit)for(let j=-1;j<=1;j++)
      m.group(j*.309,.081+.112*v,.752,j*.27,()=>pearlTea(m,t),v*1.142,.082,.31*Math.sin(j+t*12));
    if(hit||slot==='Z')ripple(m,.476+.411*t,.026,.092*v,slot==='Z'?pink:cream);
  }
}
