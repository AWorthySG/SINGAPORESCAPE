// Cut the dress from the surface that the needlework follows. An angled
// hem or a tapered waist must carry its embroidery round to the back.
import {vendor} from './aprons.js';
import {piping,sheet,tint} from '../../preview-3d/modelling.js';
import {badge,bead,gold,gleam,ink,leather,pearl,sides,tau} from '../../preview-3d/models/figure.js';
import {finish,surface} from '../../preview-3d/surfaces.js';

const mix=(a,b,t)=>a+(b-a)*t;
export function cutCloth(m,k,silk,lower,hem){
  const jacket=k==='tang'||k==='coat'||k==='pocket';
  const bell=k==='stars'||k==='orchid'||k==='songket';
  const fan=k==='pleats'||k==='sari'||k==='scarf';
  const height=jacket?.239:.174;
  const garment=(a,v,extra=0)=>{
    const front=Math.max(0,Math.cos(a)),fold=Math.cos(13*a+.753*v),h=(1-v)**2;
    const darts=Math.sin(7*a-.817*v);
    const hemline=height+h*(.012*fold+.016*darts);
    const width=.464-.028*Math.sin(v*Math.PI)-.016*h;
    const flare=h*(bell?.047:fan?.037:jacket?-.047:.004);
    const ease=.008*fold*h+.006*darts+.009*Math.sin(5*a-v*6)*v;
    const radius=width+flare+ease+extra;
    const y=mix(hemline,.803-.083*front**3,v);
    return [Math.sin(a)*radius,y,.927*Math.cos(a)*radius];
  };
  const point=(u,v)=>garment(u*tau,v);
  const lit=(u,v)=>.94+.05*v+.065*Math.cos(u*tau*13+v*.753)*(1-v)+.046*Math.sin(5*u*tau-v*6);
  m.lathe([[.119,.021,.018,ink],[.142,.207,.192,tint(lower,.683)],
    [.174,.296,.272,lower],[.236,.356,.327,lower],
    [.335,.391,.353,lower],[.453,.397,.366]],22,true);
  const count=m.coarse?22:52;
  if(k==='plaid'||k==='curator'){
    sheet(m,(u,v)=>point(u,.49*v),count,m.coarse?5:10,(u,v)=>{
      if(k==='curator')return tint(lower,lit(u,v));
      const warp=Math.round(u*44)%2===1,weft=Math.round(v*10)%4<2;
      return tint(lower,lit(u,v)*(warp&&weft?.657:warp||weft?1.214:.97));
    });
    if(k==='plaid'){
      for(let i=0;i<(m.coarse?12:22);i++)piping(m,t=>garment(i*tau/(m.coarse?12:22),t*.495,.005),
        5,.004,i%2?hem:0xffe9c9,4);
      for(let i=0;i<4;i++)piping(m,u=>point(u,i*.125+.023),29,.005,i%2?0xffefcc:hem,4);
    }
    sheet(m,(u,v)=>point(u,.49+.51*v),count,m.coarse?4:7,(u,v)=>tint(silk,lit(u,v)));
  }else sheet(m,point,count,m.coarse?7:14,(u,v)=>tint(silk,lit(u,v)));
  // Return the cloth under the bottom edge, and into the open neck.
  for(const v of [0,1]){
    sheet(m,(u,w)=>{
      const [x,y,z]=point(u,v),f=1-(v?.183:.448)*w;
      return [x*f,y+(v?.006:.013)*w,z*f];
    },count,2,tint(v?silk:lower,.689),!v);
    piping(m,u=>point(u,v),m.coarse?29:48,.012,tint(v?silk:hem,.65),6);
  }
  piping(m,u=>point(u,.029),m.coarse?29:48,.011,k==='sari'?pearl:hem,5);
  return garment;
}

function trail(m,path,colour,width=.022){
  sheet(m,(u,v)=>path(u,width*(v-.5)),m.coarse?21:42,3,(u,v)=>tint(colour,.77+.319*v));
  piping(m,u=>path(u,width*.43),44,.006,tint(colour,1.17),5);
}

// A leaf or petal is two angled planes with a fold in the middle. The
// thread follows the curve of the cloth, including the dip at the collar.
function flower(m,c,x,y,r,leaves=5,dye=gleam) {
  for(let j=0;j<leaves;j++){
    const a=tau*j/leaves+.215;
    const p=(v,w,h)=>[x+r*(Math.sin(a)*v+Math.cos(a)*w),y+r*(Math.cos(a)*v-Math.sin(a)*w),h];
    const mid=p(.518,0,.019),root=p(.082,0,.011),tip=p(1,0,.013);
    for(const d of sides){
      const side=p(.612,d*.293,.008);
      m.tri(root,side,mid,d===1?tint(c,.893):c);
      m.tri(tip,mid,side,d===1?c:tint(c,1.177));
    }
  }
  bead(m,x,y,.021,.011,dye);
}
function flowers(m,g,k,t,c,id) {
  const star=k==='stars',golden=k==='songket',cream=id==='town_temasek_suraya';
  const colors=cream?[0xf79a40,0xc7576f,0x97489e]:golden?[gold,c,0xfff1ae]:[c,t,0xfff4ca];
  const n=m.coarse?11:golden?17:15;
  for(let i=0;i<n;i++) {
    const a=tau*(i+.211)/n,v=.176+.039*Math.cos(a*6.0);
    const r=golden?.076:i%3===0?.071:.053;
    m.group(...g(a,v,.008),a,()=>{
      const color=colors[i%3];
      if(star||m.coarse)badge(m,0,0,.004,r*(star?1:.68),star?c:color,star?4:5);
      else flower(m,color,0,0,r,golden?6:5,golden?0xbd5a1b:gold);
      if(m.coarse)return;
      if(star)bead(m,.044,.079,.011,.013,gleam);
      else if(i%2===1||golden){
        const leaf=golden?0xf5bf32:0x7bb635;
        m.curve([[.026,.034,.008,.003,leaf],[.049,.062,.011,.014],[.084,.071,.004,0]],5);
        m.curve([[-.018,.029,.012,.003,leaf],[-.049,.052,.013,.012],[-.071,.049,.007,0]],5);
      }
    });
  }
  if(golden||star){
    trail(m,(u,v)=>g(tau*u,.344+.038*Math.sin(12*tau*u)+v,.006),t);
    for(let i=0;i<12;i++){
      const a=(i+.338)*tau/12,v=.552+.115*Math.sin(7*a);
      m.group(...g(a,v,.008),a,()=>badge(m,0,0,0,i%3===2?.064:.043,i%2?t:c,4));
    }
  }
}

// The wrap rises across the chest and lies in broad ripples under
// the arm. Only the edge of the outermost layer has a woven border.
function draped(m,g,k,silk,thread) {
  const sari=k==='sari';
  const scarf=k==='scarf';
  const up=sari?-1:1;
  const fall=(t,v)=>{
    const a=t*tau;
    // Held high on one shoulder, with the heavy side gathered at the hip.
    const h=.774+up*.213*Math.sin(a)-.096*Math.cos(a);
    const bottom=.056+.047*Math.sin(a-.818);
    const bend=Math.sin(Math.PI*v);
    const bias=.121*Math.sin(a-.613)*bend-.079*bend*Math.cos(a);
    const crease=.303*Math.sin(a)*v;
    const radius=.028+.028*bend+.011*Math.sin(15*v+crease-.94*Math.sin(a*4))*bend;
    return g(a,bottom+(h-bottom)*v+bias,radius);
  };
  if(!scarf){
    sheet(m,fall,m.coarse?24:52,m.coarse?10:19,
      (u,v)=>tint(silk,.945+.063*Math.sin(v*13-tau*u*2)+.081*v));
    for(const v of [.042,.948,.997])piping(m,t=>fall(t,v),43,.011,v===.997?thread:tint(silk,.698),5);
    if(sari){
      const n=m.coarse?13:24;
      for(let j=0;j<n;j++){
        const u=(j+.24)/n;
        m.group(...fall(u,.267+.114*Math.sin(j*6.942)),tau*u,()=>{
          badge(m,0,0,.008,j%2?.027:.037,pearl,4);
          if(!m.coarse)bead(m,.05,.052,.009,.009,thread);
        });
      }
    }else{
      // Needle tucks converge on the edge held at the shoulder.
      for(const i of [0,1,2]){
        const bottom=.45+.073*i,top=.9+.029*i;
        const crease=t=>fall(.233*t-.19,.11+.02*i+(top-.11-.02*i)*t**(.814+.439*i));
        piping(m,crease,17,t=>.008*Math.sin(t*Math.PI),tint(silk,.752),5);
        const rear=t=>fall(bottom+.256*t,.09+.055*i+.779*t);
        piping(m,rear,15,t=>.009*Math.sin(t*Math.PI),tint(silk,1.177),5);
      }
    }
  }
  if(sari||scarf) {
    const shoulder=(u,v)=>{
      const a=tau*u;
      return g(a,.49+.273*Math.sin(a+.07)+.236*v+.024*Math.cos(a*2),
        .071+.024*Math.sin(6.28*v+.477*Math.sin(2*a)));
    };
    sheet(m,shoulder,m.coarse?23:46,7,(u,v)=>tint(scarf?thread:0xffd28f,.899+.115*Math.sin(v*6)));
    for(const v of [.058,.19,.928])piping(m,t=>shoulder(t,v),39,.008,v===.19?pearl:tint(thread,.801));
    const a=-.733;
    m.group(...g(a,.468,.086),a,()=>flower(m,0xffab34,0,0,.088,6));
  }
}

function frogging(m,g,k,silk,thread,edge) {
  const formal=k==='tang',split=k==='coat'||k==='curator';
  if(split){
    for(const d of sides){
      const face=(u,v)=>{
        const a=d*(.028+.226*(1-v)+u*(.288-.186*v));
        const h=.148+.752*v-.063*Math.sin(Math.PI*u);
        return g(a,h,.027+.018*Math.sin(Math.PI*u));
      };
      sheet(m,face,6,9,(u,v)=>tint(silk,.896+.181*u),d<0);
      piping(m,t=>face(0,t),11,.009,thread);
      const pocket=(u,v)=>g(d*(.673+.436*(u-.5)),.166+.213*v+.037*Math.abs(2*u-1),.028+.019*Math.sin(Math.PI*u));
      sheet(m,pocket,7,5,(u,v)=>tint(silk,.857+.132*v),d<0);
      for(const j of [0,1])piping(m,t=>pocket(t,j),7,.009,thread);
      if(k==='coat'&&!m.coarse)m.group(...pocket(.5,.58),d*.651,()=>flower(m,edge,0,0,.041));
    }
  }
  if(formal||split){
    const seam=(t,d)=>g((split?.024:.011)*d,.047+t*.853,.019);
    for(const d of sides)piping(m,t=>seam(t,d),12,.008,split?thread:tint(silk,.666));
  }
  for(const d of sides){
    const height=formal?.092:split?.168:.144;
    const collar=(u,v)=>{
      const a=(.034+u*(formal?2.688:1.177))*d;
      const h=.952-height+.037*u+v*(height+.053*u)-(split?.277:formal?0:.138)*Math.exp(-6*u);
      return g(a,h,.026+.018*Math.sin(v*3.14)-.013*v);
    };
    sheet(m,collar,14,5,(u,v)=>tint(formal?silk:thread,.813+.311*v),d<0);
    piping(m,t=>collar(t,0),12,.01,tint(silk,.636));
    piping(m,t=>collar(t,1),12,.009,formal?thread:tint(thread,1.151));
    piping(m,t=>collar(0,t),7,.007,thread);
  }
  if(formal){
    for(const v of [.268,.463,.655,.837]){
      for(const d of sides){
        const cord=t=>g(d*(.005+.317*t),v+.021*Math.sin(t*3.14),.027);
        piping(m,cord,8,.013,thread);
        m.group(...cord(.875),d*.286,()=>{
          m.ellipsoid(0,0,.006,.027,.019,.012,tint(thread,.847),9,5);
          bead(m,0,.002,.017,.011,edge);
        });
      }
      bead(m,...g(0,v,.038),.024,gold);
    }
    if(!m.coarse)for(let j=0;j<8;j++){
      const a=.861+j*.648;
      m.group(...g(a,.261+.137*Math.sin(a*5),.012),a,()=>flower(m,edge,0,0,.052));
    }
  }
}

function apron(m,g,c,trim,pockets){
  const front=(u,v)=>{
    const angle=(2*u-1)*(1.246-.621*v*v);
    const h=.118+.79*v-.051*Math.sin(Math.PI*u);
    return g(angle,h,.034+.026*(1-v)+.013*Math.sin(5*Math.PI*u)*v);
  };
  sheet(m,front,16,9,(u,v)=>tint(c,.912+.083*v+.074*Math.sin(5*Math.PI*u)));
  for(const j of [0,1]){
    piping(m,t=>front(t,j),17,.011,trim);
    piping(m,t=>front(j,t),11,.009,tint(c,.725));
  }
  trail(m,(u,v)=>g(u*tau,.536+v,.068),trim,.084);
  for(const d of sides){
    const band=(u,v)=>g(d*(.521+u*2.798+.105*(v-.5)),
      .821+.157*Math.sin(1.327*Math.PI*u)-.182*u,.048);
    sheet(m,band,17,3,c,d>0);
    piping(m,t=>band(t,0),14,.007,trim);
    if(pockets){
      const pouch=(u,v)=>g(d*(.466+.592*(u-.5)),.184+.261*v,.069+.031*Math.sin(u*3.14));
      sheet(m,pouch,8,5,tint(c,.854),d<0);
      for(const j of [0,1])piping(m,t=>pouch(t,j),8,.01,trim);
      m.group(...pouch(.624,.661),d*.489,()=>flower(m,trim,0,0,.064));
    }
    m.group(...g(Math.PI,.537,.073),Math.PI,()=>{
      m.ellipsoid(.052*d,0,0,.072,.042,.029,trim,9,5);
      m.curve([[0,0,0,.019,tint(trim,.775)],[.041*d,-.049,.007,.022,trim],
        [.099*d,-.135,.023,.019]],6);
    });
  }
}

function halfCape(m,g,c,hem) {
  const drape=(u,v)=>{
    const a=(u-.5)*tau;
    const opening=.296+.331*Math.exp(-2.18*a*a);
    const h=opening+v*(.987-opening);
    const ease=.036*(1-v)**2*(.67+.217*Math.cos(11*a));
    return g(a,h,.049+ease+.013*Math.sin(9*a-.381*v));
  };
  sheet(m,drape,m.coarse?22:46,m.coarse?5:11,
    (t,v)=>tint(c,.942+.076*Math.sin(t*tau*9-v*.381)+.08*v));
  piping(m,t=>drape(t,.031),43,.015,tint(hem,.793));
  piping(m,t=>drape(t,.068),43,.007,hem);
  for(const d of sides){
    const border=t=>drape(.5+.282*d*t,.204);
    piping(m,border,22,.007,hem,5);
    if(!m.coarse)for(let j=0;j<8;j++){
      const u=.5+d*(j+.73)/16;
      m.group(...drape(u,.447+.138*Math.cos(19*j)),u*tau-Math.PI,()=>{
        badge(m,0,0,.011,j%2?.027:.053,j%3?hem:pearl,4);
      });
    }
  }
  m.group(...drape(.5,.344),0,()=>{
    m.rod(0,0,-.031,0,0,.012,.06,gold,12);
    m.ellipsoid(0,0,.018,.043,.052,.025,0x643397,12,7);
    bead(m,-.011,.02,.038,.012,pearl);
  });
}

export function dressTown(m,s,style) {
  const [k,silk,lower,hem,motif]=style;
  const g=cutCloth(m,k,silk,lower,hem);
  if(k==='apron')return vendor(m,s,g,hem,motif);
  if(k==='stars')halfCape(m,g,silk,hem);
  else if(k==='sari'||k==='pleats'||k==='scarf')draped(m,g,k,silk,hem);
  else frogging(m,g,k,silk,hem,motif);
  if(k==='songket'||k==='orchid'||k==='stars'||k==='scarf'||k==='curator'||s.id==='town_temasek_suraya')
    flowers(m,g,k,hem,motif,s.id);
  if(k==='bib'||k==='market'||k==='pocket')apron(m,g,silk,hem,k!=='market');
  if(k==='curator'){
    surface(m,finish.leather,()=>{
      for(const d of sides)piping(m,t=>g(.488*d*t,.57+.412*t,.064),9,.011,leather);
      m.block(0,.459,.477,.137,.144,.022,ink,.008);
      m.block(0,.461,.491,.114,.126,.018,pearl,.006);
      m.block(0,.48,.501,.078,.044,.012,lower,.004);
    });
  }
  if(k==='orchid'){
    const near=s.id==='life_faridah';
    const y=near?.86:.778;
    m.group(...g(-.543,y,.067),-.477,()=>{
      flower(m,motif,0,0,.072,6);
    });
  }
}
