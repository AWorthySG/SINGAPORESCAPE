import {regent,crestFeathers} from './quills.js';
import {districtTail,pinion} from './primaries.js';
import {cape,flightPlan,train} from './aerie.js';
import {rig,joint,bead,gem,shade,bell,blossom,pink,teal,gold,brass,gleam,pearl,cream,dark,red,ice,sides} from './forms.js';
import {plume as feather,wings,talon} from './flight.js';
import {birdHead} from './beaks.js';
import {perch,plumageTrim} from './songbirds.js';
import {sculpture} from './finish.js';
import {cresting} from './brush.js';

function fan(m,p,orchid) {
  const {drive,beat}=p;
  joint(m,p,orchid?0:2,.589,.767,-.361,.141,chipped=>{
    for(let i=-6;i<=6;i++) {
      if(chipped&&i>0&&i%2===1)continue;
      const high=p.form?.lair;
      const a=i*((high?.191:orchid?.187:.214)+.017*beat-.058*drive);
      m.group(0,.293,-.291,0,()=>{
        const h=high?(i%2?.713:1.19-.076*Math.abs(i)):orchid?(.996+.201*Math.cos(i*1.174)-.029*Math.abs(i)):(.67+.437*Math.abs(i)/6);
        train(m,p,i,h,orchid);
        if(orchid&&i%2)blossom(m,0,h-.195,.092,high?.142:.174,i%3?pink:0xc0146f);
      },1,-.139-.084*drive,-a);
    }
  });
}
function tail(m,p) {
  const {key,t,c,k}=p;
  if(key==='great_argus_monarch'||key==='orchid_duchess')return fan(m,p,key==='orchid_duchess');
  if(pinion(p))return districtTail(m,p);
  if (key==='seven_suns') {
    for(let i=-3;i<=3;i++)m.group(0,.303,-.214,0,()=>{
      feather(m,0,0,0,.108,1.051,i%2?red:gold,.02,.04,red);
      m.curve([[0,.981,-.077,.058,red],[0,1.072,-.109,.139,0xf06513],[0,1.167,-.123,.083,red],[.031,1.233,-.111,.037,red],[.011,1.319,-.084,.001,gold]],9);
      for(const d of sides)m.curve([[0,1.011,-.066,.021,red],[d*.096,1.061,-.078,.035,0xff7322],
        [d*.103,1.143,-.079,.02,red],[d*.063,1.192,-.072,.001,gold]],7);
      bead(m,0,1.064,-.028,.104,0xffb91e);
      bead(m,0,1.064,.036,.079,gleam);
      bead(m,-.028,1.097,.094,.034,cream);
    },1,-.294,-i*.329);
    return;
  }
  if(key==='jago_rooster_king'){
    for(let i=-2;i<=2;i++) {
      const d=i*.118,y=.741-.031*i*i+.045*Math.sin(t*4+i),tip=0x478e77;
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
          [i*.349,.357+.078*Math.sin(t*3+i),-.869,.067,shade(col,1.187)],
          [i*.399,.316+.115*Math.sin(t*3+i),-.992,.047,col],
          [i*.424,.391+.105*Math.sin(t*3+i),-1.081,.021,shade(col,1.231)],
          [i*.379,.441+.101*Math.sin(t*3+i),-1.123,.002,gleam]],8);
        bead(m,i*.154,.393+.04*Math.sin(t*3+i),-.652,.039,gold);
      }else if(fork){
        const d=Math.sign(i),drift=.06*Math.sin(t*3);
        m.curve([[0,.389,-.106,.052,k],[.19*d,.291,-.286,.062,c],[.42*d,.205+drift,-.447,.054,k],
          [.618*d,.147+drift,-.589,.031,c],[.843*d,.121+drift,-.753,.001,0xbfc9ff]],8);
        if(!m.coarse)feather(m,d*.113,.29,-.211,.081,.39,cream,-d*2.023,.811,0xa89cc8);
      }else feather(m,0,.419,-.088,.087,.437,i%2?k:c,i*.299,-1.608+.167*Math.sin(t*3+i));
    }
  };
  if(fork)joint(m,p,2,.422,.206,-.447,.129,train);
  else train(false);
}

function bird(m,p) {
  const {key,k,c,accent,beat,t,step,drive}=p;
  const owl=/owl|sentinel|bellbird|swallow/.test(key),bill=key==='my_perak_hornbill'||key==='kenyalang_ubin'||key==='monsoon_herald';
  const song=/bellbird|swallow/.test(key);
  const fanBird=/duchess|argus/.test(key),sun=key==='seven_suns'||key==='fenghuang';
  const rooster=key==='jago_rooster_king',crow=key==='gagak_hawker_boss',calm=fanBird||crow||rooster||owl||bill;
  const lair=p.art==='lair_jago_rooster_king';
  const flying=!calm||key==='typhoon_swallow';
  const rise=flying?.104-.056*Math.sin(t*(p.rage?7.8:5.9)):.021*Math.abs(step);
  const mantle=chip=>sculpture(m,'bib/'+(p.form?.id??key)+'/'+c+'/'+chip,q=>{
    const throat=lair?cream:owl||bill||/garuda|kite|eagle/.test(key)?cream:rooster||sun?gold:fanBird?0x0f848b:k;
    cape(q,p,throat,owl);
    for(let j=-2;j<=2;j++){
      if(chip&&j%2)continue;
      const scarf=lair?cream:song?cream:owl?j%2?k:accent:rooster?gold:fanBird?c:throat;
      feather(q,j*.084,.536,.247-j*j*.023,.066,.246-j*j*.016,scarf,3.142+j*.221,-.19,shade(scarf,1.279));
      if(!q.coarse)feather(q,j*.078,.454,.291-j*j*.02,.057,.171-j*j*.012,scarf,3.142+j*.18,-.186,shade(scarf,1.319));
    }
    if(!chip)plumageTrim(q,p);
    if(!chip&&key==='gagak_hawker_boss'){
      q.ellipsoid(0,.067,.267,.218,.058,.187,0x2c79bd,12,6);
      q.frustum(0,.109,.267,.18,.141,.064,0x44b8e3,14);
      q.frustum(0,.137,.267,.147,.147,.023,0x21609c,14);
      for(let j=-2;j<=2;j++)bead(q,.043*j,.143,.303-.019*j*j,.028,j%2?gold:cream);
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
    if(!chip&&key==='the_garuda'){
      for(const d of sides){
        q.curve([[0,.461,.348,.024,brass],[.133*d,.511,.289,.031,gold],
          [.245*d,.57,.174,.026,gold],[.263*d,.606,.032,.012,brass]],8);
        for(let j=0;j<4;j++)feather(q,d*(.049+.057*j),.475+.023*j,.316-.039*j,
          .052,.136-.009*j,gold,-d*(1.26-.169*j),-.013,gleam);
        feather(q,.054*d,.405,.331,.053,.115,brass,d*2.772,.089,gold);
      }
      gem(q,0,.449,.342,.12,0xff9d13);
    }else if(!chip&&(/garuda/.test(key)||fanBird||sun||key==='my_perak_hornbill'||key==='cloister_sentinel')){
      for(let i=-4;i<=4;i++){
        const a=i*.318;
        bead(q,.266*Math.sin(a),.465+.114*(1-Math.cos(a)),.301*Math.cos(a),.043,gold);
      }
      gem(q,0,.449,.348,.117,key==='celestial_garuda'?0x1795ff:red);
    }
  });
  m.group(0,rise,drive*.177,0,()=>{
    if(key==='sea_eagle_sovereign'&&!p.spent){
      for(const d of sides){
        m.group(.273*d,.058,.139+.017*beat,d>0?0:Math.PI,()=>cresting(m,0,0,0,.72));
        m.curve([[0,.034,.179,.051,0x3871ac],[d*.206,.062,.146,.076,0x58cfed],
          [d*.379,.071,.107,.044,0xb4eafd],[d*.394,.105,.121,.017,cream]],7);
        if(!m.coarse)m.curve([[0,.058,.216,.006,cream],[d*.095,.075,.208,.014,cream],
          [d*.197,.094,.215,.011,ice],[d*.347,.128,.186,.001,cream]],6);
      }
    }
    if(key==='kenyalang_ubin')perch(m);
    regent(m,p);
    tail(m,p);
    wings(m,p,owl);
    if(key==='orchid_duchess'||key==='kenyalang_ubin')mantle(false);
    else joint(m,p,0,-.1,.443,.21,.141,mantle);
    for(const d of sides)talon(m,p,d,flying);
    const h=(owl?.717:.776)+.207*(flightPlan(p).stride-1)+.023*beat+.049*p.prep-.099*drive;
    const bob=owl?.431*Math.sin(.7*t)*(1-drive):bill||crow?.232*Math.sin(t*1.36)*(1-drive):step*.136;
    m.group(0,h,(flying?.186:.123)+.182*drive-.065*p.prep,bob,()=>{birdHead(m,p,bill,owl&&!song);crestFeathers(m,p);},owl?.973:.926,.36*drive-.144*p.prep);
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
