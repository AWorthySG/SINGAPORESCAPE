import { sides, tau, cream, white, stone, brass, glass, navy, steel, slate, jade, gold, sand,
  blossom, base, rosette, pillar, bead, loop, shade, stairs, archWindow, panes } from '../ports/masonry.js';
import { eye } from '../creatures/shapes.js';
const aqua=0x2dabb9,mint=0x89e2db,sky=0x7bccdf,plum=0x984879,fuchsia=0xe33476;

export function gardens(m,lod) {
  // The high end leans to one side. Each bow follows an elliptical glass
  // section, with staggered seams running across the conservatory.
  const n=lod?8:14,rows=lod?6:10;
  const pt=(i,j)=>{
    const a=Math.PI*j/rows,v=i/n;
    const r=Math.sin(Math.PI*(.056+v*.936))**.427;
    return [(v-.5)*3.918+.266*Math.sin(a)*r,.317+2.61*r*Math.sin(a)*(.78+.392*v),
      1.346*Math.cos(a)*r-.24*v];
  };
  base(m,3.894,2.667,stone);
  for(let i=0;i<n;i++)for(let j=0;j<rows;j++){
    const a=pt(i,j),b=pt(i+1,j),c=pt(i+1,j+1),d=pt(i,j+1);
    const tint=i%4===2?0x87d8de:j%3===1?0x5faeb9:0x5695b2;
    m.tri(a,b,c,tint);
    m.tri(a,c,d,shade(tint,j<3?.896:1.156));
    if(i%2===0)m.rod(...a,...d,.051,cream,6);
    if(!lod&&j%2===0)m.rod(...a,...b,.018,0xb1dce1,5);
    if(i===n-1)m.rod(...b,...c,.056,white,6);
  }
  m.box(-.172,.471,1.114,1.257,.736,.527,navy);
  archWindow(m,-.172,.182,1.396,1.104,.819,0xfcbc58,cream,true,lod);
  panes(m,-.172,.486,1.449,.723,.446,navy,cream,lod);
  stairs(m,-.172,1.335,.746,.197,stone,3,.096);
  for(const s of sides){
    for(let k=0;k<(lod?2:5);k++){
      const x=s*(.792+.199*k);
      m.ellipsoid(x,.493,1.132,.319,.314,.327,k%2?jade:0x63a137,7,5);
      if(!lod)blossom(m,x,.691+.213*Math.cos(k*2.711),1.265,.143,k%2?fuchsia:gold);
    }
  }
}

function durian(m,x,y,z,r,lod) {
  const n=lod?12:22,levels=lod?4:7;
  const pt=(i,j,h=0)=>{
    const a=tau*(i+(Math.round(j)%2)*.5)/n,b=Math.min(1,j/levels)*1.542;
    const v=(1+h)*Math.cos(b);
    return [x+Math.sin(a)*r*v,y+r*.818*(1+h)*Math.sin(b),z+.899*r*v*Math.cos(a)];
  };
  m.frustum(x,y-.065,z,r*1.037,r*1.044,.171,navy,n);
  for(let j=0;j<levels;j++)for(let i=0;i<n;i++){
    const a=pt(i,j),b=pt(i+1,j),c=pt(i+1,j+1),d=pt(i,j+1);
    const v=pt(i+.5,j+.5,lod?.158:.113);
    const tip=v.map((p,k)=>p*.69+(a[k]+b[k]+c[k]+d[k])*.0775);
    m.tri(a,b,tip,brass);m.tri(b,c,tip,0xd67329);
    m.tri(c,d,tip,i%3?sand:gold);m.tri(d,a,tip,0xf39e25);
  }
  bead(m,x,y+r*.82,z,.105,gold);
}
export function theatre(m,lod) {
  base(m,4.271,2.93);
  m.block(0,.592,-.038,3.825,.922,2.203,0x245869,.23);
  for(const s of sides){
    m.box(0,.916,s*1.092,3.839,.135,.133,cream);
    for(let j=-4;j<=4;j++){
      const x=j*.416;
      m.rod(x,.185,s*1.078,x+.172,.871,s*1.121,.044,gold,6);
      m.rod(x,.185,s*1.078,x-.172,.871,s*1.121,.044,cream,6);
    }
  }
  stairs(m,.025,1.132,1.17,.359,stone,4,.127);
  m.box(.032,.648,1.197,1.243,.612,.231,0xcd7031);
  panes(m,.029,.603,1.347,.884,.556,gold,navy,lod);
  m.box(0,1.031,1.173,1.548,.141,.674,white);
  durian(m,1.064,1.135,-.246,1.11,lod);
  durian(m,-.845,1.178,.046,1.412,lod);
}

export function supertree(m,lod,tall=true) {
  const colour=tall?plum:seaBlue,edge=tall?fuchsia:mint;
  m.frustum(0,.136,0,.977,.907,.27,stone,12);
  m.frustum(0,.299,0,.875,.919,.101,cream,12);
  m.lathe([[.283,0,0,slate],[.291,.532,.532,jade],[.877,.371,.371,jade],[1.918,.259,.259,colour],
    [2.48,.241,.241,colour],[2.998,.366,.366,colour],[3.477,.659,.659,colour],[3.488,0,0]],12);
  const n=lod?8:14;
  for(let i=0;i<n;i++){
    const a=tau*i/n;
    const pt=(r,y,u=0)=>[r*Math.sin(a+u),y,r*Math.cos(a+u)];
    m.curve([[...pt(.594,.35),.061,colour],[...pt(.319,1.392,.194),.039,colour],
      [...pt(.282,2.363,.334),.041,colour],[...pt(.439,2.999,.539),.046,colour],
      [...pt(.93,3.362,.689),.051,colour],[...pt(1.38,3.711,.78),.029,edge]],6);
    if(!lod||i%2===1) {
      m.rod(...pt(.437,2.942,.53),...pt(1.381,3.695,.24),.033,edge,6);
      m.rod(...pt(1.379,3.693,.24),...pt(1.38,3.693,.24+tau/n),.034,colour,6);
      bead(m,...pt(1.177,3.466,.397),.054,0xffcf44);
    }
    if(!lod) {
      const da=tau/n;
      m.rod(...pt(.857,3.328,.241),...pt(.857,3.328,.241+da),.031,colour,6);
      m.rod(...pt(1.127,3.501,.241),...pt(1.127,3.501,.241+da),.023,edge,6);
      m.rod(...pt(.784,3.289,.453),...pt(1.379,3.682,da+.597),.029,edge,6);
      m.rod(...pt(1.128,3.486,.241),...pt(1.371,3.7,.23-da*.5),.025,colour,5);
      const y=.51+1.959*((i*13)%17)/17;
      const r=.629-y*.132;
      m.ellipsoid(...pt(r*.826,y),.171,.317,.147,i%2?jade:0x70ad3b,8,5);
      m.group(...pt(r,y),a,()=>blossom(m,0,0,.087,.135,i%3?fuchsia:gold));
    }
  }
  m.frustum(0,3.416,0,.661,.717,.137,navy,14);
  m.frustum(0,3.516,0,.727,.718,.073,edge,14);
  m.frustum(0,3.561,0,.591,.565,.041,0x374567,14);
  m.frustum(0,3.618,0,.417,.331,.103,colour,12);
  m.ellipsoid(0,3.661,0,.295,.069,.296,sky,12,4);
  if(!lod)for(let i=0;i<6;i++)rosette(m,.594*Math.sin(tau*i/6),.313,.594*Math.cos(tau*i/6),.242,jade);
}
const seaBlue=0x15648b;

export function flyer(m,lod) {
  base(m,2.77,1.891,slate);
  const y=2.278;
  for(const a of sides)for(const d of sides){
    m.rod(a*.964,.151,d*.673,0,y,d*.316,.072,white,8);
    m.rod(a*.937,.184,d*.619,a*.309,.479,d*.589,.032,steel,6);
    m.box(a*.945,.251,d*.672,.216,.253,.241,navy);
  }
  m.rod(0,y,-.416,0,y,.416,.172,slate,10);
  for(const s of sides){
    loop(m,0,y,s*.109,1.846,1.846,.049,white,lod?18:36);
    bead(m,0,y,s*.434,.146,gold);
  }
}
export function cabins(m,t) {
  // Keep each passenger capsule level as the wheel turns.
  const n=18;
  for(let i=0;i<n;i++){
    const a=t*.056+tau*i/n,x=1.842*Math.sin(a),y=2.278+1.842*Math.cos(a);
    m.rod(0,2.278,0,x,y,0,.019,steel,4);
    m.box(x,y,0,.298,.223,.348,i%3===0?glass:sky);
    m.box(x,y-.107,0,.323,.054,.383,navy);
    m.box(x,y+.114,0,.316,.041,.391,white);
    m.box(x,y,.187,.026,.207,.023,white);
  }
}
export function lionfish(m,lod) {
  m.frustum(0,.171,0,1.486,1.503,.341,stone,18);
  m.frustum(0,.343,0,1.541,1.503,.093,cream,18);
  m.frustum(0,.401,0,1.445,1.421,.081,aqua,18);
  m.group(-.261,0,-.164,-.839,()=>{
    const c=0xf7e8c5;
    m.curve([[0,.626,-1.076,.185,seaBlue],[0,.698,-.714,.41,aqua],
      [0,.871,-.186,.578,sky],[0,1.236,.049,.438,cream],[0,1.779,.014,.35,c]],12);
    for(let i=0;i<9;i++){
      const a=i*tau/9;
      m.ellipsoid(.442*Math.cos(a),1.913+.474*Math.sin(a),.013,.271,.268,.261,
        i%2?0xd59d61:sand,9,5);
      if(!lod)bead(m,.434*Math.cos(a),1.913+.483*Math.sin(a),.226,.138,plasterGold);
    }
    m.ellipsoid(0,1.942,.294,.463,.469,.437,c,12,7);
    m.ellipsoid(0,1.729,.653,.241,.143,.128,navy,9,5);
    for(const d of sides) {
      m.ellipsoid(.134*d,1.836,.667,.157,.127,.153,white,9,5);
      eye(m,.207*d,2.039,.647,.062);
      m.rod(.119*d,2.149,.658,.298*d,2.213,.548,.047,sand,7);
      m.ellipsoid(.278*d,.95,-1.072,.263,.106,.291,sky,8,5);
      if(!lod)for(let j=0;j<4;j++){
        for(let k=0;k<3;k++){
          bead(m,(.49-.031*k)*d,.723+.166*k,-.574+j*.231,.117,(k+j)%2?sky:mint);
        }
      }
    }
    m.ellipsoid(0,1.945,.797,.12,.061,.068,navy,8,4);
    m.curve([[0,1.71,.699,.061,sky],[0,1.646,.864,.071,sky],
      [0,1.479,1.018,.058,sky],[0,1.077,1.182,.067,sky],[0,.416,1.296,.101,white]],8);
  });
  for(let i=-3;i<=3;i++){
    const x=.672+.412*Math.sin(i),z=.378*i;
    m.ellipsoid(x,.443,z,.318,.29,.266,i%2?stone:slate,7,4);
    if(!lod)blossom(m,x,.674,z,.146,i%2?gold:fuchsia);
  }
}
const plasterGold=0xfbc590;
export function spray(m,t){
  const x=-.261-1.296*Math.sin(.839),z=-.164+1.296*Math.cos(.839);
  for(let i=0;i<8;i++){
    const f=(t*2+i*.124)%1,a=i*2.41;
    bead(m,x+.246*f*Math.sin(a),.467+.241*f*(1-f)*4,z+.245*f*Math.cos(a),.046*(1-.42*f),i%2?white:mint);
  }
}
export const bayModels={
  spiky_dome_theatre:[theatre,4.192,2.464],
  flower_dome:[gardens,4.015,3.144],
  observation_wheel:[flyer,4.064,4.248,1,cabins],
  supertree_tall:[supertree,2.772,3.734],
  supertree_short:[(m,lod)=>supertree(m,lod,false),2.073,2.795,.743],
  lionfish_fountain:[lionfish,3.143,2.697,1,spray]
};
