// Class colours worn over a common coat of mail. Each piece tucks into
// the collar, folds down onto the garment and leaves its cipher visible.
// The fitted coat, bindings and belt all pass through drape() together.
import {sheet,piping,tint} from '../modelling.js';
import {surface,finish} from '../surfaces.js';
import {bead,gold,gleam,brass,leather,sides} from './figure.js';
import {follow} from './regalia.js';

function colours(m,at,dark,cloth,edge,fastener) {
  const n=m.coarse?5:9;
  surface(m,finish.cloth,()=>{
    sheet(m,at,6,n,(u,v)=>u<.08||u>.92?dark:
      tint(cloth,(.846+.169*Math.sin(4*u))*Math.min(1,1.785-1.025*v)));
    for(const h of [.116,.884])piping(m,t=>at(h,t),n,.008,edge,4);
    piping(m,t=>at(t,0),6,.009,dark,5);
  });
  if(fastener)surface(m,finish.metal,()=>{
    const pt=at(.5,.745);
    m.group(...pt,Math.atan2(pt[0],pt[2]),()=>{
      m.rod(0,0,-.005,0,0,.011,.037,brass,8);
      m.rod(0,0,.011,0,0,.017,.031,gold,8);
      bead(m,0,.001,.017,.017,gleam);
    });
  });
}

function bandolier(m,palette,gun,archer) {
  const [dark,cloth,edge]=palette;
  for(const d of sides){
    const broad=gun||!archer||d>0;
    const at=(u,t)=>{
      const a=d*((broad?.382:.546)+t*(broad?.463:.359)+(broad?.35:.221)*(u-.5));
      const y=.413+.343*t+.055*Math.sin(3.14*u)*t+.049*(u-.5)*(1-t);
      return follow(a,y,.068+.022*Math.sin(Math.PI*u)-.028*t**3);
    };
    colours(m,at,dark,broad?cloth:leather,edge,!gun&&broad);
    if(!gun)continue;
    const rifle=palette[5]==='leaves';
    if(rifle&&d<0)continue;
    surface(m,finish.metal,()=>{
      for(let j=0;j<3;j++){
        const pos=t=>at(t,.194+j*.209);
        m.rod(...pos(.074),...pos(.811),.025,0xecad57,6);
        m.rod(...pos(.019),...pos(.151),.03,gleam,6);
        m.rod(...pos(.33),...pos(.622),.028,leather,6);
        m.rod(...pos(.79),...pos(rifle?1.141:.96),.019,0xa95233,6);
      }
    });
  }
}

export function overcoat(m,p,id,palette) {
  if(p.season||p.theme||p.kind==='monsoon'||p.boss||p.family==='dancewear')return;
  const [dark,cloth,edge,,cut,detail]=palette;
  const gun=id==='pistoler'||id==='sniper',archer=detail==='quiver';
  if(gun||archer)return bandolier(m,palette,gun,archer);
  const office=cut==='suit'||cut==='tunic',tail=detail==='cross'||detail==='sun';
  const plate=p.family==='plate',heavy=plate&&!p.base.includes('chainbody');
  const silk=p.family==='robes',highVis=cut==='reflector'||cut==='zip';
  const v=office||cut==='apron'||silk&&!tail;
  const border=highVis||office?edge:tail?gold:cut==='fur'?0xe3b170:edge;
  for(const d of sides){
    const lapel=(u,t)=>{
      const x=2*u-1;
      const a=d*((v?.183:tail?.392:.481)+(v?.683:tail?.206:.284)*t**1.257+
        (.166+.041*t)*x);
      const base=office?.553:tail?.272:v?.443:.386;
      const y=base+(.77-base)*t+.075*Math.abs(x)*(1-t)**3+.051*t*x;
      const relief=heavy?.109-.046*t**5:.061+(tail?.021*(1-t)**2:0);
      return follow(a,y,relief+.019*Math.cos(1.56*x));
    };
    colours(m,lapel,dark,cloth,border,!office);
    if(tail||highVis||office)surface(m,finish.metal,()=>{
      const u=tail?.234:.317;
      piping(m,t=>lapel(.056+.888*t,u),6,.012,border,5);
      if(tail)piping(m,t=>lapel(.5,.09+.269*t),6,.012,border,5);
    });
  }
}
