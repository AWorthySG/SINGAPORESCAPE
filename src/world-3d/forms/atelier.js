// The Penang langur swings a pointed wash brush across its body. Both
// hands, the ferrule and the bristles use the same shaft in world space.
import {grasp,forearm} from '../creatures/primates.js';
import {vaneTip} from '../creatures/vanes.js';
import {contour,rosette} from '../creatures/contour.js';
import {gold,pearl,iris,sides,rose} from '../creatures/shapes.js';
import {pinna} from '../../preview-3d/models/pelage.js';
import {rigid} from '../../preview-3d/models/figure.js';

const c=0x30283e,tip=0x564762,ink=0x171830,hand=0x715056,
  white=0xffebdd,azure=0x1386fd,lemon=0xffdc24,pink=0xff2791;

function dye(m,skin,z,a,col){
  rosette(m,skin,z,a,.049,.31,col);
  for(let i=0;i<7;i++){
    const phi=i*.899,s=Math.sin(phi),q=Math.cos(phi),d=i%2?.86:1.234;
    rosette(m,skin,z+s*.049*d,a+q*.322*d,.018,.103,col);
  }
}
function profile(m){
  const coat=contour(m,[[-.235,0,.026,.026],[-.16,.191,-.121,.163],
    [-.061,.233,-.164,.221],[.039,.237,-.161,.234],[.154,.216,-.127,.171],
    [.202,.169,-.096,.12],[.232,.114,-.101,.044],[.26,0,-.069,-.069]],
    c,{n:20,belly:white,back:tip});
  dye(m,coat,.014,-.321,azure);
  for(let j=-2;j<=2;j++){
    const x=j*.063;
    vaneTip(m,[x,.173,.114],[x+.014,.256,-.001],
      [x,.253-.019*j*j,-.193+.029*j*j],[.051,0,.038],
      j===-1?azure:tip,j===-1?0x5ed1ff:c,[0,1,0]);
  }
  for(const d of sides){
    m.group(.211*d,.001,-.029,.466*d,()=>pinna(m,d,.081,.084,tip,hand,.101));
    for(let i=0;i<5;i++){
      const q=i/5;
      vaneTip(m,[d*.103,.071-.176*q,.135],[d*(.22-.058*q),.024-.139*q,.146],
        [d*(.281-.071*q),.092-.313*q,.026],[.023,.041,.026],
        i%2?white:pearl,0xd7b5c1);
    }
    m.ellipsoid(d*.107,.028,.179,.103,.112,.066,0x7d6670,11,7);
    m.group(d*.099,.019,.232,d*.409,()=>{
      m.ellipsoid(0,.004,0,.074,.077,.024,ink,12,7);
      iris(m,-d*.012,0,.016,.051,0xe17927,white,.816);
      m.curve([[-.108*d,-.002,.033,.013,white],[-.061*d,.026,.055,.021,white],
        [.006*d,.081,.043,.033,white],[.084*d,.122,-.039,.023,white],
        [.162*d,.113,-.152,.002,0xe9bea9]],8);
      m.curve([[-.077*d,.009,.059,.002,ink],[-.007*d,.051,.053,.011,ink],
        [.064*d,.082,.003,.001,c]],6);
    });
  }
  m.ellipsoid(0,-.067,.213,.121,.094,.073,0xf2c2ac,15,8);
  m.ellipsoid(0,-.043,.278,.041,.021,.016,hand,9,5);
  m.ellipsoid(.017,-.101,.277,.073,.041,.021,ink,12,6);
  m.ellipsoid(.019,-.115,.294,.041,.018,.01,rose,9,5);
  m.curve([[-.061,-.092,.293,.004,ink],[.049,-.077,.295,.011,ink],
    [.11,-.044,.256,.004,ink]],6);
  for(const d of sides)m.frustum(d*.039,-.086,.296,.001,.011,.034,white,6);
}

function brush(m,p,y){
  const {hit,prep,t,step}=p;
  const x=.033+.136*hit+.061*prep,z=.413+.263*hit;
  // Lift both hands about the same shaft as the knees flex. Keep the
  // tip of the loaded brush just brushing the ground at full crouch.
  const tilt=.799-.247*prep+.993*hit+.044*Math.sin(3*t);
  const angle=Math.max(tilt,Math.acos(Math.min(1,(y-.075)/.543)));
  const axis=[-Math.sin(angle),-Math.cos(angle),.141+.681*hit];
  const at=s=>[x+s*axis[0],y-.043+s*axis[1],z+s*axis[2]];
  for(const d of sides){
    const palm=at(-.171*d);
    const arm=[palm[0]+d*.061,palm[1]+.029,palm[2]-.053];
    const joint=[d*(.299-.051*d*hit),y-.081+.051*d+.031*step,.139+.261*hit];
    forearm(m,d,[d*.158,y+.092,.027],joint,arm,.083,c,tip);
    m.group(...arm,-d*.479,()=>grasp(m,d,hand,true),1,-.093,-angle);
    for(let i=-1;i<=1;i++){
      const w=i===0?.035:.017;
      m.ellipsoid(joint[0]+d*.051,joint[1]+.037*i,joint[2]+.029-.012*i,
        w*1.169,w,w,d>0?pink:lemon,8,5);
    }
  }
  m.rod(...at(-.369),...at(.268),.029,0x993829,9);
  m.rod(...at(-.389),...at(-.333),.037,gold,10);
  m.rod(...at(.222),...at(.314),.048,gold,10);
  m.rod(...at(.243),...at(.269),.05,0xbf7036,10);
  const a=at(.291),b=at(.372),q=at(.457),r=at(.543);
  m.curve([[...a,.043,0xb47b48],[...b,.077,white],
    [q[0]+.037,q[1]+.008,q[2],.061,0x56beff],
    [r[0]+.089,r[1]-.019,r[2],.006,azure]],11);
  if(hit>.28)for(let j=0;j<4;j++){
    const u=(hit-.28)*.439;
    m.ellipsoid(r[0]+.094+.046*j-u,r[1]-.019+u*(1-.173*j),
      r[2]+u*(1-.136*j),.019,.016,.031,j%2?azure:0x64c6ff,7,4);
  }
}
export function artist(m,p){
  const {t,hit,prep,step}=p;
  const y=.417+.027*Math.sin(t*3.61)+.047*Math.abs(step)-.081*prep-.023*hit;
  const r=.084*Math.sin(t*3.844)-.101*hit;
  m.curve([[0,y-.053,-.206,.056,c],[-.143,y-.117,-.417,.072,tip],
    [-.412,y-.047,-.541,.073,c],[-.667+r,y+.143,-.49,.071,tip],
    [-.671+r,y+.389,-.342,.068,c],[-.576+r,y+.486,-.269,.067,pink],
    [-.421+r,y+.41,-.191,.051,c],[-.434+r,y+.289,-.182,.042,c],
    [-.487+r,y+.311,-.173,.009,tip]],11);
  m.group(0,y,.126*hit,-.139,()=>{
    const body=contour(m,[[-.349,0,-.088,-.088],[-.237,.169,-.242,.047],[-.128,.163,-.206,.171],
      [.041,.201,-.147,.213],[.135,.121,.037,.21],[.203,0,.13,.13]],c,{belly:0xb9a2a1,n:16});
    for(const d of sides)dye(m,body,-.141,d*.97,d<0?pink:lemon);
  },1,.148*hit);
  for(const d of sides){
    const foot=[.218*d,.042+.092*Math.max(0,step*d),-.138+.089*d*step];
    const knee=[.272*d,y-.171,.021];
    m.curve([[.113*d,y-.068,-.159,.094,c],[.201*d,y-.083,-.084,.121,c],
      [...knee,.099,tip],[foot[0],foot[1]+.056,foot[2]-.074,.063,c],[...foot,.044,hand]],10);
    m.group(...foot,d*.421,()=>grasp(m,d,hand),.821);
    m.ellipsoid(.309*d,y-.179,.017,.072,.036,.039,d<0?lemon:azure,8,5);
  }
  m.group(0,y+.257-.037*hit,.089+.142*hit,-.087+.172*hit,
    ()=>rigid(m,'atelier/face',profile,m.coarse),1,.054+.186*hit,.061*step);
  brush(m,p,y);
}
