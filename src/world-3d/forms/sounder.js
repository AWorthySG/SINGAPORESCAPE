import {sides,shade,pearl,gold} from '../creatures/shapes.js';
import {vaneTip} from '../creatures/vanes.js';
import {plate,marking} from '../creatures/contour.js';
import {finish,surface} from '../../preview-3d/surfaces.js';
import {undyed} from '../paint/palette.js';

const carriage={
  young:[.428,.141,1.084,-.076],wild:[.471,.174,1.049,.036],
  feral:[.416,.201,1.069,.115],elder:[.433,.191,1.062,-.161],
  dire:[.536,.186,1.096,.144],mythic:[.522,.147,.98,-.189],
  primordial:[.412,.202,1.151,-.041],eternal:[.581,.188,1.031,-.116],
  celestial:[.523,.162,.981,-.216],divine:[.548,.193,1.061,.006],
};
// Position of the ears, angle of the neck and stagger of the feet.
const local={
  young:[1.222,-.271,.107,-.066,.039],
  wild:[.863,-.076,-.212,.014,.127],
  feral:[.94,.47,-.083,.042,-.06],
  elder:[.951,-.264,.171,.073,-.089],
  dire:[.895,.023,-.097,-.054,.082],
  mythic:[.89,.248,.174,.128,-.096],
  celestial:[.84,-.321,-.269,.042,-.045],
  divine:[1.015,-.144,.212,.069,-.117],
  primordial:[.771,-.284,-.204,.056,.084],
  eternal:[.834,.261,.172,-.051,.057],
};
const field={
  young:[1.287,1.13,-.268,.179,-.088],
  wild:[1.267,.397,-.268,.035,.06],
  feral:[.953,-.269,.319,-.114,.092],
  elder:[1.261,.722,-.168,-.046,.034],
  dire:[.921,-.408,.278,.078,-.114],
  celestial:[1.244,.271,.226,-.082,.051],
  primordial:[1.026,.616,.281,-.129,-.096],
  eternal:[.923,.432,-.387,.147,-.111],
  mythic:[1.031,.167,-.207,-.088,-.069],
  divine:[1.178,-.234,.317,.122,.084],
};
export function carriageFor(p){
  const {stage,habitat}=p.form||{};
  const [height,stance,headSize,tilt]=carriage[stage]||[.486,.164,1,0];
  const [ear,fold,turn,lean,plant]=(habitat?field:local)[stage]||(habitat?[1.12,.344,.242,-.114,.03]:[]);
  return {ear,fold,turn,lean,plant,height:height+(habitat?.03:0),stance:stance+(habitat?.018:0),
    headSize,tilt:tilt-(habitat?.042:0),armour:stage==='primordial'||stage==='mythic'};
}
export function mantle(m,p,skin,c){
  const {stage,habitat}=p.form||{};
  const long=stage==='eternal',bright=stage==='celestial'||stage==='divine';
  const ancient=stage==='primordial',brush=stage==='elder'||stage==='wild',young=stage==='young';
  const rose=stage==='mythic',anger=stage==='feral'||stage==='dire';
  if(stage==='wild'&&habitat){
    // A stiff brush of black guard hairs stands up between the ears.
    // The shorter bristles along the spine still move with the flank.
    const set=.027*Math.sin(p.time*6.1);
    for(let i=0;i<7;i++){
      const z=.237-.094*i;
      const [x,y]=skin(z,0);
      const high=.301-.026*i+.037*(i%2),dark=shade(c,.464);
      const tip=shade(c,1.536);
      for(const d of sides){
        const dx=d*(.122-.013*i),f=d*.028+set;
        m.sweep([[x,y-.076,z,.068,c],[x+dx*.29,y+.084,z-.041,.068,dark],
          [x+dx*.66,y+.7*high,z-.132,.043,dark],
          [x+dx+f,y+high,z-.192,.002,tip]],8,true);
      }
    }
  }
  const hue=bright?gold:long?0xdeb37f:shade(c,.586);
  for(const d of sides){
    if(young||!stage){
      if(!habitat)continue;
      const [x,y,z]=skin(.163,.231*d);
      vaneTip(m,[x,y-.024,z],[x+d*.059,y+.089,z-.075],
        [x+d*(young?.15:.218),y+.171,z-.132],[.072,.024,.042],0xa4bc31,0x3e661a);
    }else for(let i=0;i<(ancient?6:long?7:4);i++){
      const z=.203-i*(long||ancient?.106:.156);
      const a=(ancient?.725:brush?.381:bright?.671:.544)*d;
      const [x,y]=skin(z,a);
      if(ancient||rose){
        plate(m,skin,z,.414*d,.112,.568,hue,.114);
        plate(m,skin,z,1.064*d,.087,.336,shade(c,.843),.087);
      }
      const u=i/(long?6:ancient?5:3),h=(1-u*.531)*(long?.344:bright?.324:ancient?.166:anger?.274:.212);
      const w=d*(habitat&&stage==='dire'?.277:rose?.237:bright?.24:ancient?habitat?.306:.193:brush?.056:.106);
      if(brush||long||bright){
        const wild=stage==='wild',length=wild?.224:long?.327:.266;
        const colour=bright?gold:long?0xffd892:shade(c,1.219);
        const set=stage==='divine'?3:2;
        for(let j=0;j<set;j++){
          const edge=w*(.741+j*.37)*(habitat?1.742:1);
          const l=h*(wild?habitat?.327:1.19:stage==='divine'?1.12:habitat?.581:.84)*(1-.13*j);
          m.sweep([[x*.813,y-.052,z,.049,hue],
            [x+edge*.239,y+l*.326,z-.061,.046,colour],
            [x+edge*.617,y+l*.791,z-length*.677,.029,j===0?hue:colour],
            [x+edge,y+l,z-length-.037*j,.001,bright?pearl:colour]],7,true);
        }
      }else if(rose){
        const bend=-.109;
        const tip=[x+w,y+h,z-.142];
        vaneTip(m,[x*.83,y-.064,z],[x+w*.545,y+h*.793,z-bend],tip,
          [d*.071,.007,.059],i%2?hue:shade(c,1.319),pearl,[0,1,0]);
      }else{
        m.curve([[x*.763,y-.071,z,.084,c],[x,y,z,.069,hue],
          [x+w*.497,y+h*.726,z-.061,.038,i%2?shade(c,1.326):hue],
          [x+w,y+h,z-.197,.002,ancient?pearl:hue]],7);
      }
    }
    if(habitat&&ancient)for(let j=0;j<3;j++){
      const z=.112-.157*j,a=skin(z,.571*d);
      m.sweep([[a[0],a[1]-.034,z,.091,0x71412e],[a[0]+d*.063,a[1]+.074,z-.03,.083,hue],
        [a[0]+d*.17,a[1]+.161,z-.09,.056,0xa36142],[a[0]+d*.231,a[1]+.271-.032*j,z-.174,.001,pearl]],7);
    }
    if(habitat&&!young)for(let j=0;j<3;j++){
      const z=.131-j*.16;
      marking(m,skin,[[z,.662*d,.003],[z-.046,1.116*d,.037],[z-.16,1.721*d,.022],
        [z-.117,2.091*d,.001]],bright?gold:0xf9d39f);
      const [x,y]=skin(z,1.027*d);
      m.sweep([[x*.91,y,z,.061,hue],[x+.086*d,y+.051,z-.061,.042,c],
        [x+.179*d,y+.072,z-.173,.002,hue]],7,true);
    }
  }
}

// A second, outward-sweeping tusk pair on the big boars. It starts
// below the jawline and pivots with the snout through a charge.
function whiskers(m,p,c){
  // Flat, splayed facial whiskers grow from the cheeks behind the tusks.
  // Shorter upper strands lift first as the boar tosses its head.
  const time=p.time;
  for(const d of sides)for(let i=0;i<6;i++){
    const a=i*.281+.021;
    const v=.026*Math.sin(4.2*time+d+.493*i);
    const x=.161+.044*Math.sin(a*2),z=.158+.041*Math.sin(a);
    const h=-.002-.026*i;
    const span=d*(.179+.083*Math.cos(a));
    const y=h+.042-.139*Math.sin(a)+v+.049*p.hit;
    const root=shade(c,.866),end=i&1?0xfdc389:0xffddb5;
    m.curve([[x*d*.691,h,z,.034,c],[x*d,h-.018,z+.019,.043,root],
      [d*x+span*.475,h-.052,z-.022,.04,0xc97844],
      [d*x+span*.832,y-.051,z-.051,.021,end],
      [d*x+span,y,z-.153+.031*Math.sin(i*7.25),.001,end]],7);
    if(!m.coarse)vaneTip(m,[d*x,h,z+.03],[d*x+span*.564,h-.061,z+.022],
      [d*x+span*1.106,y-.039,z-.077],[.013*d,.013,.016],end,root);
  }
}

export function jaw(m,p,c){
  const {stage,habitat}=p.form||{};
  const old=stage==='elder',strong=stage==='primordial'||stage==='dire'||stage==='feral';
  const high=stage==='eternal'||stage==='divine'||stage==='celestial'||stage==='mythic';
  if(!stage&&habitat)whiskers(m,p,c);
  if(strong||old||high)surface(m,finish.horn,()=>{
    for(const d of sides){
      const h=stage==='primordial'&&habitat?.45:old?.137:stage==='feral'?.188:stage==='divine'?.568:high?.411:.293;
      const x=d*(old?(habitat?.362:.379):stage==='celestial'?.314:habitat?stage==='eternal'?.473:.356:.327);
      const tone=high?gold:0xe1bb91;
      if(habitat&&(old||stage==='dire')){
        // In the valley the outer tusks of an elder curl back to the
        // cheeks. A dire boar wears long, forward-pointing cutters.
        const ivory=old?0xffda8f:0xc79a61;
        m.sweep([[d*.123,-.164,.146,.053,c],[d*.247,-.161,.231,.06,tone],
          [d*.333,-.123,.322,.052,ivory],[d*(old?.417:.394),old?-.03:-.106,.423,.046,0xffe9ba],
          [d*(old?.438:.421),old?.087:-.072,old?.394:.559,.032,pearl],
          [d*(old?.391:.413),old?.164:.046,old?.296:.641,.017,pearl],
          [d*(old?.302:.374),old?.166:.104,old?.218:.686,.001,pearl]],10,true);
        continue;
      }
      m.curve([[d*.113,-.146,.168,.052,shade(c,.611)],
        [d*.221,-.171,.231,.051,tone],[x,-.131+h*.191,.251,.041,0xffe2a2],
        [x*1.144,-.129+h*.613,.296,.026,pearl],
        [x*(old?1.238:.948),-.11+h,high?.209:.339,.002,pearl]],9);
      if(stage==='divine'||stage==='celestial')for(const u of (stage==='divine'?[.381,.581,.741]:[.62])){
        m.curve([[x*1.062,-.129+h*u,.27,.024,tone],[x*1.269,.02+h*(u-.193),.247,.019,tone],
          [x*1.416,-.027+h*u,.21,.002,pearl]],6);
      }
    }
  });
  if(habitat&&(stage==='eternal'||stage==='feral')){
    const high=stage==='eternal';
    for(const d of sides)for(let j=0;j<4;j++){
      const x=d*.186,y=.093-j*.04,z=.046-j*.019,w=d*(.214-j*.017);
      m.curve([[x,y,z,.056,c],[x+w*.54,y+.037,z-.091,.043,high?0xd38932:0x98482a],
        [x+w,y+(high?.141:.184)-j*.028,z-.16,.024,high?gold:c],
        [x+w*1.147,y+(high?.237:.217)-j*.041,z-.218,.001,high?pearl:0xe0b487]],6);
    }
  }
  if(habitat&&stage==='young')undyed(m,()=>{
    m.group(-.016,-.217,.474,0,()=>{
      m.lathe([[-.153,0,0,0xd98117],[-.033,.059,.059,0xf88921],[.042,.066,.049,0xe87c11],
        [.062,.029,.037,0xffc441],[.075,0,0,0xd47b12]],8);
      for(const d of sides)vaneTip(m,[0,.041,0],[d*.123,.046,-.011],
        [d*.21,.087,.023],[.006,.039,.043],0x7b9e2a,0x38612a);
    },1,.431,.862);
  });
}
