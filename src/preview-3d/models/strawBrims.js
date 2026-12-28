// Braided straw with a continuous curved brim. The crown tucks into a
// cloth band and the front dips at the temples, clear of the mascot mark.
import {sheet,piping} from '../modelling.js';
import {brass,gleam,leather,tau} from './figure.js';
import {surface,finish} from '../surfaces.js';

export function straw(m,colour,trim,kind='sun'){
  const palm=kind==='palm',felt=kind==='felt',field=kind==='field';
  const reach=palm?.612:field?.517:felt?.541:.589;
  const dome=palm?.332:field?.372:.339;
  const line=palm?trim:felt?0x25401e:leather;
  const low=palm?1.298:1.336;
  const at=(u,v,y=0)=>{
    const a=u*tau,r=reach+(dome-reach)*v;
    const dip=palm?.041:felt?-.069:.091;
    const yy=low-(1-v)*(1-v)*dip+.057*Math.cos(a)*Math.cos(a)*(1-v)+.021*Math.sin(a*2-.71)*(1-v);
    return [Math.sin(a)*r,yy+y,Math.cos(a)*r*.936];
  };
  const n=m.coarse?18:34;
  surface(m,field||felt?finish.cloth:finish.cane,()=>{
    const light=palm?0xffd479:felt?0x99ce46:0xffdc8a;
    const accent=palm?0xb96a34:felt?0x689b28:0xeb9d44;
    sheet(m,at,n,6,(_,v)=>v>.609?accent:colour);
    sheet(m,(u,v)=>at(u,v,-.026),n,4,palm?0xc27b41:felt?0x445c25:0xbc7034,true);
    piping(m,u=>at(u,.013,-.009),n,.019,line,6);
    piping(m,u=>at(u,.071,.006),n,.007,light,5);
    if(!m.coarse){
      for(const v of [.23,.401,.54])piping(m,u=>at(u,v,.002),n,.004,accent,4);
      for(let j=0;j<31;j++)m.rod(...at(j/31,.062,.004),...at((j+.312)/31,.151,.006),.005,gleam,4);
    }
    const c=dome;
    const row=(y,r,col)=>[low+y,c*r,c*r*.941,col];
    const crown=palm?[
      row(-.025,1.726,brass),row(.014,1.748,colour),row(.181,1.012,accent),
      row(.245,.752,light),row(.339,.318,colour),row(.397,.032,accent),row(.399,0,line)
    ]:[
      row(-.021,1.123,line),row(.024,1.112,colour),row(.082,1.056,colour),
      row(.151,.984,colour),row(.202,.862,colour),row(.253,.587,light),row(.266,.265,colour),row(.268,0,colour)
    ];
    m.lathe(crown,n,true,true);
    if(palm){
      for(let i=0;i<13;i++){
        const a=i*tau/13;
        m.sweep(crown.slice(1,6).map(([y,x,z])=>[Math.sin(a)*(x+.003),y,Math.cos(a)*(z+.003),.006,accent]),4);
      }
    }else{
      const ribbon=(u,v)=>[Math.sin(u*tau)*c*(1.131-.052*v),low+.033+.063*v+.011*Math.sin(13*u),Math.cos(u*tau)*c*(1.069-.054*v)];
      sheet(m,ribbon,n,3,trim);
      piping(m,u=>ribbon(u,.039),n,.009,line,5);
      piping(m,u=>ribbon(u,.96),n,.006,light,5);
    }
  });
}
