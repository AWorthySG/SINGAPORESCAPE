// Shirts, utility jackets and uniformed residents. Reuse the fitting
// surface of the dressmaker so the fastenings sit flush on the body.
import {badge,bead,brass,gleam,gold,ink,leather,pearl,sides,steel,silver,tau} from '../../preview-3d/models/figure.js';
import {finish,surface} from '../../preview-3d/surfaces.js';
import {sheet,piping,tint} from '../../preview-3d/modelling.js';
import {cutCloth} from './occasion.js';

const red=0xd22e28,navy=0x2e4273,sky=0x88b7ed;
function seam(m,g,a,b,c,r=.009,depth=.011){
  const p=t=>g(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,depth);
  piping(m,p,12,r,c,5);
}
function trim(m,g,h,w,c,z=.022,tilt=0){
  const band=(u,v)=>g(u*tau,h+tilt*Math.sin(tau*u)+w*(v-.5),z+.011*Math.sin(Math.PI*v));
  sheet(m,band,m.coarse?17:36,m.coarse?2:4,(u,v)=>tint(c,.763+.261*Math.sin(v*2.759)));
  for(const k of [.119,.893])piping(m,t=>band(t,k),m.coarse?22:32,.006,k<.2?tint(c,.697):tint(c,1.271),5);
  return band;
}

function frock(m,g,k,c,edge){
  const formal=k==='crew'||k==='formal',field=k==='field'||k==='pocket';
  const neck=formal?.277:field?.197:.136;
  const facing=formal||k==='kurta'?edge:tint(c,1.234);
  for(const d of sides){
    const lapel=(u,v)=>{
      const a=d*(.022+.933*u);
      const h=.684+.158*u+.119*Math.cos(2*Math.PI*u+.318);
      const bottom=formal||field?h:.809+.116*u;
      return g(a,bottom*(1-v)+v*(1-.087*Math.exp(-7*u)),.018+.021*(1-v)+.012*Math.sin(3*u));
    };
    sheet(m,lapel,m.coarse?6:11,m.coarse?3:5,(u,v)=>tint(facing,.772+.266*v+.093*u),d<0);
    piping(m,t=>lapel(t,.019),13,.009,tint(c,.612),5);
    piping(m,t=>lapel(t,.934),13,.007,tint(facing,1.246),5);
    if(formal||field)seam(m,g,[.026*d,.134],[.026*d,.912],tint(c,d<0?.6:1.29),.007,.017);
  }
  if(k==='crew'){
    const tie=(u,v)=>g((u-.5)*(.218-.163*v),.539+.415*v+.042*Math.abs(u-.5),.055-.029*v);
    sheet(m,tie,4,7,(u,v)=>tint(ink,.916+.395*u));
    m.group(...g(0,.938,.044),0,()=>m.block(0,0,0,.072,.056,.054,ink,.013));
  }
  const ornate=k==='formal'||k==='kurta'||k==='batik';
  const n=ornate?3:k==='crew'?2:4;
  for(let j=0;j<n;j++){
    const v=.244+(1-neck-.18)*(j+.417)/n;
    if(ornate){
      const cord=t=>g(.559*t-.279,v+.032*(2*t-1)**2,.023);
      piping(m,cord,8,.011,edge,5);
      for(const d of sides)bead(m,...cord(d<0?.016:.984),.017,gold);
    }
    m.group(...g(0,v,.029),0,()=>{
      m.rod(0,0,-.008,0,0,.011,.018,brass,8);
      if(!m.coarse)bead(m,0,.002,.011,.014,formal||ornate?gold:edge);
    });
  }
}
function pouch(m,g,a,h,c,z=.021,tools=false,w=.418){
  const f=(u,v)=>g(a+w*(u-.5),h+.266*v+.023*Math.abs(2*u-1)**4,z+.036*Math.sin(2.553*u+.211));
  sheet(m,f,m.coarse?5:8,m.coarse?2:4,(u,v)=>tint(c,.801+.253*v));
  const flap=(u,v)=>g(a+w*(u-.5),h+.183+.123*v+.044*Math.abs(2*u-1),
    z+.035+.03*Math.sin(3.14*u)+.008*Math.sin(3.14*v));
  sheet(m,flap,m.coarse?5:8,m.coarse?2:4,(u,v)=>tint(c,.938+.166*v));
  piping(m,t=>flap(t,.068),9,.008,tint(c,.63),5);
  for(const k of [0,1]){
    piping(m,t=>f(t,k),7,.008,tint(c,.732),5);
    if(!m.coarse)piping(m,t=>f(k,t),7,.007,tint(c,1.239));
  }
  bead(m,...flap(.5,.358),.019,brass);
  if(tools)surface(m,finish.metal,()=>{
    for(const i of sides){
      const x=i*.159;
      m.group(...f(.5+x,.982),a,()=>{
        m.frustum(0,.062,0,.011,.011,.14,silver,7);
        m.frustum(0,.119,0,.02,.018,.047,i===1?red:steel,7);
      },1,0,-i*.139);
    }
  });
}
function buckle(m,waist,duty,place=0){
  m.group(...waist(place,.5),place*tau,()=>{
    surface(m,finish.metal,()=>{
      const metal=duty?silver:gold;
      m.block(0,0,.008,.121,.073,.022,metal,.009);
      m.block(0,0,.019,.088,.044,.012,duty?ink:leather,.006);
      m.rod(.033,-.031,.029,.033,.028,.029,.007,metal,6);
      if(!m.coarse)for(let i=0;i<3;i++)bead(m,-.081-i*.051,.002,-.004,.008,ink);
    });
  });
}
function lanyard(m,g,s){
  const id=s.id,officer=id==='rq_wei_jie'||id==='rq_goh';
  for(const d of sides){
    const strap=t=>g(d*(.221+.408*t),.654+.331*t,.052-.034*t);
    piping(m,strap,9,.009,officer?gold:0x2f6d99);
  }
  const a=officer?.362:-.377;
  m.group(...g(a,.612,.05),a,()=>{
    m.block(0,0,0,.117,.141,.023,ink,.009);
    m.block(0,.003,.014,.094,.115,.012,pearl,.005);
    m.box(0,.031,.022,.093,.022,.008,officer?0x318179:0x276999);
    if(!m.coarse){
      m.block(-.019,-.01,.022,.034,.04,.009,0x744031,.003);
      for(const y of [0,-.017])m.box(.023,y,.022,.028,.006,.009,ink);
    }
    m.block(0,.061,.019,.045,.024,.016,brass,.006);
  },1,-.159);
}

function workVest(m,g,id,c,t){
  trim(m,g,.918,.054,id==='rq_uncle_seng'?0xbdb4aa:tint(c,.758),.013);
  const half=id==='rq_uncle_seng',safety=id==='town_punggol_samir';
  const trousers=half?0x313f60:t;
  const front=(u,v)=>{
    const radius=(u-.5)*(half?2.351:2.807-1.633*v*v);
    const height=.037+v*(half?.313:safety?.798:.713)+.054*(2*u-1)**2;
    return g(radius,height,.024+.009*Math.sin(20*u+v*.777)+.017*(1-v));
  };
  sheet(m,front,17,7,(u,v)=>tint(trousers,.871+.058*Math.cos(20*u)+.117*v));
  for(const j of [0,1])piping(m,t=>front(t,j),16,.011,tint(trousers,.687),5);
  const waist=trim(m,g,half?.38:.315,.108,safety?pearl:tint(trousers,.737),.046);
  if(half)buckle(m,waist,true);
  for(const d of sides){
    if(!half){
      const at=(u,v)=>g(d*(.42+.255*(v-.5)+2.865*u),
        .733+.279*Math.sin(1.133*Math.PI*u)-.323*u*u,.044+.009*Math.sin(v*3.141));
      sheet(m,at,18,4,(u,v)=>tint(t,.847+.21*v),d>0);
      piping(m,u=>at(u,.22),19,safety?.018:.006,safety?pearl:tint(t,.647),5);
      m.group(...at(.021,.436),.479*d,()=>m.ellipsoid(0,0,0,.026,.024,.016,gold,8,4));
    }
    if(half||safety)pouch(m,g,d*.793,.067,c,.043);
  }
  if(!half)pouch(m,g,0,.375,t,.042,id==='town_transit_daniel',.622);
}

// A capelet of overlapping lames covers the back and shoulders. Short
// half plates on each side clear the spear and the moving shield arm.
function spaulders(m,g,padded) {
  const n=m.coarse?14:24, dark=padded?0x552134:0x1e3456;
  const base=padded?0xa53729:steel, high=padded?0xff9f31:silver;
  surface(m,padded?finish.leather:finish.metal,()=>{
    for(let j=2;j>=0;j--){
      const shape=(u,v)=>{
        const a=(u-.5)*(padded?4.66:4.48);
        const span=.985-.168*j-.219*v+.066*Math.abs(Math.sin(.863*a));
        const r=.014+.048*v+.035*Math.sin(Math.PI*v)-.004*j;
        return g(Math.PI+a,span,r);
      };
      sheet(m,shape,n,4,(u,v)=>v===0?dark:v===1?high:tint(base,1.245-.319*v+.12*Math.cos(u*18)),true);
      piping(m,t=>shape(t,.923),n,.0087,padded?brass:gold,4);
      if(!m.coarse)for(const k of [.054,.299,.701,.946])bead(m,...shape(k,.61),.016,gold);
    }
  });
  m.group(...g(Math.PI,.736,.091),Math.PI,()=>{
    m.ellipsoid(0,0,0,.12,.131,.039,dark,10,5);
    m.ellipsoid(0,0,.024,.101,.111,.024,padded?brass:navy,10,5);
    badge(m,0,0,.043,.094,gold,padded?4:5);
  });
}

function cargo(m,g,k,s,c,t) {
  const {id}=s;
  const suit=k==='crew',watch=k==='guard',dive=k==='dive';
  const rescue=k==='rescue'||k==='rain',trail=k==='field'||k==='ranger';
  const waist=trim(m,g,watch?.419:.268,.137,suit||dive?ink:leather,.038);
  buckle(m,waist,watch);
  if(watch||dive||rescue){
    const colour=watch?silver:dive?t:0xfdf2d5;
    trim(m,g,.548,.081,colour,.034);
    for(const d of sides){
      const strip=(u,v)=>g(d*(.674-.223*v+.158*(u-.5)),.179+.806*v,.029+.019*v);
      sheet(m,strip,4,11,watch?t:rescue?pearl:ink,d<0);
      piping(m,t=>strip(0,t),11,.007,tint(c,.567),5);
      piping(m,t=>strip(1,t),11,.007,t,5);
      if(!rescue)pouch(m,g,1.917*d,.18,watch?leather:ink,.06);
    }
    if(watch){
      spaulders(m,g,false);
      m.group(...g(0,.744,.03),0,()=>{
        m.rod(0,0,-.01,0,0,.015,.078,steel,14);
        badge(m,0,0,.024,.066,s.id==='town_guard'?gold:silver,5);
      });
    }else{
      trim(m,g,.917,.089,colour,.036);
      seam(m,g,[0,.285],[0,.941],ink,.01,.069);
      m.group(...g(0,.863,.071),0,()=>m.block(0,0,0,.041,.051,.022,steel,.009));
      if(rescue)pouch(m,g,-.893,.251,c,.068);
    }
  }
  if(suit){
    for(const d of sides){
      const shoulder=(u,v)=>g(d*(.875+.612*u),.851+.116*v,.037+.018*Math.sin(3.14*v));
      sheet(m,shoulder,9,4,ink,d<0);
      for(let j=0;j<3;j++)piping(m,t=>shoulder(.207+.242*j,t),6,.011,id==='rq_hafiz'?gleam:gold,5);
      for(const v of [.414,.596]){
        m.group(...g(.296*d,v,.022),d*.296,()=>bead(m,0,0,.008,.019,gold));
      }
    }
    if(s.extra==='pass'||s.extra==='specs')lanyard(m,g,s);
    else pouch(m,g,.631,.418,tint(c,.834),.05);
  }
  if(k==='pocket'||k==='ranger'){
    const shoulder=trim(m,g,.61,.122,id==='fletcher'?0x684127:leather,.058,.251);
    buckle(m,shoulder,true,-.049);
  }
  if(trail||k==='pocket'||k==='seaman'||k==='carpenter'){
    const green=id==='rq_ranger_boon'||id==='rq_ranger_siti'||id==='transit_caretaker';
    const office=k==='field'&&s.extra!=='pack'&&!green;
    const tool=id==='town_marina_wei'||id==='town_chinatown_beng'||id==='town_kampong_rahim';
    if(!['pest_officer','town_kampong_rahim'].includes(id)){
      for(const d of sides)pouch(m,g,d*(office?.53:.815),office?.424:.189,tint(c,.921),.052,d===-1&&tool);
    }
    if(tool||office)pouch(m,g,-2.639,.163,leather,.064);
    if(green||id==='rq_aisha'){
      m.group(...g(-.478,.649,.036),-.487,()=>{
        m.block(0,0,0,.099,.088,.024,t,.017);
        m.rod(0,0,.006,0,0,.022,.032,0x516927,10);
        badge(m,0,0,.025,.024,gleam,5);
      });
    }
  }
}

function brocade(m,g,k,t){
  const formal=k==='formal';
  const pos=(u,v)=>g(u*tau,.084+.033*v+.091*Math.sin(10*tau*u)**2,.019);
  sheet(m,pos,m.coarse?40:78,2,(u,v)=>tint(t,.831+.191*v));
  if(!m.coarse)piping(m,t=>pos(t,.053),74,.006,gleam);
  const n=m.coarse?10:20;
  for(let i=0;i<n;i++){
    const a=(i+.14)*tau/n;
    m.group(...g(a,.309+.113*(i%2),.022),a,()=>{
      badge(m,0,0,0,.054,i%3?gold:t,formal?4:5);
      if(!m.coarse)bead(m,0,0,.011,.012,pearl);
    });
  }
  if(formal){
    for(const d of sides){
      const edge=t=>g(d*(.097+.14*Math.sin(t*3.142)),.137+.811*t,.031);
      piping(m,edge,13,.017,gold,6);
      if(!m.coarse)for(let i=0;i<5;i++)bead(m,...edge(.118+.184*i),.021,gleam);
    }
  }
}

function chef(m,g,t){
  trim(m,g,.917,.065,0xb72a28,.016);
  const front=(u,v)=>g((u-.5)*(2.91-.507*v),.025+.531*v,.039+.011*Math.sin(19*u+3*v));
  sheet(m,front,m.coarse?14:29,7,(u,v)=>tint(t,.861+.091*Math.sin(u*19+3*v)+.061*v));
  trim(m,g,.556,.123,red,.061);
  piping(m,t=>front(t,.031),22,.009,0x931928);
  for(const d of sides){
    for(let j=0;j<2;j++)bead(m,...g(d*.213,.683+j*.126,.017),.021,ink);
    m.curve([[0,.506,.471,.024,red],[d*.057,.54,.492,.037],
      [d*.138,.527,.467,.049],[d*.083,.498,.47,.024],[0,.493,.469,.017]],8);
    m.curve([[0,.491,.471,.017,red],[d*.046,.434,.489,.02],[d*.092,.332,.486,.037]],7);
  }
  m.group(...g(-.778,.483,.092),-.811,()=>{
    for(let j=0;j<5;j++)for(let i=0;i<4;i++){
      m.box(.045*(i-1.5),-.032-.052*j,.011*Math.sin(i*.8),.048,.055,.021,(i+j)%2===0?pearl:0xff7d6a);
    }
  },1,.081,-.177);
}

export function trimmings(m,s,style){
  const [k,c,bottom,t]=style;
  const g=cutCloth(m,k==='kurta'||k==='formal'||k==='guard'||k==='chef'?'long':'pocket',c,bottom,
    k==='formal'?gold:tint(c,.714));
  if(k==='chef')return chef(m,g,t);
  if(k==='guard'||k==='dive'||k==='rain'||k==='rescue')return cargo(m,g,k,s,c,t);
  if(k==='dungarees')return workVest(m,g,s.id,c,t);
  if(k==='batik'||k==='formal')brocade(m,g,k,t);
  if(k==='sailor'){
    for(let j=0;j<4;j++)trim(m,g,.156+.209*j,.091,t,.014);
    trim(m,g,.904,.117,0x204c94,.038);
    return;
  }
  if(k==='padded'){
    spaulders(m,g,true);
    trim(m,g,.947,.072,tint(c,.663),.056);
    for(let j=0;j<3;j++){
      const coat=(u,v)=>g(tau*u,(j+v)/3,.018+.057*Math.sin(Math.PI*v));
      sheet(m,coat,m.coarse?18:32,6,(u,v)=>tint(c,.851+.153*Math.sin(Math.PI*v)));
      piping(m,t=>coat(t,.018),26,.013,tint(c,.641));
    }
    seam(m,g,[0,.084],[0,.968],leather,.016,.075);
    return;
  }
  if(k==='fleece'){
    trim(m,g,.911,.114,t,.037);
    trim(m,g,.091,.091,t,.039);
    pouch(m,g,0,.217,tint(c,.821),.028,false,.963);
    return;
  }
  frock(m,g,k,c,t);
  if(k==='kurta'||k==='formal'||k==='batik'){
    trim(m,g,.031,.044,t);
    return;
  }
  if(k==='farmer'){
    const rope=trim(m,g,.193,.051,navy,.029);
    for(const d of sides)m.curve([[0,.343,.438,.019,navy],[.059*d,.359,.451,.018],
      [.089*d,.317,.43,.02],[0,.339,.431,.015],[.031*d,.262,.413,.016]],5);
    for(const d of sides)piping(m,t=>rope(t*.222*d,.166),9,.006,sky);
    return;
  }
  if(k==='cavalier'||k==='merchant'){
    if(s.id==='story_messenger')return;
    const sash=trim(m,g,.539,.151,t,.047,-.229);
    buckle(m,sash,false,-.063);
    if(s.id==='event_merchant')pouch(m,g,-.792,.121,leather,.063);
    return;
  }
  cargo(m,g,k,s,c,t);
}
