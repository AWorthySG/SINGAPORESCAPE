import { rig, joint, anchor, bead, badge, eyes, toe, crown, shade, spike, arc, gem, leaf, rosette, blossom,
  dark, red, brass, gold, pearl, gleam, wood, cream, moss, pink, teal, slate, ice, sides } from './forms.js';

function branch(m,p,d,c,snapped) {
  const rain=p.key==='rain_tree_stag', sun=p.key==='sunwheel_stag', star=p.key==='parade_aurora';
  const path=[[d*.122,.177,.014,.053,c],[d*.263,.317,.029,.045,c],[d*.357,.414,.017,.038,c],
    [d*.342,.538,-.032,.019,c]];
  if(snapped&&d>0) path.splice(2);
  m.sweep(path,7);
  if(!snapped||d<0) for(let i=0;i<2;i++) {
    const x=(.205+i*.262)*d;
    m.sweep([[d*.31,.364,.021,.032,c],[x,.414,.006,.026,c],[x+.042*d,.517,.013,.014,c]],6);
    if(rain) {
      m.ellipsoid(x,.521,.018,.156,.083,.121,i?0x58892c:0x7aaf38,8,5);
      m.ellipsoid(x+.061,.552,.063,.077,.049,.061,0xa1d349,7,4);
    } else if(star||sun) gem(m,x,.491,.025,.049,star?ice:gold);
    else for(const a of sides)leaf(m,x,.45,.017,a*1.2,.129,moss,.747);
  }
}
function hoof(m,p) {
  const {key,t,step,drive,prep,c,k,accent,beat}=p;
  const elk=/stag|monarch|aurora/.test(key), boar=/boar|tusk/.test(key),buff=!elk&&!boar;
  const rock=key==='granite_tusker',wheat=key==='sorghum_tusk',grass=key==='coney_behemoth';
  const festival=key==='parade_aurora',sun=key==='sunwheel_stag';
  const y=(elk?.48:.373)+.041*Math.abs(step);
  for(const d of sides) for(const a of sides) {
    const stride=d*a*step,ankle=[.192*d,.082+Math.max(0,stride)*.112+(d<0&&a>0?prep*.111:0),.245*a+stride*.153-.024];
    const f=chipped=>{
      m.rod(.183*d,y,.2*a,...ankle,elk?.062:.083,c);
      m.frustum(...ankle,chipped?.069:.096,.074,.137,chipped?dark:k,7);
      if(festival) m.frustum(ankle[0],ankle[1]+.083,ankle[2],.087,.094,.055,teal,7);
    };
    if(d<0&&elk&&a===1) joint(m,p,1,...ankle,.104,f);
    else if(d>0&&buff&&a===-1) joint(m,p,2,...ankle,.137,f);
    else f(false);
  }
  joint(m,p,0,-.124,y+.192,-.082,.191,chipped=>{
    m.ellipsoid(0,y,-.091,elk?.253:.329,elk?.231:.311,.418,c,11,7);
    if(rock) {
      for(let j=-1;j<=1;j++)for(let i=-2;i<=1;i++){
        if(chipped&&i===0&&j<1) continue;
        const z=.163*i,x=.198*j,h=y+.225-.092*Math.abs(j)-i*i*.014;
        m.ellipsoid(x,h,z,.181,.154,.173,i%2?slate:c,6,4);
        if(i<1&&j===0)spike(m,x,h+.076,z,.108,.248+i*.027,ice,-.333);
      }
    } else if(boar||grass) {
      for(let i=-2;i<=1;i++) {
        if (chipped&&i===0)continue;
        const z=.151*i,h=y+.271-i*i*.019;
        if(grass) rosette(m,0,h,z,.223,0x648527,5,.56);
        else spike(m,0,h,z,.136,.196,wheat?gold:k,-.735);
      }
    } else if(festival){
      m.sweep([[0,y+.171,.096,.132,teal],[-.089,y+.241,-.184,.163,0x327ac4],[-.146,y+.172,-.493,.168,0x663c98],[-.081,y+.237,-.686,.066,pink]],8);
      badge(m,0,y+.209,-.027,.079,pearl);
    } else for(const d of sides) for(let j=0;j<4;j++) bead(m,d*.201,y+.115+.036*(j%2),-.371+j*.113,.046,accent);
  });
  m.rod(0,y+.01,-.394,Math.sin(t*4)*.114,y+.196,-.542,.033,k,6);
  const ny=y+(elk?.389:buff?.237:.142)-.132*(prep+drive);
  m.rod(0,y,.161,0,ny,.253,elk?.129:.178,c,8);
  m.group(0,ny,.297+drive*.221,step*.121,()=>{
    m.ellipsoid(0,0,.019,elk?.24:.297,elk?.232:.274,.266,c,11,7);
    for(const d of sides) {
      m.ellipsoid(d*.213,.124,-.008,.084,.119,.064,c,7,5);
      m.ellipsoid(d*.221,.154,.026,.058,.079,.045,pink,7,4);
    }
    eyes(m,.128,.051,.226,.046,!festival);
    if(boar) {
      if(wheat) joint(m,p,2,-.24,.169,-.027,.143,chipped=>{
        for(let j=0;j<13;j++) m.group(0,0,0,0,()=>{
          if(!chipped||j%3!==0) m.ellipsoid(0,.279,-.047,.072,.131,.091,j%2?brass:gold,7,5);
        },1,-.331,j*.483);
      });
      joint(m,p,1,-.216,-.079,.331,.117,chipped=>{
        for(const d of sides) m.sweep([[d*.126,-.149,.187,.064,pearl],[d*.215,-.106,.313,.048,rock?ice:pearl],
          [d*.25,chipped&&d<0?-.056:.071,.391,.005,rock?ice:cream]],8);
      });
    }
    const snout=chipped=>{
      const z=.286;
      m.ellipsoid(0,-.061,z,boar?.153:.146,.105,.103,boar?chipped?0xce7465:pink:buff?shade(c,1.236):pearl,10,6);
      for (const d of sides) bead(m,.057*d,-.044,z+.089,.027,dark);
    };
    if(boar&&!wheat)joint(m,p,2,0,-.066,.346,.115,snout);
    else if(grass)joint(m,p,1,0,-.063,.333,.111,snout);
    else snout(false);
    if (elk) joint(m,p,2,.289,.37,.012,.172,chipped=>{
      for(const d of sides) branch(m,p,d,festival||sun?gold:wood,chipped);
      if(sun&&!chipped)arc(m,0,.326,-.025,.287,gold,16);
    });
    if (buff) joint(m,p,grass?0:1,.307,.207,.013,.182,chipped=>{
      for(const d of sides) {
        const end=chipped&&d>0;
        const horn=[[.14*d,.133,-.091,.091,k],[.312*d,.141,-.017,.086,k],[.441*d,.202,.041,.057,pearl]];
        if(!end) horn.push([.488*d,.302,.035,.029,pearl],[.378*d,.382,.024,.002,dark]);
        m.sweep(horn,8);
        if(grass) leaf(m,.347*d,.211,.044,d*1.041,.221,0x759c3e,.549);
      }
    });
    if(festival)gem(m,0,.173,.201,.084,ice);
    if(wheat||key==='boar_king'||key==='meranti_monarch'||key==='kranji_buffalo_king')crown(m,0,.281,.036,.138, gold,accent);
  },1,.166*prep-.224*drive+.044*beat);
}

function fruit(m,p) {
  const {c,k,t,step,drive,hit}=p;
  const h=.54+.056*Math.abs(step)-.151*drive;
  for(const d of sides) toe(m,.187*d,.108,.154+d*step*.116,.149,k,gold);
  m.group(0,h,drive*.161,0,()=>{
    joint(m,p,0,0,.243,-.16,.197,chipped=>{
      m.ellipsoid(0,0,0,.423,.456,.322,c,12,8);
      for(let j=-1;j<=2;j++)for(let i=0;i<11;i++){
        if(chipped&&j>0&&i>=5&&i<=7)continue;
        const a=i*.571+.201*j,r=.36-j*j*.027;
        if (Math.cos(a)>.61&&j<=1) continue;
        spike(m,r*Math.sin(a),.147*j,r*.771*Math.cos(a),.092,.196,i%2?k:c,Math.cos(a)*1.084,-Math.sin(a));
      }
    });
    joint(m,p,1,-.419,.061,.266,.147,chipped=>{
      for(const d of sides) {
        const z=d<0?.117+drive*.241:.121;
        m.ellipsoid(.373*d,-.037,z,.174,.209,.196,c,7,5);
        for(let j=-1;j<=1;j++) if(!chipped||j>0)spike(m,.394*d+j*.068,-.035,z+.144,.054,.161,gleam,1.494);
      }
    });
    joint(m,p,2,0,-.123,.289,.107,chipped=>{
      m.ellipsoid(0,-.136,.274,.197,.153,.089,chipped?wood:0xffcc41,9,6);
    });
    m.ellipsoid(0,.113,.26,.244,.206,.178,0xf3af56,9,6);
    eyes(m,.113,.138,.41,.041,true);
    for(const d of sides)bead(m,d*.052,.064,.423,.062,pearl);
    crown(m,0,.461,0,.123,gold,red);
  },1,hit*.117);
}
function critter(m,p) {
  const {key,c,k,drive,beat,t,step,accent}=p,monkey=key==='macaque_alpha',otter=key==='datin_berang';
  const bunny=!monkey&&!otter,harvest=key==='harvest_moon';
  const y=.423+.047*beat+.037*Math.abs(step)-.061*drive;
  const end=[-.422+.088*Math.sin(t*3),monkey?.82:.213,-.284];
  if(!bunny) {
    const tail=chipped=>{
      const path=[[0,y,-.142,.127,k],[-.091,.291,-.401,.097,k],[-.282,.367,-.496,.086,c],[end[0]-.036,(end[1]+.367)*.5,-.466,.071,c],[...end,.063,c]];
      if(!chipped)path.push([end[0]+.043,end[1]+.083,-.217,.063,k],[end[0]+.114,end[1]+.1,-.194,.058,k],[end[0]+.173,end[1]+.052,-.173,.053,c],[end[0]+.167,end[1]-.029,-.171,.016,c]);
      m.curve(path,9);
    };
    if(otter)joint(m,p,2,...end,.099,tail); else tail(false);
  } else bead(m,0,.292,-.294,.122,pearl);
  joint(m,p,0,.237,y,.011,.132,chipped=>{
    m.ellipsoid(0,y-.036,-.049,.316,.321,.291,c,12,7);
    m.ellipsoid(0,y-.073,.082,.226,.213,.202,pearl,9,6);
    if(monkey)for(const d of sides) {
      m.ellipsoid(.213*d,y+.112,.019,.133,.139,.137,k,8,5);
      if(!chipped||d<0)for(let i=-1;i<=1;i++) spike(m,.295*d,y+.081+.064*i,0,.066,.131,k,-.341,-d*1.913);
    }
    if (harvest) for(const d of sides) loopHarvest(m,d,y);
  });
  for(const d of sides) {
    const foot=[.176*d,.075+.061*Math.max(0,step*d),.117+.129*d*step+.084*drive];
    const hand=[.209*d,y-.054+.034*d*beat,.286+(d<0?.197:.088)*drive];
    const rear=chipped=>toe(m,...foot,chipped?.093:.124,k,pearl);
    const paw=chipped=>{
      m.rod(.241*d,y+.082,0,...hand,monkey?.105:.073,c,8);
      bead(m,...hand,(monkey?.132:.086)*(chipped?.69:1),k);
    };
    if (d<0&&bunny&&!harvest)joint(m,p,1,...foot,.116,rear);else rear(false);
    if(d<0&&(!bunny||harvest))joint(m,p,1,...hand,.118,paw);else paw(false);
  }
  m.group(0,y+.269,.119+.116*drive,.109*step,()=>{
    m.ellipsoid(0,0,0,.276,.241,.246,c,11,7);
    for(const d of sides) {
      m.group(.178*d,.121,-.079,0,()=>{
        const h=bunny?.214:.036;
        m.ellipsoid(0,h,0,.09,.081+h,.069,c,8,6);
        m.ellipsoid(0,h,.036,.064,.057+h*.83,.051,0xffbca4,8,6);
      },1,-.311,-d*(.409+.057*beat));
      bead(m,d*.064,-.062,.213,.084,monkey?k:pearl);
    }
    if(monkey)joint(m,p,2,.174,-.069,.139,.086,chipped=>{
      bead(m,.171,-.069,.133,chipped?.053:.096,0xf39773);
    });
    eyes(m,.114,.024,.22,.048,monkey||key==='ricecake_regent');
    bead(m,0,-.043,.284,.034,monkey||otter?dark:pink);
    if(otter) {
      rosette(m,0,.199,.011,.278,moss,7,-.044);
      blossom(m,-.164,.211,.132,.106,pink);
    }
    if(key==='ricecake_regent') crown(m,0,.223,.032,.131,gold,teal);
    if(key==='jade_moon_hare')gem(m,0,.184,.161,.073,teal);
  });
  if(bunny)joint(m,p,2,.146,.283,.343,.151,chipped=>{
    if(harvest) {
      for(let i=-2;i<=2;i++) {
        const h=.421-.021*i*i;
        m.rod(.043,.121,.352,.156+i*.058,h,.355,.014,brass);
        if(!chipped)m.ellipsoid(.156+i*.058,h,.355,.036,.083,.029,gold,6,4);
      }
      m.frustum(.085,.233,.337,.092,.094,.044,red,9);
    } else {
      m.frustum(.051,.132,.364,.129,.189,.182,chipped?slate:accent,9);
      m.frustum(.051,.222,.364,.183,.174,.037,gold,10);
      if(!chipped) {
        bead(m,.051,.244,.364,.093,cream);
        m.rod(-.029,.246,.37,-.181,.437-.161*drive,.361,.027,wood);
        m.rod(-.167,.37-.162*drive,.33,-.217,.462-.162*drive,.411,.046,pearl);
      }
    }
  });
  if(otter) {
    m.ellipsoid(0,y-.001,.312,.154,.065,.068,ice,8,5);
    m.tri([-.082,y,.314],[-.187,y+.084,.317],[-.177,y-.069,.319],teal);
    bead(m,.09,y+.007,.373,.016,dark);
  }
}
function loopHarvest(m,d,y) { m.ellipsoid(.283*d,y,-.033,.04,.166,.151,0xf9982b,9,5); }

export const orchardBosses={
  boar_king:rig(hoof,.998,.999,0xb46539,0x643335,red),
  granite_tusker:rig(hoof,1.138,1.047,0x5c5463,0x875757,ice),
  sorghum_tusk:rig(hoof,1.014,1.03,0x985126,0xb15a25,ice),
  coney_behemoth:rig(hoof,1.124,1.038,0x975635,0x835733,moss),
  kranji_buffalo_king:rig(hoof,1.141,1.064,0x514241,0x895336,gold),
  sunwheel_stag:rig(hoof,1.147,1.458,0xce8649,0x81532d,gold),
  meranti_monarch:rig(hoof,1.112,1.501,0xb7764b,0x684026,0xede46d),
  parade_aurora:rig(hoof,1.143,1.465,0xffefdc,0x5b528a,0x34dab8),
  rain_tree_stag:rig(hoof,1.24,1.538,0x98b968,0x593625,cream),
  durian_behemoth:rig(fruit,1.188,1.204,0x639229,0xc8c83a,gold),
  jade_moon_hare:rig(critter,.871,1.267,0xfff5cd,0xc2eb9c,0x4a8941),
  harvest_moon:rig(critter,.897,1.249,0xffddb0,0xe79d52,0xd57134),
  ricecake_regent:rig(critter,.884,1.272,0xef9fad,0xbe78a6,0x87426f),
  datin_berang:rig(critter,.917,.994,0xad6744,0xd2884c),
  macaque_alpha:rig(critter,1.03,1.051,0xa6552e,0xe59754,gold),
};
