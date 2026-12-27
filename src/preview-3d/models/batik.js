// Wax-resist motifs used on worn collars and full-size fabric. These
// shapes are cut from rings of triangles so fine veins stay legible
// without a texture atlas, even in the portable renderer.
import {tau,sides,gold} from './figure.js';
function petals(m,n,r,spread,y,c,z=0,point=.68,offset=0){
  for(let j=0;j<n;j++){
    const a=offset+j*tau/n;
    const at=(x,y)=>[Math.cos(a)*x+Math.sin(a)*y,Math.cos(a)*y-Math.sin(a)*x,z];
    const root=at(0,y),tip=at(0,y+r);
    for(const d of sides){
      const mid=at(d*r*spread,y+r*point),under=at(d*r*spread*.712,y+r*.343);
      const top=at(d*r*spread*.536,y+r*.894);
      m.tri(root,under,mid,c);
      m.tri(root,mid,top,c);
      m.tri(root,top,tip,c);
    }
  }
}
function star(m,edges,r,colour,z,inner=.571,angle=0) {
  const at=i=>[Math.sin(angle+i*Math.PI/edges)*r*(i%2?inner:1),Math.cos(angle+i*Math.PI/edges)*r*(i%2?inner:1),z];
  for(let j=0;j<edges*2;j++)m.tri([0,0,z],at(j),at(j+1),colour);
}
function leaf(m,x,y,angle,size,c,line){
  m.group(x,y,.018,0,()=>{
    petals(m,1,1,.254,0,c,0,.492);
    m.rod(0,0,.022,0,.741,.022,.042,line,5);
  },size,0,angle);
}
function orchid(m,r,s,cloth){
  petals(m,3,.971,.327,.011,r,0,.637);
  petals(m,2,.918,.387,.012,s,.034,.629,Math.PI*.5);
  petals(m,1,.61,.478,.01,s,.044,.622,Math.PI);
  star(m,5,.27,cloth,.059,.661);
  star(m,5,.182,gold,.077,.723);
}
export function printMotif(m,key,c,r,s,small=false) {
  switch(key){
    case 'pandan':
    case 'cloudleaf':
      for(const d of [-1,0,1])leaf(m,-.21,-.69,d*.578-.24,d?1.226:1.571,r,c);
      if(key==='cloudleaf'){
        m.curve([[-.921,-.092,.077,.068,s],[-.557,-.346,.086,.064],[.21,-.164,.086,.059],[.627,-.072,.085,.056],[.908,-.262,.081,.038]],5);
      }
      break;
    case 'orchid':
    case 'moon_orchid_batik':orchid(m,r,s,c);break;
    case 'sireh':
    case 'heritage_hanging':
    case 'starlit_sarong':
      star(m,8,1,r,0,key==='sireh'?.513:.67);
      star(m,8,.725,c,.025,.503);
      star(m,key==='starlit_sarong'?6:4,.579,s,.054,.509,.785);
      star(m,5,.224,r,.079,.76);
      if(!small)for(const d of sides)for(const j of sides)m.ellipsoid(.686*d,.686*j,.051,.063,.063,.043,r,6,3);
      break;
    case 'peranakan_tiles':
    case 'eternal_lotus_hanging':
      star(m,4,1.079,r,0,.71);
      star(m,4,.927,s,.026,.71);
      star(m,4,.757,c,.044,.71);
      petals(m,key==='peranakan_tiles'?4:8,.646,.214,0,r,.071);
      star(m,4,.268,s,.093,.71,.785);
      break;
    case 'straits_evening':
      for(let i=-1;i<=1;i++)m.curve([[-.974,.48*i-.067,.052,.068,r],[-.592,.48*i+.133,.052,.109,i?s:r],[.198,.48*i-.172,.052,.069,i?s:r],[.657,.48*i+.094,.052,.11,r],[.978,.48*i+.105,.052,.052,r]],6);
      break;
    case 'mangosteen':
      star(m,12,.897,r,0,.97);
      star(m,12,.76,s,.036,.957);
      petals(m,6,.452,.373,.028,c,.053,.603);
      for(const d of sides)leaf(m,0,.656,d*.938,.615,r,c);
      break;
    case 'butterfly':
      petals(m,4,1.023,.403,-.024,r,.031,.691,.618);
      petals(m,4,.671,.291,.049,s,.062,.654,.618);
      star(m,5,.264,c,.087,.881);
      break;
    case 'ginger':
      for(let i=0;i<3;i++)petals(m,7,.978-.227*i,.29,0,[r,s,r][i],i*.042,.508,i*.447);
      star(m,6,.248,c,.135,.481);
      break;
    case 'roselle':
      star(m,5,1,r,0,.515);
      petals(m,5,.649,.349,.009,s,.038,.562,Math.PI);
      star(m,6,.282,r,.08,.556);
      break;
    default:{
      const n=key==='garden_city_hanging'?8:key==='kampong_panel'?6:5;
      petals(m,n,.938,.319,0,r,0);
      petals(m,n,.596,.233,.063,c,.028);
      star(m,n,.414,s,.049,.707,Math.PI/n);
      star(m,n,.189,r,.069,.91);
    }
  }
}
