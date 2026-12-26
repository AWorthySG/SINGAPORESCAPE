import { rig, joint, anchor, bead, gem, arc, toe, crown, eyes, spike, shade, badge, blossom, leaf, rosette,
  sides,dark,brass,red,slate,ice,pearl,cream,gleam,gold,moss,pink,teal,amethyst } from './forms.js';

function skitter(m,p,y,w,c) {
  const {step,key}=p;
  for (const d of sides) for(let j=-2;j<2;j++){
    const s=step*d*(j%2?-1:1),z=.123*j;
    const q=Math.cos(j*.84), x=(w+.094*q)*d;
    const lift=y+q*.037+s*.047;
    const tipY=.021+Math.max(0,s*.09);
    m.sweep([[.149*d,y,z,.043,c],[x*.778,lift+.066,z*1.201,.062,c],[x,lift-.025,z*1.61,.051,shade(c,1.198)],
      [x+d*.049,tipY+.114,z*1.968+.063*s,.033,c],[x+.012*d,tipY,z*2.073+.084*s,.006,pearl]],6);
    if(key==='brass_widow') bead(m,x,lift,z*1.61,.047,gold);
  }
}
function pincer(m,p,d,c,colour,size,i) {
  const {key,drive,prep,beat}=p;
  const reach=d<0?drive:p.hit*.607;
  const x=(.465-.101*reach)*d,y=.346+.044*beat*d+.22*prep+.054*reach;
  const z=.182+.354*reach;
  m.group(x,y,z,-d*.435,()=>{
    joint(m,p,i,0,.062,.018,.149,chipped=>{
      m.ellipsoid(0,0,0,.147,.141,.143,c,9,6);
      if(key==='my_tidal_admiral'){
        m.group(0,.033,.073,0,()=>{
          m.frustum(0,.067,0,.112,.093,.231,slate,10);
          m.frustum(0,.026,0,.117,.113,.044,gold,10);
          m.frustum(0,.193,0,.102,.111,.041,chipped?brass:gold,10);
          m.frustum(0,.217,0,.077,.071,.022,!chipped&&prep>.35?ice:dark,9);
          if(reach>.46&&!chipped) bead(m,0,.233+.187*reach,0,.067,ice);
        },1,1.426-reach*1.073);
        return;
      }
      if(key==='id_ropecutter'){
        const n=chipped?2:4;
        for(const b of sides) for(let j=0;j<n;j++){
          const h=.064+.061*j;
          m.group((.14-.008*j*j)*b,.023+h,.043,0,()=>{
            m.ellipsoid(0,0,0,.086,.094,.077,[pink,teal,gold,red][j],7,5);
            spike(m,-.027*b,.011,.036,.039,.097,cream,0,1.265*b);
          },1,0,b*(.391-.507*reach));
        }
        return;
      }
      const length=chipped?.138:.274;
      m.sweep([[.059*d,.027,0,.091,c],[.131*d,length*.493,0,.069,c],
        [.108*d,length*.867,.014,.043,colour],[.061*d,length,.029,.004,pearl]],7);
      m.group(-.039*d,.019,.04,0,()=>{
        m.sweep([[0,0,0,.081,c],[-.073*d,.111,.021,.061,colour],[-.039*d,.184,.016,.041,colour],
          [.023*d,.219,.023,.002,pearl]],7);
      },1,0,d*(.511-.706*reach));
      if(key==='kelp_cavalier'&&d<0&&!chipped)
        spike(m,.128*d,.163,.028,.043,.254,gleam,.047,.312);
    });
  },size,.071+reach*1.07,d*.367);
  m.rod(.217*d,.237,.052,x,y,z,.077,c,8);
}
function crustacean(m,p) {
  const {key,c,k,beat,t,step,accent}=p;
  const hot=key==='chilli_crab',sand=key==='sand_scorpion_king',clay=key==='porcelain_tide_queen';
  const mud=key==='bakau_mud_lobster',kelp=key==='kelp_cavalier',coral=key==='coral_outrigger';
  const sergeant=key==='sergeant_ketam',float=key==='kelong_king_crab',wear=key==='pearl_pincer';
  const y=.321+.032*Math.abs(step)+beat*.023;
  skitter(m,p,y*.776,.464,c);
  joint(m,p,0,-.103,y+.189,-.069,.184,chipped=>{
    m.ellipsoid(0,y,-.059,.39,.246,.322,c,11,6);
    m.ellipsoid(0,y+.101,-.073,.425,.207,.356,chipped?shade(c,.778):c,12,6);
    for(let j=0;j<9;j++) {
      const a=j*.698,x=.36*Math.sin(a),z=.291*Math.cos(a)-.078;
      if(chipped&&x<-.117)continue;
      if(kelp) leaf(m,x*.551,y+.269,z,a,.257,moss,-.538,.462);
      else if(clay||coral) m.group(x,y+.143,z,a,()=>spike(m,0,.027,0,.056,.14,k,.644),1);
      else if(hot||float) bead(m,x,y+.153,z,.047,j%2?accent:k);
    }
    if(key==='my_slipway_lobster'||key==='id_ropecutter'){
      const bright=key==='id_ropecutter';
      const bands=[teal,0x594899,red,gold,teal,amethyst];
      for(let j=0;j<6;j++) {
        const r=.274-.021*j;
        m.ellipsoid(.06*j,y+.016*j,-.229-.055*j,r,.193-.011*j,.147,bright?bands[j]:j%2?c:0xff6d2a,9,5);
      }
      for(const d of sides) m.curve([[d*.152,y+.193,.162,.023,accent],[d*.206,y+.417,.234,.021,c],
        [d*.388,y+.514,.161,.012,c],[d*.493,y+.317+.047*beat,.04,.005,k]],6);
      if(!chipped) for(let j=-2;j<=2;j++) bead(m,j*.119,y+.281-.017*j*j,.081,.045,bright?bands[j+2]:teal);
    }
    if(key==='my_tidal_admiral'){
      m.group(0,y+.294,-.018,0,()=>{
        m.lathe([[-.066,0,0,gold],[-.046,.376,.274,0x223762],[-.007,.401,.304,gold],
          [.116,.286,.216,0x2e3e79],[.201,.173,.127,0x203466],[.207,0,0]],8);
        if(!chipped){
          badge(m,0,.076,.261,.088,gold,5);
          m.curve([[.052,.154,0,.06,cream],[-.069,.287,-.076,.067,cream],
            [-.206,.279,-.14,.044,pearl],[-.239,.21,-.207,.01,pearl]],7);
        }
      });
    }
    if (sand||sergeant) crown(m,0,y+.297,.09,.126,sergeant?0x9ad3ea:gold,red);
    if (clay||coral) for(const d of sides) {
      m.sweep([[.121*d,y+.216,-.046,.044,red],[.164*d,y+.379,-.133,.028,red],[.119*d,y+.483,-.126,.022,pink]],6);
      m.rod(.157*d,y+.333,-.139,.271*d,y+.454,-.062,.028,red,6);
    }
  });
  m.ellipsoid(0,y-.024,.132,.294,.186,.218,k,9,6);
  eyes(m,.147,y+.047,.312,.053,!sergeant&&!float);
  m.ellipsoid(0,y-.051,.343,.07,.024,.019,dark,7,4);
  const twin=sergeant||coral||kelp||key==='my_slipway_lobster'||key==='my_tidal_admiral'||key==='id_ropecutter';
  pincer(m,p,-1,c,accent,coral?.83:1.06,1);
  pincer(m,p,1,kelp?teal:c,kelp?ice:k,coral?1.34:.92,twin?2:-1);
  if(twin)return;
  if(sand||mud) {
    const tip=[-.196,y+.524-p.drive*.23,p.drive*.441-.174];
    joint(m,p,2,...tip,.096,chipped=>{
      m.sweep([[0,y,-.126,.151,c],[.024,y+.024,-.349,.142,k],[.034,y+.224,-.527,.119,c],
        [-.039,y+.461,-.476,.096,k],[-.117,y+.577,-.321,.074,c],[...tip,.049,c]],9);
      if(!chipped) spike(m,...tip,.071,.158,mud?k:dark,2.941);
      if(mud) rosette(m,-.072,y+.558,-.421,.149,moss,5,.417);
    });
  }
  if(hot) joint(m,p,2,0,y+.336,.047,.084,chipped=>{
    if(chipped)return;
    m.sweep([[-.113,y+.294,-.072,.039,moss],[-.078,y+.352,-.038,.064,red],[.028,y+.348,.007,.076,red],
      [.142,y+.372,.021,.051,red],[.201,y+.445,.013,.002,red]],8);
  });
  if(wear||float||clay) joint(m,p,2,0,wear?y-.127:y+.207,wear?.306:.143,.128,chipped=>{
    for(let j=-2;j<=2;j++) {
      if(chipped&&j<1)continue;
      if(wear)bead(m,.069*j,y-.127+.013*j*j,.306-.011*j*j,.039,pearl);
      else {
        bead(m,.137*j,y+.247-j*j*.013,.101,.054,clay?gleam:pearl);
        m.rod(.132*j,y+.231,.101,.136*j,y+.277,.101,.06,clay?gold:red,7);
      }
    }
  });
}

function carapace(m,p) {
  const {key,c,k,accent,beat,drive,prep}=p;
  const spider=key==='spider_queen'||key==='brass_widow',reel=key==='brass_widow',roach=key==='kopitiam_roach_queen';
  const horn=key==='pinecone_knight',glow=key==='canopy_lantern';
  const y=.324+beat*.023;
  skitter(m,p,y,.449,c);
  joint(m,p,0,0,y+.139,-.206,.192,chipped=>{
    m.ellipsoid(0,y,-.147,.316,.269,.341,c,11,6);
    if(!chipped)m.ellipsoid(0,y+.091,-.153,.297,.244,.373,k,11,6);
    for(const d of sides) {
      if (spider) {
        for(let i=0;i<3;i++) {
          const x=d*(.137+.056*i);
          m.sweep([[x,y+.073,.089,.011,accent],[x,y+.262-.047*i,-.046,.019,accent],
            [x*.771,y+.327-.032*i,-.228,.014,accent],[x*.454,y+.209,-.407,.009,accent]],5);
        }
      } else if(!chipped||d<0)m.group(.139*d,y+.166,-.203,0,()=>{
        m.ellipsoid(0,0,.014,.137,.107,.357,c,9,5);
        m.ellipsoid(0,.081,.021,.091,.058,.241,accent,8,5);
      },1,-.141,-d*(.136+.526*prep));
    }
    if(reel)arc(m,0,y+.289,-.034,.144,gold,10);
  });
  m.group(0,y+.051-drive*.085,.199+drive*.134,0,()=>{
    m.ellipsoid(0,0,0,.242,.212,.222,c,10,6);
    eyes(m,.112,.027,.184,.046,true);
    if(spider) for (const d of sides) bead(m,.166*d,.08,.119,.028,accent);
    joint(m,p,1,0,-.089,.241,.094,chipped=>{
      for (const d of sides) m.sweep([[.094*d,-.036,.156,.046,k],[.124*d,-.113,.247,.039,k],
        [(drive>.48?.057:.106)*d,chipped&&d<0?-.137:-.214,.327,.004,pearl]],7);
    });
    if(roach||horn)joint(m,p,2,0,.284,.094,.104,chipped=>{
      if(horn)spike(m,0,.174,.108,.088,chipped?.071:.275,gold,.466);
      else for (const d of sides) m.sweep([[d*.106,.123,.077,.021,brass],[d*.146,.34,.161,.016,gold],
        [d*.24,.42,.201,.013,gold],[d*.361,.311,.29,.004,gold]],6);
    });
    if(roach||spider)crown(m,0,.208,0,.114,gold,accent);
  });
  if(reel||glow||spider)joint(m,p,2,0,y+.23,-.361,.144,chipped=>{
    if(glow) {
      if(!chipped) {
        bead(m,0,y+.303,-.211,.173,gold);
        rosette(m,0,y+.407,-.231,.245,moss,7,.201);
      }
    } else for (const d of sides) {
      if(chipped&&d>0)continue;
      if(reel) {
        m.frustum(.219*d,y+.147,-.307,.073,.072,.269,brass,9);
        m.frustum(.219*d,y+.171,-.307,.089,.089,.141,gold,9);
      } else {
        bead(m,.117*d,y+.163,-.383,.086,pearl);
        bead(m,.117*d,y+.359,-.298,.077,cream);
      }
    }
  });
}

function flutter(m,p) {
  const {key,c,k,accent,t,beat,drive,step}=p;
  const fruit=key==='sultan_of_figs'||key==='mangosteen_marshal',fig=key==='sultan_of_figs',thorn=key==='needlewing_matriarch';
  const orchid=key==='orchid_veil',silk=key==='orchid_mirage';
  const y=.573+.109*Math.sin(t*4.37)-drive*.141;
  m.group(0,y,.236*drive,0,()=>{
    const thorax=chipped=>{
      m.ellipsoid(0,-.034,0,.193,.311,.174,c,10,6);
      m.ellipsoid(0,-.046,.039,.149,.231,.148,k,9,5);
      if(!chipped&&fruit)gem(m,0,-.113,.191,.074,gold);
    };
    if(fruit||thorn)joint(m,p,0,0,-.036,.137,.128,thorax);
    else thorax(false);
    for(const d of sides) {
      const flap=.479+.577*Math.sin(t*7);
      m.group(d*.13,.018,-.041,d*(.226+.71*flap),()=>{
        const draw=chipped=>{
          const span=chipped?.671:1;
          if(fruit) {
            const a=[0,.014,0],b=[d*.275,.262,-.049],v=[.559*d*span,.352,-.113];
            m.tri(a,b,[d*.283,-.24,-.134],c);
            m.tri(b,[d*.273,-.113,-.167],v,k);
            m.tri([d*.274,-.122,-.169],v,[d*.483,-.073,-.194],k);
            m.sweep([[...a,.033,gold],[...b,.021,c],[...v,.003,gold]],5);
          } else for (let i=0;i<3;i++) {
            m.group(.13*d,.024-i*.089,-.061,i*.25*d,()=>{
              const length=(.327-i*.027)*span;
              m.ellipsoid(0,length*.66,0,.173-i*.029,length,.087,i%2?k:c,9,6);
              m.ellipsoid(0,length*.702,.03,.141-i*.023,length*.89,.078,i%2?c:k,9,5);
              bead(m,0,length*1.062,.092,.064,accent);
              if(orchid||silk)blossom(m,0,length*.839,.082,.111,silk?0xffacce:pearl);
              if(thorn)spike(m,0,length*1.26,0,.071,.193,accent);
            },1,-.196,-d*(.83+i*.681));
          }
        };
        if(!fruit&&d<0&&!thorn)joint(m,p,0,-.344,.109,-.006,.193,draw);else draw(false);
        if(!fruit&&d>0&&!orchid)joint(m,p,2,.441,.188,-.083,.121,chipped=>{
          if(!chipped) for(let i=0;i<3;i++) {
            if(thorn)spike(m,.349,.149-i*.17,-.052,.047,.219,k,-.167,-.811-i*.257);
            else bead(m,.489,.198-i*.126,.041,.034,accent);
          }
        });
      },1,.028,-d*.143);
    }
    m.ellipsoid(0,.091,.08,.214,.185,.178,c,10,6);
    eyes(m,.102,.104,.225,.045,fruit||thorn);
    if (fruit||thorn)joint(m,p,1,0,.047,.233,.083,chipped=>{
      for(const d of sides)spike(m,d*.064,.047,.243,.03,chipped?.031:.095,pearl,2.944);
    });
    else joint(m,p,1,-.167,-.074,.185,.099,chipped=>{
      for(const d of sides) {
        const z=.159+drive*.239;
        m.rod(.106*d,-.048,.066,.168*d,-.106,z,.037,k,6);
        if(!chipped)bead(m,.175*d,-.096,z,.047,accent);
      }
    });
    if(orchid)joint(m,p,2,0,.04,.301,.064,chipped=>{
      if(!chipped)m.sweep([[0,.023,.211,.023,c],[0,-.067,.314,.017,k],[0,-.031,.394,.011,k]],6);
    });
    if(fruit) {
      joint(m,p,2,0,.289,-.034,.144,chipped=>{
        if(!chipped&&fig) {
          rosette(m,0,.349,.015,.323,0x477331,8,.047);
          for(let j=-1;j<=1;j++)bead(m,j*.138,.283,.026,.076,pink);
        } else if(!chipped)crown(m,0,.231,0,.135,gold,teal);
      });
      for (const d of sides) spike(m,d*.127,.159,.034,.069,.176,c,-.217,-.643*d);
    } else for (const d of sides) m.sweep([[.061*d,.173,.037,.019,dark],[.095*d,.319,.035,.016,dark],
      [.21*d,.371+beat*.029,.041,.013,k],[.244*d,.303,.048,.003,k]],6);
  },1,drive*.211,.128*step);
}

export const armourBosses={
  my_slipway_lobster:rig(crustacean,1.527,1.061,0xef4025,0x56d3d5,gold),
  my_tidal_admiral:rig(crustacean,1.563,1.163,0x3b6097,0x92c4df,ice),
  id_ropecutter:rig(crustacean,1.605,1.16,0x2f9ba0,0x7ceba6,pink),
  chilli_crab:rig(crustacean,1.339,.826,0xec4821,0xff982a,0xffcc35),
  kelong_king_crab:rig(crustacean,1.363,.846,0xcd3b1d,0xf48a41,pearl),
  sand_scorpion_king:rig(crustacean,1.336,1.051,0xf0a51a,gleam,brass),
  bakau_mud_lobster:rig(crustacean,1.318,1.056,0xc04b24,0x9c562a,moss),
  sergeant_ketam:rig(crustacean,1.27,.879,0xf7a328,0xffce85,gold),
  porcelain_tide_queen:rig(crustacean,1.267,.909,0x3053ae,0xffdf71,0xffc549),
  pearl_pincer:rig(crustacean,1.236,.824,0xe65339,0x69b8bf,pearl),
  coral_outrigger:rig(crustacean,1.306,.941,0xcf3526,0xf39341,gold),
  kelp_cavalier:rig(crustacean,1.319,.811,0x22583c,0xa6c343,0xf1a936),
  brass_widow:rig(carapace,1.212,.908,0x8f5426,0xb97838,gold),
  spider_queen:rig(carapace,1.241,.889,0x572469,0x9641b3,0xec8efd),
  kopitiam_roach_queen:rig(carapace,1.047,.893,0xad4926,0xe68227,pearl),
  pinecone_knight:rig(carapace,1.128,.87,0x613068,0x9570b9,gold),
  canopy_lantern:rig(carapace,1.099,.897,0x895321,0xad7634,0xffdb49),
  needlewing_matriarch:rig(flutter,1.558,1.17,0xaa6d25,moss,gleam),
  atlas_moth_empress:rig(flutter,1.449,1.139,0xb63927,0xfac974,pearl),
  orchid_veil:rig(flutter,1.431,1.086,0x9e427f,pink,0x82ba46),
  orchid_mirage:rig(flutter,1.465,1.096,0xbd3d84,0xff799d,gold),
  sultan_of_figs:rig(flutter,1.29,1.054,0x652377,0xe3459d,gold),
  mangosteen_marshal:rig(flutter,1.255,1.018,0x7a3582,0x78ae42,gold),
};
