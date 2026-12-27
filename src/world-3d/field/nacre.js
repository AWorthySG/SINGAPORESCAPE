import { mix } from '../../preview-3d/carpentry.js';
import { finish as F,surface } from '../../preview-3d/surfaces.js';
import { jute,tau,pearl,sides } from './details.js';

const iridescence=[0xf0cc98,0xe99b83,0xeeb6c6,0xb5ace9,0x8acddb,0xb4dec5,0xffe6b4];
function nacre(t){
  const s=3+2.93*Math.sin(t),k=Math.floor(s);
  return mix(iridescence[k],iridescence[k+1],s-k);
}

function valve(m,c,abalone,lod) {
  // An uneven fluted edge enclosing a shallow, concave inner bowl.
  // Both halves share a hinge behind the pearl.
  const n=lod?13:36,dark=mix(c,0x2b1329,.569),lip=mix(c,0xffdc91,.613);
  const path=[[0,-.048],[.71,-.013],[.951,.042],[1.006,.082],[1,.098],
    [.916,.102],[.874,.087],[.773,.044],[.416,.017],[0,.009]];
  const ring=(j,k)=>{
    const a=k*tau/n,u=Math.sin(a),v=Math.cos(a),[r,h]=path[j];
    const s=r*(1+.059*Math.sin(3*a)+.042*Math.cos(5*a)),flute=.016*(k%2?1:-.569)*r;
    const ext=abalone?.18:.237,w=abalone?.323:.296,taper=abalone?1-.121*u:.993+.213*v;
    const normal=j<3?-1:1;
    const col=j===0?dark:j<3?k%2?c:dark:j<5?k%2?lip:c:j===5?0xffdea6:
      j>8?0xb2bcdb:nacre(a*2.073+.9*j);
    return [s*w*u*taper,h+flute+.014*s*Math.sin(3*a+.468),ext*(1+s*v),
      u*(j<4?1:-.248),normal,v*(j<4?1:-.248),col];
  };
  const point=(u)=>m.vertex(...u);
  surface(m,F.glaze,()=>{
    let last=Array.from({length:n},(_,i)=>ring(0,i));
    for(let j=1;j<path.length;j++){
      const next=last.map((_,i)=>ring(j,i));
      for(let i=0;i<n;i++){
        const k=(i+1)%n;
        if(j!==1){point(last[i]);point(last[k]);point(next[i]);}
        if(j!==path.length-1){point(next[i]);point(last[k]);point(next[k]);}
      }
      last=next;
    }
  });
  if(abalone&&!lod)for(let i=0;i<6;i++){
    const [x,y,z]=ring(5,i+6);
    m.ellipsoid(x,y+.003,z,.019,.009,.017,0x392533,6,4);
  }
}
export function oyster(m,x,y,z,scale,open,c,lod,withPearl) {
  m.group(x,y,z,.119,()=>{
    valve(m,c,false,lod);
    m.group(0,open?.051:.172,open?.021:0,0,()=>valve(m,c,false,lod),
      1,open?-1.94:0,Math.PI);
    if(withPearl){
      surface(m,F.crystal,()=>{
        m.group(0,.146,.253,0,()=>{
          m.lathe([[-.122,0,0,0xa180b7],[-.108,.061,.061,0xe2a4c2],[-.067,.104,.104,0xffc08f],
            [-.01,.124,.124,0xffe2bf],[.034,.119,.119,0xe7dcf8],[.078,.093,.093,0xdadcff],
            [.113,.051,.051,pearl],[.126,0,0,pearl]],16,true,true);
          if(!lod)m.ellipsoid(-.042,.066,.089,.027,.023,.021,pearl,6,4);
        });
      });
    }
  },scale);
}
export function abalone(m,lod){
  for(let j=0;j<3;j++){
    const a=j===0?.211:j===1?-.521:.56;
    m.group(j===0?-.08:j===1?-.274:.189,j===0?.316:.191,j===0?-.282:-.113,a,
      ()=>valve(m,0x8e572e,true,lod),j===0?.927:.744,j===0?.531:.2,.098*j);
  }
}
export function scallop(m,x,y,z,a,size,c,lod) {
  m.group(x,y,z,a,()=>{
    // Radiating ribs and alternating growth bands wrap around a convex fan.
    const n=lod?12:24,s=lod?4:8;
    const point=(j,i)=>{
      const u=i/n-.5,b=u*2.437,t=j/s;
      const r=.336*t*(1-.32*u*u+.044*(i%2));
      const x=Math.sin(b),y=Math.cos(b),hi=i%2;
      const col=j===s?0xffda87:j%3===1?mix(c,0xe88547,.605):hi?mix(c,pearl,.442):mix(c,0x883627,.256);
      return [x*r,y*r,(.041+.082*(1-u*u*3))*Math.sin(t*Math.PI*.936)+.017*t*hi,x*.444,-Math.cos(t*Math.PI),.7,hi?col:mix(c,col,.671)];
    };
    surface(m,F.glaze,()=>{
      for(let i=0;i<n;i++)for(let j=0;j<s;j++){
        const a=point(j,i),b=point(j,i+1),f=point(j+1,i),g=point(j+1,i+1);
        if(j){m.vertex(...a);m.vertex(...b);m.vertex(...f);}
        m.vertex(...b);m.vertex(...g);m.vertex(...f);
      }
    });
  },size,-.205);
}

export function cowrie(m,x,y,z,a,s,lod){
  m.group(x,y,z,a,()=>{
    surface(m,F.glaze,()=>{
      m.ellipsoid(0,0,0,.175,.118,.269,0xd58b33,12,7);
      for(const d of sides) {
        m.curve([[0,.04,-.246,.012,jute],[.043*d,.069,-.127,.056,0xfdb773],
          [.061*d,.086,0,.064,pearl],[.051*d,.073,.134,.05,0xffdb95],[0,.02,.261,.007,jute]],8);
        if(lod)continue;
        for(let j=-5;j<=5;j++){
          const t=j/6,v=Math.sqrt(1-t*t);
          m.ellipsoid(d*.026,.121*v,.211*t,.025,.019,.009,0xffce93,5,3);
          m.ellipsoid(.136*d*v,.078*v,.216*t,.019,.014,.023,j%2?0x6c3525:0x875020,6,4);
        }
      }
      m.ellipsoid(0,.098,0,.018,.028,.218,0x4a1b1c,9,4);
    });
  },s,.107,.33);
}
export function spiral(m,x,y,z,size,turn,lod){
  m.group(x,y,z,turn,()=>{
    const n=lod?24:52,row=[];
    for(let i=0;i<=n;i++){
      const t=i/n,a=t*13.18,r=.008+.162*t*t;
      row.push([Math.sin(a)*r,Math.cos(a)*r,.142*(1-t*t),.011+.113*t*t,nacre(t*11.7)]);
    }
    surface(m,F.glaze,()=>m.sweep(row,lod?7:12,true));
    if(!lod)for(let j=1;j<9;j++){
      const a=6.662+j*.697,v=a/13.18,r=.008+.162*v*v;
      const p=[Math.sin(a)*r,Math.cos(a)*r,.142*(1-v*v)];
      m.group(...p,0,()=>m.group(0,0,0,Math.PI*.5,()=>{
        const s=.012+.113*v*v;
        m.rod(0,0,-.006,0,0,.006,s,0xf8c47e,14);
      }),1,0,-a);
    }
  },size,-.418);
}
