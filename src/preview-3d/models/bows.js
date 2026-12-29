// The nock is expressed in bow coordinates. Apply the same roll, pitch and
// yaw as the riser to place the drawing hand even during a tilted volley.
import {gold,leather,pearl,silver,steel,sides,rigid,bead} from './figure.js';
import {finish,piece,surface,bristle} from '../surfaces.js';
import {fletching} from './fieldGear.js';
import {inlay,petal,binding} from './etching.js';
import {piping,sheet} from '../modelling.js';

const shortwood={c:0xad592c,shadow:leather,edge:gold,shine:0xd48941,gem:0xf6db7b,rank:1,mark:'leaf'};
const yew={...shortwood,c:0x79472d,shine:0xcd7e45,gem:0x22b5bc,mark:'wings'};
export function nockPoint(x,y,z,nock,string,yaw,pitch,roll) {
  const up=nock*Math.cos(roll),across=-nock*Math.sin(roll);
  const forward=string*Math.cos(pitch)+up*Math.sin(pitch);
  return [x+across*Math.cos(yaw)+forward*Math.sin(yaw),
    y+up*Math.cos(pitch)-string*Math.sin(pitch),
    z-across*Math.sin(yaw)+forward*Math.cos(yaw)];
}
function riser(m,p,long){
  binding(m,0,0,0,.043,.209,p);
  for(const d of sides){
    m.sweep([[0,d*.095,0,.036,p.edge],[0,d*.126,.003,.052,p.c],
      [0,d*.173,.014,.042],[0,d*.238,.008,.04]],8);
    for(const f of sides)m.group(f*.043,d*.152,.008,f*Math.PI*.5,()=>{
      inlay(m,0,0,0,.039,p);
      if(p.rank>=3)petal(m,0,d*.063,0,.024,.095,p.edge,d===1?-.16:3.295);
    });
  }
  if(long)m.block(-.033,.024,0,.066,.016,.049,p.edge,.006);
}
function limb(m,d,tension,p,long) {
  const l=long?.739:.536;
  const u=l-.051*tension,k=.219+.096*tension;
  const mid=[0,d*u*.651,-.039-.054*tension];
  const elbow=[0,d*u*.861,-k*.627];
  const tip=[0,d*u,-k];
  // Longbows bend through most of the limb. Recurved shortbow tips turn
  // forward again at the end. Both string hooks meet the moving string.
  const end=[0,tip[1]+(long?.052:.081)*d,tip[2]+(long?.015:.064)];
  const w=long?.038:.033;
  m.curve([[0,d*.214,.012,w,p.c],[...mid,w*.904,p.c],[...elbow,w*.73,p.edge],
    [...tip,.021,p.shadow],[...end,.011]],8);
  if(!m.coarse){
    // Visible laminations use the moving limb control points, so there
    // is no detached ornament or rigid strip as the string is drawn.
    const arc=[[0,d*.214,.012],mid,elbow,tip],span=(u,v)=>{
      const i=Math.min(2,Math.floor(u*3)),a=3*u-i;
      const at=k=>arc[Math.max(0,Math.min(3,k))];
      const [x,y,z]=arc[i].map((p,k)=>{
        const q=arc[i+1][k],dy=(q-at(i-1)[k])*.5,dz=(at(i+2)[k]-p)*.5;
        return p+(q-p)*a*a*(3-2*a)+a*(1-a)*(dy*(1-a)-dz*a);
      });
      const r=w*(1.141-.488*u),s=2*v-1;
      return [x+s*r*.901,y+d*.004*u,z+r*(.982-.295*s*s)];
    };
    sheet(m,span,15,4,(_,v)=>v===.5?p.shine:p.c,d>0);
    for(const v of [0,1])piping(m,u=>span(u,v),15,u=>.005-.002*u,p.edge,5);
    for(const u of [.073,.118,.733,.791,.852]){
      const [x,y,z]=span(u,.5),r=w*(1.141-.488*u);
      piping(m,t=>[x+Math.sin(t*6.283)*r,y+d*.168*r*Math.cos(6.283*t),
        z+r*(Math.cos(t*6.283)-.932)],10,.0048,u<.2?leather:p.shadow,5);
    }
  }
  // A second strip of horn follows the arched back of each limb.
  m.curve([[0,d*.226,.044,.011,p.shine],[0,mid[1]+d*.013,mid[2]+w*.748,.009],
    [0,elbow[1]+d*.017,elbow[2]+w*.529,.006]],5);
  m.ellipsoid(...mid,.047,.058,.045,p.edge,8,5);
  for(const f of sides)m.group(.045*f,mid[1],mid[2],f*Math.PI*.5,()=>{
    inlay(m,0,0,.001,.037,p);
    if(p.rank>1){
      const wings=p.mark==='wings'||p.mark==='leaf'||p.mark==='wave'||p.mark==='stars'||p.kind==='trophy';
      for(let j=0;j<(wings?3:1);j++){
        petal(m,-.026*f,-.017*d,0,.022,(.121-.021*j)*(long?1.1:.84),j===1?p.gem:p.edge,
          (d===1?0:Math.PI)+d*f*(.53+j*.413));
      }
    }
  });
  if(p.rank>2){
    const at=(v)=>mid.map((a,i)=>a*(1-v)+elbow[i]*v);
    for(let i=0;i<p.rank-1;i++)m.rod(...at(.306+.179*i),...at(.375+.179*i),.034,i%2?p.gem:p.edge,7);
  }
  if(p.mark==='moon'||p.base==='twisted_bow'){
    m.curve([[0,mid[1],mid[2],.027,p.edge],[0,mid[1]+d*.084,mid[2]+.057,.019],
      [0,mid[1]+d*.193,mid[2]+.011,.015],[0,elbow[1]+d*.017,elbow[2],.011]],6);
  }
  bead(m,...tip,.026,p.gem);
  return tip;
}
export function archedBow(m,long,tension,nock,string,pattern,arrowLength=0){
  return piece(m,pattern,finish.wood,()=>bowFrame(m,long,tension,nock,string,pattern,arrowLength));
}
function bowFrame(m,long,tension,nock,string,pattern,arrowLength){
  const p=pattern||(long?yew:shortwood);
  rigid(m,'bow-grip:'+long+':'+p.id,m=>riser(m,p,long));
  for(const d of sides){
    const tip=limb(m,d,tension,p,long);
    surface(m,bristle,()=>m.rod(...tip,0,nock,string,.006,pearl,5));
    const near=tip.map((x,i)=>.112*x+.888*[0,nock,string][i]);
    m.rod(...near,0,nock,string,.008,p.shadow,6);
  }
  if(arrowLength>0)arrow(m,nock,string,pattern,arrowLength,long);
}
export function arrow(m,nock,string,pattern,arrowLength,long=false){
  // The nock follows the string, so the same feathered shaft travels
  // from the drawing hand to the rest without sliding at full draw.
  const p=pattern||(long?yew:shortwood);
  m.group(0,nock,string,0,()=>{
    surface(m,finish.wood,()=>m.rod(0,0,0,0,0,arrowLength-.066,.012,0xbc7435,7));
    m.group(0,0,0,0,()=>fletching(m,long,pattern),1,-Math.PI/2);
    surface(m,finish.metal,()=>{
      m.rod(0,0,arrowLength-.138,0,0,arrowLength-.074,.016,p.edge,7);
      const point=[0,0,arrowLength],heel=[0,0,arrowLength-.115];
      const ridge=[[0,.043,heel[2]],[.014,0,heel[2]+.023],[0,-.043,heel[2]],[-.014,0,heel[2]+.023]];
      for(let i=0;i<4;i++){
        const a=ridge[i],b=ridge[(i+1)%4];
        m.tri(a,point,b,i%2?steel:silver);
        m.tri(a,b,heel,steel);
      }
    });
  });
}
