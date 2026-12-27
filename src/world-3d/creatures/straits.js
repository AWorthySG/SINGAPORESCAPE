// Residents of the two straits. Keep what they carry attached to the wrists,
// even during a pounce. Their local produce is also drawn on the field plots.
import { gold, dark, bead, eyes, bell, shade, sides, cream, brass, ice, pearl, slate, moss,
  spike, gem, leaf, rosette, rig, blossom } from '../bosses/forms.js';
import { monkey } from './mammals.js';
import { hog, stagBeetle } from './rooters.js';

function snack(m,key) {
  if(key==='my_bakery_binturong') {
    m.ellipsoid(0,0,0,.19,.105,.113,0xbe5923,11,6);
    for(let j=-1;j<=1;j++) m.group(j*.091,.049,.023,.267,()=>{
      m.ellipsoid(0,0,0,.027,.066,.086,0xf7cc74,8,5);
    });
  } else if(key==='my_kaya_otter') {
    for(let j=-1;j<=1;j++) m.block(0,j*.043,0,.333,.048,.234,j===0?0x84b237:0xce6528);
    m.block(0,.068,0,.302,.02,.198,0xffd687);
    m.block(.014,.084,.016,.093,.031,.077,cream);
  } else if(key==='my_nutmeg_glider') {
    for(const d of sides) leaf(m,0,0,0,d*1.6,.237,0x73a128,.561);
    m.ellipsoid(0,.003,.018,.101,.126,.087,0x903421,8,6);
    for(let j=-1;j<=1;j++) m.rod(j*.071,-.087,.089,j*.056,.096,.089,.018,0xe94921,5);
  } else if(key==='id_durian_bat') {
    const c=0x729420;
    m.ellipsoid(0,0,0,.148,.166,.146,c,9,6);
    for(let j=0;j<15;j++) m.group(0,0,0,2.4*j,()=>{
      const a=Math.acos(1-2*(j+.5)/15);
      spike(m,0,.134*Math.cos(a),.115*Math.sin(a),.053,.094,j%3?0xc4c636:moss,a);
    });
    m.rod(0,.105,.006,.03,.212,.022,.028,brass,6);
  }
}
function thieves(m,p) {
  const {key,c,k,t,step,drive,prep}=p;
  const cat=key==='my_bell_civet',baker=key==='my_bakery_binturong',otter=key==='my_kaya_otter';
  const bat=key==='id_durian_bat',glide=key==='my_nutmeg_glider',air=glide||bat;
  const y=(air?.572+.083*Math.sin(t*6):otter?.368:.308)+.033*Math.abs(step)+.128*drive-.07*prep;
  const sway=.097*Math.sin(t*4.35);
  m.group(0,y,drive*.139,0,()=>{
    m.ellipsoid(0,.011,-.067,.249,.247,air?.296:.33,c,10,6);
    m.ellipsoid(0,.004,.061,.199,.211,.244,k,9,6);
    if(!bat) {
      const a=cat||glide, top=otter?-.237:.543;
      m.curve([[0,0,-.297,.069,c],[-.106,-.034,-.459,.087,c],
        [-.293,top*.258,-.475,a?.101:.08,a?dark:c],[-.428+sway,top*.592,-.428,baker?.13:.094,c],
        [-.415+sway,top*.897,-.327,otter?.053:.109,cat?dark:c],
        [-.272+sway,top,-.25,.06,cat?k:c],[-.221+sway,top*.892,-.221,.01,cat?dark:k]],8);
    }
    for(const d of sides) {
      if(air) {
        const a=.29+.661*Math.sin(t*(bat?13:6.4))-.64*drive;
        m.group(d*.161,.046,-.067,0,()=>{
          const edge=[[0,.081,.072],[.201*d,.147,.096],[.479*d,.159,.044],
            [.633*d,.069,-.139],[.46*d,-.053,-.208],[.311*d,-.101,-.321],[.099*d,-.202,-.268]];
          const base=[0,-.113,-.002];
          for(let i=1;i<edge.length;i++) {
            m.tri(base,edge[i-1],edge[i],bat?i%2?0x8f4768:0x673955:0xffcf88);
            m.rod(...edge[i-1],...edge[i],i<4?.024:.013,c,6);
            if(i===2||i===4) m.rod(...base,...edge[i],.012,c,5);
          }
          if(glide) bead(m,.459*d,.156,.045,.061,c);
        },1,-.105,d*a);
      }
      const tip=.114*d;
      const stride=step*d;
      toe(m,tip,-y+.064+(air?y-.286:Math.max(0,stride)*.092),-.139-stride*.112,c);
      const arm=cat?.209:.168;
      const z=(cat?.174:.344)+.17*drive;
      const end=cat?-y+.066+Math.max(0,-stride)*.083:-.134+.081*drive;
      m.rod(.206*d,.035,.054,arm*d,end,z,.062,c,7);
      bead(m,arm*d,end,z,.069,cat?dark:c);
      if(cat)for(let j=0;j<5;j++) bead(m,.207*d,.088+(j%2)*.059,-.226+.071*j,.033,0x503039);
    }
    if(!cat) m.group(0,-.128+.081*drive,.364+.171*drive,0,()=>snack(m,key),1,-.21+.29*drive,.081*step);
    else for(let i=-1;i<=1;i++) bell(m,i*.125,-.134+.019*i*i,.417-.031*i*i,.069);
    m.group(0,.228-.036*drive,.183+.089*drive,.07*Math.sin(t*3),()=>{
      m.ellipsoid(0,0,0,.284,.228,.249,c,12,7);
      for(const d of sides) {
        if(bat||glide||cat) {
          spike(m,.166*d,.121,-.089,.113,bat?.25:.183,c,.034,-d*.39);
          spike(m,.18*d,.151,-.009,.068,bat?.153:.103,0xfa9584,.033,-d*.36);
        } else {
          m.ellipsoid(.194*d,.154,-.018,.084,.079,.053,c,8,5);
          bead(m,.195*d,.155,.012,.047,k);
        }
        if(cat) m.ellipsoid(.127*d,.018,.171,.122,.093,.075,dark,9,5);
        m.ellipsoid(.061*d,-.072,.213,.102,.079,.062,k,9,5);
        if(baker||otter||cat) for(const j of sides) m.rod(.085*d,-.065,.251,.342*d,-.046+j*.048,.258,.006,pearl,4);
        if(baker) for(let j=0;j<3;j++) spike(m,.222*d,.075-.059*j,.06,.056,.136,slate,0,-d*(1.452+j*.34));
      }
      eyes(m,.124,.018,cat?.254:.215,.047,cat||baker);
      m.ellipsoid(0,-.034,.272,.04,.032,.024,dark,8,5);
      for(const d of sides) m.rod(0,-.107,.272,d*.047,-.094,.277,.009,dark,5);
      if(baker) for(let j=0;j<6;j++) bead(m,-.084+j*.037,.178-.027*(j%3),.145+j%3*.022,.015,cream);
    },1,-.021,.054*step);
  },1,-.112*prep+.117*drive);
}
function toe(m,x,y,z,c) {
  m.rod(x,-.05,-.158,x,y,z,.078,c,7);
  m.ellipsoid(x,y,z+.029,.092,.07,.121,c,8,5);
}

function artist(m,p) {
  const {step,hit,t}=p;
  monkey(m,p);
  const y=.67+.034*Math.sin(t*4)-.046*hit,colors=[0xe53594,ice,gold];
  for(let j=-1;j<=1;j++) bead(m,.107*j,y+.211,.146+.052*(1-j*j),.051,colors[j+1]);
  m.group(.27+.15*hit,.269+.13*step+.23*hit,.22+.281*hit,.051,()=>{
    m.rod(0,-.179,0,0,.249,0,.033,0xb16633,7);
    m.frustum(0,.23,0,.046,.061,.089,gold,7);
    m.sweep([[0,.252,0,.055,pearl],[0,.33,0,.077,ice],[.026,.434,0,.012,0x2453cf]],8);
    if (hit>.43) for(let j=0;j<3;j++) bead(m,.066*j,.483+.077*hit,.066*j,.026,colors[j]);
  },1,.34+1.32*hit,-.36);
}
function grove(m,p) {
  const {key,t,drive,c,k,step,prep}=p;
  if(key==='id_sago_boar') {
    hog(m,p);
    for(let i=-1;i<=1;i++) {
      const x=.187*i,y=1.16-.133*i*i;
      m.rod(x*.7,.68,-.223,x,y,-.222-.117*i*i,.037,brass,7);
      rosette(m,x,y,-.222-.117*i*i,i?.26:.343,moss,7,-.151);
    }
    return;
  }
  if(key==='my_resin_stag') {
    stagBeetle(m,p);
    m.ellipsoid(0,.398,-.109,.232,.194,.251,0xac4124,10,5);
    for(let i=-1;i<=1;i++) gem(m,.122*i,.48-.011*i*i,.045,.071,i?gold:0xff8f18);
    return;
  }
  const elephant=key==='id_peat_elephant';
  const y=.438+.047*Math.abs(step)-prep*.064;
  m.ellipsoid(0,y,-.083,.337,.317,.462,c,12,8);
  if(elephant){
    for(let j=-1;j<=1;j++) {
      const z=-.139+j*.149;
      for(const d of sides) {
        m.curve([[d*.037,y+.264,z,.035,0x658d28],[d*.196,y+.381,z-.013,.057,0x90bb38],
          [d*.394,y+.326,z-.019,.028],[d*.466,y+.217,z-.041,.002]],7);
        for(let i=0;i<4;i++)leaf(m,d*(.109+.069*i),y+.343,z,d*(.793+.214*i),.187,0x609539,-.21,.248);
      }
    }
  }else for(const d of sides)for(let i=0;i<5;i++){
    const z=-.361+.136*i;
    m.curve([[.073*d,y+.21,z,.079,slate],[.207*d,y+.336,z,.093,0xa6adc1],
      [.306*d,y+.265,z-.084,.082,pearl],[.362*d,y+.15,z-.176,.036],
      [.303*d,y+.173,z-.212,.006]],8);
  }
  for(const d of sides)for(const a of sides) {
    const v=step*a*d,u=.224*d,z=a*.251-.046+v*.094;
    const foot=.094+Math.max(0,v)*.088;
    m.rod(u,y,z-v*.062,u,foot,z,elephant?.095:.069,c,8);
    m.frustum(u,foot,z,elephant?.122:.083,elephant?.092:.064,.171,dark,7);
    if(elephant) for(let i=-1;i<=1;i++) bead(m,u+i*.049,foot-.047,z+.084,.029,k);
    else m.ellipsoid(u,y+.097,z,.154,.259,.204,shade(c,1.24),8,5);
  }
  m.group(0,y+.182+.051*prep,.279+.149*drive,.11*Math.sin(t*3.1),()=>{
    m.ellipsoid(0,0,0,.32,.277,.238,c,11,7);
    for(const d of sides) {
      m.group(.271*d,.021,-.111,0,()=>{
        m.ellipsoid(.045*d,.038,0,elephant?.201:.097,elephant?.227:.163,.046,c,8,5);
        m.ellipsoid(.055*d,.038,.021,elephant?.159:.059,elephant?.184:.112,.033,elephant?0xb97d72:k,8,5);
      },1,-.129,-d*(elephant?.47+.169*p.beat:1.193));
      if(elephant) m.curve([[.115*d,-.107,.157,.045,pearl],[.217*d,-.144,.248,.046,cream],
        [.262*d,-.109,.308,.031,cream],[.294*d,-.029,.324,.001,cream]],7);
      else {
        spike(m,.13*d,.175,-.038,.081,.343,dark,-.399,-.194*d);
        m.ellipsoid(.138*d,.244,-.057,.089,.046,.086,gold,8,4);
        spike(m,.17*d,-.137,.118,.071,.187,k,2.959);
      }
    }
    eyes(m,.131,.025,.208,.041,!elephant);
    if(elephant) {
      m.curve([[0,-.051,.198,.085,c],[0,-.205,.283,.066,c],
        [.012,-.239+.191*drive,.383,.063,c],[.072,-.149+.331*drive,.472,.052,c],
        [.071,-.026+.317*drive,.501,.061,shade(c,1.14)]],9);
      rosette(m,0,.222,-.016,.322,moss,8,.361);
      for(let j=0;j<3;j++)m.rod(-.04,-.118-.035*j,.306+.019*j,.04,-.118-.035*j,.306+.019*j,.008,0x846052,6);
      blossom(m,-.111,.302,.091,.108,0xff867d);
    } else {
      m.ellipsoid(0,-.116,.216,.142,.103,.123,k,8,5);
      m.ellipsoid(0,-.082,.314,.069,.051,.047,dark,7,5);
    }
  },1,.09*drive);
}
export const islandGrove={
  my_bakery_binturong:rig(thieves,1.09,1.01,0x48374e,0xab8e81),
  my_kaya_otter:rig(thieves,.989,.942,0x84482f,0xffce8f),
  my_bell_civet:rig(thieves,1.02,.977,0xdfac85,pearl),
  my_paint_langur:rig(artist,1.18,1.15,0x3b3147,0x958081),
  my_nutmeg_glider:rig(thieves,1.446,1.147,0xc86930,pearl),
  id_durian_bat:rig(thieves,1.464,1.218,0x693848,0xfab15e),
  id_sago_boar:rig(grove,1.213,1.324,0x48343a,0xfeb376),
  my_cloud_serow:rig(grove,1.027,1.29,0x647090,pearl),
  my_resin_stag:rig(grove,.982,.921,0xb54c19,gold),
  id_peat_elephant:rig(grove,1.165,1.109,0x7b5d55,0xd6b69b),
};
