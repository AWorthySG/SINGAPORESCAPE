import {printMotif} from '../../preview-3d/models/batik.js';
import {pigment} from '../groves.js';
import {bead,rigid,tau,sides,gold,pearl,brass,leather} from '../../preview-3d/models/figure.js';

const honey=0xf9db9b,linen=0xf6ead6,thread=0xd5b283;
const at=(u,v)=>[u*.722,-.031-v*.869,.012*Math.cos(u*tau*3)-.023*Math.sin(v*3.13)+.016*u*Math.sin(v*7.637)];
const clothColour=(entry,index)=>pigment(entry.colours[index]||'#efaa43');
function seam(m,x,y,w,h,c,side){
  const [a,b,z]=at(x,y);
  m.box(a,b,z+side*.017,w,h,.012,c);
}
function edging(m,body,resist,accent,front,small){
  for(const d of sides){
    const side=d*.464;
    for(let j=0;j<6;j++){
      seam(m,side,(j+.5)/6,.047,.146,resist,front);
      seam(m,side,(j+.5)/6,.022,.146,accent,front*1.35);
    }
    for(let j=0;j<12;j++){
      const u=(j+.5)/12-.5;
      const v=.5+d*.447;
      seam(m,u,v,.061,.039,resist,front);
      const [x,y,z]=at(u,v);
      m.group(x,y,z+.029*front,0,()=>m.box(0,0,0,.023,.023,.007,j%2?body:accent),1,0,.785);
      seam(m,u,v-d*.039,.061,.01,accent,front);
      if(!small)seam(m,u,v+d*.03,.061,.009,resist,front);
    }
  }
}
function cloth(m,entry,step,small){
  const done=step==null;
  const steps=entry.steps||[];
  const sequence=steps.slice(0,step??steps.length);
  const dye=sequence.filter(v=>v.method==='dip').length;
  const coloured=done||dye>0;
  const c=coloured?clothColour(entry,0):linen;
  const r=coloured?clothColour(entry,1):thread;
  const s=coloured&&(done||dye>1)?clothColour(entry,2):honey;
  for(let i=0;i<18;i++)for(let j=0;j<6;j++){
    const x=i/18-.5,y=j/6;
    m.quad(at(x,y),at(x,y+1/6),at(x+1/18,y+1/6),at(x+1/18,y),c);
  }
  if(done||step>0){
    for(const side of sides)edging(m,c,r,s,side,small);
  }
  const limit=done?9:Math.ceil((step||0)*9/Math.max(1,steps.length));
  for(let i=0;i<limit;i++){
    const col=i%3-1,row=Math.floor(i/3)-1;
    const [x,y,z]=at(col*.259,.5+row*.247);
    const radius=entry.motif==='tile'?.097:.086;
    for(const d of sides){
      m.group(x,y,z+.022*d,d<0?Math.PI:0,()=>printMotif(m,entry.id,c,r,s,small),radius,0,(row+col)%2&&entry.motif==='flower'?.314:0);
      if(!small)for(const a of sides)for(const b of sides)bead(m,x+.082*a,y+.092*b,z+.024*d,.007,s);
    }
  }
  for(let i=-5;i<=5;i++){
    const [x,y,z]=at(i*.091,1);
    const length=i%2?.067:.097;
    m.rod(x,y,z,x,y-.031,z,.007,r,5);
    m.frustum(x,y-.035-length*.5,z,.019,.009,length,i%2?s:r,6);
    bead(m,x,y-.03,z,.014,coloured?gold:thread);
  }
}
export function batik(m,entry,step=null,small=true){
  if(small)cloth(m,entry,step,true);
  else rigid(m,'wax/'+entry.id+'/'+step,part=>cloth(part,entry,step,false));
}
export function mountCloth(m,entry,step,time){
  const colour=clothColour(entry,0);
  for(const d of sides){
    m.block(.452*d,.043,0,.159,.083,.348,leather,.024);
    m.frustum(.452*d,.663,0,.044,.035,1.216,leather,10);
    for(const h of [.102,1.112,1.272])m.frustum(.452*d,h,0,.052,.048,.047,brass,9);
    bead(m,.452*d,1.357,0,.06,gold);
  }
  m.rod(-.526,1.232,0,.526,1.232,0,.04,brass,8);
  m.group(0,1.232,0,0,()=>{
    batik(m,entry,step,false);
    for(let i=-2;i<=2;i++)m.rod(.139*i,-.057,0,.139*i,.018,0,.024,colour,7);
  },1,.051*Math.sin(time*2.674));
  m.frustum(0,.007,0,.664,.651,.071,colour,20);
  m.frustum(0,-.017,0,.671,.664,.017,gold,20);
  m.frustum(0,.026,0,.63,.616,.022,pearl,20);
}
