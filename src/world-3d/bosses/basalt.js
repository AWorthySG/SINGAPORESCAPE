import {surface,finish} from '../../preview-3d/surfaces.js';
import {crag} from '../creatures/masonry.js';
import {sides,shade,cream,ice,gold,brass,slate,gem} from './forms.js';

// A split has two crusts and a recessed hot vein. Fit them around
// the local angle of a broken rock instead of projecting on the screen.
export function seam(m,pts,skin,hot,core,wide=.013){
  const r=wide;
  const mesh=(t,k,colour)=>m.curve(pts.map(([x,y,z],i)=>[
    x,y,z+t*r,r*k*(i===0||i===pts.length-1?.22:i%2?.93:1.19),colour
  ]),5);
  if(!m.coarse)mesh(-.87,1.84,shade(skin,.51));
  mesh(0,1,hot);
  if(!m.coarse)mesh(.69,.484,core);
}

export function column(m,x,y,z,r,h,c,hue,dir,slope){
  const n=5;
  surface(m,finish.crystal,()=>m.group(x,y,z,dir,()=>{
    const point=(j,s,t)=>[r*s*Math.cos(j*6.283/n),h*t,r*s*Math.sin(j*6.283/n)];
    for(let j=0;j<n;j++){
      const a=point(j,.82,0),b=point(j+1,.82,0),u=point(j,1,.686),v=point(j+1,1,.686);
      m.quad(a,b,v,u,shade(c,.924+.17*Math.cos(j*2.13)));
      m.tri(u,v,[.24*r,h,.21*r],j%2?shade(hue,.778):hue);
      if(!m.coarse&&j%2)m.rod(...a,...u,.004,shade(hue,.9),4);
    }
  },1,slope));
}

export function casing(m,p,s,d){
  const {c,k}=p;
  if(s.rune){
    for(let j=-2;j<=2;j++){
      column(m,d*(.063+.014*j),.038,.058*j,.064-.005*j*j,.317-.029*j*j,k,ice,-d*1.421+.261*j,.36+.13*Math.sin(j*2));
    }
    return;
  }
  if(s.effigy){
    for(let j=-1;j<=1;j++)column(m,d*.062,.058,.103*j,.061,.161-j*j*.038,brass,gold,-d*1.132+.283*j,.62);
    return;
  }
  if(s.iron){
    // Capacitors discharge through the horseshoe on the same arm.
    m.group(.064*d,.101,-.12,-.58*d,()=>surface(m,finish.metal,()=>{
      m.rod(0,-.074,0,0,.149,0,.061,slate,10);
      for(let j=0;j<4;j++)m.frustum(0,.035*j,0,.082,.074,.024,j===1?0xc93b31:0xaebdca,10);
      m.frustum(0,.171,0,.089,.073,.069,0x626a7c,9);
      m.frustum(0,.208,0,.059,.046,.029,brass,9);
    }),1,-.294,-d*.474);
    return;
  }
  for(let i=0;i<(s.molten?2:3);i++){
    const z=.067-i*.119,w=.169-.014*i;
    crag(m,d*.063,.067+.037*i,z,w,s.smith?.149:.104,.097,shade(c,1.099-.054*i),d*(.315-.292*i));
  }
  const lava=s.smith?0xff5681:0xff9821;
  seam(m,[[.035*d,-.106,.138],[.111*d,-.06,.163],[.103*d,.038,.187],
    [.169*d,.069,.154],[.139*d,.126,.153],[.189*d,.155,.098]],c,k,lava);
  if(s.smith)for(let i=0;i<3;i++)column(m,.084*d,.141,.029-i*.086,.059,.162+.027*i,c,0xdb3a6a,-d*1.319+i*.316,.808);
}

export function mask(m,p,s){
  const {c,k}=p,low=shade(c,.636),glow=s.smith?0xff65af:0xffd649;
  m.lathe([[-.166,0,0,low,.022],[-.143,.147,.133,low,.041],
    [-.074,.226,.201,c,.017],[.007,.249,.201,c,.006],
    [.081,.235,.183,c,-.021],[.157,.177,.154,c,-.019],[.19,0,0,c]],s.smith?9:11,false,true);
  crag(m,-.073,.137,-.027,.157,.09,.171,shade(c,1.196),-.127);
  for(const d of sides){
    crag(m,.194*d,.052,-.032,.097,.102,.168,c,-.271*d);
    if(!s.molten)crag(m,.117*d,.083,.148,.111,.041,.062,c,.37*d);
  }
  seam(m,[[-.244,.004,.072],[-.201,.066,.139],[-.144,.083,.181],
    [-.133,.137,.16],[-.057,.148,.149],[-.023,.218,.061]],c,k,glow,.012);
  if(!s.molten){
    seam(m,[[.044,-.151,.126],[.069,-.119,.193],
      [.126,-.084,.176],[.165,-.063,.159],[.227,-.067,.073]],c,k,glow,.009);
  }
}
