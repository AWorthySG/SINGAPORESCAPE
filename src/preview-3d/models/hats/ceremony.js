import { finish,surface } from '../../surfaces.js';
import { sheet,piping,tint } from '../../modelling.js';
import { badge,bead,brass,gleam,gold,ink,pearl,sides,tau } from '../figure.js';
import { blossom } from '../garland.js';
import { crest,inlay,petal } from '../etching.js';

// A bent felt cone above a lined, wired brim. Keep the inner edge above
// the forehead even where the outside droops over the player's shoulder.
export function pointed(m,p){
  const mystic=p.base==='mystic_hat',astral=p.base==='astral_hat',sun=p.base==='eternal_hat';
  const first=p.base==='wizard_hat',plant=p.mark==='leaf',rich=p.rank>1;
  const direction=first?-1:1;
  const n=m.coarse?24:48;
  const rim=(u,v,depth=0)=>{
    const a=tau*u,x=Math.sin(a),z=Math.cos(a);
    const r=.298+v*(mystic?.206:astral?.183:rich?.259:.242);
    const wave=.031*Math.sin(2*a+.32)+.019*Math.cos(3*a-.576)+.039*x;
    const roll=mystic?.076*v**5:rich?-.055*v*v+.027*Math.sin(a*3)*v*v:0;
    return [x*r,.069-.055*v+wave*v*v+roll+depth,.916*r*z-.024];
  };
  sheet(m,(u,v)=>rim(u,v,-.024),n,6,p.shadow);
  sheet(m,rim,n,8,(u,v)=>tint(p.c,.826+.222*v+.041*Math.sin(37*u)),true);
  sheet(m,(u,v)=>rim(u,1,-.024+.024*v),n,2,p.edge);
  piping(m,t=>rim(t,1,-.012),n,.014,p.edge);
  if(!m.coarse){
    piping(m,t=>rim(t,.918,.002),n,.0052,p.shine);
    if(rich)for(let j=0;j<36;j++)piping(m,t=>rim((j+.544*t)/36,.803,.005),2,.004,p.edge,4);
  }
  const rise=rich?.424:mystic?.342:.373;
  const bend=t=>direction*(first?.121:plant?.236:mystic?.141:.154)*t*t;
  const data=(u,v,r=0)=>{
    const a=u*tau,fold=Math.sin(a*6-2*v)+.317*Math.cos(12*a+v);
    const radius=.368-.219*v-.054*v*v+.012*fold*Math.sin(Math.PI*v)+r;
    return [radius*Math.sin(a)+bend(v),.037+rise*v-.028*v*Math.sin(a*direction)+.009*fold*v,
      radius*.929*Math.cos(a)-.023-.061*v*v];
  };
  sheet(m,data,n,m.coarse?9:17,(u,v)=>tint(p.c,.871+.172*v+.084*Math.sin(tau*6*u-2*v)));
  const dx=bend(1),dy=rise+.025;
  const end=plant?[.417,dy-.084,-.119]:mystic?[.342,dy+.059,-.084]:[dx*2.281,dy-.051,-.082];
  const pts=[[bend(.736),rise*.736+.039,-.051,.111,p.c],
    [dx*.792,dy-.046,-.078,.113,p.c],[dx,dy,-.082,.104,p.c]];
  if(plant)pts.push([.341,dy+.025,-.082,.081],[.434,dy-.031,-.098,.058],
    [.472,dy-.106,-.116,.044],[.424,dy-.152,-.12,.034],[.382,dy-.118,-.116,.026]);
  else if(mystic)pts.push([.228,dy-.018,-.085,.081],[.286,dy-.053,-.082,.054],
    [.326,dy-.009,-.083,.031]);
  else pts.push([dx*1.537,dy+.053,-.082,.067],[dx*1.996,dy+.023,-.095,.041]);
  m.curve([...pts,[...end,.006,p.edge]],m.coarse?9:15);
  const sash=(u,v,r=0)=>data(u,.042+v*.207,.018+.008*Math.sin(v*Math.PI)+r);
  sheet(m,sash,n,6,(u,v)=>tint(first?gold:mystic?0x83303e:p.shadow,.74+.445*v+.1*Math.sin(v*7)));
  for(const v of [.038,.946])piping(m,t=>sash(t,v,.003),n,.0089,p.edge);
  if(!m.coarse)for(let j=0;j<4;j++)piping(m,t=>data(j/4+.023*t,.229+.677*t,.003),15,.0038,p.shadow,4);
  if(astral||sun||rich){
    for(let i=0;i<9;i++){
      const h=.348+.262*(i%2),a=(i+.47)/9;
      m.group(...data(a,h,.006),tau*a,()=>badge(m,0,0,0,i%2?.027:.019,p.edge,4),1,-.561);
    }
    if(!plant){
      const [x,y,z]=end;
      m.rod(x,y,z,x,y-.086,z,.007,p.edge,6);
      m.group(x,y-.125,z,0,()=>{
        if(astral||sun)badge(m,0,0,0,.065,p.edge,astral?5:10);
        else crest(m,0,0,0,.062,p);
        bead(m,0,0,.017,.026,sun?0xff8d13:p.gem);
      });
    }
  }
  const a=first?.086:0;
  m.group(...sash(a,.58,.007),tau*a,()=>{
    if(mystic){
      m.block(0,0,0,.138,.106,.044,p.edge,.019);
      m.block(0,0,.018,.101,.073,.026,tint(p.c,.594),.014);
      m.rod(-.061,0,.038,0,0,.038,.008,gleam,6);
    }else if(first){
      badge(m,0,.061,0,.122,p.edge,5);
      badge(m,0,.061,.023,.103,pearl,5);
    }else{
      bead(m,0,0,0,.074,p.edge);
      crest(m,0,0,.061,.06,p);
      if(astral)inlay(m,0,0,.061,.048,p);
    }
  },1,-.46);
  if(plant||p.mark==='moon'||p.mark==='wave'||p.mark==='bolt')
    m.group(...sash(.161,.39,.011),.963,()=>blossom(m,plant?0xff7271:p.gem),.097);
  if(sun) m.group(...data(.023,.52,.013),.113,()=>crest(m,0,0,0,.102,p),1,-.556);
}

function drop(m,p,h,tear=true){
  surface(m,finish.metal,()=>{
    m.rod(0,.018,0,0,-h,0,.007,p.edge,7);
    for(let j=0;j<3;j++)bead(m,0,-h*j/3,0,.017,j%2?p.shine:p.edge);
  });
  if(tear)surface(m,finish.crystal,()=>{
    m.lathe([[-h-.061,0,0,p.shadow],[-h-.044,.021,.02,p.gem],[-h-.016,.029,.023,p.gem],
      [-h+.026,.016,.014,p.shine],[-h+.031,0,0,p.edge]],8,true);
    bead(m,-.013,-h-.008,.02,.006,pearl);
  });
  else for(const d of [-1,0,1])piping(m,t=>[.028*d*t,-h-t*.083,.009*t*t],5,.009,p.gem);
}
export function circlet(m,p){
  const ivy=p.base==='moonvine_diadem';
  const silk=p.base==='silk_headdress'||p.base==='golden_headdress';
  const radius=ivy?.392:.421;
  const at=(u,v,b=0)=>{
    const a=u*tau,x=Math.sin(a),z=Math.cos(a);
    const r=radius+.012*Math.sin(Math.PI*v)-v*.019+b;
    return [r*x,.021+v*(ivy?.031:.066)-.019*Math.sin(a)**2-.017*z,.949*r*z-.02];
  };
  surface(m,finish.metal,()=>{
    sheet(m,at,32,5,(u,v)=>tint(ivy?0x807080:p.c,.816+.311*v));
    for(const v of [0,1])piping(m,u=>at(u,v),32,.01,p.edge);
    for(const d of sides){
      for(let j=0;j<3;j++){
        const a=tau*d*(.039+j*.067),r=.214-.049*j;
        m.group(...at(a/tau,.43),a,()=>{
          for(const k of sides)piping(m,t=>[k*.059*Math.sin(Math.PI*t),r*t,.067*Math.sin(t*3.56)],9,
            t=>.01+.007*Math.sin(Math.PI*t),p.edge,5);
          petal(m,0,.017,.064,.047,r*.708,ivy?0x598437:p.gem,.026);
          if(ivy)inlay(m,0,r,-.018,.052,p);
        },1,-.199,-.317*d);
      }
      const j=silk?2:1;
      for(let i=0;i<j;i++){
        const t=d*(.239+.041*i);
        m.group(...at(t,.245,.049),t*tau,()=>drop(m,p,.165+.069*i,p.mark!=='bolt'));
      }
    }
  });
  if(!ivy){
    surface(m,finish.cloth,()=>{
      for(let j=-3;j<=3;j++)if(!j||j%2||silk){
        const a=j*.471;
        const c=!j&&p.base==='silk_headdress'?0xfc567b:j%2?p.gem:p.shine;
        m.group(...at(a/tau,.943,.017),a,()=>blossom(m,c,gold),!j?.151:Math.abs(j)===1?.106:.077,-.346,.721*j);
      }
      for(const d of sides)m.group(...at(.5+.082*d,.417,.019),Math.PI+.515*d,
        ()=>blossom(m,p.gem),.067,-.171);
    });
    if(!silk)m.group(...at(0,.977,.006),0,()=>inlay(m,0,.158,.004,.072,p));
  }else m.group(0,.121,.366,0,()=>{
    surface(m,finish.crystal,()=>m.curve([[.063,.082,0,.003,p.gem],[-.039,.083,0,.044],
      [-.089,0,0,.046],[-.047,-.084,0,.046],[.047,-.084,0,.02],[.094,-.028,0,.002]],12));
    badge(m,.024,.003,.021,.047,gleam,4);
  });
}
