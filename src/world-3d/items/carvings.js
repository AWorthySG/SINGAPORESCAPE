import {ISLAND_GATHERING} from '../../data/islandGathering.js';
import {fan} from '../winter/paper.js';
import {wickLamp,sampan} from './relics.js';
import {stroke,gold,bead,pearl,ink,teak,wood,brass,jute,sides,shade,
  badge,tau,leaf,red,pink,jade,blossom} from './materials.js';

const pieces=new Set(ISLAND_GATHERING.map(x=>x.result));
export const carved=id=>pieces.has(id);

export function woodenBird(m,decoy=false,hornbill=false){
  const c=hornbill?0x462c27:decoy?0xba9c45:0x9e5224;
  if(!decoy){
    m.frustum(0,.035,0,.257,.232,.076,teak,12);
    m.rod(0,.033,0,0,.208,0,.049,brass);
    m.rod(-.228,.17,0,.237,.167,.023,.041,c);
    for(const d of sides)m.rod(.076*d,.178,0,.079*d,.296,.037,.027,teak);
  }
  m.group(0,decoy?.023:.223,0,0,()=>{
    m.ellipsoid(0,.209,-.017,.199,.188,.259,c,11,6);
    m.ellipsoid(0,.181,.084,.164,.137,.208,decoy?jute:0xde8838,11,5);
    m.ellipsoid(0,.384,.136,.159,.15,.165,c,11,6);
    for(const d of sides){
      bead(m,.091*d,.402,.263,.034,jute);
      bead(m,.092*d,.401,.281,.027,ink);
      m.sweep([[.127*d,.268,.093,.106,c],[.158*d,.222,-.073,.088],[.139*d,.175,-.254,.014]],8);
      for(let j=0;j<4;j++){
        const y=.157+j*.032;
        const x=(.204+.012*Math.sin(.824*j))*d;
        m.rod(x,y,.017,x*.92,y-.039,-.169,.016,decoy?wood:hornbill?jute:j%2?gold:0xdf9939);
      }
      m.sweep([[.043*d,.204,-.148,.067,c],[.094*d,.229,-.291,.072],[.121*d,.144,-.468,.013,hornbill?jute:c]],7);
    }
    if(hornbill){
      m.curve([[0,.371,.239,.071,gold],[0,.378,.361,.067],[0,.34,.481,.037],[0,.271,.52,.007,0xea391f]],8);
      m.ellipsoid(0,.453,.34,.071,.064,.097,0xe97a19,10,5);
      m.curve([[0,.479,.32,.021,red],[0,.389,.476,.019],[0,.327,.497,.01]],6);
    }else m.sweep([[0,.372,.259,.052,decoy?wood:gold],[0,.329,.399,.012]],7);
  });
}
function shophouse(m){
  const green=0x24866c,light=0x85d097,c=0xb85332;
  m.block(0,.063,0,.793,.114,.629,teak,.031);
  m.box(0,.431,-.067,.627,.673,.439,jute);
  m.box(0,.599,.139,.639,.364,.213,0xe89457);
  m.box(0,.259,.158,.173,.296,.032,green);
  for(const d of sides){
    const x=.171*d;
    m.box(.281*d,.284,.271,.069,.363,.073,wood);
    m.box(x,.573,.244,.166,.206,.041,teak);
    m.box(x,.602,.272,.147,.156,.027,green);
    for(let j=0;j<5;j++)m.box(x,.536+j*.031,.285,.138,.009,.012,light);
    m.frustum(x,.682,.252,.063,.053,.094,green,7);
    m.box(.278*d,.612,.266,.031,.305,.034,jute);
    m.box(x,.284,.168,.118,.106,.038,wood);
    for(let i=0;i<3;i++)m.box(x+(i-1)*.034,.284,.191,.013,.084,.021,green);
  }
  m.box(0,.43,.227,.733,.043,.178,c);
  m.box(0,.767,0,.694,.054,.627,teak);
  for(const d of sides)m.group(0,.853,.162*d,0,()=>{
    m.box(0,0,0,.757,.045,.39,c);
    for(let i=-5;i<=5;i++)m.rod(i*.067,.028,-.193,i*.067,.028,.193,.018,wood);
  },1,d*.38);
}
function merlion(m){
  const c=0x8d3624,r=0xb54f21,blue=0x347eb2;
  m.frustum(0,.052,0,.356,.38,.117,teak,12);
  for(let j=0;j<9;j++)m.group(0,.08,0,tau*j/9,()=>{
    m.curve([[-.071,0,.251,.112,blue],[.039,.089,.247,.095,0x348999],
      [.127,.174,.29,.046,0x68d5c8],[.074,.186,.28,.013,pearl]],7);
  });
  m.curve([[0,.091,-.196,.157,c],[0,.179,-.029,.234],[0,.331,-.107,.172],
    [0,.543,.003,.223],[0,.678,.05,.142]],11);
  for(let j=0;j<3;j++)for(let i=0;i<5;i++)m.group(0,.252+.076*j,-.071,Math.PI*(i-2)*.203,()=>{
    m.ellipsoid(0,0,.191,.064,.062,.021,j%2?wood:brass,7,4);
  });
  for(let i=0;i<14;i++)m.group(0,.692,.056,0,()=>{
    m.sweep([[0,.126,-.102,.084,c],[0,.236,0,.093,i%2?r:wood],[.057,.328,.016,.011]],7);
  },1,0,i*tau/14);
  m.ellipsoid(0,.68,.091,.214,.217,.214,0xd67c39,12,7);
  for(const d of sides){
    bead(m,d*.103,.721,.269,.037,teak);
    bead(m,d*.061,.639,.281,.079,jute);
    m.rod(d*.054,.762,.274,d*.139,.809,.258,.018,wood);
  }
  m.ellipsoid(0,.691,.331,.073,.044,.031,c,7,4);
  m.curve([[0,.593,.291,.029,blue],[0,.579,.409,.024,0x63bed1],[0,.465,.476,.023],[0,.228,.419,.029]],8);
}
export function souvenir(m,id,t=0){
  switch(id){
    case 'saga_gasing':
      m.group(0,0,0,t*6.184,()=>{
        m.lathe([[0,.008,.008,pearl],[.099,.048,.048,0xe8e3bc],[.134,.133,.133,teak],
          [.266,.291,.291,0x99302a],[.291,.298,.298,gold],[.35,.278,.278,wood],
          [.406,.201,.201,red],[.421,.061,.061,teak],[.594,.044,.044,wood],[.612,0,0,teak]],15,true);
        for(let j=0;j<8;j++)m.group(0,.334,0,tau*j/8,()=>bead(m,0,0,.272,.036,j%2?gold:pearl));
      },1,.196*Math.cos(t*3.617),.166*Math.sin(t*3.617));break;
    case 'trumpet_kebaya_fan':
      fan(m,0xd97796,pearl,t,pink);
      bead(m,0,.189,.023,.047,jade);
      for(let i=-2;i<=2;i++)m.group(0,.211,0,0,()=>blossom(m,0,.401,.039,.071,0xffc6d9,gold),1,0,i*(.358+.077*Math.sin(t*2.218)));
      break;
    case 'tanjong_songbird':case 'balau_hornbill':
      m.group(0,0,0,1.113,()=>woodenBird(m,false,id==='balau_hornbill'));break;
    case 'almond_sampan':
      sampan(m,wood,teak);
      for(const d of sides)for(const j of [-1,0,1])m.box(.245*d+.023*j,.207,0,.023,.016,.289,j?0xedb278:0xbe4e27);
      m.rod(-.307,.233,-.213,.321,.257,.193,.014,teak);
      m.ellipsoid(-.293,.231,-.193,.072,.023,.073,brass,7,4);
      break;
    case 'flame_kite':
      m.frustum(0,.033,0,.193,.183,.067,teak,10);
      m.rod(0,.036,0,0,.863,0,.017,wood);
      for(const d of sides){
        m.tri([0,.447,0],[.451*d,.531,0],[0,.849,0],0xe33525);
        m.tri([0,.464,0],[.251*d,.196,0],[.073*d,.231,.052],0xff832b);
        stroke(m,[[0,.84,0],[.448*d,.533,0],[0,.451,0]],.019,gold);
        m.curve([[0,.244,0,.02,red],[.212*d,.17,.016,.027],[.329*d,.384,.03,.004,brass]],7);
        blossom(m,.153*d,.58,.024,.064,gold);
      }
      m.ellipsoid(0,.489,.04,.081,.123,.041,0x1b41a0,9,4);break;
    case 'pulai_lantern':
      wickLamp(m,jute,0xaa76e1,t);
      for(let i=0;i<6;i++)m.group(0,0,0,tau*i/6,()=>{
        m.box(0,.327,.19,.198,.328,.017,i%2?0x965bd3:0xc489fa);
        m.rod(.108,.138,.189,.108,.516,.189,.021,jute);
      });
      break;
    case 'penda_orchid':
      m.frustum(0,.036,0,.217,.189,.074,teak,11);
      m.curve([[0,.046,0,.021,wood],[-.094,.219,-.072,.022],[.012,.429,.016,.017],[0,.479,.058,.01]],7);
      for(const d of sides)leaf(m,0,.082,0,d*1.97,.334,wood,.418,.262);
      for(let i=0;i<5;i++)m.group(0,.504,.037,0,()=>{
        m.curve([[0,0,0,.051,wood],[0,.139,.016,.087,jute],[0,.206,.073,.092,0xe4a258],[0,.283,.133,.011]],7);
      },1,0,tau*i/5);
      bead(m,0,.51,.154,.097,0xffb517);
      badge(m,-.031,.54,.242,.037,pearl);
      break;
    case 'kempas_shophouse':shophouse(m);break;
    case 'merbau_merlion':merlion(m);break;
  }
}
