import { sides,tau,base,corners,plank,cream,white,plaster,sand,stone,teak,wood,cedar,
  jade,brick,clay,steel,navy,glass,sea,slate,red,ink,gold,brass,bead,loop,
  archWindow,roof,panes,stairs,pillar,rosette,blossom,lantern } from '../ports/masonry.js';
import { rail,hull } from '../ports/trade.js';
import { temple,farmhouse } from './parks.js';
import { lifeguard,kelong,dock,ripple,crane,loading,container } from './shore.js';
import { bank,bandstand,pod } from './vistas.js';
import { letters } from './letters.js';
import { green,pagoda } from './attractions.js';

const blue=0x2590bd,skylight=0x99dded,fern=0x427f38,lime=0x81b239,berry=0xe6446a;
export function cafe(m,lod) {
  base(m,3.317,2.245);
  m.group(-.104,0,-.363,0,()=>{
    m.box(0,1.177,0,2.761,2.098,1.171,0xdc713d);
    roof(m,2.206,3.109,1.443,.414,clay,brick,.346,lod);
    for(let i=-2;i<=2;i++)archWindow(m,i*.512,.648,-.592,.367,1.283,sea,cream,false,lod);
    archWindow(m,.949,.147,.632,.599,1.572,teak,cream,true,lod);
    m.box(-.374,1.179,.621,1.827,1.719,.091,0x1f6f82);
    // Kingfisher mural beside the tables, painted in raised enamel.
    for(let j=0;j<12;j++){
      const a=j*tau/12;
      m.rod(-.437+Math.sin(a)*.45,1.208+Math.cos(a)*.45,.681,
        -.438+Math.sin(a)*.743,1.208+Math.cos(a)*.741,.682,.022,0xe48e38,5);
    }
    m.ellipsoid(-.321,1.096,.69,.496,.393,.092,blue,10,6);
    m.ellipsoid(-.577,1.311,.702,.354,.354,.104,skylight,10,6);
    m.ellipsoid(-.386,1.049,.748,.341,.316,.072,gold,10,5);
    m.tri([-.183,.884,.801],[.387,.663,.803],[-.216,1.308,.801],navy);
    m.tri([-.788,1.359,.809],[-1.207,1.217,.799],[-.761,1.266,.811],gold);
    bead(m,-.674,1.437,.793,.062,navy);
    if(!lod)bead(m,-.702,1.46,.847,.02,white);
    m.box(0,2.081,.664,2.911,.13,.222,gold);
    lantern(m,1.287,1.834,.699,.116,red);
  });
  m.frustum(-.427,.419,.742,.092,.048,.526,teak,8);
  m.frustum(-.427,.696,.742,.386,.37,.071,sand,10);
  for(const s of sides)m.frustum(-.428+.647*s,.294,.761,.151,.186,.265,wood,8);
  if(!lod)bank(m,1.253,.673,.369,lod);
}

export function peoplesPark(m,lod) {
  base(m,3.653,2.149);
  m.box(0,1.839,-.266,2.971,3.349,1.241,0xffb830);
  for(let i=0;i<7;i++) {
    const y=.617+i*.418;
    m.box(0,y,-.231,2.804,.25,1.373,i===6?jade:navy);
    if(!lod)for(let j=-5;j<=5;j++)m.box(j*.237,y,.453,.053,.245,.035,plaster);
    m.box(0,y-.166,.459,2.931,.091,.167,gold);
  }
  m.box(0,3.567,-.277,3.083,.146,1.419,jade);
  m.box(.861,3.702,-.198,.618,.176,.891,cream);
  for(const d of sides){
    pillar(m,1.487*d,.753,.138,1.824,.068,red,brass);
    bank(m,1.437*d,.781,.41,lod);
  }
  m.box(0,.558,.551,2.494,.763,.46,wood);
  for(let i=-2;i<=2;i++)panes(m,i*.47,.507,.832,.34,.609,sea,gold,lod);
  for(let j=-4;j<=4;j++) {
    const x=.332*j,y=1.348+.029*j*j;
    m.rod(x-.166,y-.029*j,.895,x+.166,y+.029*j,.895,.021,wood,6);
    lantern(m,x,y-.184,.896,.153,red);
  }
}

export function lotus(m,lod) {
  ripple(m,0,0,1.844,1.556,lod);
  m.frustum(0,.382,0,.758,.46,.707,navy,12);
  m.frustum(0,.556,0,.747,.749,.116,gold,12);
  for(let j=0;j<10;j++){
    const a=j*tau/10,h=(j%2?.811:.987)+.284*Math.cos(a+Math.PI);
    m.group(0,.53,0,a,()=>{
      // Ten hollow scoops around the central oculus. Each tip is open.
      const rings=[[0,.473,.087],[.471,.991,.306],[1.279,1.374,.472],[1.946,1.476,.416],[2.244,1.482,.301]];
      const pt=(i,j,inner=0)=>{
        const [y,r,w]=rings[i],t=j*.5;
        return [w*t,y*h,r-.239*t*t*w-inner];
      };
      for(let j=-2;j<2;j++) {
        for(let i=0;i<4;i++) {
          m.quad(pt(i,j),pt(i,j+1),pt(i+1,j+1),pt(i+1,j),i===0?0xc6bac5:white);
          m.quad(pt(i,j,.137),pt(i+1,j,.137),pt(i+1,j+1,.137),pt(i,j+1,.137),0xe4d6ca);
        }
        m.quad(pt(4,j),pt(4,j,.137),pt(4,j+1,.137),pt(4,j+1),glass);
      }
      for(const d of sides)for(let i=0;i<4;i++) {
        const p=d*2;
        m.quad(pt(i,p),pt(i+1,p),pt(i+1,p,.137),pt(i,p,.137),0xb5b4cb);
      }
      if(!lod) {
        m.ellipsoid(0,-.414,1.34,.224,.041,.206,jade,8,4);
        blossom(m,0,-.343,1.34,.126,berry);
      }
    });
  }
  m.frustum(0,1.427,0,1.129,1.117,.075,navy,14);
}

export function cloud(m,lod) {
  ripple(m,0,0,1.909,1.491,lod);
  const n=lod?8:16;
  const at=(i,j)=>{
    const a=i*tau/n,b=.5*Math.PI*j/6;
    return [Math.sin(a)*1.794*Math.cos(b),.209+2.521*Math.sin(b),1.329*Math.cos(a)*Math.cos(b)];
  };
  for(let j=0;j<6;j++)for(let i=0;i<n;i++){
    const a=at(i,j),b=at(i+1,j),c=at(i+1,j+1),d=at(i,j+1);
    if(a[2]+b[2]<-.004||j>4)m.quad(a,b,c,d,j%2?blue:glass);
    if(!lod||i%2===0)m.rod(...a,...d,.032,cream,5);
    if(j%2===1)m.rod(...a,...b,.029,cream,5);
  }
  m.ellipsoid(-.272,1.197,-.164,.892,1.227,.916,fern,12,8);
  for(let j=0;j<11;j++){
    const y=.271+j*.173,a=j*2.411;
    m.ellipsoid(-.26+.604*Math.sin(a),y,-.169+.657*Math.cos(a),.418,.478,.314,j%2?jade:lime,8,5);
  }
  m.ellipsoid(-.196,2.224,.349,.482,.177,.359,lime,10,5);
  m.curve([[-.164,2.244,.437,.207,skylight],[-.164,1.854,.722,.242,blue],[-.164,.193,.903,.238,skylight]],10);
  m.ellipsoid(-.164,.139,.905,.524,.116,.312,white,11,4);
  const p=i=>[.352+1.02*Math.sin(i*.319),.292+i*.113,.844*Math.cos(i*.319)];
  for(let i=0;i<16;i++){
    const a=p(i),b=p(i+1);
    plank(m,...a,...b,.246,.079,cedar);
    m.rod(...a,a[0],a[1]+.168,a[2],.019,brass,5);
    a[1]+=.168;b[1]+=.168;
    m.rod(...a,...b,.029,gold,5);
  }
  bank(m,-1.233,.387,.499,lod);
}

function transit(m,lod) {
  base(m,3.527,2.479,slate);
  m.group(.221,0,-.418,0,()=>{
    m.box(0,.869,0,2.697,1.471,1.116,plaster);
    for(let j=-2;j<=2;j++)panes(m,j*.478,.696,.561,.383,1.026,j?glass:teak,cream,lod);
    roof(m,1.513,2.953,1.517,.515,clay,brick,.224,lod);
  });
  for(let j=-2;j<=2;j++)m.box(.337*j,.172,.782,.178,.038,.722,white);
  m.frustum(-1.132,1.083,.478,.061,.049,2.168,steel,7);
  m.block(-1.132,1.629,.533,.388,1.143,.249,ink,.062);
  for(let j=-1;j<=1;j++)bead(m,-1.132,1.604-.313*j,.668,.136,[red,gold,0x43cf57][1+j]);
  m.box(-.786,2.349,.493,1.679,.357,.129,0x125343);
  letters(m,-.789,2.349,.571,1.508,.226,'TRANSIT RD',cream);
  bank(m,1.286,.581,.439,lod);
}

export function jewel(m,lod) {
  ripple(m,0,0,1.886,1.511,lod);
  for(let j=0;j<10;j++)m.group(0,.051,0,j*tau/10,()=>{
    const arc=k=>[0,1.331+1.285*Math.sin(k*.261799),1.29*Math.cos(k*.261799)];
    for(let k=-5;k<6;k++)m.rod(...arc(k),...arc(k+1),.058,j%2?cream:steel,7);
  });
  dock(m,0,.642,-.071,3.544,.713,lod);
  for(const s of sides){
    rail(m,0,.717,s*.353-.063,3.48,steel,cream,false,lod);
    bank(m,s*1.496,.304,.466,lod);
  }
}

export function summit(m,lod) {
  green(m,lod,1.778,1.254);
  m.group(-.398,0,-.231,0,()=>{
    m.box(0,.396,0,1.573,.541,1.247,wood);
    corners(1.361,.992,(x,z)=>pillar(m,x,z,.615,.979,.061,wood,teak,false));
    roof(m,1.588,2.109,1.698,.642,cedar,wood,.588,lod);
    stairs(m,0,.67,1.008,.609,paverBrown,5,.144);
  });
  m.ellipsoid(.942,.521,.372,.741,.633,.536,stone,7,5);
  m.box(.914,.632,.849,.809,.43,.092,0x70635a);
  letters(m,.911,.635,.905,.703,.213,'163 M',gold);
}
const paverBrown=0x98725a;

export function lookout(m,lod,trim=wood) {
  green(m,lod,1.537,.946);
  for(let j=0;j<8;j++)m.group(0,0,0,j*tau/8,()=>{
    m.curve([[0,.113,.566,.073,trim],[0,1.07,.411,.084],[0,2.124,.585,.086],[0,2.573,.842,.057,cedar]],7);
    m.rod(0,2.542,.874,0,3.016,.874,.046,steel,6);
  });
  m.frustum(0,1.358,0,.119,.113,2.641,slate,9);
  for(let i=0;i<(lod?10:20);i++)m.group(0,.216+i*(lod?.238:.116),0,.647*i,()=>{
    m.box(0,0,.256,.176,.062,.398,sand);
  });
  m.frustum(0,2.483,0,.749,.951,.277,trim,16);
  m.frustum(0,2.641,0,.971,.971,.083,cedar,16);
  m.group(0,3.006,0,0,()=>loop(m,0,0,0,.871,.87,.046,teak,16),1,1.57);
}

function pagodas(m,lod){
  ripple(m,0,0,1.881,1.239,lod);
  for(const s of sides)m.group(.801*s,.105,.157*s,0,()=>pagoda(m,lod,3,white,clay),.787);
  dock(m,0,.222,.731,2.567,.543,lod);
}
function eagle(m,lod){
  ripple(m,0,0,1.797,1.249,lod);
  m.group(-.391,0,-.147,0,()=>pod(m,lod));
  m.group(.846,0,.729,-.463,()=>dock(m,0,.481,0,1.746,.654,lod));
  bank(m,1.18,-.347,.596,lod);
}
function farm(m,lod) {
  green(m,lod);
  m.group(-.036,0,-.419,0,()=>farmhouse(m,lod),.719);
  for(let i=-1;i<=1;i++){
    const x=.874*i;
    m.box(x,.307,.631,.809,.496,.781,cedar);
    for(let j=-1;j<=1;j++)for(const s of sides) {
      const dx=x+j*.246,z=.628+.183*s;
      bead(m,dx,.612,z,.151,i>0?lime:i?gold:red);
      if(!lod)rosette(m,dx,.766,z,.119,jade,5,.081);
    }
    for(const s of sides)m.box(x,.471,.631+.392*s,.842,.137,.054,wood);
  }
}
export function tunnel(m,lod) {
  green(m,lod);
  for(let i=0;i<19;i++){
    const a=-1.276+i*.211,y=.141+i*.1;
    m.group(0,0,0,a,()=>{
      m.box(0,y,1.047,.309,.147,.717,sand);
      m.box(0,y+.058,1.048,.311,.071,.734,cream);
      m.box(0,(y+.413)/2,1.451,.348,y+.413,.181,stone);
      m.box(0,y+.463,1.451,.36,.123,.249,paverBrown);
      m.ellipsoid(0,y+.601,1.463,.211,.123,.193,i%2?fern:lime,6,4);
      if(!lod&&!(i%4))rosette(m,.041,y+.619,1.461,.294,jade,7,.727);
    });
  }
}

function boats(m,lod){
  ripple(m,0,0,1.903,1.194,lod);
  dock(m,.809,.393,.009,.879,2.132,lod);
  for(const s of sides)m.group(.764+.389*s,.449,0,Math.PI/2,()=>rail(m,0,0,0,1.926,teak,sand,false,lod));
  if(lod)sail(m,0);
}
function sail(m,t){
  m.group(-.659,.111+.04*Math.sin(t*1.447),-.093,.163,()=>{
    hull(m,0,0,0,.822,navy,false);
    m.rod(0,.227,0,0,2.182,0,.026,wood,6);
    for(const d of sides){
      m.tri([.04*d,.447,0],[.04*d,1.769-d*.141,0],[.761*d,.449,.112],d>0?cream:skylight);
    }
    m.tri([0,1.898,0],[.424,1.988,.066],[0,2.113,0],red);
  },1,.079*Math.sin(t*1.664),.042*Math.cos(t));
}

function island(m,lod){
  green(m,lod);
  for(const s of sides) {
    const x=.849*s;
    m.group(x,0,0,-s*.282,()=>{
      for(const d of sides) {
        pillar(m,.632*d,0,.013,1.857,.083,0x21564e,brass,false);
        bead(m,.632*d,1.871,0,.105,gold);
      }
      m.box(0,1.04,0,1.267,.691,.116,0x205144);
      for(let j=-2;j<=2;j++)m.box(j*.239,.886,0,.11,1.377,.084,jade);
      letters(m,0,1.055,.079,1.075,.289,s<0?'CONEY':'ISLAND',cream);
    });
    bank(m,s*1.114,.476,.431,lod);
  }
}
function shore(m,lod) {
  m.ellipsoid(0,.044,0,1.736,.099,1.073,sand,13,4);
  m.group(-.334,.083,-.222,0,()=>lifeguard(m,lod));
  m.ellipsoid(.974,.409,-.081,.161,.871,.118,orange,9,6);
  bank(m,1.21,.047,.458,lod);
  m.ellipsoid(.329,.223,.737,1.109,.164,.193,red,11,5);
}
const orange=0xee7b2c;
function reef(m,lod) {
  ripple(m,0,0,1.884,1.113,lod);
  for(let j=0;j<12;j++) {
    const x=1.481*Math.sin(j*2.391),z=.657*Math.cos(j*2.491);
    m.ellipsoid(x,.147,z,.379,.296,.313,j%2?stone:slate,8,5);
    if(j%3)rosette(m,x,.367,z,.342,lime,7,.712);
    if(!lod&&j%4)blossom(m,x,.521,z,.148,j%2?cream:berry);
  }
}
function gantry(m,lod) {
  base(m,3.248,1.959,steel);
  crane(m,lod);
  for(const d of sides)container(m,.689*d,.161,.552,1.331,.537,.571,d>0?blue:red,lod);
}
const districts={
  'kampong-glam':[cafe,3.325,2.697],chinatown:[peoplesPark,3.716,3.844],
  'marina-bay':[lotus,3.739,3.313],'gardens-by-the-bay':[cloud,3.864,2.807],
  'transit-road-nee-soon-camp':[transit,3.536,2.55],'punggol-waterway':[jewel,3.818,2.759],
  'macritchie-reservoir':[(m,l)=>{ripple(m,0,0,1.811,1.452,l);bandstand(m,l,true);},3.699,2.531],
  'bukit-timah':[summit,3.611,2.281],'mandai-rainforest':[lookout,3.158,3.13],
  'jurong-forest':[pagodas,3.793,2.094],'sungei-buloh-wetlands':[eagle,3.663,2.824],
  'kranji-farmlands':[farm,3.426,1.783],'temasek-ruins':[tunnel,3.367,2.695],
  'pulau-ubin':[farmhouse,3.133,2.184],'changi-coast':[boats,3.842,2.328,1,sail],
  'sentosa-beach':[shore,3.481,3.058],'coney-island':[island,3.393,2.048],
  'pulau-hantu':[kelong,4.219,2.949],'southern-islands':[(m,l)=>temple(m,l,true),3.329,2.12],
  'tekong-badlands':[reef,3.816,.972],'tuas-docklands':[gantry,3.321,3.199,1,loading]
};
export const districtModels=Object.fromEntries(Object.entries(districts).map(([k,v])=>['district-'+k,v]));
