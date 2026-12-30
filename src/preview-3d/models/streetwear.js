import {finish,surface} from '../surfaces.js';
import {piping,sheet,tint} from '../modelling.js';
import {follow} from './regalia.js';
import {bead,gleam,gold,ink,pearl,sides,silver,steel,tau} from './figure.js';

function zip(m,dark,colour,high){
  const y=high?.631:.577,h=y-.271;
  const strip=(u,t,w=0)=>follow(.139*(u-.5),.271+t*h,.033+w+.004*Math.sin(14*t));
  sheet(m,strip,5,13,dark);
  surface(m,finish.metal,()=>{
    piping(m,t=>strip(.5,t,.004),16,.009,steel,6);
    if(!m.coarse)for(let j=0;j<13;j++){
      for(const d of sides)piping(m,t=>strip(.5+.294*t*d,(j+.41+.213*d)/13,.009),2,.0043,d===1?silver:pearl,4);
    }
    m.group(...strip(.5,.978,.019),0,()=>{
      m.block(0,0,.003,.062,.053,.023,ink,.011);
      m.block(0,.009,.01,.051,.046,.023,colour,.01);
      const loop=t=>[.017*Math.cos(tau*t),-.035+.041*Math.sin(tau*t),.042];
      piping(m,loop,14,.0077,silver,6);
      m.rod(-.016,0,.017,.016,0,.04,.01,steel,7);
      m.block(0,-.069,.044,.047,.051,.019,dark,.011);
      m.block(0,-.068,.054,.024,.028,.008,colour,.003);
    },1,-.124,.153);
  });
}

function windbreaker(m,id,dark,c,edge){
  const agent=id==='grab_driver',sports=id==='personal_trainer';
  const contrast=sports?pearl:agent?0x9beccd:0xd4fa52;
  for(const d of sides){
    const collar=(u,v)=>follow(d*(.015+2.172*u),
      .578+.136*Math.sin(u*1.805)+(.056+.042*u)*v,.041+.021*Math.sin(v*3.14));
    sheet(m,collar,22,5,(u,v)=>tint(dark,.947+.342*v),d<0);
    piping(m,t=>collar(t,.736),21,.012,contrast);
    piping(m,t=>collar(t,1),20,.008,tint(c,1.203));
    const stripe=(u,v)=>follow(d*(.055+u*1.845),.321+.292*u-.023*Math.sin(u*Math.PI)+.056*v,.021);
    sheet(m,stripe,16,4,(u,v)=>v>.52?contrast:tint(c,.811),d<0);
    if(!sports)piping(m,t=>stripe(t,1),16,.008,pearl);
    const seam=t=>follow(d*(.054+1.413*t),.309+.056*t,.009);
    piping(m,seam,13,.008,dark);
    if(sports){
      m.group(...follow(.533*d,.571,.034),.51*d,()=>{
        m.block(0,0,0,.134,.094,.016,dark,.017);
        if(d===1){
          m.block(0,0,.009,.121,.079,.014,pearl,.014);
          m.ellipsoid(0,0,.023,.039,.037,.014,ink,13,7);
          bead(m,0,0,.035,.023,0x5aa7b7);
          bead(m,-.009,.007,.048,.009,pearl);
        }else{
          for(let j=-1;j<=1;j++)m.rod(j*.027-.008,-.016,.008,j*.027+.008,.021,.008,.008,edge,5);
        }
      });
    }
  }
}

function hoodie(m,id,dark,c,edge){
  const founder=id==='startup_founder',pink=id==='social_influencer';
  const lining=pink?0xffb8d3:founder?0xffad4c:0x54ccce;
  const hood=(t,v,w=0)=>{
    const a=(t-.5)*4.466+Math.PI;
    const hang=Math.cos((t-.5)*Math.PI);
    const y=.644+.086*v-.153*hang*(1-v)+.11*hang*v+.013*Math.sin(8*a+2*v);
    return follow(a,y,.034+.064*Math.sin(Math.PI*v)*hang+.021*hang+.012*Math.cos(5*a+2*v)+w);
  };
  sheet(m,hood,39,8,(t,v)=>tint(c,.877+.096*Math.sin(15*t+6*v)+.14*v));
  piping(m,t=>hood(t,0),32,.014,dark);
  piping(m,t=>hood(t,.92),32,.022,lining);
  for(const d of sides){
    const collar=(u,v)=>follow(d*(.039+1.393*u),.543+.184*Math.sin(u*1.47)+.075*v,.046+.019*Math.sin(v*3.14));
    sheet(m,collar,18,5,(u,v)=>tint(c,.88+.287*Math.sin(Math.PI*v)),d<0);
    piping(m,t=>collar(t,.913),19,.014,lining);
    piping(m,t=>collar(t,0),19,.009,dark);
    const hem=(u,v)=>follow(d*(.134+1.064*u),.296+.139*v+.028*Math.sin(u*2.318),
      .026+.018*Math.sin(u*2.748)+.008*Math.sin(v*5));
    sheet(m,hem,12,5,(u,v)=>tint(c,.848+.173*Math.sin(v*3.141)));
    piping(m,t=>hem(t,0),11,.007,dark,5);
    piping(m,t=>hem(.449+t*.392,.99-t),9,.014,lining);
    const x=collar(.257,.343);
    m.ellipsoid(...x,.035,.03,.026,dark,9,5);
    const pt=[.159*d,.481+.021*d,.457];
    m.curve([[...x,.011,pearl],[.169*d,.647,.461,.012],[.148*d,.59,.49,.012],
      [.157*d,.524,.482,.012],[...pt,.011]],7);
    m.frustum(...pt,.018,.015,.058,founder?gold:silver,9);
  }
  if(pink){
    m.group(...follow(.76,.547,.056),.779,()=>{
      m.group(0,0,0,0,()=>m.block(0,0,0,.066,.066,.024,0xffe6eb,.013),1,0,.785);
      for(const d of sides)m.ellipsoid(.024*d,.024,0,.033,.032,.016,pearl,9,6);
      bead(m,0,0,.013,.015,0xf8897c);
    });
  }
}
function deliveryBag(m,dark,c){
  m.group(0,.604,-.525,Math.PI,()=>{
    m.block(0,0,0,.54,.498,.328,dark,.041);
    m.block(0,.005,.016,.523,.468,.32,c,.038);
    m.block(0,.151,.024,.551,.184,.343,dark,.036);
    m.block(0,.163,.036,.549,.145,.337,tint(c,1.091),.039);
    for(const d of sides){
      const x=.209*d;
      m.block(x,.012,.203,.038,.409,.033,dark,.008);
      m.block(x,.053,.226,.065,.078,.025,ink,.012);
      m.block(x,.057,.239,.044,.054,.011,silver,.005);
      m.block(x,.07,.25,.031,.018,.011,ink,.003);
      m.group(d*.26,-.047,.021,Math.PI*d*.5,()=>{
        m.block(0,0,0,.23,.231,.059,dark,.019);
        m.block(0,.014,.025,.224,.168,.031,c,.018);
        m.block(0,.019,.041,.229,.042,.008,pearl,.004);
      });
      m.curve([[x,.211,-.163,.022,dark],[.351*d,.196,-.254,.031],
        [.371*d,.043,-.263,.031],[.313*d,-.153,-.123,.027]],8);
    }
    m.block(0,-.142,.189,.362,.038,.013,pearl,.004);
    m.curve([[-.127,.224,0,.02,ink],[-.109,.295,0,.019],[.097,.295,0,.019],[.13,.221,0,.019]],8);
    m.group(0,.015,.202,0,()=>{
      m.ellipsoid(0,-.041,0,.103,.062,.018,pearl,11,6);
      m.rod(-.125,-.022,.014,.125,-.022,.014,.013,gleam,7);
      for(let i=-1;i<=1;i++)m.curve([[.051*i,.011,0,.008,pearl],
        [.051*i-.013,.054,0,.01],[.051*i,.086,0,.007]],6);
    });
  });
}

export function streetwear(m,id,dark,c,edge){
  const rider=id==='delivery_rider';
  const high=rider||id==='personal_trainer'||id==='grab_driver';
  if(high)windbreaker(m,id,dark,c,edge);
  else hoodie(m,id,dark,c,edge);
  if(rider)deliveryBag(m,0x103c38,0x008c65);
  zip(m,dark,edge,high);
}
