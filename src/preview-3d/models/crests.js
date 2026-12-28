import {badge,bead,gold,brass,gleam,steel,ink,silver,pearl,sides,stroke} from './figure.js';
import {sheet,piping,tint} from '../modelling.js';
import {surface,finish} from '../surfaces.js';

export { faceGuard as visor } from './armourDetail.js';
export function crest(m,id) {
  if(id==='lancer') {
    m.frustum(0,1.615,0,.11,.078,.104,steel,12);
    m.frustum(0,1.66,0,.087,.102,.049,silver,12);
    // Soft, overlapping locks bend forward before trailing over the nape.
    for(let j=-3;j<=3;j++) {
      const x=j*.043, high=1.948-.011*j*j, end=.363+x;
      const c=[0x1640ac,0x285bdb,0x3683f5,0x2657cf,0x174bbc,0x1a42ad,0x162c80][j+3];
      m.curve([[x*.35,1.647,0,.032,0x142762],[x,1.785,.047,.063,c],
        [x+.043,high-.027,.023,.063,c],[x+.154,high,-.085,.072,c],
        [x+.238,high-.066,-.173,.06,c],[end-.035,1.775-.011*j*j,-.232,.047,0x143687],
        [end+.042,1.752-.009*j*j,-.271,.001]],8);
    }
    m.curve([[-.088,1.742,.099,.001,0x8bcffa],[-.077,1.851,.104,.015,0x8bcffa],
      [-.035,1.909,.076,.011,0x66a9fa],[.052,1.958,.015,.001]],6);
    return;
  }
  // The transverse horsehair fans out from a continuous bronze comb.
  const point=(j,r,z)=>[r*Math.sin(j*.109),1.449+r*Math.cos(j*.109),z];
  for(let j=-7;j<7;j++){
    for(const d of sides){
      m.quad(point(j,.132,d*.058),point(j+1,.132,d*.058),
        point(j+1,.227,d*.066),point(j,.227,d*.066),d>0?gold:brass);
      m.rod(...point(j,.222,d*.065),...point(j+1,.222,d*.065),.019,gleam,6);
    }
  }
  for(let j=-7;j<=7;j++){
    const c=j%2?0xd80e27:0xef243c;
    m.sweep([[...point(j,.176,0),.042,0x95142d],[...point(j,.286,.005),.056,c],
      [...point(j,.397,-.003),.065,c],[...point(j,.458,-.025),.057,j%2?0xff4645:0xf02a35],
      [...point(j,.487,-.031),.032,0xff7951],[...point(j,.493,-.033),0]],8,true);
  }
  m.block(0,1.577,.199,.078,.181,.113,brass,.014);
  m.block(0,1.581,.243,.063,.166,.044,gold,.009);
}

export function ridge(m,id) {
  const maroon=id==='halberdier',dark=maroon?0x62162c:0x2c364e;
  const rim=maroon?0xe7a354:silver,mid=maroon?0xb5374d:0x69799a;
  const line=[[1.273,.378,.061],[1.316,.386,.135],[1.504,.299,.13],
    [1.622,.186,.108],[1.653,.011,.08],[1.584,-.18,.063],[1.4,-.323,.041]];
  for(const d of sides)for(let j=1;j<line.length;j++){
    const at=(i,w)=>{
      const [y,z,r]=line[i];
      return [r*w*d,y-.025*w,z-.044*w];
    };
    for(const [l,r,c] of [[0,.17,rim],[.17,.78,mid],[.78,1,dark]])
      m.quad(at(j-1,l),at(j-1,r),at(j,r),at(j,l),c);
  }
  if(maroon)for(const d of sides)bead(m,d*.379,1.291,.156,.051,gold);
}
export function headband(m,id) {
  const corsair=id==='corsair',paladin=id==='paladin',warm=id==='berserker';
  if(warm){
    stroke(m,[[0,1.299,.378],[0,1.476,.293],[0,1.591,.139],[0,1.603,-.021]],.041,brass,7);
    for(const d of sides)stroke(m,[[.036*d,1.309,.383],[.034*d,1.488,.304],[.021*d,1.583,.169]],.009,gold,6);
    for(const [y,z] of [[1.383,.381],[1.514,.309]])bead(m,0,y,z,.027,gleam);
  }
  if(paladin) {
    m.group(0,1.371,.358,0,()=>{
      m.block(0,0,0,.144,.144,.034,brass,.015);
      m.block(0,0,.013,.12,.12,.032,gold,.014);
      const q=i=>[.057*Math.sin(i*1.571+.785),.057*Math.cos(i*1.571+.785),.036];
      for(let i=0;i<4;i++)m.tri(q(i),q(i+1),[0,0,.068],i===3?pearl:i===0?gleam:i===1?0xffaa21:0xffdd62);
    },1,0,Math.PI*.25);
  }
  if(corsair) {
    for(let j=-1;j<=2;j++){
      const s=j*.026;
      m.curve([[.298,1.446,.054,.018,0x075665],[.332,1.612+s,.043,.043,j%2?0x0eafb3:0x6defd4],
        [.463,1.72+s,.015,.055,0x119ea7],[.613,1.711+s,0,.036,0x037689],[.712,1.633+s,-.014,.003]],8);
    }
    m.rod(.3,1.468,.084,.408,1.682,.061,.01,gleam,6);
  }
}

// A soft brim curled up opposite the fall of the hat. A thin strip of
// satin follows the roll instead of being painted onto the crown.
export function enchanted(m,witch,main,dark) {
  const d=witch?-1:1;
  const brim=(i,j)=>{
    const a=i*Math.PI/18;
    const [w,z,y]=[[.308,.297,-.033],[.536,.484,-.021],[.557,.491,-.005],
      [.549,.486,.009],[.501,.462,.019],[.32,.319,.056]][j];
    const outside=j&&j<5?1:.15;
    return [w*Math.sin(a),y+outside*((witch?.102:.074)*Math.max(0,Math.sin(a)*d)**4+
      .034*Math.sin(a*2+.29)-.031*Math.cos(a)),z*Math.cos(a)];
  };
  for(let i=-18;i<18;i++)for(let j=0;j<5;j++)
    m.quad(brim(i,j),brim(i+1,j),brim(i+1,j+1),brim(i,j+1),[dark,brass,gold,dark,main][j]);
  m.lathe([[.022,.368,.346,dark],[.047,.372,.349,brass],[.058,.369,.344,gold],
    [.108,.348,.322,gleam],[.12,.343,.319,dark],[.142,.325,.309,main],
    [.248,.251,.232,main,-.013,0,.021*d],[.349,.176,.165,main,-.018,0,.089*d],
    [.407,.101,.11,main,-.026,0,.144*d],[.423,.042,.051,main,-.026,0,.207*d],
    [.427,0,0,main,-.026,0,.209*d]],24,true);
  m.curve([[.094*d,.291,-.036,.115,main],[.21*d,.345,-.029,.089,main],
    [.338*d,.292,-.01,.061,main],[.424*d,.18,.038,.031,dark],[.449*d,.131,.077,.012]],12);
  if(!m.coarse){
    // Uneven pleats radiate away from the hat band. Separate the rim
    // from the cone so a tilted hat still has a thin, flexible edge.
    surface(m,finish.cloth,()=>{
      const crown=(u,v)=>{
        const a=u*2*Math.PI;
        const fold=.017*(Math.cos(7*a-v*1.93)+.35*Math.sin(13*a+v*1.44));
        const gather=Math.sin((.052+v*.921)*Math.PI);
        const r=(fold+.014)*gather;
        return [(.349-.218*v+r)*Math.sin(a)+.122*d*v*v,.12+.261*v+.137*fold,
          (.323-.193*v+r)*Math.cos(a)-.024*v];
      };
      sheet(m,crown,48,7,(u,v)=>tint(main,.905+.099*Math.sin(u*44-v*1.93)));
      for(const offset of [.06,.418,.635,.884]){
        const seam=t=>crown(offset+d*t*.037,t);
        piping(m,seam,10,.0046,dark,5);
        for(let j=0;j<5;j++)m.rod(...seam(j*.168+.04),...seam(j*.168+.13),.0052,0xb69872,5);
      }
    });
    surface(m,finish.metal,()=>{
      for(let j=0;j<12;j++){
        const a=j*2*Math.PI/12;
        m.group(.365*Math.sin(a),.083,.344*Math.cos(a),a,()=>{
          const r=j%3===0?.034:.017;
          badge(m,0,0,.001,r,dark,4);
          bead(m,0,0,.004,j%3===0?.016:.008,j%3===0?0x42ebe4:gleam);
        },1,-.346);
      }
      for(const q of [.021,.048]){
        const rim=t=>{
          const a=brim(t*36,4),b=brim(t*36,5);
          return a.map((x,i)=>x*(1-q)+q*b[i]+(i===1?.003:0));
        };
        piping(m,rim,48,.0041,q<.04?gleam:brass,5);
      }
    });
  }
  // The two shapes use different seams, following the direction of the fold.
  m.curve([[-.218*d,.132,.236,.004,dark],[-.165*d,.202,.213,.011,dark],
    [-.076*d,.332,.139,.01,dark],[.013*d,.383,.103,.003,dark]],5);
  const location=witch?[-.081,.241,.237]:[.459,.153,.115];
  m.group(...location,0,()=>{
    badge(m,0,0,0,.134,brass,5);
    badge(m,0,.006,.012,.116,gold,5);
    bead(m,0,.005,.055,.027,gleam);
  },witch?.72:1.026);
  if(!witch) {
    m.rod(.42,.174,.036,.458,.15,.114,.016,gold);
    badge(m,-.123,.162,.28,.04,gold,5);
    badge(m,.067,.221,.246,.029,gold,4);
  }else{
    m.rod(-.446,.144,.074,-.439,.082,.092,.011,gold,6);
    bead(m,-.439,.079,.092,.029,gleam);
    badge(m,.106,.182,.287,.03,gold);
  }
  for(const s of sides) {
    const line=[];
    for(let i=0;i<12;i++)line.push(brim(s*(i+2),3));
    stroke(m,line,.005,gold,5);
  }
}
