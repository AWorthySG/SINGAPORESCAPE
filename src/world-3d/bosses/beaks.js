import {joint,bead,shade,sides,blossom,gem,gold,brass,cream,red,pink,ice,teal,gleam} from './forms.js';
import {sculpture,coronet,gaze,blush,tuft,ink,snow} from './finish.js';
import {plume} from './flight.js';
import {raptor,songMask,royalComb} from './songbirds.js';
import {casque as hornbillCrest,hornbillBeak} from '../creatures/hornbill.js';

function crests(m,p) {
  const {key,c,k,accent}=p;
  const eagle=key==='sea_eagle_sovereign',kite=key==='monsoon_kite',ruby=key==='ruby_garuda';
  if(/the_garuda|typhoon_swallow|ubin_bellbird|great_argus_monarch|reedlight_owl/.test(key))
    m.group(0,.219,-.008,0,()=>coronet(m,key==='great_argus_monarch'?.081:.139,key==='celestial_garuda'||key==='reedlight_owl'?0x3497ee:red));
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
      m.rod(-.127,.212,-.041*d,.142,.331,.061*d,.016,gold,9);
      bead(m,.146,.332,.065*d,.023,gleam);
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
      m.ellipsoid(0,-.008,-.033,.165,.171,.092,disc,12,8);
      m.ellipsoid(0,-.014,.001,.148,.154,.087,watch?0xfbc67c:0xf6eee6,12,8);
      m.ellipsoid(0,-.003,.028,.12,.125,.083,shade(disc,1.154),12,8);
      m.ellipsoid(0,-.004,.055,.108,.106,.068,chip?ink:book?0xfca53e:key==='reedlight_owl'?0x349bfa:0xde4766,12,8);
      gaze(m,.002*d,-.001,.11,chip?.056:.087,1.28,ink,.014);
      if(!m.coarse)blush(m,.011*d,-.108,.068,.051,.03);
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
  sculpture(m,'bird-mask/'+key+'/'+base,q=>{
    q.ellipsoid(0,0,0,owl?.289:song?.283:.26,owl?.258:.237,.239,base,16,10);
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
      const angry=rooster||crow||bill?.41:1.239;
      gaze(q,d*(bill?.149:.124),.032,bill?.213:.205,bill?.052:.051,angry,
        bill&&!q.coarse?0x963719:ink,.541,bill?.943:0);
      blush(q,d*.158,-.045,bill?.199:.183,.049,.688);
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
    const reach=(chip?.081:owl?.092:song?.103:bill?.457:crow?.239:eagle?.212:.153),z=owl?.278:song?.233:.185;
    const hue=crow?0xf9d7ad:gold,low=crow?0x874966:brass;
    m.group(0,owl?-.027:-.022,z,0,()=>{
      if(bill&&!chip&&!m.coarse){
        hornbillBeak(m,.159+.084*beat+.413*prep+.478*drive,key!=='my_perak_hornbill');
        return;
      }
      const r=owl?.052:song?.044:bill?.083:.073;
      m.curve([[0,-.019,.001,r,low],[0,.009,.052,r*1.119,hue],
        [0,.014,reach*.618,r*.846,hue],[0,-.017,reach*.911,r*.526,hue],[0,-.083,reach,.003,low]],11);
      m.curve([[-r*.321,r*.989,.041,.002,gleam],[-r*.331,r*1.133,reach*.449,.007,snow],
        [-r*.21,r*.571,reach*.846,.001,gleam]],5);
      if(!owl)for(const d of sides)m.ellipsoid(d*r*.973,.026,.055,.009,.009,.017,low,7,5);
      if(!owl&&!song){
        const jaw=(bill?.232:.106)+(crow?.467:.166)*(.5+.5*beat)+.413*prep+.478*drive;
        m.group(0,-.076,0,0,()=>{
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
    m.group(0,-.085,.346,.826,()=>{
      m.rod(0,0,-.118,0,0,.163,.025,cream,8);
      for(const d of sides)bead(m,.022*d,0,-.118,.032,cream);
      m.ellipsoid(0,0,.184,.096,.085,.123,0xec8523,11,7);
      for(let i=0;i<8;i++)m.ellipsoid(.078*Math.cos(i*2.47),.066*Math.sin(i*2.47),.154+.052*Math.cos(i),
        .024,.022,.033,i%2?0xffae23:0xcb561b,7,5);
    },1,.121+.313*drive+.119*beat);
  });
}
