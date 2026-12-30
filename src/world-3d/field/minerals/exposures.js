import { surface, finish as F } from '../../../preview-3d/surfaces.js';
import { mix } from '../../../preview-3d/carpentry.js';
import { jewel, sheen } from './inclusions.js';
import { tone } from './palette.js';

// The silhouette of the exposed mineral is the part players identify
// from above. Each row gives a position along the seam, its half length,
// width, emergence and rake. The table uses fractions along the same
// geological profile in both versions of a deposit.
const cuts={
  gold_rock:[[.24,.158,.079,.096,-.23],[.63,.223,.126,.177,.21],[.861,.084,.076,.086,-.34]],
  copper_rock:[[.176,.132,.067,.073,.11],[.49,.214,.081,.103,.34],[.786,.163,.094,.166,.19]],
  iron_rock:[[.301,.213,.082,.088,-.31],[.733,.226,.133,.146,.33]],
  mithril_rock:[[.319,.181,.107,.104,-.51],[.539,.144,.107,.229,.09],[.751,.101,.073,.133,.42]],
  adamantite_rock:[[.263,.145,.096,.162,-.39],[.523,.193,.138,.126,.05],[.734,.141,.081,.092,.454]],
  orichalcum_rock:[[.269,.11,.072,.119,.19],[.601,.207,.141,.176,-.44]],
  runite_rock:[[.309,.128,.104,.114,.251],[.634,.142,.134,.223,.119],[.779,.119,.082,.145,-.21]],
  silver_rock:[[.26,.143,.067,.076,-.16],[.51,.216,.091,.098,.291],[.762,.173,.076,.136,-.38]],
  tin_rock:[[.33,.16,.128,.119,-.39],[.568,.149,.104,.137,.154],[.739,.128,.081,.077,.321]],
  coal_rock:[[.208,.173,.108,.077,-.41],[.619,.256,.14,.137,-.271]],
  quartz_rock:[[.224,.146,.09,.124,.294],[.58,.152,.117,.19,.016],[.748,.086,.082,.126,-.213]],
  granite_rock:[[.32,.201,.12,.078,.38],[.717,.244,.126,.098,-.151]],
};

// A weathered six-sided cleavage with a narrow polished arris along one
// edge. Keep the foot buried in the ridge, even at the end of a slope.
function plane(m,p,w,d,h,seed,lod){
  const ring=(rise,scale,shear)=>Array.from({length:6},(_,i)=>{
    const a=.18+i*Math.PI/3;
    const u=Math.sin(a),v=Math.cos(a);
    const chip=(1+.139*Math.cos(1.354*seed+2*i)) * scale;
    return [w*(chip*u+shear),h*(rise+.113*u+.077*v+.072*Math.sin(i*3.43+seed)),d*chip*v];
  });
  const foot=ring(-.71,.94,-.145),belt=ring(.592,1,.024),cap=ring(.926,.767,.097);
  const peak=[.047*w,1.032*h,-.113*d];
  for(let j=0;j<6;j++){
    const k=(j+1)%6;
    const a=foot[j],b=foot[k],c=belt[k],z=belt[j],e=cap[j],f=cap[k];
    m.tri(a,b,c,p[j%2]);m.tri(a,c,z,p[j%2+1]);
    m.tri(z,c,f,p[2]);m.tri(z,f,e,p[j%3?3:4]);
    m.tri(e,f,peak,p[j%3?3:2]);
    if(lod)continue;
    const point=(s,t,rise)=>e.map((v,i)=>v+(f[i]-v)*s+(peak[i]-v)*t+(i===1?rise:0));
    m.tri(point(.138,.07,.002),point(.43,.271,.002),point(.853,.101,.002),p[j%2?4:2]);
    m.tri(point(.083,.025,.003),point(.093,.096,.003),point(.794,.04,.003),p[4]);
    const mid=z.map((v,i)=>(v+c[i]+a[i])*.33333);
    mid[0]*=1.082;mid[2]*=1.06;
    m.tri(z,a,mid,p[j%2?2:1]);m.tri(z,mid,c,p[j%3?2:3]);
  }
}

// Return the actual deposit surface between two teeth of the fault.
function joint(rows,t){
  const k=t*(rows.length-1),j=Math.floor(k),v=k-j;
  const mid=(row,i)=>row[3][i]*.58+row[4][i]*.42;
  return [0,1,2].map(i=>mid(rows[j],i)*(1-v)+mid(rows[j+1],i)*v);
}
export function exposed(m,t,rows,lod){
  const {id,turn,pigment:p}=t;
  if(id==='gem_rock'){
    const gems=[['glass',.208,.106,.161,-.61],['garnet',.55,.152,.309,.17],
      ['pink',.422,.077,.137,-.277],['mint',.775,.104,.193,.615]];
    for(const [hue,u,w,h,rake] of gems){
      const [x,y,z]=joint(rows,u);
      m.group(x,y-.083,z+.039,turn,()=>jewel(m,tone(hue),w,h+.082,turn+u,lod),1,.419,rake);
    }
    return true;
  }
  const forms=cuts[id];
  if(!forms)return false;
  const metal=sheen(id);
  // Orient the long side along the exposed fault.
  for(const [u,w,d,h,rake] of forms){
    const [x,y,z]=joint(rows,u);
    const seed=turn*92+u*17;
    m.group(x,y-.038,z,rake,()=>surface(m,metal,()=>{
      plane(m,p,w,d,h,seed,lod);
      if(!lod)for(const side of [-1,1]){
        const edge=id==='copper_rock'?tone('ocean'):p;
        m.group(w*.387*side,.038*h,d*.919,.217*side,()=>
          plane(m,edge,.277*w,.354*d,.461*h,seed+side,true),1,.38,.419*side);
      }
    }),1,.146,.112+.213*Math.cos(seed));
  }
  return true;
}

// Split the soft front edge into projecting flakes. Carry a few grains
// down from each bright mineral, away from the main seam.
export function talus(m,t,far){
  const {turn,base,pigment,form,id}=t;
  const plain=form==='bank'||form==='strata';
  const n=far?5:13;
  const scatter=form==='prism'?.53:.47;
  for(let i=0;i<n;i++){
    const angle=turn*7+i*2.4,u=Math.sin(angle*4.381);
    const q=scatter+.046*Math.cos(angle*5.92);
    const h=.094+.042*u,d=.126-.038*u;
    const ore=!plain&&i%4===1;
    const p=ore?pigment:base;
    const x=Math.sin(angle)*q,z=Math.cos(angle)*q*.871;
    m.group(x,.051,z,angle+.346*u,()=>{
      const left=[-.89*d,-.044,.151],right=[d,-.037,.122];
      const back=[.021*u,.007,-.112],top=[-.43*d,h,.045],end=[d*.72,h*.61,.024];
      surface(m,ore?sheen(id):F.mineral,()=>{
        m.tri(left,right,end,p[1]);m.tri(left,end,top,p[2]);
        m.tri(top,end,back,p[3]);m.tri(left,top,back,p[1]);m.tri(right,back,end,p[0]);
        if(far)return;
        const highlight=mix(p[4],p[3],.421);
        const v=top.map((a,k)=>a*.83+back[k]*.17+(k===1?.004:0));
        m.tri(top,v,end,highlight);
        const sliver=[.017,-.033,.216];
        m.tri(right,sliver,top,p[1]);m.tri(sliver,left,top,p[2]);
      });
    });
  }
}
