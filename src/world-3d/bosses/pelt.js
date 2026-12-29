import {contour,marking} from '../creatures/contour.js';
import {pinna} from '../../preview-3d/models/pelage.js';
import {bristle,finish,surface} from '../../preview-3d/surfaces.js';
import {leopardFace} from './leopard.js';
import {flash} from './squall.js';
import {scroll} from './brush.js';
import {joint,shade,sides,brass,gem,gold,gleam,pink,ice,red,cream,slate,blossom} from './forms.js';
import {tuft,gaze,sculpture,ink,snow} from './finish.js';

export function catKind(key){
  const moon=key==='equinox_merlion',clock=key==='parade_clockwork',nian=key==='nian_beast',jasper=key==='jasper_dharma';
  const royal=moon||clock||nian||jasper;
  const storm=key==='black_squall',shadow=key==='shadow_panther',ash=key==='ashen_huntsman';
  const matron=key==='rattan_matron',jackal=key==='iron_dune_jackal',harimau=key==='harimau_jadian';
  const sultan=key==='my_gambier_sultan',cloud=key==='my_cloud_leopard';
  return {moon,clock,nian,jasper,royal,storm,shadow,ash,matron,jackal,harimau,sultan,cloud,
    hunter:storm||shadow||ash||cloud,tiger:ash||sultan||harimau,bite:moon||nian||jackal,
    cat:matron||jackal,band:matron||jackal||harimau};
}
function tigerFace(m,p,s){
  const {c,k}=p;
  const fur=s.storm||s.shadow?0x433957:s.cloud?0xffefbe:cream;
  const bright=s.hunter?(s.storm?ice:s.shadow||s.cloud?0xffbb5c:0x4c2883):ink;
  const skull=contour(m,[[-.246,0,0,0],[-.179,.178,-.113,.167],
    [-.073,.251,-.164,.223],[.014,.269,-.193,.213,-.085],
    [.096,.249,-.171,.196,-.112],[.162,.209,-.158,.154,-.094],
    [.209,.151,-.113,.107],[.25,.087,-.097,.057],[.271,0,-.024,-.024]],
    c,{n:20,back:shade(c,1.107),belly:fur,bib:-.291});
  for(const d of sides){
    if(!s.cloud){
      const point=s.cat||s.storm||s.shadow;
      m.group(.171*d,.156,-.016,.423*d,()=>{
        pinna(m,d,point?.091:.083,point?.133:.084,point?c:k,s.shadow?0x765d96:pink,point?1.123:.096);
      },1,-.17,-.412*d);
    }
    if(s.shadow){
      marking(m,skull,[[.218,.277*d,.001],[.174,.286*d,.016],[.113,.487*d,.022],
        [.043,.523*d,.018],[.008,.407*d,.001]],0xaa4dd7);
      marking(m,skull,[[.219,.712*d,.002],[.162,.847*d,.016],[.09,1.005*d,.001]],0xed78ee);
      for(let i=0;i<3;i++){
        const x=.127+i*.045;
        m.curve([[d*x,.057-i*.047,.148,.039,c],[d*(x+.047),.066-i*.054,.092,.066,c],
          [d*(x+.098),.087-i*.065,-.013,.038,shade(c,1.31)],
          [d*(x+.133),.144-i*.082,-.109,.002,k]],8);
      }
      m.curve([[.071*d,.159,.153,.022,c],[.083*d,.208,.099,.047,k],
        [.102*d,.254,-.007,.042,k],[.139*d,.291,-.103,.025,p.accent],
        [.158*d,.346,-.188,.002,p.accent]],8);
      m.curve([[.081*d,.191,.151,.003,k],[.107*d,.243,.091,.009,p.accent],
        [.127*d,.288,-.013,.008,0xf6a4ff],[.155*d,.311,-.11,.001,0xffccfe]],6);
    }
    if(s.tiger||s.cat){
      for(let i=0;i<3;i++){
        const z=-.084+.089*i;
        marking(m,skull,[[z,.001,.017],[z+.041,d*.484,.024],
          [z+.026,d*.916,.011],[z+.051,d*1.176,.001]],k);
        marking(m,skull,[[-.156,d*(1.217+.366*i),.001],[-.078,d*(1.319+.349*i),.026],
          [.027,d*(1.385+.331*i),.036],[.114,d*(1.524+.266*i),.024],
          [.159,d*(1.568+.241*i),.001]],k);
      }
      if(!s.cat)for(let i=0;i<3;i++)m.curve([[d*.173,.041-i*.061,.129,.05,fur],[d*.233,.013-i*.069,.131,.044,fur],
        [d*.326,-.043-i*.079,.059,.002,fur]],7);
    }
    const [x,y,z]=skull(.226,d*1.18,-.003);
    m.group(x,y,z,d*.547,()=>{
      m.ellipsoid(0,0,-.012,.063,.051,.026,shade(c,.493),11,6);
      gaze(m,0,0,.008,s.cat?.046:.041,0,s.cat?0x60add2:bright===ink?0xb66b2d:bright,0,.781);
      m.curve([[-.061*d,.007,.003,.001,ink],[-.017*d,.034,.018,.012,ink],
        [.036*d,.053,.003,.014,ink],[.085*d,.069,-.027,.002,ink]],6);
      m.curve([[-.044*d,-.027,.004,.002,fur],[0,-.041,.006,.008,fur],
        [.055*d,-.021,-.003,.001,fur]],6);
    });
    if(s.hunter&&!s.cloud) {
      if(s.storm){
        flash(m,[[.082*d,.225,.093],[.062*d,.179,.181],[.023*d,.182,.193],[.073*d,.133,.214],[.011*d,.087,.243]]);
        flash(m,[[.281*d,.063,.091],[.221*d,.009,.179],[.239*d,-.006,.15],[.187*d,-.048,.196]]);
        m.curve([[.008*d,.038,.269,.019,0x1f202a],[.154*d,.104,.222,.036,0x2c2c46],[.241*d,.151,.057,.026,0x474669],
          [.289*d,.216,-.104,.002,0x7684a6]],9);
        continue;
      }
      const mane=s.ash?p.accent:k;
      for(let j=0;j<3;j++)scroll(m,d*.184,.151-.081*j,-.067,d,.773-.058*j,
        s.ash?0x783798:0x5d306e,s.ash?0xc788ff:0xa864de,d*(.326-.326*j),d*.973);
      for(let i=0;i<3;i++)m.group(d*(.097+.066*i),.146-.063*i,-.084,0,()=>{
        tuft(m,0,0,0,.911,d,mane,s.ash?0xe3adff:p.accent,-d*.516);
      },1,-1.2+.144*i);
    }
  }
  if(s.shadow)m.curve([[0,.153,.184,.012,k],[0,.207,.117,.048,0xa944ce],
    [0,.287,.042,.039,0xca6bfa],[0,.334,-.057,.022,0xff96f7],[0,.385,-.122,.002,0xffccff]],9);
  if(s.cloud)leopardFace(m,c,skull);
  if(s.sultan){
    for(const d of sides)for(let j=0;j<3;j++)tuft(m,.139*d,.141-j*.079,.051,.747,d,0xff9f25,cream,-d*1.235);
  }
  if(s.matron)blossom(m,.181,.161,.145,.118,0x609dee);
  if(s.jackal){
    m.lathe([[.108,.29,.23,brass],[.119,.29,.232,slate],[.191,.241,.19,ink],[.204,.223,.187,brass],
      [.214,.206,.157,ink],[.256,.157,.104,slate],[.273,0,0]],14);
    gem(m,0,.177,.219,.102,red);
  }
}
function muzzle(m,p,s,chip){
  const {drive,prep,beat}=p;
  const fur=s.storm||s.shadow?0x413d5e:cream;
  const nose=s.jackal?.399:s.matron?.317:s.shadow?.322:s.storm?.343:.351;
  const open=chip?.011:.152*prep+.489*drive+(s.cloud?.181:.042);
  contour(m,[[.094,0,-.046,-.046],[.153,.137,-.141,.062],[.229,.127,-.126,.056],
    [nose-.077,.116,-.128,.021],[nose-.039,.106,-.117,.004],
    [nose-.008,.069,-.103,-.027],[nose+.007,0,-.061,-.061]],
    fur,{n:18,back:p.c,belly:shade(fur,.776)});
  m.group(0,-.109,.109,0,()=>{
    contour(m,[[-.036,0,0,0],[.034,.124,-.067,.029],[.081,.119,-.084,.019],
      [nose-.163,.087,-.074,.009],[nose-.124,.069,-.051,.004],
      [nose-.106,0,-.021,-.021]],fur,{back:ink,belly:shade(fur,.775)});
    if(open>.067){
      m.ellipsoid(0,0,nose-.239,.079,.019,.093,ink,12,6);
      m.ellipsoid(0,.009,nose-.174,.059,.026,.052,0xd34b6d,10,6);
    }
  },1,open);
  for(const d of sides){
    m.curve([[0,-.063,nose+.004,.002,ink],[.028*d,-.097,nose,.005,ink],
      [.069*d,-.111,nose-.019,.007,ink],[.103*d,-.09,nose-.056,.002,ink]],5);
    if(!chip&&(!s.cat||s.jackal))surface(m,finish.horn,()=>{
      m.curve([[d*.079,-.092,nose-.042,.018,snow],[d*.079,-.126,nose-.038,.016,cream],
        [d*.074,-.151-.023*open,nose-.047,.001,cream]],7);
    });
    if(!chip||!s.ash)surface(m,bristle,()=>{for(let i=-1;i<=1;i++){
      const tint=s.storm?0x6097bd:s.ash||s.shadow?p.accent:ink;
      m.curve([[.083*d,-.062+.016*i,nose-.018,.0032,tint],[.171*d,-.044+.03*i,nose+.006,.0024,tint],
        [.276*d,-.068+.047*i,nose-.044,.0015,tint],[d*.343,-.093+.053*i+.014*beat,nose-.066,.0003,tint]],5);
    }});
  }
  surface(m,finish.wet,()=>{
    const top=s.storm?0x83364e:s.shadow?0x251931:0x733746;
    m.lathe([[-.063,0,0,ink,nose],[-.04,.031,.022,ink,nose+.004],
      [-.02,.051,.024,top,nose],[-.002,.056,.02,top,nose-.008],
      [.011,.037,.021,top,nose-.012],[.016,0,0,top,nose-.019]],14,true,true);
    if(!m.coarse)for(const d of sides)m.ellipsoid(.029*d,-.022,nose+.019,.012,.007,.006,ink,7,4);
  });
  if(s.cloud&&!chip&&drive>.29){
    for(const d of sides){
      const x=d*.13*drive;
      m.curve([[d*.033,-.083,.273,.012,cream],[x,-.138,.454,.032,ice],
        [2*x,-.151,.634*drive+.167,.017,cream],[2.4*x,-.048,.683*drive+.14,.004,ice]],7);
    }
  }
}
export function catFace(m,p,s){
  sculpture(m,'coat/'+p.key+'/'+p.c,q=>tigerFace(q,p,s));
  if(s.sultan)joint(m,p,2,0,.281,.129,.147,chip=>{
    if(!chip)m.group(0,.213,.013,0,()=>{
      m.frustum(0,0,0,.176,.18,.046,brass,13);
      for(let i=-2;i<=2;i++)m.group(0,.009,0,.778*i,()=>{
        m.curve([[0,0,.089,.036,brass],[-.01,.052,.126,.051,gold],[0,.128,.132,.004,gleam]],7);
      });
      blossom(m,-.073,.086,.16,.102,gold,0xff9433,7);
      blossom(m,.098,.063,.159,.081,0xff9126,0xffe288,6);
      gem(m,0,.016,.197,.038,0x13ac72);
    });
  });
  const chin=chip=>muzzle(m,p,s,chip);
  if(s.jackal)joint(m,p,1,0,-.073,.281,.094,chin);
  else if(s.storm||s.cloud||s.ash)joint(m,p,2,0,-.063,.274,.126,chin);
  else chin(false);
}
