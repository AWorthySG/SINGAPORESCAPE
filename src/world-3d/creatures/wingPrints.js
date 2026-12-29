import { dark, pearl, gold, shade, sides } from './shapes.js';
import {vane,vaneTip} from './vanes.js';

// Colour at wing root, leading edge, spot and lower wing. The smaller
// trailing wing can look quite different, especially on a birdwing.
const wings={
  atlas_moth:[0xbf3915,0x752618,0xffdd97,0xec772e],
  common_birdwing:[0x322438,0x23182b,0xffefb4,0xfdb824],
  lantern_moth:[0xffb335,0x9a411c,0xffffc2,0xf4742d],
  scarlet_darter:[0xc07978,0x8c4152,0xffbf67,0x8587b2],
  emberwing_darter:[0xeb5126,0x992914,0xffd86b,0xff8829],
  wild_hornet:[0xc6ade5,0x654765,0xffebba,0x9c81cc],
  needlewing_moth:[0x688c4c,0x294426,0xe7bb58,0xc58638],
  pineveil_moth:[0x65ad47,0x20574b,0xf3d041,0x81b631],
  wildform_pineveil_moth:[0x80c9de,0x315282,0xffc951,0x5ca4d6],
  kaya_moth:[0xc9d577,0x817c32,0xfff4c4,0xa5b947],
  ribbon_silk_moth:[0xffadc2,0xbe506c,0xffeee0,0xeb6e9f],
  domelight_moth:[0xd5d1ee,0x719ccc,0xfffbdb,0xbce5f7],
  emberdust_moth:[0xb33928,0x5b2336,0xffb623,0x742a31],
  silverscript_moth:[0x995fd4,0x593389,0xffedeb,0xb88dea],
  id_ore_butterfly:[0x3278bd,0x152343,0xff841a,0x2cbfde],
};
// Span, trailing offset and leading offset at the wing stations. The
// outline belongs to the individual species even at crowd distance.
const cuts={
  atlas_moth:[1.13,[-.08,-.53,-.75,-.73,-.57,-.15,.42,.38],[.13,.51,.78,.99,1.13,1.12,.92,.4]],
  id_ore_butterfly:[1.27,[-.11,-.47,-.58,-.79,-.63,-.49,-.18,.814],[.11,.44,.84,1.076,1.406,1.227,1.368,.909]],
  common_birdwing:[1.16,[-.09,-.42,-.63,-.66,-.66,-.49,.03,.58],[.1,.42,.79,1.07,1.24,1.25,1.12,.6]],
  needlewing_moth:[1.14,[-.05,-.27,-.57,-.61,-.55,-.48,-.27,-.17],[.07,.48,.72,.77,.7,.54,.28,-.16]],
  pineveil_moth:[.98,[-.09,-.5,-.79,-.85,-.81,-.89,-.48,-.05],[.12,.57,.97,1.08,1.03,1.09,.71,-.02]],
  kaya_moth:[1.01,[-.13,-.46,-.78,-.94,-.99,-.94,-.64,-.28],[.16,.56,.81,.97,.92,.75,.43,-.23]],
  ribbon_silk_moth:[1.03,[-.11,-.47,-.69,-.88,-.86,-.71,-.31,.35],[.15,.56,.85,1.12,1.16,1,.99,.38]],
  domelight_moth:[.91,[-.13,-.47,-.78,-.94,-.88,-.73,-.4,.26],[.15,.67,1.08,1.34,1.32,1.19,.91,.29]],
  silverscript_moth:[1.18,[-.13,-.41,-.72,-.74,-.91,-.45,-.05,.6],[.16,.67,.92,.9,1.27,1.08,1.04,.62]],
  emberdust_moth:[1.14,[-.11,-.52,-.73,-.62,-.95,-.51,.11,1.14],[.12,.63,.89,1.06,1.28,1.49,1.58,1.17]],
  cloudspinner:[1.07,[-.11,-.54,-.76,-.81,-.94,-.71,.01,.59],[.1,.43,.84,1.11,1.14,1.05,.94,.6]],
  scarlet_darter:[1.18,[-.07,-.57,-.76,-.81,-.75,-.72,-.55,-.04],[.12,.43,.67,.82,.91,.85,.61,.02]],
  emberwing_darter:[1.12,[-.14,-.71,-.99,-1.04,-.97,-.81,-.48,.28],[.13,.64,.89,.99,1.12,1,.86,.3]],
  wild_hornet:[1.03,[-.08,-.48,-.63,-.72,-.85,-.8,-.68,-.22],[.12,.41,.6,.79,.82,.71,.39,-.19]],
};
function spotOn(m,at,u,v,w,h,c,border){
  const centre=at(u,v,.008);
  const pale=m.paint?.(c)?.mid??c,edge=m.paint?.(border)?.mid??border;
  let prev;
  for(let i=0;i<=12;i++){
    const a=i*Math.PI/6;
    const rim=at(u+w*Math.sin(a),v+h*Math.cos(a),.005);
    if(prev){
      m.vertex(...centre,0,.1,1,pale);
      m.vertex(...prev,0,0,1,edge);m.vertex(...rim,0,.1,1,edge);
    }
    prev=rim;
  }
}
export function wingPrint(m,p,d,j,r,h,fast) {
  const id=p.form?.stock||p.key,{art}=p;
  const [fore,edge,spot,hind]=wings[art]||wings[id]||wings[p.key]||[p.c,shade(p.c,.576),pearl,p.k];
  const c=j>0?fore:hind;
  const {reach=1,fan=1,rays=3,habitat}=p.form||{};
  const ore=id==='id_ore_butterfly';
  const [l,bottom,top]=ore&&j<0?
    [1.105,[-.1,-.46,-1.36,-1.83,-1.11,-1.46,-.61,-.31],[.11,.36,.64,.769,.714,.661,.471,-.22]]:
    cuts[id]||cuts.common_birdwing;
  const long=r*l*(.916+.104*reach);
  const chord=h*(j<0&&!fast?1.07:1)*(.645+.355*fan);
  const rows=bottom.map((y,i)=>{
    const u=i/7,camber=-.039*u*u+.021*Math.sin(u*3.14);
    const tip=habitat==='dusky'?.39*u**4:habitat==='russet'?-.18*u*u:0;
    const along=d*(long*1.863*u-r*.81);
    const station=t=>[along,chord*t,camber+.016*t*u];
    const trailing=j<0&&!fast?y-.41*Math.sin(u*Math.PI)-.364*u: y;
    const scallop=i&&i<7?.087*Math.cos(u*(2+rays)*3.141):0;
    return [station(trailing+tip+scallop),station((j<0&&!fast?top[i]-.31*u:top[i])+tip)];
  });
  // Soften the trailing lobes while retaining the notches of an Atlas
  // or a swallowtail. The tips stay at the original landmarks.
  const outline=[rows[0]];
  for(let i=1;i<rows.length-1;i++){
    const blend=(a,b,t)=>a.map((p,k)=>p.map((v,j)=>v+(b[k][j]-v)*t));
    const q=/ore_butterfly|emberdust|silverscript|cloudspinner/.test(id)?.079:.272;
    outline.push(blend(rows[i],rows[i-1],q),blend(rows[i],rows[i+1],q));
  }
  outline.push(rows.at(-1));
  const at=vane(m,m.coarse?rows:outline,c,edge,{camber:fast?.012:.023,band:fast?.055:.109,vein:shade(c,1.37)});
  if(ore){
    for(let i=0;i<3;i++){
      const u=.476+.154*i,v=j<0?.231:.737;
      const [x,y,z]=at(u,v,.019);
      const r=.037-.003*i;
      m.group(x,y,z,0,()=>{
        m.lathe([[-r*.61,0,0,gold],[0,r*1.23,r*1.23,0xff9c10],[.009,r*.897,r*.897,0xbb2722],
          [.043,r*.501,r*.501,0xee3e18],[.047,0,0,pearl]],6,false);
      },1,1.57);
    }
    if(j<0){
      const [x,y,z]=at(.405,.063);
      vaneTip(m,[x,y+.048,z],[x+.016*d,y-.069,z],[x-.029*d,y-.177,z+.012],[d*.043,0,.011],edge,spot);
    }
  }
  if(m.coarse===2)return;
  const count=m.coarse?2:Math.min(6,rays+1);
  for(let i=0;i<count;i++){
    const a=i/(count-1);
    m.sweep([[...at(.04,.64,.005),.005,edge],[...at(.39,.32+.46*a,.005),.005,shade(c,.77)],
      [...at(.64,.12+.72*a,.005),.003],[...at(.74+.179*a,.075+.8*a,.006),.001,spot]],4);
  }
  if(fast){
    m.curve([[...at(.66,.894,.004),.002,edge],[...at(.783,.87,.005),.012],[...at(.88,.85,.004),.003]],5);
    return;
  }
  if(!m.coarse){
    for(let i=0;i<4;i++){
      const v=.16+i*.206;
      spotOn(m,at,.735+.056*Math.sin(v*Math.PI),v,.048,.053,spot,shade(spot,.75));
    }
  }
  if(id==='common_birdwing'||id==='needlewing_moth'){
    for(let k=0;k<3;k++)spotOn(m,at,.469+.044*k,.22+.256*k,.125,.071,j<0?edge:spot,c);
  }else if(id==='atlas_moth'||id==='emberdust_moth'){
    spotOn(m,at,.481,.568,.163,.279,edge,edge);
    spotOn(m,at,.481,.568,.121,.213,pearl,spot);
    if(j>0)spotOn(m,at,.873,.67,.039,.12,0x22172a,spot);
  }else{
    m.curve([[...at(.276,.15,.007),.003,spot],[...at(.479,.27,.008),.011],
      [...at(.568,.54,.009),.008],[...at(.523,.871,.005),.004]],5);
    if(j<0||id==='domelight_moth')spotOn(m,at,.416,.613,.086,.164,spot,edge);
  }
  if(j<0&&/ribbon|emberdust|silverscript/.test(id)){
    const start=at(.62,.07),end=id==='ribbon_silk_moth'?.278:id==='silverscript_moth'?.207:.142;
    const [x,y,z]=start;
    vaneTip(m,start,[x+.129*d,y-end*.43,z-.018],[x+.109*d,y-end*reach,z+.066],
      [.039*d,.022,0],c,edge);
  }
}
export function tuft(m,p,d) {
  const red=p.key==='common_birdwing';
  const c=red?dark:p.key==='kaya_moth'?0x9ea639:p.key==='domelight_moth'?0x64bdd7:gold;
  m.curve([[d*.054,.184,.108,.018,c],[d*.082,.308,.068,.021],
    [d*.192,.403,.061,.018],[d*.205,.353,.088,.009]],7);
  if(red)return;
  for(let i=0;i<5;i++){
    const y=.283+.021*i,x=d*(.082+.021*i);
    m.curve([[x,y,.071,.009,c],[x+.031*d,y+.063,.064,.014,shade(c,1.329)],
      [x+.02*d,y+.083,.06,.002]],5);
  }
}
