// The compact beak and round cheeks on the two small songbirds sit
// further forward than a hornbill's face and leave room for a throat bell.
import {cream,gold,brass,sides,gem,pink,teal,red,ice,blossom} from './forms.js';
import {gaze,blush,ink,snow,coronet,sculpture} from './finish.js';
import {plume} from './flight.js';

export function songMask(m,p){
  const swift=p.key==='typhoon_swallow',edge=swift?0x7373d8:0x4ed5cb;
  m.ellipsoid(0,-.055,.122,.247,.171,.132,swift?0xfafaff:0xfff1d4,15,10);
  for(const d of sides){
    m.group(.118*d,-.017,.187,.423*d,()=>{
      m.ellipsoid(0,.027,-.013,.133,.122,.061,edge,11,7);
      m.ellipsoid(0,-.002,.005,.125,.106,.061,cream,11,7);
      m.ellipsoid(-d*.012,.013,.046,.065,.076,.044,swift?0xa34091:0xa21630,12,7);
      gaze(m,-d*.012,.02,.07,.054,1.302,ink,.07);
      blush(m,d*.016,-.069,.048,.046,.14);
    });
    m.curve([[0,.028,.25,.002,ink],[d*.087,.074,.287,.018,ink],
      [d*.166,.104,.25,.017,ink],[d*.224,.138,.189,.001,p.c]],8);
    for(let j=0;j<3;j++)plume(m,d*(.062+.049*j),.156-.018*j,-.009,.065,(swift?.238:.205)-.023*j,
      swift?0x5442a2:teal,-d*(.69+.35*j),-.88,j===0?red:edge);
    if(!m.coarse)plume(m,d*.192,-.078,.076,.047,.135,edge,-d*2.41,-.297,cream);
  }
  gem(m,0,.145,.204,.052,swift?0xb43387:red);
}

export function royalComb(m) {
  m.group(-.074,.262,-.108,.319,()=>coronet(m,.089,teal),1,-.216,.312);
}

export function plumageTrim(m,p){
  const swift=p.key==='typhoon_swallow';
  if(swift||p.key==='ubin_bellbird'){
    for(const d of sides){
      m.curve([[d*.259,.57,.053,.02,brass],[d*.165,.45,.26,.024,gold],
        [d*.056,.39,.317,.019,swift?0x9576c5:gold],[0,.375,.322,.01,gold]],7);
      if(swift)plume(m,d*.11,.323,.237,.058,.179,0x4d4090,-d*2.29,-.376,0xbeb3ff);
    }
    if(swift)gem(m,0,.344,.314,.081,0xb82dc6);
  }
  if(p.key==='my_perak_hornbill')for(const d of sides){
    m.group(.229*d,.564,.069,.429*d,()=>{
      m.ellipsoid(0,0,.003,.154,.103,.151,brass,12,8);
      m.ellipsoid(0,.036,.015,.137,.107,.138,0xc63723,12,8);
      m.ellipsoid(0,.072,.029,.117,.079,.119,0xfe673b,12,8);
      m.curve([[-.154,.008,0,.011,gold],[-.092,.008,.107,.019,gold],[0,.008,.157,.014,gold],
        [.096,.008,.109,.019,gold],[.149,.008,0,.011,gold]],7);
      gem(m,0,.045,.161,.061,gold);
    },1,-.01,-d*.34);
  }
  if(p.art==='lair_jago_rooster_king'){
    m.curve([[-.225,.535,.117,.018,brass],[-.15,.456,.285,.022,gold],[0,.423,.34,.019,gold],
      [.15,.456,.285,.022,gold],[.225,.535,.117,.018,brass]],8);
    gem(m,0,.388,.341,.092,red);
    for(let j=-1;j<=1;j++)plume(m,.018*j,.323,.323,.034,.162-j*j*.029,0x9d152c,Math.PI+.196*j,-.146,red);
  }
}

export function perch(m){
  // The Ubin hornbill grips a flowering bough. The twig stays low enough
  // for the claws to lift clear of it during the peck.
  sculpture(m,'hornbill-branch',q=>{
    q.curve([[-.418,.038,.083,.033,0x562d29],[-.282,.047,.156,.056,0x723428],[0,.024,.146,.063,0x8b5033],
      [.252,.037,.126,.054,0x835132],[.368,.077,.086,.039,0x72402b]],9);
    for(const d of sides){
      for(let j=0;j<3;j++)plume(q,d*(.331-.028*j),.049,.14,.052,.129,0x37662f,-d*(1.689+.343*j),-.526,0xaae558);
      if(!q.coarse){
        blossom(q,.36*d,.088,.181,.072,0xa466e2);
        blossom(q,.285*d,.061,.205,.064,pink);
      }
    }
  });
}

export function raptor(m,p,d){
  const ruby=p.key==='ruby_garuda',sky=p.key==='celestial_garuda',storm=p.key==='monsoon_kite';
  const garuda=/garuda/.test(p.key),beard=storm||p.key==='sea_eagle_sovereign'||p.key==='id_barelang_kite';
  if(!garuda&&!beard)return;
  const c=ruby?0xc3162a:storm?red:cream,edge=sky||ruby?gold:storm?0xffc547:snow;
  const width=sky?.369:ruby?.414:storm?.315:.281;
  for(let j=0;j<3;j++){
    const Y=.111-.047*j,X=d*(.133+.029*j),r=.056-.006*j;
    m.curve([[X,Y-.041,.039,.018,c],[d*.196,Y+.053,-.067,r,c],[d*.243,Y+.062,-.159,r*.904,edge],
      [d*(width-.036*j),Y+.103,-.263,r*.478,edge],[d*(width-.024*j),Y+(beard?.116:.192),beard?-.378:-.312,.001,edge]],8);
    if(!m.coarse)plume(m,.127*d,-.082-.033*j,.096,.06,.189-j*.014,beard||ruby?snow:c,
      -d*(2.081+.332*j),-.37,beard?0xffeed6:edge);
  }
  if(garuda){
    m.curve([[.011*d,.078,.24,.008,brass],[d*.097,.118,.224,.03,gold],[d*.213,.15,.102,.029,gold],
      [d*.26,.224,-.022,.002,edge]],8);
    if(sky||ruby)gem(m,d*.252,-.038,.096,.06,sky?ice:red);
  }
}
