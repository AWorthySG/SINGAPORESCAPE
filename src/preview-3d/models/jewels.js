// A pendant has a bail, a setting and the actual stone. The full chain is
// shown in the collection. On the hero it follows the curve of the coat.
import {badge,bead,gleam,gold,ink,leather,loop,pearl,rigid,sides,stroke,tau} from './figure.js';
import {crest,inlay,petal} from './etching.js';
import {stitch} from './apparel.js';
import {jobCharm,jobSignet} from './insignia.js';
import {imprint} from '../../world-3d/items/imprints.js';
import {bell,bird,bow,cap,holly,letter,polar,reindeer,sleigh,snowCrystal,snowman,tree} from '../../world-3d/winter/figures.js';

const cord=/lanyard|pass|_agent|carpark|influencer|civil_servant|captain|founder|advisor|teacher/;
const beads=/pearl|beads|honeyglass|nacre|pandan|devotion|bloom|lamp/;
const gems=/^(ruby|diamond|sapphire|emerald|gold|jade|moonstone|obsidian)_/;

function ornament(m,p){
  switch(p.season){
    case 'santa':m.group(0,-.103,0,0,()=>cap(m,0,0,0,.463));break;
    case 'elf':
      m.frustum(-.051,.019,0,.08,.087,.179,p.c,10);
      m.frustum(-.051,.098,0,.095,.096,.049,p.gem,11);
      m.curve([[-.06,-.056,0,.081,p.c],[.032,-.066,0,.071],[.126,-.054,0,.038],[.169,.032,0,.01]],10);
      m.block(-.011,-.124,0,.223,.034,.123,p.edge,.011);
      bell(m,.163,.012,0,.164);break;
    case 'bells':for(const d of sides)bell(m,.084*d,-.134,0,.352,gold,d*.257);bow(m,0,.089,.027,.309);break;
    case 'snowflake':snowCrystal(m,0,0,0,.349,p.c);inlay(m,0,0,.046,.058,p);break;
    case 'star':badge(m,0,0,0,.171,gold,5);inlay(m,0,0,.05,.083,p);break;
    case 'gingerbread':
      for(let i=0;i<5;i++)m.group(0,0,0,0,()=>{
        m.ellipsoid(0,.077,0,.056,.096,.042,p.c,8,5);
        stroke(m,[[-.049,.072,.019],[0,.143,.032],[.049,.072,.018]],.009,pearl);
      },1,0,tau*i/5);
      m.ellipsoid(0,0,0,.086,.086,.052,p.c,9,5);
      holly(m,0,-.01,.052,.19);break;
    case 'reindeer':case 'carousel':
      m.group(0,-.159,0,-.831,()=>reindeer(m,p.season==='reindeer'?leather:p.gem,p.season==='reindeer',p.season==='carousel'),.327);break;
    case 'robin':case 'penguin':m.group(0,-.137,0,.291,()=>bird(m,p.season==='robin'),.32);break;
    case 'snowman':m.group(0,-.141,0,0,()=>snowman(m),.296);break;
    case 'polar':m.group(0,-.108,0,0,()=>polar(m,true),.436);break;
    case 'sleigh':m.group(0,-.104,0,-.357,()=>sleigh(m,p.c),.352);break;
    case 'evergreen':tree(m,0,-.145,0,.337);break;
    case 'post':m.group(0,-.093,0,0,()=>letter(m),.382);break;
    case 'holly':holly(m,0,-.041,0,.437);break;
    case 'cracker':
      m.group(0,0,0,0,()=>{
        m.frustum(0,0,0,.067,.067,.166,p.c,10);
        for(const d of sides){
          m.frustum(0,.126*d,0,d<0?.068:.021,d>0?.068:.021,.08,p.gem,9);
          m.frustum(0,.077*d,0,.078,.078,.02,p.edge,10);
        }
        inlay(m,0,0,.07,.047,p);
      },1,0,.917);break;
    case 'pudding':
      m.ellipsoid(0,-.034,0,.146,.103,.126,0x713c24,11,6);
      m.ellipsoid(0,.028,0,.124,.061,.112,pearl,11,5);
      for(let i=-1;i<=1;i++)bead(m,i*.06,-.003,.089,.038,pearl);
      holly(m,0,.086,.034,.216);break;
    case 'poinsettia':flower(m,p,9);break;
    case 'bauble':case 'globe':
      bead(m,0,0,0,.131,p.c);
      for(let i=0;i<12;i++)bead(m,Math.sin(tau*i/12)*.128,0,Math.cos(tau*i/12)*.128,.017,p.gem);
      snowCrystal(m,0,.021,.138,.124,pearl);
      if(p.season==='globe')m.frustum(0,-.118,0,.132,.103,.068,gold,11);
      else m.frustum(0,.123,0,.05,.04,.041,gold,10);
      break;
    case 'peppermint':
      m.rod(0,0,-.032,0,0,.03,.137,pearl,18);
      for(let j=0;j<6;j++)m.group(0,0,.032,0,()=>{
        m.tri([0,0,.011],[-.091,.099,.002],[-.03,.135,.002],p.c);
        m.tri([0,0,.011],[-.03,.135,.002],[.014,.086,.006],p.c);
      },1,0,j*tau/6);
      loop(m,0,0,.017,.139,.139,.014,p.edge);
      break;
    case 'nutcracker':
      m.block(0,-.032,0,.194,.177,.11,0xffce8a,.016);
      m.block(0,.097,.009,.233,.132,.136,p.c,.018);
      m.box(0,.043,.084,.229,.026,.061,gold);
      inlay(m,0,.111,.081,.044,p);
      for(const d of sides)bead(m,d*.043,-.015,.061,.014,ink);
      m.block(0,-.077,.059,.136,.034,.031,pearl,.007);
      break;
    case 'choir':jobSignet(m,{...p,job:'karaoke_host'});break;
  }
}

function flower(m,p,n=6){
  for(let j=0;j<n;j++){
    const a=tau*j/n;
    petal(m,0,0,.012,.058,.147,j%2?p.c:p.gem,a);
    petal(m,0,0,.039,.028,.089,j%2?p.edge:p.shine,a+.312);
  }
  bead(m,0,0,.054,.041,p.edge);
  inlay(m,0,0,.088,.034,p);
}
function cabochon(m,p,n=12){
  m.rod(0,0,-.021,0,0,.021,.141,p.shadow,n);
  loop(m,0,0,.021,.132,.132,.016,p.edge,n);
  m.rod(0,0,.021,0,0,.037,.124,p.c,n);
}
function lantern(m,p){
  m.ellipsoid(0,.027,0,.127,.107,.094,p.c,12,6);
  for(let j=0;j<6;j++)m.group(0,.027,0,j*tau/6,()=>{
    m.curve([[0,-.096,.055,.006,p.edge],[0,.004,.126,.007],[0,.089,.066,.006]],6);
  });
  for(const d of sides)m.frustum(0,.027+.102*d,0,.072,.072,.027,p.edge,9);
  inlay(m,0,.027,.116,.049,p);
  for(let j=-1;j<=1;j++)m.rod(0,-.074,0,j*.037,-.158,.017,.011,p.gem);
}
function shell(m,p){
  const sea=p.base.includes('cowrie');
  for(let j=-3;j<=3;j++)m.group(0,-.077,0,0,()=>{
    m.ellipsoid(0,.097,.021,.041,.121,.054,j%2?p.c:pearl,8,5);
  },1,.063,-j*(sea?.241:.351));
  if(sea) {
    m.ellipsoid(0,.008,.078,.019,.094,.009,p.shadow,7,5);
    for(let j=-2;j<=2;j++)m.rod(-.033,j*.03,.086,0,j*.03,.088,.006,pearl,5);
  }else{
    bead(m,0,-.016,.083,.077,p.base.includes('golden')?gold:pearl);
    bead(m,-.018,.007,.152,.019,0xf5faff);
    for(const d of sides)petal(m,d*.009,-.063,.09,.033,.128,p.edge,d*1.867);
  }
}
function bosses(m,p){
  const b=p.base;
  if(b==='djinn_lamp'){
    m.ellipsoid(0,-.027,0,.131,.079,.082,p.c,12,6);
    m.frustum(0,-.106,0,.101,.058,.047,p.edge,12);
    m.frustum(0,.047,0,.101,.046,.033,p.edge,10);
    bead(m,0,.074,0,.024,p.gem);
    loop(m,.124,.006,0,.052,.049,.014,p.edge,10);
    m.sweep([[-.073,-.053,0,.047,p.c],[-.132,-.011,0,.024],[-.164,.057,0,.026],[-.195,.074,0,.017]],7);
    m.curve([[-.189,.07,0,.005,p.gem],[-.201,.12,0,.026],[-.143,.139,0,.013],[-.093,.19,0,.002]],7);
    inlay(m,0,-.039,.079,.044,p);
  }else if(b==='merdeka_medallion'){
    cabochon(m,p,18);
    m.curve([[-.004,.107,.047,.003,pearl],[-.077,.069,.047,.023],
      [-.092,-.011,.047,.027],[-.067,-.073,.047,.019],[-.006,-.101,.047,.002]],7);
    for(let j=0;j<5;j++)badge(m,.027+.054*Math.sin(tau*j/5),.054*Math.cos(tau*j/5),.048,.021,pearl,5);
  }else if(b==='merlion_amulet'){
    for(let i=-2;i<=2;i++)petal(m,0,.022,0,.054,.142,gold,-i*.687);
    m.ellipsoid(0,.034,.021,.097,.089,.052,pearl,11,5);
    for(const d of sides)bead(m,d*.037,.055,.073,.014,p.shadow);
    inlay(m,0,.016,.073,.025,{...p,gem:gold});
    for(let j=0;j<2;j++)m.curve([[-.137,-.131+.043*j,0,.013,p.c],[-.024,-.093+.043*j,0,.034],
      [.086,-.111+.043*j,0,.026],[.135,-.064+.043*j,0,.004]],7);
    m.rod(0,-.013,.069,0,-.093,.027,.011,0x77daef);
  }else if(b==='ring_of_kampong'){
    cabochon(m,p);
    imprint(m,{motif:'house',c:pearl,accent:p.gem},0,0,.051,.125);
  }else if(b==='slayer_ring'){
    cabochon(m,p,7);
    for(let j=0;j<7;j++)m.group(0,0,.041,0,()=>{
      stroke(m,[[-.023,.065,0],[0,.114,0],[.017,.059,0],[-.016,.09,0]],.008,p.edge);
    },1,0,j*tau/7);
    inlay(m,0,0,.053,.048,p);
  }else if(/granite_tusker|void_jaws|kelong_claw|boar_tusk|swamp_gavial/.test(b)){
    for(const d of sides){
      const t=b==='boar_tusk'?1:-1;
      m.sweep([[.119*d,.074*t,0,.045,p.edge],[.123*d,0,.023,.047,pearl],
        [.097*d,-.084*t,.041,.032],[.028*d,-.151*t,.018,0]],8);
      m.rod(.119*d,.061*t,0,0,.097*t,0,.029,p.c,7);
    }
    inlay(m,0,0,.039,.089,p);
  }else if(/monsoon_herald|glass_tide|moonpool|starfall_lion|tideglass|first_rain/.test(b)){
    cabochon(m,p,16);
    for(let j=0;j<5;j++)m.group(0,0,.04,0,()=>{
      m.sweep([[0,.184,0,0,p.edge],[-.036,.106,0,.025],[-.011,.068,0,.024],[.042,.033,.005,0]],6);
    },1,0,j*tau/5);
    inlay(m,0,0,.056,.056,p);
  }else if(b.includes('harvest_moon')){
    cabochon(m,p);
    imprint(m,{motif:'rabbit',c:pearl,accent:p.gem},0,0,.049,.111);
    badge(m,-.076,.073,.086,.038,gold,5);
  }else if(/railstorm|causeway|iron_rain|johor_bahru/.test(b)){
    m.block(0,0,0,.282,.174,.056,p.shadow,.014);
    for(let j=-2;j<=2;j++)m.rod(j*.055,-.123,.022,j*.055,.123,.022,.01,p.edge,5);
    for(const d of sides)m.rod(-.156,d*.071,.038,.156,d*.071,.038,.021,p.c,7);
    inlay(m,0,0,.058,.093,p);
  }else if(/obsidian_smith|granite_amulet|quarry_king/.test(b)){
    for(let i=-4;i<=4;i++){
      const a=i*tau/9;
      m.ellipsoid(.116*Math.sin(a),.115*Math.cos(a),0,.056,.058,.054,i%2?p.shadow:p.c,5,3);
    }
    inlay(m,0,0,.034,.12,p);
  }else if(/twelve_oaks|canopy|leaf|banyan|rattan|ironwood|mandai_split|kelp/.test(b)){
    const n=b.includes('twelve_oaks')?12:7;
    for(let i=0;i<n;i++)petal(m,0,0,0,.042,.138+.024*(i%2),i%2?p.c:p.gem,tau*i/n,.034);
    if(b.includes('kelp'))bead(m,0,0,.034,.075,pearl);
    else inlay(m,0,0,.025,.084,p);
  }else if(/beacon|lantern|lamp|changi/.test(b))lantern(m,p);
  else if(/sunken_crown|moonstone|occult/.test(b)){
    m.frustum(0,-.041,0,.108,.127,.107,p.c,9);
    for(let j=0;j<7;j++)m.group(0,0,0,tau*j/7,()=>{
      petal(m,0,-.046,.118,.054,.161,p.edge,0);
      bead(m,0,.106,.121,.02,p.gem);
    });
    inlay(m,0,-.053,.13,.045,p);
  }else if(b.includes('chainbreaker')){
    for(const d of sides)m.group(.082*d,0,0,0,()=>{
      loop(m,0,0,0,.068,.119,.021,p.edge,10);
      m.ellipsoid(0,0,.01,.041,.074,.016,p.c,8,4);
    },1,0,-.287*d);
    stroke(m,[[.039,.141,.053],[-.006,.031,.053],[.037,.033,.053],[-.045,-.132,.053]],.017,p.gem);
  }else if(/bellkeeper/.test(b))bell(m,0,-.119,0,.548,p.c);
  else if(/pearl|cowrie|tidemark|nacre|oyster|pinang/.test(b))shell(m,p);
  else if(/orchid|rafflesia|bloom|timah|tapir/.test(b))flower(m,p,b.includes('rafflesia')?5:8);
  else if(/rain_tree|antler|staghorn/.test(b)){
    for(const d of sides){
      stroke(m,[[0,-.097,0],[d*.097,-.039,0],[d*.117,.011,0],[d*.111,.104,0],[d*.137,.144,0]],.018,p.edge);
      for(let j=0;j<2;j++)m.rod(d*.118,.048*j,.004,d*(.061+j*.109),.099+.019*j,.009,.014,p.c);
    }
    bead(m,0,-.037,.023,.07,p.gem);
  }else if(/brass_widow|compass|expedition_fort/.test(b)){
    for(let j=0;j<3;j++)loop(m,0,0,0,.153-.042*j,.153-.042*j,.009,j===1?p.c:p.edge,8);
    for(let j=0;j<8;j++)m.group(0,0,.014,0,()=>m.rod(0,0,0,0,.149,0,.008,p.edge,5),1,0,j*tau/8);
    inlay(m,0,0,.024,.057,p);
  }else if(/titan_of_the_strait/.test(b)){
    loop(m,0,.122,0,.043,.037,.013,p.edge,11);
    m.rod(0,-.118,0,0,.087,0,.023,p.c,7);
    m.rod(-.087,.052,0,.087,.052,0,.012,p.edge,6);
    for(const d of sides){
      stroke(m,[[0,-.121,0],[d*.092,-.082,0],[d*.128,-.026,0]],.021,p.edge);
      petal(m,d*.105,-.057,0,.041,.089,p.c,-d*.416);
    }
    inlay(m,0,-.013,.034,.045,p);
  }else if(/garuda|swallow|kingfisher|buloh|tailwind|silk_of_night/.test(b)){
    for(const d of sides)for(let j=0;j<4;j++)petal(m,0,-.096+.034*j,.004*j,.023,.16+.016*j,j%2?p.c:p.edge,-d*(1.341-.193*j));
    inlay(m,0,.031,.028,.068,p);
    for(const d of sides)petal(m,0,-.027,.021,.024,.121,p.gem,d*2.846);
  }else if(b.includes('keeper_of_midnight')){
    for(const d of sides){
      m.frustum(0,.061*d,0,d<0?.09:.014,d<0?.014:.09,.119,d<0?p.gem:p.shine,10);
      m.frustum(0,.132*d,0,.132,.132,.028,p.edge,9);
      m.rod(d*.112,.134,0,d*.112,-.134,0,.015,p.shadow,7);
    }
    bead(m,0,0,.021,.028,gold);
  }else if(/leopard|haw_par|black_squall|lion_sun/.test(b)){
    for(const d of sides)bead(m,d*.103,.092,0,.062,p.shadow);
    m.ellipsoid(0,0,0,.145,.137,.064,p.c,11,6);
    for(const d of sides){
      m.rod(.026*d,.021,.067,.086*d,.052,.056,.011,p.edge);
      for(let j=0;j<3;j++)bead(m,d*.112,.037-j*.043,.044,.016,p.shadow);
    }
    inlay(m,0,-.035,.067,.044,p);
  }else return false;
  return true;
}

import {piece,finish,surface} from '../surfaces.js';
import {mix} from '../carpentry.js';
function setting(m,p,ring){
  return piece(m,p,finish.metal,()=>mountStone(m,p,ring));
}
function mountStone(m,p,ring){
  if(p.job&&(ring?jobSignet(m,p):jobCharm(m,p)))return;
  if(p.season)return ornament(m,p);
  if(p.theme||p.kind==='monsoon'){
    const n=6+p.seed%6;
    cabochon(m,p,n);
    for(let i=0;i<n;i++)bead(m,.134*Math.sin(tau*i/n),.134*Math.cos(tau*i/n),.039,.015,i%2?p.gem:p.edge);
    stitch(m,p,0,0,.04,.12);
  }else if(!bosses(m,p)){
    if(gems.test(p.base)){
      const n=p.base.includes('diamond')?8:p.base.includes('emerald')?4:6;
      if(p.base.startsWith('gold_')&&!p.field){
        cabochon(m,p,15);badge(m,0,0,.039,.101,gold,5);return;
      }
      const q=(i,k,z)=>[k*Math.sin(i*tau/n),k*Math.cos(i*tau/n),z];
      const rim=p.base.includes('obsidian')?p.shadow:p.edge;
      surface(m,finish.metal,()=>{
        for(let i=0;i<n;i++){
          const j=i+1;
          m.quad(q(i,.117,-.024),q(i,.131,.009),q(j,.131,.009),q(j,.117,-.024),rim);
          m.quad(q(i,.131,.009),q(i,.127,.024),q(j,.127,.024),q(j,.131,.009),p.shadow);
          m.quad(q(i,.127,.024),q(i,.118,.047),q(j,.118,.047),q(j,.127,.024),rim);
          m.tri(q(i,.117,-.024),[0,0,-.055],q(j,.117,-.024),p.shadow);
          if(n===4||i%2===0){
            m.sweep([[...q(i,.117,.008),.009,p.shadow],[...q(i,.124,.033),.014,rim],
              [...q(i,.113,.063),.012,rim],[...q(i,.093,.075),.006,gleam]],6,true);
          }
        }
      });
      surface(m,finish.crystal,()=>{
        const bright=mix(p.gem,0xfaffff,.68),ink=mix(p.gem,0x140b21,.466);
        for(let i=0;i<n;i++){
          const a=q(i,.062,.109),b=q(i+1,.062,.109),e=q(i+.5,.089,.087);
          const u=q(i,.118,.047),v=q(i+1,.118,.047);
          m.tri(u,a,e,i%3===2?bright:ink);
          m.tri(e,b,v,i%2?p.gem:mix(p.gem,pearl,.314));
          m.tri(u,e,v,i%4===3?bright:mix(ink,p.gem,i%3*.42));
          m.tri(a,b,e,i%2?bright:p.gem);
          m.tri(a,[0,0,.109],b,i%3?mix(p.gem,pearl,.134):p.gem);
        }
      });
    }else{
      const cut=5+p.seed%5;
      cabochon(m,p,cut);
      crest(m,0,0,.04,.108,p);
      for(const d of sides){
        if(p.rank>1)petal(m,d*.062,-.018,.036,.027,.112,p.gem,-1.749*d);
        if(p.rank>=4)petal(m,d*.053,.022,.031,.022,.133,p.edge,-1.02*d);
      }
    }
  }
}
function face(m,p,ring){
  rigid(m,'inset/'+p.id,part=>{
    setting(part,p,ring);
    if(p.field)inlay(part,0,-.117,.049,.048,p);
  });
}
function band(m,p){
  // Reverse inside winding and taper the band under the finger.
  const n=48;
  const pt=(i,k,z)=>{
    const a=tau*i/n;
    return [k*Math.sin(a),k*Math.cos(a),z*(.056+.021*Math.cos(a))];
  };
  for(let i=0;i<n;i++){
    const j=i+1;
    const emit=(q,r,h,t,c)=>{
      const a=tau*q/n,k=Math.cos(t);
      m.vertex(...pt(q,r,h),Math.sin(a)*k,Math.cos(a)*k,Math.sin(t),c);
    };
    const strip=(r,h,t,R,H,T,c)=>{
      emit(i,r,h,t,c);emit(i,R,H,T,c);emit(j,R,H,T,c);
      emit(i,r,h,t,c);emit(j,R,H,T,c);emit(j,r,h,t,c);
    };
    strip(.2,-.86,Math.PI,.2,.86,Math.PI,p.shadow);
    for(const d of sides){
      strip(.246,0,0,.242,.694*d,.396*d,p.c);
      strip(.242,.694*d,.396*d,.232,.954*d,1.201*d,p.edge);
      strip(.232,.954*d,1.201*d,.215,d,1.686*d,p.edge);
      strip(.215,d,1.686*d,.2,.86*d,Math.PI*d,p.shadow);
    }
    if(p.job==='bubble_tea_barista'||p.base.includes('pearl')){
      if(!(i%3))bead(m,...pt(i,.237,.707),.037,i%2?pearl:p.gem);
    }else if(p.rank>1&&i%4===0)bead(m,...pt(i,.219,1.013),.014,i%8?p.gem:gleam);
  }
}
function chain(m,p){
  const broad=cord.test(p.base);
  const withBeads=beads.test(p.base);
  const n=26;
  const at=i=>{
    const a=tau*i/n;
    return [.272*Math.sin(a),.122+.344*Math.cos(a),-.019*Math.cos(a)];
  };
  for(let i=0;i<n;i++){
    const a=at(i),b=at(i+1);
    if(broad)m.rod(...a,...b,.033,i%6?p.c:p.edge,7);
    else if(withBeads){
      m.rod(...a,...b,.014,p.edge,5);
      bead(m,...a,.037,i%2?pearl:p.c);
    }else{
      const phi=Math.atan2(b[1]-a[1],b[0]-a[0]);
      m.group((a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5,0,()=>{
        loop(m,0,0,0,.048,.023,.011,i%2?p.edge:p.c,8);
      },1,0,phi);
    }
  }
  m.rod(0,-.262,-.021,0,-.362,-.021,.019,p.edge,7);
  loop(m,0,-.232,.049,.039,.064,.014,p.edge,10);
  m.block(0,-.243,.061,.063,.049,.029,p.c,.009);
  inlay(m,0,-.242,.076,.023,p);
}
export function jewellery(m,p,ring){
  if(ring){
    band(m,p);
    if(!p.job&&gems.test(p.base))surface(m,finish.metal,()=>{
      for(const d of sides){
        m.sweep([[.044*d,.204,.067,.032,p.c],[.128*d,.189,.08,.029,p.edge],
          [.193*d,.136,.073,.016,p.c],[.226*d,.083,.051,.002,p.edge]],8,true);
        for(let j=0;j<3;j++){
          const angle=.597+j*.147;
          bead(m,.24*d*Math.sin(angle),.24*Math.cos(angle),.095-j*.007,.014-j*.002,j%2?gleam:p.gem);
        }
      }
    });
    m.group(0,.221,.064,0,()=>face(m,p,true),1,-.473);
  }else{
    chain(m,p);
    const wide=p.job==='wedding_emcee'||p.season==='sleigh';
    m.group(0,-.391,.026,0,()=>face(m,p,false),wide?1.316:1.217);
  }
}
export function wornPendant(m,p,{time,walk,stride=0,release=0}){
  rigid(m,'collar/'+p.id,part=>{
    for(const d of sides){
      const pts=[[d*.258,.765,.353],[d*.211,.724,.398],[d*.089,.653,.461],[0,.623,.476]];
      stroke(part,pts,cord.test(p.base)?.019:.012,cord.test(p.base)?p.c:p.edge,6);
      if(beads.test(p.base))for(let i=0;i<=5;i++)bead(part,d*.041*i,.627+i*.019,.476-.0031*i*i,.024,i%2?p.c:pearl);
    }
    bead(part,0,.627,.486,.021,p.edge);
  });
  const roll=.011*Math.sin(time*3)-.237*stride;
  m.group(0,.619,.487,0,()=>m.group(0,-.079,0,0,()=>face(m,p,false),.595),1,-.079-.074*walk-.134*release,roll);
}
export function wornRing(m,p,side){
  // Set the band just behind the knuckle,
  // with the face raised to the outside of the hand, clear of the grip.
  m.group(0,0,0,side*1.231,()=>{
    m.frustum(0,.023,0,.113,.109,.029,p.edge,11);
    m.group(0,.021,.11,0,()=>face(m,p,true),.332);
  });
}
