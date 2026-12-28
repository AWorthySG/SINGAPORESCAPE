import {Mesh} from '../../preview-3d/mesh.js';
import {hasCatchModel,catchModel,catchPigment} from '../../preview-3d/models/catches.js';
import {COOKING} from '../../data/cooking.js';
import {plate,mat,herbs,lime,dip,chilli,cucumber,bead,pea,toast,celadon,blue,red,
  sambal,soy,calamansi,orange,gold,porcelain} from './table.js';
import {shade,seedOf} from '../items/materials.js';

const byResult=new Map(Object.entries(COOKING).filter(([raw])=>hasCatchModel(raw)).map(([raw,row])=>[row.result,raw]));
export const grilled=id=>byResult.has(id)||id==='burnt_fish';

function glaze(source,style) {
  const mesh=new Mesh();
  const flat=/ray|lobster|squid|crab/.test(source);
  mesh.group(0,0,0,Math.PI*.5,()=>catchModel(mesh,source,.141,false),1,0,flat?0:-Math.PI*.5);
  const a=mesh.modelView;
  let minX=Infinity,minY=Infinity,minZ=Infinity,maxX=-Infinity,maxZ=-Infinity;
  for(let j=0;j<a.length;j+=9){
    minX=Math.min(minX,a[j]);maxX=Math.max(maxX,a[j]);
    minY=Math.min(minY,a[j+1]);
    minZ=Math.min(minZ,a[j+2]);maxZ=Math.max(maxZ,a[j+2]);
  }
  const mx=(maxX+minX)/2,mz=(maxZ+minZ)/2;
  const factor=1.157/Math.max(maxX-minX,maxZ-minZ);
  // Bake a different finish into a detached copy. Heat darkens the diagonal
  // grill marks without changing the live fish, aquarium or lure preview.
  const sauce=style==='steam'?[1,.842,.608]:style==='fried'?[1,.601,.119]:
    style==='burnt'?[.201,.144,.117]:style==='shell'?[.972,.243,.087]:[.951,.524,.273];
  const strength=style==='steam'?.263:style==='burnt'?.962:style==='shell'?.728:.547;
  for(let j=0;j<a.length;j+=9){
    const x=a[j]=(a[j]-mx)*factor;
    // A living fish can extend its pectoral fins straight out. Lay those
    // fins against the plate so they can't prop the entire catch upright.
    const side=a[j+1]*factor;
    const y=a[j+1]=flat?side-minY*factor:.107+.141*Math.tanh(side*6.78);
    const z=a[j+2]=(a[j+2]-mz)*factor;
    const heat=style==='grill'&&Math.abs(x)<.286&&y>.037&&Math.sin(47*(x+.271*z))>.57?.514:1;
    const shade=.51+.32*a[j+6]+.102*a[j+7]+.182*a[j+8];
    for(let i=0;i<3;i++)a[j+6+i]=heat*((1-strength)*a[j+6+i]+strength*sauce[i]*shade);
  }
  return a;
}
export function grill(m,id,item) {
  const burnt=id==='burnt_fish';
  const raw=byResult.get(id)||'raw_sardine',s=seedOf(raw);
  const shell=/lobster|squid/.test(raw),steamed=/steamed/i.test(item.name),fried=/pan-fried|crispy/i.test(item.name);
  const style=burnt?'burnt':shell?'shell':steamed?'steam':fried?'fried':'grill';
  const tiny=/anchovy|perchlet|rasbora/.test(raw);
  const cut=glaze(raw,style);
  const color=catchPigment(raw,blue);
  plate(m,burnt?0x574336:steamed?celadon:shade(color,.763),!burnt);
  if(steamed)m.frustum(0,.138,0,.448,.513,.032,0xc8762c,24);
  else if(!burnt)mat(m);
  if(tiny){
    for(let i=0;i<5;i++){
      m.group(i===4?.084:((i%2)-.5)*.411,.203+i*.023,i===4?-.243:i<2?.123:-.053,
        i*.139-.383,()=>m.append(cut),.441);
    }
  }else m.group(0,.179,-.058,.204,()=>m.append(cut),shell?.843:.967);
  if(burnt){
    for(let j=0;j<23;j++)bead(m,.34*Math.cos(j*3.9),.164,.27*Math.sin(j*2.33),.016+(j%3)*.007,0x32231a);
    return;
  }
  if(shell||s%3===0)dip(m,-.261,.271,shell?sambal:soy);
  else cucumber(m,-.298,.246,3,.216);
  if(steamed){
    for(let j=0;j<7;j++)m.group(.027*(j-3),.337,.023,.711+j*.472,
      ()=>m.block(0,0,0,.214,.016,.024,j%2?pea:calamansi,.004));
  }else{
    if(s%2===0)chilli(m,-.112,.208,.331,-.337);
    else herbs(m,-.038,.198,.297);
    if(!shell&&s%4===0)for(let j=0;j<6;j++)bead(m,j*.056-.114,.333,-.036,.027,j%2?sambal:orange);
  }
  lime(m,.227,.213,.248,.115);
  if(!shell)herbs(m,-.152,.198,-.331);
}

// A raw cut has no plate and still has the joint and fat cap. Use the same
// silhouette to show exactly what became the finished dish.
export function joint(m,id){
  const bird=/quail|chicken|drumstick/.test(id),raw=id.startsWith('raw_'),boar=id.includes('boar');
  const base=raw?(bird?0xf6aaa1:boar?0xe98173:0xa42642):
    id==='honey_glazed_chicken'?0xe68626:id==='crunchy_drumstick'?0xf09028:boar?0x9f4424:0x9b4b30;
  const fat=raw?0xffdec9:toast;
  if(!raw){
    plate(m,bird?red:blue);mat(m);
    cucumber(m,-.291,.236,3,.212);
    lime(m,.259,.248,.271,.102);
    herbs(m,-.044,.206,.313);
  }
  m.group(0,raw?.156:.251,-.009,-.3,()=>{
    if(bird){
      const quail=id==='raw_quail',two=id!=='crunchy_drumstick'&&id!=='raw_chicken';
      if(quail){
        m.ellipsoid(-.051,.151,0,.232,.193,.259,base,11,7);
        for(const d of [-1,1]){
          m.sweep([[-.172,.216,.081*d,.073,fat],[-.273,.131,.193*d,.046,base],
            [-.138,.092,.27*d,.037],[-.216,.164,.311*d,.018,fat]],8);
          m.curve([[.041,.131,.137*d,.099,base],[.162,.171,.171*d,.103],
            [.267,.183,.138*d,.065,fat],[.344,.263,.11*d,.038,porcelain]],9);
          bead(m,.351,.261,.108*d,.048,porcelain);
        }
        return;
      }
      for(let j=0;j<(two?2:1);j++)m.group(0,.133,two?j*.267-.144:0,(j?1.484:-1.472),()=>{
        m.rod(0,0,.083,0,.041,.39,.043,porcelain,8);
        for(let i=-1;i<=1;i+=2)bead(m,i*.033,.041,.391,.051,porcelain);
        m.sweep([[0,0,-.407,0,base],[0,0,-.319,.141],[0,0,-.163,.187],[0,0,-.021,.137],
          [0,.012,.136,.083,shade(base,1.193)],[0,.032,.208,.052,fat]],12);
        if(!raw)for(let i=0;i<23;i++){
          const z=i*.022-.344,rx=(.118+.06*Math.sin(i*.166))*(i>14?.609:1);
          bead(m,Math.sin(i*2.44)*rx,Math.cos(i*2.44)*rx,z,.021,i%3?toast:gold);
        }
      },two?.819:1,0,.176);
    }else{
      m.ellipsoid(0,0,0,.434,.131,.291,fat,14,7);
      m.ellipsoid(-.04,.051,-.017,.407,.132,.251,base,14,7);
      m.ellipsoid(.219,.048,.034,.196,.111,.192,base,11,6);
      if(boar)m.ellipsoid(.27,.123,.042,.088,.037,.076,porcelain,9,5);
      for(let i=0;i<6;i++){
        const x=-.267+.079*i;
        m.group(x,.154-.119*x*x,0,.323,
          ()=>m.curve([[0,-.041,-.18,.014,raw?fat:soy],[0,.021,.003,.014],[0,-.047,.182,.012]],5));
      }
    }
  },raw?1:1.047);
}
