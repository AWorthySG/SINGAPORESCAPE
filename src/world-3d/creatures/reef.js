import { sail, streamers, ribbonFins } from './fins.js';
import { eye, cheek, pearl, gold, dark, sides, shade, swoop } from './shapes.js';
import { bead, badge } from '../../preview-3d/models/figure.js';

// Fin rays fan out from the peduncle and flex with its second wave.
function fin(m,x,y,z,w,h,d,c,k) {
  const a=[x,y,z];
  for(let i=0;i<4;i++) {
    const edge=u=>[x+u*w,y+u*h,z-d*(1-.291*Math.cos(Math.PI*u))];
    m.tri(a,edge(i/4),edge((i+1)/4),i%2?c:k);
    if (i===3) m.rod(...a,...edge(1),.012,k,5);
  }
}
export function shoal(m,p) {
  const {key,t,hit}=p;
  const s=Math.sin(t*5.3),f=Math.cos(t*4.7), skipper=key==='mudskipper', sea=key==='dugong';
  const koi=key.endsWith('koi'), dart=/todak|halfbeak|shard_lancer/.test(key), sword=key==='todak'||key==='shard_lancer';
  const tall=/gourami|bannerfish|scat|archerfish/.test(key), carp=key==='wild_arowana', head=key==='toman_snakehead';
  const banner=key==='coral_bannerfish';
  const c=banner?0xffa023:key==='cloud_koi'?0xff9431:skipper?0xc9983a:sea?0x70b1cb:key==='archerfish'?0xf5aa27:head?0xb7b344:p.c;
  const k=shade(c,1.36), finC=banner?0x332539:carp?0xd1443c:koi?pearl:skipper?0x346381:shade(c,.663);
  const dx=sea?.293:skipper?.243:dart?.144:tall?.169:.206,dy=tall?.298:dart?.167:sea?.251:.218;
  const y=skipper?.222+Math.abs(p.step)*.087:.486+.066*Math.sin(t*3);
  m.group(0,y,.186*hit,-.172+.184*s,()=>{
    m.ellipsoid(0,0,0,dx,dy,.472,c,12,7);
    m.ellipsoid(0,-dy*.37,.043,dx*.937,dy*.687,.416,sea?k:pearl,10,6);
    const tx=.211*Math.sin(t*5-1.72),ty=.038*f;
    m.group(0,.008,-.265,-s*.314,()=>{
      m.ellipsoid(0,0,-.131,dx*.584,dy*.6,.217,c,8,6);
      for (const d of sides) {
        if(!sea) m.ellipsoid(tx*.571,.106*d,-.349,.043,koi?.136:.091,.133,finC,7,4);
        if (sea) fin(m,0,.033,-.291,.262*d,.066*f,.237,finC,k);
        else fin(m,0,0,-.211,tx,ty+.221*d,koi?.415:.292,finC,k);
      }
    },1,f*.241);
    if (banner||skipper||tall) sail(m,p,dy,finC,c);
    else if (!sea) {
      const tallFin=sword?.326:tall?.112:.085;
      for (let i=0;i<6;i++) {
        const a=.191-.083*i;
        const r=tallFin*(1-i*.112);
        const foot=dy*(.893-i*.049);
        const u=[0,foot,a],tip1=[0,dy+r,a-.086],tip2=[0,dy+r-.011,a-.17];
        m.tri(u,tip1,tip2,i%2?finC:c);
        m.rod(...u,...tip1,.012,skipper?gold:finC,5);
      }
    }
    for (const d of sides) {
      const eyeY=skipper?.218:.051,eyeX=skipper?.093:.721*dx;
      if(skipper) m.ellipsoid(eyeX*d,eyeY,.274,.094,.094,.103,gold,8,5);
      eye(m,eyeX*d,eyeY,skipper?.354:.314,sea?.033:skipper?.064:.05,head||key==='shipwake_trevally');
      if (sea||koi) cheek(m,d*dx*.742,-.014,.319,.031);
      if (tall||head||carp||koi) for (let i=0;i<3;i++) {
        const z=.152-.179*i,h=(i===1?1:.885);
        if (key==='harbour_scat'||head||carp||koi) {
          const b=key==='harbour_scat'?0x644138:koi?0xfff5cf:carp?0xff872b:0x3b4627;
          for (let j=0;j<2;j++) m.ellipsoid(d*dx*h*(j?.783:.949),dy*(.14+.428*j),z+j*.035,.029,.051,.054,b,6,4);
        } else {
          m.group(0,0,z,0,()=>{
            m.ellipsoid(dx*h*.736*d,.018,0,dx*.294,dy*.891,.036,i===1&&banner?pearl:banner||key==='archerfish'?dark:shade(c,.46),8,6);
          },1,.214);
        }
      }
      if(sea||skipper) {
        m.ellipsoid(dx*d,-.133+.046*s,.055,sea?.089:.078,.07,.18,sea?finC:gold,8,5);
        if (sea) m.ellipsoid(.052*d,-.076,.433,.097,.082,.06,0xf5d7bc,8,5);
      } else {
        fin(m,d*dx*.821,-.049,.12,d*(.15+s*.058),-.141,.139,finC,k);
        if(key==='pandan_gourami'||koi) swoop(m,[[d*.072,-.108,.19],[d*.153,-.31,.037],[d*(.211+f*.064),-.37,-.17]],.018,finC);
      }
      if (koi) {
        if (key==='solstice_koi') {
          m.frustum(0,.254,.151,.119,.081,.063,0x218d83,9);
          m.frustum(0,.311,.151,.054,0,.121,gold,6);
        }
        streamers(m,p,d,s);
        m.rod(.112*d,.27,.228,.152*d,.296,.277,.018,gold);
        swoop(m,[[.043*d,-.024,.448],[.212*d,-.053,.43],[.293*d,.086+s*.059,.324]],.022,gold);
      }
    }
    if(dart) {
      m.group(0,.002,.417,0,()=>m.frustum(0,.189,0,.05,.003,sword?.455:.389,key==='shard_lancer'?0x96f5ff:0x244679,6),1,1.57);
      m.rod(0,.145,.167,0,.068,-.296,.014,0xffc455,6);
    } else if (!sea) {
      m.ellipsoid(0,-.029,.464,.064,.041+hit*.02,.021,dark,8,5);
      m.ellipsoid(0,-.048,.476,.041,.018,.014,0xe56261,7,4);
      if(key==='archerfish'&&hit>.06) for (let i=0;i<3;i++) bead(m,0,.048*i,.519+i*.253*hit,.041,0x5fc8ff);
    }
    if(banner) m.curve([[0,-.194,.131,.096,dark],[0,-.317,-.016,.075,0xff8823],[.026*s,-.412,-.252,.026],[.081*s,-.433,-.517,.001]],8);
    if(carp||key==='shipwake_trevally'||dart||sea)for(const d of sides){
      m.curve([[d*dx*.641,.051,.346,.009,sea?pearl:gold],[d*dx*.961,.044,.082,.018],
        [d*dx*.922,.038,-.151,.014],[d*dx*.592,.013,-.35,.003]],6);
      if(carp&&!m.coarse)for(let i=-2;i<=2;i++)m.group(d*.184,.006,i*.091,d*1.57,()=>{
        m.curve([[-.057,.023,0,.01,0xb85125],[0,-.029,.006,.012],[.047,.016,0,.006]],5);
      });
    }
  },1,(skipper?.108:-.091)+.093*f+hit*.166, .115*s);
}

export function ray(m,p) {
  const {t,hit,key}=p,glass=key==='stormglass_ray',jetty=key==='id_sekupang_ray',c=jetty?p.c:glass?0x299eb7:0xeeb26e,spots=jetty?p.k:glass?0x9bfcff:0xb16a36;
  m.group(0,.463+.052*Math.sin(4*t),hit*.177,0,()=>{
    const tail=.157*Math.sin(t*6);
    m.ellipsoid(0,0,0,.247,.12,.399,c,10,6);
    m.ellipsoid(0,-.045,.091,.214,.089,.301,pearl,9,6);
    for (const d of sides) {
      const a=[0,.026,.371],b=[d*.191,.091,.092],e=[0,0,-.392];
      const tip=[d*.73,.069+.218*Math.sin(t*5),-.056+tail*.25];
      const ridge=[.47*d,.059+.623*tip[1],.087];
      m.tri(a,b,ridge,c);m.tri(b,ridge,e,c);m.tri(ridge,e,tip,c);
      m.tri(ridge,a,tip,shade(c,1.24));
      m.curve([[...a,.029,c],[...ridge,.046,shade(c,1.263)],[...tip,.014]],8);
      if(!m.coarse)for(let j=0;j<4;j++)bead(m,d*(.188+.077*j),.102+.469*tip[1],.157-.028*j,.02,jetty?0xb6efff:pearl);
      m.tri(a,b,e,c);m.tri([0,-.077,.283],tip,[0,-.061,-.311],pearl);
      for(let i=0;i<3;i++){
        const f=.37+i*.172;
        const x=tip[0]*f,y=tip[1]*f+.089*(1-f);
        m.ellipsoid(x,y,.014-.037*i,.084-.017*i,.017,.061-.012*i,spots,7,4);
      }
      eye(m,d*.111,.071,.235,.046);
      cheek(m,d*.154,.04,.221,.026);
      if(jetty) m.curve([[...tip,.03,c],[d*.765,tip[1]+.087,-.14,.024,c],[d*.712,tip[1]+.139,-.25,.004,spots]],5);
      if(glass) m.group(...tip,0,()=>m.frustum(0,.06,0,.035,0,.161,0xd3ffff,4),1,-.44,-.71*d);
    }
    m.curve([[-.058,.054,.343,.012,dark],[0,.028,.389,.016],[.058,.054,.343,.012]],6);
    swoop(m,[[0,0,-.289],[tail*.481,.096,-.547],[tail,.305+hit*.156,-.574],[tail,.447,-.416+hit*.47]],.044,c);
    if(glass) badge(m,0,.126,.052,.071,pearl);
  },1,-.374+.254*hit);
}

export function ribbon(m,p) {
  const {t,hit,key}=p, seahorse=key==='spotted_seahorse', voided=key==='void_eel';
  const c=seahorse?0xfaba38:voided?0x602693:p.c, k=shade(c,1.477),finC=seahorse?0xee772f:voided?0xb758f7:0xe74347;
  const a=.119*Math.sin(3.8*t),x=seahorse?.013:.111+a, y=.895+.036*Math.sin(4*t)-.216*hit,z=.112+.443*hit;
  const r=seahorse?.147:.111;
  const rows=[[.029,0,0,c,.021,0,-.001],[.12,r*.723,r,c,.01,0,.127],[.264,r,r,c,-.014,0,.145+a*.288],
    [.491,r*.91,r*1.181,c,.016,0,-.076-a*.41],[.639-hit*.163,r*.971,r*1.174,c,z*.479,0,-.164-a*.47],
    [y,r,r,k,z,0,x],[y+.016,0,0,k,z,0,x]];
  m.curve(rows.map(([y,r,,color,z,,x])=>[x,y,z,r,color]),10);
  ribbonFins(m,p,rows,finC);
  const tail=[[.145,.167,.013],[.093,.101,.017],[-.161,.091,.01],[-.306,.142,.012],[-.373,.268,-.078]];
  if(seahorse) tail.push([-.294,.312,-.116],[-.196,.268,-.112],[-.194,.211,-.04]);
  else tail.push([-.376+a,.366,-.19]);
  m.curve(tail.map((v,i)=>[...v,.103*(1-i/tail.length),c]),8);
  for(let i=2;i<rows.length-1;i++) {
    const [b,w,h,,q,,l]=rows[i],r2=rows[i+1];
    const u=[l,b,q-h],v=[r2[6],r2[0],r2[4]-r2[2]];
    m.tri(u,[l-.117,b+.1,q-h-.139],v,finC);
    m.rod(...u,...v,.037,finC,6);
    for(const d of sides) bead(m,l+w*d,b,q+.014,.033,voided?0xe3adff:finC);
  }
  m.group(x,y,z,0,()=>{
    m.ellipsoid(0,0,.081,.223,.163,.207,c,10,6);
    for(const d of sides) {
      eye(m,.118*d,.037,.242,.048,voided);
      if(voided) m.frustum(.072*d,-.09,.247,0,.03,.118,pearl,5);
      if(!seahorse) swoop(m,[[.043*d,.083,.031],[.099*d,.261,-.018],[.173*d,.233+a*.331,-.171]],.021,finC);
      else m.frustum(.061*d,.161,.017,.056,.008,.156,gold,6);
    }
    if(seahorse) {
      m.rod(0,-.037,.219,0,.003,.403,.066,c,7);
      m.ellipsoid(0,.002,.403,.079,.077,.049,finC,7,4);
      bead(m,0,.009,.419,.039,dark);
    }
  });
}

export function squid(m,p) {
  const {t,hit,key}=p, dusky=p.art==='dusky_reef_squid',opal=p.art==='wildform_longfin_reef_squid';
  const c=dusky?0xb53155:opal?0xf76287:key==='tideweaver'?0x588ad9:0xf68446,k=shade(c,1.47);
  m.group(0,.611+.087*Math.sin(4*t),.134*hit,0,()=>{
    m.lathe([[-.199,0,0,c],[-.031,.231,.237,c],[.056,.239,.238,k],[.077,.244,.242,c],
      [.373,.144,.157,c,-.054],[.461,0,0,k,-.116]],10,true);
    for (const d of sides) {
      m.group(.103*d,.247,-.051,0,()=>{
        m.ellipsoid(.078*d,0,0,.137,.213,.083,k,12,6);
        m.curve([[.146*d,-.145,.031,.019,c],[.204*d,.04,.032,.017,gold],[.12*d,.195,0,.003]],5);
      },1,-.23,-d*.177);
      eye(m,.107*d,-.02,.202,.059);
      for(let i=0;i<4;i++) {
        const a=.132+i*1.36, y=-.36+Math.cos(t*6+i)*.069;
        const end=[d*(.217+.136*Math.sin(a+t*3)),y+.104,Math.cos(a)*.244+.318*hit];
        m.curve([[d*.063,-.039,Math.cos(a)*.131,.049,i%2?k:c],[d*.119,y*.753,Math.cos(a)*.178,.043],
          [d*.233,y,Math.cos(a)*.213+hit*.167,.033,k],[...end,.009]],7);
        if(!m.coarse&&i%2)bead(m,d*.225,y+.027,Math.cos(a)*.213+hit*.167+.007,.026,pearl);
      }
    }
    for(let j=0;j<3;j++)for(let i=-1;i<=1;i++)
      bead(m,i*(.107-.016*j),.124+.078*j,.217-.033*j-.031*i*i,.022+(i+j)%2*.007,dusky?gold:j%2?0xffddb0:pearl);
  },1,-.217+hit*.374);
}
