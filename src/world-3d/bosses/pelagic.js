import { rig, joint, bead, gem, crown, eyes, spike, shade, arc, badge, bell,
  sides, dark, red, gold, brass, pink, teal, cream, ice, pearl, slate, amethyst } from './forms.js';

function tentacles(m,p) {
  const {key,t,c,k,beat,drive,prep}=p;
  const ink=key==='ink_emperor',artist=key==='my_mural_kraken';
  const y=.576+beat*.053-.097*drive;
  joint(m,p,0,0,y+.148,-.113,.211,chipped=>{
    m.ellipsoid(0,y,0,.352,.349,.315,c,12,7);
    m.ellipsoid(0,y-.136,.069,.306,.222,.262,k,10,6);
    if(artist){
      m.group(-.061,y+.282,-.006,.02,()=>{
        m.ellipsoid(0,.038,.003,.297,.111,.269,0x332766,10,5);
        bead(m,0,.163,0,.041,red);
        if(!chipped) for(let j=-1;j<=1;j++)bead(m,.112*j,.054,.228-.026*j*j,.038,[ice,gold,red][j+1]);
      },1,0,.26);
    } else if(!chipped&&ink) {
      m.block(0,y+.31,-.039,.481,.182,.446,slate,.019);
      m.box(0,y+.431,-.022,.572,.07,.519,gold);
      for(const d of sides)m.rod(.254*d,y+.413,.06,.293*d,y+.059,.002,.021,gold,6);
      gem(m,0,y+.333,.194,.078,amethyst);
    } else if(!chipped)crown(m,0,y+.309,-.064,.169,gold,red);
  });
  eyes(m,.153,y+.028,.291,.054,true);
  m.ellipsoid(0,y-.076,.329,.067,.042,.041,dark,8,4);
  for(let j=0;j<8;j++) {
    const a=j*.7854+.3927;
    const wave=Math.cos(t*4+j);
    m.group(.143*Math.sin(a),y-.177,.143*Math.cos(a),a,()=>{
      const lash=j===7,stretch=lash?drive:.061*wave;
      const h=.087*wave-y*.237+(lash?.264*prep+.162*drive:0);
      const bend=chipped=>{
        const len=chipped?.236:.435;
        const points=[[0,.086,0,.131,c],[.024,-.061,.133,.111,c],[.072,.241-y,len*.726,.094,c],
          [.112,h,len+.13*stretch,.076,c]];
        if(!chipped) points.push([.014,h+.089,len+.197*stretch,.054,k],[-.063,h-.014,len+.231*stretch,.026,c]);
        if(artist&&!chipped){
          const colour=[pink,teal,amethyst,gold,ice,0xe86a42,0x304bbc,red][j];
          points[4][4]=colour;
          points[5][4]=colour;
          const end=points[4];
          bead(m,end[0],end[1],end[2],.067,colour);
          if(lash&&drive>.42) bead(m,end[0],end[1]+.027,end[2]+.143*drive,.03,colour);
        }
        m.curve(points,8);
        if(!chipped)for(let j=1;j<4;j++){
          const [x,y,z]=points[j];
          bead(m,x-.066,y,z+.02,.033,k);
        }
      };
      if(lash)joint(m,p,1,.064,h,.41+.11*stretch,.118,bend);
      else bend(false);
    },1,0,.091*wave);
  }
  joint(m,p,2,.161,.319,.378,.123,chipped=>{
    if(artist) {
      m.group(.141,.294,.364,0,()=>{
        m.rod(0,-.122,0,0,.301,0,.029,brass,7);
        if(!chipped) {
          m.frustum(0,.309,0,.046,.057,.106,gold,8);
          m.sweep([[0,.354,0,.053,pearl],[0,.428,0,.058,red],[.067,.498,0,.008,pink]],7);
        }
      },1,.159+drive,-.676);
    } else if(ink) {
      m.frustum(0,.194,.372,.119,.09,.141,slate,8);
      m.frustum(0,.272,.372,.099,.103,.041,gold,8);
      if(!chipped) {
        m.rod(.011,.273,.369,.319,.661,.263,.027,brass);
        m.group(.321,.66,.266,0,()=>m.frustum(0,.107,0,.083,.004,.219,cream,7),1,-.196,-.649);
      }
    } else {
      arc(m,0,.333,.352,.161,gold);
      if(!chipped)for(let i=0;i<4;i++)m.group(0,.336,.368,0,()=>m.box(0,0,0,.032,.422,.037,brass),1,0,i*.785);
      bead(m,0,.336,.382,.056,gold);
    }
  });
}
function fins(m,p,z,dx,c,k,spine=false) {
  m.group(0,0,z,0,()=>{
    const dst=[dx,.062,-.226];
    for(const d of sides) {
      m.sweep([[0,0,0,.069,c],[dx*.548,.134*d,-.151,.089,k],[dx,.283*d,-.281,.006,c]],7);
      m.tri([0,0,0],[dx,.268*d,-.26],dst,c);
      if(spine)spike(m,dx*.26,.123*d,-.136,.038,.147,gold,-.79*d);
    }
  });
}
function maw(m,p,small,chipped) {
  const {c,k,drive,prep}=p;
  const r=small?.118:.181,y=small?.062:.101;
  m.ellipsoid(0,-y*.5,.046,r,y+drive*.039,.086,dark,10,5);
  const n=small?1:3;
  for(let j=-n;j<=n;j++) for(const d of sides) {
    if(chipped&&(j%2===0||d<0))continue;
    const x=j*r*.819/n;
    spike(m,x,-y*.5+d*(y+.047*drive-.027*(j/n)**2),.097-.027*(j/n)**2,.024,d>0?.091:.069,pearl,d>0?3.11:.162);
  }
  m.ellipsoid(0,-y*1.54-.061*drive,.011,r+.019,y*.551,.106,k,8,5);
}
function reef(m,p) {
  const {key,t,c,k,accent,drive,beat}=p;
  const whale=key==='coral_leviathan',lamp=key==='lantern_maw',blue=key==='sunken_sapphire';
  const shark=key==='sentosa_megalodon',sword=key==='todak_king',snake=key==='toman_tyrant';
  const koi=key==='arowana_emperor'||key==='crown_of_currents',green=key==='crown_of_currents';
  const biter=lamp||whale||koi&&!green;
  const r=whale?.399:shark?.357:lamp?.318:koi?.259:.224;
  const pull=beat*.124-.11;
  m.group(0,.506+.071*beat,.192*drive,pull,()=>{
    joint(m,p,0,.172,.134,-.137,.162,chipped=>{
      m.ellipsoid(0,0,0,r,.264,.483,c,12,7);
      m.ellipsoid(0,-.082,.081,r*.914,.202,.416,k,10,6);
      if(!chipped) {
        if(shark||lamp||sword)spike(m,0,.209,-.109,.093,sword?.283:.196,c,-.441);
        if(koi||blue||snake)for (let j=0;j<6;j++) {
          const z=.133-j*.092;
          spike(m,0,.207-.018*Math.abs(j-2),z,.055,.163,accent,-.664);
          for (const d of sides) m.ellipsoid((r*.912-.017*Math.abs(j-2))*d,.046,z,.034,.079,.048,j%2?accent:k,6,4);
        }
        if (whale) for(const d of sides) for(let j=0;j<3;j++) bead(m,.207*d,.187-j*.023,-.021-.095*j,.079,j%2?pink:0xfd8e63);
      }
    });
    const tail=chipped=>{
      const swing=Math.sin(t*6)*.22+drive*.41;
      m.group(0,0,-.296,-swing,()=>{
        m.ellipsoid(0,.031,-.064,r*.45,.126,.196,c,8,5);
        if(!chipped) fins(m,p,-.154,.218*swing,c,accent,koi);
      },1,.194-.297*drive,whale?1.571:.077);
    };
    if(whale||lamp)tail(false);
    else joint(m,p,koi?2:1,.076,.071,-.503,.127,tail);
    for(const d of sides) {
      m.group(d*r*.876,-.046,.041,.614*d,()=>{
        m.ellipsoid(0,0,-.059,.101,.056,.226,sword?0x2979be:c,8,5);
      },1,-.174+beat*.346,-d*.661);
    }
    if(!blue)eyes(m,r*.616,.068,.344,.051,!whale&&!koi,lamp?0xffab5b:null);
    if(sword)joint(m,p,2,0,-.007,.61,.106,chipped=>spike(m,0,.014,.351,.058,chipped?.131:.476,slate,1.571));
    else if(blue)joint(m,p,2,0,.073,.359,.117,chipped=>{
      eyes(m,.134,.073,.35,.059,true,chipped?null:ice);
      if(!chipped)gem(m,0,.139,.368,.096,ice);
    });
    else if(koi||whale)joint(m,p,1,0,-.017,.441,.113,chipped=>{
      m.ellipsoid(0,-.046,.476,.094,.031+.047*drive,.048,dark,8,5);
      if(!chipped&&koi)for(const d of sides)
        m.curve([[.057*d,-.061,.461,.019,gold],[.178*d,-.076,.51,.021,accent],[.296*d,-.209,.501,.014,gold],[.314*d,-.079,.369,.005,accent]],6);
    });
    else joint(m,p,biter?1:2,0,-.067,.469,.148,chipped=>m.group(0,0,.391,0,()=>maw(m,p,snake,chipped)));
    if(lamp)joint(m,p,2,0,.266,.446,.112,chipped=>{
      if(chipped)return;
      m.sweep([[0,.187,.156,.029,slate],[0,.394,.211,.023,slate],[0,.422,.451,.018,slate],[0,.317,.542,.013,gold]],6);
      bell(m,0,.174,.54,.087,gold);
      bead(m,0,.209,.551,.069,0xffe59c);
    });
    if(whale)joint(m,p,2,.016,.289,.121,.127,chipped=>{
      for(let i=-1;i<=1;i++) {
        if(i&&chipped)continue;
        m.rod(.055*i,.163,.097,.114*i,.404-.09*Math.abs(i),.079,.035,red);
        bead(m,.114*i,.404-.09*Math.abs(i),.079,.039,pink);
      }
    });
    if((koi&&!green)||sword||snake||blue)crown(m,0,.282,.084,.133,gold,accent);
    if (shark) for (let i=0;i<10;i++)bead(m,-.309+.104*Math.sin(i*.628),-.083+.111*Math.cos(i*.628),.198,.052,i%2?pearl:red);
  },1,.142*drive-.135,.118*beat);
}
function ribbon(m,p) {
  const {key,c,k,t,beat,drive,accent}=p;
  const wind=key==='monsoon_weaver', starlit=key==='void_jaws',oar=key==='abyssal_oarfish',eel=key==='void_eel_leviathan';
  const x=.162+.063*beat,y=.858-.197*drive,z=.106+.412*drive;
  if(wind){
    joint(m,p,0,0,.628,.014,.164,chipped=>{
      m.ellipsoid(0,.626,0,.26,.181,.321,c,10,6);
      if(!chipped)for(let j=0;j<5;j++)bead(m,(j-2)*.098,.711,-.093+j*.044,.124,k);
      eyes(m,.113,.616,.283,.041,true,gold);
    });
    joint(m,p,2,-.473,.627,0,.156,chipped=>{
      for(const d of sides) m.group(d*.071,.554,0,0,()=>{
        if(chipped&&d<0)return;
        const a=[.136*d,.104,.157],b=[.567*d,.217,-.113],q=[.383*d,.041,-.343];
        m.tri(a,b,q,accent);m.tri([0,0,0],a,q,k);
        m.rod(...a,...b,.027,ice,7);
        spike(m,.176*d,.096,.123,.041,.193,gold,2.98,-.403*d);
      },1,.08,d*(.432*Math.sin(t*6)+.352));
    });
  }
  const path=[[-.316,.24,-.438,.019,k],[-.119,.111,-.381,.047,k],[.147,.127,-.269,.081,c],
    [.258,.283,-.13,.106,c],[.069,.39,-.027,.129,c],[-.172,.416,.012,.119,c],
    [-.267,.594,-.061,.111,k],[-.101,.763-.106*drive,.03,.129,c],[x,y,z,.138,c]];
  if(wind) path.splice(6,3,[0,.644,0,.081,c]);
  if(!wind) joint(m,p,0,-.221,.583,.008,.128,chipped=>{
    m.curve(path,10);
    if(starlit||eel)for(const i of [1,3,4,6]) {
      const [x,y,z,r]=path[i];badge(m,x,y,z+r,.057,gold,5);
    }
  });
  const end=chipped=>{
    if(wind) m.curve(path,8);
    if(!chipped)m.group(-.316,.24,-.438,.449,()=>fins(m,p,0,.122,c,accent),.734);
  };
  if(oar||wind)joint(m,p,1,-.169,.174,-.436,.137,end);
  else end(false);
  if(wind)return;
  joint(m,p,2,-.177,.781,.061,.111,chipped=>{
    for(let j=2;j<8;j++){
      if(chipped&&j>=5)continue;
      const [x,y,z]=path[j];
      const [u,v,w]=path[j+1];
      m.tri([x,y,z],[x-.12,y+.197,z-.101],[u,v,w],accent);
      m.rod(x,y,z,x-.12,y+.183,z-.108,.019,k,6);
    }
  });
  m.group(x,y,z,.254,()=>{
    m.ellipsoid(0,.013,0,.214,.16,.243,c,10,6);
    eyes(m,.119,.036,.191,.042,true,starlit?gold:null);
    const jaw=chipped=>m.group(0,-.037,.191,0,()=>maw(m,p,!starlit&&!eel,chipped));
    if(oar)jaw(false);else joint(m,p,1,0,-.036,.274,.116,jaw);
    if(!p.spent)for(const d of sides) {
      m.sweep([[d*.047,.104,0,.038,accent],[d*.084,.206,-.091,.038,accent],[d*.136,.162,-.257,.026,k],
        [d*.169,.219,-.386,.003,k]],6);
    }
  },1,-.232+.312*drive);
}

export const pelagicBosses={
  my_mural_kraken:rig(tentacles,1.357,1.243,0x3353bd,0x73dfed,pink),
  sentosa_kraken:rig(tentacles,1.169,1.209,0xe83c50,0xff9b8c,gold),
  ink_emperor:rig(tentacles,1.223,1.157,0x53215d,0xa55193,gold),
  coral_leviathan:rig(reef,1.16,.996,0x48abda,pearl,pink),
  sentosa_megalodon:rig(reef,1.181,.968,0x4e6387,0xc8d2e3,slate),
  lantern_maw:rig(reef,1.063,1.069,0x243c61,0x8eb1d9,0x32729f),
  toman_tyrant:rig(reef,1.015,1.031,0x657b36,0xe5d377,0x996722),
  arowana_emperor:rig(reef,1.133,1.061,0xf69822,0xffdf91,0xe64923),
  crown_of_currents:rig(reef,1.127,.973,0x1d8d72,0x7cdbba,0xffbd39),
  todak_king:rig(reef,1.289,1.031,0x3466b4,0xd6f2ff,0xffb226),
  sunken_sapphire:rig(reef,1.012,1.066,0x214898,0x4fb0cd,ice),
  monsoon_weaver:rig(ribbon,1.362,1.134,0x6241ac,0x604ab6,0x36d8ca),
  silk_of_night:rig(ribbon,.986,1.17,0xcbb9e7,pearl,0xa255ba),
  abyssal_oarfish:rig(ribbon,.958,1.146,0x448eb3,0xbcd0ec,red),
  void_jaws:rig(ribbon,.965,1.186,0x24205e,0x8442be,0x986fe9),
  void_eel_leviathan:rig(ribbon,.944,1.169,0x431457,0x9e3cd1,0xd767eb),
};
