import {sides,shade,pearl,lock} from '../creatures/shapes.js';
import {vaneTip} from '../creatures/vanes.js';
import {ruff} from '../creatures/detail.js';

// Root-to-tip resting arcs. Rat tails use a narrow reverse curl, dogs
// run from the same hips into a brush, civets have longer banded fur.
const arcs={
  young:[[.036,.151,-.428],[.164,.146,-.521],[.285,.199,-.499],[.352,.311,-.433],[.328,.426,-.351],[.259,.449,-.287]],
  wild:[[.083,.191,-.471],[.241,.174,-.571],[.417,.289,-.537],[.498,.487,-.47],[.416,.609,-.352],[.316,.597,-.262],[.302,.516,-.19]],
  feral:[[.104,.152,-.477],[.27,.106,-.571],[.511,.097,-.53],[.652,.147,-.464],[.698,.244,-.373],[.63,.318,-.25],[.581,.267,-.17]],
  elder:[[.051,.119,-.434],[.261,.081,-.492],[.458,.128,-.349],[.511,.196,-.194],[.496,.213,-.063],[.42,.168,.054],[.39,.112,.027]],
  dire:[[.086,.238,-.476],[.237,.292,-.529],[.357,.491,-.511],[.302,.661,-.449],[.357,.817,-.35],[.489,.911,-.329],[.561,.886,-.288]],
  ancient:[[.091,.211,-.418],[.272,.247,-.486],[.471,.359,-.452],[.517,.569,-.321],[.458,.727,-.21],[.314,.828,-.191],[.21,.792,-.174]],
  field:[[.018,.111,-.522],[.276,.073,-.638],[.427,.121,-.602],[.577,.297,-.511],[.562,.521,-.338],[.436,.596,-.266],[.339,.519,-.213]],
};
export function flourish(m,p,c,k){
  const {stage,habitat}=p.form||{};
  if(!stage&&!habitat)return false;
  const rat=p.key.endsWith('rat'),civet=p.key==='civet',long=p.key==='wild_dog';
  if(!rat&&!civet&&!long&&p.key!=='stray_dog')return false;
  const small=rat&&p.key!=='rat',sway=Math.sin(4.7*p.t);
  const knots=arcs[stage]||arcs.field;
  const sailor=p.key==='dock_rat',wheat=p.key==='field_rat';
  const angle=!!habitat!==sailor?-1:1,field=!!habitat;
  const base=civet?shade(c,.582):rat?0xcd7762:c;
  const rows=[[0,rat?.213:long?.423:.307,small?-.214:-.352,rat?.041:.097,base]];
  for(let i=0;i<knots.length;i++){
    const [x,y,z]=knots[i],u=(i+1)/knots.length;
    const w=(.041+.037*Math.sin(3.777*u)+.018*p.step)*u;
    const dx=x*(field?1.157:1)+u*(field?small?.321:.207:0)+sway*w;
    const dy=Math.max(.049,y*(sailor?(stage==='ancient'?.596:1.113):wheat&&stage==='ancient'?1.213:small?.941:long?1.167:rat?.782:1)+
      (rat?0:long?.151:.089)+(field?(.127-.114*u)*u:0));
    const r=rat?.043-.041*u*u:civet?.094*(1-.943*u**4):
      (.088+.051*Math.sin(2.918*u))*(1-.971*u**7);
    const ink=rat?i<2?0xeb8083:0xff998f:civet?i%2?base:k:u>.549?k:c;
    rows.push([dx*angle,dy,z+(sailor?-.171*u:0)+(small?.133:long?-.051:0)+.083*u*p.hit,r,ink]);
  }
  m.curve(rows,rat?7:10);
  if(!rat&&!civet){
    for(let i=2;i<rows.length-1;i++){
      const [x,y,z,r,col]=rows[i],[a,b,g]=rows[i+1];
      for(const d of sides)lock(m,x,y,z+r*.47*d,(a-x)*.894,(b-y)*.958,
        (g-z)+r*.675*d,r*.573,col,i===rows.length-2?pearl:k);
    }
  }
  return true;
}

export function muzzleTrim(m,p,c,k,rat,civet,hound){
  const {stage,habitat}=p.form||{};
  if(!stage&&!habitat)return;
  const old=stage==='elder'||stage==='ancient';
  if(rat&&p.key==='field_rat'){
    if(habitat||old){
      const n=stage==='ancient'?4:2;
      for(let i=0;i<n;i++){
        const x=(i/(n-1)-.5)*.201;
        vaneTip(m,[.066,.094,-.023],[.115+x*.634,.209,-.049],
          [.163+x,.277+.047*Math.sin(4*p.t+i),-.167],[.049,.019,0],i%2?0xa1b43a:0x7c9335,0x425719);
      }
    }
  }
  for(const d of sides){
    if(old||stage==='dire'||habitat&&civet){
      const r=old?.131:rat?.054:.11;
      for(let j=0;j<4;j++){
        const x=hound?.158:.142;
        lock(m,x*d,.042-j*.038,.077-.017*j,d*(.079+.013*j),-r-.009*j,
          -.119+.017*j,.041-.002*j,c,old?pearl:k);
      }
    }
    if(rat&&stage==='dire'||hound&&(stage==='feral'||stage==='dire')){
      const x=hound?.086:.044;
      m.sweep([[x*d,-.052,.231,.021,k],[(x+.004)*d,-.11,.266,.019,pearl],
        [(x-.016)*d,-.166,.269,.001,pearl]],7,true);
    }
    if(stage==='feral'||stage==='dire'||old&&hound){
      ruff(m,d*.092,.119,-.006,d*.374,.219,.078,.116,c,k,6);
    }
  }
}
