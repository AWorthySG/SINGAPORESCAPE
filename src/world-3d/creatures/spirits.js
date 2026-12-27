// Folklore spirits. Loops trail the body and catch up with each lunge.
// All accessories follow their owner's local frame, including from behind.
import { wisps, locks } from './folklore.js';
import { eye, cheek, pearl, dark, gold, sides, shade, wing } from './shapes.js';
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
  if(!glow) m.ellipsoid(0,y-.054,z+.023,.044,angry?.014:.047,.017,dark,8,4);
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
  if(!beetle&&!lantern&&!water&&!vortex) mist(m,c,t,z);
  if (water) {
    m.ellipsoid(0,.084,0,.419,.047,.366,0x258fe6,10,4);
    m.ellipsoid(0,.117,0,.324,.036,.283,ice,10,4);
  }
  m.group(0,y,z,0,()=>{
    wisps(m,p,c,k);
    if(lantern) {
      m.frustum(0,.268,0,.144,.118,.101,0x9e2e22,10);
      m.frustum(0,-.259,0,.117,.144,.106,0xb2462b,10);
      m.rod(0,-.287,0,0,-.409,0,.017,gold,6);
      m.frustum(0,-.438,0,.079,.034,.154,0xd82d3b,8);
      for(let i=0;i<9;i++) m.group(0,0,0,i*.698,()=>m.ellipsoid(0,0,.19,.121,.251,.126,i%2?0xe3582b:c,8,6));
    } else m.ellipsoid(0,0,0,.309,.276,.277,c,12,7);
    face(m,lantern?.291:.254,.01,.119,.052,sharp,phantom?key==='penanggal'?0xffe06d:0xf23767:bat?gold:null,fog||water);
    if(water||phantom||key==='hantu_raya'||key==='will_o_wisp') flame(m,k,0,.162,-.081,1,.059*Math.sin(t*3));
    if(water||fog) for(let i=0;i<3;i++)bead(m,.342+.05*i,-.096+.091*Math.sin(t*4+i),.15,.037+i*.012,ice);
    if(vortex) {
      for(let j=-1;j<=1;j++) {
        const r=.242+j*.057;
        m.group(.037*j,-.292+j*.087,0,0,()=>m.frustum(0,0,0,r*.756,r,.102,j%2?k:c,12),1,.022,j*.129);
      }
      cloud(m,0xb6edff,-.107,.194,-.067,.131);
      m.tri([-.188,.163,.232],[-.303,.037,.22],[-.186,.068,.244],gold);
      m.tri([-.281,.066,.234],[-.303,-.05,.242],[-.194,.068,.234],gold);
    }
    if (beetle) {
      wing(m,.173,.047,-.082,.319,.348+.763*Math.sin(t*19),pearl);
      m.sweep([[0,.171,.012,.033,green],[.082,.427,.046,.026,green],[.216,.391,.081,.021,green]],6);
      bead(m,.216,.391,.081,.081,0xffdb29);
    }
    if (bat) {
      wing(m,.242,.086,.047,.373,.34+.491*Math.sin(t*8),0x713c92);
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
    if(!beetle&&!water&&!signal&&!vortex) for(const d of sides) {
      bead(m,.294*d,-.071+.063*Math.sin(t*5)*d,.126+hit*.213,.082,lantern?gold:k);
      if(sharp) flame(m,c,.179*d,.02,-.163,d);
    }
  },1,.23*hit);
}
const green=0x54833d;

export function spectre(m,p) {
  const {key,hit,t}=p,hood=/wraith|whisper|kum_kum/.test(key),ruin=key==='ruin_wraith';
  const bride=key==='langsuir',wrapped=key==='pocong', ghoul=key==='blackwater_ghoul';
  const lamp=key==='jinn',fish=key==='duyung',blossoms=key==='bunian',tiny=key==='hantu_kum_kum';
  const golden=key==='mambang_kuning',flow=key==='violet_whisper';
  const wind=.072*Math.sin(3*t);
  const c=ruin?0xb08254:flow?0xa670de:lamp?0x7744ab:golden?0xed8e18:tiny?0xf096b4:blossoms?0x70a837:hood?p.c:fish?0x45bdb2:ghoul?0x384945:0xffebd4;
  const k=shade(c,1.428),hue=lamp?0x4c2c88:ghoul?0x172434:fish?0x217d80:blossoms?0x4d7d32:golden?0xce5225:hair;
  const skin=lamp?0xae73dc:golden?0xffbf28:ghoul?0x59b9ac:wrapped?0xbd814c:hood&&!flow&&!tiny?0x271d30:flow?0xd6b2f4:pearl;
  const y=.734+wind-.089*hit,z=.233*hit;
  const trailing=lamp||flow||golden;
  if(trailing) mist(m,c,t,z);
  m.group(0,y,z,0,()=>{
    locks(m,p,c,hue);
    if(fish) {
      m.sweep([[0,-.21,0,.146,c],[.011,-.36,.028,.184,0x42bda8],[-.115,-.51,.079,.125,c],
        [-.263,-.466,.156,.081,k],[-.318,-.331,.269,.036,k]],8);
      for(const d of sides) m.ellipsoid(-.32+d*.079,-.287,.294,.092,.127,.074,k,7,5);
      m.ellipsoid(0,-.191,.061,.153,.138,.146,skin,8,5);
    } else {
      const base=trailing?.193:wrapped?.147:.313;
      m.lathe([[-.664,0,0,c,-.088],[-.569,base,.177,c,-.056],[-.503,base*.942,.189,k,-.026],
        [-.281,.179,.153,c],[-.129,.108,.127,c],[-.079,0,0]],10,true);
      if(wrapped)for (let i=0;i<3;i++) m.group(0,-.232-i*.143,-.022,0,()=>m.frustum(0,0,0,.181,.178,.051,0xb79276,9),1,-.054,i%2?.126:-.139);
      if(golden||lamp) {
        m.frustum(0,-.292,0,.194,.175,.054,gold,10);
        bead(m,0,-.284,.162,.049,0xa03147);
      }
      if(blossoms) for(let i=0;i<8;i++) leaf(m,0,-.158,0,i*.785,.367,i%2?0x99c633:green,-1.106,.5);
      if(hood&&!flow&&!tiny) for(let j=-2;j<=2;j++) m.frustum(.122*j,-.573,.113-.061*j*j,0,.073,.157+(j%2)*.111,c,6);
    }
    if (!wrapped) for (const d of sides) {
      const tip=[.288*d,-.284+wind*d+.163*hit,.161+hit*.265];
      m.rod(d*.116,-.149,-.01,...tip,.069,c,6);
      bead(m,...tip,.059,skin);
      if (lamp||tiny) bead(m,tip[0],tip[1]-.074,tip[2],.041,gold);
      if (ghoul||ruin) for (let i=-1;i<=1;i++) m.rod(...tip,tip[0]+i*.052,tip[1]-.041,tip[2]+.121,.011,skin,5);
    }
    m.ellipsoid(0,0,0,.226,.229,.213,skin,10,6);
    if(hood||wrapped) {
      m.ellipsoid(0,.031,-.035,.305,.291,.238,c,11,6);
      for (let i=0;i<13;i++) {
        const a=.4833*i;
        m.ellipsoid(.214*Math.sin(a),.228*Math.cos(a),.101,.081,.074,.072,i%2?k:c,7,5);
      }
      if(wrapped) {
        m.frustum(0,.314,0,.044,.124,.181,c,8);
        m.frustum(0,.243,0,.087,.086,.067,0xbf9172,8);
      }
    } else {
      m.ellipsoid(0,.102,-.067,.277,.197,.237,hue,11,6);
      for(let i=0;i<7;i++) {
        const a=1.24+.626*i;
        const x=.219*Math.sin(a),z=.224*Math.cos(a),mote=wind*(i%2?1:-1);
        m.sweep([[x*.62,.156,z*.672,.094,hue],[x,.051,z,.092,hue],[x*1.121,-.146,z-.061,.076,shade(hue,1.194)],
          [x*1.086+mote,-.249,z-.163,.069,hue],[x*1.241,-.361,z-.273,.046,hue],[x*1.432+mote,-.274,z-.365,.007,hue]],7);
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
      } else if(ghoul) leaf(m,0,.264,.091,1.3,.269,green,-.032);
    }
    face(m,.19,.013,.09,.046,ghoul||ruin,ruin||hood&&!tiny&&!flow?gold:null,tiny||golden);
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
