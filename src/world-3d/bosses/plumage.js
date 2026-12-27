import {rig,joint,bead,gem,shade,bell,blossom,pink,teal,gold,brass,gleam,pearl,cream,dark,red,ice,sides} from './forms.js';
import {plume as feather,wings,talon} from './flight.js';
import {birdHead} from './beaks.js';
import {sculpture} from './finish.js';

function fan(m,p,orchid) {
  const {drive,k,beat}=p;
  joint(m,p,orchid?0:2,.589,.767,-.361,.141,chipped=>{
    for(let i=-6;i<=6;i++) {
      if(chipped&&i>0&&i%2===1)continue;
      const a=i*(.213+.017*beat-.058*drive);
      m.group(0,.293,-.291,0,()=>{
        const h=i%2?.752:.924;
        m.rod(0,0,0,0,h,-.02,.024,k);
        m.ellipsoid(0,h-.146,0,.116,.233,.061,i%2?k:brass,7,5);
        m.ellipsoid(0,h,.013,.131,.179,.066,gold,8,5);
        m.ellipsoid(0,h,.063,.094,.127,.054,orchid?teal:0x953a23,7,5);
        bead(m,0,h,.096,.069,orchid?0x3550a0:dark);
        if(!orchid)for(let j=0;j<2;j++){
          const y=h-.263-.153*j;
          m.ellipsoid(0,y,.001,.094,.109,.048,0xae5926,9,6);
          m.ellipsoid(0,y,.026,.068,.086,.04,gold,9,6);
          bead(m,0,y,.051,.041,dark);
        }
        if(orchid&&i%2)blossom(m,0,h-.231,.099,.154,i%3?pink:0xc0146f);
        if(!m.coarse)bead(m,-.016,h+.021,.149,.019,cream);
      },1,-.139-.084*drive,-a);
    }
  });
}
function tail(m,p) {
  const {key,t,c,k}=p;
  if(key==='great_argus_monarch'||key==='orchid_duchess')return fan(m,p,key==='orchid_duchess');
  if (key==='seven_suns') {
    for(let i=-3;i<=3;i++)m.group(0,.303,-.214,0,()=>{
      feather(m,0,0,0,.108,1.051,i%2?red:gold,.02,.04,red);
      m.curve([[0,.991,-.077,.058,red],[0,1.072,-.109,.126,0xf06513],[0,1.167,-.123,.061,red],[.031,1.259,-.111,.001,gold]],8);
      bead(m,0,1.064,-.024,.092,gold);
      bead(m,0,1.064,.039,.063,gleam);
    },1,-.438,-i*.311);
    return;
  }
  if(key==='jago_rooster_king'){
    const lair=p.art==='lair_jago_rooster_king';
    for(let i=-2;i<=2;i++) {
      const d=i*.118,y=.741-.031*i*i+.045*Math.sin(t*4+i),tip=lair?0x75e0b4:0x478e77;
      m.curve([[.012*i,.374,-.041,.057,0x163a3b],[d*.6,.62,-.309,.094,0x18655a],
        [d,y,-.481,.089,i%2?0x117b73:tip],[d*1.37,y-.113,-.655,.076,0x195566],
        [d*1.41,.26,-.663,.027,0x283257],[d,.228,-.546,.002,0x06918a]],9);
      if(!m.coarse)m.curve([[d*.61,.691,-.292,.006,teal],[d,y+.087,-.485,.014,tip],
        [d*1.36,y-.077,-.727,.01,teal],[d*1.41,.307,-.701,.003,0x12575c]],5);
    }
    return;
  }
  const fork=key==='typhoon_swallow',long=key==='fenghuang'||key==='monsoon_kite';
  const train=chipped=>{
    for(let i=-2;i<=2;i++) {
      if(fork&&Math.abs(i)!==2||chipped&&i>0)continue;
      if(long) {
        const col=key==='fenghuang'?[0x3295cc,0xa848b2,red,0xec468d,0xfcb138][i+2]:i%2?teal:c;
        m.curve([[0,.46,-.118,.039,k],[i*.104,.296,-.341,.067,col],[i*.144,.279,-.593,.073,col],
          [i*.239,.377+.067*Math.sin(t*3+i),-.726,.063,col],
          [i*.324,.357+.078*Math.sin(t*3+i),-.869,.054,shade(col,1.187)],
          [i*.369,.46+.121*Math.sin(t*3+i),-.914,.003,gleam]],8);
        bead(m,i*.154,.393+.04*Math.sin(t*3+i),-.652,.039,gold);
      }else feather(m,0,.419,-.088,.087,fork?.814:.437,i%2?k:c,i*.299,-1.608+.167*Math.sin(t*3+i));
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
  const lair=p.art==='lair_jago_rooster_king';
  const flying=!calm||key==='typhoon_swallow';
  const rise=flying?.104-.056*Math.sin(t*(p.rage?7.8:5.9)):.021*Math.abs(step);
  const mantle=chip=>sculpture(m,'bib/'+key+'/'+c+'/'+chip,q=>{
    const throat=lair?cream:owl||bill||/garuda|kite|eagle/.test(key)?cream:rooster||sun?gold:fanBird?0x0f848b:k;
    q.ellipsoid(0,.449,0,owl?.297:.272,.316,.258,c,13,9);
    q.ellipsoid(0,.416,.089,.222,.234,.193,throat,12,8);
    for(let j=-2;j<=2;j++){
      if(chip&&j%2)continue;
      const scarf=lair?cream:owl?j%2?k:accent:rooster?gold:fanBird?c:throat;
      feather(q,j*.084,.536,.247-j*j*.023,.066,.246-j*j*.016,scarf,3.142+j*.221,-.19,shade(scarf,1.279));
      if(!q.coarse)feather(q,j*.078,.454,.291-j*j*.02,.057,.171-j*j*.012,scarf,3.142+j*.18,-.186,shade(scarf,1.319));
    }
    if(!chip&&key==='gagak_hawker_boss'){
      q.ellipsoid(0,.067,.267,.188,.053,.163,0x2c79bd,11,5);
      q.frustum(0,.109,.267,.126,.131,.046,0x44b8e3,12);
      q.ellipsoid(0,.14,.258,.084,.024,.071,cream,8,5);
    }
    if(!chip&&key==='cloister_sentinel')for(let j=0;j<3;j++){
      for(let i=-2;i<=2;i++)q.ellipsoid(i*.059,.416-j*.056,.284-i*i*.005-.018*j,
        .046,.054,.027,(i+j)%2?0xebc994:cream,7,5);
    }
    if(!chip&&key==='my_perak_hornbill')for(const d of sides){
      q.curve([[d*.267,.59,-.081,.048,brass],[d*.19,.511,.204,.059,red],
        [d*.051,.404,.318,.054,0xb22923]],8);
      q.sweep([[d*.038,.431,.343,.037,gold],[d*.087,.332,.357,.059,red],
        [d*.194,.246,.296,.042,gold]],7);
      q.ellipsoid(.071*d,.393,.366,.059,.054,.024,brass,10,7);
    }
    if(!chip&&(/garuda/.test(key)||fanBird||sun||key==='my_perak_hornbill'||key==='cloister_sentinel')){
      for(let i=-4;i<=4;i++){
        const a=i*.318;
        bead(q,.266*Math.sin(a),.465+.114*(1-Math.cos(a)),.301*Math.cos(a),.043,gold);
      }
      gem(q,0,.449,.348,.117,key==='celestial_garuda'?0x1795ff:red);
    }
  });
  m.group(0,rise,drive*.177,0,()=>{
    if(key==='sea_eagle_sovereign'&&!p.spent)for(const d of sides){
      m.curve([[0,.034,.209,.051,0x3871ac],[d*.206,.062,.176,.071,0x58cfed],
        [d*.379,.071,.107,.044,0xb4eafd],[d*.421,.124,.121,.012,cream]],7);
    }
    tail(m,p);
    wings(m,p,owl);
    if(key==='orchid_duchess'||key==='kenyalang_ubin')mantle(false);
    else joint(m,p,0,-.1,.443,.21,.141,mantle);
    for(const d of sides)talon(m,p,d,flying);
    const h=(owl?.703:.771)+.023*beat+.049*p.prep-.099*drive;
    const bob=owl?.431*Math.sin(.7*t)*(1-drive):step*.136;
    m.group(0,h,.074+.182*drive-.065*p.prep,bob,()=>birdHead(m,p,bill,owl),owl?1.044:1.077,.36*drive-.144*p.prep);
    if (sun||key==='ubin_bellbird')joint(m,p,2,0,.384,.299,.099,chipped=>{
      if(chipped) return;
      if(sun){
        gem(m,0,.392,.342,.123,red);
        bead(m,0,.401,.413,.041,gleam);
      }else m.group(0,.447,.312,0,()=>bell(m,0,-.087,.031,.121),1,.09+.21*drive,.188*beat+.479*drive);
    });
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
