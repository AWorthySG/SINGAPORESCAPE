import {flash} from './squall.js';
import {scroll} from './brush.js';
import {joint,bead,shade,sides,brass,gem,gold,gleam,pink,ice,red,cream,slate,blossom} from './forms.js';
import {coronet,tuft,gaze,blush,sculpture,ink,snow,frown} from './finish.js';

export function catKind(key){
  const moon=key==='equinox_merlion',clock=key==='parade_clockwork',nian=key==='nian_beast',jasper=key==='jasper_dharma';
  const royal=moon||clock||nian||jasper;
  const storm=key==='black_squall',shadow=key==='shadow_panther',ash=key==='ashen_huntsman';
  const matron=key==='rattan_matron',jackal=key==='iron_dune_jackal',harimau=key==='harimau_jadian';
  const sultan=key==='my_gambier_sultan',cloud=key==='my_cloud_leopard';
  return {moon,clock,nian,jasper,royal,storm,shadow,ash,matron,jackal,harimau,sultan,cloud,
    hunter:storm||shadow||ash,tiger:ash||sultan||harimau,bite:moon||nian||jackal,
    cat:matron||jackal,band:matron||jackal||harimau};
}
function tigerFace(m,p,s){
  const {c,k}=p;
  const fur=s.storm||s.shadow?0x433957:s.cloud?0xffefbe:cream;
  const bright=s.hunter?(s.storm?ice:s.shadow?0xffbb5c:0x4c2883):ink;
  m.ellipsoid(0,0,0,.298,.249,.249,c,16,10);
  m.ellipsoid(0,-.114,.048,.259,.141,.209,fur,14,9);
  for(const d of sides){
    if(s.cat||s.storm||s.shadow){
      m.group(d*.181,.154,.003,0,()=>{
        m.curve([[0,-.038,-.043,.111,c],[.02*d,.044,-.007,.108,c],
          [d*.067,.16,-.019,.061,c],[d*.112,.204,-.037,.005,c]],10);
        m.curve([[.011*d,-.014,.061,.061,s.cat||s.storm?0xf28272:0x65578e],[.031*d,.054,.059,.051,s.storm?0xec7172:s.cat?0xffbb78:0x7e75b1],
          [.091*d,.171,-.004,.002,pink]],8);
      },s.storm?.774:1,-.193);
    }else {
      m.group(d*.187,.171,.029,d*.306,()=>{
        m.ellipsoid(0,0,0,.091,.096,.046,k,12,8);
        m.ellipsoid(0,.004,.021,.08,.082,.047,c,11,7);
        m.ellipsoid(0,-.009,.042,.051,.051,.034,0xf88b79,10,7);
      });
    }
    if(s.tiger||s.cat){
      for(let i=0;i<2;i++)m.curve([[d*(.084+i*.071),.229,.041,.009,k],
        [d*(.071+i*.081),.181,.149-.029*i,.024,k],[d*(.056+i*.089),.117,.211-i*.038,.005,k]],8);
      for(let i=0;i<3;i++){
        m.curve([[d*.268,.113-i*.068,-.029,.009,k],[d*.269,.069-i*.069,.086,.027,k],
          [d*.222,.032-i*.074,.154,.004,k]],6);
      }
      if(!s.cat)for(let i=0;i<3;i++)m.curve([[d*.173,.041-i*.061,.129,.05,fur],[d*.233,.013-i*.069,.131,.044,fur],
        [d*.326,-.043-i*.079,.059,.002,fur]],7);
    }
    if(s.cloud)for(let j=0;j<3;j++){
      m.ellipsoid(d*(.201+.016*j),.091-.06*j,.147,.024,.032,.018,k,8,5);
      m.ellipsoid(d*(.03+.06*j),.178,.171-.02*j,.026,.036,.019,k,8,6);
    }
    if(s.hunter||s.cat) m.ellipsoid(d*.124,.026,.223,.057,.051,.028,s.cat?0x60add2:bright,10,6);
    gaze(m,d*.126,.023,s.hunter||s.cat?.235:.222,s.cat?.057:s.hunter?.049:.046,1.338,ink,.414);
    if(!s.storm&&!s.shadow)blush(m,d*.191,-.038,.184,.052,.692);
    if(s.hunter) {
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
  if(s.sultan){
    m.group(0,.211,.031,.212,()=>coronet(m,.142,red),1,.174,-.32);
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
  const open=chip?.011:(.046*prep+.086*drive+.019);
  m.ellipsoid(0,-.114,.214,.107,.029+open,.087,ink,11,6);
  m.ellipsoid(0,-.132-open*.717,.208,.122,.055,.093,fur,11,7);
  if(open>.057)m.ellipsoid(0,-.109-open*.577,.267,.069,.024,.061,0xd34b6d,10,6);
  for (const d of sides) {
    m.ellipsoid(d*.062,-.071,.214,.097,.065,.087,fur,11,7);
    if(!chip&&(!s.cat||s.jackal)){
      m.curve([[d*.084,-.068,.265,.023,snow],[d*.082,-.114,.289,.016,cream],[d*.079,-.141-open*.436,.282,.001,cream]],8);
    }
    if(!chip||!s.ash)for(let i=-1;i<=1;i++){
      const tint=s.storm?0x6097bd:s.ash||s.shadow?p.accent:ink;
      m.curve([[.096*d,-.062+.016*i,.287,.004,tint],[.217*d,-.059+.027*i,.26,.004,tint],
        [.296*d,-.076+.047*i,.193,.003,tint],[d*.326,-.088+.053*i+.014*beat,.136,.001,tint]],5);
    }
  }
  m.ellipsoid(0,-.039,.292,.047,.029,.023,s.storm?0x83364e:s.shadow?0x251931:ink,10,7);
  if(s.cloud&&!chip){
    for(const d of sides){
      const u=.041*beat;
      m.curve([[.177*d,-.224,.144,.009,ice],[.287*d,-.263,.179,.021,0xbfcedd],
        [.343*d,-.179+u,.121,.032,cream],[.366*d,-.133+u,.091,.009,ice],
        [.334*d,-.133+u,.121,.001,ice]],7);
    }
  }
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
