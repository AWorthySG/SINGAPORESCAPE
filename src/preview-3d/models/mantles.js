import {embroidery,tied,wings} from './embroidery.js';
import {inlay} from './etching.js';
import { gold, gleam, pearl, sides, tau } from './figure.js';

// Coordinates of the needle follow the cloth. A rigid ornament attached to
// the centre of a moving cloak would float out when the wearer lunges.
function needle(m,point,silk,shade,inlay) {
  const pt=(x,y,h=.012)=>point(x,.48+y*.72,h);
  const panel=(q,colour=silk,h)=>{
    const vs=q.map(([x,y])=>pt(x,y,h));
    for (let i=1;i<vs.length-1;i++) {
      const a=q[0],b=q[i],c=q[i+1];
      if ((b[0]-a[0])*(c[1]-a[1])>(b[1]-a[1])*(c[0]-a[0])) m.tri(vs[0],vs[i],vs[i+1],colour);
      else m.tri(vs[0],vs[i+1],vs[i],colour);
    }
  };
  function ribbon(path,width,col=silk,h=.017) {
    for (let i=1;i<path.length;i++) {
      const [x,y]=path[i-1],[u,v]=path[i],scale=width/Math.max(.001,Math.hypot(u-x,v-y));
      const dx=(v-y)*scale,dy=(x-u)*scale;
      // A long chord would disappear inside the centre of a billowing
      // cape. Follow each of the major folds instead.
      const steps=Math.ceil(Math.max(Math.abs(u-x)/.112,Math.abs(v-y)/.21));
      for(let j=0;j<steps;j++){
        const a=x+(u-x)*j/steps,b=y+(v-y)*j/steps;
        const c=x+(u-x)*(j+1)/steps,d=y+(v-y)*(j+1)/steps;
        panel([[a-dx,b-dy],[c-dx,d-dy],[c+dx,d+dy],[a+dx,b+dy]],col,h);
      }
    }
  }
  function gem(x,y,size,n=4,c=silk,h=.019) {
    const corner=i=>[x+Math.sin(i*Math.PI/n)*size*(i%2?.42:1),y-Math.cos(i*Math.PI/n)*size*(i%2?.42:1)];
    for(let i=0;i<2*n;i++)panel([[x,y],corner(i),corner(i+1)],i%2?gleam:c,h);
  }
  function rays(n,a,b,col=silk) {
    for(let i=0;i<n;i++){
      const dir=tau*(i+.5)/n;
      const p=(r,z)=>[r*Math.sin(dir+z),r*Math.cos(dir+z)];
      panel([p(a,-.095),p(b,0),p(a,.095)],i%2?col:gleam);
    }
  }
  return {panel,ribbon,gem,rays,shade,inlay};
}
function crest(id,{panel,ribbon,gem,rays,shade,inlay}) {
  switch(id) {
    case 'wizard':
      rays(10,.36,.445);
      gem(0,0,.349,5);
      gem(0,0,.135,5,inlay,.031);
      for(const d of sides)gem(.54*d,-.15*d,.074);
      break;
    case 'sorcerer': {
      const p=(i,h)=>{
        const a=-.81+i*.201,b=h?.284:.358;
        return [b*Math.cos(a)+(h?-.147:0),b*Math.sin(a)+(h?.044:0)];
      };
      const pt=(i,inner)=>{
        const outer=p(i,0),cut=p(i,1),w=inner?Math.sin(i*Math.PI/20):0;
        return [outer[0]*(1-w)+cut[0]*w,outer[1]*(1-w)+cut[1]*w];
      };
      for(let i=0;i<20;i++)panel([pt(i,0),pt(i+1,0),pt(i+1,1),pt(i,1)],i<6?gleam:gold);
      gem(-.156,.017,.147); gem(-.37,-.223,.073); gem(.411,.228,.056);
      break;
    }
    case 'priest': case 'paladin':
      if(id==='paladin')rays(14,.214,.398);
      for(const d of sides){
        ribbon([[.23*d,-.315],[.37*d,-.18],[.369*d,.12],[.11*d,.361]],.023);
        panel([[0,-.312],[d*.069,-.27],[d*.054,-.098],[0,-.09]],d===1?gold:gleam);
        panel([[d*.042,-.119],[d*.22,-.141],[d*.22,-.034],[d*.042,-.044]]);
        panel([[0,-.095],[d*.049,-.086],[d*.051,.185],[0,.301]],d===1?gold:gleam);
      }
      gem(0,-.08,.077,4,0xd92940,.029);
      break;
    case 'zealot':
      for(const d of sides) {
        ribbon([[d*.064,.321],[d*.202,.227],[d*.298,.033],[d*.244,-.159]],.042);
        panel([[0,.259],[d*.156,.106],[d*.083,-.126],[0,-.368]],d===1?0xff7320:gold);
      }
      gem(0,.071,.147,4,pearl,.03); gem(0,.425,.06);
      break;
    case 'knight':
      for(const d of sides){
        ribbon([[0,-.264],[d*.125,-.2],[d*.266,-.2],[d*.206,.155],[0,.323]],.03);
        for(let i=0;i<3;i++){
          const x=(.318+.048*i)*d,y=.221-.135*i;
          panel([[x,y],[x+.11*d,y-.062],[x+.138*d,y-.182],[x+.044*d,y-.111]],pearl);
        }
      }
      gem(0,0,.168,4,0x85e2ff);
      break;
    case 'rogue':
      for(const d of sides) {
        panel([[0,.123],[d*.285,-.221],[d*.492,-.249],[d*.125,.097]]);
        panel([[.207*d,.041],[.393*d,-.06],[.307*d,.079],[.163*d,.154]],0xec71bc);
      }
      gem(0,-.033,.154); gem(0,.273,.102);
      break;
    case 'swordsman':
      for(const d of sides) {
        ribbon([[0,.307],[d*.24,.132],[d*.316,-.133]],.026);
        panel([[0,.407],[d*.061,.067],[0,-.185]],d===1?pearl:0xf2bf83);
      }
      ribbon([[-.171,-.076],[0,-.142],[.171,-.076]],.035);
      ribbon([[0,-.144],[0,-.314]],.032);
      gem(0,-.339,.082);
      break;
    case 'lancer': case 'gladiator':
      for(const d of sides) {
        panel([[0,-.413],[d*.189,-.042],[d*.043,-.127],[0,.36]]);
        for(let k=0;k<2;k++)ribbon([[d*.365,-.139+k*.141],[d*.142,.082+k*.141]],.043,k?gleam:pearl);
      }
      break;
    default:
      for(const d of sides)ribbon([[0,-.383],[d*.36,-.018],[0,.383]],.022);
      gem(0,0,.233); gem(0,0,.087,4,shade,.035);
  }
}

// The shoulder line stays put. The hem lags the strides, drifts sideways
// at rest, and lifts through a dodge or the follow-through of an attack.
export function mantle(m,id,motion,dark,main,trim,p=null) {
  const base=p?.base||'';
  if(p){
    if(base==='garuda_wings')return wings(m,p,motion);
    if(base.endsWith('_sash'))return tied(m,p,motion);
    dark=p.shadow;main=p.c;trim=p.edge;
  }
  const torn=/warlord|revenant|banyan_wraith|fire_cape|ember_mantle/.test(base);
  const scallop=/shadow_cloak|siren|seven_suns|orchid_mirage|hornbill/.test(base);
  const pennant=p?.job==='lancer';
  const cloak=p&&(/cloak|moon|mantle|banyan/.test(base)||p.rank>=4);
  const plume=p?.job==='ranger'||base.includes('hornbill');
  const festive=!!p?.season;
  const {time,walk,stride=0,release=0,tuck=0,drag=0}=motion;
  const flutter=.05+.53*walk+.4*release+.31*tuck+.25*Math.abs(drag);
  const wind=Math.sin(3.57*time)*.017-.055*stride;
  const rogue=p?base==='shadow_cloak':id==='rogue';
  const pointed=p?pennant||p.job==='knight'||p.mark==='stars':rogue||id==='swordsman'||id==='knight';
  const short=p?plume:id==='lancer'||id==='gladiator';
  const length=pennant?.65:short?.466:cloak?.63:rogue?.52:.566;
  const width=pennant?.68:plume?.941:1;
  const point=(u,t,h=0)=>{
    const w=t*t, a=Math.abs(u);
    let rim=rogue?.137*(a-.63)**2:pointed?(pennant?.273:.143)*a:.081*a*a;
    if(torn)rim+=.115*(1-Math.abs(Math.cos(6*u*Math.PI)))*w*w;
    if(scallop)rim+=.071*(1-Math.cos(4*u*Math.PI))*w;
    if(festive)rim+=.039*(1-Math.cos(6*u*Math.PI))*w;
    if(plume)rim+=.044*Math.sin(4*u*Math.PI)*w;
    const ripple=.017*Math.cos(3.33*Math.PI*u+.357*t+drag*t)*(.58+a+t*.37);
    return [
      width*u*(.356+t*.067)+wind*w+.195*drag*w,
      .761-(length-rim)*t+w*(.062*flutter+.021*flutter*Math.sin(7*time+3*u)),
      -.462+.149*u*u*width-(.042+.186*flutter)*t-.026*Math.sin(t*Math.PI)
        +ripple+.018*w*Math.sin(time*4.1+u*3.25)-h
    ];
  };
  const steps=[0,.063,.257,.414,.593,.796,.866,.889,.958,1];
  for(let i=-12;i<12;i++) {
    const a=i/12,b=(i+1)/12;
    let p=point(a,0),q=point(b,0);
    for(let j=1;j<steps.length;j++) {
      const t=steps[j],r=point(b,t),s=point(a,t);
      const c=festive&&j===9?pearl:j===1||j===9||j===7||i===-12||i===11?trim:
        j===8||Math.cos(3.33*Math.PI*(a+b)*.5+.357*t)>.837?dark:main;
      m.quad(p,q,r,s,c);
      p=s;q=r;
    }
  }
  const pen=needle(m,point,trim,dark,main);
  if(!p||!embroidery(p,pen))crest(p?.job||id,pen);
  if(p){
    m.group(...point(0,.061,.018),Math.PI,()=>{
      m.ellipsoid(0,0,0,.095,.045,.023,dark,9,5);
      inlay(m,0,0,.021,.044,p);
      if(base==='raid_ember_mantle'){
        m.sweep([[0,.003,.044,.022,0xfc6427],[-.006,.033,.041,.014],[.022,.071,.046,0]],7);
      }
    });
    if(festive){
      for(let j=-9;j<=9;j++)m.ellipsoid(...point(j/9,.05,.019),.031,.029,.022,pearl,7,4);
    }
  }
  for(const d of sides) {
    if(p?.job==='karung_guni'||p?.base==='mosquito_net_cape')continue;
    pen.gem(.698*d,.392,.064,4,p?.gem||trim);
    pen.ribbon([[d*.747,.211],[d*.746,-.247],[d*.576,-.421]],.016);
  }
}
