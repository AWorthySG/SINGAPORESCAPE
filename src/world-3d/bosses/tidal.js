import {moonFan,seaLace} from './surge.js';
import {surface,finish} from '../../preview-3d/surfaces.js';
import {sheet,piping} from '../../preview-3d/modelling.js';
import {vaneTip} from '../creatures/vanes.js';
import {sides,pearl,shade,ice,pink,gold,brass} from './forms.js';
import {tau} from './finish.js';
import {fin} from './fins.js';

// The outer lip flares away from the shell. A continuous spiral runs
// from its widest shoulder to the apex instead of a stack of beads.
export function conch(m,moon){
  surface(m,finish.horn,()=>{
    const blush=moon?0xf49a89:0x79cabb,coral=moon?0xbc5b49:0x41888e;
    const flare=t=>.088*(1-t)**.901+.002;
    m.lathe([[.023,.018,.018,coral],[.064,.046,.05,blush],[.109,.078,.072,pearl],
      [.13,.088,.088,pearl],[.171,.074,.071,blush],[.202,.056,.056,pearl],
      [.26,.028,.03,blush],[.308,.004,.004,pearl],[.314,0,0,coral]],m.coarse?9:18,true,true);
    const ridge=(t,h=0)=>{
      const a=t*tau*3.38,r=flare(t)+h;
      return [r*Math.sin(a),.124+t*.187,r*Math.cos(a)];
    };
    piping(m,t=>ridge(t,.001),m.coarse?21:54,t=>.016*(1-t)+.002,blush,6);
    if(!m.coarse)piping(m,t=>ridge(t,.004).map((q,i)=>i===1?q+.007*(1-t):q),
      44,t=>.011*(1-t)+.001,pearl,5);
    m.group(-.023,.102,.065,-.20,()=>{
      m.ellipsoid(0,0,0,.085,.061,.023,coral,11,5);
      m.ellipsoid(0,.006,.017,.064,.046,.012,0x9a4741,10,6);
      const mouth=t=>{
        const a=t*tau,r=.089+.012*Math.sin(a*3);
        return [Math.sin(a)*r,.068*Math.cos(a),.022+.008*Math.sin(a*4)];
      };
      piping(m,mouth,m.coarse?14:30,t=>.014-.006*Math.cos(t*tau),pearl,6);
    },1,.193,-.691);
  });
}

// A curl in the water. Sections follow the tail from waist to peduncle.
// The collar of each scale sits over its neighbour towards the fins.
export function flukes(m,p,s,chip){
  const {c,k,beat}=p;
  const tip=s.moon?0xbf94eb:0x25d3c9;
  const rim=s.moon?0xffcfea:0xbafceb;
  const skin=(u,v,lift=0)=>{
    const t=Math.min(1,Math.max(0,v)),theta=tau*u;
    const a=t*(s.moon?2.314:2.698)+.094*beat*t*t;
    const width=(.141-.106*t+.053*Math.sin(t*3.441))*(chip&&t>.61?.861:1);
    const upper=Math.sin(theta),front=Math.cos(theta),w=.192+width*upper+lift*upper;
    return [w*Math.cos(a)-.192,-w*Math.sin(a),
      .031+.083*t+(width*1.04+lift)*front+.028*beat*t];
  };
  surface(m,finish.scale,()=>{
    sheet(m,skin,m.coarse?12:24,m.coarse?10:21,(u,v)=>shade(
      Math.sin(tau*u)<-.796?rim:v>.616?k:c,.817+.193*Math.cos(tau*u)+.124*v),true);
    if(!chip&&!m.coarse){
      for(let j=0;j<9;j++)for(let i=-4;i<=4;i++) {
        const u=(i+.5*(j%2))*.067,v=.098+.093*j;
        const at=(a,t)=>skin(u+(a-.5)*.076,v+.124*t-.03*(2*a-1)**2,
          .002+.012*t*(1-(2*a-1)**2));
        const tint=(i+j)%4===0?tip:(i+2*j)%3===1?k:c;
        sheet(m,at,4,2,(f,h)=>shade(tint,.942+.168*h),true);
        if(i>=-2&&i<=2)piping(m,u=>at(u,1),4,.0028,shade(tint,1.471),4);
      }
    }
    for(const end of [0,1]){
      const a=skin(0,end),b=skin(.5,end);
      const point=a.map((v,i)=>(v+b[i])/2);
      const segments=m.coarse?12:24;
      for(let i=0;i<segments;i++)m.tri(point,skin(i/segments,end),skin((i+1)/segments,end),end?k:c);
    }
    if(chip)return;
    const base=skin(.25,1),x=base[0],h=base[1],z=base[2];
    if(!p.form?.lair){
      if(s.moon)return moonFan(m,p,x,h,z);
      seaLace(m,p,skin);
    }
    for(const d of sides){
      const pairs=[];
      for(let i=0;i<=8;i++){
        const t=i/8,r=Math.sin(Math.PI*t);
        const rise=s.moon?.208:.278;
        const end=[x-.128-.046*r-.029*Math.sin(t*5.36),h-.079+rise*t+.042*d,
          z+d*(.041+.157*t+.046*r)+.046*beat];
        pairs.push([[x+.041*t,h+.02*t,z+.01*d*t],end]);
      }
      fin(m,pairs,tip,k,.009,s.moon?pink:ice);
      vaneTip(m,[x+.016,h-.014,z],[x-.081,h+.024,z+.112*d],
        [x-.167,h+.081+.108*d,z+.159*d],[.024,.043,.015],tip,rim);
      const [u,y,w]=skin(.25,.343);
      vaneTip(m,[u-.011,y+.067,w],[u+.019,y-.026,w+.04*d],
        [u-.066,y-.097,w+.049*d],[.037,.039,.021],tip,k);
    }
  });
}

export function scallop(m,r,chip){
  m.group(0,0,0,0,()=>{
    const shell=(u,v)=>{
      const a=2.472*(u-.5);
      const l=(.482-.066*Math.pow(2*u-1,2)+.011*Math.cos(11*tau*u))*v;
      return [Math.sin(a)*l,Math.cos(a)*l,.113*Math.sin(Math.PI*v)+.048*v+.022*Math.cos(u*11*tau)*v];
    };
    const n=m.coarse?22:66;
    surface(m,finish.horn,()=>{
      for(const back of [false,true])sheet(m,shell,n,7,(u,v)=>{
        const hue=back?0xe49f92:v>.911?0xffc799:0xffeae0;
        return shade(hue,.954+.082*Math.cos(11*tau*u));
      },back);
      piping(m,u=>shell(u,1),n,.012,gold);
      for(let i=0;i<=11;i++)
        piping(m,t=>shell(i/11,t),6,t=>.005+t*.007,i%2?pearl:0xffd0be);
      if(!chip)for(let j=0;j<=11;j++){
        const [x,y,z]=shell(j/11,1);
        m.ellipsoid(x,y,z,.018,.016,.021,j%2?brass:pearl,8,5);
      }
    });
  },r/.481);
}
