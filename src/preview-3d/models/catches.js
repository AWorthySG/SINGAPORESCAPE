// Axes match the rod and the world. The mouth is at +z and the centre of
// buoyancy is the origin. A skin ring narrows to a flexible caudal peduncle.
// Water sites, the catalogue, the line and home displays use the same fish.
import { finish, surface } from '../surfaces.js';
import { sheet, piping, tint } from '../modelling.js';
import { bead, stroke, sides, tau, ink, pearl, gold, badge } from './figure.js';

// Body plan, flank, back, fins, identifying mark, mark colour.
const fish = {
  tilapia:['bream',0x92c7a6,0x305463,0xef9973,'bars',0x386075],
  gourami:['disk',0x79c4ce,0x4e639d,0xf59e42,'ocelli',0x233163],
  climbing_perch:['bass',0x93a34c,0x495732,0xab7536,'tail',0x392531],
  trout:['fusiform',0x9fd3ce,0x31726c,0xe8917f,'rainbow',0xf47689],
  tiger_barb:['bream',0xffbb36,0xbd6225,0xeb3826,'bars',0x352731],
  marble_goby:['goby',0xd1945d,0x704032,0xedbf61,'rosettes',0x5e4039],
  harlequin_rasbora:['minnow',0xffbc7e,0xe47152,0xe84628,'wedge',0x292641],
  lemon_barb:['bream',0xffdf65,0x92a959,0xff8e39,'pepper',0x6c553d],
  peacock_bass:['bass',0xe3bc39,0x577f3c,0xe55216,'bands',0x384132],
  belida:['knife',0xadaedf,0x5b5d99,0x9180e9,'ocelli',0x302d51],
  speckled_temensis:['bass',0x8e9e52,0x25494a,0xdc792d,'bands',0xffee9d],
  giant_snakehead:['pike',0x697681,0x213c40,0x253846,'lateral',0xff7833],
  jungle_perch:['bass',0xc58a41,0x474431,0xe14e32,'bars',0x524535],
  oscar:['bream',0x695649,0x262137,0xde5c2c,'rosettes',0xff712c],
  malayan_mahseer:['carp',0xe4b057,0x805534,0xef6431,'scales',0xffefb4],
  ikan_keli:['cat',0x7c8d9e,0x363449,0x76527a,'pepper',0xe7eaee],
  pike:['pike',0x6a9551,0x414c28,0xdc964e,'spots',0xe6eb81],
  salmon:['fusiform',0xb0ceb9,0x4c618a,0xef7e6a,'pepper',0x464960],
  arapaima:['pike',0x567970,0x1e4348,0xe45337,'scales',0xef7542],
  sultan_fish:['carp',0xf5b792,0xb35142,0xe8462b,'scales',0xffefad],
  arowana:['bony',0xd6f2fc,0x5392ac,0xf69052,'scales',0x6594bb],
  eel:['eel',0x8eb154,0x37583d,0x80a146,'lateral',0xf6e590],
  moonfish:['disk',0xcadfff,0x6174d3,0x8aa8fa,'crescent',0xfffabc],
  koi:['carp',0xfff2db,0xf8edd4,0xf4c3a1,'koi',0xe93524],
  lantern_koi:['carp',0xfff3c7,0xe73c2c,0xffbd2a,'koi',0xee4428],
  dragon_arowana:['bony',0xffab2d,0xb92327,0xf04521,'scales',0xffef79],
  anchovy:['minnow',0xa2d8ee,0x387d84,0x81a688,'lateral',0xf4feff],
  sardine:['minnow',0x8dcbe1,0x285b80,0x63889e,'freckles',0x193f56],
  glass_perchlet:['bream',0xd3fbfc,0x73a8bb,0xefa956,'lateral',0x92b4d2],
  striped_mullet:['fusiform',0xcdddd7,0x357476,0x547988,'pinstripes',0x4a677d],
  milkfish:['fusiform',0xbfe7e3,0x277696,0x547b98,'edge',0xffe66c],
  barramundi:['bass',0xa2d0c3,0x467568,0x647a82,'scales',0xd1eddb],
  mangrove_jack:['snapper',0xd27149,0x852a2b,0xa13521,'bars',0xffa174],
  threadfin:['fusiform',0xe8d098,0x807a5e,0xf7bd39,'edge',0x916435],
  crescent_grunter:['bream',0xd6e5bc,0x517a72,0xffc04a,'crescent',0x272b3e],
  sand_whiting:['minnow',0xf1d5a4,0xad9f70,0xf5bb58,'freckles',0xb99262],
  banded_archerfish:['bream',0xeaeaca,0x669bad,0xf2bb48,'bars',0x292b39],
  spotted_scat:['disk',0xa3c24b,0x46795d,0xe6993c,'spots',0x354342],
  indo_pacific_tarpon:['bony',0xb9d8e7,0x4f7a91,0x777087,'scales',0xe9fbff],
  spotted_sicklefish:['disk',0xaccfc4,0x4c749e,0xffbd34,'freckles',0x263752],
  mackerel:['torpedo',0x7bc3ca,0x175189,0x497db2,'bars',0x18365a],
  red_snapper:['snapper',0xff806a,0xc22b34,0xdb3235,'pinstripes',0xffb698],
  queenfish:['trevally',0x99d6d5,0x487485,0x497793,'freckles',0x2c364d],
  golden_snapper:['snapper',0xffd64e,0xe67328,0xfb5627,'tail',0x713931],
  white_pomfret:['disk',0xecf5ff,0x7894a9,0x82a6bc,'edge',0x6296c6],
  tenggiri:['torpedo',0xc5dbed,0x225b97,0x3a74a6,'spots',0x31508e],
  giant_trevally:['trevally',0x97bacc,0x365b73,0x36485f,'scutes',0x496d83],
  longfin_trevally:['trevally',0xb6d3e6,0x4380a9,0xfcd453,'lateral',0x598ea2],
  diamond_trevally:['disk',0xb1ecfc,0x5170bd,0x263c67,'wedge',0xe8fbff],
  cobia:['pike',0x967f6a,0x383241,0x4b4042,'lateral',0x322a29],
  yellowtail_scad:['torpedo',0x86d3dc,0x167486,0xffda34,'lateral',0xffdf62],
  great_barracuda:['pike',0xb2d2dc,0x476a8e,0x6585ad,'bars',0x4a5970],
  rabbitfish:['bream',0xf7cb37,0xd76b25,0xf69929,'spots',0xc6fbff],
  batfish:['disk',0xf5ae48,0x48374a,0x2c3447,'bars',0x282639],
  coral_trout:['bass',0xf06a3c,0xb22b37,0xe24032,'spots',0x54ceff],
  grouper:['bass',0xc6aa64,0x805637,0xca8c4f,'rosettes',0x6b382b],
  hybrid_grouper:['bass',0x7ac7c2,0x2a6c69,0xf5b441,'rosettes',0x25404d],
  pink_ear_emperor:['snapper',0xf6db9e,0xd18b5c,0xfa752e,'cheek',0xe82e40],
  bluebarred_parrotfish:['bream',0x40d1a7,0x3270a4,0xf56d69,'bars',0x2456c8],
  blacktip_fusilier:['fusiform',0x4498da,0x21467b,0x25395f,'lateral',0xffde43],
  tuna:['torpedo',0x92bada,0x223977,0xf6c441,'edge',0xfdd869],
  bluefin_tuna:['torpedo',0x4688bc,0x102758,0x195daf,'freckles',0xe3efff],
  red_drum:['bass',0xdd9158,0x963436,0xb44f3d,'tail',0x2d2033],
  sailfish:['bill',0x3d8bc5,0x1c347d,0x2c52ac,'bars',0x82f2f4],
  swordfish:['bill',0x7299c7,0x1e2765,0x34426d,'lateral',0xbcf6ff],
  wahoo:['pike',0x72cadc,0x19598f,0x3684b1,'bars',0x165b99],
  opah:['disk',0xd67970,0x4a6590,0xea3931,'spots',0xffedbe],
  dorado:['torpedo',0xfadb36,0x34a86d,0x167bb1,'spots',0x2478cb],
  shark:['shark',0x7693a5,0x394c62,0x52728a,'gills',0x202b3e],
  rift_eel:['eel',0x6846b1,0x291959,0xdf54ec,'lateral',0x7bffe9],
  abyssal_stargazer:['goby',0x493673,0x151437,0x8c54d8,'spots',0x78ecff],
  empyrean_voidfin:['trevally',0x40217e,0x1d1640,0x9961f3,'stars',0x49ffef],
};

const marine={
  lobster:[0xd64625,0x752536,0xffb03c],flower_crab:[0x1e8dbd,0x193f76,0xffeed9],
  bigfin_reef_squid:[0xee866b,0xa33940,0xffd497],longfin_squid:[0x84c8d5,0x4e699f,0xb1f3f6],
  stingray:[0xbe7743,0x744744,0x82edff],manta_ray:[0x2f4f83,0x162f4d,0xebfffa],
};
const code=id=>id.startsWith('raw_')?id.slice(4):id;
export const hasCatchModel=id=>typeof id==='string'&&(Object.hasOwn(fish,code(id))||Object.hasOwn(marine,code(id)));
export const catchPigment=(id,fallback)=>fish[code(id)]?.[1]||marine[code(id)]?.[0]||fallback;

// Half-depth, half-height, head length, tail root, tail span, dorsal height.
const lengths={
  bream:[.134,.218,.478,.486,.189,.108],bass:[.169,.199,.502,.47,.175,.088],
  disk:[.116,.323,.409,.42,.193,.115],minnow:[.091,.121,.499,.533,.139,.069],
  goby:[.179,.163,.471,.493,.144,.123],knife:[.087,.211,.512,.612,.083,.031],
  carp:[.146,.203,.482,.475,.199,.13],cat:[.164,.135,.486,.526,.124,.058],
  bony:[.118,.151,.528,.488,.156,.071],pike:[.119,.115,.561,.494,.167,.077],
  snapper:[.137,.224,.477,.467,.188,.139],trevally:[.111,.206,.449,.482,.25,.163],
  torpedo:[.134,.151,.526,.516,.193,.083],fusiform:[.131,.149,.508,.51,.168,.079],
  bill:[.088,.106,.436,.514,.212,.176],shark:[.149,.144,.594,.549,.152,.184],
  eel:[.099,.097,.51,.728,.069,.042],
};
// A bony operculum overlaps the flank. Stay on the swimming spine so the
// edge follows the beat, even when the tail bends past the head.
function gillCover(m,point,d,base,back,bill,ry) {
  const ridge=v=>.481-.127*Math.sin(v*Math.PI);
  const form=(u,v)=>point(ridge(v)+.192*u*(.21+.79*Math.sin(v*Math.PI)),
    -.757+1.41*v,d,.002+.009*(1-u)*Math.sin(v*Math.PI));
  sheet(m,form,4,8,(u,v)=>tint(base,.86+.28*u+.15*Math.sin(v*Math.PI*2)),d>0);
  piping(m,v=>form(0,v),9,v=>.001+.004*Math.sin(v*Math.PI),back,6);
  piping(m,v=>form(.078,v),9,v=>.0005+.0022*Math.sin(v*Math.PI),pearl,5);
  if(bill){
    // Adult swordfish have a bare flank. Model the narrow groove running
    // from the lower jaw to the cheek instead of adding raised scales.
    piping(m,u=>point(.498+.485*u,-.223-.164*Math.sin(u*Math.PI),d,.0025),
      9,u=>.0038-.002*u,back,5);
    piping(m,u=>point(.502+.482*u,-.266-.171*Math.sin(u*Math.PI),d,.0027),
      9,u=>.0027-.001*u,pearl,5);
    return;
  }
  for(let i=0;i<7;i++)for(let j=-1;j<=1;j++){
    const f=.269-i*.132-.056*Math.abs(j),a=.158+j*.268;
    const rim=u=>point(f-.038*Math.sin(u*Math.PI),a+(u-.5)*.281,d,.002);
    piping(m,rim,4,u=>.0004+Math.min(.0027,.017*ry)*Math.sin(u*Math.PI),
      tint(base,1.12+.18*Math.sin(i+2*j)),4);
  }
}
function mask(m,x,y,z,r,c) {
  const side=Math.sign(x);
  surface(m,finish.wet,()=>{
    m.ellipsoid(x,y,z,r*.594,r*1.126,r*1.135,c,11,7);
    m.ellipsoid(x+r*side*.291,y,z,r*.552,r*.85,r*.871,ink,10,7);
    bead(m,x+side*r*.798,y+r*.297,z+r*.23,r*.216,pearl);
    if(!m.coarse)bead(m,x+side*r*.773,y-r*.34,z-r*.171,r*.098,pearl);
  });
}
function blade(m,a,b,c,tint,edge,detail) {
  if(!detail)return m.tri(a,b,c,tint);
  // Cambered fin with flexible supporting rays. The trailing edge can
  // flex away from the leading edge when the tail turns through a beat.
  const point=(s,f)=>a.map((v,j)=>{
    const y=b[j]+(c[j]-b[j])*f;
    const arc=j===1?-.029:j===2?.031:Math.sign(a[0])*.013;
    return v+(y-v)*s+Math.sin(s*3.142)*arc+Math.sin(f*3.142)*s*arc*.45;
  });
  let previous;
  for(let i=0;i<=6;i++){
    const f=i/6,u=point(.452,f),v=point(1,f);
    if(previous){
      m.tri(a,previous[0],u,tint);
      m.quad(previous[0],previous[1],v,u,tint);
    }
    if(i%2===0)m.curve([[...a,.006,edge],[...u,.006,edge],[...v,.002,edge]],5);
    previous=[u,v];
  }
}
// A field find may be a smaller relative of the catch, with different
// proportions, markings and colours. Share the swimming joints only.
export function swimmers(m,key,t,lod,description=fish[key]) {
  const [plan,base,back,fin,mark,accent]=description;
  let [rx,ry,nose,root,span,crest]=lengths[plan];
  const eel=plan==='eel',shark=plan==='shark',bill=plan==='bill';
  const front=key==='giant_trevally'||plan==='cat'||plan==='goby'||plan==='bass';
  const round=plan==='disk'||plan==='bream';
  if(key==='giant_trevally'){rx=.141;ry=.244;span=.284;crest=.149;root=.531;}
  if(key==='dorado')ry=.192;
  if(key==='sailfish')crest=.327;
  if(key==='batfish')crest=.201;
  if(key==='tenggiri')ry=.116;
  const beat=t*(eel?5.7:7.1),steer=Math.sin(beat);
  // The tail sweeps behind the pressure wave travelling down the body.
  const centre=f=>(eel?.135:.009)*Math.sin(beat+6*f)+Math.max(0,-f)*Math.max(0,-f)*(eel?.128:.136)*Math.sin(beat+3*f);
  const lift=f=>Math.max(0,f)*(plan==='bony'?.039:shark?-.047:0)+Math.max(0,-f-.45)*(plan==='knife'?.176:0);
  const spanAt=f=>Math.max(.008,Math.sqrt(1-f*f)*(1+(front?.409:plan==='knife'?.23:.19)*f)*
    (f<0&&!eel?1+(round?.307:.245)*f*f:1));
  const onSide=(f,a,d,bias=0)=>{
    const size=spanAt(f),z=(f>0?nose:root)*f;
    return [centre(f)+d*(rx*Math.cos(a)*size+bias),lift(f)+ry*Math.sin(a)*size,z];
  };
  const segments=lod?8:24;
  const rings=lod?eel?20:7:eel?32:23;
  let row;
  for(let j=0;j<=rings;j++) {
    const f=j===0?-.972:Math.sin((j/rings-.5)*Math.PI)*.973+.027;
    const next=[];
    // Derive longitudinal normals from the actual flank, once per ring.
    const df=.009,depth=(f>0?nose:root)*df*2;
    const dz=(spanAt(Math.max(-1,f-df))-spanAt(Math.min(1,f+df)))*rx/depth;
    const bend=(centre(f-df)-centre(f+df))/depth;
    for(let i=0;i<=segments;i++) {
      const a=tau*i/segments;
      const pt=onSide(f,a,1);
      // Preserve the bright belly at the gill and thin to a dark keel.
      const k=Math.sin(a);
      const colour=k>.56?back:k<-.56?pearl:base;
      const normal=[Math.cos(a),k*rx/ry,dz+bend*Math.cos(a)];
      next.push([...pt,...normal,colour]);
    }
    if(!row)for(let i=0;i<segments;i++)
      m.tri([centre(f),lift(f),-root],next[i+1].slice(0,3),next[i].slice(0,3),back);
    if(row)for(let i=0;i<segments;i++) {
      const p=row[i],q=row[i+1],r=next[i],s=next[i+1];
      m.vertex(...p);m.vertex(...q);m.vertex(...r);
      m.vertex(...q);m.vertex(...s);m.vertex(...r);
    }
    row=next;
  }
  const last=centre(-.972),tailZ=-root*.966,tailY=lift(-.972);
  const fork=/torpedo|bill|trevally|shark/.test(plan);
  const far=Math.sin(beat-3.84)*.203;
  const forkZ=tailZ-(fork?.057:.144);
  for(const d of sides){
    if(!eel){
      const a=[last,tailY+.016*d,tailZ+.034];
      const b=[far,tailY+span*d*(shark&&d>0?1.72:1),
        tailZ-(fork?.219:shark?.252:plan==='knife'?.114:.184)];
      const c=[last*.467+.533*far,tailY-.009*d,forkZ];
      if(fork&&!lod){
        // Sweep the lobes into a crescent. The curved trailing edge is
        // thinner than the leading ray and bends with the caudal peduncle.
        const pt=(v,rear)=>{
          const start=rear?c:a;
          const arc=Math.sin(v*Math.PI);
          return [start[0]+(b[0]-start[0])*v,
            start[1]+(b[1]-start[1])*v+d*arc*(rear?.022:.031),
            start[2]+(b[2]-start[2])*v+arc*(rear?.064:.044)];
        };
        const ridge=[];
        for(let j=0;j<10;j++){
          const u=pt(j/10,0),w=pt(j/10,1);
          m.quad(u,pt((j+1)/10,0),pt((j+1)/10,1),w,fin);
          ridge.push([...u,.013-.011*j/10,mark==='edge'?accent:back]);
          if(j%3===0)m.rod(...u,...pt((j+1.63)/10,1),.0022,back,4);
        }
        m.sweep([...ridge,[...b,0,back]],7,true);
        m.tri(a,c,[last,tailY-.026*d,tailZ+.017],fin);
      }else{
        blade(m,a,b,c,fin,mark==='edge'?accent:back,!lod);
        m.tri(a,b,[last,tailY+.022*d,tailZ-.106],fin);
      }
      if(!fork)m.ellipsoid(far*.753+last*.247,tailY+span*.499*d,tailZ-.118,.017,span*.515,.058,fin,6,4);
    }
    const sideFin=onSide(.237,-.217,d);
    const reach=shark?.338:plan==='trevally'?.22:.151;
    const tip=[d*(rx+reach),-.073+.031*Math.sin(t*5),shark?-.174:-.109];
    blade(m,sideFin,tip,onSide(-.123,-.537,d),fin,back,!lod);
    if(!lod) {
      if(!eel&&!shark)gillCover(m,onSide,d,base,back,bill,ry);
      else {
        const gill=[-.53,-.136,.245,.593].map(a=>onSide(.436-.066*Math.cos(2*a),a,d,.002));
        m.curve(gill.map(([x,y,z],i)=>[x,y,z,i===0||i===3?.002:.009,back]),7);
      }
      if(shark)for(let i=0;i<3;i++)m.curve([[-.218,.327],[.012,.257],[.186,.318]]
        .map(([a,f],j)=>[...onSide(f-i*.069,a,d,.002),j===1?.007:.001,back]),6);
      detail(m,key,plan,mark,accent,onSide,d,ry,rx);
      if(plan==='cat'||plan==='bony'||plan==='carp'){
        stroke(m,[[d*.036,-.019,nose*.965],[.109*d,-.04,nose+.046],
          [d*.156,-.061+.018*steer,nose+(plan==='cat'?.119:.074)]],.007,fin,5);
      }
      if(key==='threadfin'||key==='gourami'||key==='longfin_trevally') {
        for(let i=0;i<(key==='threadfin'?4:1);i++){
          const a=onSide(.187-i*.082,-.769,d);
          stroke(m,[a,[d*(rx+.011),-ry-.117,-i*.029],[d*(rx+.047+.039*steer),-ry-.296,-.247-i*.043]],.008,fin,5);
        }
      }
    }
    const eye=onSide(shark?.596:.665,plan==='goby'?.631:.239,d);
    mask(m,...eye,shark?.032:Math.min(ry*.313,.049),gold);
  }
  const lips=onSide(.989,0,1);
  m.ellipsoid(centre(.987),lips[1]-.014,nose*.985,rx*.303,.018,.019,back,8,5);
  if(bill){
    // A flat, tapered upper jaw grows out of the skull. Retain the same
    // reach while eliminating the abrupt join at the old rod tip.
    const x=centre(.971);
    surface(m,finish.horn,()=>m.group(x,lips[1],nose,0,()=>{
      m.lathe([[-.038,.042,.032,back],[-.009,.032,.022,back],
        [.021,.027,.016,back,-.001],[.091,.023,.013,fin,-.005],
        [.307,.016,.008,fin,-.019],[.436,.007,.004,accent,-.028],
        [.486,0,0,pearl,-.031]],12,true,true);
    },1,Math.PI*.5));
    if(!lod)for(const d of sides)m.sweep([[x+.027*d,.007,nose-.007,.005,back],
      [x+.024*d,.006,nose+.063,.0035,accent],[x+.014*d,.021,nose+.31,.002,accent],
      [x,.031,nose+.484,.0003,pearl]],5,true);
  }
  if(key==='abyssal_stargazer'||key==='lantern_koi'){
    stroke(m,[[0,ry*.765,.247],[0,ry+.142,.337],[0,ry+.164,.519],[0,ry+.063,.611]],.012,fin,6);
    bead(m,0,ry+.061,.611,.058,key==='lantern_koi'?gold:accent);
  }
  // Sickle, sail, ribbon and spine-backed profiles.
  if(shark)blade(m,[0,ry*.932,.12],[0,ry+.246,-.129],[0,ry*.833,-.23],fin,back,true);
  else {
    const count=lod?5:12;
    const from=plan==='pike'&&key!=='arapaima'?-.219:.394;
    let prev;
    for(let i=0;i<=count;i++) {
      const v=i/count,f=from-v*(from+.878);
      const a=onSide(f,Math.PI/2,1);
      const u=key==='sailfish'||key==='dorado'?Math.sin((v*.79+.07)*Math.PI):
        plan==='bill'||plan==='trevally'?Math.max(0,1-v*1.9):1-.54*v;
      const s=eel?1:.154+.846*Math.pow(Math.max(0,Math.sin(Math.PI*(.023+.947*v))),.524);
      const b=[a[0]+.008*Math.sin(beat-i*.295),a[1]+crest*u*(i%2?.918:1)*s,a[2]-.037-.059*s];
      if(prev)m.quad(prev[0],prev[1],b,a,fin);
      if(!lod&&i%2===0)m.curve([[...a,.0079,mark==='edge'?accent:back],
        [a[0],.53*a[1]+.47*b[1],.306*b[2]+.694*a[2],.006,back],[...b,.002,back]],5);
      prev=[a,b];
      if(plan==='knife'||key==='batfish'||eel) {
        const p=onSide(f,-Math.PI/2,1),q=onSide(Math.max(-.981,f-.156),-Math.PI/2,1);
        m.quad(p,[p[0],p[1]-crest-.047,p[2]-.04],[q[0],q[1]-crest-.037,q[2]-.053],q,fin);
      }
    }
  }
}

function detail(m,key,plan,mark,c,point,d,ry) {
  const dot=(f,a,r,tint=c)=>{
    const [x,y,z]=point(f,a,d,.001);
    m.ellipsoid(x,y,z,r*.37,r,r,tint,7,5);
  };
  const stripe=(f,a,b,r,lean=.051)=>{
    const chain=[];
    for(let i=0;i<=6;i++){
      const u=i/6;
      chain.push(point(f+lean*(u-.5),a+(b-a)*u,d,.002));
    }
    stroke(m,chain,r,c,5);
  };
  if(mark==='scutes'){
    const arc=Array.from({length:16},(_,i)=>point(.398-i*.085,.244+.189*Math.cos(i*.342),d,.005));
    stroke(m,arc,.008,c,5);
    for(let j=0;j<7;j++){
      const f=-.394-j*.079;
      m.tri(point(f,.181,d,.009),point(f-.081,.073,d,.013),point(f,-.024,d,.008),0xdae0cc);
    }
    dot(.476,.422,.018);
  }else if(mark==='spots'||mark==='rosettes'||mark==='scales'||mark==='pepper') {
    const line=mark==='rosettes',small=mark==='pepper';
    for(let i=0;i<6;i++) for(let j=0;j<3;j++) {
      const f=.274-i*.168-.079*(j%2),a=.689-j*.447+Math.sin(i*4+j)*.144;
      if(mark==='scales'){
        stroke(m,[point(f,a+.182,d),point(f-.07,a,d,.003),point(f,a-.182,d)],.008,c,5);
      } else if(!small||j<2) {
        const r=(line?.039:small?.014:.022)*(.793+.271*Math.sin(2*i+4*j));
        dot(f,a,r);
        if(line&&(i+j)%2)dot(f+.037,a+.186,r*.78);
      }
    }
  } else if(mark==='rainbow'||mark==='lateral'||mark==='pinstripes'){
    for(const a of mark==='pinstripes'?[-.233,.051,.332]:[0]){
      const chain=Array.from({length:10},(_,i)=>point(.491-i*.154,a+.071*Math.cos(i*.842),d,.004));
      stroke(m,chain,mark==='pinstripes'?.0085:mark==='rainbow'?.021:.014,c,6);
    }
    if(mark==='rainbow')for(let j=0;j<11;j++)dot(.21-j*.101,.45+.22*Math.cos(3*j),.012,ink);
  } else if(mark==='bars'||mark==='bands'||mark==='gills'){
    const gills=mark==='gills',n=gills?4:key==='mackerel'||key==='wahoo'?9:key==='batfish'?2:4;
    for(let i=0;i<n;i++) {
      const f=gills?.33-i*.084:.308-i*(n===2?.513:1.2/n);
      stripe(f,gills?-.33:n>5?-.137:-.539,gills?.351:1.42,gills?.009:n>5?.014:.027,.137);
    }
    if(mark==='bands') {
      dot(-.731,.171,.042,gold);dot(-.731,.171,.032,ink);
    }
  } else if(mark==='tail'||mark==='cheek')dot(mark==='tail'?-.676:.358,.286,.041);
  else if(mark==='koi') {
    stripe(.071,-.373,1.46,.059,-.23);
    stripe(-.467,-.611,1.48,.047,.121);
    dot(.491,.576,.043);
    if(key==='koi'){
      dot(-.162,.38,.049,ink);dot(.321,.771,.043,ink);
      dot(-.408,.157,.031,ink);dot(.491,.677,.063,c);
    }
  } else if(mark==='freckles'){
    for(let i=0;i<6;i++)dot(.214-.186*i,.246,.022-i*.002);
  } else if(mark==='wedge'){
    for(let i=0;i<7;i++)stripe(-i*.117,-.476+i*.083,.591-i*.092,.031,.061);
  } else if(mark==='ocelli'){
    for(let i=0;i<3;i++) {
      const f=.021-i*.329;
      dot(f,-.147,.039,pearl);
      dot(f,-.147,.029,c);
      dot(f,-.147,.018,ink);
    }
  } else if(mark==='crescent') {
    const pts=Array.from({length:10},(_,i)=>point(-.343+.246*Math.sin(i*Math.PI/9),-.73+i*.172,d,.004));
    stroke(m,pts,.029,c,6);
  } else if(mark==='stars'){
    for(let i=0;i<4;i++)m.group(...point(.255-.278*i,Math.sin(i*4)*.293,d,.019),1.571*d,
      ()=>badge(m,0,0,0,ry*.19,c));
    m.group(0,ry+.21,0,0,()=>bead(m,.096*d,.008,-.086,.031,c));
  }
}
function seaLife(m,key,t,lod) {
  const [base,back,fin]=marine[key];
  const f=Math.sin(5*t);
  if(key.endsWith('ray')){
    const manta=key==='manta_ray';
    m.ellipsoid(0,0,0,.244,.103,.384,base,14,7);
    m.ellipsoid(0,-.052,.042,.204,.074,.311,pearl,9,5);
    for(const d of sides){
      let prev;
      const wing=manta?.706:.53;
      for(let j=0;j<=6;j++) {
        const k=j/6,y=Math.sin(t*5-k*1.73)*.146*k*k,x=wing*d*k;
        const a=[x,y,.31*(1-k)+(manta?.097:-.013)*k];
        const b=[x,y,-.369*(1-k)+(manta?.095:-.013)*k];
        if(prev){
          m.quad(prev[0],a,b,prev[1],j===6?back:base);
          m.rod(...prev[0],...a,.018,back,5);
        }
        if(!lod&&j<6)for(let i=0;i<3;i++)
          bead(m,x,y+.003,a[2]*.64+i*(b[2]-a[2])*.209,.018,fin);
        prev=[a,b];
      }
      mask(m,.126*d,.064,.204,.044,gold);
      if(manta)stroke(m,[[d*.132,.02,.24],[d*.178,.005,.427],[d*.099,.076,.434]],.042,base,6,true);
    }
    m.curve([[0,0,-.211,.041,base],[f*.06,.084,-.452,.032,back],[.114*f,.119,-.654,.017,back],
      [.087*f,.187,-.793,.003,back]],6);
  } else if(key.endsWith('squid')){
    const broad=key.startsWith('bigfin');
    m.ellipsoid(0,0,-.105,.154,.124,.361,base,13,7);
    m.ellipsoid(0,0,.237,.124,.117,.121,back,11,6);
    for(const d of sides) {
      m.ellipsoid(.149*d,.024,-.183,broad?.155:.082,.031,broad?.271:.209,fin,9,5);
      mask(m,d*.087,.026,.267,.064,pearl);
      for(let i=0;i<4;i++){
        const z=.183+.034*i;
        m.curve([[.06*d,-.016,.299,.036,fin],[d*(.083+.052*i),-.096+.028*Math.sin(t*7+i),.327+z*.341,.029,base],
          [d*(.068+i*.043),.072*f+.048*Math.sin(i),.342+z,.011,back]],6);
      }
      for(let i=0;i<4;i++)bead(m,d*.082,.089,-.275+i*.091,.026,back);
    }
  } else {
    const crab=key==='flower_crab';
    m.ellipsoid(0,0,0,crab?.289:.164,.132,.194,base,11,6);
    if(!crab) {
      for(let j=0;j<6;j++){
        const y=.031*Math.sin(t*3-j*.61);
        m.ellipsoid(0,y,-.131-j*.066,.153-j*.014,.093-j*.007,.081,j%2?base:back,9,4);
      }
      m.ellipsoid(0,0,-.536,.163,.043,.106,base,8,5);
    }
    for(const d of sides){
      const x=crab?.212:.121;
      for(let i=0;i<4;i++) {
        const z=.06-i*.074;
        stroke(m,[[x*d*.612,0,z],[(x+.131)*d,-.041,z-.034],[(x+.209)*d,-.14+.061*Math.sin(t*7+i),z-.081]],
          .021,i%2?back:base,5,true);
        bead(m,x*d*.571,.111,z,.022,fin);
      }
      const h=.074*f*d;
      stroke(m,[[d*x,0,.082],[(x+.164)*d,h,.19],[(x+.076)*d,h,.327]],.042,base,6,true);
      m.ellipsoid((x+.078)*d,h,.349,.089,.061,.127,base,8,5);
      for(const s of sides)bead(m,(x+.078+s*.047)*d,h,.448,.042,fin);
      mask(m,d*.084,.089,.153,.039,fin);
      if(!crab)m.rod(d*.039,.081,.167,d*.114,.197,.552,.011,fin,5);
    }
  }
}
export function catchModel(m,id,t=0,lod=false) {
  const key=code(id);
  if(Object.hasOwn(marine,key))surface(m,finish.wet,()=>seaLife(m,key,t,lod));
  else surface(m,finish.scale,()=>swimmers(m,Object.hasOwn(fish,key)?key:'sardine',t,lod));
}
