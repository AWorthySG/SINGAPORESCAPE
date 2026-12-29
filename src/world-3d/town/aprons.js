// Stallholders' aprons share the shirt surface. Straps, the sag in the
// pocket and the knot behind it follow the same seams at every size.
import {piping,sheet,tint} from '../../preview-3d/modelling.js';
import {bead,brass,gold,ink,pearl,sides} from '../../preview-3d/models/figure.js';
import {finish,surface} from '../../preview-3d/surfaces.js';

function gingham(m,front,c,edge){
  // Duplicate the edge along each change of colour so the checks stay
  // sharp on a curved apron. Use fewer, broader squares in a crowd.
  const n=m.coarse?8:12,h=m.coarse?5:7;
  for(let i=0;i<n;i++)for(let j=0;j<h;j++){
    const ink=i%2?j%2?c:0xff7761:j%2?0xff8769:edge;
    sheet(m,(u,v)=>front((u+i)/n,(v+j)/h),2,2,tint(ink,.914+.062*j/h+.031*Math.sin(i*1.62)));
  }
}

function tie(m,g,c,wide){
  // Folded tape turns back on itself, then falls in two loose ends.
  for(const d of sides){
    const loop=(u,v)=>{
      const a=u*6.2832;
      return g(Math.PI+d*(.187-.141*Math.cos(a)),.527+.073*Math.sin(a)+.074*(v-.5),
        .116+.049*Math.sin(a)+.006*Math.sin(v*6.2832));
    };
    const tail=(u,v)=>g(Math.PI+d*(.098+.327*u-.069*Math.cos(4*u)+.139*(v-.5)),
      .522-u*(d>0?.309:.357)+.048*Math.sin(4*u),.068+.058*(1-u)+.023*Math.sin(7*u+v));
    for(const f of [loop,tail]){
      sheet(m,f,m.coarse?9:19,4,(u,v)=>tint(c,.863+.17*Math.sin(v*3.142)),d<0);
      if(!m.coarse)piping(m,t=>f(t,.093),17,.006,tint(c,1.236),5);
    }
  }
  m.group(...g(Math.PI,.521,.132),Math.PI,()=>{
    m.ellipsoid(0,0,.009,.052,wide?.059:.048,.046,c,11,6);
    m.curve([[-.024,-.043,.023,.009,tint(c,.758)],[-.009,0,.057,.007],[.018,.049,.033,.005]],5);
  });
}

function seedling(m,c){
  m.curve([[0,-.046,.015,.005,c],[0,.011,.016,.008],[-.006,.04,.014,.003]],6);
  for(const d of sides){
    const h=d>0?.04:.013;
    const leaf=(u,v)=>[d*(.004+.081*u),h-.019+.065*u+.053*Math.sin(u*3.142)*(v-.5),
      .008+.023*Math.sin(u*3.142)*Math.sin(v*3.142)];
    sheet(m,leaf,6,4,(u,v)=>tint(c,.847+.191*v+.099*u),d<0);
    if(!m.coarse)piping(m,t=>leaf(t,.49),5,.004,tint(c,1.351),4);
  }
}

function tools(m,f){
  for(const i of [-1,0,1]){
    m.group(...f(.264+.241*i,.97),-.278+.32*i,()=>{
      const steel=0x92b3c2;
      m.frustum(0,.037,-.012,.016,.017,.084,i?steel:0x944629,7);
      if(i>0)m.block(0,.084,-.012,.058,.042,.037,steel,.008);
      else if(i<0)for(const d of sides){
        m.group(0,.098,-.011,0,()=>m.ellipsoid(.013*d,.023,0,.014,.042,.009,steel,7,4),1,0,-d*.37);
      }else m.frustum(0,.074,-.012,.027,.021,.047,gold,7);
    },1,0,-i*.237);
  }
}

export function vendor(m,s,g,c,edge){
  const {id}=s;
  const plant=id==='town_transit_leena'||id==='town_kranji_iman'||id==='town_marina_celia';
  const checked=id==='hawker',forge=id==='town_rift_idris',pot=id==='town_temasek_ming';
  const work=forge||pot,linen=id==='life_ah_huat'||id==='town_punggol_fen'||id==='moral_rival_stall';
  const waist=id==='rq_kumar'||id==='town_kampong_faris',sale=id==='shopkeeper';
  const half=waist||id==='town_ubin_siew'||id==='town_kranji_hoon';
  const wide=checked||id==='life_auntie_kim'||id==='homecoming_life_auntie_kim';
  const top=half?.546:work?.848:sale?.932:.879;
  const bottom=waist?.127:.053;
  const w=wide?1.558:waist?1.342:1.193;
  const front=(u,v,z=0)=>{
    const a=(2*u-1)*(w-(w-(wide?.833:half?1.117:.574))*v*v);
    const h=bottom+v*(top-bottom)+.049*(2*u-1)**2+(half?0:.046)*v*(.54-Math.sin(Math.PI*u));
    const dart=Math.cos(5*Math.PI*u+.277*v)*(.004+.006*(1-v));
    return g(a,h,.041+.031*(1-v)+dart+z);
  };
  const light=tint(c,1.228),dark=tint(c,.641);
  const seam=linen?0xe3c7bc:checked?0xbf272a:work?edge:plant?0x9ecb54:tint(c,.783);
  const strap=c===0xfff9f3?0xf6e7e1:work?0x673020:checked?pearl:light;
  sheet(m,(u,v)=>g(u*6.2832,.463+.12*v,.017+.018*Math.sin(3.142*v)),m.coarse?16:32,4,
    (u,v)=>tint(c,.782+.213*Math.sin(v*3.142)));
  if(checked)gingham(m,front,c,edge);
  else sheet(m,front,m.coarse?12:24,m.coarse?6:12,
    (u,v)=>tint(c,.923+.063*v+.055*Math.cos(5*Math.PI*u+.277*v)));
  for(const k of [0,1]){
    piping(m,u=>front(u,k),21,.011,seam);
    piping(m,v=>front(k,v),14,.009,dark,5);
    if(!m.coarse)piping(m,t=>front(t,.029+.937*k,.003),19,.004,edge,4);
  }
  if(!half)for(const d of sides){
    const side=d<0?0:1,span=wide?.764:.486;
    const belt=(u,v)=>{
      const a=d*(span+u*(3.72-span)+.148*(v-.5));
      const h=.88+.099*Math.sin(Math.PI*u)-.373*u**3;
      return g(a,h,.027+.026*Math.cos(2*u)**2+.008*Math.sin(Math.PI*v));
    };
    sheet(m,belt,m.coarse?14:28,3,(u,v)=>tint(strap,.816+.227*Math.sin(v*3.14)),d>0);
    piping(m,t=>belt(t,.138),22,.006,tint(strap,.733),5);
    const u=.074+.852*side;
    m.group(...front(u,.935,.009),span*d,()=>{
      m.rod(0,0,-.006,0,0,.011,.025,work?brass:seam,9);
      bead(m,0,0,.013,.018,work||sale?gold:edge);
    });
  }
  if(half||linen){
    const belt=(u,v)=>g(2.658*u-1.329,.441+.112*v,.089+.016*Math.sin(3.142*v));
    sheet(m,belt,m.coarse?14:24,4,(u,v)=>tint(waist?0x616b26:c,.804+.215*Math.sin(v*3.142)));
    for(const h of [.01,.983])piping(m,u=>belt(u,h),22,.008,waist?0x92983b:seam);
  }
  if(waist){
    m.group(...g(.12,.49,.104),.12,()=>{
      m.block(0,0,0,.108,.078,.022,brass,.009);
      m.block(0,0,.012,.074,.047,.018,0x604228,.006);
    });
  }
  const pocket=(u,v)=>{
    const l=checked?.192:work?.347:waist?.273:.241;
    const y=half?.092:checked?.184:.149,h=half?.434:linen?.276:checked?.318:.377;
    const sag=Math.sin(Math.PI*u);
    return front(.5+(2*u-1)*l,y+h*v-.044*sag+.052*(2*u-1)**4,.016+.035*sag+.017*waist);
  };
  const pocketDye=checked?0xffe6b0:linen?pearl:tint(c,.819);
  sheet(m,pocket,m.coarse?9:18,5,(u,v)=>tint(pocketDye,.883+.162*v+.086*Math.sin(u*3.14)));
  for(const k of [0,1]){
    piping(m,u=>pocket(u,k),13,k?.012:.007,k?seam:dark,5);
    piping(m,v=>pocket(k,v),7,.007,dark,5);
  }
  if(work){
    for(const i of [1,2])piping(m,t=>pocket(i/3,t),8,.008,edge,5);
    if(forge)surface(m,finish.metal,()=>tools(m,pocket));
  }
  if(plant)m.group(...pocket(.5,.414),0,()=>seedling(m,edge),1.22);
  if(!m.coarse&&(sale||linen||checked||work)){
    for(let j=0;j<13;j++)piping(m,t=>pocket((j+.157+.572*t)/13,.843),2,.0037,edge,4);
  }
  if(!work)tie(m,g,strap,wide);
  else for(let j=0;j<5;j++)bead(m,...g(Math.PI+j*.121-.24,.506,.039),.016,brass);
  if(id==='life_ah_huat'){
    m.curve([[-.283,.823,.199,.006,ink],[-.252,.869,.246,.008],[-.217,.897,.271,.005]],5);
    for(let i=0;i<2;i++){
      const x=-.247+.034*i,y=.865+.021*i,z=.248+.027*i;
      m.rod(x-.018,y+.021,z-.014,x+.013,y-.021,z+.011,.005,ink,5);
    }
  }
}
