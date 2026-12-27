// Each spray shares a midrib. Bent halves of a leaf pick up different
// amounts of sun when the tree turns. The flower tubes face out and up.
export const tau=2*Math.PI;
export const polar=(a,r,y)=>[Math.sin(a)*r,y,Math.cos(a)*r];
export const pair=[-1,1];
const bright=0xfff8c4;

export function lance(m,w,h,len,fall,c,d,vein=false) {
  const point=(v,side)=>{
    const f=Math.sin(v*Math.PI),x=f*w*side*(1.152-.246*v);
    return [x,h*f+fall*v*v-Math.abs(x)*.369,len*v+.038*len*f*side];
  };
  const segments=vein?5:3;
  for(const side of pair) {
    const colour=side===1?c:d;
    for(let j=0;j<segments;j++){
      const t=j/segments,u=(j+1)/segments;
      if(j>0)m.tri(point(t,0),point(t,side),point(u,0),colour);
      if(j<segments-1)m.tri(point(u,0),point(t,side),point(u,side),j===0?c:colour);
    }
  }
  if(vein) {
    const at=(f,s)=>{
      const [x,y,z]=point(f,0);
      return [x+s*w*.043,y+.004,z];
    };
    for(let i=0;i<4;i++)m.quad(at(i*.2,-1),at(i*.2,1),at((i+1)*.2,1),at((i+1)*.2,-1),d);
  }
}
export function frill(m,p,len,count,tilt,seed,veins=false){
  for(let j=0;j<count;j++){
    const a=tau*j/count;
    const w=.9+.134*Math.sin(seed*5+j*7.147);
    m.group(0,0,0,a,()=>{
      const i=((j+Math.round(3*seed))%4+4)%4;
      lance(m,.278*len,len*.25,len*w,tilt*len*(1+.15*Math.sin(a+seed)),p[i],p[i+1],veins&&j%2===0);
    },1,.047*Math.sin(a),.123*Math.sin(a+seed));
  }
}
export function floret(m,r,petal,lip,throat,pink=false) {
  const sides=pink?5:6;
  // Round folded petals, each rising from a recessed pollen cup.
  for(let j=0;j<sides;j++){
    const a=j*tau/sides;
    const [x,,z]=polar(a,r*.602,0);
    const edge=(u,v,k)=>[x+r*(Math.cos(a)*u+Math.sin(a)*v),k*r,z+r*(-Math.sin(a)*u+Math.cos(a)*v)];
    const point=edge(0,-.074,.258);
    const outline=[edge(0,-.544,-.029),edge(-.259,-.217,.112),edge(-.302,.137,.275),
      edge(-.158,.343,.354),edge(0,.374,.312),edge(.179,.347,.409),edge(.316,.128,.296),edge(.209,-.249,.103)];
    for(let k=0;k<8;k++)m.tri(point,outline[k],outline[(k+1)%8],k===0||k===7?throat:k<=3?lip:petal);
  }
  m.ellipsoid(0,.046*r,0,.312*r,.236*r,.312*r,throat,6,3);
}
function star(m,r,c){
  for(let i=0;i<10;i++){
    const edge=k=>polar(k*Math.PI/5,r*(k%2?.51:1),0);
    m.tri(edge(i),edge(i+1),[0,r*.384,0],i%2?bright:c);
  }
}
function cluster(m,type,c,p,w,i,lod) {
  switch(type) {
    case 'acorns':case 'berries':case 'cones':case 'samaras':{
      for(let k=0;k<(lod?1:3);k++){
        const x=.05*(k-1),y=k===1?-.068:0,z=k===1?.064:0;
        const seed=type==='acorns',r=seed?.064:.056;
        const long=type==='cones'||type==='samaras';
        m.ellipsoid(x,y,z,r,long?.094:r*1.131,r,k===2&&seed?p[4]:c,7,4);
        if(!lod){
          m.ellipsoid(x-.013,y+.019,z+r*.863,.017,.013,.008,0xffedaa,5,3);
          if(seed)m.frustum(x,y+.036,z,.063,.035,.04,w[1],7);
          if(long)for(const d of pair)
            m.tri([x,y+.011,z],[x+.069*d,y+.141,z],[x+.024*d,y+.167,z+.02],p[3]);
        }
      }
      break;
    }
    case 'daisy':case 'fans':case 'cotton':case 'trumpet':{
      const white=c===0xfff8ce||c===0xfff8e9||c===0xfff5cd;
      const trumpet=type==='trumpet',ball=type==='cotton';
      const r=ball?.179:trumpet?.195:.171;
      const lip=white?0xffdb98:trumpet?0xffb1cd:c===0xff6919?0xff9b22:c===0xfffeed?0xffcaaa:0xffdd61;
      const centre=c===0xfffeed?0xdc2b2b:white||trumpet?0xffbd35:0xf99228;
      floret(m,r,c,lip,centre,trumpet);
      if(!lod&&ball) {
        for(let k=0;k<7;k++){
          const tip=polar(k*tau/7,.069,.081);
          m.rod(0,0,0,...tip,.006,c,4);
          m.ellipsoid(...tip,.016,.019,.016,lip,5,3);
        }
      }
      if(!lod&&(trumpet||type==='fans')) m.group(-.103,-.018,-.017,1,()=>{
        floret(m,r*.711,c,lip,centre,trumpet);
      },1,-.311);
      break;
    }
    case 'stars':star(m,.118,c);break;
    case 'russet':case 'wings': {
      for(const d of pair)m.group(0,0,0,.762*d,()=>{
        lance(m,.059,.066,.171,-.056,d===1?c:0xc8542c,0xffb345);
      });
      break;
    }
  }
}
const farPlain=new Set(['','resin','flecks','pearls','pods']);
export function clusters(m,t,i,r,h,lod,top) {
  const {ornament:type,colour,p,w,spin}=t;
  if(farPlain.has(type)||lod&&i%2)return;
  const n=lod?1:top?7:type==='trumpet'||type==='stars'||type==='daisy'||type==='cotton'?5:3;
  for(let j=0;j<n;j++) {
    const a=top?tau*j/n+(spin*.13):(.429+.081*Math.sin(i*4))*(j-(n-1)*.5);
    const lower=/berries|acorns|cones|samaras/.test(type);
    const tilt=lower?1.49:.931+.228*Math.cos(j*1.183+spin);
    const angle=lower?.145:.564+.174*Math.sin((j+1)*3.51+i+spin);
    const y=h*angle;
    const depth=lower?1.028:.964-.086*Math.cos(2.53*j+i);
    const size=(lod?.966:1.087)*(.878+.146*Math.sin((j+3)*(i+1)));
    const point=polar(a,r*depth,y);
    if(!lod&&!lower){
      m.group(...point,a,()=>{
        m.ellipsoid(0,-.041,-.081,.131,.091,.087,p[2],6,3);
      });
    }
    if(!lod){
      m.group(...point,a,()=>{
        // Small leaves form a calyx under the bloom, with its own
        // stem tied to the branch even over a gap in the large leaves.
        m.rod(0,-h*.317,-r*.48,0,.004,.009,.013,lower?w[2]:p[2],5);
        for(const d of pair)m.group(0,-.026,-.039,1.244*d,()=>{
          lance(m,.049,.027,.139,-.033,p[2],p[3]);
        });
      });
    }
    m.group(...point,a,()=>cluster(m,type,colour,p,w,i,lod),size,tilt);
  }
}

// Smooth normals on an irregular, domed canopy. Draw in palette bands
// from cool roots to warm tips, avoiding a row of identical spheres.
export function crown(m,p,r,h,seed,lod=false){
  const inks=m.paint?p.map(c=>m.paint(c)?.mid??c):p;
  const n=lod?7:13,levels=lod?4:6;
  const v=(i,j)=>{
    const a=i*tau/n,b=j*Math.PI/levels-Math.PI*.5;
    const u=Math.sin(a),w=Math.cos(a),x=Math.cos(b),y=Math.sin(b);
    const lobe=Math.sin(3*a+seed)+Math.cos(5*a+seed*2);
    const ripple=1+.104*lobe+.032*Math.sin(a*5+seed+j);
    const tint=Math.max(0,Math.min(4,Math.round(1.153+2.309*y+.416*lobe)));
    return [r*x*u*ripple,h*(y+.044*x*lobe),r*x*w*ripple,x*u,y*.882,x*w,inks[tint]];
  };
  const rings=[];
  for(let j=0;j<=levels;j++)rings.push(Array.from({length:n},(_,i)=>v(i,j)));
  for(let j=0;j<levels;j++)for(let i=0;i<n;i++){
    const next=(i+1)%n,a=rings[j][i],b=rings[j][next],c=rings[j+1][next],d=rings[j+1][i];
    if(j){m.vertex(...a);m.vertex(...b);m.vertex(...d);}
    if(j<levels-1){m.vertex(...b);m.vertex(...c);m.vertex(...d);}
  }
}
export function foliage(m,t,i,r,h,lod,top=false){
  const {p,spin,shape}=t;
  const seed=i*1.78+spin;
  if(shape==='rosette'||shape==='paper'||t.id==='port_mangrove'){
    crown(m,p,r*.788,h*.778,seed,lod);
    m.group(0,h*.219,0,seed,()=>frill(m,p,r*1.16,lod?7:12,-.524,spin,!lod));
    if(!lod)m.group(0,h*.564,0,seed+.217,()=>frill(m,[p[0],p[2],p[3],p[3],p[4]],r*.928,8,-.16,spin,true));
  }else{
    crown(m,p,r*.936,h*.836,seed,lod);
    if(!lod)for(let j=0;j<(top?8:6);j++){
      const a=top?j*tau/8:((j-2.5)*.622);
      const high=(j+i)%2,dy=high?.42:.08;
      const x=r*(high?.52:.647);
      const where=polar(a,x,h*(dy+.138*Math.sin(seed+j*1.33)));
      m.group(...where,a,()=>{
        crown(m,p,r*(.397+.067*Math.cos(seed+j)),h*(high?.509:.557),seed*.74+j,true);
        if(shape!=='veil'&&shape!=='sacred'){
          for(let k=-1;k<2;k++)m.group(0,h*.392,r*.152,k*.853,()=>{
            lance(m,r*.127,h*.083,r*(k===0?.321:.298),-h*.174,p[2+high],p[3+high]);
          });
        }
      });
    }
  }
  if(!lod&&shape!=='veil'&&shape!=='paper'&&shape!=='rosette'){
    const n=top?12:8;
    for(let k=0;k<n;k++){
      const a=top?k*tau/n:(k-(n-1)*.5)*.444;
      const q=.5+.5*Math.sin(i*1.311+2.48*k+spin);
      const [x,y,z]=polar(a,r*(.843+.094*q),h*(-.264+.279*q));
      m.group(x,y,z,a,()=>{
        const s=q>.44?2:1;
        for(const d of pair)m.group(0,0,0,d*.412,()=>{
          lance(m,r*.113,h*.117,r*(.217+.126*q),-h*(.203+.117*q),p[s-1],p[s]);
        });
      });
    }
  }
  clusters(m,t,i,r,h,lod,top);
}
