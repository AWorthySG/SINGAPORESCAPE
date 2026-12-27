// Travelling props and the signature geometry used in both the full world
// and the practice district. Local +Z follows the tangent of the flight.
import { stroke, badge, loop, bead, silver, ink, pearl, gold, steel, brass, leather, tau, sides } from './models/figure.js';
import { flower } from './models/headwear.js';
import { durian, drink } from './models/tools.js';
const red=0xe53d4a, water=0x44ccec, leaf=0x479d63;
const local=(i,r,y)=>[r*Math.sin(i),y,r*Math.cos(i)];
const asInk=(s,fallback)=>typeof s==='string'&&/^#[\da-f]{6}$/i.test(s)?parseInt(s.slice(1),16):fallback;

function disc(m,c) {
  m.frustum(0,0,0,.139,.139,.044,brass,12);
  m.frustum(0,.024,0,.111,.111,.013,c,11);
  m.frustum(0,-.024,0,.111,.111,.01,gold,11);
  m.box(0,.037,0,.056,.011,.056,0xfffcac);
}
function star(m,c) {
  for (let i=0;i<4;i++) m.group(0,0,0,i*Math.PI/2,()=>{
    m.tri([-.063,0,.042],[0,.022,.264],[.137,0,.085],c);
    m.tri([.01,-.023,.063],[0,.022,.264],[.137,0,.085],silver);
    m.box(.068,0,0,.053,.057,.122,ink);
  });
}
function paper(m,c,envelope=false) {
  m.block(0,0,0,.279,.024,.317,pearl,.009);
  if (envelope) {
    m.tri([-.138,.014,.141],[.134,.014,.141],[0,.021,-.053],c);
    m.frustum(0,.026,0,.041,.039,.019,red,7);
  } else {
    for (let i=0;i<3;i++) m.box(-.018,.016,.071-.039*i,.178,.011,.016,steel);
    m.box(-.036,.016,.119,.139,.011,.022,c);
    m.box(.051,.019,-.096,.085,.013,.049,red);
  }
}
function shank(m,c) {
  m.rod(0,0,.11,0,0,-.314,.028,c,7);
  m.rod(0,0,-.061,0,0,-.117,.034,pearl,7);
  m.group(0,0,.157,0,()=>m.frustum(0,0,0,.043,0,.119,ink,6),1,Math.PI/2);
}
function stitch(m,c) {
  m.rod(0,0,.178,0,0,-.232,.016,silver,6);
  loop(m,0,0,-.204,.042,.029,.011,silver,8);
  stroke(m,[[0,0,-.219],[-.086,.024,-.339],[.022,.074,-.506],[.058,.012,-.64]],.014,c,5);
}
function staves(m,c) {
  for (const d of sides) {
    m.ellipsoid(.104*d,-.071,0,.076,.054,.061,c,7,4);
    m.rod(.104*d,-.074,0,.133*d,.157,0,.019,c,5);
  }
  m.box(0,.145,0,.288,.049,.053,c);
}
function net(m,c,r) {
  for (let i=0;i<12;i++) {
    const a=tau*i/12,b=tau*(i+1)/12;
    const point=(u,z)=>[Math.cos(u)*r,Math.sin(u)*r,z];
    m.rod(...point(a,0),...point(b,0),.019,c,5);
    if (i%2) {
      m.rod(...point(a,0),...point(a+2.09,-.033),.008,pearl,4);
      m.rod(...point(a,0),0,0,-.239,.012,pearl,4);
    }
  }
}
function firstAid(m,c) {
  m.block(0,0,0,.287,.208,.179,c,.038);
  m.box(0,0,.097,.048,.147,.027,pearl);
  m.box(0,0,.097,.141,.049,.027,pearl);
  m.box(0,.126,0,.132,.046,.065,steel);
}
function bubble(m,c,t) {
  for (let i=0;i<5;i++) {
    const a=t*tau+i*1.875,r=.12-.009*i;
    const x=Math.cos(a)*r,y=Math.sin(a)*r,z=-i*.096;
    m.ellipsoid(x,y,z,r*.769,r*.741,r*.765,i%2?0x50304a:c,7,5);
    bead(m,x-.021,y+.035,z+.046,.019,pearl);
  }
}
function signal(m,c) {
  m.group(0,0,0,0,()=>{
    m.frustum(0,0,0,.209,.202,.048,ink,12);
    m.frustum(0,.032,0,.173,.173,.031,c,12);
    m.frustum(0,-.036,0,.159,.159,.033,pearl,12);
  },1,Math.PI/2);
}
function cameraFlash(m,c) {
  badge(m,0,0,0,.277,c,7);
  badge(m,0,0,.026,.191,pearl,5);
  m.rod(0,0,0,0,0,-.654,.015,c,5);
}
function heart(m,c) {
  for (const d of sides) {
    m.ellipsoid(.084*d,.067,0,.104,.099,.066,c,9,5);
    m.tri([0,-.147,0],[d*.176,.046,0],[0,.065,.051],c);
    m.tri([0,-.147,0],[d*.176,.046,0],[0,.065,-.051],c);
  }
  bead(m,-.093,.102,.059,.025,pearl);
}
function rocket(m,c) {
  m.frustum(0,.048,0,.104,.078,.335,pearl,8);
  m.frustum(0,.263,0,.082,0,.16,c,8);
  for (const d of sides) m.tri([.061*d,.008,0],[.202*d,-.183,0],[.063*d,-.107,0],c);
  m.frustum(0,-.172,0,.005,.081,.152,gold,7);
}

export function jobShot(m,s,paint) {
  const {classId:id,t,kind,skillId}=s;
  const c=asInk(s.color,paint.ink);
  if (kind==='coin'||id==='merchant'||id==='financial_advisor') {
    m.group(0,0,0,t*7,()=>disc(m,id==='financial_advisor'?c:gold),1,t*11);
  } else if (id==='ninja'||kind==='shuriken') {
    m.group(0,0,0,t*22,()=>star(m,c),1,.246,.27);
  } else if (id==='fisher'||kind==='rod_hook') {
    m.ellipsoid(0,.05,0,.084,.097,.087,red,8,5);
    m.frustum(0,.023,0,.084,.088,.051,pearl,8);
    stroke(m,[[0,0,0],[0,-.162,0],[0,-.203,.042],[0,-.16,.081],[0,-.112,.077]],.013,steel,5);
  } else if (id==='tailor'||kind==='sewing_needle') stitch(m,c);
  else if (kind==='quiz_paper'||id==='tuition_teacher'&&/quiz|marks/.test(skillId||''))
    m.group(0,0,0,t*4,()=>paper(m,c),1,.45,.241);
  else if (id==='tuition_teacher'||kind==='marking_pen') shank(m,red);
  else if (id==='firefighter'||kind==='water_jet') {
    const r=skillId==='deluge'?.093:.054;
    const width=skillId==='sweep_the_line'?.241:r*1.104;
    // The spray separates into droplets at the front of the stream.
    m.sweep([[0,0,-.095,r*.86,water],[0,0,-.023,r,0xbbfcff],[0,0,.048,.004]],7);
    for(let i=0;i<8;i++){
      const a=t*7+i*2.39,k=.45+.254*(i%3),d=width*k;
      const w=.012+r*(.084+.083*(i%3));
      m.ellipsoid(Math.cos(a)*d,Math.sin(a)*r*k,.061-.041*i,w,w,w*2.073,i%3?water:0xd6fffe,5,3);
    }
  } else if (id==='staff_nurse'||kind==='treatment_pack') m.group(0,0,0,t*6,()=>firstAid(m,c),1,.401,t*3);
  else if (id==='florist'||kind==='flower_petals') {
    for (let i=0;i<4;i++) m.group(...local(i*1.571+t*9,.14,Math.sin(i+t*8)*.154),i+t,()=>{
      flower(m,0,0,0,.13,i%2?0xffd556:c);
    },1,t*6);
  } else if (id==='wildlife_rescuer'||kind==='rescue_mesh') net(m,c,.105+t*.351);
  else if (id==='social_influencer'&&paint.motif==='heart') m.group(0,0,0,t*5,()=>heart(m,c),1,.4);
  else if (id==='social_influencer'||id==='event_photographer'||kind==='camera_flash') cameraFlash(m,c);
  else if (id==='mrt_controller'||kind==='platform_signal') signal(m,c);
  else if(kind==='laser_dot'&&skillId!=='reply_all'){
    m.ellipsoid(0,0,0,.046,.046,.074,red,7,4);
    m.ellipsoid(0,0,.045,.023,.023,.042,pearl,7,4);
  }
  else if (id==='startup_founder'&&paint.motif==='rocket') m.group(0,0,0,0,()=>rocket(m,c),1,Math.PI/2);
  else if (['startup_founder','carpark_attendant','middle_manager','civil_servant'].includes(id)||kind==='parking_coupon')
    m.group(0,0,0,t*5,()=>paper(m,c,id==='middle_manager'),1,.6,-.17);
  else if (id==='kopitiam_barista') {
    for (let i=0;i<4;i++) m.ellipsoid(Math.sin(i+t*9)*.052,Math.cos(i+t*9)*.091,-i*.157,
      .072,.064,.153,i===1?pearl:0x9c562e,7,4);
  } else if (id==='bubble_tea_barista') bubble(m,c,t);
  else if (id==='karaoke_host'||id==='wedding_emcee'||id==='dancer')
    m.group(0,0,0,.245,()=>staves(m,c),1,.43,.3*Math.sin(t*tau));
  else if (id==='priest') {
    m.group(0,0,0,0,()=>{
      m.box(0,0,0,.083,.407,.076,gold);
      m.box(0,.066,0,.295,.087,.072,pearl);
      loop(m,0,0,0,.22,.22,.021,c,10);
    },1,.5,t*5);
  } else if (id==='zealot') {
    m.frustum(0,0,0,.145,.011,.359,gold,7);
    for (const d of sides) m.rod(d*.062,-.013,0,d*.107,.122,-.392,.061,0xf86721,6);
  } else return false;
  return true;
}

function emblem(m,name,c,l) {
  // Hand-sized, physical symbols. These briefly rise from an implement or
  // break up at impact. They never replace a character's held weapon.
  switch (name) {
    case 'durian': durian(m,.17); break;
    case 'sack': case 'parcel': case 'house':
      if (name==='sack') {
        m.ellipsoid(0,0,0,.161,.19,.136,brass,8,6);
        m.frustum(0,.157,0,.067,.106,.101,gold,7);
      } else {
        m.block(0,0,0,.374,.268,.269,name==='house'?pearl:brass);
        m.box(0,0,.146,.083,.271,.026,c);
        if (name==='house') m.frustum(0,.176,0,.311,0,.176,red,4);
        else m.box(0,.133,0,.084,.032,.266,l);
      }
      break;
    case 'shake': case 'pour': case 'cup': case 'toast':
      m.group(0,-.102,0,0,()=>drink(m,name==='shake')); break;
    case 'eggs': case 'pearls': bubble(m,c,.7); break;
    case 'drop': case 'jet': case 'deluge': case 'ice':
      m.lathe([[-.176,0,0,c],[-.071,.132,.128,c],[.043,.117,.118,l],[.23,0,0]],7,true);
      break;
    case 'bobber': case 'fish': case 'hook':
      m.ellipsoid(0,0,0,.173,.101,.091,c,8,5);
      m.tri([-.076,0,0],[-.24,.113,0],[-.24,-.103,0],gold);
      bead(m,.094,.029,.079,.022,ink);
      break;
    case 'flower': flower(m,0,0,0,.181,c); break;
    case 'notes': case 'pitch': case 'mute': staves(m,c); break;
    case 'microphone':
      m.rod(0,-.203,0,0,.081,0,.036,ink,7); bead(m,0,.098,0,.104,c); break;
    case 'radio': case 'signal': signal(m,c); break;
    case 'ticket': case 'envelope': case 'quiz': case 'paper': case 'book':
      m.group(0,0,0,0,()=>paper(m,c,name==='envelope'),1,1.46); break;
    case 'heart': heart(m,red); break;
    case 'chart':
      for (let i=1;i<=3;i++) m.box((i-2)*.118,.049*i-.12,0,.098,.108*i,.101,i===3?gold:c);
      stroke(m,[[-.19,.077,0],[.015,.182,0],[.076,.139,0],[.217,.29,0]],.018,l);
      break;
    case 'grade': case 'booking':
      stroke(m,[[-.161,0,0],[-.039,-.117,0],[.171,.154,0]],.037,red); break;
    case 'stamp':
      m.frustum(0,-.079,0,.179,.132,.082,red,9);
      m.frustum(0,.062,0,.041,.071,.212,leather,7); break;
    case 'key': case 'wrench': case 'spatula': case 'baton':
      m.frustum(0,-.03,0,.031,.037,.381,name==='baton'?c:gold,7);
      if (name==='key') {
        loop(m,0,.136,0,.094,.086,.024,gold,9);
        m.box(.047,-.135,0,.115,.059,.059,gold);
      } else if (name==='spatula') m.box(0,.143,0,.152,.14,.055,silver);
      else if (name==='wrench') for (const d of sides) m.rod(0,.117,0,.089*d,.188,0,.04,silver,6);
      break;
    case 'rocket': rocket(m,c); break;
    case 'barbell': case 'scale':
      m.rod(-.307,0,0,.307,0,0,.029,silver,7);
      for (const d of sides) m.rod(.179*d,0,0,.254*d,0,0,.118,ink,8);
      break;
    case 'kettlebell':
      loop(m,0,.118,0,.089,.074,.028,c,8); bead(m,0,-.04,0,.15,ink); break;
    case 'coins': m.group(0,0,0,0,()=>disc(m,gold),1,1.26); break;
    case 'shuriken': m.group(0,0,0,0,()=>star(m,c),1,1.21); break;
    case 'net': net(m,c,.226); break;
    case 'flowerPot': case 'fruit': case 'wok': case 'lid': case 'umbrella':
      m.frustum(0,-.021,0,.059,.193,.134,name==='wok'?ink:c,9);
      if (name==='wok'||name==='fruit') for (const d of sides) bead(m,d*.076,.059,0,.082,d===1?red:leaf);
      else m.frustum(0,.081,0,.028,.039,.154,gold,6);
      break;
    case 'gear': case 'bell': case 'wheel': case 'clock': case 'ring': case 'aperture':
      loop(m,0,0,0,.162,.162,.029,c,11);
      for (let i=0;i<6;i++) {
        const a=i*tau/6;
        m.rod(0,0,0,.153*Math.sin(a),.153*Math.cos(a),0,.014,l,4);
        if (name==='gear') m.box(.191*Math.sin(a),.191*Math.cos(a),0,.056,.057,.054,c);
      }
      break;
    case 'camera': case 'flash': case 'battery': cameraFlash(m,l); break;
    case 'shears': case 'clamp':
      for (const d of sides) {
        loop(m,d*.091,-.106,0,.054,.066,.023,c,7);
        m.rod(d*.056,-.091,0,-d*.102,.198,0,.022,silver,5);
      }
      break;
    case 'bandage': case 'pulse': firstAid(m,c); break;
    case 'sun': case 'judgement': case 'pillar':
      badge(m,0,0,0,.262,c,8);
      bead(m,0,0,.044,.129,l);
      break;
    case 'flame': case 'censer': case 'fissure':
      for (const d of sides) m.frustum(.045*d,0,0,.082,.001,d<0?.284:.423,d<0?gold:red,5);
      break;
    case 'shieldWall': case 'barrier': case 'stanchion':
      m.block(0,0,0,.24,.315,.071,c);
      m.box(0,0,.04,.046,.312,.012,l);
      break;
    default: return false;
  }
  return true;
}

function wheelWake(m,c,l,t,name,v) {
  const road=name==='route'||name==='lane'||name==='tracks'||name==='train';
  for (const d of sides) {
    if (road) {
      m.rod(.421*d,0,-.85,.421*d,0,1.78,.026,c,5);
      for (let i=0;i<5;i++) {
        const z=-.827+((t*3+i*.54)%2.7);
        m.box(.409*d,.024,z,.081,.046,.359,l);
      }
    } else if (name==='finishFlag') {
      m.rod(.736*d,0,.36,.736*d,1.451*v,.36,.025,c,5);
      for (let i=0;i<3;i++) for (let j=0;j<2;j++) m.box(d*(.786+i*.111),1.41*v-.112*j,.36,.112,.114,.023,
        (i+j)%2?ink:l);
    } else {
      const y=.481+.328*v;
      m.group(.74*d,y,.41,0,()=>{
        loop(m,0,.119,0,.123,.123,.036,c,9);
        m.tri([-.137,.091,0],[.137,.091,0],[0,-.198,0],c);
        bead(m,0,.132,.019,.069,l);
      },v);
    }
  }
}

function sweep(m,c,l,v,t,mode,hit,ultimate) {
  const thrust=mode==='spear'||mode==='phalanx'||mode==='rail';
  const twin=mode==='daggers'||mode==='cuts'||mode==='claws'||mode==='fists';
  const count=mode==='phalanx'||mode==='claws'?3:twin?2:1;
  const size=ultimate?1.47:1.13;
  for (let j=0;j<count;j++) {
    const flip=j%2?-1:1,side=j-(count-1)*.5;
    if (thrust) {
      const front=(hit?-.51:.46)+t*1.47;
      const x=.286*side;
      m.rod(x,.463,front-.778*v,x,.498,front,.023,c,5);
      m.tri([x-.064,.54,front-.176],[x,.51,front+.196],[x+.064,.469,front-.176],l);
      continue;
    }
    const at=hit?.06:.46;
    m.group(.347*side,.579+.173*side,at,0,()=>{
      // Two edges and a taper track the cutting plane, with a brighter lip.
      const angle=flip*((t-.421)*2.86);
      for (let i=0;i<11;i++) {
        const a=angle-i*.147*flip,b=a-.151*flip;
        const r=size*(hit?.62:.881),w=(1-i/11)*.16*v;
        m.quad(local(a,r,0),local(a,r-w,0),local(b,r-w*.88,0),local(b,r,0),c);
        m.quad(local(a,r+.015,0),local(a,r-.029*v,0),local(b,r-.025*v,0),local(b,r+.012,0),l);
      }
    },1,mode==='hammer'?.516:-.201,(mode==='iaijutsu'?.147:.622)*flip);
  }
}

const edges=new Set(['daggers','cuts','claws','sword','spear','scabbard','slash','mace','axe','hammer','phalanx','rail',
  'fists','iaijutsu','halberd','palm','whip','stitch']);
export function signature(m,paint,skill,t,hitting) {
  const {motif:name,ink:c,light:l}=paint;
  const v=Math.sin(Math.PI*t),ultimate=skill?.key==='B';
  if (edges.has(name)) {
    sweep(m,c,l,v,t,name,hitting,ultimate);
    return true;
  }
  if (['route','pickupPin','finishFlag','lane','tracks','train','hatchback','bus'].includes(name)) {
    wheelWake(m,c,l,t,name,v);
    if (name==='train') m.group(0,.334,-1.481+t*3.14,0,()=>{
      m.block(0,0,0,.751,.586,.934,pearl,.066);
      m.box(0,.085,.464,.666,.212,.037,ink);
      m.box(0,-.132,.473,.72,.117,.039,c);
      for (const d of sides) bead(m,.214*d,-.069,.49,.043,gold);
    },v);
    return true;
  }
  if (name==='wave'||name==='cannon'||name==='wings'||name==='crown') {
    for (let i=0;i<7;i++) {
      const a=(i-3)*.341,x=Math.sin(a),z=Math.cos(a);
      if (name==='cannon') m.ellipsoid(x,.366+.631*v,z*(1-t),.129*v,.129*v,.129*v,ink,7,5);
      else {
        const y=name==='crown'?1.58:name==='wings'?.66:0;
        const r=name==='crown'?.47:1.03;
        const h=name==='wings'?.763:.34;
        m.tri([r*x-.183,y,r*z],[r*x+.183,y,r*z],[x*r*1.31,y+v*(h+i%2*.176),r*z+.27],i%2?l:c);
      }
    }
    return true;
  }
  if (name==='judgement'||name==='pillar'||name==='fissure'||name==='deluge') {
    for (let i=0;i<6;i++) {
      const a=i*tau/6,r=hitting?t*1.49:.61;
      m.frustum(r*Math.sin(a),v*(.507+(i%2)*.284),r*Math.cos(a),.136*v,.019,v*(1.021+i%2*.568),i%2?c:l,5);
    }
    return true;
  }
  if (name==='links'||name==='meditate') {
    for (let i=0;i<3;i++) m.group(0,.338+i*.319,0,i+t*tau,()=>{
      loop(m,0,0,0,.798,.741,.014+.018*v,i===1?l:c,15);
    },1,1.572+.174*Math.sin(i+t*5));
    return true;
  }
  const count=ultimate?5:hitting?2:3;
  let painted=false;
  for (let i=0;i<count;i++) {
    const a=i*tau/count+t*(hitting?2.41:1.084);
    const r=hitting?.264+.821*t:.738+.126*v;
    const height=hitting?.212+v*(.541+.226*(i%2)):.243+t*(.784+i*.121);
    m.group(...local(a,r,height),a,()=>{
      painted=emblem(m,name,c,l);
    },v*(ultimate?1.177:.886),-.42,.186*Math.sin(i+t*tau));
    if (!painted) break;
  }
  return painted;
}

// Keep the residue attached for exactly the contact interval of this
// profession tool. Facing +Z puts writing on the side nearest the camera.
export function toolContact(m,e,u) {
  const c=asInk(e.color,water),grow=Math.min(1,.48+u*3.41),fade=Math.min(1,(1-u)*3.34);
  const kind=e.kind;
  m.group(0,.33*u,0,0,()=>{
    if(kind==='marking_pen'||kind==='quiz_paper'){
      if(kind==='quiz_paper')m.group(0,0,0,0,()=>paper(m,steel),1.94,1.57);
      for(const s of sides){
        const t=Math.min(1,Math.max(0,3.1*u+(s<0?.37:-.36)));
        if(t>0)m.rod(-.19,s*.216,.049,-.19+.38*t,s*.216*(1-2*t),.049,.041,red,6);
      }
    }else if(kind==='pitch_slip'||kind==='pitch_deck'||kind==='parking_coupon'){
      m.block(0,0,0,.57,.488,.053,pearl,.02);
      if(kind==='parking_coupon'){
        for(const x of [-.144,0,.144])for(const y of [-.085,.058])bead(m,x,y,.032,.046,x?steel:red);
        m.box(0,.171,.031,.428,.038,.012,c);
      }else{
        for(let i=0;i<4;i++){
          const h=(.107+i*.076)*grow;
          m.box(-.17+i*.11,-.169+h*.5,.044,.073,h,.032,i===3?gold:c);
        }
        m.box(0,-.166,.031,.473,.031,.026,ink);
      }
    }else if(kind==='rescue_mesh')net(m,c,.608);
    else if(kind==='sewing_needle'){
      for(const s of sides)stroke(m,[[-.293,s*.18,0],[-.131,-s*.159,.032],[.087,s*.149,0],[.241,-s*.117,.017]],.029,c);
    }else if(kind==='treatment_pack'){
      m.box(0,0,0,.489,.123,.048,c);
      m.box(0,0,0,.123,.489,.048,c);
      bead(m,0,0,.05,.072,pearl);
    }else if(kind==='flower_petals'){
      for(let i=0;i<5;i++) {
        const a=tau*i/5;
        flower(m,.35*Math.cos(a),.32*Math.sin(a),0,.114,i%2?gold:c);
      }
    }else if(kind==='water_jet'||kind==='rod_hook'){
      for(let i=0;i<7;i++){
        const a=tau*i/7,r=.139+u*.386;
        bead(m,r*Math.cos(a),.257*Math.sin(a),r*Math.sin(a),.079-u*.021,i%2?water:pearl);
      }
    }else if(kind==='ring_flash'||kind==='camera_flash')cameraFlash(m,c);
    else if(kind==='platform_signal')signal(m,c);
    else {
      loop(m,0,0,0,.182+.278*u,.182+.278*u,.027,c,14);
      badge(m,0,0,0,.223,pearl,5);
    }
  },grow*fade,-.581);
}

// The same props are wielded, thrown and enlarged during a specialisation.
export { disc, star, paper, stitch, staves, net, firstAid, bubble, signal, cameraFlash, heart, rocket };
