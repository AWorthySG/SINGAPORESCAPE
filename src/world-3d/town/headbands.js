import {piping,sheet,tint} from '../../preview-3d/modelling.js';
import {finish,surface} from '../../preview-3d/surfaces.js';
import {bead,brass,gold,gleam,ink,leather,pearl,sides,tau} from '../../preview-3d/models/figure.js';

const navy=0x17274b,scarlet=0xcf1933;
export function bandanna(m,s){
  const {id,cap}=s;
  const scarf=id==='life_ah_huat',plain=id==='story_messenger',low=plain||scarf;
  const tied=cap==='kerchief',top=cap==='bowtie',dots=id==='town_temasek_meiqi';
  const c=scarf||dots?scarlet:plain||tied?pearl:id==='town_kranji_nasreen'?0x74a63e:0xf4a51a;
  const light=tint(c,1.288),dark=tint(c,.613);
  // Bands are tucked under the knot. A shallow crease broadens towards
  // the opposite ear and the raised hem casts the thin line below it.
  const band=(u,v,bias=0)=>{
    const a=tau*u,side=Math.sin(a),z=Math.cos(a);
    const slack=.007*Math.sin(v*10.122+a*2)+.003*Math.cos(7*a+3*v);
    const y=(low?1.284:1.292)+(low?.124:.099)*v+.027*side+.017*Math.sin(a*3+.482*v);
    const head=Math.sqrt(Math.max(0,1-((y-.96)/.551)**2));
    const radius=(low?.371:.412)*head+.03+slack+bias;
    const fullness=low?.017:Math.max(0,-z)*.062+.019*Math.abs(side);
    return [(radius+fullness)*side,y,(radius+fullness)*z*.935-(low?.019:.048)];
  };
  sheet(m,band,m.coarse?20:42,m.coarse?4:9,(u,v)=>tint(c,.907+.126*Math.sin(v*8.54+u*tau*2)));
  for(const k of [0,1]){
    piping(m,u=>band(u,k,.003),37,.011,k===0?dark:light);
    sheet(m,(u,v)=>band(u,k,-.051*v),22,1,tint(c,.726),!k);
  }
  if(dots)for(let i=0;i<(m.coarse?12:24);i++){
    const u=i/(m.coarse?12:24);
    m.group(...band(u,.339+i%2*.336,.005),u*tau,()=>m.ellipsoid(0,0,0,.018,.018,.01,pearl,7,4));
  }
  if(scarf)m.lathe([[1.321,.3,.261,dark,-.037],[1.423,.286,.269,c,-.062],
    [1.477,.224,.211,c,-.045],[1.517,.147,.138,c,-.043],[1.538,.089,.082,light,-.03],
    [1.541,0,0,c,-.029]],22,true,true);
  const pos=top?[-.129,1.454,.26]:low?[-.312,1.319,.017]:[-.344,1.314,.09];
  m.group(...pos,top?-.166:-.601,()=>{
    for(const d of sides){
      const flap=(u,v,b=0)=>{
        const w=(v-.5)*2,fold=.013*Math.cos(5*v+.451*u);
        const r=(.041+.062*Math.sin(u*2.723))*(top?.866:.845);
        const l=u*(top?.173:.211)-.039*w*w;
        return [top?l*d:-l-.041*w*d,(top?.084:.136)*u*(top?1:d)+w*r,fold+.012*u+.019*w*w+b];
      };
      sheet(m,flap,9,7,(_,v)=>tint(c,.831+.297*Math.sin(v*3.14)),!top||d<0);
      sheet(m,(u,v)=>flap(u,v,-.032),8,6,dark,top&&d>0);
      for(const k of [0,1])piping(m,t=>flap(t,k,-.012),9,.017,k?light:dark,5);
      piping(m,t=>flap(1,t,-.009),8,.017,c);
      piping(m,t=>flap(t*.868,.364),9,t=>.012*(1-t),dark);
    }
    m.block(0,.003,.019,.093,.124,.091,c,.027);
    piping(m,t=>[-.015+.031*t,.053-.104*t,.067],5,.008,light);
  },1,0,top?-.185:.228);
}

export function toque(m){
  const base=0xe8dcca,white=0xfffbf0;
  m.group(0,1.37,-.03,-.102,()=>{
    const rise=(u,v,b=0)=>{
      const a=tau*u,t=Math.sin(Math.PI*v),x=Math.sin(a),z=Math.cos(a);
      const w=.376*(1-.028*v)+.013*Math.sin(12*a)*t+b;
      return [w*x,-.061+.17*v+.012*Math.sin(a*3),w*.93*z];
    };
    sheet(m,rise,32,6,(u,v)=>tint(base,.906+.139*v+.041*Math.sin(u*12*tau)));
    for(const k of [.038,.229,.922])piping(m,t=>rise(t,k,.004),32,.008,k<.2?0xbd9588:white);
    const cap=(u,v)=>{
      const a=u*tau,f=v*1.569,r=Math.cos(f);
      const puff=.058*Math.sin(v*4.077);
      const dart=(.047+.029*Math.cos(6*a))*(.266+Math.sin(v*2.9))+.017*Math.cos(3*a);
      const w=(.346+puff+dart)*r;
      return [Math.sin(a)*w,.096+.266*Math.sin(f)+dart*r*.542,Math.cos(a)*w*.94];
    };
    sheet(m,cap,m.coarse?24:54,m.coarse?7:14,
      (u,v)=>tint(white,.858+.147*v+.047*Math.cos(6*tau*u)));
    if(!m.coarse)for(let j=0;j<6;j++)piping(m,t=>cap((j+.5)/6,t*.899),15,
      t=>.006*(1-t),0xd0b5a0);
  },1,0,-.159);
}

export function goggles(m,s) {
  const dive=s.cap==='diver',safety=s.id==='rq_darren';
  const frame=dive?0x5c98ba:safety?0x1f2941:s.id==='town_marina_wei'?0xaf8851:gold;
  if(dive)m.lathe([[1.181,.318,.253,navy,-.14],[1.311,.38,.316,navy,-.072],
    [1.439,.327,.304,navy,-.047],[1.53,.221,.19,navy,-.035],[1.593,.087,.055,navy],
    [1.601,0,0]],m.coarse?14:25,true);
  const belt=(u,v)=>{
    const a=u*tau,w=dive?.375:.403;
    return [Math.sin(a)*w,1.211+.118*Math.cos(a)+v*.073,Math.cos(a)*w*.947-.041];
  };
  sheet(m,belt,m.coarse?16:31,3,dive?navy:leather);
  for(const k of [.075,.926])piping(m,t=>belt(t,k),27,.007,ink);
  surface(m,finish.metal,()=>{
    const n=m.coarse?12:20;
    for(const d of sides){
      const x=dive?.145:.164;
      m.group(x*d,dive?1.363:1.386,dive?.253:.289,d*.37,()=>{
        const rx=dive?.158:.148,ry=dive?.113:.125;
        const point=(u,v)=>{
          const a=tau*u;
          return [rx*Math.sin(a)*(1-.135*v),ry*Math.cos(a)*(1-.135*v),-.035+.117*v];
        };
        sheet(m,point,n,m.coarse?2:4,(_,v)=>v<.363?ink:frame,true);
        for(const k of m.coarse?[1]:[.227,.838,1])piping(m,t=>point(t,k),n,k===1?.018:.013,k===.838?ink:frame);
        surface(m,finish.crystal,()=>{
          const lens=(u,v)=>{
            const [x,y]=point(u,1);
            return [x*(1-v),y*(1-v),.078+.043*(2-v)*v];
          };
          sheet(m,lens,n,m.coarse?3:6,(u,v)=>{
            const f=Math.cos(tau*u)*(1-v);
            return f>.51?0x2e4366:f>.133?0x4f81ad:f>-.522?0x143362:0x4481a5;
          },true);
          m.curve([[-.084,.039,.097,.004,0xade7fc],[-.057,.064,.097,.014,pearl],
            [-.026,.068,.102,.01],[-.013,.067,.099,.002]],6);
          bead(m,.043,-.044,.114,.011,0x73d1e7);
        });
        m.block(.151*d,.011,.003,.044,.062,.067,ink,.011);
        bead(m,.149*d,.011,.038,.014,gleam);
      },1,-.237,d*.08);
    }
    m.curve([[-.058,1.361,.346,.022,brass],[0,1.397,.346,.024,frame],[.057,1.36,.346,.022,frame]],7);
  });
}
