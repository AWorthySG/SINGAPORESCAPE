import {rigid,pearl,gold,leather,brass,steel,tau,sides} from '../../preview-3d/models/figure.js';
const scarlet=0xd93c32,paint=0x46b4ac,reed=0x4d7b49,azure=0x2a7794;

function pier(m,x,z){
  for(let i=0;i<8;i++)m.block(x,.212,z+i*.115,.557,.083,.106,i%2?0xce8c4d:0xe6a464,.013);
  for(const d of sides)for(const j of [0,1])m.frustum(x+.243*d,.142,z+.795*j,.067,.059,.512,leather,8);
  m.rod(x-.206,.298,z,x-.206,1.246,z,.024,pearl,6);
  m.tri([x-.206,1.246,z],[x+.111,1.176,z],[x-.206,1.107,z],scarlet);
}
function coastalMarina(m,night){
  for(let i=0;i<3;i++){
    const x=(i-1)*.521;
    m.block(x,.616,-.104,.345,1.226,.355,night?0x354570:azure);
    m.block(x,.604,.071,.19,1.207,.059,night?0xd7a751:0x74b7cc);
    for(let j=1;j<6;j++)m.box(x,j*.193,.119,.222,.034,.034,pearl);
  }
  m.ellipsoid(.066,1.228,-.093,1.129,.161,.321,pearl,18,6);
  m.ellipsoid(.066,1.326,-.093,1.006,.081,.244,paint,17,4);
  m.rod(-.856,.68,-.18,-.856,1.277,-.18,.033,steel,6);
}
function coast(m,spot,night){
  const city=spot==='marina',shelter=spot==='changi';
  m.ellipsoid(0,-.131,0,1.133,.278,.688,0xe1b170,13,6);
  m.ellipsoid(0,.013,-.097,.969,.219,.529,city?steel:spot==='cove'?0xfbe19f:0x77ae53,12,5);
  if(city)return coastalMarina(m,night);
  if(shelter||spot==='sentosa'){
    m.block(-.216,.404,-.11,.718,.542,.396,pearl);
    m.block(-.214,.584,-.11,.734,.113,.409,night?gold:paint);
    m.sweep([[-.238,.61,-.111,.649,shelter?scarlet:azure],[-.238,.864,-.111,.061]],4);
    for(const d of sides)m.box(-.216+.171*d,.314,.092,.143,.312,.028,leather);
  }
  if(spot==='ubin'||spot==='cove'){
    for(let j=0;j<4;j++)m.ellipsoid(-.232-.124*j,.174+.054*(j%3),.106,.223,.203+.077*(j%3),.206,0x807675,7,5);
  }
  for(let i=0;i<(spot==='ubin'?4:1);i++){
    const x=.591-.269*i,z=.087-.174*i;
    const h=i%2?.713:.937;
    m.rod(x,.116,z,x-.137,h,z,.065,leather,7);
    if(spot==='ubin'){
      for(const d of sides)m.rod(x,.323,z,x+d*.154,.062,z+.109,.047,brass,6);
      m.ellipsoid(x-.135,h,z,.299,.294,.279,i%2?reed:0x6c9f3a,8,5);
    }else for(let j=0;j<7;j++){
      m.group(x-.137,h,z,tau*j/7,()=>m.sweep([[0,0,0,.032,reed],[0,.085,.174,.078,j%2?0x578b3d:0xa0bb2e],[0,-.058,.399,.007,reed]],5));
    }
  }
  if(spot==='sentosa'){
    m.rod(-.736,.292,-.22,-.736,.988,-.22,.039,pearl,7);
    m.rod(-.736,.957,-.22,.624,1.25,-.321,.016,steel,4);
    for(const j of [0,1])m.block(-.372+.682*j,.866+.144*j,-.282,.201,.164,.172,j?gold:scarlet);
  }
}
export function harbour(m,place,night,monsoon){
  const base=night?0x172944:monsoon?0x1c4451:0x166082;
  const water=night?0x1e4268:monsoon?0x327789:0x289eb7;
  rigid(m,'pilot/coast/'+place+'/'+night+'/'+monsoon,q=>{
    q.block(0,-.277,0,6.646,.309,5.839,base,.131);
    q.block(0,-.228,0,6.651,.059,5.846,brass,.038);
    q.block(0,-.169,0,6.642,.037,5.847,gold,.031);
    q.block(0,-.074,0,6.619,.147,5.823,water,.077);
    for(const d of sides){
      q.group(d*2.386,0,-2.347,0,()=>coast(q,d===1?place:place==='marina'?'sentosa':'ubin',night),.849);
    }
    pier(q,2.542,-2.322);
    for(const d of sides){
      const x=d*3.012;
      for(let i=0;i<4;i++){
        const z=-.268+i*.739;
        q.frustum(x,.166,z,.067,.059,.362,steel,8);
        q.frustum(x,.337,z,.108,.083,.116,d<0?scarlet:0x3bbd87,8);
        q.ellipsoid(x,.446,z,.057,.064,.057,night?gold:pearl,7,4);
      }
    }
  });
}
export function waterMotion(m,t,night,monsoon,low){
  const glow=night?0x5688b3:monsoon?0x8fb8c7:0x69d6da;
  const speed=monsoon?1.656:.914;
  for(let j=0;j<(low?30:65);j++){
    const x=(j*73%109-54)*.055,z=((j*.817+speed*t)%5.599)-2.774;
    const v=Math.abs(Math.sin(j*4.57+t*2.761));
    m.ellipsoid(x,.009,z,.038+.154*v,.008,.021,j%5?glow:night?0xffbd61:0xd1fbf4,6,3);
  }
  if(monsoon)for(let j=0;j<(low?51:93);j++){
    const u=(t*1.511+j*.739)%1,x=3.031-((j*41)%99)*.059-.208*u,z=((j*43)%73-36)*.074;
    m.rod(x,.055+2.234*(1-u),z,x+.088,.281+2.234*(1-u),z,.011,0xd9f3fa,4);
  }
}
