import {contour,marking} from '../creatures/contour.js';
import {vaneTip,vane} from '../creatures/vanes.js';
import {paddle,tailFin} from '../creatures/foils.js';
import {haunch,ruff} from '../creatures/detail.js';
import {gaze,blush,ink,tuft,pad,sculpture} from './finish.js';
import {mantle,punch,snarl,wings,plumes,visors,magnet,bolt,crest,fringe,petal} from './monsoon.js';
import {grin} from './phantoms.js';
import { rig, joint, bead, eyes, spike, gem, leaf, rosette, loop, arc, toe, badge, flame,
  sides, dark, brass, red, slate, ice, pearl, cream, gleam, gold, moss, pink, amethyst } from './forms.js';

function pound(m,p) {
  const {key,c,k,prep,drive,step}=p;
  const drum=key==='id_ferry_drummer',y=.426+.064*Math.abs(step)+.123*prep-.093*drive;
  for(const d of sides) {
    const z=.137+step*.114*d;
    const foot=.089+.069*Math.max(0,step*d);
    haunch(m,d*.163,y,-.067,d*.188,foot,z,.12,c,false,d,true);
    pad(m,d*.188,foot,z,.133,c,pearl);
  }
  joint(m,p,0,.212,y+.118,.097,.189,b=>{
    m.group(0,y,0,0,()=>sculpture(m,key+'/chest/'+c+'/'+b,q=>mantle(q,p,drum,b)));
  });
  m.group(0,y+.297,.021,0,()=>{
    contour(m,[[-.239,0,.033,.033],[-.15,.211,-.097,.171],
      [-.036,.276,-.166,.242],[.067,.289,-.213,.211,-.114],
      [.149,.23,-.201,.141],[.203,.169,-.181,.071],[.234,.129,-.113,.026],
      [.249,0,-.063,-.063]],c,{n:18});
    sculpture(m,key+'/snarl/'+c,q=>snarl(q,p,drum));
    contour(m,[[.114,0,-.047,-.047],[.169,.144,-.159,.014],[.224,.162,-.18,-.006],
      [.286,.137,-.171,-.029],[.319,.081,-.107,-.039],[.326,0,-.061,-.061]],
      drum?0x92605c:k,{n:16,belly:drum?0x6d4240:0xe59845});

    m.ellipsoid(0,-.052,.312,.06,.036,.029,dark,7,5);
    grin(m,0,-.139,.309,.079,.663+.327*drive,true);
    for(const d of sides) {
      const colour=drum?0x4a3541:0x201e31;
      for(let j=0;j<3;j++)tuft(m,.214*d,.073-j*.07,.083,.689,d,colour,drum?0x98554a:0x5d382e,-d*(1.194+j*.367));
      if(drum){
        m.rod(.12*d,.181,.094,.306*d,.19,-.107,.021,red,7);
        m.curve([[.277*d,.167,-.039,.036,red],[.36*d,.063,-.124,.028,red],
          [.41*d,-.034,-.123,.022,red],[.454*d,.016,-.086,.002,gold]],7);
      }
    }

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
        if(!b){
          badge(m,0,0,.213,.086,gold,7);
          loop(m,0,0,.196,.096,.096,.013,brass,13);
        }
        if(b) m.rod(-.104,.177,.086,.107,.179,-.096,.019,slate,5);
      },1,.309);
    } else if(!b) gem(m,0,y-.033,.312,.122,red);
  });
  for(const d of sides) {
    // The drum plays three alternating contacts during one real strike.
    const note=drum?Math.sin(3*Math.PI*p.swing)**2:drive;
    const reach=drum?(d>0&&p.swing>.33&&p.swing<.67||d<0&&(p.swing<=.33||p.swing>=.67)?note:0):d<0?drive:.221*drive;
    const x=(.444-.327*reach)*d,h=y+.271-.116*d-.169*reach+.11*d*reach+.126*prep;
      const z=.206+.127*reach;
      const palm=drum?[x,h,z]:[d*(.407-.149*reach),y+.091+.201*prep-.303*reach,.274+.192*reach];
    const arm=b=>{
      const elbow=[d*(.417-.041*reach),y+.019,.079];
      m.curve([[.236*d,y+.155,0,.102,c],[.343*d,y+.103,.011,.119,c],
        [...elbow,.093,c],[.5*(elbow[0]+palm[0]),.5*(elbow[1]+palm[1]),.5*(elbow[2]+palm[2]),.107,c],
        [...palm,.076,c]],10);
      ruff(m,...elbow,d*1.453,.107,.093,.157,c,drum?0x705873:0x734338,6);
      m.group(...palm,.214*d,()=>{
        punch(m,p,d,b,drum);
        if(drum&&!b){
          m.rod(0,0,-.114,0,0,.16,.016,brass,7);
          bead(m,0,0,.161,.033,gold);
        }
      },1,drum?-.46+1.314*reach:.276*reach,d*.182);
    };
    if(d<0)joint(m,p,1,...palm,.142,arm);
    else arm(false);
  }
}

function matron(m,p) {
  const {c,k,drive,prep,beat,t}=p;
  for(let i=0;i<7;i++) {
    const a=.896*i,flex=i===0?.327*drive:.041*Math.sin(t*4+i);
    m.group(0,0,0,a,()=>{
      const vine=b=>m.curve([[0,.129,0,.091,moss],[.092,.081,.276,.066,k],[.019,.058,.458,.049,moss],
        [-.121,b?.093:.176,.526+flex,.036,k],[-.123,.231+flex,.526+flex,.024,moss],
        [-.061,.261+flex,.512+flex,.018,k],[-.053,.212+flex,.512+flex,.009,moss]],7);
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
            sculpture(m,p.key+'/petal/'+c,q=>petal(q,c));
          },1,-1.282*drive+.166*prep);
        });
      }
    });
    joint(m,p,2,0,.181,.026,.142,b=>{
      m.ellipsoid(0,.114,0,.189,.069,.188,0x451831,12,8);
      if(!b)for(let i=0;i<11;i++){
        const a=i*.571;
        m.group(0,.167,0,a,()=>{
          m.curve([[0,.047,.171,.024,0xf4a068],[0,.016,.157,.019,cream],[0,-.017,.087,.004,cream]],6);
        });
      }
      m.lathe([[-.126,0,0,c],[.133,.221,.213,c],[.208,.221,.217,0xff7244],
        [.221,.188,.181,pearl],[.209,.164,.161,0x872138],[-.026,0,0]],11,true);
      if(!b)for(let j=0;j<11;j++){
        const a=j*.571;
        spike(m,.164*Math.sin(a),.2,.164*Math.cos(a),.032,.112,cream,-.31*Math.cos(a),.31*Math.sin(a));
      }
    });
  },1,.784-.172*prep+.332*drive);
}

function sound(m,p) {
  const {c,k,drive,prep,beat,t,key}=p;
  const shark=key==='id_iron_magnet';
  const y=.462+.064*beat;
  m.group(0,y,.156*drive,Math.sin(t*3.3)*.157,()=>{
    joint(m,p,0,.182,.155,-.109,.185,b=>{
      const skin=contour(m,[[-.561,0,.019,.019],[-.461,.118,-.114,.126],
        [-.36,.186,-.171,.161],[-.256,.25,-.201,.211],[-.085,.303,-.263,.261],
        [.012,.321,-.271,.278],[.144,.306,-.258,.258],[.238,.289,-.201,.239],
        [.349,.253,-.161,shark?.117:.211],[.43,.172,-.092,shark?.076:.144],
        [.501,.083,-.044,.079],[.523,0,.038,.038]],c,{n:20,belly:k,bib:-.312});
      if(shark)for(const d of sides)for(let i=0;i<5;i++){
        const z=.279-.046*i;
        marking(m,skin,[[z,d*.84,.003],[z-.029,d*1.242,.013],
          [z-.034,d*1.63,.01],[z,d*2.006,.003]],dark);
      }
      if(shark) {
        if(!b)for(const d of sides)for(let i=0;i<3;i++){
          const z=.193-i*.139;
          m.group(d*.239,.161,z,d*1.374,()=>{
            m.block(0,0,0,.124,.139,.063,slate,.021);
            m.block(0,.026,.044,.094,.07,.051,0x283650,.012);
            bead(m,0,.012,.076,.023,brass);
          });
        }
        vane(m,[[[0,.203,-.298],[0,.211,.007]],[[0,.308,-.273],[0,.307,-.049]],
          [[0,.371,-.309],[0,.379,-.133]],[[0,.476,-.353],[0,.466,-.25]],
          [[0,.532,-.369],[0,.521,-.363]]],c,slate,{camber:.041,axis:[1,0,0]});
        if(!b){
          m.curve([[0,.206,.278,.012,brass],[0,.257,.107,.03,brass],[0,.273,-.063,.024,gold],
            [0,.256,-.243,.034,brass],[0,.208,-.38,.015,gold]],7);
          for(let j=-2;j<=2;j++)bead(m,0,.302-.018*j*j,-.042+.109*j,.021,j%2?cream:slate);
        }
        for(const d of sides)for(let i=-1;i<=1;i++){
          if(d>0&&b&&i===0)continue;
          const x=d*(.311-.05*i*i),z=.236*i;
          bolt(m,x,.011,z,d,b);
        }
      } else {

        if(!b)for(const d of sides){
          for(let j=0;j<3;j++){
            const z=.14-.127*j;
            leaf(m,.119*d,.231,z,d*(1.039+.169*j),.293,0x246339,.351,.331);
            leaf(m,.109*d,.248,z,d*(1.923-.251*j),.242,0x669836,.438,.274);
          }
          // A garland of sea grapes curves below the muzzle. The ends
          // stream back during the charge instead of crossing the eyes.
          m.curve([[.087*d,.257,.193,.019,0x396728],[.246*d,.107,.283,.025,0x4d8036],
            [.251*d,-.131,.263,.021,moss],[.144*d,-.241,.221,.017,0x91b531],
            [0,-.276,.195,.011,0x516826]],7);
          for(let j=0;j<6;j++){
            const a=.224+j*.269,x=.26*d*Math.cos(a),y=-.264*Math.sin(a),z=.293-.082*Math.sin(a);
            const w=.137+.041*Math.sin(j*2.633);
            vaneTip(m,[x,y,z],[x*1.113,y-.591*w,z+.039],[x*1.182+.019*beat,y-w,z-.023-.092*drive],
              [.049,.016*d,-.005],j%2?0x80a429:0x456a2f,0x274219);
            bead(m,x,y,z+.021,.022+(j%3)*.006,j%2?0xc1be39:0x91af34);
          }
        }
        if(!b)for(const d of sides)for(let i=0;i<4;i++){
          const z=-.262+.139*i;
          const tip=.221+.037*Math.sin(t*4+i)+.013*i;
          const at=vane(m,[
            [[d*.018,.216,z-.023],[d*.017,.216,z+.024]],
            [[d*.168,.235,z-.102],[d*.177,.247,z+.062]],
            [[d*.262,.189,z-.118],[d*.273,.195,z+.051]],
            [[d*.34,.091,z-.124],[d*.341,.081,z+.033]],
            [[d*.354,-.027,z-.151],[d*.352,-.031,z-.003]],
            [[d*.32,-.124,z-.207],[d*.337,-.147,z-.096]],
            [[d*.241,-tip,z-.262],[d*.242,-tip,z-.264]]
          ],i%2?0x4a9b43:0x89b947,0x356b33,{axis:[d,.36,0],camber:.022});
          if(!m.coarse)m.sweep([0,.166,.333,.5,.666,.833,1].map(u=>[...at(u,.47,.004),.007-.004*u,0xc3de57]),5);
        }
      }
    });
    for(const d of sides) {
      if(!shark){
        m.group(.25*d,-.069,.126,-d*.443,
          ()=>paddle(m,d,c,0x596579),1.347,.379+.186*beat+.25*drive,d*(.813-.34*drive+.198*prep+.146*beat));
        continue;
      }
      m.group(.249*d,-.071,.107,-.686*d,()=>{
        const far=.497;
        vane(m,[[[0,.018,-.153],[0,.003,.081]],[[.149*d,-.011,-.133],[.139*d,.017,.083]],
          [[.281*d,-.045,-.149],[.283*d,.013,.067]],[[d*(far-.056),-.079,-.143],[d*(far-.061),-.023,-.064]],
          [[d*far,-.081,-.132],[d*far,-.074,-.119]]],c,slate,{camber:.048,axis:[0,1,0]});
      },1,.046,d*(-.26-.354*drive+.057*beat));
    }
    const tail=b=>{
      const h=.33*Math.sin(t*4.3)+.542*drive;
      m.group(0,-.019,-.341,shark?h:0,()=>{
        m.sweep([[0,.016,0,.164,c],[0,.027,-.149,.121,c],[0,.031,-.268,.061,k]],8);
        if(!b)for(const d of sides) {
          if(shark){
            vaneTip(m,[0,.034,-.214],[0,.133*d,-.329],[0,d*(d>0?.35:.257),-.514],
              [0,.026,.096],c,slate,[1,0,0]);
          }else m.group(0,.039,-.243,0,()=>tailFin(m,d,.347,c,0x64758b,false),1.093,0,1.571);
        }
      },1,shark?0:h);
    };
    if(shark)tail(false);
    else joint(m,p,1,-.114,.03,-.624,.157,tail);
    m.group(0,0,.311,0,()=>{
      const bite=b=>{
        if(!shark){
          for(const d of sides){
            m.group(.069*d,-.076,.139,d*.094,()=>{
              contour(m,[[-.106,0,-.006,-.006],[-.036,.103,-.117,.106],[.032,.118,-.11,.101],
                [.081,.086,-.079,.081],[.124,0,-.013,-.013]],k,{n:14,belly:0x798ea0});
              for(let j=0;j<4;j++)m.sweep([[d*.056,.011*j,.082,.003,slate],
                [d*.104,.027*j-.047,.118,.004,cream],[d*.159,.044*j-.107,.112,.001,cream]],5);
            });
          }
          m.ellipsoid(0,-.143-.024*drive,.174,.105,.079,.097,k,14,7);
          m.ellipsoid(0,-.137-.023*drive,.207,.084,.057+.028*drive,.079,ink,12,6);
          m.ellipsoid(0,-.164-.041*drive,.267,.051,.024,.022,0xdc6059,10,6);
          for(const d of sides) bead(m,.048*d,.011,.243,.018,slate);
          if(!b)for(let i=-1;i<=1;i++){
            vaneTip(m,[.063,-.113,.243],[.078+i*.034,-.154,.266],[.111+i*.098,-.209+.036*i,.322],
              [.039,.007*i,-.006],i?moss:0x9cc451,0x296c45);
          }
        }else{
          const open=.038*prep+.012*beat;
          m.ellipsoid(0,-.093,.151,.234,.184,.123,dark,14,8);
          m.ellipsoid(0,.07,.171,.174,.056,.146,c,13,7);
          m.ellipsoid(0,-.232-open,.143,.217,.074,.151,k,14,8);
          for(const d of sides){
            m.curve([[d*.24,-.093,.054,.042,slate],[d*.206,.011,.117,.044,0xa7b7cc],
              [d*.129,.045,.267,.031,pearl],[0,.065,.309,.025,cream]],8);
            m.curve([[d*.221,-.127,.094,.041,slate],[d*.167,-.223-open,.214,.042,0x829bbf],
              [d*.078,-.259-open,.266,.03,pearl],[0,-.26-open,.271,.018,cream]],8);
            m.ellipsoid(d*.222,-.084,.102,.044,.056,.057,brass,9,6);
            bead(m,d*.236,-.077,.131,.031,gold);
          }
          if(!b)for(let j=-3;j<=3;j++)for(const d of sides){
            const z=.293-.013*j*j;
            spike(m,.06*j,d>0?.037-.006*j*j:-.201-open+.005*j*j,z,.034,j%2?.079:.064,cream,d>0?Math.PI:0);
          }
        }
      };
      visors(m,p,shark);
      joint(m,p,shark?1:2,0,-.007,.207,.128,bite);
      if(shark) joint(m,p,2,.071,-.087,.351,.16,b=>{
        if(b)return;
        m.group(.038,-.087,.354+.079*drive,.343-.242*drive,()=>{
          magnet(m,p);
        },1,-.076,.072);
      });
    });
  },1,(shark?0:-.283+.139*drive)-.079*prep+.137*drive);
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
    m.lathe([[-.079,.012,.012,c],[-.061,.149,.141,k],[.023,.187,.153,k,.021],
      [.132,.232,.215,k,.021],[.218,.203,.19,k,.016],[.28,.129,.121,k],[.327,0,0,k]],16,true);
    for(let j=-3;j<=3;j++)m.group(0,0,0,j*.328,()=>{
      const w=.089+.016*Math.cos(j*3);
      m.ellipsoid(0,.039,.281,w,.071,.063,0xf5b8dc,9,6);
      bead(m,0,.062,.341,.031,j%2?pearl:gold);
    });
    for(const d of sides){
      gaze(m,.103*d,.149,.211,.049,1.114,0x8e286c,.442);
      blush(m,.154*d,.089,.176,.045);
    }
    grin(m,0,.091,.237,.043,.71);
    joint(m,p,0,0,.431,-.174,.211,b=>{
      m.group(0,0,-.24,0,()=>{
        sculpture(m,p.key+'/crest/'+c+'/'+b,q=>crest(q,p,b));
      },1,.092-.214*prep+1.112*drive);
    });
    joint(m,p,1,-.214,.027,.254,.142,b=>{
      for(let i=-3;i<=3;i++){
        const a=i*.415;
        if(b&&i===-2) continue;
        m.group(0,0,0,a,()=>{
          fringe(m,c,i,b);
          if(!b&&drive>.17)bead(m,0,.123+.16*drive,.42+.337*drive,.046,cream);
        });
      }
    });
    joint(m,p,2,0,.414,.047,.108,b=>{
      if(b)return;
      arc(m,0,.414,.073,.093,gold);
      bead(m,0,.414,.082,.084,pulses?gleam:pearl);
      bead(m,-.018,.433,.148,.029,cream);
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
          if(b)return m.ellipsoid(.117*d,.024,0,.126,.119,.042,c,10,7);
          sculpture(m,p.key+'/wing/'+c+'/'+d,q=>wings(q,p,d));
        };
        if(d<0)joint(m,p,0,-.341,.181,-.048,.159,wing);else wing(false);
      },1,-.145,d*(.219+flap));
    }
    contour(m,[[-.119,0,.072,.072],[-.04,.19,-.01,.203],[.073,.229,-.103,.259],
      [.166,.197,-.073,.208],[.223,.141,-.044,.163],[.266,0,.054,.054]],pearl,{back:cream,n:16});
    for(const d of sides){
      for(let j=0;j<3;j++){
        m.curve([[.068*d,.189,.136,.031,cream],[.152*d,.23+j*.021,.083,.042,0xffda98],
          [.207*d,.304+j*.023,.044,.027,gold],[.204*d,.357,.037,.002,cream]],7);
      }
      m.curve([[.144*d,.016,.144,.041,pearl],[.194*d,-.013,.151,.052,cream],
        [.286*d,-.13,.119,.044,0xffbd61],[.327*d,-.159,.069,.004,gold]],8);
    }
    joint(m,p,1,-.12,.219,.157,.112,b=>{
      if(!b)for(const d of sides)plumes(m,d);
    });
    for(const d of sides){
      gaze(m,.103*d,.082,.239,.051,1.116,ink,.568);
      for(let i=0;i<3;i++)tuft(m,.117*d,-.014,.152,.489,d,pearl,cream,d*(-1.066-.446*i));
    }
    joint(m,p,2,0,-.146,.04,.173,b=>{
      m.lathe([[-.394,0,0,brass],[-.288,.126,.112,b?dark:gold,.021],
        [-.219,.158,.151,b?dark:0xff9c29,.038],[-.114,.179,.181,b?dark:0xffcf6b,.041],
        [-.039,.159,.142,brass,.03],[.033,0,0,cream]],12,true,true);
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
