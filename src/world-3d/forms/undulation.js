import {badge,bead} from '../../preview-3d/models/figure.js';
import {vane,vaneTip} from '../creatures/vanes.js';
import {contour,marking,rosette} from '../creatures/contour.js';
import {cheek,dark,iris,pearl,sides,shade} from '../creatures/shapes.js';

// Control centres run from skull to tail tip with the true dorsoventral
// radius at each station. The cross-sections turn with the spine, so a
// diving eel does not narrow at the elbows of its S.
const paths={
  oarfish:[
    [.263,.807,.111,.089],[.066,.763,.063,.111],[-.216,.697,.03,.117],
    [-.425,.544,-.012,.102],[-.387,.391,-.074,.084],[-.162,.326,-.116,.071],
    [.146,.312,-.151,.058],[.351,.239,-.092,.043],[.379,.133,.023,.026],
    [.279,.074,.109,.013],[.031,.084,.144,.002]],
  void_eel:[
    [.236,.791,.142,.133],[-.021,.808,.031,.151],[-.284,.702,-.062,.129],
    [-.362,.537,-.095,.107],[-.253,.416,-.087,.102],[.019,.391,-.062,.096],
    [.223,.349,-.017,.076],[.303,.217,.043,.056],[.176,.107,.137,.042],
    [-.127,.098,.204,.029],[-.359,.167,.226,.017],[-.486,.203,.244,.002]],
  spotted_seahorse:[
    [.051,.817,.14,.083],[-.069,.759,.08,.076],[-.121,.633,.029,.093],
    [-.066,.545,.021,.123],[.063,.413,.041,.129],[.141,.268,.038,.08],
    [.099,.116,.024,.063],[-.064,.08,-.014,.046],[-.249,.128,.032,.037],
    [-.314,.232,.049,.028],[-.228,.289,.079,.022],[-.159,.234,.135,.013],
    [-.213,.183,.15,.003]]
};
// Head swing, width of bow, bend of the neck, tail reach and tip.
const attitudes=[
  [.69,1,0,1,0,0],[.233,.771,.098,1.279,.049,-.079],[.891,1.223,-.053,.747,.121,.172],
  [.512,1.062,-.143,.836,.21,-.181],[1.143,.873,.029,1.158,.245,.118],[.137,1.171,.081,1.197,.138,-.136]
];

function points(p,id,form,pony){
  const path=paths[p.key],n=path.length-1;
  const [turn,width,rise,drag,tip,flare]=attitudes[id];
  const hit=p.hit,t=p.t;
  const keys=path.map(([x,y,z,r],i)=>{
    const q=i/n,thrust=Math.max(0,1-q*2);
    const wave=Math.sin(4.131*t-8.651*q);
    const a=q*q*(3-2*q),lift=rise*thrust;
    const pivot=Math.max(0,(q-.59)/.41);
    const tailSwing=pivot*Math.cos(t*3.51-3.7*pivot);
    const bend=(id===2||id===4?-.126:.072)*tailSwing;
    return [x*(width+(drag-width)*a)+(.033+.036*q)*wave+.064*hit*thrust+flare*a+bend,
      y+lift*.718+.027*Math.cos(t*3.16-q*5.138)+tip*pivot**3*(pony?.179:.303)-.129*hit*thrust,
      z+.346*hit*thrust+.068*a*Math.sin(t*3.44+q*6.7)+.021*wave+.188*tailSwing,
      r*(.953+.047*form.mane)*(pony&&q>.4?1:1+.033*wave)];
  });
  return {keys,turn:turn*(pony?.719:1)-.486*hit};
}

function backbone(m,keys,flat,c,k,belly){
  const num=m.coarse?3:5,count=m.coarse?9:14,grid=[];
  const ink=c=>m.paint?.(c)?.mid??c;
  const colours=[shade(c,.671),c,k,belly].map(ink);
  const n=keys.length-1;
  for(let i=0;i<=n*num;i++){
    const q=Math.min(n-1,Math.floor(i/num)),u=i/num-q;
    const a=keys[Math.max(q-1,0)],b=keys[q],v=keys[q+1],f=keys[Math.min(n,q+2)];
    const row=b.map((value,j)=>value+.5*u*(v[j]-a[j]+u*(2*a[j]-5*value+4*v[j]-f[j]+u*(3*value-a[j]-3*v[j]+f[j]))));
    grid.push(row);
  }
  let prev;
  const frames=[];
  for(let i=0;i<grid.length;i++){
    const [x,y,z,r]=grid[i];
    const a=grid[Math.max(0,i-1)],b=grid[Math.min(grid.length-1,i+1)];
    const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
    const l=Math.hypot(dx,dy)||1,t=Math.hypot(dx,dy,dz)||1;
    const nx=dy/l,ny=-dx/l,vx=-dx*dz/(t*l),vy=-dy*dz/(t*l),vz=l/t;
    const point=(s,g=0)=>{
      const a=Math.cos(s),b=Math.sin(s);
      const u=(r+g)*a,v=(r*flat+g)*b;
      return [x+u*nx+v*vx,y+u*ny+v*vy,z+v*vz];
    };
    frames.push(point);
    const row=[];
    for(let j=0;j<=count;j++){
      const theta=6.283185*j/count,d=Math.cos(theta),e=Math.sin(theta)/flat;
      const scale=1/Math.hypot(d,e);
      const col=colours[d>.862?0:d>.178?1:d>-.551?2:3];
      row.push([...point(theta),(d*nx+e*vx)*scale,(d*ny+e*vy)*scale,e*vz*scale,col]);
      if(prev&&j){
        m.vertex(...prev[j-1]);m.vertex(...row[j-1]);m.vertex(...row[j]);
        m.vertex(...prev[j-1]);m.vertex(...row[j]);m.vertex(...prev[j]);
      }
    }
    prev=row;
  }
  return (u,a,g)=>frames[Math.round(u*(frames.length-1))](a,g);
}

function banners(m,p,at,keys,mode,pigment,trim,fan){
  const e=p.key==='void_eel',count=m.coarse?16:36;
  const rows=[];
  for(let i=0;i<=count;i++){
    const u=i/count,q=.027+u*(e?.589:.735);
    const saw=e?.543+.457*Math.abs(Math.sin((mode+6)*Math.PI*u)):.897+.103*Math.sin(33*u);
    const h=(e?.102:.074)*fan*(1-.516*u)*saw*(.264+.736*Math.sin(Math.PI*u)**.562);
    rows.push([at(q,0,-.008),at(q,.111,h)]);
  }
  const fin=vane(m,rows,pigment,trim,{camber:.017});
  for(let i=1;i<count;i+=e?3:2){
    const u=i/count;
    m.sweep([[...fin(u,.036,.005),.007,trim],[...fin(u,.651,.008),.004,pigment],
      [...fin(u,.971,.004),.001,trim]],4);
  }
  for(const d of sides){
    const j=keys.length;
    const [x,y,z]=keys[j-2];
    const tail=keys.at(-1).slice(0,3);
    const len=(e?.191:.118)*fan;
    const end=[tail[0]-len,tail[1]+d*(e?.084:.04)+.036,tail[2]+d*.034];
    vaneTip(m,[x,y,z],[tail[0],tail[1]+.049*d,tail[2]],end,[.013,.052,.007],pigment,trim);
    const n=m.coarse?8:19;
    const line=[];
    for(let i=0;i<n;i++){
      const u=.083+.753*i/n;
      line.push([...at(u,1.404*d,.004),.007-.004*u,e?0xb489ff:pearl]);
      if(e&&i%4===0)badge(m,...at(u,1.794*d,.004),.036*(1-.26*u),pearl,4);
      if(!e&&i%2===0)bead(m,...at(u,1.822*d,.002),.01,0x366188);
    }
    m.sweep(line,5);
  }
}
function seahorse(m,p,at,mode,c,k){
  // A single gossamer dorsal fan anchored to the raised bony rings.
  const n=m.coarse?9:23,rows=[];
  for(let i=0;i<=n;i++){
    const u=i/n,q=.136+.278*u;
    const a=at(q,0,-.016),b=at(q,0,(.151+.019*mode)*Math.sin(Math.PI*u)**.67);
    b[2]+=.063*Math.sin(8.9*p.t+u*8.367);
    rows.push([a,b]);
  }
  const sample=vane(m,rows,0xffb638,k,{camber:.032});
  for(let i=1;i<9;i++)m.sweep([[...sample(i/9,0,.006),.006,c],
    [...sample(i/9,.931,.009),.003,k]],4);
  for(let i=1;i<=12;i++){
    const u=.068+i*.047;
    const ring=[];
    for(let j=0;j<=12;j++)ring.push([...at(u,j*.523598,.003),.007,j<4?0xcf660e:k]);
    m.sweep(ring,4);
    for(const d of sides){
      if(i<10){
        const tip=(mode===2||mode===5?.101:.047)+.013*Math.sin(i*4);
        m.sweep([[...at(u,.432*d,-.018),.032,c],[...at(u,.481*d,tip),.002,k]],6,true);
      }
      bead(m,...at(u-.019,d*1.146,.004),i<9?.021:.014,0x7d371e);
    }
  }
}

function gillFins(m,p,mode,at,rim,k){
  const eel=p.key==='void_eel',pony=p.key==='spotted_seahorse';
  const [len,up,n]=[
    [.173,-.132,3],[.263,.086,4],[.294,-.154,6],[.21,.172,3],[.249,-.096,5],[.327,.14,4]
  ][mode];
  for(const d of sides){
    const root=at(pony?.204:.103,1.34*d,-.023);
    const [x,y,z]=root;
    const size=pony?.597:1;
    const web=[];
    for(let i=0;i<n;i++){
      const f=i/(n-1),t=f-.5;
      const flick=.038*Math.sin(7.97*p.t+i*.774);
      const fall=1-1.266*t*t;
      const tip=[x+(-len*fall+.131*t)*size,y+(up+t*.228)*size,z+d*(len*fall+flick)];
      const elbow=[x-(len*.384-.026*f)*size,y+(up*.617+t*.159)*size,z+d*.116];
      if(!eel&&mode>0&&mode%2===0)tip[1]-=.062*f*f;
      if(!pony||i%2===0){
        vaneTip(m,root,elbow,tip,[.009,.028,.008*d],rim,k,[.92,.12,.131]);
      }
      web.push([[x-.014*t,y+.033*t,z],tip]);
    }
    vane(m,web,eel?0x9d43d2:pony?0xf5c059:0xf36c67,k,{axis:[.712,.387,.241],camber:.021});
  }
}
function face(m,p,eel,pony,c,k,rim,mode,form){
  const open=(eel?.153:.037)+.287*p.hit,chin=pony?0xffefae:eel?0xa87cc5:0xeefbff;
  const skin=contour(m,[[-.151,0,0,0],[-.089,.11,-.071,.088],
    [-.009,.14,-.104,.141],[.072,.152,-.11,.124],[.143,.125,-.082,.098],
    [.197,.079,-.06,.054],[.225,0,-.019,-.019]],c,{n:16,belly:chin,bib:-.371});
  for(const d of sides){
    const [x,y,z]=skin(.093,1.243*d);
    m.group(x,y,z,.533*d,()=>{
      m.ellipsoid(0,0,0,.055,.058,.022,dark,10,5);
      iris(m,0,.002,.012,.044,eel?0xd6427e:0x773712,pearl,1.07);
      if(!eel)cheek(m,.017*d,-.068,-.006,.032);
    });
    if(pony){
      for(let i=0;i<3;i++)rosette(m,skin,-.073+i*.066,d*.721,.018,.148,rim);
      continue;
    }
    if(eel)marking(m,skin,[[-.043,d*1.116,.004],[.029,d*.714,.019],
      [.093,d*.784,.021],[.127,d*1.09,.004]],0x2f175d);
    const n=eel?4:2+Number(form.stage==='ancient');
    for(let i=0;i<n;i++){
      const x=(.057+i*.012)*d;
      const h=eel?.193+.029*i:.341+.015*mode;
      const end=[x*(eel?1.587:1.192),h-.053*i,-(.283+.046*i)*form.reach];
      if(eel){
        const reach=end[2];
        const frill=[];
        for(let j=0;j<=7;j++){
          const t=j/7,dy=.054*Math.sin(Math.PI*t)**.733;
          const y=.073-.017*i+(.103-.057*i)*t+.071*Math.sin(2.79*t);
          const h=x*(1+.609*t),z=reach*t+.033*(1-t);
          frill.push([[h-.021*d,y-dy,z],[h+.021*d,y+dy,z]]);
        }
        vane(m,frill,i%2?0xa152ef:rim,0x4e2998,{axis:[d,0,0],camber:.027});
      }else{
        const hairs=[];
        for(let q=0;q<=9;q++){
          const t=q/9;
          hairs.push([x*(1+.193*t+.479*Math.sin(3.142*t)),
            .093*(1-t)+end[1]*t+.054*Math.sin(t*3.142),.027*(1-t)+end[2]*t*t,
            .018-.013*t,rim]);
        }
        m.sweep(hairs,7);
        vaneTip(m,[end[0],end[1]+.018,end[2]+.064],end,[end[0],end[1]-.081,end[2]-.031],
          [.017,.008,0],rim,0xa82c42);
      }
    }
    if(eel)for(let i=0;i<4;i++){
      const z=.087+i*.036,x=d*(.129-.019*i);
      m.sweep([[x,-.028,z,.019,pearl],[x*.939,-.101+.019*i,z+.013,.002,k]],7,true);
    }
  }
  if(eel){
    const n=mode===5?9:mode===1?3:5;
    const edge=.159+.029*mode;
    for(let i=0;i<n;i++){
      const u=i/(n-1),x=(u-.5)*.179;
      const h=edge+.09*Math.sin(u*Math.PI);
      vaneTip(m,[x,.086,-.009],[x,h,-.17],[x*1.997,h-.027,-.419+.032*mode],
        [.04,.009,.017],i%2?rim:0x973acc,0x3f1667);
    }
  }
  if(pony){
    const n=3+mode;
    for(let j=0;j<n;j++){
      const a=j/n*6.283;
      const x=.063*Math.sin(a),z=.068*Math.cos(a);
      const top=.147+.082*form.mane+.044*Math.sin(a*2+1.356);
      m.curve([[x,.067,z,.031,c],[x*1.576,.161,z-.05,.033,c],
        [x*1.687,top,z-.086,.019,k]],6);
      bead(m,x*1.687,top,z-.086,.022,goldTone);
    }
    m.sweep([[0,.006,.113,.061,c],[0,-.01,.228,.043,c],[0,-.048,.33,.037,k],
      [0,-.046,.349,.053,rim],[0,-.046,.366,.048,c],[0,-.046,.367,.032,dark],[0,-.046,.368,.002,dark]],10,true);
  }else{
    m.group(0,-.047,.051,0,()=>{
      contour(m,[[-.123,0,0,0],[-.056,.122,-.068,-.02],[.066,.119,-.064,-.005],
        [.132,.088,-.037,.003],[.169,0,.021,.021]],chin,{n:10,back:eel?0xba367f:0x983353});
    },1,open);
    if(eel)m.ellipsoid(0,-.051,.131,.105,.036,.056,dark,12,6);
    else m.curve([[-.066,-.009,.198,.003,dark],[0,-.038,.219,.009,dark],[.066,-.009,.199,.003,dark]],7);
  }
}
const goldTone=0xffcb54;
export function ribbon(m,p){
  const form=p.form||{reach:1,fan:1,mane:1};
  const mode=(form.stage==='elder'?1:form.stage==='ancient'?2:0)+(form.habitat?3:0);
  const eel=p.key==='void_eel',pony=p.key==='spotted_seahorse';
  const c=pony?0xf4aa24:eel?0x623394:0x98b3d8;
  const k=shade(c,1.265),rim=pony?0xb84d18:eel?0xac41e6:0xd33448;
  const {keys,turn}=points(p,mode,form,pony);
  const at=backbone(m,keys,pony?.759:eel?.961:.622,c,k,pony?0xffe9aa:eel?0x9d73ee:0xc0efff);
  if(pony)seahorse(m,p,at,mode,c,k);
  else banners(m,p,at,keys,mode,rim,eel?0x56209a:0xaf2e40,form.fan);
  gillFins(m,p,mode,at,rim,k);
  const [x,y,z]=keys[0];
  m.group(x,y,z,turn,()=>face(m,p,eel,pony,c,k,rim,mode,form),1,-.064+.179*p.hit,.113*Math.sin(p.t*3.41));
}
