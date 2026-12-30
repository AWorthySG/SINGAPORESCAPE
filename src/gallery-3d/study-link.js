import {cleanStudies,validStudy} from '../preview-3d/models/atelier/pigment.js';

// Optional exchange between a local art desk and the gallery. Only three
// RGB colours and an 8×8 signed sample travel in the fragment. Lengths and
// class names travel with the cards, so roster reordering cannot misapply one.
export function encodeStudies(input) {
  const cards=Object.entries(cleanStudies(input));
  if(!cards.length)return '1';
  const bytes=[1,cards.length];
  for(const [id,p] of cards) {
    bytes.push(id.length,...Array.from(id,c=>c.charCodeAt(0)));
    for(const ink of p.inks)bytes.push(ink>>>16,(ink>>>8)&255,ink&255);
    bytes.push(...p.grain.map(v=>v+24));
  }
  return btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
}

export function decodeStudies(value) {
  if(!value||value==='1'||value.length>10000||/[^a-zA-Z_0-9-]/.test(value))return null;
  try {
    const data=atob(value.replaceAll('-','+').replaceAll('_','/'));
    const count=data.charCodeAt(1);
    if(data.charCodeAt(0)!==1||!count||count>64)return null;
    const offer=Object.create(null);
    let i=2;
    for(let n=0;n<count;n++){
      const len=data.charCodeAt(i++);
      if(!len||len>40||i+len+73>data.length)return null;
      const id=data.slice(i,i+len);
      if(offer[id])return null;
      i+=len;
      const inks=[];
      for(let c=0;c<3;c++){
        inks.push((data.charCodeAt(i)<<16)|(data.charCodeAt(i+1)<<8)|data.charCodeAt(i+2));
        i+=3;
      }
      const grain=Array.from(data.slice(i,i+64),z=>z.charCodeAt(0)-24);
      i+=64;
      if(!validStudy({inks,grain}))return null;
      offer[id]={inks,grain};
    }
    const cards=cleanStudies(offer);
    return i===data.length&&Object.keys(cards).length===count?cards:null;
  }catch{return null;}
}
