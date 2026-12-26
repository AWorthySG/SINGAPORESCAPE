import {sides,tau,shade,wood,teak,brass,gold,pearl,red,sky,silver,ink,badge,bead,
  loop,hoop,stroke} from './materials.js';

const tiers={
  easy:[0x28774d,0x67efa8,0x994528],medium:[0x215594,0x89e2ff,0x493242],
  hard:[0x7b2955,0xff6668,0x291a32],ward:[0x993786,0xbd86ed],scroll:[0x2165b3,0x69ccec],
};
export const chartType=id=>id.startsWith('reward_casket_')?'casket':
  id.startsWith('clue_scroll_')||id==='upgrade_ward'||id==='refine_scroll'?'scroll':'';
export function casket(m,id,open=0){
  const level=id.split('_').at(-1),[c,gem,panel]=tiers[level];
  const edge=level==='medium'?silver:gold;
  const rich=level==='hard';
  m.block(0,.059,0,.796,.081,.525,brass,.021);
  m.block(0,.199,0,.761,.298,.47,panel,.031);
  m.box(0,.31,0,.774,.077,.501,c);
  m.box(0,.352,0,.669,.011,.391,ink);
  for(const d of sides){
    m.box(.289*d,.214,0,.067,.286,.506,edge);
    m.box(.356*d,.181,0,.076,.27,.482,c);
    m.group(.396*d,.246,0,Math.PI/2,()=>loop(m,0,0,0,.066,.076,.016,edge,10));
    for(const y of [.101,.304])for(const h of sides)bead(m,.292*d,y,.254*h,.017,brass);
    if(rich)badge(m,.186*d,.179,.239,.061,pearl,4);
  }
  if(open>0)for(let i=0;i<13;i++)m.group(.205*Math.sin(i*2.39),.343,.127*Math.cos(i*1.79),i*1.11,()=>{
    m.frustum(0,0,0,.067,.064,.046,i%3?gold:gem,8);
  },1,(i%4-.5)*.174);
  m.group(0,.357,-.235,0,()=>{
    for(let i=0;i<7;i++){
      const a=i*Math.PI/7,b=(i+1)*Math.PI/7;
      const p=(t,x)=>[x,.189*Math.sin(t),.241+.246*Math.cos(t)];
      const q=(t,x)=>[x,.204*Math.sin(t),.241+.258*Math.cos(t)];
      m.quad(p(a,-.381),p(a,.381),p(b,.381),p(b,-.381),shade(c,i%2?1.092:.851));
      for(const d of sides){
        m.tri(p(a,.379*d),p(b,.379*d),[.379*d,0,.241],panel);
        m.quad(q(a,.325*d),q(b,.325*d),q(b,.257*d),q(a,.257*d),edge);
      }
    }
    m.block(0,-.011,.244,.783,.043,.517,edge,.017);
    m.block(0,-.018,.495,.16,.181,.071,brass,.029);
    m.ellipsoid(0,-.016,.534,.058,.073,.023,gem,7,4);
    if(rich){
      for(const d of sides){
        m.rod(.049*d,.177,.268,.153*d,.269,.256,.027,gold);
        bead(m,d*.153,.271,.247,.039,gem);
      }
    }
  },1,-open*1.957);
}
export function scroll(m,id){
  const level=id.split('_').at(-1),[c,seal]=tiers[level];
  const map=id.startsWith('clue_');
  const page=map?0xffda98:id==='refine_scroll'?0xb6dfff:0xffe7b3;
  m.group(0,.356,0,0,()=>{
    m.block(0,0,0,.53,.613,.029,page,.013);
    for(const d of sides){
      m.box(.239*d,0,.013,.016,.597,.015,c);
      m.rod(-.294,.296*d,.027,.301,.296*d,.027,.057,shade(page,.968),11);
      m.rod(-.366,.294*d,.029,.366,.294*d,.029,.031,wood,8);
      for(const e of sides){
        m.rod(.319*e,.297*d,.027,.349*e,.296*d,.027,.068,c,9);
        bead(m,.369*e,.297*d,.027,.034,gold);
      }
    }
    if(map){
      for(let j=0;j<9;j++){
        const x=.123*Math.sin(j*.69);
        m.rod(x-.117,.214-j*.041,.022,x-.086,.194-j*.041,.022,.011,wood,5);
      }
      for(const d of sides)m.rod(-.073,-.146+.062*d,.033,.044,-.138-.052*d,.033,.021,red,6);
      badge(m,.121,.146,.027,.063,c);
      m.rod(.134,-.206,.028,.134,-.211,.056,.078,c,9);
      badge(m,.134,-.209,.058,.052,seal,6);
      for(let j=0;j<['easy','medium','hard'].indexOf(level)+1;j++)bead(m,-.169+j*.044,-.199,.036,.014,brass);
    }else{
      loop(m,0,.04,.026,.151,.152,.011,c);
      badge(m,0,.044,.032,.138,c,id==='upgrade_ward'?6:5);
      for(let j=0;j<3;j++)m.box(0,-.141-j*.03,.027,.263-.046*j,.011,.009,c);
      bead(m,0,.044,.089,.034,seal);
      m.box(.184,-.244,.014,.047,.382,.018,c);
    }
  },1,-.141,.102);
}
export function digMarker(m){
  m.ellipsoid(0,.041,0,.352,.106,.297,0x825034,11,4);
  for(let i=0;i<10;i++){
    const a=tau*i/10;
    m.ellipsoid(.29*Math.cos(a),.066,.214*Math.sin(a),.093,.081,.079,i%2?teak:wood,7,4);
  }
  m.group(-.047,.123,0,0,()=>{
    m.block(0,.071,0,.181,.163,.052,silver,.021);
    m.rod(0,.123,0,0,.571,0,.028,wood);
    m.rod(0,.164,0,0,.221,0,.037,silver);
    loop(m,0,.603,0,.076,.066,.021,gold,9);
  },1,.087,-.357);
  for(const d of sides)m.rod(-.184,.158,-.151*d,.184,.161,.152*d,.024,gold);
}
