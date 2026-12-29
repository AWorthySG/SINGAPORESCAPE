import {rigid,bead} from '../../preview-3d/models/figure.js';
import {sides,eye,pearl,shade} from '../creatures/shapes.js';
import {vaneTip} from '../creatures/vanes.js';

const amber=0xeb8f4c,coral=0xce502f,cream=0xffdf90,ink=0x311e32;
function scallop(m){
  for(const d of sides){
    m.ellipsoid(0,.011,.023*d,.148,.112,.031,0xfdaf71,14,6);
    for(let i=-4;i<=4;i++){
      const a=i*.269,s=Math.sin(a),c=Math.cos(a),t=i%2===0;
      m.curve([[.006*s,-.097,.005*d,.007,coral],[.067*s,.061*c-.06,.047*d,.019,t?amber:coral],
        [.127*s,.147*c-.04,.049*d,.026,t?cream:amber],[.161*s,.19*c-.052,.026*d,.028,t?cream:amber],
        [.172*s,.211*c-.057,.019*d,.009,cream]],6);
    }
  }
  bead(m,.022,-.027,.059,.031,pearl);
  m.ellipsoid(0,-.097,0,.119,.039,.022,0xce6846,9,5);
}
function prawn(m){
  const back=[[-.261,.079,0,.003,coral],[-.166,.033,0,.043,coral],[-.094,.008,0,.07,amber],
    [-.021,0,0,.061,coral],[.041,.008,0,.055,amber],[.116,.006,0,.053,coral],
    [.178,-.016,0,.042,amber],[.218,-.066,0,.026,coral]];
  m.sweep(back,9,true);
  for(let i=3;i<7;i++){
    const [x,y,,r]=back[i];
    m.ellipsoid(x,y,0,.019,r*1.059,r*1.063,i%2?0xffbf89:0xec723c,8,5);
    if(!m.coarse)for(const d of sides)m.curve([[x,y-r*.727,.016*d,.007,cream],
      [x-.014,y-r-.031,.026*d,.006,amber],[x+.023,y-r-.048,.032*d,.001,coral]],5);
  }
  for(const d of sides){
    bead(m,-.157,.046,.038*d,.016,ink);
    m.curve([[-.143,.013,.018*d,.005,amber],[-.279,-.034,.071*d,.004,amber],
      [-.345,.02,.11*d,.002,cream],[-.334,.103,.142*d,.001,cream]],5);
  }
  for(let i=-1;i<=1;i++)vaneTip(m,[.208,-.058,0],[.24+.04*i,-.109,0],[.239+.079*i,-.158+.024*i,.01],[.044,.021,0],amber,coral);
}
function loach(m){
  const b=0x475267,c=0x57978e;
  m.curve([[-.236,-.031,0,.021,b],[-.195,-.034,0,.056,c],[-.1,-.014,0,.062,b],[0,0,0,.047,c],
    [.112,-.041,.011,.038,b],[.228,-.062,0,.032,c],[.327,.018,0,.019,b],
    [.408,.035,.017,.011,c],[.456,-.036,.007,.002,c]],10);
  for(const d of sides){
    m.group(-.189,-.018,.046*d,d<0?Math.PI:0,()=>eye(m,0,0,0,.016));
    vaneTip(m,[-.112,-.024,.039*d],[-.068,-.077,.09*d],[.008,-.121,.119*d],[.044,.029,0],c,0x92cfa3);
    for(let i=0;i<5;i++)bead(m,-.118+i*.031,.016,.043*d,.01,i%2?0xcacc69:cream);
  }
}
const food={prawn,loach,scallop};
const catches={
  river_otter:{elder:'prawn',ancient:'loach',field:'scallop',pale:'loach',russet:'prawn'},
  smooth_otter:{young:'scallop',wild:'prawn',elder:'loach',field:'prawn',youngField:'prawn',wildField:'loach',
    feralField:'scallop',elderField:'scallop'},
};
// In a river otter's arms or attached directly to the lower jaw.
export function holdCatch(m,p,fish,y,z){
  const {stage,habitat}=p.form||{},river=p.key==='river_otter',kinds=catches[p.key];
  const pick=habitat?river?kinds[habitat]||kinds.field:kinds[stage?stage+'Field':'field']:kinds[stage];
  const draw=pick?food[pick]:fish;
  if(!draw)return;
  const raised=!river&&habitat&&stage==='wild';
  const scale=river?pick==='loach'?1.13:1.077:raised?1.159:stage==='young'?.649:.79;
  const roll=(habitat?1:-1)*(pick==='scallop'?.19:raised?.432:river?.514:.248);
  const show=()=>m.coarse?draw(m):rigid(m,'otter/'+(pick||'catch'),draw);
  if(river)m.group(.036,y,z,Math.PI,show,scale,0,roll);
  else m.group(0,pick==='scallop'?-.153:-.094,.258,habitat?Math.PI:0,show,scale,.089,roll);
}

const turns={
  young:[.386,.152,-.116,.64],wild:[.574,.531,.331,1.146],
  feral:[.711,.076,-.284,.59],elder:[.661,.219,.262,1.35],
  dire:[.549,.713,-.136,.53],ancient:[.601,.494,.177,.744],
  field:[.639,.507,.297,1.314],
};
export function oar(m,p,h,c,k,tip){
  const {stage,habitat}=p.form||{};
  const [span,height,end,bend]=turns[stage]||turns.field,river=p.key==='river_otter';
  const d=habitat?-1:1,z=river?-.226:-.401;
  if(!river&&habitat&&stage==='wild'){
    const shift=.151*Math.sin(p.t*3.941)-.284*p.hit;
    m.curve([[0,h-.031,z,.141,tip],[-.081,h-.057,-.607,.107,c],
      [-.3,h-.063,-.772,.09,c],[-.457,h+.074,-.823,.072,k],
      [-.48+shift*.22,h+.258,-.771,.055,k],[-.38+shift*.51,h+.418,-.637,.048,c],
      [-.223+shift,h+.462,-.491,.036,c],[-.092+shift,h+.391,-.405,.008,tip]],10);
    return;
  }
  const tail=[[0,h-.035,z,.143,tip],[.078*d,h*.691,z-.193,.106,c]];
  for(let i=1;i<=7;i++){
    const u=i/7,t=Math.sin(2.091*u),sway=.063*Math.sin(4.5*p.t-3*u)*(1+p.step*.51);
    const x=.078+(span*(habitat?1.294:1)-.078)*Math.sin((1.123+bend*.778)*u)+(habitat?.197*u:0);
    const y=h*.691*(1-u)+height*u**1.726+.084*u-.037*t+
      Math.sin(4.8*u)*bend*(habitat?.093:.047)+.102*p.hit*u;
    tail.push([d*(x+sway*u),Math.max(y,.072),z-.193+(end-z+.193)*u-(river?.183:.361)*t,
      .005+.095*(1-u)**.807,i===7?tip:i<3?c:shade(k,.947+.079*Math.sin(4*u))]);
  }
  m.curve(tail,10);
}
