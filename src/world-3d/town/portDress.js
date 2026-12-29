// Tailoring for the straits. The layers follow the same meridian around
// the chest. The outward normal at the front points down the street (+Z).
import {badge,bead,brass,gold,gleam,ink,leather,pearl,steel,sides,tau} from '../../preview-3d/models/figure.js';
import {surface,finish} from '../../preview-3d/surfaces.js';
import {sheet,piping} from '../../preview-3d/modelling.js';
import {shade} from '../creatures/shapes.js';
import {portShirt} from './workShirts.js';
import {badgePin,colours} from './headpieces.js';

const blue=0x3263b1,indigo=0x233653,red=0xcb303d;
const aprons={
  melaka_hawker:[0x236646,0x203f36],johor_bahru_hawker:[0xe4772f,0xbc4a29],
  george_town_hawker:[0x473746,ink],batam_hawker:[0x403441,ink],
  pekanbaru_hawker:[0xfbdca9,0xbc935a],tanjung_pinang_hawker:[0xf57478,0xb64340],
  johor_bahru_guide:[0xee9c8e,pearl],tanjung_pinang_shop:[0xf5b63d,0xd47d20],
  george_town_guide:[0x273968,indigo]
};
function polar(a,y,slack=0) {
  const low=Math.min(1,Math.max(0,(.438-y)*5));
  const high=Math.min(1,Math.max(0,(y-.654)*6.25));
  const w=.379+slack-low*.013-high*high*.125;
  return [w*Math.sin(a),y,w*.924*Math.cos(a)];
}
function pipingAt(m,fn,c,r=.008,n=14) {
  piping(m,t=>polar(...fn(t)),m.coarse?Math.ceil(n*.6):n,r,c,5);
}
function skirt(m,lo,hi,c,slack=0,trim=c) {
  const pt=(u,v)=>polar(u*tau,lo+(hi-lo)*v,slack+.013*(1-v)+.006*Math.cos(u*119.38)*(1-v));
  sheet(m,pt,m.coarse?17:38,m.coarse?3:7,(u,v)=>shade(c,.927+.084*v+.042*Math.sin(75*u+14*v)));
  piping(m,u=>pt(u,0),28,.011,trim,5);
}
function waistband(m,y,h,col,d=.024){
  sheet(m,(u,v)=>polar(tau*u,y+h*(v-.5),d+.003*Math.sin(v*Math.PI)),25,3,
    (u,v)=>shade(col,.756+.297*v));
  if(!m.coarse)pipingAt(m,t=>[t*tau,y+h*.41,d+.004],shade(col,1.231),.005,25);
}
function buckle(m,a,y,width,d=.034) {
  m.group(...polar(a,y,d),a,()=>{
    m.block(0,0,.004,width,.086,.032,brass,.011);
    m.block(0,.007,.018,width-.009,.079,.023,0xffc671,.009);
    m.block(0,.002,.026,width-.042,.047,.022,0x533028,.009);
    m.rod(.014,0,.042,width*.469,0,.042,.008,brass,5);
  });
}
function blossoms(m,c,trim,lo,hi,n) {
  for(let j=0;j<n;j++) {
    const a=j*2.4,y=lo+((j*7)%n)*(hi-lo)/n;
    m.group(...polar(a,y,.024),a,()=>{
      const k=j%3?c:trim;
      if(m.coarse)badge(m,0,0,0,.038,k,5);
      else {
        for(let i=0;i<5;i++)m.group(0,0,.006,0,()=>{
          m.ellipsoid(0,.026,0,.018,.024,.008,k,6,4);
        },1,0,i*1.2566+j);
        bead(m,0,0,.014,.013,gleam);
      }
    });
  }
}
function fringe(m,angle,y,width,hem){
  m.group(...polar(angle,y,.018),angle,()=>{
    sheet(m,(u,v)=>[(u-.5)*width+.022*v*v,-v*.305,.018+.024*Math.sin(9*u)+.036*v],9,6,
      (u,v)=>v>.8?hem:0xffedcc);
    for(const t of [.85,.954])piping(m,u=>[(u-.5)*width+.021*t,-.305*t,.025+.023*Math.sin(9*u)+.036*t],
      10,.005,shade(hem,.71),5);
  });
}
function apron(m,s,palette){
  const {trade:k}=s;
  const [c,edge]=palette;
  const full=k!=='wok'&&k!=='tea',paint=k==='palette';
  const top=full?.681:.467,check=k==='cakes';
  const base=paint?.248:k==='soup'?.213:.179;
  const apronAt=(u,v)=>{
    const y=base+(top-base)*v;
    const t=Math.min(1,Math.max(0,(y-.447)*5.36));
    const a=(u-.5)*(2.51-1.335*t*t*(3-2*t));
    return polar(a,y+.014*Math.sin(u*Math.PI),.036+.016*(1-v)*Math.sin(u*21)+.019*(1-v));
  };
  if(full)for(const d of sides){
    m.curve([[.187*d,.658,.34,.022,c],[.205*d,.722,.309,.03],[.213*d,.785,.224,.034],
      [.227*d,.792,.013,.034],[.213*d,.754,-.238,.029],[.15*d,.69,-.328,.027],
      [.012*d,.574,-.372,.024],[-.21*d,.444,-.319,.021]],7);
    if(paint||k==='ingot')bead(m,.176*d,.654,.351,.022,gold);
  }
  const n=m.coarse?10:22;
  sheet(m,apronAt,n,9,(u,v)=>shade(c,1+.064*Math.cos(19*u)*Math.sin(8*v)));
  if(check&&!m.coarse){
    // Both warp and weft stop at the curved edge of the bib.
    for(let i=1;i<15;i+=2)sheet(m,(u,v)=>{
      const a=(i+u)/15,pt=apronAt(a,v);
      return [pt[0]*1.01,pt[1],pt[2]*1.009];
    },2,11,0xffdfc8);
    for(let i=1;i<9;i+=2)sheet(m,(u,v)=>{
      const pt=apronAt(u,(i+v)/9);
      return [pt[0]*1.018,pt[1],pt[2]*1.018];
    },21,2,0xffe9df);
    for(let i=1;i<=8;i+=2)piping(m,u=>apronAt(u,i/9),18,.006,red,4);
  }
  for(const v of [.014,.965])piping(m,u=>apronAt(u,v),n,.009,edge,6);
  for(const u of [.009,.991])piping(m,v=>apronAt(u,v),11,.009,edge,5);
  waistband(m,.463,.057,c,.046);
  if(!paint&&!check){
    const pocket=(u,v)=>{
      const pos=apronAt(.253+.494*u,.207+v*(full?.262:.359));
      return [pos[0]*1.027,pos[1]-.026*Math.sin(u*Math.PI)*(1-v),pos[2]*1.031];
    };
    sheet(m,pocket,9,4,shade(c,.868));
    piping(m,u=>pocket(u,1),9,.008,edge,5);
  }
  if(paint){
    for(let i=0;i<21;i++){
      const [x,y,z]=apronAt(.073+((i*11)%23)/27,.073+.84*((i*13)%23)/24);
      const colour=[0x3da8c6,red,gleam,pearl,0xe678a4][i%5];
      m.ellipsoid(x*1.038,y,z*1.032,.008+.006*(i%4),.009+.01*(i%3),.012,colour,6,4);
    }
  }else{
    for(const d of sides) {
      m.group(0,.457,-.392,0,()=>{
        m.ellipsoid(.059*d,0,0,.082,.037,.02,shade(c,1.097),10,5);
      },1,0,d*.216);
      m.curve([[0,.457,-.387,.024,c],[.069*d,.391,-.383,.023],[.098*d,.288,-.331,.017],[.143*d,.267,-.361,.003]],6);
    }
    bead(m,0,.456,-.406,.04,edge);
  }
  if(k==='tarik'||k==='wok'||k==='satay'||k==='mee')fringe(m,k==='satay'?-1.119:.757,k==='tarik'||k==='wok'?.744:.462,.16,k==='tarik'?0x246c49:0xda3926);
}
function satchel(m,d,h,c,kit){
  m.group(...polar(1.296*d,h,.018),1.29*d,()=>{
    surface(m,finish.leather,()=>{
      if(m.coarse){
        m.box(0,0,.061,.197,.162,.103,leather);
        m.box(0,.041,.106,.201,.073,.021,c);
        return;
      }
      m.block(0,0,.052,.198,.176,.105,0x532c2b,.023);
      m.block(0,-.01,.073,.192,.146,.089,leather,.021);
      m.block(0,.036,.116,.205,.083,.027,c,.017);
      m.block(0,-.012,.123,.052,.076,.021,0x533028,.017);
      bead(m,0,-.023,.139,.014,gold);
    });
    if(kit&&!m.coarse)for(const i of [-1,0,1])m.group(i*.052,.087,.05,0,()=>{
      m.frustum(0,.046,0,.013,.014,.133,i?brass:red,6);
      m.frustum(0,.117,0,.02,.016,.071,i?gold:steel,6);
    },1,0,-.16*i);
  });
}
function harness(m,colour,dir=1) {
  const strap=(u,v)=>polar(u*tau,.578+dir*.144*Math.sin(u*tau)+(v-.5)*.066,.022+.004*Math.sin(Math.PI*v));
  sheet(m,strap,29,4,colour);
  for(const t of [.063,.937])piping(m,u=>strap(u,t),29,.005,shade(colour,1.38),5);
}
// The pads sit over the sleeve. The lower plate and rolled edge show
// at the back as the wearer leans into a thrust.
function shoulder(m,s,d,line,plated){
  const blade=s.trade==='blade',spear=s.trade==='spear';
  const low=blade?leather:shade(s.cloth,.679);
  const {trim}=s;
  const n=m.coarse?10:17;
  if(!m.coarse)m.lathe([[-.097,.135,.163,low],[-.084,.165,.189,low],
    [-.077,.171,.193,line],[-.071,.172,.191,brass],[-.064,.174,.188,plated],
    [-.026,.169,.172,low]],n,true);
  const curve=(u,v,bias=0)=>{
    const a=tau*u,x=Math.sin(a),z=Math.cos(a),h=v*1.544;
    const bulge=Math.sin(h*2),rib=.012*Math.cos(8*a)*bulge*(spear?1:.41);
    const r=.193*Math.cos(h)+bias+rib;
    return [x*r,-.047-.036*d*x*(1-v)+.149*Math.sin(h),z*r*(blade?.981:1.052)];
  };
  sheet(m,curve,n,m.coarse?5:9,(u,v)=>shade(trim,.767+.273*v+.123*Math.cos(4*tau*u)*Math.sin(v*Math.PI)));
  piping(m,u=>curve(u,0),n,.011,line,5);
  if(m.coarse)return;
  piping(m,u=>curve(u,.139,.002),n,.005,shade(line,1.202),5);
  for(let j=-1;j<=4;j++)bead(m,...curve(.081*d*j,.238,.003),.012,j%2===0?gleam:gold);
  if(!blade)for(const u of [.125,.375])piping(m,v=>curve(d*u,.145+v*.71,.003),10,.006,line,5);
}
function armour(m,s){
  const field=s.id.includes('village_'),boat=s.trade==='hook',blade=s.trade==='blade';
  const {trim,cloth}=s;
  const [,jewel]=colours(s);
  const plated=shade(cloth,.793);
  const line=field?0xd1904e:gold;
  const lames=m.coarse?10:14;
  for(let i=0;i<lames;i++){
    const a=i*tau/lames;
    m.group(...polar(a,.312,.014),a,()=>{
      const left=blade&&i%2===0;
      if(m.coarse)return m.lathe([[-.078,.113,.021,line],[-.044,.127,.026,plated],[.072,.115,.024,left?trim:cloth]],7,true);
      m.lathe([[-.08,.071,.02,ink],[-.067,.091,.028,line],[-.047,.092,.028,plated],
        [.039,.086,.033,left?trim:cloth],[.073,.086,.028,plated]],10,true);
      if(!m.coarse)bead(m,0,-.028,.029,.013,line);
    });
  }
  waistband(m,.423,.113,ink,.029);
  waistband(m,.489,.041,trim,.024);
  const colour=boat?leather:trim;
  surface(m,finish.leather,()=>{
    harness(m,colour,-1);
    if(m.coarse)return;
    // Set the webbing slider square to the diagonal strap.
    m.group(...polar(-.317,.623,.034),-.317,()=>{
      m.block(0,0,0,.085,.084,.022,brass,.007);
      m.block(0,0,.012,.069,.064,.018,gleam,.007);
      m.block(.007,-.002,.022,.06,.054,.011,shade(colour,.635),.005);
      m.rod(-.037,0,.03,.014,0,.03,.008,gold,6);
    },1,0,-.353);
    for(let j=1;j<=4;j++){
      const a=.116*j;
      m.group(...polar(a,.578-.144*Math.sin(a),.028),a,()=>{
        m.ellipsoid(0,0,0,.01,.01,.004,shade(colour,.48),7,4);
      });
    }
  });
  m.group(0,.423,.391,0,()=>badgePin(m,s,.079));
  satchel(m,blade?-1:1,.394,shade(trim,.63),false);
  for(const d of sides){
    m.group(.352*d,.722,.01,0,()=>surface(m,field?finish.leather:finish.metal,
      ()=>shoulder(m,s,d,line,plated)),1,0,-d*.268);
  }
  m.group(0,.626,-.369,Math.PI,()=>badgePin(m,s,field?.084:.103));
  if(!blade)m.group(.154,.674,.339,.37,()=>badgePin(m,s,.056));
  else{
    for(const d of sides)m.ellipsoid(.051*d,.69,.355,.062,.041,.023,trim,9,5);
    bead(m,0,.686,.374,.033,jewel);
    // Scabbard travels behind the shoulder, clear of the sword hand.
    m.curve([[-.36,.344,-.271,.041,brass],[-.151,.506,-.385,.052,plated],
      [.143,.72,-.368,.053],[.36,.823,-.264,.046]],8);
    m.rod(.328,.813,-.278,.39,.851,-.261,.061,line,8);
    if(!m.coarse){
      m.rod(.382,.844,-.263,.398,.857,-.258,.052,brass,10);
      m.rod(.396,.857,-.258,.401,.861,-.257,.035,ink,10);
      const binding=(x,y,z)=>m.rod(x-.027,y-.019,z-.01,x,y,z,.057,leather,10);
      for(let j=0;j<6;j++)binding(.317-.032*j,.803-.022*j,-.287-.015*j);
      m.curve([[-.336,.366,-.318,.005,line],[-.146,.51,-.438,.008],
        [.121,.705,-.427,.007],[.29,.792,-.337,.007]],5);
    }
  }
}

export function portDress(m,s) {
  const {id,cloth:c,trim,trade:k}=s;
  const village=id.startsWith('village_'),watch=id.startsWith('watch_');
  const trade=k==='ingot'||k==='parcel'||k==='beam';
  if(watch)return armour(m,s);
  portShirt(m,s,polar);
  if(k==='buns'||k==='mee'){
    skirt(m,.123,.369,c,-.004,k==='buns'?0xffdad5:trim);
    if(!m.coarse)blossoms(m,0xf9c3c2,pearl,.138,.252,17);
  }
  if(aprons[id])apron(m,s,aprons[id]);
  if(village||trade||k==='cable'){
    const smith=k==='ingot'||id.endsWith('_mechanic'),tools=k==='cable'||k==='beam'||smith;
    if(smith)apron(m,s,[0x693634,0xb96732]);
    if(k==='cable'){
      for(const y of [.299,.633])waistband(m,y,.038,pearl,.018);
      m.block(-.131,.556,.351,.143,.102,.031,indigo,.019);
      m.block(-.129,.594,.365,.146,.042,.027,blue,.009);
      bead(m,-.133,.552,.366,.018,gold);
    }else if(!smith)harness(m,k==='parcel'?0x65402d:leather);
    waistband(m,.387,.084,0x542f28,smith?.078:.032);
    buckle(m,-.062,.389,.128,smith?.078:.037);
    if(tools)satchel(m,-1,.37,k==='cable'?indigo:trim,true);
    else if(k==='parcel')satchel(m,1,.396,trim,false);
    else if(!m.coarse)for(let i=0;i<16;i++){
      const a=tau*i/16;
      m.group(...polar(a,.312,.004),a,()=>badge(m,0,0,.009,.032,i%2?trim:gold));
    }
    return;
  }
  if(k==='paddle'){
    for(const d of sides) {
      const panel=(u,v)=>polar(d*(.094+u*1.452),.316+.413*v,.026-.013*v*v);
      sheet(m,panel,10,8,(u,v)=>shade(0xf97317,.756+.228*Math.abs(Math.sin(v*6.28))),d<0);
      piping(m,v=>panel(0,v),8,.019,ink,6);
    }
    for(const y of [.394,.573]) {waistband(m,y,.058,indigo,.036);buckle(m,0,y,.101,.044);}
  }
  if(k==='parcels'||k==='toolbox'||k==='castnet'||k==='bell'){
    const line=k==='parcels'?0xb0631c:k==='castnet'?0x2e4333:indigo;
    pipingAt(m,t=>[0,.277+.406*t,.009],line,.007,6);
    for(let j=0;j<4;j++)bead(m,0,.336+j*.094,.36,.015,gleam);
    if(k==='toolbox')blossoms(m,pearl,0xe0b264,.286,.659,19);
    if(k==='bell'){
      skirt(m,.273,.425,0xa3412c,.021,0xe0964b);
      waistband(m,.424,.07,0xa4442b,.036);
      blossoms(m,0xc9683e,0xffcb71,.289,.424,16);
      fringe(m,-.727,.742,.137,0x75b3a0);
    }
    if(k==='parcels'){
      skirt(m,.168,.301,0xffeac4,-.006,0xc48533);
      pipingAt(m,t=>[.072,.168+.125*t,.016],gold);
    }
  }
  if(s.extra==='brocade'){
    const shop=k==='vase',shawl=k==='cloth';
    const batik=shop?0x466558:shawl?0xaa492a:0x913e40;
    skirt(m,.147,.361,batik,.012,shawl?gold:trim);
    skirt(m,.32,.562,c,.016,shop?pearl:trim);
    blossoms(m,shawl?0xea9044:0xe76f8f,shop?0xffcee8:0xf8a364,.196,.673,23);
    for(const d of sides){
      const at=t=>[d*(.662*t*t-.76*t+.35*t*t*t),.304+.421*t,.035];
      pipingAt(m,at,shop?pearl:gold,.011,15);
    }
    for(const y of [.519,.584,.647])bead(m,0,y,.383,.024,gold);
  }
}
