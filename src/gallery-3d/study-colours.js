import {wardrobes} from '../preview-3d/models/wardrobe.js';

// Read each pose independently. The whole sheet is sampled at one quarter
// size. No more than one full-resolution source is decoded at a time.
const width=896,height=504;
const linear=Float32Array.from({length:256},(_,i)=>{
  const x=i/255;
  return x<=.04045?x/12.92:((x+.055)/1.055)**2.4;
});
function lab(rgb) {
  const r=linear[rgb[0]],g=linear[rgb[1]],b=linear[rgb[2]];
  const l=Math.cbrt(.412222*r+.536333*g+.051446*b);
  const m=Math.cbrt(.211903*r+.6807*g+.107397*b);
  const s=Math.cbrt(.088302*r+.281719*g+.629979*b);
  return [.210454*l+.793618*m-.004072*s,1.977998*l-2.428592*m+.450594*s,
    .025904*l+.782772*m-.808676*s];
}
function distance(a,b) {
  return .59*(a[0]-b[0])**2+1.52*(a[1]-b[1])**2+1.46*(a[2]-b[2])**2;
}
const rgb=c=>[c>>16,c>>8&255,c&255];
const packed=([r,g,b])=>r*65536+g*256+b;

function pigmentBins(a) {
  const bins=new Map();
  for(let y=22;y<height-18;y+=2)for(let x=9;x<width-8;x+=2){
    const i=4*(y*width+x),r=a[i],g=a[i+1],b=a[i+2];
    if(a[i+3]<219)continue;
    const high=Math.max(r,g,b),chroma=high-Math.min(r,g,b);
    // Exclude ink outlines, ivory skin, blank paper and ground washes.
    if(high<36||high>218&&chroma<47||r>222&&g>176&&b>129&&r>b)continue;
    const slice=3*x/width,pose=Math.floor(slice);
    const focus=1-Math.abs(slice-pose-.5)*1.64;
    const w=focus*(.32+Math.min(chroma,132)/109)*(y>height*.41&&y<height*.81?1.43:.81);
    const key=(r>>4)*256+(g>>4)*16+(b>>4);
    let bin=bins.get(key);
    if(!bin){bin={sum:[0,0,0],weight:0,poses:0};bins.set(key,bin);}
    bin.poses|=1<<pose;
    bin.sum[0]+=w*r;bin.sum[1]+=w*g;bin.sum[2]+=w*b;bin.weight+=w;
  }
  const samples=[];
  for(const {weight,sum,poses} of bins.values()){
    if(weight<3.6)continue;
    const colour=sum.map(x=>Math.round(x/weight));
    samples.push({colour,lab:lab(colour),weight:weight*(poses===7?1.5:(poses&(poses-1))?1:.33)});
  }
  return samples;
}

function match(samples,colour,primary) {
  const target=lab(colour);
  const best=[];
  for(const bin of samples){
    const d=distance(target,bin.lab);
    if(d>.026)continue;
    const score=Math.log1p(bin.weight)*Math.exp(-d*(primary?74:108));
    best.push({bin,score});
  }
  if(!best.length)return colour;
  best.sort((a,b)=>b.score-a.score);
  let total=0;
  const mix=[0,0,0];
  for(const {bin,score} of best.slice(0,8)){
    const weight=score**3;total+=weight;
    for(let i=0;i<3;i++)mix[i]+=bin.colour[i]*weight;
  }
  const influence=Math.min(1,best[0].score*.33)*(primary?.968:.839);
  return mix.map((v,i)=>Math.round(colour[i]*(1-influence)+influence*v/total));
}

// Look for a continuous piece of cloth close to the chosen mid-tone.
// Reject high-contrast edges and flat margins. A local high-pass filter
// removes large light gradients, retaining brush and paper detail.
function textile(a,target) {
  let score=-Infinity,win;
  for(let y=69;y<height-39;y+=7)for(let x=19;x<width-32;x+=7){
    let sum=0,energy=0,valid=true;
    for(let j=0;j<8&&valid;j++)for(let k=0;k<8;k++){
      const i=((y+j)*width+x+k)*4;
      const d=Math.abs(target[0]-a[i])+Math.abs(target[1]-a[i+1])+Math.abs(target[2]-a[i+2]);
      if(d>159||a[i+3]<220){valid=false;break;}
      sum+=d;energy+=Math.abs(a[i+1]-a[i+5])+Math.abs(a[i+1]-a[i+4*width+1]);
    }
    if(!valid||energy<48||energy>1320)continue;
    const s=1/(1+sum/3776)-Math.abs(energy-540)/3240;
    if(s>score){win=[x,y];score=s;}
  }
  if(!win)return Array(64).fill(0);
  const light=(x,y)=>{
    const i=4*((win[1]+y)*width+win[0]+x);
    return .24*a[i]+.65*a[i+1]+.11*a[i+2];
  };
  const tile=[];
  for(let j=0;j<8;j++)for(let i=0;i<8;i++){
    const shade=(light(i+1,j)+light(i-1,j)+light(i,j+1)+light(i,j-1))*.25;
    tile.push(Math.max(-24,Math.min(24,Math.round((light(i,j)-shade)*2.31))));
  }
  return tile;
}

export function sampleStudy(id,canvas) {
  const template=wardrobes[id];
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  const data=ctx.getImageData(0,0,width,height).data;
  const bins=pigmentBins(data);
  if(bins.length<8)throw Error('Not enough painted colour to sample.');
  const inks=template.slice(0,3).map((colour,i)=>match(bins,rgb(colour),i===1));
  return {inks:inks.map(packed),grain:textile(data,inks[1])};
}

export async function capturePigment(id,blob) {
  if(!wardrobes[id]||blob.size>32*1024*1024||blob.size<24)throw Error('Choose an original PNG under 32 MB.');
  const header=new DataView(await blob.slice(0,24).arrayBuffer());
  if(header.getUint32(0)!==0x89504e47||header.getUint32(4)!==0x0d0a1a0a||
     header.getUint32(12)!==0x49484452||header.getUint32(16)!==3584||header.getUint32(20)!==2016)
    throw Error('Choose the original 3,584 × 2,016 PNG.');
  const canvas=document.createElement('canvas');
  canvas.width=width;canvas.height=height;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  const url=URL.createObjectURL(blob),image=new Image();
  try{
    image.src=url;
    await image.decode();
    ctx.imageSmoothingQuality='high';ctx.drawImage(image,0,0,width,height);
    return sampleStudy(id,canvas);
  }finally{
    image.removeAttribute('src');URL.revokeObjectURL(url);canvas.width=canvas.height=0;
  }
}
