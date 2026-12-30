import {sheet,piping,tint} from '../modelling.js';
import {finish,surface} from '../surfaces.js';
import {embroidery,tied,wings} from './embroidery.js';
import {inlay} from './etching.js';
import { gold, gleam, pearl, sides, tau } from './figure.js';

// Coordinates of the needle follow the cloth. A rigid ornament attached to
// the centre of a moving cloak would float out when the wearer lunges.
function needle(m,point,silk,shade,inlay) {
  const pt=(x,y,h=.016)=>point(x,.48+y*.72,h);
  // Split on cloth coordinates, never the current 3D distance. A flapping
  // hem can then keep the same vertices as a resting one. Neighbouring
  // triangles choose the same splits along a shared edge.
  const stepX=m.coarse?.23:.148, stepY=m.coarse?.38:.243;
  function span(a,b) {
    return Math.max(Math.abs(a[0]-b[0])/stepX,Math.abs(a[1]-b[1])/stepY);
  }
  function patch(a,b,c,col,h){
    const ab=span(a,b),bc=span(b,c),ca=span(c,a);
    if(Math.max(ab,bc,ca)<=1) {
      m.tri(pt(...a,h),pt(...b,h),pt(...c,h),col);
      return;
    }
    if (bc>ab && bc>=ca) [a,b,c]=[b,c,a];
    else if (ca>ab) [a,b,c]=[c,a,b];
    const mid=[.5*(a[0]+b[0]),.5*(a[1]+b[1])];
    patch(a,mid,c,col,h);
    patch(mid,b,c,col,h);
  }
  const panel=(q,colour=silk,h)=>{
    for (let i=1;i<q.length-1;i++) {
      const a=q[0],b=q[i],c=q[i+1];
      if ((b[0]-a[0])*(c[1]-a[1])>(b[1]-a[1])*(c[0]-a[0])) patch(a,b,c,colour,h);
      else patch(a,c,b,colour,h);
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
  const cleric=id==='priest'||id==='paladin',spell=id==='wizard'||id==='sorcerer';
  const length=pennant?.689:short?.584:cloak||cleric?.738:rogue?.664:spell?.72:.702;
  const width=pennant?.68:plume?.941:1;
  const spread=p?(cloak?.134:.088):spell?.212:rogue?.129:cleric?.17:.134;
  const flared=!p&&(spell||cleric||rogue||id==='zealot');
  // Allow more cloth across the skirt than the waist, with a return
  // under each outer fold. The heraldry uses the very same surface.
  const lining=festive?pearl:spell&&!p? (id==='wizard'?0x3775ca:0xbc4a98):trim;
  const edgeTone=tint(lining,.753);
  const point=(u,t,h=0)=>{
    const w=t*t, a=Math.abs(u);
    let rim=rogue?.137*(a-.63)**2:pointed?(pennant?.273:.143)*a:.081*a*a;
    if(torn)rim+=.115*(1-Math.abs(Math.cos(6*u*Math.PI)))*w*w;
    if(scallop)rim+=.071*(1-Math.cos(4*u*Math.PI))*w;
    if(festive)rim+=.039*(1-Math.cos(6*u*Math.PI))*w;
    if(plume)rim+=.044*Math.sin(4*u*Math.PI)*w;
    if(!p){
      if(rogue)rim+=.069*Math.abs(Math.sin(u*Math.PI*1.5));
      if(id==='zealot')rim+=.052*Math.sin(3*u*Math.PI)**2;
      if(id==='paladin')rim+=.048*Math.sin(2*u*Math.PI)**2;
      if(id==='sorcerer')rim+=.067*Math.cos(2.5*Math.PI*u);
      if(id==='wizard')rim+=.084*Math.sin(2.5*Math.PI*u)**2;
      if(id==='knight')rim+=.061*Math.sin(2*Math.PI*u)**4;
    }
    // The pleats begin narrow between the shoulders, then open into
    // folds with a longer wavelength towards the free end. The centre
    // stays quiet enough for embroidery to remain legible in motion.
    const fall=1-(1-t)**3;
    const edge=a**3;
    const wave=3.41*Math.PI*u+.431*t+.132*Math.sin(u*4.9)+drag*t*.8;
    const ridge=Math.cos(wave)+.228*Math.cos(2*wave+.57);
    const ripple=(.014+.053*edge+.009*t)*ridge*(.14+.86*fall);
    const fold=.009*Math.sin(9*u-.831)+.013*Math.sin(time*3.9-2.42*t+4*u);
    const hem=.046*edge*(t-.346)+.039*edge*Math.sin(3.19*t);
    const shell=(.19+.81*t)*fall;
    const kick=(flared?.078:.051)*shell*Math.cos(3.336*Math.PI*u-.247+.227*drag);
    const turnup=.089*a**5*shell;
    return [
      width*u*(.311+.189*t+.021*fall+spread*shell+.022*edge*Math.sin(wave))+
        wind*w+.195*drag*w+fold*w,
      .828-.053*edge-(length-rim)*t+hem+w*(.106*flutter+.031*flutter*Math.sin(7*time+3*u)+fold)+.52*turnup,
      -.412+.181*u*u*width-(.114+.216*flutter)*fall-.094*w+turnup+kick*edge-.034*Math.sin(t*Math.PI)
        +ripple+.026*w*Math.sin(time*4.1+u*3.25)-h
    ];
  };
  // A continuous normal around every fold. Rolled side seams have
  // thickness at grazing angles, including from the front in a roll.
  const low=m.coarse||motion.lightCloth,across=low?16:32;
  const at=(u,t)=>point(u*2-1,t);
  surface(m,finish.cloth,()=>{
    sheet(m,at,across,low?7:12,(v,t)=>{
      const u=2*v-1;
      if(t===0||v===0||v===1)return dark;
      const valley=Math.max(0,Math.cos(3.41*Math.PI*u+.43*t));
      return tint(main,.897+.188*t+.061*Math.sin(5*u)-.287*valley*valley);
    });
    const stripe=(t,h,c)=>{
      const face=(v,k)=>point(v*2-1,t+h*k,c===dark?.004:.011);
      sheet(m,face,across,1,c);
    };
    stripe(.906,.094,dark);
    stripe(.917,.049,lining);
    if(!low){
      stripe(.916,.011,tint(trim,1.139));
      stripe(.881,.011,trim);
    }
    for(const d of sides){
      // A pointed, contrasting facing continues beneath the yoke.
      // It follows the curling return at the outside of the cape.
      const lapel=(t,v)=>point(d*(.954-(.062+.148*t)*(1-v)),t,
        .009+Math.sin(Math.PI*v)*(.007+.029*t));
      sheet(m,lapel,low?7:12,low?2:4,(t,v)=>v===1?edgeTone:
        tint(v===0?dark:lining,.93+.176*t-.129*Math.sin(8*t)),d>0);
      const selvage=(t,w)=>point(d*(.94+.06*w),t,.002);
      sheet(m,selvage,10,1,dark,d>0);
      piping(m,v=>point(.945*d,v,.005),12,.0064,trim,5);
      piping(m,v=>point(d,v),12,.009,dark,6);
    }
    piping(m,u=>at(u,1),across,.0095,dark,6);
    const yoke=(u,v)=>{
      const [x,y,z]=point(u*2-1,.009+v*(.103+.092*Math.sin(u*Math.PI)),
        .029+.017*Math.sin(v*Math.PI));
      return [x,y+.036*(1-v)**2,z];
    };
    sheet(m,yoke,across,3,(u,v)=>v===1?dark:tint(main,1.103-.321*v));
    piping(m,u=>yoke(u,.848),across,.0098,trim,5);
    if(!low)piping(m,u=>yoke(u,.045),across,.012,dark,5);
  });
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
