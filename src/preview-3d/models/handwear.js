import {ink,leather,brass,gold,pearl,sides,silver,steel,rigid,stroke,tau,bead} from './figure.js';
import {finish,surface} from '../surfaces.js';
import {piping} from '../modelling.js';
import {inlay,crest,petal} from './etching.js';

const fist={c:0xb95125,shadow:leather,edge:gold,shine:0xf09b48,gem:0xf5f6da,rank:1,mark:'sun'};
// The practice pair shares the punch pivot with fitted weapons. Keep
// the thumb inside the guard and roll the leather over the knuckles.
function sparring(m,d,claws,open,bare=false) {
  const face=claws?0xc42133:0xfff2d2,shadow=claws?0x681935:0xbc8a59;
  surface(m,claws?finish.leather:finish.cloth,()=>{
    m.group(0,.008,-.119,0,()=>{
      m.lathe([[0,0,0,ink],[0,.096,.084,ink],[.019,.116,.1,shadow],[.046,.116,.1,face],
        [.105,.108,.1,face],[.117,.11,.1,shadow],[.138,.129,.106,face],
        [.221,.14,.113,face],[.27,.129,.091,face],[.31,.085,.061,shadow],[.327,0,0,shadow]],14,true,true);
    },1,Math.PI/2);
    m.ellipsoid(-d*.113,-.042,.063,.058,.073,.092,claws?0x9c2036:0xe6c59c,10,6);
    for(let i=-1;i<=1;i++){
      const x=.075*i,z=.165-.018*Math.abs(i);
      m.ellipsoid(x,.01,z,.059,.075,.052,face,10,5);
      if(claws&&!bare)surface(m,finish.metal,()=>{
        m.block(x,.09,.094,.063,.039,.086,brass,.012);
        const t=.314-.038*Math.abs(i);
        m.sweep([[x,.091,.103,.025,steel],[x,.108,.162,.029,silver],
          [x*1.12,.095,t-.075,.023,0xeffdff],[x*1.19,.043,t,0,steel]],5);
      });
    }
    if(!claws){
      for(let j=0;j<4;j++){
        const z=.124-j*.059;
        piping(m,t=>[.13*Math.cos(t*tau),.009+.107*Math.sin(t*tau),z+.038*Math.cos(t*tau+.17*j)],
          12,.014,j===2?0xe6b374:pearl,5);
      }
      if(open)m.ellipsoid(-d*.122,.043,.122,.039,.049,.098,pearl,8,5);
    }else{
      for(const z of [-.104,-.027])m.rod(0,0,z,0,0,z+.014,.118,pearl,12);
      for(const f of sides)m.rod(-.049*f,-.098,-.093,.049*f,-.106,-.029,.009,ink,5);
    }
  });
}
export function boxingMitt(m,d) {
  rigid(m,'gauntlet:unarmed:'+d,part=>sparring(part,d,true,false,true),m.coarse||0);
}

export function gauntlet(m,d,type,open,pattern){
  if(!pattern&&(type==='claws'||type==='knuckles'))return rigid(m,'gauntlet:practice:'+type+':'+d+':'+Number(!!open),
    part=>sparring(part,d,type==='claws',open),m.coarse||0);
  const p=pattern||fist,glove=type==='monk_gloves',claws=type==='claws';
  rigid(m,'gauntlet:'+type+':'+d+':'+Number(!!open)+':'+p.id,m=>{
    // Keep the forged knuckle or palm guard visible over the soft cuff.
    if(claws)surface(m,finish.leather,()=>{
      m.ellipsoid(0,-.016,.049,.142,.102,.107,0xb52031,14,8);
      m.ellipsoid(-.12*d,-.042,.06,.056,.074,.078,0x961c30,9,6);
    });
    // Bands and lacing follow the inside of each wrist.
    m.rod(0,0,-.01,0,0,-.134,.103,claws?0xab1f31:0xf1dbba,10);
    for(const z of [-.035,-.123])m.rod(0,0,z,0,0,z+.019,.116,claws?p.edge:pearl,11);
    if(!claws)for(const z of [-.091,-.056])
      piping(m,t=>[.11*Math.cos(t*tau),.11*Math.sin(t*tau),z+.024*Math.cos(t*tau)],14,.012,pearl,5);
    for(let i=0;i<3;i++)for(const f of sides)
      m.rod(.048*f,-.098,-.105+i*.022,-.048*f,-.1,-.085+i*.022,.006,pearl,4);
    if(glove){
      m.group(0,.028,.001,0,()=>m.lathe([[-.057,.11,.102,p.shadow],
        [.006,.133,.119,p.c],[.069,.148,.141,p.c],[.123,.146,.135,p.c],
        [.176,.112,.098,p.c],[.211,.064,.051,p.c],[.223,0,0]],19,true),1,Math.PI/2);
      for(let j=-3;j<=3;j++){
        const x=.031*j,z=.224-x*x*2.9;
        m.ellipsoid(x,.046,z,.008,.011,.004,p.edge,6,4);
      }
      m.ellipsoid(-.112*d,-.018,.055,.064,.086,.096,p.shadow,10,6);
      m.curve([[-.062*d,-.086,.104,.011,p.edge],[-.096*d,-.067,.147,.009],[-.106*d,-.012,.154,.008],
        [-.123*d,.029,.091,.009]],6);
      m.curve([[-.136,-.003,.105,.008,p.shadow],[-.114,.013,.159,.008],
        [-.048,.02,.214,.008],[.049,.02,.214,.008],[.114,.013,.159,.008],[.136,-.003,.105,.008]],6);
      for(const d of sides)for(let j=0;j<4;j++){
        const x=(.036+j*.016)*d;
        m.ellipsoid(x,-.062+j*.013,.18+.007*j,.005,.008,.004,p.shadow,6,4);
      }
      m.group(0,.097,.199,0,()=>crest(m,0,0,0,.066,p),1,-.51);
      m.group(.132*d,.052,.051,Math.PI*d/2,()=>inlay(m,0,0,.004,.033,p));
      m.ellipsoid(0,.092,-.061,.076,.019,.039,p.c,8,5);
      m.group(0,.108,-.061,0,()=>inlay(m,0,0,0,.037,p),1,-Math.PI/2);
      return;
    }
    m.block(0,.009,.035,.224,.184,.184,p.shadow,.043);
    m.block(0,.076,.048,.231,.071,.178,p.c,.029);
    m.ellipsoid(-d*.112,-.034,.071,.041,.052,.074,p.c,8,4);
    for(let i=-1;i<=1;i++){
      m.ellipsoid(i*.074,-.011,.127,.043,.073,.049,claws?0xd9303a:p.c,8,5);
      if(claws){
        const tiger=p.base==='tiger_fang';
        const length=(tiger?.367:.323)-Math.abs(i)*.041;
        m.block(i*.073,.088,.103,.069,.067,.089,p.edge,.014);
        m.curve([[i*.071,.087,.123,.028,tiger?pearl:p.shine],[i*.082,.102,.204,.031],
          [i*.094,.088,length-.052,.021],[i*.1,.027,length,0]],6);
      }else{
        m.ellipsoid(.071*i,.029,.169,.034,.046,.021,p.edge,7,4);
        inlay(m,i*.071,.029,.188,.026,p);
      }
    }
    if(open)m.ellipsoid(0,.092,.115,.111,.124,.055,pearl,8,5);
    m.group(0,.111,.019,0,()=>crest(m,0,0,0,.067,p),1,-Math.PI/2);
  });
}
export function shuriken(m,size=.145,pattern) {
  const p=pattern||{c:steel,edge:gold,gem:0x35c4df,shine:silver,shadow:ink,rank:1};
  const n=p.rank>=4?6:p.rank>=2?5:4;
  m.group(0,0,0,0,()=>rigid(m,'shuriken:'+p.id,m=>{
    for(let i=0;i<n;i++)m.group(0,0,0,i*tau/n,()=>{
      const x=.105*Math.sin(Math.PI/n);
      // The centre is pierced through. Each edge bevel catches the light.
      for(const d of sides){
        const l=[-x,0,.027],r=[x,0,.024],ridge=[0,d*.026,.06],tip=[.052,0,.183];
        m.tri(l,ridge,tip,p.c);
        m.tri(ridge,r,tip,p.shine);
        m.tri(l,[0,d*.019,.027],ridge,p.shadow);
        m.tri(ridge,[0,d*.019,.027],r,p.shadow);
        if(p.rank>1)m.tri([.012,.027*d,.06],[.034,.016*d,.059],[.048,.006*d,.151],p.gem);
      }
      m.rod(-.038,.014,.026,.038,.014,.026,.011,p.edge,6);
      m.rod(-.038,-.014,.026,.038,-.014,.026,.011,p.edge,6);
    });
  }),size/.18);
}
const silk={c:0xda3169,shadow:0xa51246,gem:pearl,edge:gold,shine:0xff89a6,rank:2,mark:'flower'};
export function fan(m,spread,pattern) {
  const p=pattern||silk;
  const at=(a,r,z)=>[r*Math.sin(a),r*Math.cos(a),z];
  const high=p.rank>=3,lace=p.base==='peranakan_lattice_fan';
  const n=high?16:p.rank?12:10;
  for(let i=0;i<n;i++){
    const a=(i*2/n-1)*spread,b=((i+1)*2/n-1)*spread;
    const z=i%2?.034:0,t=.034-z;
    const middle=(a+b)*.5;
    const panel=(r1,r2,c)=>m.quad(at(a,r1,z),at(a,r2,z),at(b,r2,t),at(b,r1,t),c);
    panel(.157,.206,p.shadow);
    panel(.206,.222,p.edge);
    panel(.222,.496,i%2?p.c:p.shine);
    panel(.496,.514,p.edge);
    panel(.514,.55,p.shadow);
    m.rod(0,-.063,0,...at(a,.563,z),.011,p.rank>1?p.shadow:leather,5);
    m.rod(...at(a,.548,z),...at(b,.548,t),.008,p.edge,6);
    if(spread>.426){
      const center=at(middle,.422,.017);
      m.tri(at(a,.496,z+.004),at(b,.496,t+.004),at(middle,.381,.029),i%2?p.edge:p.shadow);
      if(high||lace){
        const colour=i%2?p.gem:p.edge;
        m.tri(at(a,.248,z+.003),at(b,.248,t+.003),at(middle,.373,.03),colour);
        if(lace)for(const s of sides)
          m.rod(...at(middle+s*(b-a)*.426,.242,s>0?t:z),...at(middle-s*(b-a)*.426,.475,s>0?z:t),.007,pearl,4);
      }
      if(i%2===0&&p.rank>0)bead(m,center[0],center[1],.036,.014,p.gem);
    }
    if(high&&i%2===0)petal(m,...at(a,.547,z),.022,.051,p.edge,-a);
  }
  m.rod(0,-.063,0,...at(spread,.563,0),.015,p.shadow,5);
  bead(m,0,-.019,.014,.056,p.edge);
  inlay(m,0,-.019,.067,.038,p);
  if(high){
    stroke(m,[[0,-.043,0],[-.027,-.112,0],[.002,-.142,.018]],.008,brass);
    bead(m,.002,-.152,.018,.021,p.gem);
    m.frustum(.002,-.209,.018,.034,.015,.089,p.edge,7);
  }
}
