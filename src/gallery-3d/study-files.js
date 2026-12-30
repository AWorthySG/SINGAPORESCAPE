import { ROSTER } from '../preview-3d/classes.js';
import { cleanStudies } from '../preview-3d/models/atelier/pigment.js';
import { capturePigment } from './study-colours.js';

const normal=s=>s.toLowerCase().replace(/\.png$/i,'').replace(/^\d+[\s_-]+/,'').replace(/[^a-z0-9]/g,'');
const ids=new Map();
for(const {id,name} of ROSTER){
  ids.set(normal(id),id);
  ids.set(normal(name),id);
}
const limit=32*1024*1024,decoder=new TextDecoder();
const view=async blob=>new DataView(await blob.arrayBuffer());
async function unzip(entry,length) {
  const reader=entry.stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
  const chunks=[];let n=0;
  try{
    for(;;){
      const {value,done}=await reader.read();
      if(done)break;
      n+=value.byteLength;
      if(n>length)throw Error('Image exceeds its recorded length.');
      chunks.push(value);
    }
  }finally{await reader.cancel().catch(()=>{});}
  if(n!==length)throw Error('Incomplete image.');
  return new Blob(chunks,{type:'image/png'});
}

// Read one named PNG at a time from a ZIP32 central directory. Return
// Blob slices only, never extract paths or interpret other archive entries.
async function fromZip(file) {
  const invalid='Choose the PNGs directly or the original class ZIP.';
  if(file.size<22||file.size>2**31)throw Error(invalid);
  const end=await view(file.slice(Math.max(0,file.size-65557)));
  let p=end.byteLength-22;
  while(p>=0&&end.getUint32(p,true)!==0x06054b50)p--;
  if(p<0)throw Error(invalid);
  const count=end.getUint16(p+10,true),size=end.getUint32(p+12,true),offset=end.getUint32(p+16,true);
  if(count>1024||size>1024*1024||offset+size>file.size)throw Error(invalid);
  const directory=await view(file.slice(offset,offset+size)),files=[];
  for(let n=0,i=0;n<count;n++){
    if(i+46>size||directory.getUint32(i,true)!==0x02014b50)throw Error(invalid);
    const at=k=>directory.getUint16(i+k,true);
    const len=at(28),next=i+46+len+at(30)+at(32);
    if(next>size)throw Error(invalid);
    const path=decoder.decode(new Uint8Array(directory.buffer,i+46,len));
    const name=path.split('/').at(-1),id=ids.get(normal(name));
    if(id&&/\.png$/i.test(name)&&!name.startsWith('.')&&!path.startsWith('__MACOSX/')){
      const method=at(10),compressed=directory.getUint32(i+20,true),bytes=directory.getUint32(i+24,true);
      const start=directory.getUint32(i+42,true);
      if((at(8)&1)||![0,8].includes(method)||bytes>limit||compressed>limit||
        start+30+compressed>offset||(method===0&&compressed!==bytes))throw Error(invalid);
      if(method===8&&typeof DecompressionStream==='undefined')throw Error(invalid);
      files.push({id,name,read:async()=>{
        const local=await view(file.slice(start,start+30));
        if(local.getUint32(0,true)!==0x04034b50)throw Error(invalid);
        const a=start+30+local.getUint16(26,true)+local.getUint16(28,true);
        if(a+compressed>offset)throw Error(invalid);
        const data=file.slice(a,a+compressed,'image/png');
        return method===0?data:unzip(data,bytes);
      }});
    }
    i=next;
  }
  return files;
}

export async function readStudies(selection,current,progress,signal,retain) {
  const files=Array.from(selection);
  const one=files.length===1&&files[0];
  let entries=[];
  if(one&&/\.json$/i.test(one.name)){
    if(one.size>100000)throw Error('Choose a class palette from the atelier.');
    const doc=JSON.parse(await one.text());
    const cards=cleanStudies(doc?.version===1&&doc?.classes);
    if(!Object.keys(cards).length)throw Error('This file has no class palettes.');
    return {cards,skipped:0};
  }
  if(one&&/\.zip$/i.test(one.name))entries=await fromZip(one);
  else for(const f of files.slice(0,512)){
    if(!/\.png$/i.test(f.name))continue;
    const id=ids.get(normal(f.name))||(one&&current);
    if(id)entries.push({id,name:f.name,read:()=>f});
  }
  if(!entries.length)throw Error('Select a class PNG or a ZIP of PNGs named by class.');
  const unique=new Map();
  for(const entry of entries){
    if(unique.has(entry.id))throw Error('Choose just one image per class.');
    unique.set(entry.id,entry);
  }
  const cards=Object.create(null);
  let failed=0,lastError,index=0;
  for(const {id,read} of unique.values()){
    if(signal?.aborted)throw Error('Stopped. No changes applied.');
    progress(++index,unique.size,id);
    try{
      const picture=await read();
      cards[id]=await capturePigment(id,picture);
      retain?.(id,picture);
    }
    catch(e){lastError=e;failed++;}
  }
  if(!Object.keys(cards).length)throw lastError;
  return {cards,skipped:failed+(one?0:files.length-entries.length)};
}
