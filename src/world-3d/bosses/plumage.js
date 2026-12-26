import { rig, joint, bead, crown, eyes, spike, badge, gem, arc, shade, bell, blossom,
  pink, teal, gold, brass, gleam, pearl, cream, dark, red, slate, ice, sides } from './forms.js';

function feather(m,x,y,z,r,h,c,angle,bend=.096) {
  m.group(x,y,z,0,()=>{
    m.lathe([[0,0,0,c],[h*.18,r*.843,r*.383,c],[h*.56,r,r*.509,shade(c,1.091),-h*.049],
      [h*.83,r*.641,r*.363,shade(c,1.25),-h*.131],[h,0,0,c,-h*.238]],7,true);
  },1,bend,angle);
}

function fan(m,p,orchid) {
  const {drive,k,beat}=p;
  joint(m,p,orchid?0:2,.282,.862,-.404,.141,chipped=>{
    for(let i=-6;i<=6;i++) {
      if(chipped&&i>0&&i%2===1)continue;
      const a=i*(.213+.017*beat-.058*drive);
      m.group(0,.253,-.21,0,()=>{
        const h=i%2?.744:.908;
        m.rod(0,0,0,0,h,-.02,.024,k);
        m.ellipsoid(0,h-.146,0,.116,.233,.061,i%2?k:brass,7,5);
        m.ellipsoid(0,h,.013,.131,.179,.066,gold,8,5);
        m.ellipsoid(0,h,.063,.094,.127,.054,orchid?teal:0x953a23,7,5);
        bead(m,0,h,.096,.069,orchid?0x3550a0:dark);
        if(orchid&&i%2)blossom(m,0,h-.174,.071,.114,pink);
      },1,-.139-.084*drive,-a);
    }
  });
}
function wings(m,p,owl) {
  const {key,t,prep,drive,k,c,rage}=p;
  const small=owl||/rooster|hawker|argus|duchess/.test(key);
  const flap=small?.242*Math.sin(t*5.5):.617*Math.sin(t*(rage?7.8:5.9));
  for (const d of sides) m.group(.183*d,.548,-.061,d*.301,()=>{
    const eagle=key==='sea_eagle_sovereign',kite=key==='monsoon_kite'||key==='id_barelang_kite',ruby=key==='ruby_garuda';
    const length=owl?.278:small?.311:eagle?.74:kite?.688:.579;
    const brokenWing=/garuda|monsoon_kite|barelang_kite|cloister/.test(key);
    const spread=chipped=>{
      const r=length*(chipped?.578:1);
      m.ellipsoid(d*.13,.021,-.01,.179,.151,.118,c,8,5);
      for(let i=0;i<5;i++) {
        const u=i/4,a=(kite?.673:owl?1.39:eagle?1.233:1.041)+(ruby?.314:kite?.141:.203)*i;
        const hue=key==='id_barelang_kite'?i===4?cream:0xbe3522:key==='the_garuda'?red:key==='sea_eagle_sovereign'?0x725450:i%2?k:c;
        feather(m,.123*d,.031-i*.058,0,eagle?.125:.094,r*(1-(kite?.427:.233)*u),hue,-d*a,kite?-.646:.096);
        feather(m,.078*d,.034-i*.051,.052,.08,r*.693,i%2?p.accent:k,-d*(a+.08));
      }
    };
    if(brokenWing&&d>0)joint(m,p,2,.398,.037,-.043,.154,spread);
    else if(key==='kenyalang_ubin'&&d<0)joint(m,p,0,-.214,.019,0,.144,spread);
    else spread(false);
  },1,-.03,d*((small?-.273:key==='sea_eagle_sovereign'?.011:.339)+flap-.584*drive+.328*prep));
}
function talon(m,p,d,raised) {
  const x=.11*d,y=.091+Math.max(0,d*p.step)*.066+(raised?.165+.166*p.drive:0);
  const z=.071+d*.074*p.step+(d<0?p.drive*.251:0);
  const kick=chipped=>{
    m.rod(x,.342,0,x,y,z,.041,gold,7);
    for (let j=-1;j<=1;j++) m.sweep([[x,y,z,.025,gold],[x+.048*j,y+.006,z+.073,.024,gold],
      [x+.071*j,y-.041,z+(chipped?.092:.148),.015,gold],[x+.079*j,y-.066,z+(chipped?.096:.168),.002,dark]],6);
  };
  const bill=/eagle|herald|perak_hornbill|kenyalang|gagak|bellbird|duchess|swallow/.test(p.key);
  if(d<0&&(!bill||p.key==='sea_eagle_sovereign'))joint(m,p,bill?2:1,x,y,z+.064,.094,kick);
  else kick(false);
}
function tail(m,p) {
  const {key,t,c,k}=p;
  if(key==='great_argus_monarch'||key==='orchid_duchess')return fan(m,p,key==='orchid_duchess');
  if (key==='seven_suns') {
    for(let i=-3;i<=3;i++)m.group(0,.303,-.214,0,()=>{
      feather(m,0,0,0,.108,1.051,i%2?red:gold,.02);
      bead(m,0,1.064,-.121,.113,red);
      bead(m,0,1.064,-.057,.084,gleam);
    },1,-.438,-i*.311);
    return;
  }
  const fork=key==='typhoon_swallow',hen=key==='jago_rooster_king',long=key==='fenghuang'||key==='monsoon_kite';
  const train=chipped=>{
    for(let i=-2;i<=2;i++) {
      if(fork&&Math.abs(i)!==2||chipped&&i>0)continue;
      if(hen) m.sweep([[0,.384,-.139,.044,teal],[i*.067,.662,-.321,.091,0x25515e],[i*.107,.623-.047*i,-.504,.066,teal],
        [i*.161,.392,-.567,.013,0x199889]],7);
      else feather(m,0,.419,-.088,.087,long||fork?.812:.452,i%2?k:c,i*.299,-1.3+.336*Math.sin(t*3+i));
    }
  };
  if(fork)joint(m,p,2,.296,.373,-.59,.129,train);
  else train(false);
}

function bird(m,p) {
  const {key,k,c,accent,beat,t,step,drive}=p;
  const owl=/owl|sentinel|bellbird|swallow/.test(key),bill=key==='my_perak_hornbill'||key==='kenyalang_ubin'||key==='monsoon_herald';
  const fanBird=/duchess|argus/.test(key),ruby=key==='ruby_garuda',sun=key==='seven_suns'||key==='fenghuang';
  const rooster=key==='jago_rooster_king',crow=key==='gagak_hawker_boss',calm=fanBird||crow||rooster||owl||bill;
  const flying=!calm||key==='typhoon_swallow';
  const rise=flying?.107-.064*Math.sin(t*5.9):.021*Math.abs(step);
  const mantle=chipped=>{
    m.ellipsoid(0,.446,0,.259,.313,.246,c,11,7);
    m.ellipsoid(0,.389,.086,.203,.214,.192,owl||ruby?accent:k,9,6);
    for(let j=-2;j<=2;j++) {
      if(chipped&&j%2)continue;
      feather(m,j*.084,.569,.213-j*j*.022,.058,.211,j%2?k:c,3.142+j*.147,-.193);
    }
  };
  m.group(0,rise,drive*.177,0,()=>{
    tail(m,p);
    wings(m,p,owl);
    if(key==='orchid_duchess'||key==='kenyalang_ubin')mantle(false);
    else joint(m,p,0,-.1,.443,.21,.141,mantle);
    for(const d of sides)talon(m,p,d,flying);
    const h=.727+.029*beat-.118*drive;
    const tall=key==='monsoon_herald',head=bill||rooster?c:owl?c:fanBird?k:key==='seven_suns'?gold:c;
    m.group(0,h,.074+drive*.121,step*.134,()=>{
      m.ellipsoid(0,0,0,.252,.229,.229,head,11,6);
      if(key==='id_barelang_kite') for(const d of sides) {
        m.curve([[.066*d,.156,-.037,.026,k],[d*.106,.332,-.133,.019,k],
          [d*.261,.371,-.139,.012,red],[d*.304,.322,-.141,.009,red]],7);
        bead(m,d*.316,.314,-.141,.036,red);
      }
      if(key==='monsoon_kite')for(const d of sides) feather(m,.104*d,.163,0,.082,.418,red,-d*.863,-.791);
      if(key==='ruby_garuda')for(const d of sides) spike(m,d*.187,.151,.006,.049,.219,gold,-.484,-d*.419);
      if(owl) m.ellipsoid(0,-.024,.088,.268,.228,.141,accent,10,6);
      const gaze=chipped=>{
        if(owl)for(const d of sides) {
          m.ellipsoid(d*.118,.011,.173,.128,.142,.072,k,8,5);
          arc(m,.117*d,.016,.224,.093,gold);
          feather(m,.121*d,.111,.164,.058,.217,k,-d*.916);
        }
        eyes(m,owl?.117:.114,.037,owl?.239:.197,owl?.061:.046,!crow&&!rooster,owl&&!chipped?p.light:null);
      };
      if(key==='reedlight_owl')joint(m,p,2,.118,.022,.226,.101,gaze);
      else gaze(false);
      const peck=chipped=>{
        const reach=chipped?.099:bill?.289:crow?.201:.137;
        m.sweep([[0,-.029,.168,.086,gold],[0,-.016,.212+reach*.374,.072,accent===red?brass:gold],
          [0,-.041,.217+reach*.777,.046,gold],[0,-.126,.201+reach,.002,brass]],8);
        m.ellipsoid(0,-.089-.052*drive,.231,.051,.033,reach*.528,brass,8,5);
      };
      if(/duchess|eagle|perak_hornbill|kenyalang|gagak|herald|bellbird|swallow/.test(key))joint(m,p,1,0,-.041,bill?.39:.284,.088,peck);
      else peck(false);
      if(bill)joint(m,p,2,0,.146,.272,.117,chipped=>{
        if(chipped)return;
        m.group(0,.107,.187,0,()=>m.ellipsoid(0,0,.081,.11,.073,.164,key==='my_perak_hornbill'?red:gold,9,6),1,-.278);
        if(key==='my_perak_hornbill') {
          spike(m,0,.149,.216,.079,.129,red,.733);
          gem(m,0,.137,.414,.046,cream);
        }
        if(tall) spike(m,0,.106,.236,.073,.213,gold,.982);
      });
      if(rooster)for(let j=-1;j<=1;j++)m.ellipsoid(0,.239,-.142*j,.061,.116-j*j*.036,.11,red,7,5);
      if(!owl&&!bill&&!rooster) for(const d of sides) feather(m,.109*d,.111,.022,.091,.241,k,-d*.594,-.639);
      if(key==='celestial_garuda'||ruby||key==='typhoon_swallow'||key==='ubin_bellbird'||key==='great_argus_monarch')
        crown(m,0,.214,.016,.137,gold,accent);
      if(key==='orchid_duchess') joint(m,p,2,-.132,.171,.008,.111,chipped=>{
        if(!chipped)blossom(m,-.13,.166,.097,.128,pink);
      });
      if(crow)joint(m,p,2,-.021,-.114,.389,.084,chipped=>{
        if(!chipped)m.ellipsoid(0,-.116,.391,.089,.071,.113,0xd5832b,7,5);
      });
      if(rooster)joint(m,p,2,0,-.169,.209,.078,chipped=>{
        if(!chipped)bead(m,0,-.143,.213,.068,red);
      });
    },1,drive*.311);
    if (sun||key==='ubin_bellbird')joint(m,p,2,0,.384,.299,.099,chipped=>{
      if(chipped) return;
      if(sun)gem(m,0,.393,.257,.123,red); else bell(m,0,.303,.269,.103);
    });
    if(key==='the_garuda'||key==='celestial_garuda'||ruby||key==='cloister_sentinel')gem(m,0,.479,.253,.084,accent);
  },1,-.103*drive);
}

export const plumageBosses={
  id_barelang_kite:rig(bird,1.737,1.273,0xf8edc7,0x932729,0xb62b27),
  my_perak_hornbill:rig(bird,1.427,1.237,0x2d263e,gold,0xe87b24),
  the_garuda:rig(bird,1.526,1.193,0xfff4cd,0xf04035,gold),
  celestial_garuda:rig(bird,1.559,1.229,cream,0x579adb,ice),
  sea_eagle_sovereign:rig(bird,1.634,1.211,cream,0x7e573b,0xbdaad1),
  great_argus_monarch:rig(bird,1.722,1.236,0x9c572b,0x3395ab,gold),
  fenghuang:rig(bird,1.551,1.282,0xe64327,gold,0x854ad2),
  jago_rooster_king:rig(bird,1.061,1.124,0xe44d2a,0xffc834,red),
  kenyalang_ubin:rig(bird,1.248,1.077,0x373149,pearl,teal),
  gagak_hawker_boss:rig(bird,1.154,1.071,0x472d59,0x9262b2,gold),
  monsoon_kite:rig(bird,1.727,1.273,0xab3d29,0xfbaa46,teal),
  ubin_bellbird:rig(bird,1.259,1.131,teal,0x2b4f76,red),
  reedlight_owl:rig(bird,1.202,1.051,0x634a54,0xd19152,ice),
  typhoon_swallow:rig(bird,1.218,1.269,0x393876,0x805bbe,ice),
  cloister_sentinel:rig(bird,1.177,1.037,0x975531,brass,gold),
  monsoon_herald:rig(bird,1.373,1.116,0x194780,0x4987bd,ice),
  ruby_garuda:rig(bird,1.681,1.275,0xbf252a,0xff6250,gold),
  seven_suns:rig(bird,1.775,1.402,gold,0xeb481f,red),
  orchid_duchess:rig(bird,1.712,1.25,0xac387c,0xdf7eb0,teal),
};
