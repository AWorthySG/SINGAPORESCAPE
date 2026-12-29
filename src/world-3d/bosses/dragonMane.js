import {vane} from '../creatures/vanes.js';
import {sides,shade,cream,ice,red,brass,gold,gleam,gem} from './forms.js';
import {surface,finish} from '../../preview-3d/surfaces.js';

function tongue(m,d,x,y,z,w,rise,c,edge){
  // The flame turns twice. Ribbons take their pale inner line around
  // both bends rather than radiating from the same point on the skull.
  const rows=[];
  for(let i=0;i<8;i++){
    const u=i/7,q=Math.sin(u*3.143);
    const b=w*(.269*(1-u)+q*(.986-.513*u));
    const h=y*(1-.451*u)+rise*(.74*u+.122*Math.sin(7.331*u))+.047*u*u;
    const sweep=d*(.138+(x-.138)*u+.046*Math.sin(9.47*u));
    rows.push([[sweep-.019*q*d,h-b,.049-z*u+.037*q],[sweep+.021*q*d,h+b,.049-z*u-.024*q]]);
  }
  const at=vane(m,rows,c,edge,{axis:[d*.88,0,.467],vein:0xffdc63,camber:.046});
  m.curve(rows.map(([a],i)=>[...a,[.048,.052,.041,.031,.023,.019,.009,.001][i],i<3?c:edge]),7);
  if(!m.coarse)for(const f of sides)m.sweep(rows.map((_,i)=>[
    ...at(i/7,.53,.008*f),i===7?.001:.008,i<2?gold:gleam]),5);
}
function fire(m,d,s){
  for(let j=0;j<5;j++){
    const f=j/4,y=.151-.226*f;
    if(s.dawn){
      tongue(m,d,.298+.26*f,y,.348+.181*f,.113,.423-.419*f,
        j%2?0xf26c13:0xc83218,j%2?0xfc9a21:0xff7121);
    }else{
      tongue(m,d,.341+.077*f,y,.721-.381*f,.083,.176-.324*f,
        j%2?0xf2871c:0xf5aa12,j%2?0xd44c0c:0xe87d0f);
    }
  }
  if(s.dawn)for(let j=0;j<2;j++){
    const x=d*(.091+.053*j);
    m.curve([[x,.132,.108,.046,0xe77a14],[x*.814,.233,.04,.037,red],
      [x*.669,.336,-.054,.019,gold],[x,.373,-.14,.001,gleam]],7);
  }
}
function crosses(m,d){
  for(let j=0;j<4;j++){
    const y=.143-.057*j,x=.406+.026*j,z=.168+.05*j;
    const end=[d*x,y+.136-.09*j,-z];
    const at=vane(m,[
      [[d*.139,y-.039,.66*y],[d*.142,y+.031,.66*y]],
      [[d*.246,y-.061,-.06],[d*.267,y+.089,-.078]],
      [[d*.323,y-.024-.061*j,-z*.674],[d*.361,y+.117-.052*j,-z*.794]],
      [end,end]],j%2?0xb01c48:0xd34035,brass,{camber:.032,axis:[d,0,.489],vein:0xfca551});
    m.curve([[d*.126,y,.067,.062,0x43a193],[...at(.368,.497),.051,0x922647],
      [...at(.657,.519),.029,0xde395c],[...end,.002,gold]],7);
    gem(m,...at(.62,.482,.038),.029,gold);
    if(j>0)continue;
    for(const side of sides)m.curve([[...at(.239,.52+side*.27),.013,cream],
      [...at(.589,.521+side*.27,.016),.017,gleam],[...at(.997,.511),.002,cream]],6);
  }
}
function frost(m,d){
  surface(m,finish.crystal,()=>{
    for(let j=0;j<6;j++){
      const u=j/5,x=.32+.087*u,y=.18-.263*u;
      const z=-.252-.155*Math.sin(u*Math.PI);
      m.sweep([[d*.146,y,.046,.056,0x323d8f],[d*.213,y+.044,-.03,.085,0x4653aa],
        [x*d,y+.047-.084*u,z*.599,.074,j%2?0x8379db:0x70b9ee],
        [d*(x+.069),y+.133-.231*u,z,.001,j%2?cream:ice]],5,false);
      m.curve([[d*.191,y,.062,.017,brass],[d*.286,y+.019,-.038,.026,gold],
        [d*.376,y+.013-.068*u,z*.56,.014,0xa386ff],[d*(x+.068),y+.133-.231*u,z,.001,ice]],6);
    }
    gem(m,d*.201,.169,.106,.053,0xa571ef);
  });
}
function midnight(m,d){
  for(let j=0;j<4;j++){
    const y=.106-.062*j;
    const path=[[.134*d,y,.081,.052,0x392478],[.237*d,y+.087,-.038,.084,0x8b32ac],
      [.389*d,y+.092,-.171,.072,0xb155ab],[.457*d,y+.207-.091*j,-.198,.047,0x7131a2],
      [.433*d,y+.3-.162*j,-.274,.029,0x9142ba],[.362*d,y+.277-.203*j,-.288,.002,0xffbe65]];
    m.curve(path,9);
    m.curve(path.map(([x,y,z,r],i)=>[x+d*.016,y,z+.851*r,i===5?.001:.012,gold]),5);
  }
}
export function courtMane(m,p,s,d){
  if(p.form?.lair)return false;
  if(s.eternal||s.dawn)fire(m,d,s);
  else if(s.censer)crosses(m,d);
  else if(s.zenith)frost(m,d);
  else if(s.night)midnight(m,d);
  else return false;
  return true;
}

// Grow a staggered coat on the swept rings themselves. The overlapping
// scale tips and rims follow the actual cross-section all the way into
// the neck, including when the backbone twists in a lunge.
export function lamellae(m,p,s){
  if(m.coarse||p.form?.lair||!(s.eternal||s.dawn||s.zenith||s.censer||s.night))return;
  const accent=s.zenith?0xa78fff:s.night?0xffcd51:s.dawn?0xffbd5c:s.censer?0xf09857:0x87cf71;
  const pigment=m.paint?.(p.c)?.mid??p.c;
  const high=shade(pigment,1.24),low=shade(pigment,.836),mid=shade(pigment,1.081);
  let last;
  return (ring,i,n)=>{
    if(last&&i>1&&i<n-1){
      const point=(a,r)=>[a[0]+r*a[3],a[1]+r*a[4],a[2]+r*a[5]];
      const lit=(v,n,tone)=>m.vertex(...v,n[3],n[4],n[5],tone);
      const span=(a,b,t,r)=>[0,1,2].map(j=>a[j]*(1-t)+b[j]*t+r*(a[j+3]+b[j+3])*.5);
      for(const d of sides)for(let j=4+i%2;j<=11;j+=2){
        const q=12+j*d;
        const start=point(ring[q],-.002);
        const tip=point(last[q],.007);
        const left=span(last[q-1],ring[q-1],.544,.003);
        const right=span(last[q+1],ring[q+1],.544,.003);
        const ridge=span(last[q],ring[q],.392,.012);
        const color=(i+j)%3===0?high:mid;
        const a=d<0?left:right,b=d<0?right:left;
        const lip=ring[q],toe=last[q],normal=lip.map((v,i)=>v*.63+toe[i]*.37);
        const na=ring[q+1],nb=ring[q-1];
        lit(start,lip,low);lit(a,na,pigment);lit(ridge,normal,color);
        lit(start,lip,low);lit(ridge,normal,color);lit(b,nb,pigment);
        lit(a,na,pigment);lit(tip,toe,high);lit(ridge,normal,color);
        lit(tip,toe,high);lit(b,nb,pigment);lit(ridge,normal,color);
        if(j<6||i%3===1)m.sweep([[...a,.001,low],[...tip,.004,j<6?accent:high],[...b,.001,low]],4);
      }
    }
    last=ring;
  };
}
