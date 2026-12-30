import {vane,vaneTip} from '../creatures/vanes.js';
import {plate,rosette} from '../creatures/contour.js';
import {sides,shade,pearl,dark,gold} from '../creatures/shapes.js';
import {bead} from '../../preview-3d/models/figure.js';

// Fish continue to propel themselves with the existing swim and lunge
// clocks. Vary their posture, depth, caudal lobes and articulated fins.
const bodyPlans=[
  // girth, back, belly, shoulder, tail, fork, yaw, pitch, roll, pulse
  [1,1,1,0,1,1,0,0,0,0],
  [1.143,1.162,1.176,-.029,1.103,.843,.364,.137,.127,.816],
  [.956,.926,1.134,.036,1.292,1.46,-.198,-.124,-.147,2.462],
  [.903,1.184,.866,.017,.831,1.11,-.476,.051,.251,1.726],
  [1.171,1.028,1.114,-.041,1.347,.784,.183,-.203,-.204,-1.786],
  [.941,1.136,.919,.058,1.069,1.624,-.347,.162,-.063,3.161],
];
export function swimmerPlan(p,spec){
  const {stage,habitat,stock=p.key}=p.form||{};
  const mode=(stage==='elder'?1:stage==='ancient'?2:0)+(habitat?3:0);
  const [w,h,b,sh,t,fork,yaw,pitch,roll,phase]=bodyPlans[mode];
  const data=spec.slice();
  data[0]*=w;
  data[1]*=h;
  data[2]*=b;
  data[3]=Math.min(.248,data[3]+sh);
  data[5]*=t;
  data[6]=Math.min(.227,data[6]*fork);
  const glide=1-p.hit;
  const mud=stock==='mudskipper';
  const at=glide*(mud?.542:1);
  const speed=mud?7.826:stock==='dugong'?3.782:stock.endsWith('koi')?4.016:stock==='todak'?7.183:5.863;
  return {data,mode,yaw:yaw*glide,pitch:pitch*at,roll:roll*at,phase:speed*p.t+phase};
}

const fins={
  // number of secondary lobes, pectoral length, angle, pennant
  mudskipper:[5,.176,.432,.062],toman_snakehead:[6,.219,.084,.107],
  wild_arowana:[4,.274,-.586,.18],archerfish:[6,.197,-.182,.139],
  cloud_koi:[6,.289,-.396,.361],solstice_koi:[7,.307,-.518,.338],
  harbour_scat:[5,.141,-.203,.028],pandan_gourami:[5,.151,-.231,.138],
  shipwake_trevally:[3,.186,-.541,.207],coral_bannerfish:[4,.176,-.326,.183],
  todak:[3,.284,-.117,.246],shard_lancer:[4,.271,-.207,.292],sunstripe_halfbeak:[2,.184,-.112,.216]
};
const splay=[.81,1.088,1.19,.878,.732,1.261];
export function pectoral(m,p,d,skin,spec,mode,beat,sand){
  const stock=p.form?.stock||p.key;
  const [n,len,pitch,thread]=fins[stock]||fins.archerfish;
  const [,,,,,,,back,,c,trim]=spec;
  const koi=stock.endsWith('koi'),mud=stock==='mudskipper';
  const lift=[-.267,.287,-.039,-.436,-.611,.161][mode];
  const angle=(mud?-.601:lift)+.227*beat+.257*p.hit;
  const span=len*splay[mode];
  const root=skin(.147,d*1.793,-.012).slice(0,3);
  const pad=(x,z,h=0)=>sand(x+root[0],z+root[2],.011+h+.057*Math.max(0,d*p.step))-root[1];
  const rows=[];
  const count=m.coarse?n:n*3;
  for(let j=0;j<=count;j++){
    const u=j/count,v=u-.5;
    const l=span*(.627+.388*Math.sin(u*Math.PI)+.06*Math.cos(n*u*6.283));
    const x=l*(mud?.776:.933+.187*v);
    const z=l*(mud?.346+v:pitch+v*1.056);
    const y=mud?Math.max(angle*l-.119*u,pad(d*x,z,.011)):angle*l-.119*u;
    rows.push([[d*.009,.043-.076*u,-.021*u],[d*x,y,z]]);
  }
  m.group(...root,0,()=>{
    const at=vane(m,rows,c,back,{axis:[.526*d,.839,0],camber:.047});
    for(let i=0;i<n;i++){
      const u=(i+.5)/n;
      const start=at(u,.081),mid=at(u,.59),end=at(u,.963);
      m.sweep([[...start,.009,back],[...mid,.006,trim],[...end,.003,trim]],5,true);
      if((mode===2||koi||mode===5)&&i<2&&!mud){
        const [x,y,z]=end;
        const v=thread*(1-.387*i);
        const tip=[x+d*(v*.321),y+v*(.243+.097*beat),z-v];
        vaneTip(m,mid,[x+d*.024,y-.022,z-.017],tip,[.026,.038,-.018],i%2?c:trim,c,[d*.623,.717,.32]);
      }
    }
    if(mud){
      const wrist=pad(.107*d,.059,.017);
      m.curve([[0,0,0,.035,c],[.064*d,wrist*.457,.044,.033,back],[d*.107,wrist,.059,.018,c]],7);
      for(let j=-1;j<=1;j++){
        const x=d*(.106+j*.042);
        m.rod(d*.107,wrist,.059,x,pad(x,.143),.143,.01,trim,5);
      }
    }
  });
}

export function ventral(m,p,skin,mode,spec,s){
  const id=p.form?.stock||p.key;
  const [,,,,,,,back,,fin,trim]=spec;
  const dart=/todak|lancer|trevally/.test(id),carp=id.endsWith('koi');
  if(id==='mudskipper'||id==='coral_bannerfish')return;
  const base=carp?.171:id==='archerfish'?.132:id==='toman_snakehead'?.097:dart?.119:.08;
  const height=base*[.91,1.156,.767,1.387,.967,1.516][mode];
  const rows=[];
  for(let i=0;i<=12;i++){
    const u=i/12,z=(dart?-.124:.041)-u*(dart?.251:.408);
    const [x,y]=skin(z,Math.PI,-.011);
    const l=height*Math.sin(u*Math.PI)**.739;
    const taper=dart?(1.719-1.32*u):1;
    rows.push([[x,y,z],[x+.034*s,y-l*taper,z-l*(dart?1.575:.931)]]);
  }
  const at=vane(m,rows,fin,back,{axis:[1,0,0],camber:.012});
  for(let j=0;j<6;j++){
    const v=.093+.148*j;
    m.sweep([[...at(v,.017,.002),.004,trim],[...at(v,.91,.004),.001,pearl]],4,true);
  }
  if(dart&&mode!==0){
    for(const d of sides)for(let i=0;i<3;i++){
      const start=skin(-.258-.063*i,d*.468);
      const [x,y,z]=start;
      vaneTip(m,[x,y,z],[x+.022*d,y+.05,z-.038],
        [x+.042*d,y+.072,z-.082],[.011,.013,.037],fin,trim,[d,0,0]);
    }
  }
}
export function details(m,p,skin,spec,mode,d){
  const id=p.form?.stock||p.key;
  const [,,,,,,,back,,c,k]=spec;
  if(id==='toman_snakehead'||id==='wild_arowana'||id==='archerfish'){
    const pred=id==='toman_snakehead';
    for(let j=0;j<4;j++){
      const a=1.324+.296*j;
      plate(m,skin,.229-.019*j,a*d,.047,.193,j%2?k:c,.016);
    }
    if(pred){
      for(let j=0;j<4;j++){
        const [x,y,z]=skin(.393+j*.019,d*(1.653-.139*j),.006);
        m.sweep([[x,y,z,.008,pearl],[x+.002*d,y-.024,z+.011,.001,k]],5,true);
      }
      markingJaw(m,d,skin,back);
    }
    if(mode===1||mode===4||mode===5){
      const [x,y,z]=skin(.209,d*2.344);
      m.curve([[x,y,z,.014,c],[x+.071*d,y-.054,z-.151,.009,k],
        [x+.051*d,y-.11,z-.369,.003,k]],5);
    }
  }
  if(id==='mudskipper'){
    const [x,y,z]=skin(.32,d*1.096,.009);
    if(!m.coarse)for(let j=0;j<4;j++)bead(m,x+.028*d,y-.01*j,z-.039*j,.012,0x65e6ff);
  }
}
function markingJaw(m,d,skin,c){
  const line=[];
  for(let j=0;j<7;j++){
    const [x,y,z]=skin(.347+.02*j,d*(1.948-.112*j),.005);
    line.push([x,y,z,.009,c]);
  }
  m.sweep(line,6);
}
export function grazers(m,mode,skin,trim,s){
  if(!mode)return;
  const profile=[0,1,3,2,4,6][mode];
  // Grazing dugongs carry loose sea grass and small remoras ride the
  // flank above the pectoral flipper.
  if(mode===1||mode===3||mode===5){
    for(let i=0;i<profile+2;i++){
      const x=.06*(i%2?1:-1),a=Math.sin(1.97*i+1);
      const w=i===0?.163:.24;
      const end=[x+a*w,-.271-.072*Math.sin(5.163*i),.613+.024*s+.043*a];
      vaneTip(m,[x*.117,-.101,.531],[x,-.148,.616],end,[.022,.014,-.006],
        i%2?0x84a72e:0x527630,0x385a21);
    }
  }
  for(const d of sides){
    for(let j=0;j<profile;j++)rosette(m,skin,.144-.083*j,d*(.697+.094*(j%3)),.024,.099,trim);
    if(mode===2||mode===4||mode===5){
      const [x,y,z]=skin(-.002,d*.901,.019);
      m.curve([[x,y,z+.134,.013,dark],[x+.021*d,y+.017,z+.083,.037,0x435575],
        [x,y+.008,z,.033,0x708598],[x-.046*d,y-.039,z-.137,.007,0x224976]],7);
      vaneTip(m,[x-.017*d,y,z-.097],[x-.047*d,y-.033,z-.124],
        [x-.084*d,y-.042,z-.189],[0,.045,.009],0x387b90,dark,[d,0,0]);
      bead(m,x+.054*d,y+.011,z+.093,.008,gold);
    }
  }
}
