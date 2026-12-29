// Headscarves are cut around the face, then eased over the crown. The
// fabric on the two shoulders meets in a low bias fold above the apron.
import {piping,sheet,tint} from '../../preview-3d/modelling.js';
import {bead,brass,gold,pearl,sides,tau} from '../../preview-3d/models/figure.js';

const silks={
  rq_rosnah:[0xd5417a,0xff99aa,0xffdb72],
  rq_nadia:[0xd95449,0xf68d67],
  rq_zainab:[0xae5cd0,0xffc97a],
  rq_ranger_siti:[0x889f32,0xdada7a],
  town_kampong_salma:[0xce83de,0xf9b5e5],
  homecoming_town_kampong_salma:[0x9c56c3,0xf4a3cf,0xffeaab],
  town_kranji_iman:[0xea6488,0xffe2b3],
  town_ubin_aminah:[0xd63161,0xff8985,0xffeda8],
  life_faridah:[0xf16f9f,0xffbfd5],
  transit_mapmaker:[0x2499a9,0xffebae],
  town_transit_suhana:[0xffbb13,0xe66019],
};

// A small five-petal block print in the tangent plane. Orient every
// petal to the curvature so none of the pattern floats in profile.
function print(m,f,u,v,r,c){
  const at=(a,b)=>f(u+r*a*.409,v+r*b,.005);
  const dot=at(0,0);
  for(let j=0;j<5;j++){
    const a=j*tau/5,x=Math.cos(a),y=Math.sin(a);
    const l=at(.642*x+.305*y,.642*y-.305*x);
    const p=at(x,y),h=at(.642*x-.305*y,.642*y+.305*x);
    m.quad(dot,l,p,h,j%2?c:tint(c,.908));
  }
  bead(m,...dot,.011,gold);
}

export function scarf(m,s){
  const {id}=s;
  const colors=silks[id];
  if(!colors)return false;
  const [silk,trim,flowers]=colors;
  const rain=id==='town_transit_suhana',field=id==='rq_ranger_siti';
  const deep=tint(silk,rain?.416:.603);
  const rows=[
    // width, top, bib, crown depth, collar depth
    [.298,.341,.249,.141,.288],
    [.321,.367,.274,.209,.354],
    [.332,.376,.288,.228,.384],
    [.339,.393,.311,.232,.398],
    [.347,.408,.323,.218,.405],
    [.372,.445,.361,.189,.407],
    [.398,.487,.399,.136,.393],
    [.421,.527,.421,.039,.332],
    [.427,.536,.44,-.056,.213],
    [.424,.532,.45,-.131,.035]
  ];
  const hem=(u,k,bias=0)=>{
    const a=(u-.5)*tau,x=Math.sin(a),y=Math.cos(a),b=Math.max(0,-y),h=Math.max(0,y);
    const j=Math.min(rows.length-2,Math.floor(k)),p=rows[j],q=rows[j+1];
    const mix=i=>p[i]+(q[i]-p[i])*(k-j);
    const w=k/9,slack=w*(.336+.664*Math.min(1,b*3));
    const crease=slack*(.009*Math.sin(13*a+w*2)+.006*Math.sin(7*a-.65*w));
    const biasCut=.056*x*Math.sin(w*3.14159)*b;
    const crown=mix(1)*(field?.967:1);
    const width=mix(0)+bias+crease+(rain?.021*h:.012*b);
    const z=mix(3)+(mix(4)-mix(3))*b*b+.056*(1-w)*h*h+.032*(1-w)*Math.cos(a*3.7)**2;
    return [x*width,
      1.036+y*((y>0?crown:mix(2))+crease+bias)+biasCut-(rain?.042*h*h*Math.abs(x):0),
      z+.039*Math.abs(x)*(1-w)-.014*Math.sin(a*5)*w+.49*bias];
  };
  const rear=(u,v,bias=0)=>{
    const [x,y,z]=hem(u,9),rad=v*Math.PI*.5;
    const bend=Math.cos(rad),drop=Math.sin(rad);
    const ripple=Math.sin(v*Math.PI)*(.014*Math.cos(tau*3*u+v)+.008*Math.sin(tau*8*u+3*v));
    const low=Math.max(0,1-y)*bend;
    return [x*bend*(1+ripple),1.049+(y-1.049)*bend+ripple-.077*low*drop,
      z*bend-(.453+bias)*drop-.122*low*drop+ripple];
  };
  const count=m.coarse?27:56;
  sheet(m,(u,v)=>hem(u,v*9),count,9,(u,v)=>{
    const crease=Math.cos(6.283*u*11+v)*.037;
    return v<.162?deep:v<.245?tint(trim,.716):v<.379?trim:
      tint(silk,.889+.109*Math.sin(v*8.82)+crease+.098*Math.cos(tau*(u-.5)));
  });
  sheet(m,rear,count,m.coarse?6:13,(u,v)=>tint(silk,.872+.112*v+.059*Math.sin(u*8*tau+v*3)));
  piping(m,t=>hem(t,1.78,.002),count,.012,deep);
  piping(m,t=>hem(t,2.96,.006),count,.008,trim);
  if(!m.coarse)piping(m,u=>hem(u,4.67,.008),count,.006,tint(silk,1.26),5);
  if(rain){
    piping(m,u=>hem(u,3.75,.002),count,.014,0x292234);
    piping(m,u=>hem(u,4.161,.006),count,.009,trim);
    for(const d of sides)m.curve([[.295*d,.878,.274,.011,0x493424],[.29*d,.743,.324,.011],
      [.247*d,.597,.387,.012],[.239*d,.548,.396,.017,brass]],6);
  }else{
    // The lower panel is pinned under one cheek and gathers along the
    // other. The outer edge rests on the collar, above the bib or sash.
    const pin=id==='town_kampong_salma'||id==='town_ubin_aminah'?-1:1;
    const flap=(u,v)=>{
      const a=(u-.5)*2.384,mid=Math.sin(u*Math.PI);
      const vFold=Math.sin(10.4*v-2.17*u);
      const slope=.085*Math.cos(Math.PI*u)*pin;
      const radius=.386+mid*(.035+.019*vFold)+.014*v;
      return [Math.sin(a)*radius,.819+slope+.109*a*a-mid*(.048+.118*v)-.013*vFold,
        Math.cos(a)*radius+.026*mid];
    };
    sheet(m,flap,m.coarse?16:31,m.coarse?5:11,(u,v)=>tint(silk,.927+.119*Math.sin(10.4*v-2.17*u)),true);
    piping(m,t=>flap(t,.98),24,.007,tint(trim,.942));
    if(flowers||id==='life_faridah')piping(m,t=>flap(t,.902),24,.004,trim);
    for(const d of sides){
      const fold=(u,v)=>{
        const a=(d<0?.014:.724)+u*.262;
        return hem(a,4+.81*Math.sin(a*16)+v*1.399,.007+.013*Math.sin(v*3.14));
      };
      sheet(m,fold,17,4,(u,v)=>tint(silk,.85+.267*v));
      piping(m,t=>fold(t,.846),17,.007,tint(silk,1.165));
    }
  }
  if(flowers){
    for(let i=0;i<15;i++)print(m,(u,v,r)=>hem(u,5.816+v*8.524,r+.004),
      (i+.469)/15,.066*Math.sin(i*8.39),i%3?.046:.059,i%3?flowers:pearl);
    if(!m.coarse)for(let j=0;j<3;j++){
      const n=15-3*j;
      for(let i=0;i<n;i++){
        const u=(i+.065+j*.499)/n;
        print(m,rear,u,.133+.266*j+.052*Math.sin(8.43*i),i%2?.051:.04,i%3?pearl:flowers);
      }
    }
  }
  const a=id==='town_kampong_salma'?.164:.869;
  if(!rain&&!field)m.group(...hem(a,4.063,.018),a>.5?.896:-.896,()=>{
    m.ellipsoid(0,0,0,.041,.048,.022,brass,10,5);
    m.ellipsoid(0,.002,.012,.033,.038,.019,gold,10,6);
    bead(m,-.003,.005,.029,.018,pearl);
  });
  if(!field&&!rain&&id!=='rq_nadia'&&id!=='transit_mapmaker'){
    const tail=(u,v)=>{
      const t=v*v,side=id==='rq_zainab'||id==='homecoming_town_kampong_salma'?1:-1;
      const x=(u-.5)*(.196+.144*v)+side*(.03+.143*v);
      const y=1.085-.536*v-.058*t*Math.sin(u*3.14)+.104*(u-.5)*v;
      return [x,y,-.381-.059*Math.sin(v*2.822)+x*x*.51+.013*Math.sin(u*15.2+1.314*v)];
    };
    sheet(m,tail,m.coarse?9:19,8,(u,v)=>tint(silk,.909+.084*Math.sin(15.2*u+.663*v)));
    piping(m,u=>tail(u,.969),17,.008,trim);
    if(!m.coarse)for(const k of [0,1])piping(m,v=>tail(k,v),11,.008,tint(silk,.713));
  }
  if(id==='transit_mapmaker')m.group(...hem(.269,4.917,.02),-.91,()=>{
    m.rod(0,-.133,0,0,.131,0,.019,0xe99816,9);
    m.frustum(0,.165,0,.019,0,.068,0xffdab0,9);
    m.frustum(0,-.142,0,.02,.02,.036,0xfd7151,9);
  },1,0,-.667);
  return true;
}

// The light keeper's veil clears the cheeks and opens over the cape.
// Gold binding joins the two edges at the top, just below the halo.
export function veil(m) {
  const rows=[
    // hem, width, depth, opening angle
    [.692,.532,.483,.922],[.762,.483,.474,.973],[.916,.438,.433,.946],
    [1.071,.417,.421,.953],[1.246,.391,.399,.904],[1.357,.333,.334,.731],
    [1.423,.279,.296,.522],[1.477,.194,.239,.289],[1.496,.141,.171,.096],
    [1.506,.114,.127,0],[1.52,.068,.084,0],[1.529,0,0,0]
  ];
  const edge=(u,v,b=0)=>{
    const j=Math.min(10,Math.floor(v)),q=rows[j],r=rows[j+1];
    const f=i=>q[i]+(v-j)*(r[i]-q[i]);
    const a=f(3)+u*(tau-2*f(3)),x=Math.sin(a),z=Math.cos(a);
    const lower=1-v/11,flare=(.021*Math.sin(a*13+.471*v)+.014*Math.cos(a*7-v*.716))*lower;
    return [x*(f(1)+flare+b),f(0)+(.029*Math.cos(7*a)-.091*z)*lower**3,
      z*(f(2)+flare+b)-.039+.081*Math.max(z,0)*lower];
  };
  sheet(m,(u,v)=>edge(u,v*11),m.coarse?23:49,11,
    (u,v)=>tint(pearl,.933+.065*Math.cos(tau*10*u+v*5)));
  for(const d of [0,1]){
    const trim=(u,v)=>edge(d?1-.022*u:.022*u,v*9.045,.006);
    sheet(m,trim,4,16,(u,v)=>tint(gold,.714+.418*u),d>0);
    piping(m,t=>trim(0,t),18,.014,brass);
    piping(m,t=>trim(1,t),18,.008,gold);
    if(!m.coarse)piping(m,t=>trim(.488,t),21,.009,0xffe8a5);
  }
  piping(m,u=>edge(u,0),42,.013,brass);
  piping(m,u=>edge(u,.344,.003),42,.009,gold);
  m.group(0,1.684,0,0,()=>{
    const ring=(t,r,h=0)=>[r*Math.sin(tau*t),h,r*Math.cos(tau*t)];
    for(const d of sides){
      piping(m,t=>ring(t,.271,d*.016),27,.012,gold);
    }
    piping(m,t=>ring(t,.266),27,.017,0xe78b12);
    piping(m,t=>ring(t,.284,.007),27,.006,0xfff3b7,5);
    for(let j=0;j<12;j++){
      const a=(j+.5)/12;
      bead(m,...ring(a,.279,.005),j%3?.012:.019,pearl);
    }
  },1,-.128,-.041);
}
