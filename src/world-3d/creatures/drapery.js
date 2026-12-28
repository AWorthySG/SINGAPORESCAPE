import {shade,pearl,sides} from './shapes.js';
import {streamer} from './vapours.js';

// A single stitched surface from the aperture over the crown to the nape,
// or from the collar down to the hem. Creases run the length of the cloth.
function fabric(m,n,rows,point,lining){
  const cloth=Array.from({length:rows},(_,i)=>Array.from({length:n},(_,j)=>point(i,j*Math.PI*2/n)));
  let previous;
  for(let i=0;i<rows;i++){
    const line=cloth[i].map((v,j)=>{
      const l=cloth[i][(j+n-1)%n],r=cloth[i][(j+1)%n];
      const top=cloth[Math.max(0,i-1)][j],low=cloth[Math.min(i+1,rows-1)][j];
      const a=r[0]-l[0],b=r[1]-l[1],c=r[2]-l[2];
      const x=top[0]-low[0],y=top[1]-low[1],z=top[2]-low[2];
      const h=b*z-c*y,k=c*x-a*z,w=a*y-b*x,len=Math.hypot(h,k,w)||1;
      const front=m.paint?.(v[3])?.mid??v[3],back=m.paint?.(lining)?.mid??lining;
      return [[v[0],v[1],v[2],h/len,k/len,w/len,front],
        [v[0]-.003*h/len,v[1]-.003*k/len,v[2]-.003*w/len,-h/len,-k/len,-w/len,back]];
    });
    if(previous)for(let j=0;j<n;j++){
      const k=(j+1)%n;
      // At distance only the lining by the openings is visible.
      const layers=m.coarse&&i>2&&i<rows-1?1:2;
      for(let q=0;q<layers;q++){
        const a=previous[j][q],b=previous[k][q],d=line[k][q],e=line[j][q];
        m.vertex(...a);m.vertex(...b);m.vertex(...d);
        m.vertex(...d);m.vertex(...e);m.vertex(...a);
      }
    }
    previous=line;
  }
  return cloth;
}

export function mantle(m,p,c,trim,{ruin=false,veil=false,wrap=false,tip=.13}={}){
  const fray=ruin?.049:veil?.009:.005;
  const scallops=veil?14:wrap?6:9;
  const back=shade(c,.47);
  // Clockwise around the opening with the panels turning towards -Z.
  const rows=[[.208,.218,.149,.0],[.216,.224,.168,.006],[.237,.24,.174,.012],
    [.267,.277,.135,.011],[.283,.289,.016,.009],[.259,.263,-.133,.018],
    [.219,.202,-.25,.011],[.137,.121,-.284,.014],[.003,.002,-.31,.019]];
  const mesh=fabric(m,m.coarse===2?14:m.coarse?20:48,rows.length,(i,a)=>{
    const [rx,ry,z,y]=rows[i],dx=-Math.sin(a),dy=Math.cos(a),u=i/(rows.length-1);
    const flute=Math.cos(a*scallops-u*1.3);
    const g=(1-u)*(.009*flute+(ruin?fray*.4*Math.cos(a*13):0));
    const x=dx*(rx+g)+tip*u*u*(1+.17*Math.cos(p.t*3));
    const sag=dy<0?.034*dy:0;
    return [x,y+dy*(ry+g)+sag+u*u*tip*.217,z+.044*dy+fray*flute*(1-u)-.08*u*p.hit,
      i===0?back:i===1||i===2?trim:shade(c,.924+.085*flute)];
  },back);
  if(veil&&!m.coarse)for(let i=0;i<mesh[1].length;i+=3){
    const [x,y,z]=mesh[1][i];
    m.ellipsoid(x,y,z+.01,.01,.012,.009,pearl,5,4);
  }
  if(ruin||!wrap)for(const d of sides){
    const n=ruin?3:2;
    for(let i=0;i<n;i++)streamer(m,p,[[d*.216,.081,.063-.083*i,.048],
      [d*.23,-.068,.071-.086*i,.057],[d*(.258+.032*i),-.163,.012-.099*i,.043],
      [d*(.291+.047*i),-.161+i*.049,-.07-.081*i,.029],
      [d*(.375+.06*i),-.232+i*.053,-.192-.068*i,.002]],i%2?trim:c,shade(c,.69),d+i);
  }
}

export function robe(m,p,c,trim,{length=.604,width=.263,pleats=8,wind=.2,ragged=false,flare=.201}={}){
  const bands=[[.1,.116],[.148,.177],[.201,.182],[.292,.126],
    [.356,.164],[.521,.237],[.794,.288],[.907,.302],[.958,.311],[1,.313]];
  const n=m.coarse?2*pleats:5*pleats;
  const hem=fabric(m,n,bands.length,(i,a)=>{
    const [u,r]=bands[i],t=Math.max(0,(u-.46)/.54);
    const dy=.023*Math.sin(a*3-.67*p.t)+.016*Math.cos(5*a+p.t*4);
    const f=Math.cos(pleats*a-u*.71-.18*Math.sin(p.t*3));
    const fray=ragged?.032*Math.cos(a*7)+.019*Math.cos(13*a):0;
    const radius=(1+.093*f)*r*(1+t*(width/.313-1));
    const x=radius*Math.sin(a)+u*u*.082*Math.sin(p.t*3-u);
    const y=-length*u+t*(dy+fray)-flare*t*Math.cos(a)*.244;
    const z=radius*.812*Math.cos(a)-wind*t*t*(1+.51*p.hit);
    const tone=i===8?trim:c;
    return [x,y,z,shade(tone,.865+.192*f+.047*Math.sin(3*a))];
  },shade(c,.467)).at(-1);
  if(ragged||wind>.32)for(let j=0;j<pleats;j++){
    const a=j*2*Math.PI/pleats,d=Math.sin(a);
    const [x,y,z]=hem[Math.floor(n*j/pleats)];
    const h=.061*Math.sin(13*a),s=.141+.061*Math.cos(3*a);
    const color=j%2?shade(c,.814):c;
    streamer(m,p,[[x*.72,y+.121,z+.086,.081],[x,y+.016,z,.094],
      [x*1.14,y-.036+h,z-s,.068],[x+d*.111,y+h,z-.134-s,.041],
      [x+d*.168,y-.069+h,z-.26-s,.002]],color,trim,a,[d,.47,Math.cos(a)]);
  }
}

// Taper the cheeks towards a chin and set the face at the opening.
export function portrait(m,c,brow=0){
  m.lathe([[-.207,.002,.002,c,.048],[-.197,.077,.073,c,.058],
    [-.146,.159,.145,c,.043],[-.073,.206,.186,c,.019],
    [.017,.224,.212,c],[.093,.216+brow,.198,c,-.007],[.173,.169,.163,c,-.016],
    [.205,.093,.09,c,-.016],[.214,.001,.001,c,-.014]],m.coarse?11:19,true);
}
