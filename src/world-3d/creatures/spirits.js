// Folklore spirits. Loops trail the body and catch up with each lunge.
// All accessories follow their owner's local frame, including from behind.
import {vaneTip} from './vanes.js';
import {mantle,robe,portrait} from './drapery.js';
import {streamer,apparition,streamingBody,rainWing} from './vapours.js';
import {blackwater} from './blackwater.js';
import { wisps, locks } from './folklore.js';
import { eye, smile, cheek, pearl, dark, gold, sides, shade } from './shapes.js';
import { badge, bead } from '../../preview-3d/models/figure.js';
import { rosette, blossom, leaf } from '../field/details.js';
import { prowler } from './forest.js';
import { brute } from './fantasy.js';
import { chitin } from './insects.js';
const hair=0x3b2446, ice=0x6de8f8,bronze=0xd78b26;

const flameTone={
  penanggal:0xe64453,hantu_raya:0x8549c7,puddle_wisp:0x36bcfb,typhoon_wisp:0x6295ed,
  mist_nozzle_sprite:0x65d4e2,signal_box_ghost:0xff842a,star_syrup_wisp:0xf96ca9,
  paper_lantern_wisp:0xff923a,rainwindow_spirit:0x553077,keris_spirit:0xe58a39,
  minyak_shade:0x331837,kunang_kunang:0x9bdf2b,hantu_air:0x25b1a8,hantu_laut:0x2e73b5,
  will_o_wisp:0x65dcf3, violet_whisper:0xb083d6, jinn:0x7453ae,
};
function face(m,z,y,x,r,angry,glow,closed=false) {
  for (const d of sides) {
    if (glow) {
      m.ellipsoid(x*d,y,z,r*1.146,r*.934,r*.531,glow,7,4);
      bead(m,x*d,y,z+.033,r*.531,pearl);
    } else if(closed) {
      m.rod(x*d-r,y,z,x*d,y+.027,z,.012,dark,6);
      m.rod(x*d,y+.027,z,x*d+r,y,z,.012,dark,6);
    } else eye(m,x*d,y,z,r,angry);
    if(!angry&&!glow) cheek(m,x*d*1.411,y-r,z-r*.462,r*.77);
  }
  if(!glow){
    if(angry)m.ellipsoid(0,y-.062,z+.023,.041,.012,.017,dark,8,4);
    else smile(m,0,y-.067,z+.021,.038,.011);
  }
}
function cloud(m,c,x,y,z,r) {
  for(let i=0;i<5;i++) {
    const a=i*1.257;
    bead(m,x+Math.sin(a)*r*.57,y+Math.cos(a)*r*.41,z,r*(i%2?.53:.866),i%2?shade(c,1.243):c);
  }
}
function mist(m,c,t,reach) {
  const q=Math.sin(t*3);
  m.sweep([[-.367,.213+.067*q,-.303,0,c],[-.253,.146,-.303,.044,c],[-.259,.093,-.16,.071,c],
    [-.072,.139,-.086,.112,c],[.094,.211,.021,.129,c],[.129,.302,-.036+reach*.238,.148,c],
    [0,.434,reach*.791,.202,shade(c,1.325)],[0,.537,reach,.198,c]],10);
}
function flame(m,c,x,y,z,d,q=0) {
  m.sweep([[x,y,z,.113,c],[x+.054*d,y+.104,z-.038,.092,shade(c,1.24)],[x-.051*d,y+.183,z-.112,.062,c],
    [x-.045*d,y+.273,z-.163,.029,c],[x+.051*d+q,y+.325,z-.141,.002,c]],7);
}
function kris(m,p) {
  m.group(-.181,-.206,.221,.216,()=>{
    m.frustum(0,-.066,0,.027,.049,.168,bronze,7);
    m.rod(-.129,.012,0,.125,.012,0,.029,gold,6);
    for(let i=0;i<6;i++) {
      const x=i%2?.022:-.022,y=.013+i*.086,r=.054-.006*i,w=i===5?0:r-.006;
      m.quad([x-r,y,0],[x+r,y,0],[-x+w,y+.086,0],[-x-w,y+.086,0],0xffc038);
      m.rod(x,y,.009,-x,y+.086,.009,.01,0xffefab,5);
    }
    bead(m,0,.017,.014,.038,0xa13529);
  },1,.367+p.hit*.867,.594);
}

export function flameSprite(m,p) {
  const {key,t,hit}=p,c=p.art==='thunderwindow_spirit'?0x3c72c6:flameTone[key]??p.c,k=shade(c,1.313);
  const lantern=key==='paper_lantern_wisp', beetle=key==='kunang_kunang', water=key==='puddle_wisp',signal=key==='signal_box_ghost';
  const fog=key==='mist_nozzle_sprite',vortex=key==='typhoon_wisp',bat=key==='rainwindow_spirit'&&p.art!=='thunderwindow_spirit';
  const sharp=/penanggal|hantu_raya|minyak|rainwindow|typhoon/.test(key);
  const phantom=key==='penanggal'||key==='minyak_shade';
  const y=.644+.078*Math.sin(t*4)-hit*.092,z=.306*hit;
  if(phantom||key==='hantu_raya'){
    m.group(0,y,z,.081*Math.sin(t*3),()=>apparition(m,p,c,k),1,.279*hit,.034*Math.sin(t*4));
    return;
  }
  if (water) {
    m.ellipsoid(0,.084,0,.419,.047,.366,0x258fe6,10,4);
    m.ellipsoid(0,.117,0,.324,.036,.283,ice,10,4);
  }
  m.group(0,y,z,0,()=>{
    wisps(m,p,c,k);
    if(lantern) {
      m.lathe([[-.228,.104,.103,bronze],[-.184,.211,.219,c],
        [-.074,.277,.269,k],[.057,.283,.283,k],[.19,.193,.197,c],
        [.239,.091,.111,bronze]],18,true,true);
      m.frustum(0,.268,0,.144,.118,.101,0x9e2e22,10);
      m.frustum(0,-.259,0,.117,.144,.106,0xb2462b,10);
      m.rod(0,-.287,0,0,-.409,0,.017,gold,6);
      m.frustum(0,-.438,0,.079,.034,.154,0xd82d3b,8);
      for(let i=0;i<12;i++)m.group(0,0,0,i*.5236,()=>{
        m.sweep([[0,-.233,.104,.01,bronze],[0,-.18,.219,.009,c],[0,-.069,.269,.008,c],
          [0,.054,.286,.009,c],[0,.188,.197,.01,c],[0,.232,.119,.013,bronze]],5,true);
      });
    } else streamingBody(m,p,c,k);
    face(m,lantern?.266:beetle?.232:.241,.01,beetle?.097:.112,.048,sharp,bat?gold:null,fog||water);
    if(water)flame(m,k,0,.162,-.081,1,.059*Math.sin(t*3));
    if(water||fog) for(let i=0;i<3;i++)bead(m,.342+.05*i,-.096+.091*Math.sin(t*4+i),.15,.037+i*.012,ice);
    if(vortex) {
      cloud(m,0xb6edff,-.107,.194,-.067,.131);
      m.tri([-.188,.163,.232],[-.303,.037,.22],[-.186,.068,.244],gold);
      m.tri([-.281,.066,.234],[-.303,-.05,.242],[-.194,.068,.234],gold);
    }
    if (beetle) {
      m.sweep([[0,.171,.012,.033,green],[.082,.427,.046,.026,green],[.216,.391,.081,.021,green]],6);
      bead(m,.216,.391,.081,.081,0xffdb29);
    }
    if (bat) {
      for(const d of sides)rainWing(m,p,d,0x713c92);
      badge(m,0,.191,.21,.081,gold,5);
    }
    if (signal) {
      m.block(0,-.221,.184,.471,.222,.156,0x91432a);
      for(const d of sides) {
        bead(m,d*.107,-.213,.269,.078,d<0?0xf34622:0x55ca5f);
        m.rod(.19*d,-.219,.184,.344*d,-.1,.229,.026,bronze,6);
        bead(m,.344*d,-.091,.229,.048,0xdf342d);
      }
    }
    if (fog) m.group(.026,.192,.052,.421,()=>{
      m.frustum(0,.128,0,.063,.101,.251,bronze,9);
      m.frustum(0,.258,0,.161,.163,.049,gold,10);
      for(let i=0;i<6;i++) bead(m,.084*Math.cos(i*1.047),.279,.084*Math.sin(i*1.047),.019,0x663d25);
    },1,.85);
    if(key==='keris_spirit') kris(m,p);
    if(key==='star_syrup_wisp') {
      badge(m,.053,.245,.147,.147,gold,5);
      badge(m,-.218,-.086,.189,.061,pearl,5);
    }
    if(key==='hantu_air') {
      rosette(m,0,.211,0,.33,green,7,-.096,.33);
      blossom(m,.064,.292,.109,.117,0xfc74ad);
    }
    if(key==='hantu_laut') {
      cloud(m,0x66e9e4,-.046,.197,-.007,.128);
      for(let j=-2;j<=2;j++) for(const a of sides) m.rod(j*.082,-.241,.161,j*.068+a*.088,-.052,.274,.01,bronze,5);
    }
    if(!beetle&&!water&&!signal&&!vortex&&!bat) for(const d of sides) {
      const h=-.071+.063*Math.sin(t*5)*d;
      m.curve([[.158*d,-.071,.006,.066,c],[.247*d,h-.04,.061,.053,c],
        [.302*d,h,.119+.131*hit,.041,k],[.333*d,h+.129,.129+.161*hit,.001,lantern?gold:k]],7);
      if(sharp) flame(m,c,.179*d,.02,-.163,d);
    }
  },1,.23*hit);
}
const green=0x54833d;

export function spectre(m,p) {
  const {key,hit,t}=p,hood=/wraith|whisper|kum_kum/.test(key),ruin=key==='ruin_wraith';
  if(key==='blackwater_ghoul')return blackwater(m,p);
  const bride=key==='langsuir',wrapped=key==='pocong';
  const lamp=key==='jinn',fish=key==='duyung',blossoms=key==='bunian',tiny=key==='hantu_kum_kum';
  const golden=key==='mambang_kuning',flow=key==='violet_whisper';
  const wind=.054*Math.sin(3*t);
  const c=ruin?0xb08254:flow?0xa670de:lamp?0x7744ab:golden?0xed8e18:tiny?0xf096b4:blossoms?0x70a837:hood?p.c:fish?0x45bdb2:0xffebd4;
  const k=shade(c,1.428),hue=lamp?0x4c2c88:fish?0x217d80:blossoms?0x4d7d32:golden?0xce5225:hair;
  const skin=lamp?0xae73dc:golden?0xffbf28:wrapped?0xbd814c:hood&&!flow&&!tiny?0x271d30:flow?0xd6b2f4:pearl;
  const y=.734+wind-.089*hit,z=.233*hit;
  const trailing=lamp||flow||golden;
  if(trailing&&!flow) mist(m,c,t,z);
  m.group(0,y,z,0,()=>{
    locks(m,p,c,hue);
    const {reach=1,mane=1}=p.form||{};
    if(fish) {
      m.sweep([[0,-.21,0,.146,c],[.011,-.36,.028,.184,0x42bda8],[-.115,-.51,.079,.125,c],
        [-.263,-.466,.156,.081,k],[-.318,-.331,.269,.036,k]],8);
      for(const d of sides){
        const lean=.055*Math.sin(t*4+.4*d);
        vaneTip(m,[-.319,-.359,.254],[-.374+d*.078,-.274,.316],
          [-.429+(d*.152+lean)*reach,-.136,.291+d*.107],[.06,-.026*d,0],0x73e6cf,c);
      }
      for(let i=0;i<5;i++)vaneTip(m,[-.087,-.365,.14],
        [-.144+.054*i,-.439,.178],[-.207+.069*i,-.511,.201],
        [.04,0,.008],i%2?0x57d7ca:0x5494cb,0x213e78);
      m.ellipsoid(0,-.191,.061,.153,.138,.146,skin,8,5);
    } else {
      if(wrapped){
        m.lathe([[-.687,.004,.004,c,-.14],[-.646,.091,.093,c,-.107],[-.551,.116,.118,c,-.06],
          [-.508,.066,.083,c,-.04],[-.422,.146,.131,c],[-.341,.112,.118,c],
          [-.243,.163,.151,c],[-.143,.101,.116,c],[-.102,.01,.01,c]],13,true);
        for(let i=0;i<3;i++){
          const y=-.196-i*.145,r=.155-i*.022;
          m.group(0,y,-.021*i,0,()=>m.lathe([[-.103,r*.82,r*.84,0xb78b6b],
            [-.096,r*.91,r*.917,0xe9bb93],[-.091,r*.941,r*.933,0xf8dcb7],
            [-.078,r*.982,r*.96,0xb58b73],[-.069,r*1.02,r,c],[-.04,r*1.11,r*1.062,c],
            [.001,r*1.01,r,pearl],[.053,r*.839,r*.882,c]],12,true),1,.23,(i%2?.47:-.38));
        }
      }else{
        robe(m,p,c,ruin?0x624025:tiny?pearl:lamp?gold:k,{
          pleats:ruin?9:flow?5:blossoms?8:bride?11:7,
          width:golden||lamp?.146:bride?.284:tiny?.197:.214,
          length:flow||ruin?.442:tiny?.532:lamp?.343:blossoms?.499:bride?.681:.569,
          wind:ruin?.247:bride?.108:flow?.393:tiny?.037:trailing?.07:blossoms?.062:.402,
          ragged:ruin
        });
        if(blossoms||tiny||golden)for(const d of sides){
          const end=golden?-.612:tiny?-.629:-.648;
          const leg=golden?skin:tiny?0x73314c:0xe5b773;
          m.curve([[d*.067,-.273,0,.062,leg],[d*.086,-.469,-.027,.057],
            [d*.113,end+.042,-.043+.079*d*p.step,.032],[d*.117,end,-.026,.037],
            [d*.171,end,.055,.023]],7);
        }
      }
      if(golden||lamp) {
        m.frustum(0,-.292,0,.194,.175,.054,gold,10);
        bead(m,0,-.284,.162,.049,0xa03147);
      }
      if(blossoms) for(let i=0;i<8;i++) leaf(m,0,-.158,0,i*.785,.367,i%2?0x99c633:green,-1.106,.5);
      if(golden) for(let j=0;j<3;j++)m.curve([[-.104,-.193-.041*j,.081,.024,0xd7461a],
        [-.03,-.263-.055*j,.149,.032,c],[.151,-.247-.047*j,.093,.016,0xfeaf2b]],7);
    }
    if (!wrapped) for (const d of sides) {
      const elbow=[d*(flow?.186:.228),-.276+hit*.093,.03];
      const tip=[d*(flow?.072:bride?.176:tiny?.302:.298),-.214+wind*d+.16*hit+(blossoms?.139:0),
        (bride||ruin?.256:tiny||flow?.236:.166)+hit*.271];
      const sleeve=bride||ruin||tiny||flow;
      m.curve([[d*.093,-.166,-.037,.053,c],[d*.159,-.195,0,.072,c],
        [...elbow,.047,c],[...tip,sleeve?.068:.032,sleeve?c:skin]],8);
      if(sleeve)streamer(m,p,[[tip[0],tip[1]+.004,tip[2]-.037,.064],
        [elbow[0]*1.19,elbow[1]-.028,elbow[2]+.126,.082],[elbow[0]*1.26,elbow[1]-.174,-.011,.053],
        [elbow[0]*1.37,elbow[1]-.158,-.156,.003]],c,shade(c,.825),d);
      const [a,b,f]=tip;
      m.ellipsoid(a,b,f+.023,.052,.041,.066,skin,7,4);
      for(let i=-1;i<=1;i++){
        const extra=(ruin||bride?.046:.009)*reach;
        m.curve([[a+i*.024,b,f+.037,.015,skin],[a+i*.031,b+.019,f+.067+extra,.013,skin],
          [a+i*.039,b-.012-extra,f+.093+extra,.004,ruin?gold:skin]],5);
      }
      if(lamp) m.frustum(a,b-.044,f-.024,.059,.067,.028,gold,8);
    }
    portrait(m,skin,lamp?.01:0);
    if(hood||wrapped) {
      mantle(m,p,c,tiny?pearl:wrapped?0xd69866:ruin?0x754731:k,
        {ruin,wrap:wrapped,veil:tiny,tip:wrapped?.013:flow?-.182:tiny?.077:-.138});
      if(flow||ruin)streamer(m,p,[[0,.204,-.049,.074],[-.101,.246,-.144,.087],
        [-.226,.268,-.228,.053],[-.293,.253,-.318,.04],[-.37,.31,-.361,.002]],c,k,0);
      if(wrapped) {
        for(const d of sides)vaneTip(m,[0,.235,0],[.056*d,.324,-.016],
          [.139*d,.394,-.074],[.071,.009,0],c,0xdba079);
        m.frustum(0,.26,0,.081,.072,.041,0xbf9172,8);
      }
    } else {
      m.ellipsoid(0,.102,-.067,.277,.197,.237,golden?c:hue,11,6);
      if(!golden)for(let i=0;i<7;i++) {
        const a=1.24+.626*i;
        const x=.219*Math.sin(a),z=.224*Math.cos(a),mote=wind*(i%2?1:-1);
        const length=bride?1.32:fish?.79:1,spread=(fish?.39:.297)*mane;
        streamer(m,p,[[x*.62,.166,z*.673,.08],[x,.058,z,.091],[x*1.124,-.143*length,z-.068,.083],
          [x*1.06+mote,-.252*length,z-spread*.62,.067],[x*1.24,-.343*length,z-spread*1.13,.044],
          [x*1.4+mote,-.247*length,z-spread*1.45,.025],[x*1.13,-.291*length,z-spread*1.67,.001]],hue,shade(hue,1.357),i);
      }
      if(!golden){
        for(const d of sides)m.curve([[-.067,.203,.04,.042,hue],[.053*d-.039,.192,.126,.066,shade(hue,1.21)],
          [.171*d,.123,.141,.049,hue],[.202*d,.027,.12,.028,hue],[.167*d,-.027,.152,.002,hue]],8);
      }
      if(lamp) {
        m.ellipsoid(-.117,.218,-.157,.152,.14,.156,hue,8,6);
        m.frustum(-.114,.274,-.173,.119,.124,.054,gold,8);
        flame(m,hue,-.138,.282,-.225,-1,wind);
      } else if(golden) {
        for(let i=-1;i<=1;i++) flame(m,i%2?c:gold,.141*i,.127-.069*i*i,-.04,i===-1?-1:1);
      } else if(blossoms||bride||fish) {
        rosette(m,0,.222,0,.353,green,8,-.104,.319);
        blossom(m,-.161,.174,.112,.109,fish?gold:pearl);
        if(fish) blossom(m,.142,.19,.114,.093,pearl);
      }
    }
    face(m,.19,.013,.09,.046,ruin,ruin||hood&&!tiny&&!flow?gold:null,tiny||golden);
    if(fish) badge(m,0,-.237,.278,.116,gold,5);
  },1,.163*hit,.062*p.step);
}

export function imp(m,p) {
  const {key,t,hit}=p;
  if (key==='pelesit') {
    chitin(m,p);
    m.group(0,.381,-.048,0,()=>{
      m.frustum(0,.103,0,.126,.128,.219,0x39caca,8);
      m.frustum(0,.229,0,.127,.066,.055,ice,8);
      m.frustum(0,.284,0,.061,.079,.072,bronze,8);
    },1,-.311);
  } else if (key==='bajang') {
    prowler(m,{...p,key:'bajang_fox',c:0x764071,k:0x9d5baf});
    flame(m,0x4f315a,-.352,.418,-.318,-1,.062*Math.cos(t*4));
    for(const d of sides) bead(m,d*.158,.372,.287,.048,gold);
  } else {
    const roots=key==='jembalang',rust=key==='jenglot',flask=key==='polong';
    const c=roots?0x9d5426:rust?0xaa5c3c:flask?0xc93961:0x573373;
    brute(m,{...p,key:'toyol',unarmed:true,c,k:shade(c,1.43)});
    if (flask) {
      m.curve([[0,.309,-.152,.029,c],[.197,.248,-.323,.031],
        [.446,.379,-.322,.031],[.456,.562,-.211,.021]],7);
      m.sweep([[.456,.562,-.211,.011,c],[.429,.612,-.231,.079,c],[.353,.689,-.261,.004]],6);
      m.ellipsoid(.285,.527,.286,.111,.123,.106,0x77b332,8,5);
      m.frustum(.285,.664,.286,.049,.049,.135,0xd1e23c,8);
    } else if (rust||roots) {
      for(let i=-2;i<=2;i++) {
        const a=1.141*i,x=.242*Math.sin(a),z=-.179*Math.cos(a);
        m.sweep([[x*.63,1.01,z,.094,c],[x,.983,z,.126,c],[x*1.411,.727,z,.086,rust?0x492d26:c],[x*1.366,.394,z-.119,.007,0x673627]],6);
      }
      if(roots){
        rosette(m,0,1.091,0,.209,green,6,.426);
        for(const d of sides){
          m.curve([[d*.147,.997,.059,.079,0x773a22],[d*.22,1.089,.078,.057,0xca8c46],
            [d*.184,1.21,.113,.004]],8);
          leaf(m,d*.24,.42,.076,1.491*d,.18,green,.624);
        }
      }else{
        for(let i=-3;i<=3;i++){
          const x=.086*i;
          m.curve([[x*.36,1.06,-.026,.066,hair],[x,.95-.011*i*i,.228-.022*i*i,.055,0x653622],
            [x-.049,.873-.049*i*i,.287-.02*i*i,.031],[x-.09,.853-.046*i*i,.258-.013*i*i,.007]],7);
        }
        for(let j=0;j<10;j++)leaf(m,0,.393,0,j*.628,.347,0x884523,-.593,.313);
      }
    } else {
      m.ellipsoid(-.267,.466,-.223,.181,.241,.191,0xac6549,8,6);
      for(let i=-1;i<2;i++)bead(m,-.287+.066*i,.633-.016*i*i,-.243,.061,0xad62e9);
      m.curve([[0,1.001,.141,.068,c],[-.106,1.096,.097,.083],[-.067,1.147,.019,.062],[.063,1.233,0,.004]],9);
      badge(m,0,.459,.253,.103,gold);
    }
  }
}
