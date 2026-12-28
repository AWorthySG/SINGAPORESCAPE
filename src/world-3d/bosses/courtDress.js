import {surface,finish} from '../../preview-3d/surfaces.js';
import {sheet,piping} from '../../preview-3d/modelling.js';
import {vane,vaneTip} from '../creatures/vanes.js';
import {blade} from '../creatures/foliage.js';
import {shade,sides,cream,gold,pearl,gleam,brass,bead,gem} from './forms.js';
import {tau} from './finish.js';

// Tailored underdress with a flared, pleated skirt. The fitted centre
// front drops into a longer train behind the queen.
function skirt(m,p,s,chip){
  const c=s.mask?0x4e1c75:s.sun?0xc76621:s.leaf?0x357d2d:0xffeced;
  const edge=s.bride?0xe2c6da:s.leaf?0x75a731:gold;
  const n=s.leaf?9:s.sun?11:s.mask?7:13;
  const r=s.mask?.354:s.sun?.297:s.leaf?.234:.31;
  const fabric=(u,v)=>{
    const a=tau*u;
    const f=Math.max(0,v-.103)*1.114;
    const twist=s.mask?1.81:s.sun?.846:s.bride?-.551:.106;
    const wave=Math.cos(a*n+f*twist+.17*Math.sin(4*a));
    const w=.118+(r-.118)*Math.pow(f,1.216)+(.012+.018*f)*wave;
    const raised=s.mask?.041*Math.cos(a*5+.7):s.bride?.018*Math.cos(a*7):.011*wave;
    const train=v*v*Math.max(0,-Math.cos(a));
    return [w*Math.sin(a),-.052-.371*v+raised*v*v-.021*train,
      w*.882*Math.cos(a)-train*(s.sun?.221:.143)];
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

function petals(m){
  for(let i=0;i<3;i++){
    const n=[11,9,7][i];
    const ring=[.192,.149,.107][i],width=[.099,.096,.083][i];
    const length=[.224,.237,.208][i];
    for(let j=0;j<n;j++){
      const a=(j+.412*i)*tau/n;
      const tint=[0x3d8127,0x74a829,0xb2ca2d][i];
      const hue=shade(tint,1+.14*Math.sin(6.818*j+2*i));
      m.group(0,-.226+.092*i,0,a,()=>{
        m.group(0,0,ring,0,()=>blade(m,length,width,.114,hue,.033*Math.cos(a*3),true,
          shade(hue,1.354)),1,.943+.13*Math.cos(3*a+i),.176);
      });
    }
  }
}

function panels(m,s){
  const dye=s.sun?0xf4aa29:s.bride?pearl:0x763096;
  const hem=s.sun?0xffe684:s.bride?0xe9d7ec:0xd280ff;
  const n=s.sun?7:s.mask?9:6;
  for(let j=0;j<n;j++){
    const a=(j+.5)*tau/n,offset=.031*Math.sin(7.36*j);
    const height=s.mask?-.31+offset:-.423+.016*Math.sin(a);
    const width=s.bride?.153:s.sun?.175:.113;
    const twist=s.mask?.124:s.sun?.046:-.014;
    const r=s.mask?.414:s.sun?.342:.361;
    m.group(0,0,0,a,()=>{
      const garment=vane(m,[
        [[-.037,-.033,.119],[.027,-.039,.117]],
        [[-.049,-.112,.136],[.069,-.117,.151]],
        [[-.084+twist*.23,-.202,.211],[.118+twist*.23,-.191,.206]],
        [[-width*.78+twist*.61,-.289,.261],[width*.901+twist*.61,-.261,.239]],
        [[-width+twist,height+.034,r-.03],[width+twist,height+.038,r-.021]],
        [[-width*.61+twist,height+.009,r+.02],[width*.482+twist,height+.014,r+.011]],
        [[twist-.015,height+.027,r+.049],[twist-.013,height+.022,r+.049]]
      ],j%2?dye:shade(dye,.864),s.sun?0x96431c:s.mask?0x3e175e:0xc9b2cc,
        {band:.061,vein:shade(dye,1.142),camber:.042});
      if(!m.coarse)for(const v of [.037,.943]){
        piping(m,u=>garment(u,v,.002),7,.004,hem,4);
        if(s.sun)for(let i=0;i<3;i++)bead(m,...garment(.629+i*.074,.72,.006),i===1?.014:.008,i===1?brass:hem);
      }
    });
  }
}
export function dress(m,p,s,chip){
  const {c,k}=p;
  const hem=s.leaf?0xa4cc4c:s.siren?0xffe2cb:s.bride?cream:s.mask?0xf1a4fe:gold;
  const silk=s.mask?0x552779:s.leaf?0x709726:s.diver?0x26557b:s.blue?0x319b90:s.moon?0x644c9a:c;
  surface(m,finish.cloth,()=>{
    m.lathe([[-.246,0,0,silk],[-.201,.166,.141,silk],[-.148,.135,.114,silk],
      [-.112,.129,.119,hem],[-.086,.148,.133,silk],[-.042,.178,.142,silk],
      [.006,.173,.123,silk],[.049,.111,.093,silk],[.069,.047,.063,k],[.081,0,0,silk]],16,true,true);
    if(!s.siren&&!s.diver){
      skirt(m,p,s,chip);
      if(!chip){
        if(s.leaf)surface(m,finish.leaf,()=>petals(m));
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
    if(!s.siren)gem(m,0,-.102,.142,.026,hem);
  });
}
