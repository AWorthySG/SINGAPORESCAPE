import {shade,bead,loop,hoop,sides,tau,gold,brass,teak,wood,pearl,jute,ink,
  badge,leaf,stroke} from '../items/materials.js';
import {cap,holly,bell,cream,honey,cranberry,spruce,bow,tree,cabin,letter,
  sleigh,polar,bird,reindeer,snowman,snowCrystal,eyes} from './figures.js';
import {bauble,globe,poinsettia,pudding} from './ornaments.js';

export function box(m,x,y,z,size,c,ribbon=gold,w=.634,h=.464,d=.569){
  m.group(x,y,z,0,()=>{
    m.block(0,h/2,0,w,h,d,c,.031);
    m.block(0,h-.012,0,w+.033,.127,d+.033,shade(c,1.212),.019);
    m.box(0,h*.531,0,w*.152,h+.064,d+.041,ribbon);
    m.box(0,h*.542,0,w+.047,h+.057,d*.152,ribbon);
    bow(m,0,h+.105,0,.937,ribbon);
  },size);
}
export function bonbon(m,c,a,flavour=false){
  m.group(0,.241,0,0,()=>{
    m.frustum(0,0,0,.181,.181,.592,c,13);
    for(const d of sides){
      m.sweep([[0,.278*d,0,.181,c],[0,.371*d,0,.066,cream],[0,.574*d,0,.184,a]],11);
      hoop(m,0,.368*d,0,.081,.024,gold);
      for(let i=0;i<3;i++)hoop(m,0,(.182+i*.041)*d,0,.183,.012,i===1?a:gold);
      hoop(m,0,.563*d,0,.173,.019,cream);
    }
    if(!flavour)badge(m,0,0,.181,.101,gold,6);
  },1,0,-1.438);
}
function bag(m,c,a,wide){
  m.lathe([[0,0,0,c],[.043,.296,.214,c],[.245,.366,.297,c],
    [.468,.29,.241,c],[.559,.189,.148,c],[.63,.159,.132,c],
    [.78,.293,.217,a],[.79,.275,.205,a],[.656,.089,.056,shade(c,.56)],
    [.621,0,0,teak]],14,true);
  hoop(m,0,.601,0,.169,.031,a);
  bow(m,0,.619,.149,.725,wide?cranberry:gold);
  for(const d of sides)m.ellipsoid(.241*d,.281,.117,.114,.212,.147,shade(c,1.073),9,4);
  if(!wide){
    box(m,-.104,.71,0,.384,spruce);
    box(m,.091,.698,0,.341,cranberry,pearl);
    badge(m,0,.294,.296,.138,cream,6);
  }
}
export function carousel(m,c,a,time=0,paper=false){
  m.frustum(0,.077,0,.438,.447,.118,c,16);
  m.frustum(0,.141,0,.437,.437,.03,gold,16);
  m.frustum(0,.453,0,.069,.052,.64,gold,9);
  for(let j=0;j<4;j++){
    const angle=j*tau/4+time*.573;
    m.group(0,0,0,angle,()=>{
      m.group(0,.238+.043*Math.sin(time*2+j*2),.287,1.537,
        ()=>reindeer(m,j%2?cream:0x9e4927,false,true),.347);
      m.rod(-.021,.132,.287,-.021,.757,.287,.012,gold);
    });
  }
  for(let j=0;j<14;j++){
    const a1=j*tau/14,a2=(j+1)*tau/14;
    const x=r=>Math.sin(r)*.477,z=r=>Math.cos(r)*.477;
    m.tri([x(a1),.687,z(a1)],[x(a2),.687,z(a2)],[0,.931,0],j%2?c:cream);
    if(!paper)m.ellipsoid(x(a1)*.946,.68,z(a1)*.946,.099,.081,.098,j%2?a:cream,7,4);
  }
  hoop(m,0,.688,0,.481,.018,gold,14);
  bead(m,0,.942,0,.061,gold);
}
function nest(m,c){
  for(let i=0;i<6;i++){
    const w=.27+.018*i;
    hoop(m,0,.043+i*.039,0,w,.036,i%2?wood:0xc28b40,11);
  }
  for(let i=0;i<16;i++){
    const a=i*tau/16;
    m.rod(.246*Math.sin(a),.019,.246*Math.cos(a),.364*Math.sin(a+.27),.237,.364*Math.cos(a+.27),.021,teak);
  }
  m.frustum(0,.119,0,.268,.274,.047,c,11);
  holly(m,0,.189,.309,.393);
}
function drum(m,c,a){
  m.frustum(0,.277,0,.349,.348,.463,c,14);
  for(const y of [.044,.491]){
    m.frustum(0,y,0,.386,.386,.076,gold,14);
    m.frustum(0,y+.014,0,.349,.349,.065,cream,14);
  }
  const pts=[];
  for(let i=0;i<=14;i++){
    const a=i*tau/14;
    pts.push([.358*Math.sin(a),i%2?.454:.087,.358*Math.cos(a)]);
    bead(m,...pts.at(-1),.026,pearl);
  }
  stroke(m,pts,.016,a);
  for(const d of sides){
    m.rod(.221*d,.556,-.219,-.225*d,.617,.234,.019,teak);
    bead(m,-.225*d,.617,.234,.046,wood);
  }
}
function pouch(m,key,c,a){
  for(const d of sides)m.group(.182*d,.39,-.157,d*.544,()=>loop(m,0,0,0,.171,.298,.037,c,12));
  m.block(0,.338,0,.649,.66,.367,c,.09);
  m.block(0,.186,.184,.523,.262,.136,a,.047);
  m.box(0,.217,.253,.438,.023,.019,gold);
  loop(m,0,.68,0,.123,.084,.024,teak);
  if(key==='polar'){
    m.group(0,.298,.161,0,()=>polar(m,true),.789);
  }else{
    bow(m,0,.486,.196,.826,a);
    for(const d of sides)bell(m,.161*d,.296,.218,.509,gold,d*.321);
  }
}
export function parcel(m,line,time=0){
  const {c,accent:a,def:{key}}=line;
  switch(key){
    case 'santa':bag(m,c,cream);break;
    case 'reindeer':
      box(m,0,0,0,1,c,a);
      for(const d of sides){
        m.curve([[d*.178,.46,0,.031,teak],[d*.184,.631,0,.038],[d*.335,.707,0,.027],[d*.398,.871,0,.011]],7);
        m.rod(d*.22,.671,0,d*.244,.847,.021,.021,teak);
      }
      eyes(m,.261,.288,.034,.106);bead(m,0,.146,.317,.066,cranberry);break;
    case 'elf':
      m.frustum(-.079,.417,0,.189,.206,.522,c,12);
      m.ellipsoid(.062,.136,0,.336,.139,.178,c,12,6);
      m.ellipsoid(.268,.141,0,.132,.135,.168,a,11,5);
      for(const y of [.341,.428,.525])hoop(m,-.079,y,0,.192,.018,pearl,12);
      m.frustum(-.079,.652,0,.224,.238,.137,cranberry,13);
      loop(m,-.229,.757,0,.067,.086,.023,cranberry,12);
      badge(m,-.08,.661,.229,.057,gold,5);break;
    case 'snowman':
      box(m,0,0,0,.913,0xe9f6ff,c);
      m.group(0,.39,0,0,()=>snowman(m),.795);break;
    case 'gingerbread':cabin(m,0,0,0,1);bow(m,0,.767,0,.554,cranberry);break;
    case 'peppermint':bonbon(m,c,pearl,true);bow(m,0,.261,.189,.614,a);break;
    case 'nutcracker':drum(m,c,a);break;
    case 'holly':
      nest(m,c);loop(m,0,.219,0,.323,.412,.026,wood,16);
      box(m,-.113,.161,.017,.471,a);box(m,.117,.161,0,.37,c);
      holly(m,0,.326,.23,.783);break;
    case 'bauble':
      bonbon(m,c,honey,true);
      m.group(0,.284,-.014,0,()=>bauble(m,c,a),.667);
      bow(m,0,.78,0,.564,cranberry);break;
    case 'sleigh':
      sleigh(m,c);box(m,.091,.259,0,.569,honey,cranberry);
      box(m,-.102,.475,0,.358,0x33778d,cream);break;
    case 'robin':
      nest(m,c);m.group(.028,.079,-.089,-.293,()=>bird(m,true),.93);
      for(const d of sides)bead(m,.19*d,.201,.112,.103,0x74bcce);break;
    case 'snowflake':
      m.frustum(0,.193,0,.384,.384,.386,c,6);
      m.frustum(0,.378,0,.406,.406,.114,a,6);
      snowCrystal(m,0,.18,.364,.297,pearl,a);
      m.group(0,.452,0,0,()=>snowCrystal(m,0,0,0,.587,pearl),1,-Math.PI/2);break;
    case 'pudding':
      box(m,0,0,0,.921,c,a);
      m.group(0,.491,0,0,()=>pudding(m),.653);break;
    case 'cracker':bonbon(m,c,a);break;
    case 'poinsettia':
      m.frustum(0,.201,0,.181,.259,.384,0x95412a,11);
      hoop(m,0,.384,0,.26,.033,a);
      bow(m,0,.273,.252,.665,c);
      m.group(0,.416,0,0,()=>poinsettia(m,1.09,c));break;
    case 'carousel':carousel(m,c,a,time);break;
    case 'penguin':
      bag(m,c,0x6d8ca3,true);
      m.ellipsoid(0,.259,.257,.215,.224,.064,pearl,11,6);
      eyes(m,.424,.277,.035,.091);
      m.sweep([[0,.37,.281,.063,a],[0,.321,.434,.006]],7);
      for(const d of sides)m.ellipsoid(.112*d,.049,.219,.106,.036,.137,a,9,5);
      break;
    case 'post':
      m.frustum(0,.331,0,.249,.248,.633,c,14);
      m.ellipsoid(0,.659,0,.31,.161,.31,c,14,7);
      for(const y of [.049,.634])hoop(m,0,y,0,.273,.028,gold,14);
      m.box(0,.529,.244,.33,.068,.027,ink);
      m.group(0,.332,.273,0,()=>letter(m),.42,.142);break;
    case 'choir':
      m.block(0,.389,0,.557,.746,.186,c,.033);
      m.block(.017,.39,.014,.529,.704,.132,cream,.014);
      m.block(0,.39,.096,.558,.741,.033,c,.014);
      m.box(-.196,.389,.12,.042,.733,.019,gold);
      m.box(.022,.354,.12,.021,.884,.023,a);
      for(let j=0;j<5;j++)m.box(.044,.287+j*.047,.142,.354,.009,.012,cream);
      for(const d of sides){
        m.ellipsoid(.092*d+.017,.354+.056*d,.162,.056,.037,.014,gold,8,5);
        m.box(.092*d+.067,.449+.056*d,.162,.02,.189,.021,gold);
      }
      break;
    case 'evergreen':box(m,0,0,0,.646,cranberry);tree(m,0,.316,0,.761);break;
    case 'polar':case 'bells':pouch(m,key,c,a);break;
    case 'globe':globe(m,c);bow(m,0,.737,0,.979,cranberry);break;
    case 'star':
      for(let i=0;i<5;i++)m.group(0,.143,0,i*tau/5,()=>{
        m.quad([-.133,-.128,.181],[.133,-.128,.181],[.133,.128,.181],[-.133,.128,.181],c);
        for(const d of sides){
          const p=[d*.133,-.128,.181],q=[0,-.128,.426],r=[0,.128,.426],t=[d*.133,.128,.181];
          m.quad(p,q,r,t,d===1?a:c);m.tri(t,r,[0,.128,0],a);
          m.tri(p,q,[0,-.128,0],c);
          m.rod(...t,...r,.014,cream);
        }
      });
      bow(m,0,.331,0,.817,cranberry);break;
  }
}
