import { rig, joint, bead, gem, crown, eyes, spike, shade, arc, badge, bell, rosette, leaf, flame,
  sides, dark, red, gold, brass, pink, teal, cream, ice, pearl, slate, amethyst, moss, wood } from './forms.js';

function steps(m,p,y,bones=false,iron=false) {
  const {c,k,key,step}=p;
  for(const d of sides) {
    const ankle=.094+.082*Math.max(d*step,0),x=.176*d,z=.166*step*d;
    const boot=chipped=>{
      m.rod(x,y-.061,0,x,ankle,z,bones?.067:.081,iron?slate:k,7);
      m.block(x,ankle,z+.049,.246,.179,.276,c,.046);
      if(bones) for(let i=-1;i<=1;i++) bead(m,x+.069*i,ankle-.037,z+.177,.046,k);
      if(key==='cinder_effigy') m.box(x,ankle-.041,z+.061,.237,.037,.283,chipped?dark:gold);
    };
    if(d<0&&key==='cinder_effigy')joint(m,p,2,x,ankle,z,.134,boot);
    else boot(false);
  }
}
function chain(m,x,y,z,c) {
  for(let j=0;j<4;j++)m.group(x,y-.064*j,z,(j%2)*1.571,()=>arc(m,0,0,0,.05,c,7));
}
function construct(m,p) {
  const {key,c,k,accent,drive,prep,beat,t,step}=p;
  const skeleton=key==='bone_colossus'||key==='chainbreaker',ox=key==='chainbreaker',effigy=key==='cinder_effigy';
  const iron=key==='iron_rain',earth=key==='bukit_brown_revenant',smith=key==='obsidian_smith';
  const arm=key==='quarry_king'||key==='spirit_of_badang', rune=key==='rune_golem',smoke=key==='slag_titan';
  const y=.477+.047*Math.abs(step)+.023*beat-.077*prep;
  steps(m,p,y,skeleton,iron);
  m.group(0,y,.144*drive,0,()=>{
    joint(m,p,0,-.146,.071,.082,.184,chipped=>{
      if(skeleton) {
        m.rod(0,-.213,-.049,0,.216,-.067,.083,c,8);
        for(let i=0;i<4;i++)for(const d of sides) {
          if(chipped&&d<0&&i<3)continue;
          const h=-.078+i*.067;
          m.curve([[0,h,-.081,.029,pearl],[.192*d,h+.024,.04,.036,c],[.155*d,h,.151,.032,c],[d*.027,h+.014,.183,.016,k]],6);
        }
        m.frustum(0,-.136,0,.189,.223,.068,ox?red:slate,9);
      } else {
        m.ellipsoid(0,-.009,0,.309,.269,.258,arm?c:k,9,6);
        for (let j=-1;j<=1;j++) {
          if(chipped&&j<0)continue;
          m.block(j*.162,.028,.105,.173,.302,.183,c,.039);
          m.block(j*.182,-.114,.097,.167,.149,.204,c,.034);
        }
      }
      for(const d of sides) {
        m.ellipsoid(d*.266,.097,-.008,.151,.146,.174,c,8,5);
        if(iron) m.rod(d*.261,.141,.013,d*.341,.229,-.023,.077,slate,7);
        if(rune||ox)spike(m,d*.278,.196,.047,.074,.134,accent,-.127,-d*.474);
      }
    });
    for(const d of sides) {
      const lift=d<0?.236*prep:arm?.33*(1-drive):0;
      const x=d*(.411-.096*drive),y=lift-.067+step*d*.043,z=.106+(d<0?drive*.302:arm?.288*drive:0);
      const hand=chipped=>{
        m.rod(d*.267,.094,0,x,y,z,skeleton?.063:.112,k,7);
        m.ellipsoid(x,y,z,.148,.146,.156,c,8,5);
        m.frustum(x,y+.048,z,.151,.149,.051,ox?gold:iron?slate:k,8);
        if(arm&&d>0&&!chipped)m.ellipsoid(x,y+.171,z,.224,.209,.206,0x897868,7,5);
        if(smith&&d<0&&!chipped) m.group(x,y,z,0,()=>{
          m.rod(0,-.134,0,0,.396,0,.031,wood);
          m.block(0,.401,0,.336,.204,.192,c);
          m.box(0,.378,0,.341,.043,.199,accent);
        },1,.179+drive*1.572,.338);
        if(iron&&!chipped) {
          for(const i of sides) {
            m.box(x+i*.084,y,z+.113,.083,.112,.202,red);
            m.box(x+i*.084,y,z+.223,.083,.116,.074,pearl);
          }
        } else if(!chipped)for(let i=-1;i<=1;i++) bead(m,x+i*.071,y-.014,z+.116,.048,skeleton?pearl:shade(c,1.22));
        if(ox&&!chipped)chain(m,x,y-.086,z,slate);
        if(earth&&d>0) m.group(x,y-.249,z,0,()=>bell(m,0,0,0,.096,gold));
      };
      if(d<0||arm||smoke) joint(m,p,d<0?1:2,x,y,z+.104,.137,hand);
      else hand(false);
    }
    const head=chipped=>{
      m.group(0,.279-.106*drive,.057,0,()=>{
        if(skeleton||earth) m.ellipsoid(0,0,0,.243,.221,.216,c,11,7);
        else m.block(0,0,0,.458,.341,.354,c,.068);
        if(!arm&&!skeleton&&!earth) {
          m.box(0,0,.161,.377,.121,.056,dark);
          eyes(m,.092,0,.192,.042,true,p.light);
        } else {
          eyes(m,.106,.029,.204,.046,true,skeleton?dark:null);
          if(skeleton) {
            for(let i=-2;i<=2;i++) m.box(i*.044,-.103,.167,.039,.061,.053,k);
            if(ox)for(const d of sides) m.curve([[.137*d,.063,0,.077,wood],[.286*d,.162,-.032,.057,k],
              [.291*d,.261,-.013,.039,k],[d*.154,.386,.04,.003,pearl]],7);
            else if(!chipped)crown(m,0,.194,0,.131,gold,red);
          }
        }
        if(earth&&!chipped) {
          m.block(0,.103,-.097,.459,.361,.212,0xa8a297,.054);
          rosette(m,0,.206,0,.263,moss,8,.029);
        }
        if(key==='spirit_of_badang') {
          m.frustum(0,.137,.021,.254,.249,.054,gold,10);
          m.ellipsoid(0,.176,.008,.178,.144,.138,0x246498,9,5);
          badge(m,0,.138,.26,.064,red);
        }
        if(key==='quarry_king') {
          for(let i=-2;i<=2;i++) spike(m,.081*i,.142,.019,.083,.182-i*i*.017,0x5a4432,-.478,-i*.256);
          m.frustum(0,.114,.011,.256,.263,.043,brass,9);
        }
        if(arm) for(let i=-2;i<=2;i++) spike(m,i*.067,-.036,.193,.074,.177-i*i*.016,k,2.733,.216*i);
        if(rune||effigy)for(let j=-1;j<=1;j++) spike(m,.114*j,.136,0,.081,.14+.039*(1-j*j),accent,-.346,-.409*j);
        if(iron)m.box(0,-.076,.203,.191,.075,.052,0x8994a6);
      },1,.254*drive);
    };
    if(skeleton||earth)joint(m,p,2,0,.281,.137,.163,head);else head(false);
    if(!skeleton&&!earth&&!arm&&!effigy&&!smoke)joint(m,p,2,0,.026,.234,.127,chipped=>{
      if(rune||iron)gem(m,0,.026,.231,.132,chipped?dark:accent);
      else {
        arc(m,0,0,.251,.114,dark);
        if(!chipped)flame(m,0,-.069,.244,.195,accent,t);
      }
    });
    if(smoke)for(const d of sides){
      m.frustum(.137*d,.319,-.137,.094,.079,.347,c,8);
      m.frustum(.137*d,.511,-.137,.094,.089,.081,k,8);
      if(!p.spent) bead(m,.137*d,.632+beat*.047,-.137,.078,0xb19593);
    }
  },1,.184*drive);
}
function crane(m,p) {
  const {key,c,k,step,t,beat,prep,drive}=p;
  const hull=key==='titan_of_the_strait',rail=key==='railstorm',port=key==='drydock_colossus',lighthouse=key==='beacon_keeper';
  const y=.389+.026*Math.abs(step)+beat*.026;
  if(!rail)steps(m,p,y,false,true);
  m.group(0,y,.14*drive,0,()=>{
    joint(m,p,0,.116,.092,.137,.181,chipped=>{
      if(hull) {
        m.lathe([[-.139,.192,.271,red],[-.034,.243,.392,c],[.201,.314,.464,k],
          [.243,.321,.48,cream],[.243,0,0]],8);
        m.block(0,.304,-.143,.427,.173,.361,pearl);
        for (const d of sides) {
          m.frustum(d*.086,.482,-.236,.063,.051,.249,c,8);
          m.frustum(d*.086,.578,-.236,.053,.055,.069,red,8);
        }
      } else if(lighthouse) {
        for(let j=0;j<3;j++)m.frustum(0,-.074+.159*j,0,.336-.039*j,.297-.039*j,.161,j%2?red:cream,12);
        m.frustum(0,.352,0,.309,.311,.064,brass,11);
        m.frustum(0,.484,0,.21,.218,.237,chipped?slate:0xfbe484,10);
        for(let i=0;i<7;i++)m.frustum(.209*Math.sin(i*.898),.491,.218*Math.cos(i*.898),.023,.024,.252,brass,6);
        m.frustum(0,.646,0,.294,.031,.171,red,11);
      } else {
        m.block(0,-.114,-.007,.566,.161,.527,slate);
        m.block(0,.083,.019,.507,.347,.406,c,.041);
        m.box(0,.074,.213,.449,.192,.044,0x2c4258);
        for(const d of sides) {
          m.box(d*.192,.074,.236,.031,.18,.019,gold);
          if(!chipped)m.box(.253*d,.088,0,.018,.151,.271,0x4d96a6);
          if(rail)for(let j=-1;j<=1;j++)m.ellipsoid(d*.269,-.263,.213*j,.068,.11,.11,dark,8,5);
        }
        m.block(0,.271,0,port?.691:.56,.081,.474,k,.013);
        if(!chipped)for(let j=0;j<4;j++)m.group(-.193+.129*j,-.089,.265,0,()=>m.box(0,0,0,.063,.116,.024,j%2?gold:dark),1,0,-.429);
        if(key==='tuas_crane_colossus') {
          m.block(-.127,.39,-.104,.386,.182,.249,red);
          for(let i=0;i<5;i++)m.box(-.261+.066*i,.39,.021,.018,.157,.026,brass);
        }
      }
    });
    eyes(m,.093,.051,hull?.371:lighthouse?.258:.237,.046,true,hull?gold:lighthouse?null:ice);
    if(lighthouse) {
      joint(m,p,2,0,.499,.219,.124,chipped=>{
        if(!chipped)gem(m,0,.482,.22,.093,gold);
      });
      joint(m,p,1,-.348,.036,.137,.121,chipped=>{
        for(const d of sides) {
          if(chipped&&d<0)continue;
          m.rod(d*.217,.091,0,d*.336,.007,.107,.069,brass);
          m.rod(d*.336,.007,.107,d*.388,-.13,.177+drive*.224,.048,brass,6);
          arc(m,d*.376,-.131,.166+drive*.213,.071,brass);
        }
      });
      return;
    }
    const lift=prep*.191-drive*.195;
    const a=[.081,.217,-.134],b=[.51,.546+lift,.087+.242*drive];
    const hook=[b[0],b[1]-.297-.093*beat,b[2]];
    const cab=rail||key==='tuas_crane_colossus';
    joint(m,p,cab?2:1,.323,.413+lift*.52,.026,.134,chipped=>{
      m.rod(...a,...b,.063,c,6);
      m.rod(a[0],a[1]+.077,a[2],b[0],b[1]+.077,b[2],.027,k,6);
      for(let i=1;i<6;i++){
        const u=i/6;
        m.rod(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u,
          a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u+.077,a[2]+(b[2]-a[2])*u,.016,brass,5);
      }
      bead(m,...b,.078,gold);
      if(!chipped||!cab)m.rod(...b,...hook,.014,slate,6);
    });
    if(!(cab&&p.spent))joint(m,p,cab?1:2,...hook,.108,chipped=>{
      m.group(...hook,0,()=>{
        m.rod(0,.059,0,0,-.103,0,.026,brass,7);
        if(!chipped)for(const d of sides) m.curve([[0,0,0,.033,slate],[0,-.096,0,.037,slate],
          [.094*d,-.064,.011,.029,brass],[.11*d,.016,.072,.009,gold]],7);
      },1,.087+.501*drive,.196*beat);
    });
    m.rod(-.237,.079,0,-.339,-.043,.101,.07,c);
    m.block(-.34,-.073,.142,.193,.182,.171,k,.044);
  });
}
function mirror(m,p) {
  const {key,c,k,t,step,drive,beat}=p;
  const night=key==='midnight_mirror';
  m.group(0,.644+.083*beat,.199*drive,0,()=>{
    joint(m,p,0,.25,.201,0,.191,chipped=>{
      m.ellipsoid(0,0,0,.389,.394,.161,k,12,7);
      arc(m,0,0,.084,.342,night?amethyst:gold,14);
      for(let j=0;j<11;j++){
        if(chipped&&j>0&&j<5)continue;
        m.group(0,0,.04,0,()=>spike(m,0,.308,0,.104,.194,j%2?gold:k),1,0,j*.571);
      }
    });
    joint(m,p,2,0,-.021,.185,.163,chipped=>{
      m.ellipsoid(0,0,.047,.317,.304,.202,chipped?slate:c,11,6);
      eyes(m,.121,.008,.231,.049,true);
      if(!chipped)gem(m,0,.303,.109,.166,night?pink:ice);
    });
    joint(m,p,1,-.42,0,.233,.109,chipped=>{
      for(const d of sides) {
        const x=.401*d,s=.112+.343*drive;
        bead(m,x,.026*d*beat,s,.092,cream);
        if(!chipped)gem(m,x,-.136,.019+s,.114,p.accent);
      }
    });
    if(night)crown(m,0,.385,.111,.18,gold,pink);
  },1,-.221,.167*step);
}

export const foundryBosses={
  bone_colossus:rig(construct,1.159,1.187,0xd9c295,pearl,gold),
  chainbreaker:rig(construct,1.173,1.244,0xf1dba9,0xa97356,red),
  molten_golem:rig(construct,1.116,1.023,0x523945,0xff5532,0xfd861f),
  rune_golem:rig(construct,1.141,1.147,0x266999,0x4288ae,ice),
  bukit_brown_revenant:rig(construct,1.137,1.082,0x878573,0x527532,0xbfd341),
  spirit_of_badang:rig(construct,1.31,1.117,0x3999db,0x657991,0xffb734),
  slag_titan:rig(construct,1.135,1.245,0x69413e,0xf27932,red),
  cinder_effigy:rig(construct,1.109,1.209,0x76412e,0xe56521,gold),
  obsidian_smith:rig(construct,1.252,1.133,0x382237,0xbf3f56,0xff6c50),
  quarry_king:rig(construct,1.329,1.08,0x998066,0xc16329,0xf7b86d),
  iron_rain:rig(construct,1.176,1.067,0x425072,0x8291ac,red),
  tuas_crane_colossus:rig(crane,1.232,1.233,0xffb228,0xa93232,gold),
  drydock_colossus:rig(crane,1.201,1.214,0x85553a,0xf6b547,red),
  railstorm:rig(crane,1.212,1.136,0xe76820,0x663c26,gold),
  titan_of_the_strait:rig(crane,1.243,1.17,0x334963,0xb54635,cream),
  beacon_keeper:rig(crane,1.02,1.202,0xe35042,brass,gold),
  midnight_mirror:rig(mirror,1.143,1.242,0x8540b7,0x5a2a74,pink),
  prism_keeper:rig(mirror,1.145,1.172,0x28a7c7,0x294a81,amethyst),
};
