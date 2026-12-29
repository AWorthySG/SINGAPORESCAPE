import {sides,cream,teal,gold,red,gleam,shade,brass,gem,bead} from './forms.js';
import {vane,vaneTip} from '../creatures/vanes.js';
import {contour} from '../creatures/contour.js';

// Each local bird has its own shoulder set and outer-primary curve.
// pitch of wing, root sweep, number of primaries, leading and trailing
// angles, length of leading and trailing feathers, mid-wing roundness.
const profiles={
  the_garuda:          [.324,.295,9,.38,2.09,1.337,.687,.118],
  celestial_garuda:   [-.139,.094,10,1.079,2.666,1.51,.51,.031],
  sea_eagle_sovereign:[-.093,.362,8,.713,2.59,1.121,.531,.128],
  great_argus_monarch:[.116,.911,6,1.392,2.783,1.251,.647,.313],
  fenghuang:          [.288,.293,9,.281,2.163,1.215,.604,.22],
  jago_rooster_king:  [.092,.564,7,1.416,2.683,.859,.789,.419],
  kenyalang_ubin:     [-.341,.678,8,1.161,2.934,1.181,.639,.175],
  gagak_hawker_boss:  [.092,.467,7,.991,2.456,1.186,.59,.267],
  monsoon_kite:       [-.176,.464,7,.753,2.614,1.54,.476,-.077],
};
export function pinion(p){
  return p.form?.lair?profiles[p.key]:undefined;
}

function sickles(m,p){
  const {beat,drive}=p;
  for(let i=-3;i<=3;i++){
    const l=Math.abs(i),d=Math.sign(i)||1;
    const rows=[],n=m.coarse?12:23;
    for(let j=0;j<=n;j++){
      const u=j/n,v=Math.sin(Math.PI*u);
      // Two tall primaries clear the head in front view. The rachis
      // bends back on itself as it drops and flexes late in a lunge.
      const length=l===1?.929:l===0?.793:l===2?.725:.544;
      const tip=u*Math.sin(p.t*4.17-3*u-.244*l);
      const x=i*(.022+.158*u)+(l?d*(.032+.054*l)*v:0);
      const h=.435+length*v+.217*u-.311*u*u;
      const z=-.122-(1.563-.099*l)*u+.621*u**3+.154*drive*v+.041*tip;
      const y=h+.047*beat*u+.071*tip+.057*drive*v,r=.003+.081*v**.71;
      rows.push(sides.map(s=>[x+s*r,y+s*r*d*(.521-.722*u),z+s*r*.429*d]));
    }
    const at=vane(m,rows,l===1?0x12838a:l===3?0x55bda3:0x204c71,0x142f52,
      {vein:0x89ddae,camber:.037,axis:[0,1,0]});
    if(!m.coarse)for(const side of sides)for(let j=0;j<5;j++){
      const a=.234+.109*j;
      m.sweep([[...at(a,.5,.003),.005,0x118989],[...at(a+.061,.5+.315*side,.003),.006,0x73d7b9],
        [...at(a+.109,.5+.513*side,.003),.001,teal]],4,true);
    }
    if(!m.coarse)m.sweep(Array.from({length:n},(_,j)=>{
      const u=j/n;
      return [...at(u,.5,.004),.008-.006*u,gold];
    }),5,true);
  }
}
function streamer(m,p,d,i,fire){
  const off=p.t*3.619-.731*i;
  const tint=fire?[0xc33836,0xff812d,0x3694ad][i]:[0x3bd4c3,0x165397][i];
  const w=fire?.083:.06,n=m.coarse?6:10;
  const rows=[];
  for(let j=0;j<=n;j++){
    const u=j/n,v=Math.sin(Math.PI*u),r=.005+w*v;
    const x=d*(u*(.322+i*.233)+v*(.233-.119*i)+.069*u*Math.cos(u*7+off));
    const y=.442+.162*Math.sin(off-4*u)*u-(fire?.194:.293)*v+u*(i===0?.371:-.027);
    const z=-.167-u*(1.023-.241*i)+.227*u*v*p.drive;
    rows.push(sides.map(s=>[x+s*r*.632,y+s*r,z+s*r*.315]));
  }
  const at=vane(m,rows,tint,shade(tint,.632),{camber:.02,vein:fire?gold:cream});
  if(fire){
    const [x,y,z]=at(.764,.5,.017);
    m.ellipsoid(x,y,z,.054,.071,.029,gold,8,5);
    m.ellipsoid(x,y,z+.025,.032,.044,.017,teal,8,5);
  }
}
export function districtTail(m,p){
  const key=p.key;
  if(key==='jago_rooster_king')return sickles(m,p);
  if(key==='the_garuda'){
    // A forked train sweeps back with the feet when the talons come up.
    for(const d of sides)for(let j=0;j<4;j++){
      const x=d*(.132+j*.117),y=.127+.097*j+.071*p.beat+.156*p.drive;
      const l=.613+.128*Math.min(j,2)-.113*(j===3);
      const tip=[x,y,-l];
      const bend=[x*.581,.378+.024*j,-.492];
      vaneTip(m,[.066*d,.364,-.178],bend,tip,[.114,.009*d,.021*d],j%2?0xd83524:cream,brass,[0,1,0]);
      const at=t=>tip.map((v,k)=>bend[k]*(1-t)+t*v);
      vaneTip(m,at(.431),at(.81),[x*1.062,y-.025,-l-.041],[.051,.003*d,.017*d],gold,gleam,[0,1,0]);
    }
    return;
  }
  if(key==='fenghuang'||key==='monsoon_kite'){
    const fire=key==='fenghuang';
    for(const d of sides)for(let i=0;i<(fire?3:2);i++)streamer(m,p,d,i,fire);
    return;
  }
  const deck=key==='gagak_hawker_boss',high=key==='celestial_garuda';
  const n=deck?3:high?4:2;
  for(let i=-n;i<=n;i++){
    const d=i/n,f=Math.abs(d);
    const l=key==='kenyalang_ubin'?.857:deck?.627:high?.991:.694;
    const y=.328+.066*p.beat+(deck?.261+.151*d:high?-.209+.267*f:.124-.266*f);
    const x=d*(deck?.379:high?.662:.467);
    const end=[x,y,-l*(1-.33*f)];
    const bend=[x*.54,y*.471+.211,-l*.637];
    const c=i%2?p.c:p.k;
    vaneTip(m,[.037*d,.364,-.178],bend,end,[.128,-.023*d,.039*d],c,shade(c,.67),[0,1,0]);
    if(high||deck)bead(m,x*.766,bend[1]*.5+y*.5,bend[2]*.5+end[2]*.5,.033,i%2?gold:cream);
  }
}
export function ridge(m){
  // The high front rim of a carved hornbill casque tapers into the bill.
  contour(m,[[-.124,0,.173,.173],[-.067,.088,.124,.298],
    [.049,.11,.087,.337],[.18,.099,.092,.386],[.283,.081,.105,.409],
    [.367,.054,.098,.34],[.393,0,.193,.193]],gold,
    {n:14,belly:brass,back:red});
  for(const d of sides){
    m.curve([[.078*d,.156,-.019,.018,brass],[.115*d,.256,.065,.024,0xf36917],
      [.093*d,.309,.21,.021,red],[.077*d,.326,.32,.002,cream]],8);
    m.group(.102*d,.226,.113,d*1.55,()=>gem(m,0,0,0,.064,teal));
  }
}
export function catchFish(m,t){
  const flick=.058*Math.sin(9.9*t);
  contour(m,[[-.301,0,flick,flick],[-.221,.029,-.024+flick*.52,.027+flick*.52],[-.095,.051,-.097,.093],
    [.012,.069,-.109,.102],[.139,.076,-.089,.093],[.237,.052,-.051,.05],
    [.273,0,.002,.002]],0x50bbc8,{n:13,belly:cream,back:0x155478});
  for(const d of sides){
    vaneTip(m,[0,flick*.37,-.192],[0,.043*d+flick,-.288],[0,.151*d+flick*1.63,-.393],
      [.018,.05,.01],teal,0x1a597e,[1,0,0]);
    m.ellipsoid(d*.068,.026,.169,.016,.027,.024,0x34213b,9,5);
    bead(m,.083*d,.039,.179,.008,gleam);
  }
}
