import {lizardTail,mosaic} from '../forms/reptile.js';
import {posture,tailCurl,crownTail,cheekFans} from '../forms/strike.js';
import {browScales,dorsalScales} from '../forms/moults.js';
import {ready,snakeCoat,superciliary} from './coloursnake.js';
import {sail,frill,pads} from './frills.js';
import {vane} from './vanes.js';
import {carapaceDome} from './domes.js';
import {toadBack,toadFace,throatSac,toes,foldedLeg} from './amphibian.js';
import {coilSkin} from '../bosses/scutes.js';
import {throat} from '../bosses/belly.js';
import {scaledHead} from './saurian.js';
import { hood, frogCloak, shellTiles, scalePattern } from './riverTrim.js';
import { contour,marking,rosette as spot } from './contour.js';
import { dark, gold, pearl, sides, shade, swoop } from './shapes.js';
import { bead, badge, loop } from '../../preview-3d/models/figure.js';
import { blossom, leaf } from '../field/details.js';

export function frog(m,p) {
  const {t,hit,step,key}=p;
  const moss=key==='moss_cape_frog',lemon=key==='lemon_tree_frog',pine=key==='pinepool_toad',drain=key==='drainpipe_croaker';
  const flying=key==='malayan_flying_frog',ember=key==='cauldron_toad';
  const {stock=key,reach=1,fan=1,rays=3,mane=1,stage,habitat}=p.form||{};
  const amber=stock==='amberfoot_glider',plum=p.art==='wildform_malayan_flying_frog',dew=key==='dewdrop_paddler';
  const bull=stock==='bullfrog',croak=bull&&stage==='elder',grand=bull&&stage==='ancient';
  const leaf=bull&&habitat&&!stage;
  const c=lemon?0xffce34:pine?0xac7645:ember?0xab4233:plum?0xb0679e:amber?0x9dc41e:drain?0x82952a:p.c;
  const light=shade(c,1.34),pads=flying?0xf47816:dew?0x74ddff:light;
  const hop=Math.max(0,step*.222)+.165*Math.sin(p.swing*3.142);
  const glide=amber||flying;
  const bound=(lemon?.197:amber?.191:flying?.086:dew?.033:0)+hop;
  const y=(drain?.279:.238)+.014*Math.sin(t*5)+bound;
  m.group(0,y,.141*hit,0,()=>{
    const throatColour=ember||drain?0xffb326:lemon||dew||amber?0xffed89:pearl;
    const puff=(drain?.048:croak?.039:.019)*(.84+Math.cos(t*5))+
      (drain?.039:croak?.057:grand?.028:.008)+(p.windup?.043:0);
    const back=toadBack(m,c,throatColour,(pine?.051:lemon?-.022:.022)*mane);
    if(flying&&(amber||plum||p.form?.habitat))for(const d of sides){
      const count=amber?4:2;
      for(let j=0;j<count;j++){
        const u=.077*j;
        const [a,b,z]=back(-.051-u,.725*d);
        m.ellipsoid(a,b,z,.041,.026,.053,j%2?light:plum?0xff99a5:pads,9,5);
        if(p.form?.habitat)m.ellipsoid(a+.026*d,b-.032,z-.021,.036,.024,.036,c,7,4);
      }
    }
    const crest=(key==='bullfrog'||pine||drain);
    if(crest||moss)for(const d of sides)for(let i=0;i<rays+2;i++){
      const u=i/(rays+2),z=-.34+.419*u,v=.29+.51*((i%2)+u*.268);
      const [x,b,y]=back(z,d*v,.001);
      m.ellipsoid(x,b,y,.023,.02,.033,i%2?light:shade(c,.791),7,4);
    }
    const headH=leaf?.167:drain?.244:lemon?.152:amber?.129:dew?.168:croak&&habitat?.232:stage==='elder'?.196:grand?(habitat?.108:.165):.128;
    m.group(0,headH,.119,0,()=>toadFace(m,c,throatColour,{leaf:leaf?1+.146*Math.cos(t*5)+.23*hit:0,frown:ember||pine||grand&&habitat,
      brow:amber?1.198:drain?.881:lemon?1.117:dew?1.238:pine?1.027:grand&&!habitat?1.276:croak?.941:1,ridge:crest?.019:.008,
      gaze:amber?0xf97014:flying?0x8bc23a:lemon?0x725412:0xffbe35}),
    lemon?.878:drain?.929:dew?.972:stage==='ancient'?1.103:1,lemon?-.209:drain?-.17:leaf?.091:-.045);
    frogCloak(m,p,c,back);
    const sacSize=drain?1.341:croak?(habitat?1.047:1.213):grand&&!habitat?1.103:1;
    m.group(0,drain?.017:croak?.028:grand&&!habitat?-.023:-.052,drain?.022:0,0,
      ()=>throatSac(m,throatColour,puff),sacSize,drain?-.047:croak?.022:0);
    for (const d of sides) {
      const stretch=(lemon?.856:amber?.851:flying?.412:drain?.343:leaf?.326:grand?(habitat?.241:.648):croak?.167:0)+.485*hit;
      const lift=dew&&d>0||habitat&&(glide&&d<0||grand&&d>0);
      const beat=lift?.29+.066*Math.sin(4*t):0;
      m.group(0,-.228,0,0,()=>foldedLeg(m,d,c,pads,p.hit,stretch));
      const x=d*(.291+(flying?.182:0)*Math.max(0,step)+(leaf?.118:glide||dew?.098:lemon?.121:drain?.094:0)+(amber?.141:grand?(habitat?.135:.099):croak?.065:0)+.092*hit)*(.814+.186*fan);
      const z=(lemon?.386:flying?.281:leaf?.156:grand?(habitat?.322:.412):croak?.129:.24)+hit*.243;
      const v=-.189+Math.max(0,d*step*.108)+hit*.136+(lemon?.207:amber?.189:drain?.027:0)+beat;
      if(glide||dew||lemon){
        const at=vane(m,[
          [[.174*d,.01,.022],[.191*d,.025,.109]],
          [[d*.271,-.071,-.214],[d*(.276+(amber?.089:0)),-.052+beat*.309,.043]],
          [[d*(.341+.082*stretch),-.133,-.215-.124*stretch],[x*.968,(v-.087)*.5+beat*.126,z-.097]],
          [[x*.932,v+.012,z-.138],[x,v,z]]
        ],shade(c,1.17),amber?0xff8431:shade(c,.67),{axis:[0,1,0],vein:pads});
        if(!m.coarse)for(let i=0;i<3;i++){
          m.sweep([[...at(.128,.48,.003),.008,c],[...at(.635,.181*i+.238,.005),.004,pads],
            [...at(.955,.236*i+.231,.005),.002,light]],4);
        }
      }
      m.curve([[.181*d,.051,.037,.057,c],[d*(.276+(amber?.089:0)),-.052+beat*.309,.015,.058,c],
        [x*.968,(v-.087)*.5+beat*.126,z-.097,.044,light],[x,v,z,.028,c]],8);
      m.group(x,v,z,d*(glide?.419:.109),()=>toes(m,0,0,0,d,pads,glide||dew||lemon),(.757+.243*reach)*(amber?1.408:lemon||dew?1.256:1),lift?-1.226:lemon?-.671:0);
    }
    const lip=headH-.019+(lemon||drain?.043:0);
    const mouth=lemon?.333:drain?.344:stage==='ancient'?.397:.366;
    m.ellipsoid(0,lip,mouth,.104,.034+.036*hit,.023,dark,10,6);
    m.ellipsoid(0,lip-.021,mouth+.015,.073,.026,.014,0xef6761,9,5);
    if (hit>0) m.sweep([[0,lip,mouth,.031,0xff8a87],[.061,lip-.014,.391+.402*hit,.03,0xf46b7d],[.038,lip,.412+.652*hit,.02,0xff9486]],6);
  },1,(amber?.114:lemon?-.251:dew?-.091:drain?-.127:.047)+.08*hit,
  glide&&habitat?.144:lemon?.16:0);
}

export function terrapin(m,p) {
  const {t,hit,step,key}=p;
  const {stock=key,fan=1,reach=1,rays=3,stage,habitat}=p.form||{};
  const wave=stock==='tideline_terrapin',sail=key==='sailcloth_turtle',sky=key==='cloudstep_tortoise',anchor=key==='anchorback';
  const tea=key==='blacktea_terrapin',reef=key==='rose_reef_turtle',cress=key==='watercress_terrapin';
  const tiled=key==='my_tile_terrapin',stone=p.art==='breakwater_shellback',red=p.art==='wildform_tideline_terrapin';
  const sea=wave||sail||reef||anchor||key==='hawksbill_turtle', cap=stone?0x715779:red?0xb64b28:tiled?p.k:sky?0xaccdee:reef?0xc73f61:wave?0xdca74a:tea?0x763822:sail?0x25538e:anchor?0x29465c:sea?0xaf532e:0x6c9337;
  const c=stone?0x28bfa4:red?0xffb773:key==='hawksbill_turtle'?0xf3ae52:sky?0x88c2e5:reef?0xeb909c:sail?0x69c0ca:sea?0xdba244:p.c,rim=tiled?gold:sky||sail||reef?pearl:shade(cap,1.505);
  // The wrist angle determines the shape of the silhouette from above.
  // Rear flippers are folded in for the reef species and splayed on the coast.
  const hawk=stock==='hawksbill_turtle',elder=hawk&&stage==='elder',old=hawk&&stage==='ancient';
  const glider=hawk&&habitat&&!stage;
  const swim=glider?1.759:reef?.736:anchor?1.846:old?1.547:elder?1.033:hawk&&habitat?.856:1.203;
  const steer=glider?.583:reef?.543:anchor?.779:old?1.271:elder?.64:.979;
  const wrist=glider?1.385:reef?1.089:anchor?1.342:elder?1.431:old?.928:1.176;
  const y=.246+.02*Math.sin(t*4)+Math.abs(step)*.052;
  // The longer front paddle runs out of clearance first. Ease from
  // downward rotation to a backward sweep before the edge reaches sand.
  const stroke=(sweep,scale,length)=>{
    const cap=Math.max(.05,((y-.089)/scale-.057)/length);
    return sweep<0?sweep:cap*Math.tanh(sweep/cap);
  };
  m.group(0,y,.064*hit,0,()=>{
    m.ellipsoid(0,.011,.026,.378,.166,.422,c,10,6);
    carapaceDome(m,p,cap,rim);
    shellTiles(m,p,cap,rim);
    if(!stone&&(sky||cress||reef))for(let j=0;j<9;j++) {
      const a=.7854*j,r=j===8?0:.319;
      m.group(r*Math.sin(a),j===8?.306:.188,r*Math.cos(a),a,()=>{
        m.ellipsoid(0,0,0,.127,sky?.147:.056,.154,sky?0xfaf4e9:shade(cap,1.176+.1*(j%2)),7,5);

        if (sky) bead(m,0,.097,.06,.063,pearl);
        if (reef) bead(m,0,.041,.068,.035,j%2?0xfa7584:pearl);
        if (cress&&j<8) leaf(m,0,0,0,.094,.158,0x60962b,1.768,.46);
      },1,j===8?0:.749);
    }
    for (const d of sides) for(const u of sides) {
      const q=d*u*step,x=d*(sea?.367:tiled?.362:stone?.325:tea?.285:.268),z=u*(stone?.288:.241)+.097*q;
      const size=(u>0?wrist:wave?.708:anchor?.726:old?.975:.865)*(.79+.21*fan);
      const sweep=.348*Math.sin(t*5+u)+q*.267-(glider&&u>0?.491:anchor?.184:reef?.091:0);
      const pitch=sea?stroke(u*sweep,size,u>0?.441:.359)*u:0;
      if (sea) m.group(x,-.076,z,((u>0?swim:steer)+(sweep-pitch)*.414)*d*u,()=>{
        m.group(0,0,0,u<0?Math.PI:0,()=>{
          if(glider&&u>0){
            const bend=-.053+.027*Math.sin(t*5.77+d*.274);
            const fin=contour(m,[[-.124,0,.021,.021],[-.048,.059,-.048,.047],
              [.052,.087,-.061,.064],[.131,.125,-.037,.057,.031,c,-.03*d],
              [.216,.139,-.026,.054,.031,c,-.076*d],
              [.326,.102,.337*bend-.023,.337*bend+.037,.017,c,-.096*d],
              [.439,.074,bend-.021,bend+.021,0,c,-.142*d],
              [.516,0,bend-.069,bend-.069,0,c,-.221*d]],c,{n:10,back:shade(c,1.272),belly:rim});
            for(let i=0;i<(m.coarse?2:4);i++){
              spot(m,fin,.124+.077*i,(i%2?.534:-.427)*d,.037,.384,rim,shade(cap,.792));
            }
            return;
          }
          const fin=contour(m,[[-.177,0,.01,.01],[-.091,.068,-.073,.064],
            [.018,.112,-.061,.067],[.151,.105,-.039,.047,.03,c,-.025*d],
            [.27,.081,-.033,.029,0,c,-.104*d],[u>0?.441:.359,0,-.038,-.038,0,c,-.154*d]],
            c,{n:10,back:shade(c,1.119),belly:rim});
          if(!m.coarse)for(let i=0;i<4;i++)spot(m,fin,.033+.056*i,(i%2?.61:-.36)*d,
            .021,.373,rim,shade(cap,.772));
        });
      },size,pitch);
      else {
        const base=-.174+Math.max(0,q*.076);
        m.group(x,base,z,0,()=>{
          m.lathe([[-.071,0,0,cap,.065],[-.061,.109,.094,shade(c,.692),.067],
            [-.017,.115,.125,c,.046],[.039,.102,.1,c,.024],
            [.078,.08,.078,c],[.132,.085,.091,c,-.019,0,-.029*d],
            [.181,.111,.094,c,-.017,0,-.073*d],[.229,0,0,c,-.026,0,-.113*d]],10,true,true);
          for(let j=-1;j<=1;j++)m.sweep([[j*.05,-.016,.113,.027,rim],
            [j*.053,-.017,.164-.016*j*j,.022,pearl],[j*.062,-.045,.206-.025*j*j,.002,pearl]],5);
        });
      }
    }
    const z=(glider?.712:wave?.626:tiled?.624:reef?.536:old?.713:elder?.664:tea?.545:sea?.601:.563)+.192*hit;
    const y=(glider?.238:reef?.301:anchor?.086:sea?.144:tiled?.105:sky?.257:tea?.213:stone?.162:.118)+.038*Math.cos(t*2)-hit*.053;
    m.curve([[0,-.021,.229,.122,c],[0,-.018,.359,.12,c],
      [0,y-.026,z-.065,.097,c],[0,y,z,.111,c]],11);
    m.group(0,y,z,.089*Math.sin(t*3.21),()=>{
      scaledHead(m,'turtle',c,rim,shade(c,1.321),.12+hit*.87);
      if(key==='hawksbill_turtle')for(const d of sides)for(let j=0;j<3;j++)
        m.ellipsoid(.128*d,.023-j*.023,-.059+j*.036,.01,.017,.016,cap,7,5);
    },tiled?1.574:reef?1.467:elder?1.199:sea?1.374:1.369,(reef?-.415:tea?-.254:-.109)+.225*hit);
    if(stock==='mangrove_terrapin'){
      for(let i=0;i<rays+1;i++){
        const a=-1.54-i*.39,x=.364*Math.sin(a),z=.419*Math.cos(a);
        m.group(x,.174,z,a,()=>{
          for(let j=-1;j<=1;j++){
            m.sweep([[.021*j,.055,.013,.047,0x516927],[.032*j,.044,.057,.031,0x779931],
              [.046*j,-.041*reach,.095,.019,0xa9c533],[.049*j,-.11*reach,.1,.001,0x849931]],5,true);
          }
        });
      }
    }
    if(sail) {
      m.rod(0,.224,-.047,0,.821,-.047,.022,0x875328);
      for(const d of sides){
        const edge=d<0?.4:.285;
        const strips=[];
        for(let j=0;j<=7;j++){
          const u=j/7,v=1-u,h=.371+u*edge;
          const air=.043*Math.sin(t*3.563)*v;
          strips.push([[.019*d,h,-.049],[d*(.021+v*.281),h-.053*v,-.066+air]]);
        }
        vane(m,strips,d<0?pearl:0xf26b47,0xd5975d,{camber:.079,vein:gold});
        m.curve(strips.map(([,b])=>[...b,.006,0x9f502a]),6);
      }
      m.tri([0,.769,-.05],[0,.866,-.05],[.177,.824,-.068],gold);
    }
    if(reef) {
      for(let i=0;i<4;i++) {
        const x=.167*Math.cos(i*1.571),z=.17*Math.sin(i*1.571);
        blossom(m,x,.343,z,.141,i%2?0xf4a2ac:0xff5d7e);
      }
      blossom(m,0,.404,0,.166,0xff718c);
    }
    if(cress) for(const d of sides) leaf(m,0,.351,0,d*1.571,.193,0x80b732,1);
    if(anchor) {
      m.group(0,.427,-.062,-.462,()=>{
        m.rod(0,.209,0,0,-.066,0,.036,gold);
        m.rod(-.141,.126,0,.141,.126,0,.023,gold);
        loop(m,0,.236,0,.049,.056,.014,gold,12);
        for(const d of sides){
          swoop(m,[[0,-.076,0],[.126*d,-.049,0],[.194*d,.028,0]],.031,gold);
          m.sweep([[.191*d,.031,0,.054,gold],[.173*d,.094,0,.003,pearl]],5);
        }
        for(let i=0;i<7;i++)m.group(.051*i,.224-.064*i,.012+.054*i,i%2?.817:-.511,()=>{
          loop(m,0,0,0,.029,.061,.009,0x738193,10);
        },1,-.459,.61);
      },1.428,.272,.221);
    }
  });
}

export function snake(m,p) {
  const {key,hit,t,step}=p;
  const gilt=key==='ancient_naga',vine=key==='pepper_vine_snake',cloud=key==='cloudscale_viper';
  const fire=key==='ember_thread', band=key==='banded_krait'||fire, porcelain=key==='porcelain_krait';
  const crown=key.includes('cobra')||gilt,slim=key==='oriental_whip_snake',sharp=key.endsWith('viper')||gilt;
  const c=slim?0x89c428:key==='spitting_cobra'?0x493130:key==='paradise_tree_snake'?0x6faf28:gilt?0x138459:cloud?0x208379:porcelain?0x3658b0:band?0x2e2838:p.c;
  const k=key==='paradise_tree_snake'?0xf5772d:key==='cinnamon_kukri'?0x7e4031:porcelain?0xf5f4ed:cloud?0x369f71:gilt?0x239967:band?fire?0xfa6431:gold:shade(c,1.254);
  const {r,height,turn,depth,bend,kind}=ready(p);
  const bow=posture(p),a=Math.sin(t*3),x=.113*a+.055*step+bow.x;
  // Raised lips stay clear of the outer coil during the wind-up. The
  // thickest adults can hold two loops beneath a folded neck.
  const highCoil=key==='shore_pit_viper'&&p.form?.stage==='ancient'&&p.form.habitat;
  const crownHeight=key==='shore_pit_viper'&&p.form?.stage==='elder'
    ?(p.form?.habitat?.846:.681):.438;
  const y=Math.max(crownHeight-.11*hit,height+bow.h+.038*a-.281*hit),z=.197+.415*hit;
  const path=[],count=m.coarse?24:60;
  const belly=band?k:0xffebc3;
  const radius=r*(gilt||crown?1.038:sharp?.723:.828);
  const bed=bow.bed;
  const uncoil=highCoil||key==='spitting_cobra'||key==='paradise_tree_snake'||key==='shore_pit_viper'&&p.form?.stage==='elder';
  for(let i=0;i<=count;i++) {
    const f=i/count,angle=5.751-(1-f)*(turn+(uncoil?bed.turn:0));
    const loose=uncoil?1-f*f:0;
    const q=.487-.255*f+.034*Math.cos(angle*2.419)+loose*(p.form?.habitat?.096:.049)*(1-f);
    const size=r*Math.min(1,f*4.34)*(1-.149*f+.096*Math.sin(3.1*f));
    const lift=tailCurl(f,bow);
    const b=[q*Math.cos(angle)*(1+(bed.width-1)*loose)+.167*lift*bow.sway+.314*bed.tilt*loose,
      size+.151*f*f+lift+(uncoil?bed.stack*Math.sin(Math.PI*f*f):0),
      q*depth*Math.sin(angle)*(1+(bed.depth-1)*loose)-.059,size,
      Math.floor((band?21:10)*f)%2===1?k:c];
    path.push(b);
    if(i>count*.229&&i%Math.floor(count/5)===0&&vine)
      bead(m,b[0],b[1]+size*.91,b[2],.032,0xda3e23);
    else if(i>count*.214&&i%Math.floor(count/7)===1&&(cloud||porcelain||gilt))
      scalePattern(m,p,b[0],b[1],b[2],size,angle,c);
  }
  crownTail(m,p,path,c,k);
  const base=path.at(-1);
  const root=[.177,base[1]+.048,-.068,r*.93,c];
  path.push(root);
  coilSkin(m,path,belly,false,snakeCoat(key,c,k,belly));
  dorsalScales(m,p,path,c,k);
  const rise=y-root[1];
  const neck=[base,root,[.101,root[1]+rise*.18,-.024,radius,k],
    [-bend*.43-.046*hit,root[1]+rise*.367,.019,radius*.935,c],
    [-bend+.036*a+.231*bow.x,root[1]+rise*.617,z*.31,radius*.847,band?k:c],
    [x*.51-bend*.737,root[1]+rise*.873,z*.704,radius*.807,band?k:c],
    [x,y,z,radius*.918,c]];
  throat(m,neck,belly);
  m.group(x,y,z,-.081*a+bow.yaw,()=>{
    cheekFans(m,p,c,k);
    browScales(m,p,c,k,false);
    if(crown)hood(m,p,c,gilt);
    superciliary(m,p,c,k,sharp&&!gilt);
    scaledHead(m,kind,c,k,belly,hit,{fork:Math.max(0,.092+.122*Math.sin(t*6.647))+.15*hit});
    for(const d of sides){
      if(vine)leaf(m,d*.088,.053,.015,1.971*d,.185,0x8ebf42,.15);
      if(gilt)m.curve([[d*.087,.073,-.016,.035,gold],[.113*d,.156,-.079,.024,gold],
        [.129*d,.252,-.134,.001,0xffeb8b]],7);
    }
    if(gilt){
      m.group(0,.095,.057,0,()=>badge(m,0,0,0,.051,gold),1,-.644);
      m.curve([[0,.079,.049,.034,gold],[0,.146,-.014,.027],
        [0,.167,-.118,.015],[0,.221,-.173,.001]],8);
    }
  },slim?.812:gilt?1.211:sharp?1.181:band?.951:1.035,.192*hit-.061+bow.pitch);
}

export function gecko(m,p) {
  const {key,t,hit,step}=p;
  const tile=key==='tessera_gecko',wall=key==='shelter_gecko'||tile,flare=key==='changeable_lizard'||key==='sunstone_agama';
  const sun=key==='sunstone_agama';
  const fern=key==='fern_sail_lizard',c=tile?0x1e947e:fern?0x5c9829:p.c,k=tile?0xffce36:shade(c,1.413);
  const y=.211+.032*Math.cos(4*t),a=.111*Math.sin(t*4.2);
  m.group(0,y,.109*hit,0,()=>{
    // The tail tapers continuously past the hip and curls up into a fine tip.
    const tail=[[0,.009,-.146,.134,c],[.023,-.014,-.313,.099,c],
      [.11,-.046,-.479,.078,k],[.239,-.079,-.553,.067,c],
      [.407,-.081,-.543,.061,k],[.532+a*.5,-.049,-.437,.055,c],
      [.583+a*.7,.024,-.351,.042,c],[.573+a,.134,-.291,.037,k],
      [.526+a,.221,-.244,.031,c],[.448+a,.273,-.206,.024,c],
      [.38+a,.279,-.173,.015,k],[.349+a,.241,-.138,.001,k]];
    lizardTail(m,p,tail,c,k,a);
    const back=contour(m,[[-.413,0,-.014,-.014],[-.26,.131,-.097,.1],
      [-.109,.163,-.123,.132],[.015,wall?.182:sun?.171:.149,-.121,.147],[.149,.142,-.098,.145],
      [.241,.107,-.059,.142],[.331+.107*hit,.112,.013,.184],
      [.391+.107*hit,0,.104,.104]],c,{n:16,belly:k,bib:-.332});
    for(const d of sides){
      marking(m,back,[[-.296,1.218*d,.002],[-.166,1.162*d,.032],
        [.036,1.231*d,.03],[.119,1.126*d,.023],[.257,1.067*d,.003]],k);
      if(!m.coarse)for(let i=0;i<7;i++)
        spot(m,back,-.244+i*.077,d*(.414+.24*(i%2)),.031,.215,i%2?shade(c,.653):k);
    }
    for (const d of sides) for (const u of sides) {
      const wave=wall&&!tile&&d<0&&u===1;
      const x=d*.273,z=u*.205+d*step*u*.081,v=wave?.126+.042*Math.sin(5*t)-hit*.131:-.168+.061*Math.max(0,d*u*step);
      m.curve([[d*.114,0,.133*u,.05,c],[d*.183,.011,.132*u,.071,c],
        [x,wave?.043:-.036,z-.087,.046,c],[x*1.159,v*.74,z-.048,.034,k],[x*1.21,v,z,.028,k]],8);
      for(let j=-1;j<=1;j++) {
        const end=[x*1.341+j*.073,v+(wave?.124-j*j*.028:-.011),z+(wave?.076:.108-j*j*.028)];
        m.curve([[x*1.186,v+.013,z-.027,.021,c],[x*1.207+.023*j,v,z+.033,.018,k],
          [x*1.315+j*.051,v+(wave?.067:-.004),z+.074-j*j*.016,.013,c],[...end,.008,k]],5);
        if(wall)pads(m,end,x,j,tile,k);
      }
    }
    if(tile)mosaic(m,back);
    if(wall)for(let j=-3;j<=3;j++)for(const d of sides)
      spot(m,back,.083*j,1.521*d,.022,.207,j%2?k:tile?0x175993:0xff993b);
    if(fern||flare)sail(m,p,back,fern,sun);
    const z=.314+hit*.115;
    m.group(0,sun?.17:wall&&!tile?.167:.123,z,wall&&!tile?-.246:0,()=>{
      if(flare)frill(m,p,sun);
      scaledHead(m,wall?'gecko':sun?'agama':'skink',flare?0xf4672c:c,k,k,.053+hit*.61);
      if(tile&&!m.coarse)for(let j=-1;j<=1;j++)
        m.ellipsoid(.048*j,.108-.009*j*j,.001,.021,.012,.023,j?k:0xef893b,7,4);
    },wall&&!tile?1.29:tile?1.119:1.084,.142*hit-(sun?.241:fern?.131:wall&&!tile?.261:0));
  });
}
