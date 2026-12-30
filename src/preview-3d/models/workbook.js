import {gold,pearl,bead} from './figure.js';
import {arm,ease} from './joints.js';
import {implementInHand} from './tools.js';
import {toolSpace} from './toolSpace.js';
import {socket} from './contact.js';

const tick=[[.112,.063],[.141,.026],[.206,.128]];
const underline=[[.072,-.036],[.197,-.036]];
const ring=Array.from({length:15},(_,i)=>{
  const a=i*Math.PI/7;
  return [.119+.081*Math.cos(a),-.032+.034*Math.sin(a)];
});
const start=[.487,.623,.348],red=0xc52530;

// Write forwards in page coordinates. Draw only as far as the pen has
// travelled. Lifting the hand must never erase the line in reverse.
function write(m,sheet,vertices,f,size){
  const count=vertices.length-1;
  let pen=sheet(...vertices[0]);
  for(let i=0;i<count;i++){
    const h=Math.max(0,Math.min(1,f*count-i));
    if(h<.001)break;
    const [u,v]=vertices[i],end=vertices[i+1];
    const next=sheet(u+(end[0]-u)*h,v+(end[1]-v)*h);
    if(size>.001)m.rod(...pen,...next,size,red,6);
    pen=next;
  }
  return pen;
}
export function markBook(m,p){
  const {slot,active,release:k,ready:r,t,stride,trim}=p;
  const quiz=slot==='X',grade=slot==='B',rest=slot==='C',correct=slot==='T';
  const read=!!p.recovery,example=slot==='Z';
  const raise=ease(t,.319,.53)-ease(t,.643,.928);
  const fold=ease(t,.092,.286)-ease(t,.427,.778);
  const lower=ease(t,.55,.718)-ease(t,.781,.997);
  const tilt=-.458-.144*r+(read?-.691:grade?.448:quiz?.262:rest?-.389:.221)*raise-.116*lower;
  const yaw=-.094+.156*r+(quiz?.442:grade?.135:-.142)*raise-.102*lower;
  const x=-.057-.077*r+(grade?-.122:quiz?-.113:.048)*raise-.061*lower;
  const y=.488+.019*stride*(1-active)+.057*fold+(read?.152:grade?.22:rest?-.07:.099)*raise-.044*lower;
  const z=.532+.057*fold+(read?.141:rest?.013:.141)*raise;
  const angle=.401+.311*r-.201*k;
  const map=toolSpace([x,y,z],yaw,tilt);
  const page=(u,v,w=.047)=>{
    const bend=m.coarse?0:.013*Math.sin(Math.PI*Math.abs(u)/.241);
    const a=toolSpace([0,.138,.009],u>0?-angle:angle,0);
    return map(...a(u,v,w+bend));
  };
  const writing=(grade||example)&&t>.028&&t<.954;
  arm(m,-1,page(-.184,-.068,.013),trim);
  m.group(x,y,z,yaw,()=>implementInHand(m,p.id,writing?{...p,writing}:p),1,tilt);
  const arrive=ease(t,.024,.187),point=grade||quiz;
  const exit=ease(t,.658,.985);
  const f=ease(t,.184,point?.413:.554);
  const trace=correct||read?ring:writing?tick:underline;
  const mark=write(m,page,trace,f,(read||rest?0:.008)*(writing?1:1-exit));
  const pop=ease(t,point?.414:.572,point?.534:.734)-ease(t,.745,.98);
  const fixed=arrive-exit;
  const guide=point?[.267,.183,.113]:rest?[.199,.131,-.104]:[.106,.073,.096];
  const tip=mark.map((q,i)=>q+guide[i]*pop);
  const pen=start.map((v,i)=>v+(tip[i]-v)*fixed);
  pen[0]+=.127*(1-fixed);
  pen[1]+=.199*(1-fixed);
  pen[2]+=.021*(1-fixed);
  const hand=[pen[0]+.112*fixed,pen[1]-.218+.159*fixed+.033*fold-.137*pop,pen[2]+.137*fixed];
  const end=hand.map((a,i)=>a+(a-pen[i])*.581);
  arm(m,1,hand,trim);
  m.rod(...pen,...hand,.018,red,7);
  m.rod(...hand,...end,.024,gold,7);
  bead(m,...end,.029,pearl);
  socket(m,p.id,...pen);
}
