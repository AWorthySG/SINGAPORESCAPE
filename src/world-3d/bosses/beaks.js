import {undyed} from '../paint/palette.js';
import {ridge,catchFish} from './primaries.js';
import {flightPlan} from './aerie.js';
import {birdHead as crown} from '../creatures/birdForms.js';
import {vaneTip} from '../creatures/vanes.js';
import {contour} from '../creatures/contour.js';
import {iris} from '../creatures/shapes.js';
import {joint,bead,shade,sides,blossom,gem,gold,brass,cream,red,pink,ice,teal,gleam} from './forms.js';
import {sculpture,coronet,gaze,blush,tuft,ink,snow} from './finish.js';
import {plume} from './flight.js';
import {raptor,songMask,royalComb} from './songbirds.js';
import {casque as hornbillCrest,hornbillBeak} from '../creatures/hornbill.js';

function crests(m,p) {
  const {key,c,k,accent}=p;
  const eagle=key==='sea_eagle_sovereign',kite=key==='monsoon_kite',ruby=key==='ruby_garuda';
  const regent=p.form?.lair&&key==='the_garuda';
  if(regent){
    m.lathe([[.143,.161,.144,brass],[.198,.182,.133,gold],[.247,.144,.109,red,-.005],
      [.291,.138,.101,gold,-.029],[.327,.087,.091,brass,-.058],
      [.417,.039,.043,gleam,-.105],[.527,0,0,gold,-.138]],9);
    for(const d of sides)for(let i=0;i<3;i++){
      plume(m,d*(.027+.046*i),.201,-.091,.052,.347-.044*i,
        i%2?gold:red,-d*(.186+.194*i),-.464,gleam,.131);
    }
    gem(m,0,.281,.073,.06,teal);
  }
  else if(/the_garuda|typhoon_swallow|ubin_bellbird|great_argus_monarch|reedlight_owl/.test(key))
    m.group(0,.188*flightPlan(p).skull,-.019,0,()=>coronet(m,key==='great_argus_monarch'?.081:.139,key==='celestial_garuda'||key==='reedlight_owl'?0x3497ee:red));
  if(key==='the_garuda'){
    // Carry the circlet down to meet the brow, with a red cabochon
    // nestled between the two swept gold vanes.
    for(const d of sides){
      m.curve([[0,.155,.208,.024,brass],[d*.086,.167,.182,.023,gold],
        [d*.141,.183,.098,.025,gold],[d*.174,.227,.036,.006,gleam]],9);
      plume(m,.123*d,.129,.072,.039,.151,gold,-d*.772,-.568,gleam);
    }
    m.group(0,.156,.188,0,()=>gem(m,0,0,0,.051,red),1,-.434);
  }
  if(key==='jago_rooster_king') {
    if(p.art==='lair_jago_rooster_king')royalComb(m);
    for(let i=-1;i<=1;i++){
      const y=.231-i*i*.03;
      m.group(0,y,-.139*i-.04,0,()=>{
        m.ellipsoid(0,0,0,.072,.14,.103,0xea1e3a,12,8);
        if(!m.coarse)m.ellipsoid(-.058,.042,.046,.012,.045,.031,0xff8975,8,6);
      },1,-.556,0);
    }
    return;
  }
  if(key==='id_barelang_kite')for(const d of sides) {
    m.curve([[.066*d,.156,-.037,.026,k],[d*.106,.332,-.133,.019,k],
      [d*.261,.371,-.139,.012,red],[d*.304,.322,-.141,.009,red]],7);
    bead(m,d*.316,.314,-.141,.036,red);
  }
  if(key==='gagak_hawker_boss'){
    for(const d of sides){
      m.rod(-.127,.177,-.041*d,.142,.309,.061*d,.016,gold,9);
      bead(m,.146,.311,.065*d,.023,gleam);
    }
  }
  if(key==='great_argus_monarch'){
    for(let i=-2;i<=2;i++) {
      const x=i*.081,h=.426-i*i*.017;
      m.curve([[0,.151,-.06,.013,brass],[x*.578,.341,-.062,.009,gold],[x,h,-.113,.006,gold]],6);
      bead(m,x,h,-.113,.029,gold);
    }
  }
  if(/fenghuang|seven_suns/.test(key)) {
    for(let i=-2;i<=2;i++)m.curve([[i*.053,.095,.096,.028,red],[i*.063,.212,.043,.057,gold],
      [i*.071,.296-i*i*.018,-.118,.051,0xff8c1d],[i*.074,.22-i*i*.021,-.286,.037,red],
      [i*.063,.246-i*i*.019,-.333,.007,gold]],8);
    gem(m,0,.167,.192,.057,red);
  }
  if(kite||eagle||ruby||/garuda|hawker|duchess|argus/.test(key)){
    for(const d of sides)for(let j=0;j<3;j++){
      const colour=kite?red:ruby?gold:eagle?snow:key==='celestial_garuda'?gold:key==='the_garuda'?cream:k;
      plume(m,d*(.123+.033*j),.147-.069*j,-.013,.067,(kite?.369:.226)-.016*j,colour,-d*(.556+.391*j),
        -1.201+.158*j,shade(colour,1.194));
    }
  }
}

function owlMask(m,p,chip) {
  const {key,k,c}=p;
  const book=key==='cloister_sentinel',watch=book||key==='reedlight_owl';
  const stripe=watch?gold:p.accent;
  const disc=watch?0x572b27:key==='typhoon_swallow'?0x7d76c4:0x46979a;
  for(const d of sides) {
    m.group(d*.117,.006,.187,d*.263,()=>{
      const ruff=watch?0xfbc67c:0xf6eee6;
      contour(m,[[-.099,0,0,0],[-.044,.156,-.158,.161],[.017,.143,-.166,.163],
        [.052,.133,-.111,.123],[.079,.061,-.059,.066],[.097,0,0,0]],
        disc,{n:16,belly:ruff});
      const n=m.coarse?8:15;
      for(let j=0;j<n;j++){
        const a=j*2*Math.PI/n;
        const x=Math.sin(a),y=Math.cos(a),r=j%2?.166:.187;
        vaneTip(m,[.074*x,.071*y,.06],[.136*x,.115*y,.051],
          [r*x,(r+.014)*y,-.026],[y*.049,-x*.049,0],j%3?ruff:stripe,shade(disc,.96));
      }
      m.ellipsoid(0,0,.063,.106,.113,.038,chip?ink:shade(disc,.591),10,7);
      iris(m,0,.003,.088,chip?.052:.083,book?0xfca53e:key==='reedlight_owl'?0x349bfa:0xde4766,
        0xfff2cd,.911);
    });
    m.curve([[d*.019,.052,.327,.01,brass],[d*.097,.127,.289,.049,watch?gold:k],
      [d*.197,.163,.216,.055,watch?0xaf6028:c],[d*.301,.232,.083,.004,watch?gold:c]],8);
    m.curve([[d*.008,.024,.319,.008,ink],[d*.103,.093,.303,.023,ink],[d*.224,.139,.213,.015,ink],
      [d*.301,.232,.083,.002,ink]],7);
    if(watch)tuft(m,d*.209,.083,.047,.651,d,disc,gold,-d*.59);
  }
  if(book)gem(m,0,.188,.209,.096,gold);
}

function casque(m,p) {
  const {key}=p;
  const ruby=key==='my_perak_hornbill',storm=key==='monsoon_herald';
  joint(m,p,2,0,.186,.293,.131,chip=>{
    if(chip)return;
    if(p.form?.lair)return sculpture(m,'casque/granite',ridge);
    if(!m.coarse){
      sculpture(m,'casque/'+key,q=>hornbillCrest(q,ruby,storm));
      if(ruby)gem(m,0,.246,.516,.056,cream);
      return;
    }
    m.curve([[0,.105,.123,.072,brass],[0,.162,.167,.102,ruby?red:0xff9b18],[0,.198,.297,.106,ruby?0xff3f35:gold],
      [0,storm?.176:.214,.391,.098,ruby?red:gold],[0,storm?.21:.261,.459,.071,ruby?red:gold],
      [0,storm?.339:.286,ruby?.559:.521,.017,ruby?0xff8e58:gleam]],11);
    m.curve([[-.049,.205,.155,.004,cream],[-.057,.261,.241,.012,cream],[-.063,.273,.308,.01,gleam],[-.052,.256,.386,.001,gleam]],6);
    if(ruby)gem(m,0,.246,.516,.056,cream);
  });
}

export function birdHead(m,p,bill,owl) {
  const {key,c,k,prep,drive,beat}=p;
  const rooster=key==='jago_rooster_king',crow=key==='gagak_hawker_boss',eagle=key==='sea_eagle_sovereign';
  const song=key==='ubin_bellbird'||key==='typhoon_swallow',lair=p.art==='lair_jago_rooster_king';
  const fire=key==='fenghuang'||key==='seven_suns';
  const base=/argus|duchess/.test(key)?k:key==='monsoon_kite'||eagle?cream:rooster?(p.art==='lair_jago_rooster_king'?cream:gold):fire?0xffae28:c;
  const plan=flightPlan(p);
  sculpture(m,'bird-mask/'+(p.form?.id??key)+'/'+base,q=>{
    crown(q,base,owl||bill||eagle?cream:shade(base,1.108),
      owl?.275:song?.251:.244,owl?.242:song?.261:.257,(owl?.241:.211)*plan.skull);
    if(p.form?.lair){
      for(const d of sides)for(let i=0;i<4;i++){
        const x=d*(.069+.039*i);
        vaneTip(q,[x*.631,.129,-.036],[x,.164-.021*i,-.144],
          [x*1.63,.297-i*.063,-.375+.02*i],[.053,d*.042,.016],k,i%2?base:gold,[0,1,0]);
      }
    }
    crests(q,p);
    if(owl)return;
    if(song)return songMask(q,p);
    for(const d of sides){
      if(bill){
        q.ellipsoid(.098*d,-.006,.163,.118,.136,.064,key==='monsoon_herald'?0x7863b8:cream,11,7);
        for(let i=0;i<3;i++)plume(q,d*.159,-.046-.035*i,.075,.057,.156-i*.021,cream,-d*(2.536-.386*i),-.263);
      }
      raptor(q,p,d);
      if(/garuda|eagle|kite|argus|fenghuang|seven_suns/.test(key)){
        const col=/argus/.test(key)?red:base;
        for(let i=0;i<3;i++)plume(q,d*.161,.023-.047*i,.069,.064,.169-i*.014,col,-d*(1.499+.417*i),-.481,shade(col,1.149));
        q.curve([[.013*d,.062,.241,.011,base],[d*.112,.118,.204,.044,base],
          [d*.191,.114,.166,.043,base],[d*.289,.165,.035,.003,shade(base,1.231)]],9);
      }
      if(lair){
        q.curve([[.081*d,.015,.224,.006,ink],[.111*d,.046,.221,.015,ink],
          [.148*d,.056,.204,.014,ink],[.183*d,.028,.176,.005,ink]],7);
        blush(q,d*.149,-.034,.197,.054,.668);
        continue;
      }
      if(key==='the_garuda')blush(q,d*.146,-.054,.193,.052,.633,0xf47a85);
      const r=bill?.045:key==='the_garuda'?.045:.039;
      const hue=fire?0x77c994:key.includes('celestial')?0x5acedc:rooster?0xca3924:0xd58f1d;
      q.group(d*(bill?.15:.131),.028,bill?.212:.203,d*.693,()=>{
        q.ellipsoid(0,0,-.014,r*1.451,r*1.322,.033,shade(base,.467),10,7);
        iris(q,0,.002,.003,r,bill?0x97502b:hue,0xfff3e6,.973);
        q.curve([[-.059*d,.022,.006,.003,ink],[-.017*d,.041,.011,.012,ink],
          [.033*d,.057,.001,.014,base],[.094*d,.068,-.029,.006,ink]],6);
      },1,-.13);
      for(let i=0;i<3;i++)vaneTip(q,[.16*d,-.007-.029*i,.152],
        [.211*d,-.039-.026*i,.103],[d*(.239+.026*i),-.082-.029*i,-.068],
        [.014*d,.037,.008],base,bill?cream:shade(base,.743),[d,0,0]);
    }
  });
  if(owl){
    const mask=chip=>sculpture(m,'owl-faces/'+key+'/'+chip,q=>owlMask(q,p,chip));
    if(key==='reedlight_owl')joint(m,p,2,.129,.018,.292,.115,mask);
    else mask(false);
  }
  if(bill)casque(m,p);
  if(key==='orchid_duchess')joint(m,p,2,-.141,.193,.117,.132,chip=>{
    if(chip)return;
    blossom(m,-.138,.206,.114,.137,pink);
    blossom(m,.103,.246,.026,.101,0xe63797);
    blossom(m,-.231,.116,.066,.083,0xca2873);
  });
  if(rooster)for(const d of sides)for(let j=0;j<3;j++)
    plume(m,d*(.196-.031*j),-.038,-.016+.067*j,.072,.273-j*.014,
      lair?0xfad69a:gold,-d*(2.67+.149*j),-.196,p.art==='lair_jago_rooster_king'?cream:gold);
  if(rooster)joint(m,p,2,0,-.171,.234,.111,chip=>{
    if(!chip)for(const d of sides)m.ellipsoid(.033*d,-.163-.032*drive,.234,.058,.092,.063,0xde1936,11,7);
  });
  const peck=chip=>{
    const reach=plan.bill*(chip?.081:owl?.092:song?.103:bill?.457:crow?.239:eagle?.212:.153),z=owl?.278:song?.233:.185;
    const hue=crow?0xf9d7ad:gold,low=crow?0x874966:brass;
    m.group(0,owl?-.027:-.022,z,0,()=>{
      if(bill&&!chip&&!m.coarse){
        m.group(0,0,0,0,()=>hornbillBeak(m,.159+.084*beat+.413*prep+.478*drive,key!=='my_perak_hornbill'),plan.bill);
        return;
      }
      const r=owl?.052:song?.044:bill?.083:.073;
      contour(m,[[-.027,0,0,0],[0,r,-.036,r*.742],
        [reach*.343,r*.983,-.034,r*.884],[reach*.647,r*.781,-.038,r*.511],
        [reach*.846,r*.529,-.054,.009],[reach*.96,r*.267,-.081,-.031],
        [reach,0,-.116,-.116]],hue,{belly:low,n:12,back:shade(hue,1.142)});
      if(!owl)for(const d of sides)m.ellipsoid(d*r*.973,.026,.055,.009,.009,.017,low,7,5);
      if(!owl&&!song){
        const jaw=(bill?.232:.106)+(crow?.467:.166)*(.5+.5*beat)+.413*prep+.478*drive;
        m.group(0,-.059,0,0,()=>{
          m.curve([[0,0,0,.051,low],[0,-.014,reach*.43,.041,hue],[0,.006,reach*.924,.005,low]],9);
          m.ellipsoid(0,.021,reach*.361,.034,.024,reach*.261,0xe53e58,9,6);
        },1,jaw);
      }
    },1,owl?.327:0);
  };
  if(/duchess|eagle|perak_hornbill|kenyalang|gagak|herald|bellbird|swallow/.test(key))
    joint(m,p,1,0,-.047,bill?.422:.32,bill?.123:.081,peck);
  else peck(false);
  if(crow)joint(m,p,2,.147,-.106,.459,.139,chip=>{
    if(chip)return;
    if(p.form?.lair)return m.group(0,-.119,.377,1.369,()=>undyed(m,()=>catchFish(m,p.t)),1,.177+.352*drive+.088*beat);
    m.group(0,-.085,.346,.826,()=>{
      m.rod(0,0,-.118,0,0,.163,.025,cream,8);
      for(const d of sides)bead(m,.022*d,0,-.118,.032,cream);
      m.ellipsoid(0,0,.184,.096,.085,.123,0xec8523,11,7);
      for(let i=0;i<8;i++)m.ellipsoid(.078*Math.cos(i*2.47),.066*Math.sin(i*2.47),.154+.052*Math.cos(i),
        .024,.022,.033,i%2?0xffae23:0xcb561b,7,5);
    },1,.121+.313*drive+.119*beat);
  });
}
