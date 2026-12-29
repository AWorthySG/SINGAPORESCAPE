// Cloth and metal sit on the same moving shoulder sockets as the sleeves.
// Use each class's construction, rather than recolouring one domed pauldron.
import { sheet,piping,tint } from '../modelling.js';
import { brass,gold,gleam,ink,pearl,sides,silver,steel,tau } from './figure.js';

function wing(m,d,p) {
  const holy=p.id==='paladin',knight=p.id==='knight';
  const shade=holy?0xa95c20:p.shadow;
  const base=holy?0xffecc5:knight?0x294da0:0x2a7795;
  const trim=holy||knight?gold:silver;
  const point=(u,v,k=0)=>{
    const a=tau*u,c=Math.cos(a),s=Math.sin(a);
    const tip=Math.max(0,d*s)**5;
    const r=.146+.018*Math.sin(v*Math.PI)-.045*v+.081*tip*v;
    return [s*r,.049-.121*(1-v)+.06*tip*v+k,.183*c*(1-.19*v)];
  };
  for(let k=0;k<2;k++){
    const band=(u,v)=>point(u,v,k*.082);
    sheet(m,band,24,4,(u,v)=>v===0?shade:tint(base,.97+.075*Math.sin(7*u)));
    piping(m,t=>band(t,0),24,.016,shade);
    piping(m,t=>band(t,.16),24,.01,trim);
  }
  sheet(m,(u,v)=>{
    const [x,y,z]=point(u,1,.082);
    return [x*(1-v)-d*.041*v,y+v*(.042-y*.174),z*(1-v)];
  },24,3,base);
  for(const d1 of sides)m.ellipsoid(.073*d1,.051,.157,.017,.017,.011,trim,7,4);
  if(holy){
    for(let j=0;j<3;j++) {
      const y=.03+j*.031,z=.185-.046*j;
      m.curve([[-.035*d,y,z,.008,brass],[.084*d,y+.026,z-.01,.04,pearl],
        [.156*d,y+.055,z-.055,.035,pearl],[d*(.213-j*.018),y+.144,z-.065,0,gleam]],7);
    }
  }else{
    m.curve([[-.031*d,.132,.163,.004,shade],[.058*d,.116,.169,.018,trim],
      [.136*d,.128,.121,.018,trim],[.204*d,.21,0,.001,gleam]],6);
  }
}
function lames(m,d,p) {
  const silk=p.id==='samurai',iron=p.id==='juggernaut',red=p.id==='gladiator';
  const trim=iron?silver:red||silk?gold:0xf6b056;
  const shade=iron?0x243148:red?0x872314:silk?0x4a1020:0x502032;
  const base=iron?0x516582:red?0xe69837:silk?0xbc1630:0x9f3a4f;
  const h=silk?.107:.079;
  m.ellipsoid(0,.034,0,.146,.127,.155,shade,12,7);
  for(let i=0;i<3;i++){
    const band=(u,v)=>{
      const theta=3.892*u-.447;
      const r=(.174-.02*v-.009*i)*(iron?1.153:1);
      return [d*r*Math.sin(theta),.063+(i-1.495)*h-h*.5+(v-.16)*h-.015*Math.cos(theta*3),
        (.201-.014*i-.017*v)*Math.cos(theta)];
    };
    sheet(m,band,16,3,(u,v)=>v<.15?shade:tint(base,1.09-.12*u),d<0);
    piping(m,u=>band(u,0),16,.014,shade);
    piping(m,u=>band(u,.19),16,.009,trim);
    if(silk){
      for(const u of [.095,.39,.49,.78,.91])piping(m,v=>band(u,v),4,.009,0xffab57);
    }else{
      for(const u of [.081,.371,.715,.918])
        m.ellipsoid(...band(u,.532),.018,.017,.015,trim,7,4);
    }
    if(i===2)sheet(m,(u,v)=>{
      const [x,y,z]=band(u,1);
      return [x*(1-v)-d*.016*v,y+Math.sin(v*1.99)*.026,z*(1-v)];
    },16,4,base,d<0);
  }
  if(red){
    for(const a of [-.43,0,.43])
      m.curve([[-.04*d,.159,a*.27,.022,shade],[.071*d,.198,a*.219,.026,trim],
        [.117*d,.143,a*.165,.008,gleam]],7);
  }
  if(iron)for(const dz of sides){
    m.curve([[-.095*d,.132,dz*.071,.025,steel],[.03*d,.197,dz*.059,.027,silver],
      [.161*d,.156,dz*.048,.027,steel],[.197*d,.054,dz*.044,.018,ink]],6);
  }
}
function sailor(m,d) {
  m.ellipsoid(0,.033,.009,.157,.099,.163,0x133464,14,8);
  for(let i=-3;i<=3;i++){
    const a=i*.527;
    m.curve([[.097*d*Math.cos(a),.1,.121*Math.sin(a),.021,brass],
      [.153*d*Math.cos(a),.092,.173*Math.sin(a),.029,gold],
      [.171*d*Math.cos(a),.013,.181*Math.sin(a),.026,0xe18632],
      [.183*d*Math.cos(a),-.063,.184*Math.sin(a),.013,gold]],6);
  }
  m.ellipsoid(0,.109,0,.149,.031,.173,brass,14,5);
  m.ellipsoid(0,.124,.006,.138,.029,.158,gold,14,5);
}
export function shoulderPiece(m,p,d) {
  const id=p.id;
  if(p.look||id==='swordsman'||id==='gladiator'&&d<0)return false;
  if(!p.armour&&id!=='paladin'&&id!=='corsair')return false;
  m.group(.438*d,.665,.015,0,()=>{
    if(id==='corsair')sailor(m,d);
    else if(id==='knight'||id==='paladin'||id==='lancer')wing(m,d,p);
    else lames(m,d,p);
  },1,0,-.19*d);
  return true;
}
