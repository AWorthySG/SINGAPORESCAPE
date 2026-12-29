// Two very different storytellers. The wandering archivist has a living
// face and a scroll. The field boss wears the closed eclipse mask.
import {librarian} from './fairyCourt.js';
import {walkingLeg} from '../creatures/shellwork.js';
import {contour,marking,rosette} from '../creatures/contour.js';
import {fin} from './fins.js';
import {rig,joint,sides,loop,gem,badge,eye,bead,shade,cream,pearl,gold,gleam,brass,dark,teal} from './forms.js';
import {gaze,blush,ink,sculpture} from './finish.js';
const violet=0x6d308e,iris=0xa45bc2,silk=0xf1dcec;

function robes(m,p,broken){
  m.lathe([[.063,0,0,dark],[.086,.365,.298,gold],[.114,.36,.294,brass],
    [.153,.339,.269,violet],[.238,.326,.203,0x442352],[.496,.187,.17,violet],
    [.573,.179,.167,iris],[.618,.136,.157]],16,true);
  for(let i=0;i<10;i++){
    const a=.6283*i;
    if(broken&&i===1)continue;
    m.group(0,.498,0,a,()=>{
      const flounce=i%2?.041:-.043;
      m.curve([[0,0,.143,.069,violet],[.016,-.174,.212,.096,iris],
        [.063,-.291,.261,.074,violet],[.126,-.352,.323+flounce,.046,0x401961],
        [.163,-.419,.346+flounce,.002,gold]],9);
      m.curve([[-.018,-.073,.223,.013,gold],[0,-.231,.321,.016,gold],
        [.121,-.361,.361+flounce,.009,gleam]],6);
    });
  }
}
function lens(m,d){
  m.group(d*.108,.015,.224,.33*d,()=>{
    gaze(m,0,0,0,.038,0,0x376570,0);
    loop(m,0,0,.033,.106,.096,.017,brass,16);
    loop(m,0,0,.043,.101,.094,.012,gold,16);
    if(!m.coarse)m.rod(-.062,.041,.053,-.031,.069,.048,.008,pearl,5);
    blush(m,d*.041,-.087,-.016,.047,.035);
  });
}
function scholar(m,p){
  const y=.083+.028*p.beat+.043*Math.abs(p.step),nod=p.drive*.109;
  m.group(0,y,nod,0,()=>{
    joint(m,p,0,.179,.32,.163,.163,chip=>sculpture(m,'scroll-robe/'+chip,q=>robes(q,p,chip)));
    m.group(0,.72,.019+.115*p.drive,.123*p.beat,()=>{
      m.ellipsoid(0,0,0,.289,.244,.252,silk,16,10);
      for(const d of sides){
        lens(m,d);
        for(let j=0;j<3;j++){
          m.curve([[d*(.133+.031*j),.113,-.087+j*.071,.069,silk],
            [d*(.286+.011*j),.032,-.147+.115*j,.092,0xd9b0df],
            [d*(.312-.021*j),-.116,-.137+.126*j,.048,silk],
            [d*(.347-.01*j),-.071,-.111+.141*j,.004,pearl]],8);
        }
        m.curve([[d*.01,-.096,.221,.039,pearl],[d*.076,-.124,.259,.047,pearl],
          [d*.131,-.137,.261,.024,silk],[d*.141,-.093,.262,.002,pearl]],8);
      }
      m.rod(-.028,.035,.266,.028,.035,.266,.011,gold,6);
      m.frustum(0,.178,-.011,.319,.25,.097,violet,16);
      m.frustum(0,.145,-.009,.334,.329,.023,gold,16);
      m.group(0,.231,-.019,-.122,()=>{
        m.block(0,.031,0,.538,.074,.492,violet,.033);
        m.block(0,.01,0,.558,.019,.512,gold,.008);
        gem(m,0,.024,.26,.052,teal);
        sculpture(m,'archivist/quill',librarian);
        m.rod(-.219,.017,.174,-.326,-.034,.219,.012,gold);
        m.frustum(-.33,-.123,.22,.043,.023,.152,gold,8);
      },1,.064,-.14);
    },1,.25*p.drive-.094*p.prep);
    joint(m,p,2,0,.458,.293,.147,chip=>{
      for(const d of sides)m.curve([[.177*d,.571,0,.04,gold],[.117*d,.491,.207,.036,gold],[0,.431,.244,.032,gold]],7);
      gem(m,0,.435,.289,.111,chip?dark:teal);
    });
    for(const d of sides) {
      const scroll=d>0,hand=scroll?.139*p.drive:.034*p.prep;
      m.group(.279*d,.42+hand+.02*p.beat,.132+.264*hand,.32*d,()=>{
        m.ellipsoid(0,0,0,.119,.11,.149,violet,12,7);
        m.ellipsoid(.019*d,0,.128,.066,.079,.079,silk,10,6);
        if(scroll)joint(m,p,1,.043,.067,.169,.141,chip=>{
          const h=chip?.126:.339;
          m.frustum(.053,.058,.168,.061,.061,h,0xffda89,10);
          for(const i of sides)m.frustum(.053,.058+h*.5*i,.168,.073,.073,.034,brass,9);
          if(!chip)loop(m,.053,.058+h*.5+.017,.23,.029,.024,.009,gold,10);
          m.frustum(.053,.058,.168,.064,.064,.067,gold,9);
          badge(m,.053,.058,.235,.045,0xb94158,5);
        });
      },1,-.147,-d*(.16+.241*p.drive));
    }
  },1,.107*p.drive-.049*p.prep);
}

// The luminous abdomen is exposed beneath the lacquered beetle plates.
function shutter(m,p,d){
  // Paired foliage shutters lift away from the lantern during a charge.
  m.group(.162*d,.156,-.145,d*.11,()=>{
    const veins=[];
    for(let j=0;j<=8;j++){
      const t=j/8;
      veins.push([[.017*d,.065,-.349+.511*t],
        [(.16+.139*Math.sin(Math.PI*t))*d,.083+.127*Math.sin(Math.PI*t),-.399+.691*t]]);
    }
    fin(m,veins,0xffc443,brass,.014,cream);
    for(let j=1;j<=7;j+=2)bead(m,...veins[j][1],.026,0x83e45c);
  },1,-.22,d*(.042+.08*p.beat+.313*p.prep-.661*p.drive));
}
function beetle(m,p){
  const plum=0x722041,rose=0xe25970;
  const y=.329+.027*p.beat-.054*p.prep;
  for(const d of sides)for(let j=-1;j<=1;j++){
    const z=.225*j,raise=Math.max(0,p.step*d*(j===0?-1:1))*.101;
    const bent=.043*d*(1-j*j);
    const knee=[d*.426+bent,y-.031+raise,z*1.327];
    walkingLeg(m,p,d,[.165*d,y-.041,z],knee,[d*.468+bent,.168+raise,z*1.486],
      [d*.451+bent,.019+raise,z*1.559+.036],rose);
    m.ellipsoid(...knee,.07,.067,.063,plum,8,5);
    bead(m,knee[0]+d*.041,knee[1]+.026,knee[2]+.031,.023,gold);
  }
  m.group(0,y,p.drive*.144,.079*p.step,()=>{
    m.ellipsoid(0,.068,-.035,.348,.299,.382,plum);
    joint(m,p,2,0,-.042,.284,.144,chip=>{
      const green=chip?0x5d5a46:0x8fc729;
      m.lathe([[-.243,.063,.053,brass,.229],[-.227,.123,.126,brass,.236],
        [-.163,.176,.167,green,.236],[-.053,.202,.193,green,.237],
        [.057,.178,.169,green,.237],[.114,.143,.14,green,.231],[.132,.083,.081,plum,.232]],14,true,true);
      if(!chip){
        m.frustum(0,-.056,.236,.202,.204,.016,0xe5fb6e,14);
        m.frustum(0,-.179,.236,.164,.17,.013,gold,14);
        for(const d of sides){
          m.curve([[d*.047,.132,.304,.007,gleam],[d*.083,.041,.395,.016,0xcbe436],
            [d*.062,-.118,.403,.01,gleam],[d*.021,-.201,.339,.006,0xa2c937]],6);
          bead(m,.057*d,.008,.419,.023,0xfdffbd);
        }
      }
    });
    joint(m,p,0,.259,.13,-.076,.197,chip=>{
      for(const d of sides){
        if(chip&&d>0)continue;
        shutter(m,p,d);
        m.group(d*.165,.124,-.062,-d*.177,()=>{
          const cover=contour(m,[[-.423,0,-.063,-.063],[-.36,.095,-.118,.076],
            [-.239,.17,-.181,.176],[-.071,.212,-.197,.243],
            [.057,.234,-.196,.233],[.184,.193,-.162,.186],
            [.27,.143,-.113,.134],[.351,0,.024,.024]],rose,{belly:plum,side:0xc12a57,n:16});
          for(let j=0;j<3;j++){
            const a=(.318+j*.32)*d;
            marking(m,cover,[[-.346,.34*d,.004],[-.173,a*.883,.012],[.031,a,.014],
              [.221,a*.831,.003]],j===2?gold:0xad2448);
          }
          for(let i=0;i<4;i++)rosette(m,cover,-.219+.118*i,d*(1.18+.184*(i%2)),
            .033,.154,0xffcc51,0xffe885);
          m.group(.221*d,.016,.047,d*1.459,()=>{
            loop(m,0,0,0,.091,.076,.014,gold,14);
            gem(m,0,0,.003,.054,cream);
          });
        },1,-.124,d*(.21+.13*p.drive));
      }
    });
    m.group(0,.221,.243+.166*p.drive,0,()=>{
      contour(m,[[-.169,0,.017,.017],[-.089,.192,-.109,.141],
        [-.009,.233,-.124,.186],[.08,.206,-.106,.144],[.13,.144,-.087,.08],
        [.159,.082,-.059,.014],[.18,0,-.043,-.043]],rose,{back:0xfa7c82,belly:plum});
      for(const d of sides){
        m.ellipsoid(d*.114,-.003,.121,.069,.065,.034,plum,10,6);
        eye(m,d*.11,-.005,.144,.052,true,0xc44f32);
        bead(m,d*.161,-.039,.12,.024,0xffbc72);
        m.curve([[d*.151,-.059,.067,.034,plum],[d*.183,-.096,.129,.028,brass],[d*.147,-.152,.196,.003,cream]],7);
      }
      joint(m,p,1,.148,.176,0,.129,chip=>{
        for(const d of sides){
          const u=d*(chip?.088:.192);
          m.curve([[.078*d,.064,-.012,.041,brass],[u,.168,.024,.071,gold],
            [u*1.09,.251,.049,.049,0xf98124],[u*.863,.332,.081,.041,gold],
            [u*.54,.312,.123,.034,0xffac21],[u*.536,.264,.125,.003,gleam]],9);
        }
      });
    },1,.477*p.drive-.191*p.prep);
  });
}
export const sanctumBosses={
  lair_eclipse_archivist:rig(scholar,1.035,1.225,violet,iris,teal),
  lair_canopy_lantern:rig(beetle,1.121,.929,0xd9467d,0xf79c27,0xbbe143),
};
