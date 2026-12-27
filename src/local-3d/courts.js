// Scenery shares the squad camera. Projected floor coordinates stay fixed
// under the control seats when a phone rotates or the split panel moves.
import { grove } from '../world-3d/groves.js';
import { rigid,stroke,gold,brass,pearl,bead,gleam,tau,ink,sides } from '../preview-3d/models/figure.js';
import { ripple,star } from '../preview-3d/actions/shapes.js';

export const courts={
  merlion:{sky:'day',trees:'coconut_palm',water:0x438e9e,foam:0x9be6de,frame:0x315e78,
    wood:0x995840,lamp:0xee5048,seat:0xe7b673,ground:[0xf4d097,0xf7d99e,0xf3d09b,0xf6d8a2],shade:0xbb905d},
  night_safari_tiger:{sky:'night',trees:'bamboo',water:0x264568,foam:0x4384a5,frame:0x222f45,
    wood:0x683b34,lamp:0xd54648,seat:0x6d5892,ground:[0x605587,0x635986,0x65598b,0x615889],shade:0x40375d},
  mangrove_hydra:{sky:'sunset',trees:'mangrove',water:0x126169,foam:0x7bb6a5,frame:0x213f48,
    wood:0x784039,lamp:0xf68639,seat:0x4f8563,ground:[0x7eaa79,0x85ad74,0x80a270,0x85a473],shade:0x497058},
};
const streak=(m,x,z,w,c)=>m.box(x,-.136,z,w,.013,.066,c);
function lantern(m,p){
  m.frustum(0,0,0,.202,.191,.099,p.wood,8);
  m.rod(0,.013,0,0,.987,0,.082,p.wood,8);
  m.rod(0,.713,0,0,.809,0,.122,gold,8);
  m.frustum(0,.934,0,.128,.232,.124,p.frame,8);
  m.lathe([[.946,.209,.209,p.lamp],[1.037,.271,.271,p.lamp],
    [1.156,.284,.284,0xffb136],[1.29,.236,.236,gleam],[1.316,.191,.191,p.lamp]],8);
  m.frustum(0,1.373,0,.341,.091,.187,p.frame,8);
  bead(m,0,1.503,0,.072,gold);
}
function island(m,p,wide){
  m.ellipsoid(0,-.419,0,1.941,.476,1.086,p.frame,10,4);
  for(let j=0;j<4;j++)m.group(-.962+j*.561,-.052,(j%2)*.421,j*.872,()=>{
    m.ellipsoid(0,.089,0,.561,.37,.583,j%2?0x508558:0x31674a,8,4);
    for(let i=0;i<3;i++)bead(m,.393*Math.sin(i*2.32),.39,.322*Math.cos(i*2.32),
      .095,i%2?0xff9372:gleam);
  });
  m.group(.17,.117,-.189,wide?.76:-1.127,()=>grove(m,p.trees,true),1.126);
  if(wide)m.group(-.711,.051,-.251,.272,()=>grove(m,p.trees,true),.841);
}
function border(m,x,z,p){
  m.group(x,0,z,0,()=>lantern(m,p));
  for(const d of sides)m.group(x+d*.311,-.124,z+.304,d,()=>{
    for(let i=0;i<6;i++){
      const a=i*2.4;
      m.ellipsoid(Math.sin(a)*.242,.124+.054*(i%3),Math.cos(a)*.21,.163,.119,.194,
        [0x559869,0x3b745d,0x94b84f][i%3],6,3);
    }
    bead(m,.084,.336,.024,.108,0xef637b);
    bead(m,-.169,.292,.127,.083,0xffc13a);
  });
}
function scene(m,id,width,height){
  const p=courts[id];
  const x=width/2,back=-height*.271,front=height*.569;
  const deep=front-back;
  m.box(0,-.239,(front+back)*.5,width+3,.149,deep+height*.437,p.water);
  for(let i=0;i<43;i++){
    const xx=x*Math.sin(11.389*i+1.83);
    streak(m,xx,back-.114-(i%8)*.539,.186+(i%4)*.236,p.foam);
  }
  for(let j=0;j<5;j++){
    const xx=(j-2)*width*.241;
    const s=Math.min(.621,width*.046)*(j===2?.842:1);
    m.group(xx,-.063,back-.806-(j%2)*.611,.636*(j-2),()=>island(m,p,j%2===0),s);
  }
  for(let i=0;i<3;i++){
    const d=i-1;
    const xx=width*.364*d;
    for(const side of sides)m.group(xx+side*width*.037,-.12,back-1.506,0,()=>{
      m.rod(0,-.145,0,0,1.042,0,.067,p.wood,7);
      m.frustum(0,1.098,0,.113,.118,.14,gold,7);
    });
    for(let j=0;j<3;j++)m.box(xx,j*.104-.108,back-.456-.318*j,width*.11,.117,.34,p.wood);
  }
  // Stagger the stone courses. The fine joint is a little darker than
  // either paver. Avoid random procedural flicker on replays.
  m.box(0,-.112,(back+front)*.5,width+1.243,.189,deep+.32,p.seat);
  const cols=Math.max(4,Math.round(width/1.931)),rows=9;
  for(let j=0;j<rows;j++){
    for(let i=0;i<=cols;i++){
      const a=(i-cols*.5+(j%2?-.25:.25))*width/cols;
      const b=back+(j+.5)*deep/rows;
      m.box(a,-.028,b,width/cols-.031,.045,deep/rows-.041,p.ground[(i*3+j*3+i*j)%4]);
    }
  }
  m.box(0,.013,back,width+1,.105,.579,p.frame);
  for(const s of sides)m.box(0,.068,back+s*.23,width+1,.018,.077,gold);
  const n=Math.max(4,Math.round(width/2.478));
  for(let i=0;i<=n;i++){
    const a=(i/n-.5)*width;
    m.group(a,.057,back,0,()=>{
      m.box(0,0,0,.182,.031,.18,i%2?gold:pearl);
    },1);
    if(i===0||i===n||i===Math.floor(n/2))border(m,a,back,p);
    else{
      m.frustum(a,.181,back,.114,.134,.349,p.wood,7);
      m.frustum(a,.38,back,.147,.073,.098,gold,7);
    }
    if(i<n)stroke(m,[[a,.322,back],[a+width/(2*n),.19,back],[a+width/n,.322,back]],.033,p.wood,5);
  }
  // Inlaid battlement border, with a different enamel seal on each floor.
  const band=.232;
  m.box(0,.009,front-height*.089,width+1,.022,band,p.frame);
  for(const d of sides) {
    m.box(0,.016,front-height*.089+band*d*.61,width+1,.029,.062,gold);
    m.box(d*x*.961,.002,(back+front)*.5,.111,.018,deep,p.seat);
  }
  for(let i=-25;i<=25;i++){
    const a=width*i/49,z=front-height*.089;
    m.quad([a,.024,z+.091],[a-.141,.024,z],[a,.024,z-.091],[a+.141,.024,z],i%2?p.seat:pearl);
  }
  const r=Math.min(height*.179,width*.201);
  m.group(0,.001,height*.121,0,()=>{
    const h=.016,c=id==='merlion'?0xd8ad75:id==='mangrove_hydra'?0x75996d:0x716696;
    ripple(m,r,h,.053,c,0,tau,42);
    ripple(m,r*.902,h,.036,c,0,tau,42);
    const n=id==='merlion'?8:id==='mangrove_hydra'?6:4;
    for(let i=0;i<n;i++)m.group(0,0,0,i*tau/n,()=>{
      if(id==='merlion'){
        m.quad([0,h,.117],[-r*.101,h,r*.514],[0,h,r*.824],[r*.101,h,r*.514],c);
      }else if(id==='mangrove_hydra'){
        m.quad([0,h,.131],[-r*.229,h,r*.419],[0,h,r*.814],[r*.211,h,r*.409],c);
        ripple(m,r*.79,h,.091,c,-.274,.548,8);
      }else{
        m.ellipsoid(0,h,r*.364,r*.209,.004,r*.276,c,10,3);
        for(let j=-1;j<=1;j++)m.ellipsoid(j*r*.146,h,r*(j?.661:.731),r*.066,.003,r*.108,c,7,3);
      }
    });
  });
  for(let i=0;i<72;i++){
    const a=x*Math.sin(7.645*i),z=back+.266+((i*53)%41)/41*(deep-.316);
    m.ellipsoid(a,.002,z,.094+.042*(i%4),.006,.047,i%5?p.seat:p.shade,6,3);
  }
}
export function court(m,id,w,h,time,calm){
  // Round outwards to limit the static cache during a window drag.
  const width=Math.ceil(w*2)/2,height=Math.ceil(h*2)/2;
  rigid(m,'training/ground/'+id+'/'+width+'/'+height,b=>scene(b,id,width,height));
  if(calm)return;
  const p=courts[id],night=p.sky==='night';
  for(let j=0;j<18;j++){
    const k=(time*.381+j*.1236)%1;
    const x=w*(.471*Math.sin(8.641*j)+.025*Math.sin(time*1.741+j*2));
    const z=-h*(.28+.159*Math.cos(j)**2);
    if(night)star(m,x,.836+1.941*k,z,.124*Math.sin(k*Math.PI),gleam);
    else m.ellipsoid(x,-.09,z,.191+.429*k,.013,.031,p.foam,7,3);
  }
}

export function marker(m,p,x,z,r,tone,progress=null,guard=false){
  m.ellipsoid(x,.016,z,r*.783,.009,r*.541,p.shade,18,4);
  m.group(x,.033,z,0,()=>{
    ripple(m,r,0,.071*r,tone);
    if(guard)ripple(m,r*.879,.013,.039*r,pearl);
    if(progress!=null){
      ripple(m,r*1.086,.019,.076*r,gold,0,tau*progress);
      const edge=r*(1.097+.51*progress);
      for(let j=0;j<4;j++)ripple(m,edge,.022,.068*r,tone,j*1.571,.779,6);
    }
  });
}
