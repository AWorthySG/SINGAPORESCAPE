import {surface,finish} from '../../preview-3d/surfaces.js';
import {sheet,piping} from '../../preview-3d/modelling.js';
import {vane,vaneTip} from '../creatures/vanes.js';
import {mix} from '../../preview-3d/carpentry.js';
import {bloom} from './ringlets.js';
import {shade,sides,cream,gold,brass,pearl,gleam,bead,gem} from './forms.js';
import {tau} from './finish.js';

// Tailored underdress with a flared, pleated skirt. The fitted centre
// front drops into a longer train behind the queen.
function skirt(m,p,s,chip){
  const c=s.mask?0x4e1c75:s.sun?0xc76621:s.leaf?0x357d2d:0xffeced;
  const edge=s.bride?0xe2c6da:s.leaf?0x75a731:gold;
  const n=s.leaf?9:s.sun?11:s.mask?7:13;
  const r=s.mask?.354:s.sun?.338:s.leaf?.249:.31;
  const fabric=(u,v)=>{
    const a=tau*u;
    const f=Math.max(0,v-.103)*1.114;
    const twist=s.mask?1.81:s.sun?.846:s.bride?-.551:.106;
    const wave=Math.cos(a*n+f*twist+.17*Math.sin(4*a));
    const w=.118+(r-.118)*Math.pow(f,1.216)+(.012+.018*f)*wave;
    const raised=s.mask?.041*Math.cos(a*5+.7):s.bride?.018*Math.cos(a*7):.011*wave;
    const train=v*v*Math.max(0,-Math.cos(a));
    return [w*Math.sin(a),-.052-.371*v+raised*v*v-.021*train,
      w*.882*Math.cos(a)-train*(s.sun?.29:.143)];
  };
  const across=n*(m.coarse?3:6);
  sheet(m,fabric,across,m.coarse?5:11,(u,v)=>{
    const panel=Math.cos(Math.PI*u*2*n+.83*v);
    return shade(c,.944+.132*panel+v*.076);
  },true);
  if(!s.leaf){
    piping(m,u=>fabric(u,1),across,.011,edge);
    if(!chip&&!m.coarse){
      piping(m,u=>fabric(u,.894),across,.005,s.mask?0xeb91f9:edge);
      for(let j=0;j<n;j++){
        const v=(j+.5)/n;
        const [x,y,z]=fabric(v,.948);
        if(s.sun||s.mask)gem(m,x*1.026,y,z*1.03,j%2?.012:.017,j%2?gleam:gold);
        else bead(m,x,y,z,.014,pearl);
      }
    }
  }
}

// Each leaf has a convex midrib, a rolled underside and a fluted
// tip. Sweep the back tier out and away from the body as a train.
function petals(m,flared){
  const broad=flared?1:.87;
  for(let i=0;i<3;i++){
    const n=[13,10,7][i],width=[.119,.122,.107][i];
    for(let j=0;j<n;j++){
      const angle=(j+.458*i)*tau/n,back=Math.max(0,-Math.cos(angle));
      const tint=[0x24713b,0x66a82d,0xa1cd31][i];
      const hue=shade(tint,1+.113*Math.sin(11.31*j+1.76*i));
      const base=shade(hue,.662),sun=mix(hue,0xeaf36a,.441);
      const sweep=.047*Math.sin(5*angle+.423);
      const length=[.257,.226,.179][i]+.023*Math.cos(3*angle+.38*i);
      m.group(0,-.19+.084*i,0,angle,()=>{
        const start=.156-.017*i;
        const at=(u,v)=>{
          const x=2*u-1,q=Math.sin(v*Math.PI);
          const spread=.164+q*.901-.148*v;
          const y=-length*(v*.806+v*v*.194);
          const z=start+broad*(.195-.021*i)*v**.831+.086*q+back*(.091+.065*back)*v;
          return [x*width*spread+sweep*v*v,y+.026*x*q+.032*back*v*v,
            z-.059*x*x*q+.012*Math.pow(1-Math.abs(x),5)*q];
        };
        const lines=m.coarse?4:8,steps=m.coarse?5:8;
        sheet(m,at,lines,steps,(u,v)=>{
          const a=Math.abs(2*u-1);
          if(a<.01)return sun;
          if(a>.951||v<.19)return base;
          const fork=Math.cos(21.2*(v-.23*a));
          return mix(hue,sun,Math.max(0,.139+.207*fork+.18*v));
        },true);
        if(!m.coarse&&i<2){
          piping(m,t=>at(.5,.066+t*.87),6,t=>.0037-.003*t,sun,4);
          for(const d of sides){
            const left=at(.5,.274),right=at(.87*d*.5+.5,.503);
            m.sweep([[...left,.0028,sun],[...at(.5+.281*d,.379),.0021,sun],
              [...right,.0004,sun]],4,true);
          }
        }
      });
    }
  }
  // Two small sprays at the waist repeat the shape of the headdress.
  if(m.coarse!==2)for(const d of sides){
    m.group(d*.149,-.183,.304,.48*d,()=>{
      bloom(m,.043,0xff948d,pearl);
      if(!m.coarse)m.group(d*.048,.024,-.009,0,()=>bloom(m,.031,0xffeeab,pearl));
    },1,-.381,d*.381);
  }
}

// Couch a repeating flower in gold thread onto the actual folded silk.
// Each petal is an inlay. It turns with the panel and narrows at the tip.
function brocade(m,at,hem,j){
  if(m.coarse===2)return;
  const high=0xffdd74,low=0xe38825;
  const thread=(u,v)=>at(u,v,.009);
  for(const v of [.056,.936])
    piping(m,u=>thread(.07+u*.801,v),8,.006,hem,4);
  if(m.coarse)return;
  const centre=.574+(j%2?.004:-.02);
  const petal=(u,v,du,dv,w)=>{
    const p=at(u,v,.009),q=at(u+du,v+dv,.009);
    const l=Math.hypot(du,dv)||1;
    const point=(s,t)=>at(u+du*s+dv*w*t/l,v+dv*s-du*w*t*1.82/l,.012);
    const lobe=point(.52,1),other=point(.52,-1),ridge=point(.54,0);
    ridge[2]+=.006;
    m.tri(p,lobe,ridge,low);m.tri(p,ridge,other,high);
    m.tri(lobe,q,ridge,hem);m.tri(ridge,q,other,high);
  };
  for(let i=0;i<6;i++){
    const angle=tau*i/6;
    petal(centre,.515,.095*Math.cos(angle),.191*Math.sin(angle),.029);
  }
  bead(m,...at(centre,.515,.019),.012,gleam);
  for(const d of sides){
    const vine=t=>thread(.25+.521*t,.5+d*(.266+.07*Math.sin(t*9.6)));
    piping(m,vine,11,.0039,high,4);
    for(let k=0;k<3;k++)petal(.291+.157*k,.5+d*(.224-.023*k),.071,d*.103,.018);
  }
  piping(m,t=>thread(.743+.062*Math.sin(t*Math.PI),.071+.858*t),10,.007,hem,4);
}
function panels(m,s){
  const dye=s.sun?0xa6271e:s.bride?pearl:0x763096;
  const hem=s.sun?0xffe684:s.bride?0xe9d7ec:0xd280ff;
  const n=s.sun?8:s.mask?9:6;
  for(let j=0;j<n;j++){
    const a=(j+.5)*tau/n,offset=.031*Math.sin(7.36*j);
    const height=s.mask?-.31+offset:s.sun?-.454+.01*Math.sin(3*a):-.423+.016*Math.sin(a);
    const width=s.bride?.153:s.sun?.174:.113;
    const twist=s.mask?.124:s.sun?.046:-.014;
    const r=s.mask?.414:s.sun?.386+.148*Math.max(0,-Math.cos(a)):.361;
    m.group(0,0,0,a,()=>{
      const garment=vane(m,[
        [[-.037,-.033,.119],[.027,-.039,.117]],
        [[-.049,-.112,.136],[.069,-.117,.151]],
        [[-.084+twist*.23,-.202,.211],[.118+twist*.23,-.191,.206]],
        [[-width*.78+twist*.61,-.289,.261],[width*.901+twist*.61,-.261,.239]],
        [[-width+twist,height+.034,r-.03],[width+twist,height+.038,r-.021]],
        [[-width*.61+twist,height+.009,r+.02],[width*.482+twist,height+.014,r+.011]],
        [[twist-.015,height+.027,r+.049],[twist-.013,height+.022,r+.049]]
      ],j%2?dye:shade(dye,.864),s.sun?0xf6b838:s.mask?0x3e175e:0xc9b2cc,
        {band:.061,vein:shade(dye,1.142),camber:.042});
      if(s.sun)brocade(m,garment,hem,j);
      else if(!m.coarse)for(const v of [.037,.943])piping(m,u=>garment(u,v,.002),7,.004,hem,4);
    });
  }
}
export function dress(m,p,s,chip){
  const {c,k}=p;
  const hem=s.leaf?0xa4cc4c:s.siren?0xffe2cb:s.bride?cream:s.mask?0xf1a4fe:gold;
  const silk=s.mask?0x552779:s.leaf?0x709726:s.diver?0x26557b:s.blue?0x319b90:s.moon?0x644c9a:s.sun?0x9e2721:c;
  surface(m,finish.cloth,()=>{
    m.lathe([[-.246,0,0,silk],[-.201,.166,.141,silk],[-.148,.135,.114,silk],
      [-.112,.129,.119,hem],[-.086,.148,.133,silk],[-.042,.178,.142,silk],
      [.006,.173,.123,silk],[.049,.111,.093,silk],[.069,.047,.063,k],[.081,0,0,silk]],16,true,true);
    if(!s.siren&&!s.diver){
      skirt(m,p,s,chip);
      if(!chip){
        if(s.leaf)surface(m,finish.leaf,()=>petals(m,!p.form?.lair));
        else panels(m,s);
      }
    }
    if(chip)return;
    for(const d of sides){
      vaneTip(m,[.136*d,.011,.04],[d*.078,-.036,.138],[.02*d,-.108,.121],
        [.047,.011,-.026*d],s.leaf?0xb3d539:hem,s.siren?pearl:shade(silk,.76));
      if(s.siren)for(let j=0;j<3;j++)vaneTip(m,[0,-.119,.132],[d*(.041+j*.024),-.072,.159],
        [d*(.074+.041*j),-.012-.019*j,.119],[.034,.004,.002],s.moon?0xd9a9e9:0x92d5bf,pearl);
    }
    if(s.sun||s.leaf){
      for(const d of sides){
        if(s.sun){
          m.curve([[.147*d,.018,.086,.01,brass],[.108*d,-.026,.144,.019,gold],
            [.037*d,-.082,.183,.017,gleam],[.013*d,-.102,.177,.006,gold]],6);
        }else{
          surface(m,finish.leaf,()=>{
            vaneTip(m,[0,-.065,.177],[.101*d,-.019,.191],[.202*d,-.05,.125],
              [0,.039,.002],0x93c922,0x375e21);
            vaneTip(m,[0,-.065,.171],[.071*d,-.094,.215],[.119*d,-.168,.243],
              [.043*d,-.011,0],0xbce042,0x476a28);
          });
        }
      }
      gem(m,0,s.sun?-.087:-.063,s.sun?.198:.204,s.sun?.048:.045,s.sun?0xffc62e:0xffba31);
    }else if(!s.siren)gem(m,0,-.102,.142,.026,hem);
  });
}
