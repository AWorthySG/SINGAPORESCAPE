import { rig, joint, anchor, bead, badge, arc, crown, gem, eyes, toe, spike, flame, shade,
  sides, red, gold, gleam, dark, pearl, cream, brass, ice, teal, pink, moss, slate, bell } from './forms.js';

function mane(m,p,snapped) {
  const {key,beat,c,k,rage,accent}=p;
  const twin=key==='equinox_merlion',star=key==='starfall_lion',sun=key==='lion_of_light';
  const jade=key==='jasper_dharma', beast=key==='nian_beast', clock=key==='parade_clockwork';
  const locks=jade||beast||clock;
  for(let j=0;j<13;j++) {
    const a=j*.4833,u=Math.sin(a),v=Math.cos(a);
    const q=snapped&&j%3===0?.493:1;
    const tone=twin&&j<6?0x604383:j%3? k:shade(k,1.264);
    const r=.203+.042*Math.sin(j*2.78);
    m.group(.229*u,.227*v,-.018,0,()=>{
      if(locks) {
        m.ellipsoid(0,.086,-.037,.104,.146,.107,tone,8,5);
        bead(m,.032,.111,.048,.063,accent);
      } else m.sweep([[0,-.044,0,.106,tone],[0,.081,-.024,.103,tone],
        [.043,r-.018,-.113,.053,shade(tone,1.311)],
        [.078+beat*.013,r+.05,-.216,.001,gleam]],8);
      if(star&&j%3===1) badge(m,0,.094,.072,.059,gleam,4);
    },q,(-.11-p.prep*.24)+(rage?-.13:0),-a);
  }
  if(sun&&!snapped) m.group(0,.572,.096,0,()=>arc(m,0,0,0,.242,gold,14),1,1.571);
  if(star&&!snapped) spike(m,0,.224,.049,.057,.266,ice,-.44);
  if((jade||beast)&&!snapped) {
    for(const d of sides) spike(m,d*.201,.166,-.056,.071,.297,gleam,-.297,-.461*d);
    gem(m,0,.24,.154,.096,teal);
  }
  if(clock) {
    for(const d of sides) loopEar(m,d,.271,.195,.111,.114,red,gold);
    gem(m,0,.277,.083,.136,teal);
  }
}
function loopEar(m,d,x,y,z,r,c,k) {
  m.ellipsoid(d*x,y,z,r,r,r*.6,c,9,5);
  bead(m,d*x,y+.014,z+.039,r*.568,k);
}
function chin(m,p,chipped,grip,c) {
  const {drive,key,spent}=p;
  const leonine=/lion|singa|jasper|nian|clockwork/.test(key);
  const clock=key==='parade_clockwork';
  const open=.021+drive*.068+(p.prep*.046);
  m.ellipsoid(0,-.087,.207,.156,.089+open,.117,dark,8,6);
  m.ellipsoid(0,-.124-open,.241,.148,.061,.112,c,8,5);
  m.ellipsoid(0,-.103-open,.287,.081,.036,.051,0xf57984,7,4);
  for(const d of sides) {
    m.ellipsoid(.069*d,-.038,.243,.102,.081,.087,c,8,5);
    if(!clock&&(!grip||!chipped||d<0)) spike(m,d*.093,-.062,.288,.024,.11,cream,2.931,-d*.077);
    if(!leonine&&(!grip||!chipped))for(let i=-1;i<=1;i++) {
      if(spent&&/tiger|huntsman/.test(key)&&d>0) continue;
      m.rod(d*.109,-.049+.019*i,.276,d*.29,-.058+.036*i,.313,.007,shade(c,.813),5);
    }
  }
  m.ellipsoid(0,.006,.311,.063,.041,.039,clock?red:dark,8,5);
}

function cat(m,p) {
  const {key,c,k,t,step,beat,drive,prep,maim,spent}=p;
  const fish=key==='merlion'||key==='equinox_merlion',clock=key==='parade_clockwork';
  const royal=/lion|singa|jasper|nian|clockwork/.test(key);
  const sultan=key==='my_gambier_sultan',cloud=key==='my_cloud_leopard';
  const tiger=sultan||/tiger|harimau|huntsman/.test(key);
  const jade=key==='jasper_dharma',spirit=key==='shadow_panther'||key==='black_squall';
  const bites=key==='merlion'||key==='equinox_merlion'||key==='iron_dune_jackal'||key==='nian_beast'||key==='lion_of_light';
  const jewel=key==='harimau_jadian'||key==='rattan_matron'||key==='iron_dune_jackal';
  const high=.373+.033*Math.abs(step)-.061*prep;
  const headY=high+(royal?.404:.283)-.083*drive;
  const armPoint=royal?[.208,headY+.092,.253,.166]:[.079,high+.191,-.038,.192];
  joint(m,p,0,...armPoint,chipped=>{
    m.ellipsoid(0,high,-.107,.274,.263,.384,c,11,7);
    if(tiger) for(let i=0;i<4;i++) {
      const z=.097-i*.122;
      for(const d of sides) if(!chipped||d<0||i!==2) m.sweep([[0,high+.263,z,.033,k],[.16*d,high+.214,z+.038,.046,k],[d*.239,high+.067,z-.019,.008,k]],6);
    }
    if(cloud) for(const d of sides) for(let i=0;i<5;i++){
      if(chipped&&d>0&&i===2) continue;
      const a=.085-.098*i,u=.194+.046*Math.sin(i*.79);
      m.ellipsoid(d*u,high+.058,a,.065,.091,.065,k,7,5);
      m.ellipsoid(d*(u+.026),high+.058,a,.059,.053,.047,0xb85e31,7,4);
      bead(m,d*.11,high+.226,a,.034,k);
    }
    if(!royal&&(jewel||spirit)) {
      for(let i=0;i<5;i++) {
        const r=.21-i*.027;
        if(chipped&&i===1) continue;
        const z=.139-.121*i;
        if(spirit) flame(m,(i%2?.117:-.117),high+r*.67,z,.246,k,t+i*.71);
        else m.frustum(0,high+r,z,.183,.071,.127,i%2?k:p.accent,7);
      }
    }
  });
  const tail=()=>{
    const wave=.126*Math.sin(t*3),rise=.133*Math.sin(t*3-.6);
    if(fish) {
      const tip=spent&&key==='equinox_merlion';
      m.sweep([[0,high,-.074,.261,teal],[-.092,.257,-.329,.216,0x3f9ec2],[-.218,.196,-.494,.184,0x61b6dc],
        [-.342,.322,-.554,.142,0x457da7],[-.411,.516,-.496,.089,0x79c8ed],[-.447,.614,-.484,.061,ice]],10);
      for(let j=0;j<9;j++) bead(m,-.404+.067*(j%3),.221+Math.floor(j/3)*.056,-.409,.037,j%2?ice:cream);
      if(!tip)for(const d of sides)m.group(-.424,.591,-.491,0,()=>{
        m.ellipsoid(0,.097,0,.086,.191,.047,0xbbdcff,9,6);
      },1,rise,d*.631);
      return;
    }
    const end=[-.274+wave,.656+rise,-.523];
    m.sweep([[0,high,-.256,.067,k],[.028,.367,-.501,.048,k],[-.143,.292,-.624,.051,c],
      [-.347,.371,-.604,.043,c],[-.416,.537,-.57,.041,k],[...end,.041,k]],7);
    if(!spent||key!=='rattan_matron')m.ellipsoid(...end,.091,.116,.084,royal?k:shade(c,1.48),8,5);
  };
  if(key==='equinox_merlion'||key==='rattan_matron') joint(m,p,2,-.413,.587,-.523,.119,tail);
  else tail();
  for(const d of sides) for(const u of sides) {
    if(fish&&u<0)continue;
    const attack=u>0&&d<0;
    const lunge=attack?drive*.342:0;
    const y=.091+.071*Math.max(0,d*u*step)+(attack?.169*prep+.13*drive:0);
    const z=.231*u-.067+d*u*step*.101+lunge,x=.203*d;
    const claws=chipped=>{
      m.rod(.177*d,high-.036,.205*u-.067,x,y,z,.089,c,7);
      toe(m,x,y,z,.117,c,chipped?shade(c,.772):royal?gold:spirit?p.light:pearl);
      if(cloud&&!spent) {
        const q=.126*step*d;
        m.curve([[x,y,z,.04,ice],[x+d*.157,y+.047,z-.082,.047,cream],[x+d*.145,y+.158+q,z-.226,.032,ice],
          [x+d*.07,y+.208+q,z-.237,.012,cream]],7);
      }
      if(key==='iron_dune_jackal') m.frustum(x,y+.089,z,.119,.106,.086,slate,8);
      if(attack&&jade&&!chipped) bead(m,x,y+.061,z+.127,.096,gold);
      if(clock)m.frustum(x,y+.069,z,.129,.108,.044,teal,8);
    };
    if(!bites&&attack)joint(m,p,1,x,y,z+.081,.122,claws);
    else if(u<0&&d>0&&key==='shadow_panther')joint(m,p,2,x,y,z,.11,claws);
    else claws(false);
  }
  if(jewel||key==='night_safari_tiger'||key==='nian_beast'||clock) {
    m.frustum(0,high+.014,.129,.223,.231,.072,red,10);
    const charm=chipped=>{
      if (chipped) return;
      if(clock) {
        for(const d of sides)m.ellipsoid(.196*d,high-.056,.289,.094,.101,.044,gold,8,5);
      } else if(key==='nian_beast') {
        for(let i=-1;i<=1;i++)m.frustum(i*.092,high-.089,.357,.043,.044,.174,red,7);
      } else bell(m,0,high-.167,.361,.087);
    };
    if(key==='harimau_jadian'||key==='nian_beast'||clock)joint(m,p,2,0,high-.093,.354,.111,charm);
    else charm(false);
  }
  m.group(0,headY+.024*beat,.196+drive*.153,step*.11,()=>{
    if(royal) joint(m,p,0,.183,.19,.049,.163,chipped=>mane(m,p,chipped));
    const base=fish||key==='singa_of_temasek'||key==='starfall_lion'?cream:c;
    m.ellipsoid(0,0,.009,.29,.256,.258,base,12,7);
    for(const d of sides) {
      if(!royal) {
        m.group(.198*d,.173,.021,0,()=>{
          m.frustum(0,.063,0,.102,.013,.172,c,6);
          m.frustum(0,.044,.036,.081,.008,.113,pink,6);
        },1,0,-.456*d);
      } else if(!clock) loopEar(m,d,.217,.128,.093,.081,base,pink);
      if(tiger)for(let i=0;i<2;i++) m.rod(.27*d,.049-i*.079,.083,.197*d,.021-.079*i,.173,.018,k,5);
    }
    if(tiger)for(let i=-1;i<=1;i++) m.rod(i*.074,.218,.093,i*.047,.104,.221,.021,k,6);
    eyes(m,.129,.047,.221,clock?.066:.051,!clock,spirit?p.light:null);
    if(clock) for(const d of sides)arc(m,d*.131,.053,.224,.097,gold);
    if(sultan)joint(m,p,2,0,.279,.056,.131,chipped=>{
      if(chipped) return;
      crown(m,0,.218,.069,.153,gold,teal,6);
      for(let j=-2;j<=2;j++)spike(m,.051*j,.262,.076,.041,.171-.014*j*j,gleam,-.325,-j*.438);
    });
    if(cloud)for(const d of sides){
      for(let i=0;i<3;i++)bead(m,d*(.196+.016*i),.109-.061*i,.143,.028,k);
      for(let i=0;i<2;i++)bead(m,d*(.033+.063*i),.153,.191-.016*i,.025,k);
    }
    if(key==='singa_of_temasek') crown(m,0,.408,.146,.198,gold,red);
    if(key==='iron_dune_jackal') {
      m.frustum(0,.113,0,.283,.245,.084,slate,11);
      for (const d of sides) m.group(.17*d,.181,-.016,0,()=>m.frustum(0,.111,0,.119,.013,.312,k,5),1,-.31,-.481*d);
      gem(m,0,.156,.248,.111,red);
    }
    if(key==='rattan_matron') {
      for(let i=0;i<6;i++)bead(m,.16+.071*Math.sin(1.047*i),.196+.066*Math.cos(1.047*i),.113,.053,ice);
      bead(m,.164,.196,.159,.037,gleam);
      for(const d of sides) m.rod(.267*d,.092,.116,.192*d,.062,.171,.019,k,6);
    }
    if(key==='black_squall') {
      for (let j=-1;j<=1;j++) {
        m.sweep([[j*.129,.136,-.116,.084,k],[j*.172,.287,-.103,.067,0x2774b4],
          [j*.207,.339,-.274,.053,k],[j*.214,.29+.051*beat,-.423,.007,ice]],6);
      }
      m.rod(-.157,.172,.188,-.075,.104,.23,.013,ice);
    }
    if(key==='shadow_panther') {
      for(const d of sides) flame(m,.265*d,.109,-.122,.37,k,t);
      badge(m,0,.191,.171,.073,p.light,4);
    }
    if(bites)joint(m,p,1,0,-.064,.293,.121,chipped=>chin(m,p,chipped,true,pearl));
    else if(!sultan&&!['shadow_panther','parade_clockwork','harimau_jadian','rattan_matron'].includes(key))
      joint(m,p,2,0,-.061,.289,.132,chipped=>chin(m,p,chipped,false,pearl));
    else chin(m,p,false,false,pearl);
    if(key==='merlion') joint(m,p,2,0,-.116,.404,.082,chipped=>{
      if(chipped) {bead(m,0,-.206,.386,.033,ice);return;}
      const target=.603+.283*drive;
      m.sweep([[0,-.101,.293,.043,ice],[0,-.073,.456,.063,0x72c5ef],[0,-.094,target,.043,ice],[0,-.216,target+.079,.031,0x57b7e2]],7);
      for(let i=0;i<3;i++)bead(m,.067*Math.sin(t*7+i),-.224-.062*i,target+.094+.026*i,.027,ice);
    });
    if(key==='lion_of_light'||key==='iron_dune_jackal') anchor(m,p,2,0,-.194,.191,.119);
  },1,drive*.14-prep*.105);
}

export const prideBosses={
  my_gambier_sultan:rig(cat,1.094,1.291,0xf38827,0x412b33,teal),
  my_cloud_leopard:rig(cat,1.143,1.15,0xf7c363,0x563041,ice),
  merlion:rig(cat,1.172,1.242,0xe7f4ff,0xbad5ee,ice),
  equinox_merlion:rig(cat,1.176,1.266,0xffe9bc,0xffaa2f,0xa586ff),
  nian_beast:rig(cat,1.131,1.294,0xe15230,0xc12823,gold),
  lion_of_light:rig(cat,1.148,1.433,0xffecc1,0xffa329,gleam),
  starfall_lion:rig(cat,1.128,1.281,0xffedd4,0x205192,ice),
  singa_of_temasek:rig(cat,1.161,1.403,0xfcd7b8,0xb82f23,gold),
  jasper_dharma:rig(cat,1.106,1.291,0xe48627,0xeb3e15,gold),
  parade_clockwork:rig(cat,1.043,1.238,0xe74524,0xe23636,teal),
  black_squall:rig(cat,1.041,1.023,0x282438,0x4889dd,ice),
  shadow_panther:rig(cat,1.079,1.042,0x392d43,0x9943ab,0xfd94ed),
  night_safari_tiger:rig(cat,1.015,.994,0x425285,0xfff6dc),
  ashen_huntsman:rig(cat,.99,1.019,0xf8e4e5,0x493455,0x9158b2),
  harimau_jadian:rig(cat,1,.997,0xf9982f,0x56292b,gold),
  rattan_matron:rig(cat,1,.996,0xc98246,0x683824,0x68d0eb),
  iron_dune_jackal:rig(cat,1,.996,0xac6a43,0x373348,0x8a8299),
};
