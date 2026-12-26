import {HIGH_TIERS,AWORTHY_CREST} from '../../data/aworthyEquipment.js';
import {resin} from './timber.js';
import {bead,badge,stroke,loop,tau,sides,shade,gold,brass,ink,pearl,grape,
  amber} from './materials.js';

const top=new Set([...HIGH_TIERS.map(o=>o.material),AWORTHY_CREST]);
export const pinnacle=id=>top.has(id);
function crest(m,t){
  for(const d of sides)m.group(d*.104,.513,-.052,0,()=>{
    m.box(0,.134,0,.194,.312,.053,0x118e83);
    m.box(d*.039,.134,.028,.036,.312,.013,gold);
  },1,0,-d*.417);
  m.rod(0,.336,-.051,0,.336,.019,.327,gold,14);
  m.rod(0,.336,.014,0,.336,.043,.28,0x18446e,14);
  loop(m,0,.336,.057,.258,.258,.011,brass,16);
  for(const d of sides){
    m.rod(.129*d,.21,.063,0,.506,.064,.027,pearl,8);
    m.rod(0,.31,.071,.077*d,.31,.071,.017,pearl);
    for(let j=0;j<5;j++)m.group(0,.326,0,0,()=>{
      m.ellipsoid(.326*d,.013,0,.079,.034,.021,amber,8,4);
    },1,0,d*(j-2)*.312);
  }
  badge(m,-.187,.48,.065,.057+.013*Math.sin(t*3),gold,5);
  bead(m,0,.067,.074,.049,0x34cdb4);
}
function heart(m,t){
  const colour=0xf64f19,vein=0xba5025;
  const edge=[[0,-.351],[.209,-.144],[.371,.018],[.344,.217],[.171,.301],[0,.199],
    [-.177,.301],[-.342,.217],[-.375,.018],[-.208,-.144]];
  m.group(0,.369,0,0,()=>{
    for(const [i,p] of edge.entries()){
      const q=edge[(i+1)%edge.length];
      for(const d of sides){
        m.tri([...p,0],[...q,0],[0,.067,.167*d],shade(colour,.867+i%4*.129));
        if(i%3===1)m.rod(...p,0,0,.067,.167*d,.011,vein);
      }
      m.rod(...p,0,...q,0,.023,vein);
    }
    badge(m,-.097,.162,.157,.074,0xffdd74,6);
  },1+.027*Math.sin(t*5));
}
function pearlOrb(m,t){
  m.ellipsoid(0,.339,0,.311,.331,.31,0x44b0db,17,10);
  for(let i=0;i<4;i++){
    const pts=[];
    for(let j=0;j<=24;j++){
      const a=j*tau/24;
      const y=.132*Math.sin(2*a+i*.733+t)+i*.071-.094;
      const w=.318*Math.sqrt(1-(y/.339)**2);
      pts.push([w*Math.cos(a),.339+y,w*Math.sin(a)]);
    }
    stroke(m,pts,.009,i%2?0xe0fffb:0x1c6dac);
  }
  for(const d of sides)m.group(0,.172,0,0,()=>{
    m.sweep([[0,0,-.048,.122,0x1c5480],[d*.256,-.09,.019,.091],[d*.369,.09,.093,.029],
      [d*.303,.153,.091,.011,pearl]],9);
  });
  badge(m,-.135,.497,.232,.09,pearl,4);
}
function umbra(m){
  m.group(0,.359,0,0,()=>{
    for(const d of sides){
      loop(m,.056,.061,-.06*d,.317,.317,.024,0xc68afd,19);
      for(let j=0;j<6;j++){
        const a=tau*j/6,b=tau*(j+1)/6;
        const point=q=>[.213*Math.cos(q),.36*Math.sin(q),0];
        m.tri(point(a),point(b),[0,.026,.134*d],j%2?ink:0x463570);
        m.rod(...point(a),...point(b),.014,grape,5);
      }
    }
    badge(m,-.129,.09,.117,.069,0xc97ff5);
  },1,0,-.383);
}
function aurora(m,t){
  const stripe=[0x405bb7,0x696aef,0x5dbff5,0x75f6da,0xa5eff6,0x8f67ce];
  m.group(0,.435,0,0,()=>{
    const pos=(j,i)=>{
      const a=tau*j/6+.377;
      const r=i===0||i===6?.011:.221+.036*Math.cos((i-3)*.837);
      return [r*Math.sin(a),(i-3)*.131+.047*Math.sin(a*2+.31*i+t),r*Math.cos(a)];
    };
    for(let j=0;j<6;j++)for(let i=0;i<6;i++){
      m.quad(pos(j,i),pos(j+1,i),pos(j+1,i+1),pos(j,i+1),shade(stripe[i],.831+j*.074));
      if(j%2===0)m.rod(...pos(j,i),...pos(j,i+1),.008,pearl,5);
    }
    badge(m,-.059,.127,.246,.081,pearl);
  },1,.11,-.214);
}
export function highTier(m,id,t=0){
  switch(id){
    case 'aworthy_crest':crest(m,t);break;
    case 'sunstone_heart':heart(m,t);break;
    case 'tempest_pearl':pearlOrb(m,t);break;
    case 'verdant_resin':
      resin(m,id,0x21894e);
      m.rod(-.07,.214,.196,.056,.486,.157,.01,0xd5e684,5);
      for(let i=0;i<6;i++){
        const x=i*.021-.059,y=.241+i*.043;
        for(const d of sides)m.rod(x,y,.211-.01*i,x+d*(.089-i*.01),y+.041,.209-.014*i,.013,0x9edd68,5);
      }break;
    case 'eclipse_shard':umbra(m);break;
    case 'aurora_prism':aurora(m,t);break;
  }
}
