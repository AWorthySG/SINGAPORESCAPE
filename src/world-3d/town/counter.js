// The familiar faces a new player meets around Kampong Glam. These coats
// follow the round mascot body, even where the front opens into a V.
import {bead,brass,gleam,gold,ink,pearl,sides,tau} from '../../preview-3d/models/figure.js';
import {sheet,piping,tint} from '../../preview-3d/modelling.js';
import {finish,surface} from '../../preview-3d/surfaces.js';
import {leaves} from '../../preview-3d/models/headwear.js';

const red=0xd32b2f,green=0x486322,leaf=0x789735,cream=0xffe3a8;
function vest(m){
  const velvet=0x552634,satin=0x93422d;
  const fabric=(a,v,z=0)=>{
    const f=Math.max(0,Math.cos(a));
    const slit=.09*Math.max(0,1-4.4*Math.sqrt(2-2*Math.cos(a)));
    const y=.28+slit+v*(.517-.124*f**7-slit);
    const r=.318+.141*v+.054*Math.sin(v*Math.PI)+z;
    return [r*Math.sin(a),y,r*.935*Math.cos(a)];
  };
  sheet(m,(u,v)=>fabric(tau*u,v),m.coarse?24:56,10,(u,v)=>tint(velvet,.837+.284*v+.066*Math.sin(7*tau*u)));
  for(const j of [0,1])piping(m,t=>fabric(tau*t,j),48,.011,j?satin:ink);
  // A separate linen collar and a full brocade back. Pinstripes and
  // golden darts follow the existing wearer's panels and waist strap.
  const collar=(u,v)=>{
    const a=u*tau;
    const [x,y,z]=fabric(a,1,.017-.034*v);
    return [x,y+.059*v-.017*Math.sin(a*2),z];
  };
  sheet(m,collar,m.coarse?19:36,3,(u,v)=>v===0?brass:pearl);
  for(const d of sides){
    const waist=(t,k)=>fabric(Math.PI+d*(.93-.74*t+.083*k),.055+.83*t,.006);
    sheet(m,waist,9,2,(_,u)=>u===0?brass:satin,d<0);
    const lapel=(u,v)=>{
      const a=d*(.024+.846*u);
      return fabric(a,1-v*(.234+.141*Math.sin(3.14*u)),.018+.018*Math.sin(Math.PI*v));
    };
    sheet(m,lapel,12,6,(u,v)=>tint(satin,.835+.212*v),d>0);
    piping(m,t=>lapel(t,1),13,.01,brass);
    const pocket=(u,v)=>fabric(d*(.344+.615*u),.344+.079*u+.064*v,.019);
    sheet(m,pocket,7,3,satin,d<0);
    piping(m,t=>pocket(t,.886),9,.007,ink);
    piping(m,t=>fabric(.023*d,t,.012),12,.006,tint(velvet,1.67),5);
    // Fold a butterfly bow from a strip pinched at its centre.
    const wing=(u,v)=>{
      const x=.019+.177*u+.011*Math.sin(6.283*v);
      const y=.713+.026*u+(.039+.052*u)*Math.cos(tau*v-.119);
      return [x*d,y,.452+.03*Math.sin(Math.PI*u)+(.03+.017*u)*Math.sin(tau*v)];
    };
    sheet(m,wing,9,16,(u,v)=>tint(red,.783+.23*u+.184*Math.cos(12.566*v)),d>0);
    piping(m,t=>wing(.989,t),14,.009,0xaf1931);
    piping(m,t=>wing(.047+.847*t,.221+.045*t),11,t=>.011*(1-t),0xff6f48);
    m.group(.191*d,.738,.444,0,()=>m.ellipsoid(0,0,0,.008,.09,.039,0x8f1728,12,7),1,-.044,-d*.086);
  }
  m.block(0,.72,.492,.093,.116,.083,0xc42734,.032);
  piping(m,t=>[.019*Math.sin(t*2.9),.673+.094*t,.536],9,.006,0xeb5631);
  const strap=(u,v)=>fabric(Math.PI+(u-.5)*3.007,.32+.122*v+.061*Math.cos(u*tau),.018);
  sheet(m,strap,19,3,(u,v)=>tint(satin,.774+.294*v));
  for(const k of [0,1])piping(m,t=>strap(t,k),18,.007,0x35202a,5);
  surface(m,finish.metal,()=>{
    m.group(...strap(.5,.489),Math.PI,()=>{
      m.block(0,0,0,.093,.067,.016,brass,.006);
      m.box(0,0,.01,.071,.044,.009,velvet);
      m.rod(0,-.025,.019,0,.026,.019,.007,gold,6);
    });
    // The safe keys sit under the waist adjuster on their own rings.
    m.group(...strap(.413,.387),Math.PI-.25,()=>{
      piping(m,t=>[.043*Math.sin(t*tau),-.032+.044*Math.cos(t*tau),.041],11,.011,gold,5);
      for(const d of sides)m.group(d*.026,-.064,.046,0,()=>{
        piping(m,t=>[.023*Math.sin(t*tau),.024*Math.cos(t*tau),0],8,.009,brass,4);
        m.rod(0,-.019,0,0,-.127,0,.013,gold,6);
        for(const y of [-.091,-.117])m.block(.021*d,y,0,.053,.019,.023,gleam,.003);
      },d<0?.794:1,-.295,d*.486);
    });
    // A fob chain drapes between the top button and the welt pocket.
    // Trace the actual vest surface so the chain stays on the velvet.
    const chain=t=>fabric(.011+.706*t,.646-.185*t-.129*Math.sin(Math.PI*t),.037);
    piping(m,chain,m.coarse?7:17,.0085,brass,5);
    if(!m.coarse)for(let j=1;j<=13;j++)bead(m,...chain(j/14),.0095,j%2?gold:gleam);
    m.group(...chain(1),.704,()=>{
      m.rod(0,0,0,0,0,.009,.027,brass,10);
      bead(m,0,0,.014,.016,gold);
    });
    for(const v of [.32,.645])m.group(...fabric(0,v,.02),0,()=>{
      m.rod(0,0,0,0,0,.019,.046,brass,14);
      m.ellipsoid(0,.002,.018,.039,.041,.021,gold,12,7);
      bead(m,-.009,.021,.033,.009,gleam);
    });
  });
}
function fieldKit(m) {
  m.lathe([[.722,.431,.414,green],[.77,.486,.445,leaf],[.808,.46,.423,green],[.843,.433,.403]],18,true,true);
  for(const d of sides){
    m.rod(.254*d,.743,.382,.124*d,.515,.44,.021,ink,6);
    m.ellipsoid(.273*d,.339,.111,.136,.123,.223,green,9,4);
    m.ellipsoid(.279*d,.337,.29,.086,.058,.049,leaf,7,4);
  }
  bead(m,0,.752,.448,.067,leaf);
  leaves(m,-.015,.733,.504,.395);
}

export function fit(m,s) {
  if(s.id!=='banker')return false;
  vest(m);
  return true;
}
export function finishing(m,s) {
  if(s.id==='rq_ranger_siti'||s.id==='rq_ranger_boon')fieldKit(m);
}
export function brassKey(m) {
  // Rounded quatrefoil ring, thumb stop and two stepped teeth.
  m.rod(0,-.162,0,0,.161,0,.032,brass,10);
  m.rod(0,-.162,.013,0,.161,.013,.025,gold,9);
  for(const d of sides){
    m.block(.028,-.116+.031*d,.011,d===1?.106:.134,.041,.052,gold,.009);
  }
  const points=Array.from({length:33},(_,i)=>{
    const a=i*Math.PI/16,r=.092+.024*Math.cos(a*4);
    return [r*Math.sin(a),.226+r*Math.cos(a),.01,.029,gold];
  });
  m.sweep(points,8);
  for(const v of [.098,-.083])m.frustum(0,v,.008,.049,.048,.027,gleam,8);
  bead(m,-.079,.238,.032,.016,gleam);
}
export function foldedTowel(m){
  m.curve([[-.064,-.16,.048,.058,cream],[-.066,-.028,.062,.065,0xfff9ee],
    [-.043,.084,.041,.078,cream],[.026,.101,-.018,.066,pearl],[.082,-.093,-.053,.046,cream]],9);
  m.ellipsoid(-.064,-.154,.057,.059,.023,.058,pearl,8,4);
  // Woven borders follow the slight twist of the loose end.
  for(const y of [-.127,-.097]){
    const z=.048+.106*(y+.16);
    m.lathe([[y-.009,.062,.062,0x833231,z,0,-.065],[y-.005,.063,.063,red,z,0,-.065],
      [y+.006,.064,.064,0xe95b49,z+.001,0,-.065],[y+.009,.061,.061,cream,z+.001,0,-.065]],12,true);
  }
}
