// Personal studies are optional, local to one browser and separate from
// the character save. Keep only three swatches and one small relief tile.
// Neither an image nor a source address is ever a part of a player packet.
import { wardrobes } from '../wardrobe.js';

const key='aworthy.class-pigments.v1';
let studies=Object.create(null);
let revisions=Object.create(null);
let next=0;
const component=n=>Number.isInteger(n)&&n>=0&&n<=0xffffff;

export function validStudy(p) {
  return Array.isArray(p?.inks)&&p.inks.length===3&&p.inks.every(component)
    &&Array.isArray(p.grain)&&p.grain.length===64&&p.grain.every(n=>Number.isInteger(n)&&Math.abs(n)<=24);
}
export function cleanStudies(input) {
  const data=Object.create(null);
  for(const id of Object.keys(wardrobes)){
    const p=input?.[id];
    if(id!=='novice'&&validStudy(p))data[id]={inks:p.inks.slice(),grain:p.grain.slice()};
  }
  return data;
}
function load(value) {
  let cards;
  try{cards=cleanStudies(JSON.parse(value));}catch{return;}
  for(const id of Object.keys(cards))revisions[id]=++next;
  studies=cards;
}
try{
  load(globalThis.localStorage?.getItem(key)||'{}');
  globalThis.addEventListener?.('storage',e=>{
    if(e.key===key||e.key===null)load(e.newValue||'{}');
  });
}catch{/* Stored paint is optional even in a private or sandboxed view. */}

// During fitting only the selected gallery draw sees this candidate. The
// next draw goes straight back to the saved palette, even on an exception.
let fitting=null;
export function trial(id,card) {
  return {id,card,version:'/fitting/'+(++next)};
}
export function withStudy(sample,draw) {
  const previous=fitting;
  fitting=sample;
  try{return draw();}finally{fitting=previous;}
}
export const colourStudy=id=>fitting&&fitting.id===id?fitting.card:studies[id]||null;
export const paintVersion=id=>fitting&&fitting.id===id?fitting.version:studies[id]?'/pigment/'+revisions[id]:'';
export const exportStudies=()=>JSON.stringify({version:1,classes:studies});
export const studyCount=()=>Object.keys(studies).length;

export function applyStudies(input,{persist=true,replace=false}={}) {
  const cards=cleanStudies(input);
  if(replace){studies=Object.create(null);revisions=Object.create(null);}
  for(const [id,p] of Object.entries(cards)){
    revisions[id]=++next;studies[id]=p;
  }
  return !persist||save();
}
export function removeStudy(id,persist=true) {
  if(id){delete studies[id];delete revisions[id];}
  else {studies=Object.create(null);revisions=Object.create(null);}
  return !persist||save();
}
function save(){
  try{
    if(studyCount())globalThis.localStorage.setItem(key,JSON.stringify(studies));
    else globalThis.localStorage.removeItem(key);
    return true;
  }catch{return false;}
}

const channels=c=>[(c>>16)/255,(c>>8&255)/255,(c&255)/255];
const clamp=x=>Math.min(1,Math.max(0,x));
// The stamp is in garment coordinates. The brush marks stay fixed when
// the player turns. Periodic interpolation avoids seams at the side.
function grainAt(s,x,y,z) {
  const u=32+(x+.52*z)*13,v=48+(y-z*.293)*14;
  const a=Math.floor(u),b=Math.floor(v),l=u-a,t=v-b;
  const left=a&7,right=(a+1)&7,lo=(b&7)*8,hi=((b+1)&7)*8;
  return ((s[lo+left]*(1-l)+s[lo+right]*l)*(1-t)+(s[hi+left]*(1-l)+s[hi+right]*l)*t)/255;
}

// Work in a cached part, never in the per-frame animation loop. Match
// shadow, cloth and edging separately. Keep polished metal, enamelled eyes,
// hair and all player-selected armour materials independent of the dyes.
export function brush(part,id) {
  const p=colourStudy(id);
  if(!p)return;
  const src=wardrobes[id].slice(0,3).map(channels);
  const dst=p.inks.map(channels);
  const a=part.data;
  for(let v=0,i=0;v<part.count;v++,i+=9){
    const kind=part.surfaces?.[v]&31;
    if(kind!==2&&kind!==3&&kind!==7&&kind!==4)continue;
    let best=.054,slot=-1;
    for(let j=0;j<3;j++){
      const [r,g,b]=src[j];
      const distance=(r-a[i+6])**2+(g-a[i+7])**2+(b-a[i+8])**2;
      if(distance<best){best=distance;slot=j;}
    }
    if(slot<0||kind===4&&(slot!==1||Math.max(...src[1])-Math.min(...src[1])<.19))continue;
    const stamp=grainAt(p.grain,a[i],a[i+1],a[i+2]),opacity=(1-best/.054)*(kind===4?.719:.931);
    for(let k=0;k<3;k++){
      const col=a[i+6+k];
      a[i+6+k]=clamp(col+(dst[slot][k]-src[slot][k]+stamp*(.43+col))*opacity);
    }
  }
}
