import { rig, joint, bead, eyes, spike, shade, gem, rosette, blossom, loop, toe, badge, bell, flame,
  sides,dark,brass,red,slate,pearl,cream,gold,moss,pink,amethyst } from './forms.js';

// Both jaws pivot about the hinge. The copper chain extends from the
// jailer's collar. The gavial opens its lotus only during the attack tell.
function ambush(m,p) {
  const {key,c,k,step,prep,drive,beat}=p;
  const chain=key==='my_danga_jailer';
  const y=.281+.029*Math.abs(step)-.038*prep;
  for(const a of sides)for(const d of sides) {
    const turn=step*a*d;
    const x=d*.287,z=a*.229-.084+.106*turn,h=.078+Math.max(0,.114*turn);
    m.rod(d*.112,y,z,x,h,z,.089,c,7);
    toe(m,x,h,z+.037,.108,c);
  }
  m.group(0,y,.115*drive,0,()=>{
    joint(m,p,0,-.148,.163,-.139,.173,b=>{
      m.ellipsoid(0,0,-.113,.307,.216,.444,c,11,7);
      m.ellipsoid(0,-.064,.024,.26,.163,.336,k,9,6);
      for(const d of sides)for(let j=0;j<5;j++){
        if(d<0&&j===2&&b)continue;
        const z=-.053-.108*j;
        m.frustum(.097*d,.178-.004*j*j,z,.079,.046,.115,j%2?moss:c,6);
      }
      if(chain) {
        m.ellipsoid(0,.221,-.189,.238,.155,.22,slate,7,4);
        for(let i=-1;i<=1;i++)m.box(.104*i,.361,-.186,.076,.093,.131,slate);
        for(let i=-1;i<=1;i++) m.box(i*.082,.243,.012,.033,.132,.046,brass);
      } else rosette(m,0,.217,-.176,.371,moss,9,.127,.49);
    });
    m.curve([[0,0,-.31,.185,c],[-.13,-.051,-.494,.134,c],[-.259,-.076,-.62,.089,k],
      [-.469,-.026,-.444,.061,c],[-.474+.048*beat,.184,-.311,.029,c],[-.382+.114*beat,.22,-.302,.004,k]]);
    joint(m,p,2,chain?.29:0,chain?.137:.347,chain?.157:-.121,.136,b=>{
      if(chain) {
        for(let i=0;i<(b?3:9);i++) {
          const x=.193+i*.032,z=-.137+i*.063+drive*i*.066;
          m.group(x,.123-.202*Math.sin(i*.37),z,1.22,()=>loop(m,0,0,0,.067,.046,.014,i%2?gold:brass,8),1,0,i%2?1.47:0);
        }
        if(!b) gem(m,.456,.153,.399+drive*.52,.101,brass);
      } else if(!b) for(let j=-1;j<=1;j++) {
        m.group(.201*j,.31-.082*j*j,-.141-.061*j,0,()=>blossom(m,0,0,0,.119+.03*prep,pink),1,-.6-.35*prep);
      }
    });
    m.group(0,.107,.201+.109*drive,0,()=>{
      m.ellipsoid(0,0,0,.249,.198,.232,c,11,7);
      eyes(m,.129,.101,.165,.046,true);
      if(chain) {
        m.frustum(0,.204,-.035,.181,.146,.124,slate,8);
        m.frustum(0,.279,-.035,.162,.174,.044,brass,8);
        for(const d of sides) m.box(.111*d,.307,-.049,.062,.062,.062,slate);
      }
      const length=chain?.328:.53,width=chain?.183:.099;
      joint(m,p,1,0,-.056,.143+length*.735,.143,b=>{
        for(const s of sides) m.group(0,-.027,.119,0,()=>{
          m.ellipsoid(0,.053*s,.045+length*.463,width,.073,length*.591,s>0?c:k,9,6);
          m.ellipsoid(0,.01*s,.04+length*.5,width*.943,.031,length*.54,0xad3641,9,5);
          for(const d of sides) for(let j=0;j<5;j++) {
            if(b&&j%2!==0) continue;
            const x=(.881-j*j*.019)*width*d;
            spike(m,x,.024*s,.117+length*.193*(j+.164*s),.025,.059,cream,s<0?0:3.142);
          }
        },1,-s*(b?.112:.19+.276*prep-.149*drive));
      });
    },1,-.129+.172*drive);
  });
}

// Charge, gore and slam share a four-foot gait. Keep the special attack
// on the shell, fort, lamp, orchid mantle or furnace that telegraphs it.
function charge(m,p) {
  const {key,c,k,step,prep,drive,beat,t}=p;
  const bull=key==='my_bastion_bull',tapir=key==='my_endau_tapir';
  const rhino=key==='id_furnace_rhino',ore=key==='id_bauxite_guard',ant=key==='my_jonker_pangolin';
  const height=ore?.297:ant?.329:.432;
  const y=height+.036*Math.abs(step)-.057*prep;
  for(const s of sides)for(const d of sides) {
    const stride=s*d*step,foot=.091+.092*Math.max(0,stride);
    const x=(ore?.31:.219)*d,z=.263*s+.125*stride-.056;
    const hoof=b=>{
      m.rod(d*.211,y,.221*s-.066,x,foot,z,ore?.088:.107,c,8);
      if(ore||ant) toe(m,x,foot,z+.014,.111,c,b?dark:pearl);
      else {
        m.frustum(x,foot,z,.117,.116,.128,dark,8);
        m.frustum(x,foot+.074,z,.118,.114,.057,tapir||rhino?gold:k,8);
      }
    };
    if(d<0&&s>0&&tapir)joint(m,p,1,x,foot,z,.11,hoof);else hoof(false);
  }
  m.group(0,y,.14*drive,0,()=>{
    joint(m,p,0,.161,.163,-.151,.186,b=>{
      m.ellipsoid(0,0,-.071,.359,.285,.469,c,12,6);
      if(ore) {
        m.lathe([[.02,0,0,k],[.069,.43,.513,brass],[.123,.441,.522,k],[.31,.307,.328,red],[.386,0,0,red]],9);
      } else if(tapir) {
        m.ellipsoid(0,.021,-.134,.362,.29,.213,cream,11,6);
        for(const d of sides){
          m.ellipsoid(.312*d,.048,-.142,.099,.247,.246,k,10,6);
          if(!b||d<0)for(let j=-1;j<=1;j++) {
            m.group(.408*d,.043,-.144+.113*j,d*1.411,()=>badge(m,0,0,0,.061,gold,4));
          }
        }
      } else for(let j=-1;j<=1;j++)for(let n=0;n<4;n++){
        const x=.222*j,z=.113-.159*n,y=.234-.087*j*j-.018*n;
        if(b&&j===1&&n<3) continue;
        if(bull) m.block(x,y,z,.22,.16,.181,(n+j)%2?slate:0x898276,.016);
        else if(ant) m.group(x,y,z,0,()=>{
          m.ellipsoid(0,.013,.016,.151,.079,.19,brass,7,5);
          m.ellipsoid(0,.026,.013,.148,.079,.176,n%2?red:c,7,5);
        },1,.527,-.681*j);
        else {
          m.frustum(x,y,z,.177,.156,.161,0xd85120,6);
          m.frustum(x,y+.035,z,.184,.141,.132,slate,6);
        }
      }
    });
    const tip=ant?[-.427,.395,-.212]:bull?[0,.421,-.079]:[0,.369,-.094];
    joint(m,p,2,...tip,.179,b=>{
      if(ant) {
        m.curve([[0,.034,-.396,.134,c],[-.151,.013,-.57,.117,c],[-.286,.184,-.509,.091,red],
          [-.451,.487,-.396,.046,c],[-.432,.522,-.146,.029,brass]],8);
        if(!b) {
          m.group(-.427,.426,-.145,0,()=>{
            m.ellipsoid(0,0,0,.143,.127,.138,red,10,6);
            for(let j=-2;j<=2;j++) m.ellipsoid(0,j*.038,0,.148-.009*j*j,.019,.141-.009*j*j,j===0?cream:gold,9,4);
            m.frustum(0,-.177,0,.039,.012,.126,red,6);
          },1,-.393*drive,.164*beat);
        }
      } else if(bull) {
        m.block(0,.326,-.079,.482,.211,.322,slate);
        for(const d of sides)for(const q of sides) m.box(.196*d,.487,-.079+.131*q,.104,.154,.104,k);
        if(!b) bell(m,0,.317,.123,.094);
      } else if(tapir) {
        rosette(m,0,.274,-.11,.438,moss,7,.197);
        if(!b)for(let j=0;j<8;j++) {
          const a=j*.7854;
          m.group(.261*Math.sin(a),.316+.03*beat,-.119+.251*Math.cos(a),a,()=>{
            blossom(m,0,0,0,.11+.019*prep,j%2?0xcb50c3:amethyst);
          },1,-.767);
        }
      } else if(ore) {
        for(let j=-2;j<=2;j++) for(let i=0;i<(b?1:2);i++) {
          const h=.297-.016*j*j+.139*prep;
          m.group(.132*j,.276-.024*j*j,-.253+.329*i,0,()=>{
            m.frustum(0,.119,0,.111,.103,h,j%2?0xb82045:red,5);
            m.frustum(0,h+.041,0,.107,0,.167,j%2?red:pink,5);
          },1,-.426,-j*.309);
        }
      } else {
        m.frustum(0,.364,-.097,.206,.163,.246,dark,8);
        m.frustum(0,.484,-.097,.194,.19,.073,brass,8);
        if(!b)for(let i=-1;i<=1;i++) flame(m,.097*i,.483,-.107,.194+.138*prep-.047*i*i,0xff592a,t+i);
      }
    });
    m.group(0,ore||ant?.036:.093,.336+drive*.113,0,()=>{
      const r=ant?.214:.262;
      m.ellipsoid(0,0,0,r,r*.917,r,c,11,6);
      for(const d of sides) {
        if(!ore&&!ant) {
          m.ellipsoid(.212*d,.151,-.073,.088,.099,.051,c,7,4);
          bead(m,.214*d,.167,-.046,.051,tapir?pearl:0xa6563b);
        }
        if(bull) m.group(.181*d,.116,.072,0,()=>m.box(0,0,0,.149,.193,.117,slate),1,0,d*.356);
      }
      eyes(m,ant?.084:.128,.038,ant?.183:.219,.043,true);
      const snout=b=>{
        if(bull) {
          for(const d of sides) {
            m.curve([[d*.154,0,.032,.081,brass],[d*.279,.026,.119,.071,pearl],
              [d*.413,.096,.167,.042,cream],[d*(b?.421:.492),b?.129:.242,.16,.004,cream]],8);
          }
          loop(m,0,-.146,.339,.047,.055,.012,gold,9);
        }
        if(tapir) {
          m.curve([[0,-.033,.17,.113,c],[0,-.063,.269,.09,c],[0,-.168,.376,.068,c],
            [0,-.222,.411,.061,0x8f6377]],9);
          return;
        }
        if(ore) {
          m.ellipsoid(0,-.079,.205,.164,.086,.144,0x6c1e32,8,5);
          m.ellipsoid(0,-.135-.069*drive,.222,.181,.063,.111,k,8,5);
          if(!b)for(let j=-1;j<=1;j++) spike(m,.073*j,-.099,.328,.038,.073,pearl,-.137);
        } else {
          m.ellipsoid(0,-.072,.201,.143,.119,ant?.223:.158,ant?0xffba89:shade(c,1.26),8,5);
          if(ant) {
            bead(m,0,-.073,.414,.042,dark);
            if(!b)for(const d of sides) toe(m,.186*d,-.156,.182+.161*drive,.062,k);
          } else for(const d of sides)bead(m,.06*d,-.072,.341,.022,dark);
        }
        if(rhino) {
          spike(m,0,-.033,.329,.099,b?.102:.371,b?brass:0xff9428,.619);
          if(!b) spike(m,0,.121,.225,.064,.15,pearl,.313);
        }
      };
      if(!tapir)joint(m,p,1,bull?.307:0,bull||rhino?.094:-.089,bull?.153:.322,.124,snout);
      else snout(false);
    },1,prep*.256-drive*.097);
  },1,.096*prep-.061*drive);
}

export const outpostsBosses={
  my_danga_jailer:rig(ambush,1.113,1.031,0x578341,0xb4c679),
  id_swamp_gavial:rig(ambush,1.162,.989,0x579843,0xb7d26b),
  my_jonker_pangolin:rig(charge,1.171,1.096,0xb72e39,0xf09541),
  my_bastion_bull:rig(charge,1.256,1.169,0x483441,0xa69f88),
  my_endau_tapir:rig(charge,1.142,1.112,0x47324a,0x743580),
  id_furnace_rhino:rig(charge,1.138,1.203,0x4c3845,0xfa7532),
  id_bauxite_guard:rig(charge,1.172,1.106,0xb33634,0xf7743b),
};
