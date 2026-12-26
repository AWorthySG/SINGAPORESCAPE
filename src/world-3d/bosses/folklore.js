import { rig, joint, bead, gem, crown, eyes, spike, shade, arc, badge, bell, rosette, leaf, flame, blossom,
  sides, dark, red, gold, brass, pink, teal, cream, ice, pearl, slate, amethyst, moss, wood } from './forms.js';

function trail(m,p,y,c) {
  for(const d of sides) {
    const sway=d*.097*Math.sin(p.t*4);
    m.curve([[.061*d,y-.221,0,.158,c],[d*.11,.289,.025,.091,c],[-.093,.233,-.184,.114,c],
      [d*.16+sway,.134,-.23,.081,shade(c,1.241)],[d*.33,.071,-.26,.041,c],[d*.317,.121,-.387,.006,c]],8);
  }
}
function claws(m,p,hand,d,col,broken) {
  const {drive}=p;
  m.rod(.163*d,.126,0,...hand,.071,col,7);
  bead(m,...hand,.086,col);
  if(!broken) for(let i=-1;i<=1;i++) {
    const [x,y,z]=hand;
    m.curve([[x+i*.044,y,z+.037,.021,col],[x+i*.057,y+.016,z+.112,.016,pearl],
      [x+i*.067,y-.055,z+.153+drive*.037,.003,pearl]],5);
  }
}

function spirit(m,p) {
  const {key,c,k,beat,t,prep,step,drive,accent}=p;
  const sailor=key==='changi_phantom', tall=key==='hantu_tinggi', oil=key==='orang_minyak';
  const ghost=key==='hungry_ghost_king',imp=key==='toyol_kingpin',clay=key==='jembalang_lord',bone=key==='jenglot_sovereign';
  const lord=key==='demon_lord',veil=key==='shadow_sovereign', genie=key==='pulau_hantu_djinn';
  const wick=key==='punggol_lantern_spirit',base=ghost||sailor||oil||tall||genie||wick;
  const y=(base?.551:.405)+.054*beat+.047*Math.abs(step)-drive*.068;
  if(base) {
    if(oil)joint(m,p,2,-.166,.141,-.239,.127,chipped=>trail(m,p,y,chipped?dark:k));
    else trail(m,p,y,c);
  } else for(const d of sides) {
    const x=.146*d,z=d*step*.113;
    m.rod(x,y-.034,0,x,.089,z,.091,c,7);
    m.ellipsoid(x,.086+Math.max(d*step*.087,0),z+.036,.127,.081,.157,k,8,5);
  }
  m.group(0,y,.218*drive,0,()=>{
    joint(m,p,0,-.152,.047,.141,.149,chipped=>{
      if(base)m.lathe([[-.27,0,0,c,-.131],[-.224,.28,.263,c],[-.122,.267,.224,c],[.168,.204,.189,k],[.221,0,0]],10,true);
      else m.ellipsoid(0,.031,0,.269,.268,.229,c,10,6);
      if(imp||bone||genie||lord||veil) {
        m.frustum(0,.084,0,.281,.216,.132,k,11);
        m.frustum(0,.032,0,.292,.283,.039,accent,10);
      }
      if(!chipped&&(lord||veil||bone||oil))m.lathe([[-.357,0,0,k,-.202],[-.306,.408,.208,k,-.171],
        [.142,.266,.067,k,-.173],[.17,0,0]],10,true);
      if(ghost||sailor)m.group(0,-.064,0,0,()=>m.frustum(0,0,0,.29,.257,.107,sailor?slate:gold,10),1,0,.271);
      if(imp)for(let j=0;j<9;j++)bead(m,.196*Math.sin(.698*j),.143,.184*Math.cos(.698*j),.047,gold);
      if(bone)for(let i=0;i<3;i++)m.rod(-.161,i*.06-.053,.189,.164,.073-i*.052,.187,.021,pearl,6);
    });
    for(const d of sides) {
      const hand=[(tall?.397:.31)*d,.057+beat*.039*d+prep*.11,.087+(d<0?.343:.127)*drive];
      const swing=chipped=>claws(m,p,hand,d,chipped?slate:c,chipped);
      if(d<0)joint(m,p,1,...hand,.104,swing);
      else swing(false);
    }
    if(imp)joint(m,p,2,.261,-.137,.106,.104,chipped=>{
      if(!chipped) {
        m.ellipsoid(.273,-.111,.082,.12,.114,.113,brass,8,5);
        gem(m,.275,-.106,.182,.056,gold);
      }
    });
    if(lord||clay||sailor||genie||wick)joint(m,p,2,0,.069,.236,.096,chipped=>{
      if(chipped)return;
      if(genie||wick) {
        m.ellipsoid(0,-.149,.367,.181,.081,.083,gold,8,6);
        flame(m,.111,-.131,.372,.184,red,t);
      } else if (sailor) {
        arc(m,0,-.01,.249,.047,ice);
        m.rod(0,-.051,.249,0,-.133,.249,.014,ice,6);
        for (const d of sides)m.rod(0,-.133,.249,.089*d,-.084,.25,.014,ice,6);
      } else gem(m,0,.067,.244,.099,clay?red:gold);
    });
    m.group(0,tall?.376:.292,.047,0,()=>{
      const head=ghost||veil?.321:.267;
      m.ellipsoid(0,0,0,head,.249,head*.88,c,12,7);
      if (veil||ghost||oil||lord)crown(m,0,.241+.017*beat,.018,.158,gold,red);
      if (lord||clay) for(const d of sides) {
        m.curve([[d*.139,.104,0,.094,k],[d*.277,.202,-.071,.079,brass],[d*.234,.334,-.123,.022,gold]],7);
        if(clay)leaf(m,d*.124,.181,-.013,d*1.249,.169,moss,.378);
      }
      if(wick) {
        m.ellipsoid(0,.111,-.036,.311,.231,.261,red,11,6);
        for(let i=0;i<7;i++)m.rod(.291*Math.sin(i*.898),.077,.23*Math.cos(i*.898),.074*Math.sin(i*.898),.339,.071*Math.cos(i*.898),.011,gold,5);
      }
      if(imp||sailor) {
        m.frustum(0,.191,.002,.258,.269,.098,sailor?cream:dark,11);
        m.frustum(0,.12,.005,.263,.246,.042,sailor?slate:gold,10);
        badge(m,0,.189,.256,.041,gold);
      }
      if(genie)flame(m,-.023,.183,-.066,.291,k,t);
      if(bone)for(let i=0;i<9;i++)bead(m,.216*Math.sin(i*.698),.166,.193*Math.cos(i*.698),.061,pearl);
      const face=chipped=>{
        eyes(m,.119,.021,head*.798,.047,!sailor,oil?gold:tall?chipped?slate:red:null);
        m.ellipsoid(0,-.059,head*.869,.067,.028+drive*.041,.021,dark,7,5);
        if(!chipped&&!sailor&&!wick)for(const d of sides)spike(m,.063*d,-.054,head*.893,.026,.078,cream,3.062);
      };
      if(bone||ghost||tall)joint(m,p,2,0,-.029,.231,.099,face);else face(false);
      if(veil)joint(m,p,2,0,.232,.07,.106,chipped=>{
        if(!chipped)gem(m,0,.212,.161,.072,red);
      });
    },1,.173*drive,.087*step);
  });
}

function sovereign(m,p) {
  const {key,c,k,beat,t,accent,drive}=p;
  const leafed=key==='bunian_queen',moon=key==='moonlit_siren',siren=moon||key==='duyung_queen';
  const bride=key==='langsuir_matriarch',lamp=key==='thousand_lamps',diviner=key==='pearl_diviner',mask=key==='eclipse_archivist';
  const y=.647+.066*beat-.054*drive,hair=mask?k:diviner?pearl:leafed?0xffe3a9:lamp?0x652c29:k;
  if(diviner)joint(m,p,0,0,.154,.189,.167,chipped=>{
    for(let i=-3;i<=3;i++)m.group(0,.046,-.256,.359*i,()=>{
      m.ellipsoid(0,0,.336,.136,.077,.368,chipped?slate:pearl,9,5);
      m.ellipsoid(0,.044,.326,.124,.073,.327,pink,9,5);
    },1,-.19);
  });
  if(diviner)trail(m,p,y,teal);
  const robe=chipped=>{
    if(siren) {
      m.curve([[0,y-.181,0,.166,c],[0,.292,-.047,.187,k],[-.173,.139,-.027,.141,k],
        [-.349,.113,.064,.081,accent],[-.434,.214,.271,.041,k]],9);
    } else if(!diviner){
      m.lathe([[.029,0,0,k],[.064,.356,.269,c],[.123,.324,.24,k],[.339,.187,.163,c],[y-.087,.119,.091,c],[y,0,0]],11,true);
      for(let i=0;i<9;i++) {
        const a=i*.698;
        if(chipped&&i===1)continue;
        if(leafed)leaf(m,.062*Math.sin(a),.526,.086*Math.cos(a),a,.344,i%2?c:k,-1.172,.419);
        if(mask||lamp)m.rod(.112*Math.sin(a),.444,.124*Math.cos(a),.321*Math.sin(a),.088,.243*Math.cos(a),.013,gold,6);
      }
    }
    m.ellipsoid(0,y-.167,.023,.162,.171,.126,c,9,6);
    if (lamp||siren) for(let i=-2;i<=2;i++)bead(m,i*.068,y-.153,.129-.011*i*i,.033,pearl);
  };
  if(!diviner)joint(m,p,0,-.094,.374,.13,.166,robe);else robe(false);
  if(siren)joint(m,p,1,-.408,.261,.211,.131,chipped=>{
    if(!chipped)for(const d of sides)m.group(-.426,.193,.251,0,()=>m.ellipsoid(.076*d,.109,0,.081,.169,.064,accent,8,5),1,-.496,-d*.623-.141*beat);
  });
  m.group(0,y+.063,.071+.149*drive,0,()=>{
    m.ellipsoid(0,.081,-.079,.289,.254,.246,hair,11,6);
    if (!mask&&!diviner)for(let j=0;j<7;j++) {
      const a=1.174+j*.669,x=.244*Math.sin(a),z=.217*Math.cos(a),drift=.043*Math.sin(t*4+j);
      m.curve([[x*.482,.154,z*.622,.112,hair],[x,.042,z,.091,hair],
        [x*1.23+drift,-.184,z-.053,.091,shade(hair,1.146)],[x*1.33,-.304+drift,z-.088,.058,hair],
        [x*1.49,-.403,z-.132,.012,hair]],8);
    }
    const face=diviner?0x3b9698:mask?0x391a51:bride?pearl:0xffdbac;
    m.ellipsoid(0,0,.039,.218,.203,.186,face,11,6);
    eyes(m,.101,.018,.204,.044,mask||diviner,mask?gold:null);
    m.ellipsoid(0,-.056,.22,.043,.023+.032*drive,.011,dark,6,4);
    const headdress=chipped=>{
      if(chipped)return;
      if(mask||lamp) {
        if(mask)m.group(0,.209,0,0,()=>arc(m,0,0,0,.366,gold,14),1,1.182);
        crown(m,0,.271,.036,.19,gold,mask?pink:red);
      } else if(bride||leafed||siren) {
        if(leafed) rosette(m,0,.261,0,.286,moss,8,-.184);
        for(let j=-2;j<=2;j++)blossom(m,j*.103,.252-.021*j*j,.123-.01*j*j,j===0?.111:.081,bride||moon?pearl:pink);
      }
      if(diviner)gem(m,0,.174,.153,.093,red);
    };
    if(leafed||lamp||mask)joint(m,p,2,0,.276,.082,.147,headdress);
    else headdress(false);
    if(bride||siren)joint(m,p,2,0,-.181,.149,.071,chipped=>{
      if(!chipped)bead(m,0,-.182,.141,.053,accent);
    });
    for(const d of sides){
      const tip=[d*.336,-.143+.034*d*beat,.063+.211*drive];
      const arm=chipped=>{
        m.rod(d*.094,-.174,.018,...tip,.041,c,7);
        bead(m,...tip,.056,face);
        if(chipped)return;
        if(lamp)for(let i=-1;i<=1;i++) {
          m.rod(...tip,tip[0]+i*.087,tip[1]-.093,tip[2],.009,brass,5);
          m.frustum(tip[0]+i*.087,tip[1]-.136,tip[2],.041,.043,.096,gold,6);
        }
        if (d<0&&(leafed||siren||mask)) {
          m.rod(tip[0],-.293,.17,tip[0],.197,.161,.017,gold,6);
          if(mask) spike(m,tip[0],.059,.164,.071,.202,amber,-.097,.377);
          else gem(m,tip[0],.09,.166,.081,accent);
        }
        if(bride)for(let i=-1;i<=1;i++)spike(m,tip[0]+i*.036,tip[1],tip[2],.014,.086,pearl,1.386);
      };
      if(d<0&&!siren)joint(m,p,1,...tip,.109,arm);else arm(false);
      if (diviner&&d>0)joint(m,p,2,...tip,.09,chipped=>{
        if(!chipped)bead(m,tip[0],tip[1]+.127,tip[2],.102,cream);
      });
    }
  },1,.161*drive);
}
const amber=0xb589d8;
function typhoon(m,p) {
  const {t,key,c,k,drive,beat}=p,anger=key==='hungry_typhoon';
  joint(m,p,1,0,.347,.067,.151,chipped=>{
    for(let i=0;i<(chipped?3:5);i++)m.group(.116*Math.sin(5*t+i*.619),.115+i*.077,0,t*3,()=>{
      m.frustum(0,0,0,.017+i*.057,.072+i*.057,.084,i%2?k:c,10);
      bead(m,0,0,.064+i*.047,.042,k);
    },1,.166,.197);
  });
  m.group(0,.713+.043*beat,.263*drive,0,()=>{
    joint(m,p,0,0,.171,-.076,.159,chipped=>{
      m.ellipsoid(0,0,0,.33,.253,.254,c,12,6);
      for(let i=0;i<11;i++){
        const a=i*.571;
        if(chipped&&i<4) continue;
        bead(m,.286*Math.sin(a),.189*Math.cos(a),-.073,.148,i%2?k:c);
      }
    });
    joint(m,p,2,0,0,.186,.133,chipped=>{
      eyes(m,.137,.061,.221,.063,true,chipped?slate:gold);
      m.ellipsoid(0,-.066,.231,.109,.067+drive*.068,.052,dark,9,5);
      if(chipped)return;
      for(const d of sides) {
        spike(m,d*.057,-.053,.267,.043,.116,cream,3);
        m.rod(d*.209,.086,.203,d*.33,.231,.134,.023,gold);
        m.rod(d*.33,.231,.134,d*.399,.203,.113,.017,gold);
      }
      if(!anger) badge(m,0,.181,.164,.121,ice,6);
    });
  });
}

export const folkloreBosses={
  demon_lord:rig(spirit,1.066,1.122,0xeb4757,0x74385f,gold),
  hungry_ghost_king:rig(spirit,.982,1.239,0xaddb83,0x78a669,0xffb731),
  changi_phantom:rig(spirit,1.022,1.158,0xb9d7f3,0x5d8ac5,ice),
  pulau_hantu_djinn:rig(spirit,1.062,1.347,0xa055bd,0x653388,gold),
  orang_minyak:rig(spirit,1.039,1.197,0x31243c,0x121637,gold),
  shadow_sovereign:rig(spirit,1.039,1.087,0xce5cb5,0x713064,red),
  punggol_lantern_spirit:rig(spirit,1.05,1.24,0xffd1a1,0x298dbd,gold),
  jenglot_sovereign:rig(spirit,1.061,1.146,0xae4131,0x542039,pearl),
  hantu_tinggi:rig(spirit,1.189,1.266,0x837da3,0x585485,pink),
  toyol_kingpin:rig(spirit,1.031,1.091,0x8bbe4d,0x623065,gold),
  jembalang_lord:rig(spirit,1.028,1.09,0xae5530,0xd47736,red),
  bunian_queen:rig(sovereign,.981,1.172,0x9cbd35,0x56823c,gold),
  langsuir_matriarch:rig(sovereign,1.001,1.102,pearl,0x332641,gold),
  duyung_queen:rig(sovereign,1.109,1.127,teal,0x20768b,ice),
  moonlit_siren:rig(sovereign,1.106,1.121,0x558eba,0x8349a8,cream),
  eclipse_archivist:rig(sovereign,1.036,1.281,0x8343aa,0x522372,gold),
  thousand_lamps:rig(sovereign,1.133,1.197,0xf8be34,0x9a4127,gold),
  pearl_diviner:rig(sovereign,1.077,1.17,0x328b9c,0xefc794,pink),
  typhoon_mother:rig(typhoon,1.033,1.134,0x2553a1,0x648edb,gold),
  hungry_typhoon:rig(typhoon,1.019,1.12,0x5e5477,0x706b91,red),
};
