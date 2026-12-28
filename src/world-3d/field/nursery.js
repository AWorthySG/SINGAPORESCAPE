import { blade,leaflet } from '../../preview-3d/botany.js';
import { sheath } from '../../preview-3d/models/groves/newGrowth.js';
import { mix } from '../../preview-3d/carpentry.js';
import { finish as F,surface } from '../../preview-3d/surfaces.js';
import { pebble } from '../../preview-3d/strata.js';
import { tau,sides,bed,jade,rosette } from './details.js';

// Cultivated plots have cut timber edges. The mixed gardens and wild
// plants are rooted in little hummocks that follow the shape of the patch.
export function earth(m,box,id,stage,weathered,seed,lod) {
  const flood=/paddy|lotus|taro/.test(id),wild=/verge|bank|patch|bintan|port_|hollow/.test(id);
  const soil=wild?0x554026:0x72432c,green=wild?0x41611d:0x76912c;
  if(box)bed(m,1.064,1.009,0xc47432,soil);
  else{
    surface(m,F.earth,()=>m.lathe([[.008,.476,.405,0x372321],[.041,.518,.452,0x48291e],
      [.095,.477,.411,flood?0x3f5349:soil],[.133,.384,.337,wild?green:0x8f5336],
      [.156,0,0,wild?0x39421d:soil]],lod?10:18,true,true));
    if(flood)surface(m,F.pool,()=>m.ellipsoid(0,.124,0,.433,.037,.37,0x53a79a,14,5));
    for(let i=0,n=lod?8:wild?13:17;i<n;i++){
      const a=tau*i/n+.096*seed,q=Math.sin(a*8.266+seed),r=(wild?.079:.101)*(1+.18*q);
      const x=(.443+.023*q)*Math.sin(a),z=(.389+.016*q)*Math.cos(a);
      const stone=wild?(i%2?0xa69472:0x917761):i%3===0?0xffbc77:0xbb8052;
      pebble(m,x,.006,z,r,.105+.025*q,r*.857,stone,i+.179*seed);
      if(!lod&&i%3===0)rosette(m,x*.899,.101,z*.85,.125,green,4,.618);
    }
  }
  if(box||stage<2){
    surface(m,F.earth,()=>{
      for(let i=-1;i<=1;i++){
        const soil=weathered?0x666337:i===0?0x955332:0x85472d;
        m.ellipsoid(i*.246,.138,.011,.12,.048,box?.398:.27,soil,9,4);
        if(stage===1)rosette(m,i*.246,.183,i%2*.152,.156,jade,4,.79);
      }
    });
  }
  if(lod||flood&&stage>=2)return;
  for(let j=0;j<(box?28:13);j++){
    const a=j*2.39996+.002*seed,b=Math.sin(a*3.41),r=.024+.009*b;
    const x=box?Math.sin(a)*.383:Math.sin(a)*.357,z=Math.cos(a*3.29)*(box?.359:.259);
    m.ellipsoid(x,box?.154:.124,z,r*1.351,r,r,b<-.54?0xe4a466:b<.217?0x59342b:0x935737,5,3);
  }
}

// A curved panicle, with several tiers of drooping spikelets around
// each joint. The ripe grain changes colour while the culm stays green.
export function panicle(m,h,r,c,green,lod) {
  const yellow=mix(c,0xffea83,.4),dark=mix(c,0x55282a,.256);
  const point=t=>[r*t,h+.109*Math.sin(Math.PI*t)-.173*t*t,.076*r*Math.sin(4*t)];
  const row=[[.017,0,0,.014,green],[.013,h*.6,0,.011,green]];
  for(let i=0,n=lod?5:8;i<=n;i++){
    const t=i/n,[x,y,z]=point(t),w=(1.05-.301*t)*(lod?.031:.022);
    row.push([x,y,z,.009-.005*t,i>1?yellow:green]);
    if(!i)continue;
    for(const d of lod?[1]:sides){
      const a=.369+t*.896+.109*d;
      m.group(x,y,z,Math.PI*.5+.52*d,()=>{
        m.lathe([[-.117,0,0,dark],[-.089,w*.941,w,c],[-.044,w,w,yellow],[-.012,.011,.008,c],[0,0,0,dark]],lod?4:5,true,true);
        if(!lod&&i%2)leaflet(m,[0,-.08,0],[.009,-.107,.017],[.021,-.141,.031],[1,0,0],.008,yellow,c);
      },1,-a*.74);
    }
  }
  m.sweep(row,5,true);
}

export function pandanus(m,p,lod,ripe){
  for(let i=0,n=lod?11:23;i<n;i++) {
    const a=i*2.399+.181,j=i%4,h=j===0?.792:j===1?.565:j===2?.299:.219;
    m.group(.033*Math.sin(a),0,.033*Math.cos(a),a,()=>{
      blade(m,.061+.019*(i%2),.223+.069*j,.142+j*.125,h*(.816+.147*Math.cos(a*3)),
        i%2?0x256732:0x488a2d,i%2?0x8bbe32:0xb6d731,.052*Math.sin(a*4),6,true);
    });
  }
  if(!ripe)return;
  for(const d of sides) {
    const h=d===1?.568:.386;
    m.curve([[0,.012,0,.026,jade],[.173*d,h*.562,.059,.022,0x578b24],
      [.268*d,h,.113,.013,0x829724]],6);
    m.group(.268*d,h,.113,0,()=>{
      m.ellipsoid(0,0,0,.122,.143,.118,0xa63717,11,7);
      // The segments are fused at the base, with yellow-orange tops.
      for(let j=0;j<4;j++){
        const n=j===0||j===3?6:9,r=j===0||j===3?.068:.101;
        for(let i=0;i<n;i++){
          const a=tau*i/n+.129*j;
          m.ellipsoid(r*Math.sin(a),j*.067-.097,r*Math.cos(a),.046,.052,.046,
            j===0?0xd94d1d:i%3?p.c:0xffac38,lod?4:6,4);
        }
      }
      rosette(m,0,.112,0,.099,0x4c982e,4,1.108);
    },d>0?1:.869,.087,-.201*d);
  }
}

function companion(m,k,lod){
  if(k==='rice'){
    for(let i=-1;i<=1;i++)m.group(.114*i,0,0,.979*i,()=>{
      blade(m,.038,.093,.093,.277,0x41871e,0xb4ce38,.063*i,4);
      if(!lod||!i)panicle(m,.225-.039*i,.171,0xe3931f,0x6b9512,lod);
    },.812);
  }else if(k==='cane'){
    for(let i=-1;i<=1;i++)m.group(i*.069,0,-.012*i,0,()=>{
      const h=.174-.019*i;
      if(!lod){
        const culm=[0x5b2b17,0x6a8021,0x909628,0xb4a837];
        for(let j=0;j<4;j++)m.group(0,h*j,0,2.35*j+i,()=>{
          surface(m,F.cane,()=>m.lathe([[0,.028,.028,0x7a3d22],[.012,.032,.032,0xbf823c],
            [.019,.033,.033,culm[3]],[h*.446,.028,.028,culm[2]],[h-.024,.031,.031,0x8d831e],
            [h-.008,.032,.032,0x743422],[h,.029,.029,0x743422]],9,true,true));
          sheath(m,.031,.088,culm,j<2);
        });
        for(let k=0;k<6;k++)m.group(0,h*3.861,0,k*2.4+.76*i,()=>{
          blade(m,.021,.091,.168-.053*(k%3),-.09+.039*k,0x437b1c,0xa5c430,.033,6,true);
        });
        return;
      }
      for(let j=0;j<4;j++){
        m.frustum(0,h*j+h*.5,0,.031,.027,h,0xbbad33,8);
        m.frustum(0,h*(j+1),0,.035,.034,.017,0x8c4338,8);
      }
      rosette(m,0,h*4,0,.164,0x84af2d,5,.311,.124);
    },1,-.022,-.123-i*.112);
  }else if(k==='tapioca'){
    m.rod(0,0,0,.012,.257,0,.019,0x80992b,6);
    rosette(m,.015,.258,0,.155,0x62a122,7,-.076,.194);
    for(let j=-1;j<=1;j++)m.group(0,0,0,j*1.109,()=>{
      m.sweep([[.018,.099,0,.023,0x8e532f],[0,.051,.036,.05,0xc8833a],
        [-.011,.038,.129,.038,0xcd8044],[0,0,.19,.01,0xffb576]],7,true);
    });
  }else if(k==='pumpkin'){
    for(let j=0;j<8;j++){
      const a=j*Math.PI/4;
      m.ellipsoid(.069*Math.sin(a),.096,.069*Math.cos(a),.068,.098,.064,j%2?0xed7d19:0xf79a1c,7,4);
    }
    m.curve([[0,.184,0,.018,0x488133],[.013,.219,.013,.016],[.061,.244,0,.009]],5);
  }else if(k==='pandan'||k==='taro')rosette(m,0,0,0,.237,0x54a122,8,k==='pandan'?1.119:.711,k==='pandan'?.156:.472);
}
export function underplant(m,id,lod){
  const kind=id.endsWith('coffee_garden')?'cane':id.endsWith('cacao_garden')?'tapioca':
    id.endsWith('coconut_garden')?'rice':id.endsWith('nutmeg_garden')?'pumpkin':
    id==='vanilla_garden'?'taro':id.endsWith('palm_garden')&&!id.includes('sago')?'pandan':'';
  if(!kind)return;
  if(kind==='cane')return m.group(.309,.122,-.019,.22,()=>companion(m,kind,lod));
  for(const d of sides) {
    if(d<0&&kind==='pumpkin')continue;
    m.group(.217*d,.116,.211,.38*d,()=>companion(m,kind,lod));
  }
}
