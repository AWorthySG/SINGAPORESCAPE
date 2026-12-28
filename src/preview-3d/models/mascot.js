import { enamel, surface } from '../surfaces.js';

// Rounded ends on a nearly parallel body. In the character paintings the
// widest point is at the cheeks. Roll smoothly from the cheek into the
// crown, with a much gentler curve towards the collar below it.
const width=.371, depth=.343, brow=.973, crown=.523;
const tau=2*Math.PI, navy=0x14132d;
const body=[
  [.119,0,0,0xaf5e47],[.125,.079,.077,0xcd7953],[.142,.138,.131,0xe7935b],
  [.167,.183,.17,0xfebb72],[.198,.209,.193,0xffd686],[.229,.231,.217,0xffe3a0],
  [.268,.258,.238,0xffe8aa],[.327,.281,.262,0xffefbf],[.407,.304,.287,0xfff0c5],
  [.5,.323,.306,0xfff3d1],[.605,.338,.317,0xffe6b8],
  [.714,.352,.325,0xffdfab],[.792,.363,.336,0xffe5bf],
  [.844,.368,.34,0xffedbf],[.913,.370,.342,0xfff1ce],[brow,width,depth,0xfff4d8],
];
for(let i=1;i<=16;i++){
  const a=i*Math.PI/32,r=i===16?0:Math.cos(a);
  const colour=i<3?0xfff4dd:i<7?0xfff3d9:i<11?0xffebc8:i<13?0xffe2af:0xffd390;
  body.push([brow+crown*Math.sin(a),width*r,depth*r,colour]);
}
const clamp=t=>Math.min(1,Math.max(0,t));
// Keep the pole, shoulder and cheek tangent in every version. At a distance
// spend the triangles on the contour, closed eyes and smile.
const profiles=[
  body,
  body.filter((_,i)=>i<6||i===15||i===31||i%2===0),
  body.filter((_,i)=>[0,1,3,5,8,11,13,15,17,20,23,26,29,31].includes(i))
];
function shell(m,brim,detail) {
  const start=m.count*9;
  m.lathe(profiles[detail],detail?28:48,true,true);
  const data=m.data;
  for(let i=start;i<m.count*9;i+=9){
    const x=data[i],y=data[i+1],z=data[i+2];
    const cheek=clamp((Math.abs(x)-.126)*4.53);
    const side=cheek*cheek*(3-2*cheek);
    const under=clamp(1-(y-.773)**2*91);
    const above=clamp((y-1.108)*4.69)*brim;
    const back=clamp(.42-z*1.84);
    const amber=side*.83+back*.314+under*.741+above*.49;
    // Analytic normals give the dome a smooth reflection right up to
    // the pole. The lower curve flows into the clothing at the shoulders.
    if(y>=brow-.0001){
      const nx=x/(width*width),ny=(y-brow)/(crown*crown),nz=z/(depth*depth);
      const norm=1/Math.hypot(nx,ny,nz);
      data[i+3]=nx*norm;data[i+4]=ny*norm;data[i+5]=nz*norm;
    }
    // Warm rolled edge, cool shade under the brim. The two highlights
    // belong to the light, rather than being painted into the body.
    const returnLight=clamp((z+.015)*4.2)*clamp((y-.67)*2.6);
    const left=clamp((-x-.08)*6.1)*returnLight;
    data[i+6]*=1-.037*amber-.123*above;
    data[i+7]*=1-.197*amber-.191*above-.029*left;
    data[i+8]*=1-.387*amber-.166*above-.074*left;
    if(z>.117&&y>.801&&y<1.421){
      // Soft pigment beneath the raised blush and a warm contact
      // shadow beneath the little forehead mark. Both turn with the face.
      const apple=Math.exp(-((Math.abs(x)-.218)**2*74+(y-.947)**2*106));
      const border=Math.exp(-(x*x*256+(y-1.236+.065*brim)**2*151));
      data[i+6]*=1-.043*border;
      data[i+7]*=1-.259*apple-.091*border;
      data[i+8]*=1-.154*apple-.091*border;
    }
  }
}

// The depth of every stroke follows the same surface as the body. The
// small additional height is the thickness of the printed enamel.
function onFace(x,y,z=0) {
  const a=x/width,b=(y-brow)/(y<brow?1.035:crown);
  return [x,y,depth*Math.sqrt(Math.max(0,1-a*a-b*b))+z];
}
function line(m,path,r,colour,n=9) {
  const pts=path.map(([x,y,z])=>[...onFace(x,y,z),r,colour]);
  // A rounded nib at each end of the stroke. A single sweep keeps the
  // highlight continuous across an eyelid instead of a row of dots.
  const tip=(a,b,s)=>{
    const dx=a[0]-b[0],dy=a[1]-b[1],dz=a[2]-b[2];
    const f=r*Math.sin(s)/(Math.hypot(dx,dy,dz)||1);
    return [a[0]+dx*f,a[1]+dy*f,a[2]+dz*f,r*Math.cos(s),colour];
  };
  const a=pts[0],b=pts[1],c=pts[pts.length-2],d=pts[pts.length-1];
  m.sweep([tip(a,b,Math.PI*.5),tip(a,b,.81),...pts,tip(d,c,.81),tip(d,c,Math.PI*.5)],n);
}
function cheek(m,d,hurt,detail) {
  const n=detail===2?12:detail?16:24,step=detail?2:1;
  const x=.218*d,y=.949;
  const colour=hurt?[0xfe674d,0xff694f,0xff8167,0xff9882,0xffb592]:
    [0xff5774,0xff637c,0xff727d,0xff827c,0xffa38a];
  const at=(a,b)=>onFace(x+.078*a,y+.066*b,.003+.003*(1-a*a-b*b));
  // Warp the hatching and its ground together around the cheek. Interpolate
  // the normals on the blush so the edges stay soft in a close portrait.
  const dot=(k,j)=>{
    const u=k*.25*Math.cos(tau*j/n),v=k*.25*Math.sin(tau*j/n);
    const [l,h,z]=at(u,v);
    m.vertex(l,h,z,l/.38+.144*u,.16*v,z/.334,colour[k]);
  };
  for(let k=0;k<4;k+=step)for(let i=0;i<n;i++){
    dot(k,i);dot(k+step,i);dot(k+step,i+1);
    if(k){dot(k,i);dot(k+step,i+1);dot(k,i+1);}
  }
  if(detail===2)return;
  for(let i=-1;i<=1;i++){
    const stripe=[];
    const half=i?.433:.61;
    for(let j=-2;j<=2;j++){
      const t=j*half*.5;
      const a=i*.429+.463*t,b=t-i*.134;
      const [l,h]=at(a,b);
      stripe.push([l,h,.0098-.004*(a*a+b*b)]);
    }
    line(m,stripe,.0053,hurt?0xe53e35:0xeb465b,5);
  }
  if(!detail)m.ellipsoid(...onFace(x-.021,y+.042,.011),.012,.006,.005,0xffdfdb,8,5);
}

// Curved lip, recessed dark lining and a plump tongue. The sides close
// around the opening, so the smile stays joined when seen in profile.
function smile(m,cheer,detail) {
  const n=detail===2?12:detail?20:32,inner=detail?12:24;
  const rim=(u,r,lift)=>{
    const a=tau*u,top=Math.sin(a),v=Math.cos(a);
    const bow=top>0?top*((cheer?.064:.046)+.012*v*v):top*(cheer?.104:.085);
    return onFace(.097*v*r,.93+r*(.045*v*v+bow),lift);
  };
  const rows=[[1,.004,0x6f3a43],[.985,.012,navy],[.938,.017,navy],[.821,.018,navy],
    [.774,.014,0x210c22],[.74,.007,0x521029],[.546,.006,0x811832],[0,.005,0xa22342]];
  const ring=(i,j)=>{
    const [r,h,c]=rows[i],pt=rim(j/n,r,h);
    const a=tau*j/n;
    const slope=[.92,.6,.14,-.17,-.72,-.28,0,0][i];
    m.vertex(...pt,pt[0]*2.9+Math.cos(a)*slope,Math.sin(a)*slope,1,c);
  };
  for(let i=1;i<rows.length;i++)for(let j=0;j<n;j++){
    ring(i-1,j);ring(i-1,j+1);ring(i,j);
    if(i!==rows.length-1){ring(i,j);ring(i-1,j+1);ring(i,j+1);}
  }
  const tongue=(j,k)=>{
    const a=tau*j/inner,l=k/3,x=.066*l*Math.cos(a),y=.904-.009*cheer+(.037+.005*cheer)*l*Math.sin(a);
    const v=.014+.011*(1-l*l);
    m.vertex(...onFace(x,y,v),x*7,(y-.91)*18,1,[0xffafa0,0xff9696,0xff7283,0xea4162][k]);
  };
  for(let k=1;k<=3;k++)for(let j=0;j<inner;j++){
    tongue(j,k);tongue(j+1,k);tongue(j,k-1);
    if(k>1){tongue(j,k-1);tongue(j+1,k);tongue(j+1,k-1);}
  }
  if(!detail)m.ellipsoid(...onFace(-.02,.92,.025),.012,.005,.003,0xffbdc1,8,4);
}
// Short oval feet meet the ground at the original sole height. A fitted
// pair of boots replaces them at the same pivot.
export function slipper(m){
  surface(m,enamel.ivory,()=>m.lathe([
    [-.085,0,0,0xaf5940,.013],[-.083,.066,.087,0xd88751,.014],
    [-.071,.091,.122,0xfdb070,.019],[-.049,.107,.141,0xffda99,.024],
    [-.023,.109,.145,0xffe8b9,.026],[.006,.099,.138,0xffefce,.018],
    [.031,.08,.111,0xfff7df,.004],[.049,.054,.066,0xffe5b5,-.017],
    [.057,0,0,0xf6c994,-.028]],18,true,true));
}

export function mascot(m,hurt,brim,expression='smile',detail=0){
  const sides=detail===2?5:detail?7:9;
  const asleep=expression==='sleep';
  surface(m,enamel.ivory,()=>{
    shell(m,brim,detail);
    for(const d of [-1,1])cheek(m,d,hurt,detail);
  });
  surface(m,enamel.ink,()=>{
    const y=1.255-.058*brim;
    const cross=[-2,-1,0,1,2];
    line(m,cross.map(i=>[i*.025,y,.004]),.0211,navy,sides);
    line(m,cross.map(i=>[0,y+i*.027,.004]),.0217,navy,sides);
    for(const d of [-1,1]){
      const lid=[];
      for(let i=-6;i<=6;i+=detail?2:1){
        const a=i*.233;
        const y=asleep?1.084-.031*Math.cos(a):1.035+.052*Math.cos(a);
        lid.push([d*(.143+.07*Math.sin(a)),y-.005*Math.sin(a),.004]);
      }
      line(m,lid,.0199,navy,sides);
    }
    if(asleep)m.ellipsoid(0,.929,.336,.028,.034,.014,navy,12,7);
    else if(expression==='upset')line(m,[-2,-1,0,1,2].map(i=>[.033*i,.952-.009*i*i,.006]),.016,navy,sides);
    else smile(m,expression==='cheer',detail);
  });
}
