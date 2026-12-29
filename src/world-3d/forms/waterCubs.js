import {predatorFace} from '../creatures/masks.js';
import {contour,plate} from '../creatures/contour.js';
import {vane,vaneTip} from '../creatures/vanes.js';
import {bead,rigid} from '../../preview-3d/models/figure.js';
import {sides,pearl} from '../creatures/shapes.js';
import {undyed} from '../paint/palette.js';

const cream=0xffe9b2,honey=0xffbe62,under=0xbe5c21,sun=0xf58b1a;
const tide=0x259895,sea=0x38c4b4,glint=0x8debb9,deep=0x186174;
const generations=[
  // head height, curl height, tail bend, flukes, mane length, tuft count
  [.503,.384,-.23,.337,.202,10],[.587,.522,.316,.389,.237,13],
  [.636,.711,-.384,.348,.261,15],[.537,.429,.469,.454,.213,11],
  [.643,.684,-.32,.331,.253,12],[.566,.644,.32,.447,.286,17]
];
function mane(m,mode){
  const [,,,,l,n]=generations[mode];
  for(let j=0;j<n;j++){
    const a=6.283*j/n,x=Math.sin(a),y=Math.cos(a);
    const t=j%2?under:sun;
    const r=l*(1+.083*Math.cos(a*3.576));
    m.group(.147*x,.127*y,-.097,0,()=>{
      const path=[[0,0,.029,.064,t],[.074*x,.067*y,.014,.079,j%2?honey:sun],
        [.12*x+.053*y,.123*y-.036*x,-.036,.066,honey],
        [r*x*.754+.087*y,r*y*.656-.073*x,-.072,.036,sun],
        [r*x*.487+.132*y,r*y*.431-.112*x,-.104,.004,under]];
      m.curve(path,9);
      if(!m.coarse)m.curve(path.slice(0,4).map(([x,y,z,r],i)=>[x,y,z+r,.012-i*.003,cream]),5);
    });
  }
  m.curve([[-.139,.088,.091,.031,under],[-.101,.166,.063,.062,sun],[0,.182,.041,.064,honey],
    [.103,.191,.013,.042,sun],[.194,.168,.056,.003,cream]],9);
}
function flukes(m,mode,span){
  for(const d of sides){
    const rows=[];
    const fan=mode%2?.273:.196;
    for(let i=0;i<=10;i++){
      const u=i*.1,v=Math.sin(Math.PI*u),h=span*(u+.022);
      const taper=.114*v**.688;
      const x=d*(u*fan+.036*v);
      const z=(d*.141-.082)*u-.029*v;
      rows.push([[x-taper*.623*d,h+.038*v,z-taper*.446*d],[x+taper*.817*d,h-.017*v,z+taper*.553*d]]);
    }
    const skin=vane(m,rows,sea,deep,{camber:.023,axis:[d*.564,.08,.722],vein:glint});
    for(let j=0;j<5;j++){
      const u=.081+j*.208;
      m.sweep(rows.map((_,i)=>[...skin(i*.1,u,.006),.009-.00068*i,j%2?glint:tide]),4,true);
    }
  }
}

function paws(m,p,d,h){
  const y=.057+.102*Math.max(0,p.step*d),z=.309+p.step*d*.123;
  const x=.128*d;
  m.curve([[x*.583,h-.092,.209,.091,honey],[x,h*.519,.244,.096,cream],
    [x*1.18,y+.143,z-.036,.076,honey],[x,y+.035,z,.068,cream]],9);
  m.group(x,y,z,d*.159,()=>{
    m.lathe([[-.037,0,0,under],[-.032,.093,.091,cream],[0,.099,.097,cream],
      [.053,.079,.076,cream],[.081,0,0,honey]],11,true);
    for(let j=-1;j<=1;j++){
      const u=.053*j;
      m.ellipsoid(u,-.013,.081-.018*j*j,.043,.043,.056,cream,9,6);
      m.ellipsoid(u,-.024,.124-.014*j*j,.017,.017,.019,pearl,7,4);
    }
  });
}

function fish(m,p,mode,lift,turn,span){
  const wave=.058*Math.sin(p.t*4+mode);
  const u=turn+wave+.148*Math.sign(turn);
  const y=lift+.081*Math.cos(p.t*4+mode)-.074*p.hit;
  const skin=contour(m,[[-.716,0,y,y,0,tide,u],[-.689,.082,y-.057,y+.071,0,tide,u],
    [-.647,.099,y*.639-.033,y*.774+.106,0,sea,.881*u],
    [-.595,.129,y*.367-.018,y*.571+.155,0,sea,.742*u],
    [-.524,.144,.085,y*.418+.157,0,sea,.573*u],
    [-.451,.165,.054,y*.21+.219,0,sea,.389*u],
    [-.346,.184,.042,.31,0,tide,.223*u],[-.191,.199,.026,.337,0,tide,.06*u],
    [-.077,.201,.014,.369,0,sea],[.068,.174,.026,.376,0,glint],
    [.127,0,.174,.174]],sea,{n:20,belly:glint,back:tide,side:deep});
  for(const d of sides){
    for(let i=0;i<(m.coarse?2:4);i++)for(let j=0;j<6;j++){
      const z=.026-.107*j-.051*(i%2);
      plate(m,skin,z,d*(.302+i*(m.coarse?.857:.491)),.079,.358,(i+j)%2?glint:sea,.019);
      if(!m.coarse) {
        const arc=[-.414,-.203,0,.203,.414].map(a=>[
          ...skin(z-.064+.183*a*a,d*(.302+i*.491+a),.019).slice(0,3),.005,deep]);
        m.curve(arc,4);
      }
    }
    const base=skin(-.264,d*1.129);
    const [x,h,z]=base;
    vaneTip(m,[x-.031*d,h,z],[x+.093*d,h+.012,z-.152],
      [x+d*.124,h+.151,z-.263],[.024*d,.091,.017],sea,glint,[d,0,0]);
  }
  m.group(u,y,-.678,.467+u*.243,()=>flukes(m,mode,span),1,-.164+wave,-u*.432);
}
export function whelp(m,p){
  const {stage,habitat}=p.form||{};
  const mode=(stage==='elder'?1:stage==='ancient'?2:0)+(habitat?3:0);
  const [height,lift,turn,span]=generations[mode];
  const h=height+.021*Math.sin(p.t*3.113)-.088*p.hit;
  fish(m,p,mode,lift,turn,span);
  m.lathe([[.051,0,0,under,.12],[.076,.154,.179,honey,.117],[.178,.215,.232,cream,.131],
    [.301,.22,.206,honey,.153],[h-.011,.19,.185,honey,.189],[h+.093,0,0,cream,.218]],18,true,true);
  for(const d of sides)paws(m,p,d,h);
  m.group(0,h,.246+.088*p.hit,turn*.656*(1-p.hit),()=>{
    rigid(m,'cub-curls/'+mode,q=>mane(q,mode),m.coarse);
    predatorFace(m,{...p,key:'tiger_cub'},0xffc76d,cream,under);
    undyed(m,()=>{
      const t=p.t*5,x=.016*Math.cos(t);
      const r=.021+.011*p.hit;
      m.curve([[0,-.098,.223,r,0x3388d8],[x,-.042,.324,r,0x8feeff],
        [x,-.064,.408+.116*p.hit,r*.793,0x59cef7],[0,-.154,.467+.224*p.hit,r*.478,0x449be2]],8);
      for(let i=0;i<3;i++)bead(m,x*Math.cos(t+i),-.181-.041*i,.493+.023*i+.231*p.hit,
        .013+.006*Math.sin(t+i),i%2?0x48acfe:0xb3efff);
    });
  },1.137,-.137+.212*p.hit,.084*Math.sin(p.t*3.11+mode));
}
