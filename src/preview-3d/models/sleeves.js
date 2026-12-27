import { badge, brass, gold, gleam, leather, pearl, rigid, skin, sides } from './figure.js';
import { wardrobes } from './wardrobe.js';

const palettes=new Map();
export function sleeveStyle(id){
  if(!id||!Object.hasOwn(wardrobes,id))return null;
  let style=palettes.get(id);
  if(style)return style;
  const [shadow,cloth,trim,,cut,detail]=wardrobes[id];
  const armour=cut==='cuirass'||cut==='plates';
  const wrap=cut==='sash'||cut==='wrap'||cut==='vest';
  const ceremonial=cut==='mantle'||cut==='robe';
  const practical=cut==='field'||cut==='reflector'||cut==='apron';
  const rolled=id==='pistoler'||cut==='apron'||id==='merchant'||cut==='vest';
  style={id,shadow,cloth,trim,cut,detail,armour,wrap,ceremonial,practical,rolled};
  palettes.set(id,style);
  return style;
}

// Two lengths with an outward and downward bend. Do not change the grip
// or the release point. When a tool reaches its full extension, take the
// slack out of the elbow progressively instead of snapping into a lock.
export function bend(shoulder,hand,d){
  const dx=hand[0]-shoulder[0],dy=hand[1]-shoulder[1],dz=hand[2]-shoulder[2];
  const reach=Math.hypot(dx,dy,dz)||.001;
  const s=dx/reach,t=dy/reach,w=dz/reach;
  const outward=d*(.607+.38*Math.max(0,-d*dx));
  const dot=outward*s-.975*t+.044*w;
  const a=outward-s*dot,b=-.975-t*dot,c=.044-w*dot;
  const fall=1/(1+Math.pow(reach/.604,4.4));
  const r=(.044+.222*fall)/Math.sqrt(a*a+b*b+c*c+.065);
  const f=.476-.056*fall;
  return [shoulder[0]+dx*f+a*r,shoulder[1]+dy*f+b*r,shoulder[2]+dz*f+c*r];
}

function cap(m,p,d) {
  const {trim,shadow,cloth,cut,armour,practical}=p;
  const x=.432*d;
  if(armour){
    m.group(x,.658,.032,0,()=>{
      m.lathe([[-.053,.14,.173,shadow],[-.031,.158,.184,trim],
        [-.006,.159,.184,shadow],[.006,.153,.178,cloth],[.081,.147,.172,cloth],
        [.134,.111,.132,trim],[.154,.068,.082,trim],[.163,0,0]],12,true);
      for(const a of [-.567,0,.567]){
        const z=.176*Math.cos(a);
        m.ellipsoid(.136*Math.sin(a),.034,z,.021,.02,.018,gold,7,4);
      }
      m.group(.143*d,.056,0,d*1.571,()=>badge(m,0,0,.012,.056,trim));
    },1,0,d*-.22);
    return;
  }
  const coat=cut==='coat'||cut==='suit';
  const c=cut==='reflector'?trim:cloth;
  m.ellipsoid(x,.682,.029,.126,.13,.152,c,11,6);
  if(cut==='fur'){
    for(let j=-1;j<=1;j++)m.ellipsoid(x+.046*d,.714+j*.01,.087*j,.081,.088,.068,0xffdda3,8,5);
  }else if(p.ceremonial){
    m.frustum(x,.726,.045,.134,.091,.095,shadow,10);
    m.frustum(x,.694,.045,.141,.139,.023,trim,11);
    m.ellipsoid(x,.719,.156,.049,.052,.026,trim,8,5);
  }else if(coat||practical){
    m.group(x,.769,.026,0,()=>{
      m.block(0,0,0,.147,.042,.224,shadow,.016);
      m.ellipsoid(.011*d,.019,.067,.026,.011,.026,trim,7,4);
      if(coat)for(const a of sides)m.box(a*.062,.016,0,.013,.01,.17,trim);
    },1,0,-d*.329);
    if(cut==='reflector')m.ellipsoid(x,.681,.166,.051,.023,.019,pearl,7,4);
  }else if(!p.wrap)badge(m,x,.72,.181,.044,trim);
}

const point=(a,b,t,r,c)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,r,c];

export function sleeve(m,d,base,elbow,hand,edge){
  const kit=m.attire;
  const p=m.sleeve;
  const accent=kit?.mail?.edge??edge;
  const dark=kit?.mail?.shadow??p?.shadow??leather;
  const colour=kit?.mail?.c??p?.cloth??edge;
  const armoured=p?.armour||kit?.mail?.family==='plate';
  const cuff=p?.rolled||p?.wrap;
  const low=m.coarse===2;
  // The thicker elbow is shared by both segments. The cap sits on the
  // shoulder socket, including in the two-handed swing and the bow draw.
  if(!kit?.mail) {
    if(p&&!low)m.group(0,0,0,m.stance?.turn||0,()=>rigid(m,'shoulder/'+p.id+'/'+d,b=>cap(b,p,d)));
    else m.ellipsoid(...base,.131,.125,.146,colour,8,4);
  }
  if(low){
    m.rod(...base,...elbow,.091,colour,6);
    m.rod(...elbow,...hand,.082,dark,6);
    m.ellipsoid(...elbow,.093,.093,.093,colour,6,4);
    return;
  }
  const raised=p?.ceremonial;
  const middle=armoured?.112:raised?.126:.101;
  const rim=armoured?.108:raised?.133:.098;
  const fold=cuff?pearl:accent;
  m.sweep([
    [...base,.09,colour],
    point(base,elbow,.327,.11,colour),
    point(base,elbow,.582,middle,colour),
    point(base,elbow,.711,rim-.007,dark),
    point(base,elbow,.739,rim+.008,fold),
    point(base,elbow,cuff?.91:.814,rim+.005,dark),
    [...elbow,.081,dark],
  ],9);
  const inner=armoured?dark:cuff?leather:colour;
  m.ellipsoid(...elbow,.09,.095,.093,inner,9,5);
  const end=kit?.bracers?dark:armoured?colour:cuff?leather:dark;
  const outer=raised?.105:armoured?.097:.085;
  m.sweep([
    [...elbow,.081,inner],
    point(elbow,hand,.263,.091,inner),
    point(elbow,hand,.428,outer,kit?.bracers?inner:end),
    point(elbow,hand,.644,outer-.009,end),
    point(elbow,hand,.834,.073,end),
    [...hand,.068],
  ],9);
  if(armoured){
    const joint=elbow[0]+.081*d;
    m.ellipsoid(joint,elbow[1],elbow[2],.034,.066,.066,accent,8,5);
    m.ellipsoid(joint+.034*d,elbow[1],elbow[2],.016,.027,.027,gold,7,4);
  }
}

function grip(m,p,d,r,trim){
  // The palm closes round the same origin used by the implement. Preserve
  // the mitten silhouette of the painted hero and just suggest a thumb.
  const soft=p.wrap,plate=p.armour;
  const bright=p.rolled?pearl:trim;
  const band=soft?0xffda92:p.ceremonial?gold:p.shadow;
  const glove=p.cut==='suit'||p.id==='ranger'||p.id==='sniper'||p.id==='pistoler';
  const colour=glove?0x9e5331:plate?0xedb676:skin;
  const piping=glove?0xd0844b:plate?0xffd88e:0xffd79d;
  m.lathe([[.061,.069,.069,band],[.077,.092,.091,bright],[.104,.106,.102,band],
    [.13,.097,.097,band],[.144,.097,.097,bright],[.159,.09,.092,p.shadow],[.184,.077,.078]],10);
  if(soft)for(const i of [0,1])m.group(0,.112+.031*i,0,0,()=>m.frustum(0,0,0,.101,.101,.015,pearl,9),1,0,d*(.207-i*.324));
  if(!r&&!soft){
    m.ellipsoid(.091*d,.111,.017,.019,.022,.021,plate?gleam:brass,7,4);
    m.ellipsoid(.099*d,.115,.021,.013,.012,.012,gleam,6,3);
  }
  m.lathe([[-.104,0,0,piping],[-.092,.058,.059,piping],[-.053,.096,.095,colour],
    [-.008,.109,.101,colour],[.053,.1,.096,colour],[.086,.071,.071,colour],[.099,0,0]],11,true);
  m.ellipsoid(-d*.083,.002,.047,.048,.062,.052,piping,8,5);
  if(glove||plate){
    for(let i=-1;i<=1;i++)m.ellipsoid(.053*i,-.053,.058,.032,.047,.042,colour,7,4);
    m.ellipsoid(d*.096,-.014,0,.017,.051,.047,plate?trim:leather,8,5);
    m.ellipsoid(d*.106,.004,.005,.012,.019,.019,plate?gleam:bright,7,4);
  }
}
export function fingerless(m,d,trim,ring){
  const p=m.sleeve;
  if(!p||m.coarse===2){
    m.frustum(0,.116,0,.089,.091,.048,trim,7);
    m.ellipsoid(0,0,0,.104,.105,.101,skin,9,5);
    return;
  }
  rigid(m,'mitt/'+p.id+'/'+trim+'/'+d+'/'+!!ring,g=>grip(g,p,d,ring,trim));
}
