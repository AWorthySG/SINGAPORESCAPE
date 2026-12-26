import { rig, joint, bead, eyes, spike, gem, leaf, rosette, loop, arc, toe, badge, flame,
  sides, dark, brass, red, slate, ice, pearl, cream, gleam, gold, moss, pink, amethyst } from './forms.js';

function pound(m,p) {
  const {key,c,k,prep,drive,step}=p;
  const drum=key==='id_ferry_drummer',y=.426+.064*Math.abs(step)+.123*prep-.093*drive;
  for(const d of sides) {
    const z=.137+step*.114*d;
    m.rod(d*.179,y,0,d*.188,.097,z,.114,c,8);
    toe(m,d*.188,.089+.069*Math.max(0,step*d),z,.133,c);
  }
  joint(m,p,0,.212,y+.118,.097,.189,b=>{
    m.ellipsoid(0,y,-.067,.327,.32,.304,c,12,6);
    m.ellipsoid(0,y,.044,.201,.259,.206,k,10,6);
    if(drum){
      for(let j=0;j<2;j++) m.rod(.234,y+.211,.041+j*.029,-.191,y-.126,.213+j*.022,.043,j?red:gold,7);
    } else {
      for(let j=0;j<4;j++)m.frustum(0,y-.122+.052*j,-.067,.351,.349,.039,j%2?brass:gold,10);
      if(!b)for(let i=-3;i<=3;i++) {
        const a=i*.457;
        m.group(.351*Math.sin(a),y-.042,-.067+.351*Math.cos(a),a,()=>{
          m.box(0,0,0,.046,.196,.029,k);
          if(i%2===0)badge(m,0,0,.021,.049,dark,4);
        },1,0,.218);
      }
    }
  });
  m.group(0,y+.297,.021,0,()=>{
    m.ellipsoid(0,0,0,.291,.262,.252,c,12,7);
    for(const d of sides) {
      m.ellipsoid(.231*d,drum?.046:.186,0,.096,.091,.061,k,8,6);
      bead(m,.229*d,drum?.046:.187,.045,.056,dark);
      if(drum)m.ellipsoid(.103*d,-.016,.16,.129,.152,.093,slate,9,5);
    }
    if(drum){
      m.frustum(0,.126,0,.269,.25,.052,red,11);
      m.rod(.203,.119,-.083,.362,.161,-.139,.024,red,6);
      m.rod(.206,.126,-.084,.279,.253,-.182,.021,gold,6);
    }
    m.ellipsoid(0,-.093,.217,.158,.121,.097,drum?0x92605c:k,10,6);
    eyes(m,.108,.018,drum?.232:.216,.046,true);
    m.ellipsoid(0,-.052,.312,.06,.036,.029,dark,7,5);
    m.ellipsoid(0,-.139,.299,.079,.043+.044*drive,.026,0x762834,7,5);
    for(const d of sides)spike(m,d*.045,-.103,.314,.019,.041,cream,3.14);
  },1,-.144*prep);
  joint(m,p,2,0,y-.078,.324,.173,b=>{
    if(drum) {
      m.group(0,y-.114,.318,0,()=>{
        m.frustum(0,0,0,.193,.198,.296,red,10);
        for(const d of sides)m.frustum(0,d*.143,0,.22,.214,.044,brass,11);
        m.frustum(0,.168,0,.193,.193,.011,b?dark:cream,11);
        for(let j=0;j<8;j++) m.group(0,0,0,j*.785,()=>{
          m.rod(-.076,-.118,.189,.06,.118,.192,.013,gold,5);
          bead(m,0,.141,.211,.016,gold);
        });
        if(b) m.rod(-.104,.177,.086,.107,.179,-.096,.019,slate,5);
      },1,.309);
    } else if(!b) gem(m,0,y-.033,.312,.122,red);
  });
  for(const d of sides) {
    // The drum plays three alternating contacts during one real strike.
    const note=drum?Math.sin(3*Math.PI*p.swing)**2:drive;
    const reach=drum?(d>0&&p.swing>.33&&p.swing<.67||d<0&&(p.swing<=.33||p.swing>=.67)?note:0):d<0?drive:.221*drive;
    const arm=b=>{
      const x=(.444-.327*reach)*d,h=y+.292-.328*reach+.126*prep;
      const z=.206+.164*reach;
      const palm=drum?[x,h,z]:[d*(.407-.149*reach),y+.091+.201*prep-.303*reach,.274+.192*reach];
      m.curve([[.223*d,y+.141,0,.114,c],[.413*d,y+.116,.089,.131,c],[...palm,.096,c]],8);
      if(!drum) {
        m.ellipsoid(.316*d,y+.132,.029,.184,.167,.142,brass,7,5);
        for(let i=0;i<3;i++)m.ellipsoid(.326*d,y+.084+i*.051,.04,.184,.034,.143,i%2?gold:k,7,4);
      }
      m.ellipsoid(...palm,b?.094:.132,.118,.112,c,9,5);
      if(!b)for(let j=-1;j<=1;j++)bead(m,palm[0]+j*.061,palm[1]-.023,palm[2]+.087,.032,drum?k:cream);
    };
    if(d<0) joint(m,p,1,-.393+.242*reach,y+.126-.278*reach,.274+.192*reach,.142,arm);
    else arm(false);
  }
}

function matron(m,p) {
  const {c,k,drive,prep,beat,t}=p;
  for(let i=0;i<7;i++) {
    const a=.896*i,flex=i===0?.327*drive:.041*Math.sin(t*4+i);
    m.group(0,0,0,a,()=>{
      const vine=b=>m.curve([[0,.129,0,.091,moss],[.092,.081,.276,.066,k],[.019,.058,.458,.049,moss],
        [-.074,b?.093:.187,.489+flex,.029,k],[-.021,.27+flex,.411+flex,.007,moss]],7);
      if(i===0)joint(m,p,1,0,.121,.478+flex,.112,vine);else vine(false);
    });
  }
  m.group(0,.399+.039*beat,.173*drive,0,()=>{
    joint(m,p,0,-.256,.027,.027,.16,b=>{
      rosette(m,0,-.174,.017,.431,moss,7,.044);
      for(let i=0;i<5;i++) {
        m.group(0,0,0,1.257*i,()=>{
          if(b&&i===4)return;
          m.group(0,.025,.122,0,()=>{
            m.curve([[0,-.076,0,.112,c],[0,.016,.119,.199,c],[0,.005,.243,.163,red],[0,-.098,.356,.071,c]],9);
            for(let j=-1;j<=1;j++)for(let n=0;n<2;n++)
              bead(m,j*.092,.191-.024*j*j-.043*n,.132+n*.098,.031,cream);
          },1,-1.282*drive+.166*prep);
        });
      }
    });
    joint(m,p,2,0,.181,.026,.142,b=>{
      m.lathe([[-.126,0,0,c],[.133,.221,.213,c],[.208,.221,.217,0xff7244],
        [.221,.188,.181,pearl],[.209,.164,.161,0x872138],[-.026,0,0]],11,true);
      if(!b)for(let j=0;j<11;j++){
        const a=j*.571;
        spike(m,.164*Math.sin(a),.2,.164*Math.cos(a),.032,.112,cream,-.31*Math.cos(a),.31*Math.sin(a));
      }
    });
  },1,.487-.169*prep+.421*drive);
}

function sound(m,p) {
  const {c,k,drive,prep,beat,t,key}=p;
  const shark=key==='id_iron_magnet';
  const y=.462+.064*beat;
  m.group(0,y,.156*drive,Math.sin(t*3.3)*.157,()=>{
    joint(m,p,0,.182,.155,-.109,.185,b=>{
      m.ellipsoid(0,.019,-.036,.326,.273,.543,c,11,7);
      m.ellipsoid(0,-.061,.087,.29,.238,.414,k,11,7);
      if(shark) {
        m.sweep([[0,.211,-.138,.111,c],[0,.354,-.198,.07,slate],[0,.486,-.324,.001,c]],7);
        for(const d of sides)for(let i=-1;i<=1;i++){
          if(d>0&&b&&i===0)continue;
          const x=d*(.311-.05*i*i),z=.236*i;
          m.group(x,.011,z,d*1.47,()=>{
            m.frustum(0,0,0,.104,.107,.109,slate,8);
            gem(m,0,.017,.044,.066,brass);
          });
        }
      } else {
        rosette(m,0,.243,.073,.368,moss,9,.116);
        if(!b)for(const d of sides)for(let i=0;i<4;i++){
          const z=-.226+.116*i;
          m.curve([[d*.183,.198,z,.039,moss],[d*.314,.061,z,.049,0x92bc3d],
            [d*.323,-.167,z-.039,.032,moss],[d*.247,-.212,z-.188+.039*beat,.001,k]],6);
        }
      }
    });
    for(const d of sides) {
      m.group(.249*d,-.071,.107,-.686*d,()=>{
        m.ellipsoid(.137*d,.016,0,.239,.069,.106,c,8,5);
        if(shark)spike(m,.279*d,.023,0,.083,.187,slate,-.27,-1.47*d);
      },1,.046,d*(-.26-.354*drive+.057*beat));
    }
    const tail=b=>{
      const h=.33*Math.sin(t*4.3)+.542*drive;
      m.group(0,-.019,-.341,h,()=>{
        m.sweep([[0,.016,0,.164,c],[0,.027,-.149,.121,c],[0,.031,-.268,.061,k]],8);
        if(!b)for(const d of sides) {
          if(shark) m.sweep([[0,.034,-.252,.076,slate],[0,.164*d,-.352,.072,c],[0,d*.308,-.461,.001,c]]);
          else m.ellipsoid(.157*d,.031,-.292,.201,.051,.113,c,9,5);
        }
      });
    };
    if(shark)tail(false);
    else joint(m,p,1,-.114,.03,-.624,.157,tail);
    m.group(0,0,.311,0,()=>{
      const bite=b=>{
        if(!shark){
          m.ellipsoid(0,-.024,.129,.195,.143,.128,k,8,5);
          for(const d of sides) bead(m,.048*d,.011,.243,.018,slate);
          if(!b)for(let i=-1;i<=1;i++)leaf(m,0,-.086,.214,.461*i,.199,moss,-.211);
        }else{
          m.ellipsoid(0,-.083,.136,.217,.153,.117,dark,10,5);
          m.ellipsoid(0,-.161-.047*prep,.117,.233,.081,.106,k,9,6);
          if(!b)for(let j=-2;j<=2;j++)for(const d of sides) spike(m,.067*j,-.069+.088*d,.223-.012*j*j,.041,.09,cream,d>0?3.14:0);
        }
      };
      eyes(m,.157,.084,.093,.052,shark);
      joint(m,p,shark?1:2,0,-.007,.207,.128,bite);
      if(shark) joint(m,p,2,0,-.064,.358,.119,b=>{
        if(b)return;
        m.group(0,-.086,.243+.127*drive,0,()=>{
          m.block(0,0,0,.27,.089,.081,red);
          for(const d of sides) {
            m.box(.095*d,0,.102,.082,.088,.192,red);
            m.box(.095*d,0,.196,.083,.089,.07,prep>.42?ice:0xb4c7de);
            if(prep>.54)bead(m,.096*d,0,.251,.026,ice);
          }
        },1,-.061,.362);
      });
    });
  },1,-.079*prep+.137*drive);
}

function oracle(m,p) {
  const {c,k,prep,drive,beat,t}=p;
  const y=.247+.047*beat;
  const pulses=prep>.11&&Math.sin(t*17)>.02;
  m.group(0,y,.114*drive,0,()=>{
    m.ellipsoid(0,-.066,0,.412,.106,.352,c,11,6);
    for(let j=0;j<8;j++) {
      const a=.7854*j;
      bead(m,.394*Math.sin(a),-.079,.347*Math.cos(a),.046,j%2?pearl:gold);
    }
    m.ellipsoid(0,.107,.013,.216,.193,.202,k,11,7);
    eyes(m,.117,.132,.178,.037,true);
    joint(m,p,0,0,.431,-.174,.211,b=>{
      m.group(0,0,-.24,0,()=>{
        for(let i=-3;i<=3;i++) {
          if(b&&i===1)continue;
          m.group(0,0,0,0,()=>{
            m.ellipsoid(0,.338,0,.133,.348,.103,i%2?amethyst:c,8,6);
            m.ellipsoid(0,.336,.058,.114,.298,.067,i%2?pink:k,8,6);
            bead(m,0,.641,.016,.058,gold);
          },1,0,i*.36);
        }
      },1,.092-.214*prep+1.112*drive);
    });
    joint(m,p,1,-.214,.027,.254,.142,b=>{
      for(let i=-3;i<=3;i++){
        const a=i*.415;
        if(b&&i===-2) continue;
        m.group(0,0,0,a,()=>{
          m.ellipsoid(0,.017,.249,.123,.073,.198,c,8,5);
          bead(m,0,.074,.396,.043,gold);
          if(!b&&drive>.17)bead(m,0,.123+.16*drive,.42+.337*drive,.046,cream);
        });
      }
    });
    joint(m,p,2,0,.316,.028,.094,b=>{
      if(b)return;
      arc(m,0,.319,.073,.093,gold);
      bead(m,0,.316,.082,.084,pulses?gleam:pearl);
      bead(m,-.018,.337,.148,.029,cream);
    });
  });
}

function lantern(m,p) {
  const {c,k,prep,drive,t,beat}=p;
  const flap=Math.sin(10*t)*.541;
  m.group(0,.695+.08*beat-.179*drive,.18*drive,0,()=>{
    for(const d of sides) {
      m.group(d*.086,.059,-.022,0,()=>{
        const wing=b=>{
          for(const j of sides) {
            if(b&&j<0)continue;
            m.group(.305*d,.14*j,-.054,.083*d,()=>{
              m.ellipsoid(0,0,0,.311,.183,.051,c,10,6);
              m.ellipsoid(0,0,.013,.28,.166,.056,j>0?0xa149ce:amethyst,10,6);
              m.ellipsoid(.082*d,.031,0,.111,.108,.081,k,9,6);
              if(j>0)  m.ellipsoid(.047*d,.051,0,.086,.089,.089,c,8,5);
              for(let i=-1;i<=1;i++)bead(m,.216*d,.077*i,.031,.031,i?cream:gold);
            },1,0,j*.584*d);
          }
        };
        if(d<0)joint(m,p,0,-.341,.181,-.048,.159,wing);else wing(false);
      },1,-.145,d*(.219+flap));
    }
    m.ellipsoid(0,.079,.088,.242,.184,.171,pearl,10,6);
    joint(m,p,1,-.12,.219,.157,.112,b=>{
      if(!b)for(const d of sides)m.curve([[.104*d,.136,.106,.046,k],[.181*d,.311,.07,.043,gold],
        [.281*d,.348,.03,.026,cream],[.343*d,.278,.067,.008,pearl]],7);
    });
    eyes(m,.103,.082,.231,.043,true);
    joint(m,p,2,0,-.146,.04,.173,b=>{
      m.ellipsoid(0,-.151,.039,.176,.186,.17,b?dark:0xff9524,10,6);
      for(let j=-1;j<=1;j++)m.frustum(0,-.151+.091*j,.042,.184-.024*j*j,.184-.024*j*j,.031,gold,10);
      if(!b)flame(m,0,-.201,.174,.143+.163*prep,gold,t);
      for(const d of sides) m.group(.116*d,-.292,.017,0,()=>spike(m,0,0,0,.046,.143,c,3.093),1,-.24*drive,d*.211);
    });
  },1,.21*drive);
}

export const crossingsBosses={
  my_penumbral_moth:rig(lantern,1.374,1.363,0x532579,0xffbe38),
  id_iron_magnet:rig(sound,1.317,1.14,0x4469a3,0xb2cede),
  id_reef_dugong:rig(sound,1.234,1.158,0x82a4c3,0xdaeadc),
  id_tide_oracle:rig(oracle,1.149,1.125,0x964ebe,0xffcae7),
  id_rattan_bear:rig(pound,1.298,1.241,0x3d2b33,0xef9a47),
  id_ferry_drummer:rig(pound,1.269,1.226,0x382d49,0xa5674a),
  id_rafflesia_matron:rig(matron,1.164,.983,0xbd2339,0x80ac33),
};
