import { dark, pearl, gold, shade, sides } from './shapes.js';
import {vane,vaneTip} from './vanes.js';

// Colour at wing root, leading edge, spot and lower wing. The smaller
// trailing wing can look quite different, especially on a birdwing.
const wings={
  atlas_moth:[0xbf3915,0x752618,0xffdd97,0xec772e],
  common_birdwing:[0x322438,0x23182b,0xffefb4,0xfdb824],
  cloudspinner:[0x46aecd,0x0f407a,0xf4f7f5,0x1285bd],
  transit_lantern_moth:[0xffb335,0x9a411c,0xffffc2,0xf4742d],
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
  transit_lantern_moth:[.938,[-.09,-.56,-.69,-.84,-.591,-.387,-.091,.17],[.111,.65,1.01,1.095,1.287,1.432,1.116,.19]],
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
// Hindwing cuts start at the thorax and end at the tornus. In paired
// silhouettes it is often the scallop, fan or streamer here that
// distinguishes a species even while the upper wings are closed.
const hem={
  atlas_moth:           [1.057,[-.14,-.91,-1.15,-1.14,-1.41,-.74,-.61,-.12],[.11,.47,.83,.966,.82,.939,.71,-.071]],
  common_birdwing:      [.947,[-.12,-.654,-1.14,-1.05,-1.26,-.72,-.65,-.18],[.13,.51,.92,1.08,.98,.71,.41,-.16]],
  transit_lantern_moth: [.773,[-.14,-.692,-1.26,-1.19,-1.14,-1.32,-.72,-.47],[.11,.46,.64,.736,.825,.799,.51,-.393]],
  needlewing_moth:      [1.361,[-.11,-.54,-.627,-.61,-.603,-.52,-.432,-.371],[.11,.34,.503,.58,.512,.394,.017,-.318]],
  pineveil_moth:        [1.122,[-.12,-.54,-1.33,-.74,-1.389,-.651,-.98,-.23],[.14,.54,.75,.845,.739,.79,.481,-.206]],
  kaya_moth:            [.879,[-.11,-.68,-1.073,-1.53,-1.62,-1.236,-.88,-.48],[.13,.52,.942,1.14,1.04,.89,.512,-.43]],
  ribbon_silk_moth:     [.991,[-.11,-.49,-1.12,-1.093,-1.269,-.65,-.58,-.166],[.12,.57,.786,.91,.75,.81,.541,-.117]],
  domelight_moth:       [.876,[-.11,-.593,-1.21,-1.39,-1.42,-1.12,-.632,-.124],[.131,.61,.937,1.17,1.09,.83,.557,-.05]],
  silverscript_moth:    [1.11,[-.14,-.491,-.95,-.71,-1.073,-.541,-.79,-.243],[.14,.51,.822,.92,1.23,.867,.561,-.196]],
  emberdust_moth:       [1.193,[-.09,-.91,-.76,-1.59,-.67,-.33,.12,.77],[.12,.54,.716,.862,1.117,1.18,1.098,.811]],
  cloudspinner:         [1.086,[-.12,-.893,-1.05,-.396,-1.14,-.517,-.54,.479],[.128,.39,.671,.87,.82,1.108,.737,.55]],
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
  const {reach=1,fan=1,rays=3,habitat,stage}=p.form||{};
  const ore=id==='id_ore_butterfly';
  const [l,bottom,top]=ore&&j<0?
    [1.105,[-.1,-.46,-1.36,-1.83,-1.11,-1.46,-.61,-.31],[.11,.36,.64,.769,.714,.661,.471,-.22]]:
    j<0&&hem[id]?hem[id]:cuts[id]||cuts.common_birdwing;
  const old=stage==='elder',high=stage==='ancient';
  const twin=habitat&&j<0&&id!=='id_ore_butterfly';
  const long=r*l*(.916+.104*reach)*(j<0?(old?1.169:high?.837:habitat?1.123:1):high?1.12:old?.924:1);
  const chord=h*(j<0&&!fast?1.07:1)*(.645+.355*fan)*(old?1.209:high?.894:habitat?1.066:1);
  const rows=bottom.map((y,i)=>{
    const u=i/7,camber=-.039*u*u+.021*Math.sin(u*3.14);
    const tip=(habitat==='dusky'?.39*u**4:habitat==='russet'?-.18*u*u:0)
      +(j<0?(high?-.837:twin?-.602:old?.413:0):(high?.442:old?-.419:habitat?.27:0))*u*u;
    const along=d*(long*1.863*u-r*.81);
    const station=t=>[along,chord*t,camber+.016*t*u];
    const trailing=j<0&&!fast?y-.41*Math.sin(u*Math.PI)-.364*u: y;
    const scallop=i&&i<7?(high||habitat?.21:.087)*Math.cos(u*(2+rays)*3.141):0;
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
  if(id==='scarlet_darter'&&habitat){
    // The opaque pterostigma stays at the leading edge even in a bank.
    const path=[.503,.713,.896].map((u,l)=>[...at(u,.793,.003),[.004,.017,.008][l],dark]);
    m.sweep(path,6,true);
    m.sweep(path.map(([x,y,z,r])=>[x,y-.005,z+.005,r*.747,spot]),6,true);
    for(let j=0;j<2;j++)m.sweep([.05,.23,.42,.629,.812,.96].map(t=>[
      ...at(.379+.128*j+.037*Math.sin(t*Math.PI),t,.002),.009,dark]),5);
  }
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
  if(twin||high&&j<0||old&&j<0){
    const n=high&&habitat?3:high?2:old?3:1;
    for(let i=0;i<n;i++){
      const u=.293+i*.187;
      const start=at(u,.066),[x,y,z]=start;
      const end=(fast?.113:old?.21:.284)*(i%2?.726:1)*(habitat?1.103:1);
      const s=(.082+i*.034)*d;
      vaneTip(m,start,[x+s*.784,y-.481*end,z+.021],[x+s,y-end,z+.041],
        [d*(high?.033:.041),.016,.01],i%2?edge:c,spot);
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
    const curl=[];
    for(let i=0;i<=10;i++){
      const u=i/10;
      const v=Math.sin(u*5.51+.47*p.t),r=.011+.037*Math.sin(Math.PI*u);
      const dx=.162*u+.089*v*u;
      const h=y-end*reach*u*(id==='ribbon_silk_moth'?1.362:1);
      const w=z+.074*u*Math.sin(5.1*u+2*p.t);
      curl.push([[x+(dx-r)*d,h-.011,w],[x+(dx+r)*d,h+.011,w]]);
    }
    vane(m,curl,c,edge,{camber:.014,vein:spot});
  }
}
export function tuft(m,p,d) {
  const id=p.form?.stock||p.key;
  const red=id==='common_birdwing',tall=id==='needlewing_moth'||id==='atlas_moth';
  const c=red?dark:id==='kaya_moth'?0x9ea639:id==='domelight_moth'?0x64bdd7:gold;
  const s=tall?.157:red?.124:.102;
  const a=[d*.047,.123,.152],b=[d*.067,.221,.23],tip=[d*s,.31,.276];
  m.curve([[...a,.013,c],[...b,.011,c],[...tip,.009,c],[d*(s+.03),.342,.284,.006,c],
    [d*(s+.054),.324,.293,.005,c],[d*(s+.041),.304,.287,.002,pearl]],6);
  if(red)return;
  for(let i=0;i<6;i++){
    const f=i/6,x=b[0]+d*(s-.067)*f,y=.221+.089*f,z=.23+.046*f;
    m.sweep([[x,y,z,.008,c],[x+.036*d,y+.021,z+.006,.012,shade(c,1.221)],
      [x+(tall?.096:.066)*d,y+.02,z+.016,.002,c]],5);
  }
}
