import {sides,gold,pearl,shade} from '../creatures/shapes.js';
import {vane,vaneTip} from '../creatures/vanes.js';
import {bead,badge,loop} from '../../preview-3d/models/figure.js';
import {sheet} from '../../preview-3d/modelling.js';

const wine=0xa62c39,red=0xde3b48,brass=0xdc943e,ink=0x33243e,hide=0x683526,umber=0xa35626;

// Stagger the feet and open the weapon shoulder in the resting pose.
// Local and field fighters carry the same weapon into the same impact,
// from different guards. Barrel pitch stays independent of the wrist.
const grips={
  // torso turn, foot stagger, weapon height, offhand height, wrist roll, pitch
  bandit:[
    [-.147,.061,.103,.028,.066,-.29],[.176,-.079,.018,.129,.374,.488],
    [.231,.044,.113,.033,.081,-.442],[-.296,.137,.036,.148,.651,.233],
    [.093,-.116,.207,.047,.129,-.214],[-.215,-.062,.063,.199,.297,.39],
  ],
  outlaw:[
    [-.211,.097,.014,.087,0,.122],[.16,-.052,-.035,.124,0,-.347],
    [.161,-.105,.031,.08,0,-.241],[-.214,.142,.092,.031,0,-.459],
    [.297,.072,-.016,.157,0,.226],[-.144,-.065,.016,.186,0,.194],
  ],
  goblin:[
    [.048,.029,0,0,.13,0],[-.231,.082,.062,.074,.33,.178],
    [.314,-.143,.147,.092,.177,-.239],[-.281,.118,.021,-.057,.716,.416],
    [.116,.096,.107,-.033,.519,.083],[-.149,.149,.162,.063,.104,-.168],
  ],
};
export function grip(p){
  const {rank,habitat}=p.form||{};
  const row=grips[p.key]?.[rank];
  if(!row||!habitat&&!rank)return;
  const [turn,step,hand,off,roll,pitch]=row;
  const rest=(1-.831*(p.walk||0))*(1-p.hit);
  return {turn:(habitat?-turn:turn)*rest,
    step:(habitat?-step:step)*rest,
    weapon:habitat?off:hand,other:habitat?hand:off,
    roll:habitat?(roll*.813+.213):roll,
    pitch:habitat?-pitch*.876:pitch};
}

export function mantle(m,p,outlaw){
  const {t,hit,step}=p;
  const {rank=0,habitat,fan=1}=p.form||{};
  const waves=outlaw?3:4,long=outlaw||rank===4;
  const trim=habitat?0xffd472:outlaw?0xa83842:brass;
  const cloth=outlaw?0x432339:rank===4?0x714034:0x9e4523;
  const trail=habitat&&(outlaw||rank===4);
  const span=(long?.306:.216)*fan*(trail?(rank===2?1.346:1.237):1);
  // Three radiating folds twist behind the shoulders. The hem lifts
  // first on the side opposite the striking hand.
  const cape=(u,v)=>{
    const a=u*2-1,k=v*v;
    const x=a*(.186+v*span)+(.102*step+.051*Math.sin(t*4)+.112*hit)*k;
    const fold=Math.sin(waves*u*6.2831853+3*v+Math.sin(t*3.719)*v*.69);
    const z=-.157+.091*a*a-.038*v-.173*v*k-.057*Math.sin(v*Math.PI)-k*.22*hit;
    const wave=k*(.028*fold+.047*Math.sin(t*4.835+3*u)+.096*hit*(1-.62*a));
    const lift=trail?k*(.172+(.164+.034*(rank%3))*a+.079*Math.cos(a*3+t*3.128)):0;
    return [x,.145-(long?.461:.394)*v+wave+lift,z-1.076*lift+(.016+.049*v)*fold+.054*Math.cos(t*4.31)*k];
  };
  const n=m.coarse?12:24;
  sheet(m,cape,n,m.coarse?5:9,(u,v)=>v>.955?trim:u<.06||u>.94?shade(cloth,1.266):cloth);
  sheet(m,(u,v)=>{const [x,y,z]=cape(u,v);return [x,y,z+.007];},n,m.coarse?5:9,
    (u,v)=>v>.95?brass:outlaw?wine:hide,true);
  if(!m.coarse){
    for(const u of [0,1])m.sweep(Array.from({length:10},(_,i)=>[...cape(u,i/9),.009,trim]),5);
    m.sweep(Array.from({length:n+1},(_,i)=>[...cape(i/n,1),.012,trim]),5);
  }
  if(!outlaw){
    for(const d of sides){
      m.curve([[0,.128,.178,.017,hide],[d*.11,.156,.159,.025,umber],
        [d*.18,.157,.009,.031,brass],[d*.126,.149,-.12,.02,hide]],7);
    }
    bead(m,0,.117,.182,.034,brass);
  }else{
    for(const d of sides){
      const band=Array.from({length:7},(_,i)=>{
        const f=i/6,x=.097+f*(d<0?.521:.409),z=-.091-.419*f-.101*f*hit;
        const y=.201+.091*d*f+.059*Math.sin(t*5+5*f)*f;
        return [[x,y-.056,z],[x+.034,y+.047-.05*f,z+.012]];
      });
      vane(m,band,d===1?red:wine,shade(wine,.77),{camber:.051});
    }
  }
}

function plume(m,p,x,y,z,s,d,tone){
  const path=[];
  for(let i=0;i<=9;i++){
    const f=i/9,b=4*f*(1-f);
    const w=.015*(1-f)+.068*b;
    const h=y+s*(.208*Math.sin(f*2.213)+.072*f);
    const a=x+s*d*.378*f,k=z-.183*f+.031*b+.036*f*p.step;
    path.push([[a+.33*d*w,h-w,k-.019],[a-.99*d*w,h+w,k]]);
  }
  const at=vane(m,path,tone,shade(tone,.638),{camber:.025});
  m.curve([0,.25,.5,.75,1].map(f=>[...at(f,.51,.006),.012-.01*f,brass]),6);
  if(!m.coarse)for(const e of sides)for(let i=0;i<4;i++){
    const u=.14+i*.147;
    vaneTip(m,at(u,.5,.006),at(u+.104,.5+e*.25,.012),at(u+.237,.5+e*.55,.009),
      [.013,.006,.002],tone,shade(tone,.694));
  }
}

export function hat(m,p){
  const {rank=0,habitat}=p.form||{};
  const colour=rank===3?ink:habitat?0x473139:0x643728;
  const edge=rank===4||rank===5?gold:brass;
  const w=(habitat?[.479,.372,.498,.446,.406,.431]:[.411,.337,.424,.465,.381,.467])[rank]||.397;
  const high=(rank>=4)||habitat;
  const h=(habitat?[.335,.413,.478,.394,.507,.445]:[.378,.319,.357,.318,.475,.413])[rank]??.378;
  const crown=rank===4?.23:rank===1?.093:.174;
  const curl=rank===3||rank===5;
  const brim=(u,v,offset=0)=>{
    const a=u*6.2831853,x=Math.sin(a),z=Math.cos(a);
    const r=.216+(w-.216)*v;
    const lip=habitat&&rank===3?.189*(.5-.5*Math.cos(3*a)):habitat&&rank===2?.214*x**6:
      habitat&&rank===0?.169*Math.max(0,-x)**2:curl?.188*x**6:rank===2?.147*(.48-.48*Math.cos(3*a)):.035*x*x;
    const y=.133+.017*v+lip*v*v-.025*z*v-.034*x;
    return [x*r,y+offset,z*r*.931];
  };
  const n=m.coarse?16:28;
  sheet(m,brim,n,4,(u,v)=>v>.955?edge:colour);
  sheet(m,(u,v)=>brim(u,v,-.018),n,3,shade(colour,.686),true);
  m.sweep(Array.from({length:n+1},(_,i)=>[...brim(i/n,1,-.008),.014,edge]),6);
  m.lathe([[.116,.237,.207,colour],[.147,.271,.24,hide],[.181,.281,.249,edge],
    [.211,.269,.251,ink],[.229,.274,.249,brass],[Math.max(.245,h-.082),.243,.22,colour],
    [h-.023,crown+.033,.173,colour,-.023],[h,crown,.146,colour,-.048],
    [h-.039,.114,.054,ink,-.051],[h-.041,0,0,ink]],16,true,true);
  const small=rank===1;
  plume(m,p,-.14,.201,.224,small?.711:habitat?([1.146,0,1.044,1.433,1.26,1.066][rank]??.95):high?1.161:1,-1,rank===4?pearl:red);
  if(habitat){
    // A rolled felt cord follows the lifted brim. Feather shafts
    // diverge on the cocked side of the hat.
    m.sweep(Array.from({length:n+1},(_,i)=>[...brim(i/n,.861,.005),.011,ink]),6);
    for(let j=0;j<(rank===3?3:2);j++){
      m.group(-.136,.214,.187,-.47-.455*j,()=>plume(m,p,0,0,0,.842+.153*j,-1,
        j?0x459583:pearl),1,0,-.253*j);
    }
  }else if(!rank){
    plume(m,p,-.149,.216,.208,.73,-1,0x97132d);
    plume(m,p,-.14,.194,.221,.574,-1,0xf05226);
  }else if(high)plume(m,p,-.15,.199,.219,.719,-1,rank===5?0xe5962c:wine);
  if(rank>1){
    const n=habitat&&rank===3?0:rank===3?1:rank===5?3:2;
    for(let j=0;j<n;j++){
      plume(m,p,.216,.199,.069-.079*j,(rank===4?1.014:.879)-.152*j,1,
        rank===4||j===1?pearl:rank===5?0x499da2:red);
    }
  }
  loop(m,-.145,.203,.229,.048,.045,.012,gold,10);
  bead(m,-.145,.203,.232,.033,ink);
  badge(m,-.145,.204,.267,.028,brass,5);
  if(rank===4||rank===5)for(const d of sides){
    m.curve([[.068*d,.207,.236,.007,gold],[.122*d,.178,.231,.01,brass],
      [.217*d,.208,.141,.01,gold]],6);
  }
}

export function hoodSeam(m,p){
  const {rank=0,habitat}=p.form||{};
  const bright=rank===4||rank===5;
  for(const d of sides){
    m.curve([[0,.23,.115,.021,hide],[.149*d,.159,.218,.038,brass],
      [.239*d,.042,.224,.042,umber],[.242*d,-.084,.204,.039,hide],
      [.176*d,-.191,.202,.022,brass],[0,-.232,.197,.019,hide]],8);
    m.curve([[0,.213,.136,.011,brass],[.138*d,.153,.233,.012,brass],
      [.217*d,.039,.262,.017,bright?pearl:brass],[.226*d,-.089,.241,.016,brass],
      [.174*d,-.168,.223,.009,brass]],6);
  }
  const bend=rank===1?-.391:habitat?-.291:-.35;
  m.curve([[-.054,.161,-.07,.174,umber],[-.157,.211,-.163,.144,umber],
    [-.303,.173,-.217,.095,hide],[bend,.104,-.191,.064,umber],
    [bend-.026,.026+.031*p.step,-.139,.016,brass]],10);
  if(rank===1||bright||habitat){
    bead(m,bend-.026,.017+.031*p.step,-.138,.042,gold);
    loop(m,bend-.026,-.046+.031*p.step,-.138,.041,.048,.012,brass,9);
  }
  if(rank===1||rank===3){
    for(const d of sides){
      const k=rank===1?.057:.156;
      m.group(.16*d,.16,-.039,.19*d,()=>{
        m.curve([[0,-.043,0,.079,hide],[d*k*.56,.097,-.012,.081,umber],
          [d*k,.211,-.093,.045,hide],[d*k,.269,-.131,.007,brass]],7);
        vaneTip(m,[0,.043,.059],[d*k*.56,.104,.077],[d*k,.232,-.071],
          [.051,.016,.002],0xf0b557,hide);
      },rank===3?1.109:habitat?.793:.899);
    }
  }
  if(habitat){
    for(const d of sides)for(let j=0;j<(rank>2?3:1);j++){
      const x=d*(.131+.058*j);
      vaneTip(m,[x*.77,.172-.032*j,-.035],[x,.293-.036*j,-.062],
        [x+(rank===2?.154:rank===4?.066+.082*j:.068)*d,(rank===4?.521:rank===0||rank===5?.492:.398)-.064*j,-.193],[.066,.022,.021],bright?pearl:0x518e47,brass);
    }
  }
}

// Keep the bag neck inside the moving fist and let its bottom lag.
export function swag(m,p){
  const {rank=0,habitat}=p.form||{};
  const colour=rank===4?0x633332:habitat?0x638455:0xa35624;
  m.group(0,-.028,.022,.277,()=>{
    m.lathe([[-.231,0,0,hide],[-.209,.104,.079,hide],[-.158,.139,.116,colour],
      [-.104,.134,.098,colour],[-.068,.099,.072,shade(colour,1.19)],[-.042,.032,.031,brass],
      [-.023,.042,.034,brass],[.016,.067,.048,colour],[.024,0,0,hide]],12,true,true);
    loop(m,0,-.144,.105,.047,.052,.01,brass,10);
    badge(m,0,-.144,.113,.04,gold,4);
    for(const d of sides)m.curve([[0,-.044,.033,.012,hide],[d*.047,-.024,.048,.012,brass],
      [d*.066,-.072,.087,.009,gold]],6);
  },rank===1?.769:rank===4?1.143:1,-.29*p.step-.311*p.hit,-.237+.25*p.step);
}
