import { gold,gleam,ink,tau,rigid } from '../../preview-3d/models/figure.js';

const stone={
  queen:[0x912645,0xee5178,0xff98a7,0xffefbd],
  striker:[0x106254,0x4dd6aa,0xc2ffed,0x194960],
  ivory:[0x9e6030,0xffdd94,0xfff2ca,0xa06536],
  ebony:[0x192238,0x354863,0x506487,0xffc977],
};
function coin(m,id){
  const [foot,base,lite,edge]=stone[id],boss=id==='queen'||id==='striker';
  const rings=[[0,.916,ink],[.086,.99,foot],[.279,1,base],[.327,.982,lite],[.388,.891,base],
    [.399,.706,edge],[.391,.631,base],[.404,.497,edge],[.404,.42,base],[.407,0]];
  m.lathe(rings.map(([y,r,c])=>[y,r,r,c]),24);
  if(boss) {
    m.frustum(0,.418,0,.302,.28,.042,gold,14);
    for(let i=0;i<6;i++) {
      const a=i*tau/6;
      m.ellipsoid(.232*Math.sin(a),.44,.232*Math.cos(a),.086,.013,.077,gleam,6,3);
    }
    m.frustum(0,.462,0,.12,.129,.025,edge,id==='queen'?6:4);
  }
  m.ellipsoid(-.359,.381,-.661,.182,.034,.073,lite,9,3);
}
export function pieces(m,s,v) {
  for(const p of s.discs)if(!p.sunk)v.shadow(p.x+1,p.y+2,p.r*1.032,p.r*.998,0x965638);
  s.floor=m.count;
  for(const p of s.discs)if(!p.sunk) {
    const spin=s.calm?0:s.spins.get(p)||0;
    m.group(p.x,0,p.y/v.sn,spin,()=>rigid(m,'games/piece/'+p.kind,g=>coin(g,p.kind)),p.r);
  }
}
