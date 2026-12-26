import {GLYPH_KINDS} from '../../data/enchanting.js';
import {pigment,sides,tau,shade,gold,brass,pearl,ink,slate,teak,
  bead,badge,stroke,loop} from './materials.js';

// A crest is modelled in relief with its own silhouette. Marks are shared
// across a family's runes, socketed gems, loose glyphs and corded charms.
export function crest(m,kind,c,b){
  const point=([x,y])=>[x,y,0];
  const line=(p,r=.023,col=c)=>stroke(m,p.map(point),r,col,6,true);
  const shape=(p,col=c,x=0,y=0)=>{
    for(let i=0;i<p.length;i++)m.tri(point(p[i]),point(p[(i+1)%p.length]),[x,y,.042],shade(col,.841+.096*(i%4)));
  };
  const drop=(y,w,h,col)=>m.lathe([[y-h*.48,0,0,col],[y-h*.393,w*.34,w*.346,col],
    [y-h*.14,w*.477,w*.379,col],[y+h*.078,w*.348,w*.299,col],[y+h*.551,.002,.002,col]],9,true);
  switch(kind){
    case 'ember':
      shape([[-.041,.26],[-.145,.079],[-.167,.134],[-.194,-.083],[-.121,-.189],
        [0,-.226],[.117,-.191],[.213,-.071],[.136,.156],[.084,.043]],c,0,-.071);
      m.group(0,-.063,.043,0,()=>drop(0,.201,.284,0xffde48));
      break;
    case 'frost':
      for(let j=0;j<6;j++)m.group(0,0,0,0,()=>{
        line([[0,0],[0,.245]],.02);
        line([[-.067,.179],[0,.136],[.067,.179]],.014);
      },1,0,j*tau/6);
      bead(m,0,0,.029,.061,pearl);
      break;
    case 'storm':
      shape([[.084,.263],[-.181,-.01],[-.034,-.024],[-.098,-.256],[.167,.058],[.023,.064]],c);
      line([[.192,.093],[.059,.117],[.126,.211]],.012,pearl);
      break;
    case 'ward':
      shape([[0,.236],[.191,.156],[.161,-.092],[0,-.239],[-.161,-.092],[-.191,.156]]);
      m.group(0,0,.054,0,()=>{
        line([[0,.155],[0,-.14]],.027,pearl);
        line([[-.092,.034],[.092,.034]],.027,pearl);
      });
      break;
    case 'thorns':
      loop(m,0,0,0,.151,.151,.035,c,14);
      for(let i=0;i<7;i++)m.group(0,0,0,0,()=>{
        m.tri([-.057,.144,0],[.049,.149,.016],[.121,.244,0],b);
      },1,0,i*tau/7);
      break;
    case 'renewal':
      for(const d of sides)m.group(0,-.069,0,0,()=>{
        m.ellipsoid(0,.166,0,.069,.136,.039,d>0?c:shade(c,.81),7,5);
        m.rod(0,.074,.021,0,.224,.037,.01,pearl,5);
      },1,0,d*.783);
      line([[0,.024],[0,-.206]],.019,c);
      for(const d of sides)line([[0,-.144],[.104*d,-.087]],.015,c);
      break;
    case 'leech':
      drop(.012,.319,.456,c);
      m.group(0,0,.121,0,()=>line([[-.08,.024],[-.077,-.059],[-.039,-.097]],.017,pearl));
      break;
    case 'precision':
      for(const r of [.094,.171])loop(m,0,0,0,r,r,.016,c,16);
      for(let j=0;j<4;j++)m.group(0,0,.026,0,()=>line([[0,.118],[0,.249]],.021,b),1,0,j*1.571);
      bead(m,0,0,.013,.042,c);
      break;
    case 'sunder':
      for(const d of sides)m.group(.033*d,.008,0,0,()=>{
        shape([[0,.183],[.174*d,.125],[.154*d,-.076],[.007*d,-.195],[.034*d,-.027],[-.036*d,.019]],c,.067*d,0);
      },1,0,-d*.166);
      break;
    case 'gale':case 'echo':
      if(kind==='echo'){
        bead(m,-.141,0,.014,.062,c);
        for(let j=0;j<3;j++){
          const x=.098*j-.066,h=.099+j*.061;
          m.curve([[x,-h,0,.022,c],[x+.026,-h*.7,0,.026],[x+.066,0,0,.027],[x+.026,h*.7,0,.022],[x,h,0,.016]]);
        }
      }else{
        for(let j=0;j<3;j++)m.group(0,.112*(j-1),0,0,()=>{
          const d=j===1?-.764:1;
          m.curve([[-.216*d,0,0,.014,c],[.021*d,.049,0,.029],[.142*d,.008,0,.024],[.191*d,.047,0,.021],[.168*d,.094,0,.011]]);
        });
      }
      break;
    case 'bulwark':
      m.block(0,-.067,0,.382,.253,.062,c,.016);
      for(let i=-1;i<=1;i++)m.block(i*.146,.099,0,.099,.142,.066,c,.011);
      m.box(0,-.123,.037,.092,.158,.016,b);
      for(const d of sides)m.box(.121*d,-.014,.037,.039,.064,.021,b);
      break;
    case 'tide':
      for(let j=-1;j<=1;j++){
        const y=j*.103-.027;
        m.curve([[-.218,y,0,.017,c],[-.159,y+.06,0,.026],[.021,y-.017,0,.031],
          [.106,y+.052,0,.027],[.217,y+.003,0,.011]]);
      }
      bead(m,.154,.177,0,.034,b);
      break;
    case 'swiftfoot':
      m.group(-.04,-.111,0,0,()=>{
        for(let j=0;j<3;j++){
          const x=-.171+.02*j,y=.058+.113*j;
          m.tri([-.016,.045,0],[x,y,.019],[x+.081,y+.095,0],c);
          m.rod(x,y,0,.032,.007,0,.019,c,5);
        }
        line([[.094,.145],[.067,-.009],[.203,-.025],[.237,-.071],[.017,-.071],[.017,.031]],.033,b);
      });
      break;
    case 'venom':
      for(const d of sides)line([[-.168,.138*d],[.169,-.144*d]],.025,c);
      m.ellipsoid(0,.056,.032,.156,.139,.052,b,9,5);
      m.block(0,-.069,.029,.172,.107,.073,b,.015);
      for(const d of sides)bead(m,d*.066,.041,.076,.042,ink);
      break;
    case 'riposte':
      for(const d of sides)m.group(0,0,.017*d,0,()=>{
        m.rod(0,-.237,0,0,.161,0,.024,c,6);
        m.rod(-.064,-.134,0,.064,-.134,0,.021,b,5);
        m.tri([-.044,.109,0],[.044,.109,0],[0,.269,0],c);
      },1,0,.711*d);
      break;
    case 'quake':
      shape([[-.214,-.071],[-.118,.152],[.02,.197],[.211,-.066],[.161,-.187],[-.144,-.183]]);
      m.group(0,0,.041,0,()=>line([[.011,.157],[-.057,.033],[.052,-.032],[0,-.18]],.027,b));
      for(const d of sides)m.ellipsoid(.166*d,.173,0,.042,.044,.031,c,6,4);
      break;
  }
}
function faceted(m,edges,colour,depth){
  m.rod(0,0,-depth,0,0,depth,.353,shade(colour,.694),edges);
  m.rod(0,0,depth-.024,0,0,depth+.024,.322,colour,edges);
  m.rod(0,0,depth+.021,0,0,depth+.043,.292,shade(colour,.559),edges);
  m.rod(0,0,depth+.039,0,0,depth+.045,.262,ink,edges);
}
const metal=[0x9d6836,0xe19a5b,0xacbdd7,0x54c0d2,0xf1ac24,0xd578f5,0xffdc6a];
export function seal(m,g,t=.26){
  const def=GLYPH_KINDS[g.kind];
  const c=pigment(def.color),light=pigment(def.hi);
  const n=g.t||g.tier;
  const charm=!!g.grade,edge=metal[n-1],power=g.e||0;
  const sidesN=def.side==='offence'?6:8;
  m.group(0,charm?.531:.437,0,0,()=>{
    if(charm) {
      loop(m,0,.372,-.033,.114,.147,.027,brass);
      for(const d of sides)stroke(m,[[d*.144,.337,-.061],[d*.096,.492,-.039],[0,.391,.022]],.025,c,5);
      for(let j=-2;j<=2;j++){
        const x=.021*j+.056*Math.sin(t*3.571)*Math.sin(j*.412+1.23);
        m.sweep([[.021*j,-.26,0,.019,teak],[.018*j,-.372,.061,.021,c],
          [x,-.474+.011*Math.cos(j),.09,.026],[x+.032*j,-.573+.021*Math.abs(j),.097,.019,light]]);
      }
      bead(m,0,-.347,.038,.062,gold);
    }
    faceted(m,charm?12:sidesN,edge,.084);
    m.group(0,0,.142,0,()=>crest(m,g.kind,c,light),.947);
    m.group(0,0,-.096,Math.PI,()=>{
      badge(m,0,0,0,.237,shade(c,.838),sidesN);
      m.ellipsoid(0,0,.021,.078,.086,.041,light,7,4);
    });
    for(let j=0;j<n;j++){
      const a=(j-(n-1)*.5)*.401;
      m.group(0,0,0,0,()=>{
        m.ellipsoid(0,.306,.132,.028,.03,.026,light,6,3);
        if(n>=5)m.tri([-.039,.313,.082],[.039,.313,.082],[0,.404,.051],j%2?c:edge);
      },1,0,a);
    }
    if(n>2)for(const d of sides)m.group(0,0,0,0,()=>{
      m.tri([0,.237,0],[-.086,.309,.046],[0,.429,0],edge);
      m.tri([.086,.309,.046],[0,.237,0],[0,.429,0],c);
      bead(m,0,.346,.049,.032,pearl);
    },1,0,d*1.793);
    if(n>=6)loop(m,0,0,-.021,.386,.386,.016,n===7?gold:light,24);
    for(let j=0;j<power;j++)badge(m,(j-(power-1)*.5)*.087,-.281,.146,.047,pearl);
  },charm?.841:1);
}
const runeKinds={
  nature:'renewal',air:'gale',water:'tide',earth:'quake',fire:'ember',mind:'echo',chaos:'storm',death:'venom',blood:'leech',
};
export function rune(m,id){
  const kind=runeKinds[id.split('_')[0]]||'precision';
  const def=GLYPH_KINDS[kind],c=pigment(def.color);
  m.group(0,.377,0,-.041,()=>{
    m.ellipsoid(0,0,0,.394,.337,.149,slate,8,5);
    m.rod(0,0,.085,0,0,.124,.296,ink,8);
    m.group(0,0,.144,0,()=>crest(m,kind,c,pigment(def.hi)));
    m.group(0,0,-.14,3.142,()=>badge(m,0,0,0,.133,c));
  },1,-.126);
}
