import {prison,lotus,bloom,battlements,barding,muzzle,coat,festival} from './heritage.js';
import {gaze,ink,sculpture,pad} from './finish.js';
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
    pad(m,x,h,z+.033,.098,c,pearl);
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
      if(!b)for(const d of sides){
        for(let i=0;i<5;i++){
          const z=.097-i*.122;
          m.group(.267*d,.041,z,d*1.459,()=>{
            m.frustum(0,.011,0,.087,.067,.099,chain?0x803e2b:0x658f27,6);
            if(chain){
              m.block(0,.021,.064,.136,.084,.051,0x733c2e,.017);
              bead(m,0,.033,.091,.024,gold);
            }else m.ellipsoid(0,.064,.069,.084,.077,.038,i%2?0x91b532:moss,9,5);
          });
        }
      }
      sculpture(m,key+'/scales/'+c+'/'+b,q=>chain?prison(q,p,b):lotus(q,p,b));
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
        bloom(m,.243*j,.254-.04*j*j,-.172-.113*j,pink,.133+.017*prep,prep,1);
      }
    });
    m.group(0,.107,.201+.109*drive,0,()=>{
      m.ellipsoid(0,0,0,.249,.198,.232,c,11,7);
      for(const d of sides){
        m.ellipsoid(.133*d,.116,.119,.083,.079,.081,c,10,7);
        gaze(m,.133*d,.119,.195,.041,1.31,ink,.46);
      }
      if(chain)prison(m,p,p.arm,true);
      const length=chain?.344:.572,width=chain?.186:.082;
      joint(m,p,1,0,-.056,.143+length*.735,.143,b=>{
        for(const s of sides) m.group(0,-.027,.119,0,()=>{
          m.ellipsoid(0,.053*s,.045+length*.463,width,.073,length*.591,s>0?c:k,9,6);
          m.ellipsoid(0,.01*s,.04+length*.5,width*.943,.031,length*.54,0xad3641,9,5);
          if(s>0)for(const d of sides){
            m.ellipsoid(.34*width*d,.108,length*.956,.274*width,.056,.064,c,10,6);
            bead(m,.317*d*width,.14,length+.014,.017,ink);
          }
          for(const d of sides) for(let j=0;j<(chain?5:8);j++) {
            if(b&&j%2!==0) continue;
            const x=(.909-j*j*(chain?.019:.0078))*width*d;
            spike(m,x,.024*s,.097+length*(chain?.193:.117)*(j+.164*s),chain?.026:.017,chain?.06:.045,cream,s<0?0:3.142);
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
  const s={ore,ant,rhino,tapir,bull};
  const height=ore?.297:ant?.314:.411;
  const y=height+.036*Math.abs(step)-.057*prep;
  for(const s of sides)for(const d of sides) {
    const stride=s*d*step,foot=.091+.092*Math.max(0,stride);
    const x=(ore?.31:.219)*d,z=.263*s+.125*stride-.056;
    const hoof=b=>{
      m.rod(d*.211,y,.221*s-.066,x,foot,z,ore?.088:.107,c,8);
      if(ore||ant) {
        pad(m,x,foot,z+.014,.116,c,pearl,b);
        if(ore) for(let i=-1;i<=1;i++)m.ellipsoid(x+.049*i,foot+.09,z+.088,.049,.069,.061,i%2?k:0x7a2426,7,5);
      }
      else {
        m.ellipsoid(x,foot+.087,z,.123,.128,.129,c,11,7);
        m.frustum(x,foot,z,.117,.116,.128,dark,8);
        for(let i=-1;i<=1;i++){
          m.ellipsoid(x+i*.057,foot-.023,z+.081,.043,.049,.058,tapir?0xa37976:0x6b515b,9,6);
        }
        if(rhino||bull)for(let j=0;j<2;j++){
          const h=foot+.124+j*.071;
          m.frustum(x,h,z,.132,.127,.057,rhino?slate:0x998374,9);
          m.frustum(x,h-.036,z,.134,.134,.021,rhino?k:0x603d36,9);
        }
        m.frustum(x,foot+.074,z,.118,.114,.057,tapir||rhino?gold:k,8);
      }
    };
    if(d<0&&s>0&&tapir)joint(m,p,1,x,foot,z,.11,hoof);else hoof(false);
  }
  m.group(0,y,.14*drive,0,()=>{
    joint(m,p,0,.161,.163,-.151,.186,b=>{
      m.ellipsoid(0,0,-.071,.359,.285,.469,c,14,8);
      if(!b)for(const d of sides)for(let j=-1;j<=2;j++) {
        const z=-.105-j*.127;
        if(ant) {
          m.group(d*.268,.106,z,d*1.211,()=>{
            for(let i=-1;i<=1;i++){
              m.group(0,.087*i,-.049*i*i,0,()=>{
                m.ellipsoid(0,0,0,.114,.111,.093,0x7f2932,9,6);
                m.ellipsoid(.011,.013,.011,.107,.101,.096,(j+i)%2?0xbe3026:0xd44521,9,6);
                if(!m.coarse)m.rod(-.046,-.043,.091,.044,-.043,.092,.008,0xfd8a59,5);
              },1,-.068,.231*d);
            }
          },1,-.537,0);
        }else if(rhino||ore||bull) {
          const y=.104-j*j*.013;
          const cover=rhino?0x402d3c:ore?0x72272f:0x635451;
          m.group(d*(ore?.391:.327),y,z,d*1.517,()=>{
            m.block(0,0,0,.151,.214,.087,cover,.02);
            m.curve([[-.074,.086,.041,.013,brass],[.002,.126,.042,.015,gold],[.073,.086,.041,.011,brass]],6);
            bead(m,0,.033,.059,.024,rhino?0xff7413:gold);
            if(rhino)m.frustum(0,.158,.025,.081,.003,.137,slate,7);
          });
        }
      }
      sculpture(m,key+'/barding/'+c+'/'+b,q=>barding(q,p,s,b));
      if(ore) {
        m.lathe([[.02,0,0,k],[.069,.43,.513,brass],[.11,.452,.532,gold],[.123,.441,.522,k],[.31,.307,.328,0x951928],[.386,0,0,red]],13);
        if(!b)for(let i=0;i<10;i++)m.group(0,0,-.039,i*.628,()=>{
          m.ellipsoid(0,.194,.391,.126,.079,.086,i%2?brass:0x722438,7,4);
        });
      } else if(tapir) {
        m.ellipsoid(0,.009,-.217,.37,.292,.26,cream,14,8);
        for(const d of sides){
          m.ellipsoid(.302*d,.07,-.082,.074,.19,.149,k,13,8);
          if(!b)for(let j=0;j<4;j++){
            const z=-.353+.127*j;
            m.group(.356*d,.074+.042*j,z,d*1.19,()=>{
              blossom(m,0,0,0,.108,j%2?0xcd62d7:amethyst,gold,5);
              bead(m,0,0,.044,.024,cream);
            });
          }
          if(!b||d<0)for(let j=-1;j<=1;j++) {
            m.group(.369*d,.08,-.072+.084*j,d*1.411,()=>badge(m,0,0,0,.061,gold,4));
          }
        }
      } else sculpture(m,key+'/plates/'+c+'/'+b,q=>coat(q,p,s,b));
    });
    const tip=ant?[-.427,.395,-.212]:bull?[0,.421,-.079]:[0,.369,-.094];
    joint(m,p,2,...tip,.179,b=>{
      if(ant) {
        m.curve([[0,.034,-.396,.134,c],[-.151,.013,-.57,.117,c],[-.286,.184,-.509,.091,red],
          [-.451,.487,-.396,.046,c],[-.432,.522,-.146,.029,brass]],8);
        if(!b) {
          m.group(-.427,.426,-.145,0,()=>{
            festival(m,p);
          },1,-.393*drive,.164*beat);
        }
      } else if(bull) {
        sculpture(m,key+'/fort/'+b,q=>battlements(q,b));
        if(!b){
          bell(m,0,.271,.164,.071);
          for(let j=-2;j<=2;j++){
            m.rod(j*.041,.211,.186,j*.041,.411,.186,.011,dark,5);
          }
          m.curve([[-.136,.224,.181,.018,brass],[-.116,.382,.184,.021,brass],
            [0,.452,.187,.026,brass],[.116,.382,.184,.021,brass],[.136,.224,.181,.018,brass]],7);
        }
      } else if(tapir) {
        rosette(m,0,.206,-.107,.414,moss,9,.107);
        if(!b)for(let j=0;j<8;j++) {
          const a=j*.7854;
          m.group(.232*Math.sin(a),.312+.017*beat,-.117+.227*Math.cos(a),a,()=>{
            blossom(m,0,0,0,.132,j%2?0xcb50c3:amethyst,pink,6);
            blossom(m,0,0,.052,.065,pink,gold,5);
          },1,-.727);
        }
      } else if(ore) {
        for(let j=-2;j<=2;j++) for(let i=0;i<(b?1:2);i++) {
          const h=.299-.032*j*j+.072*prep-.013*i;
          m.group(.132*j,.238-.023*j*j,-.274+.324*i,0,()=>{
            m.sweep([[0,0,0,.041,brass],[0,h*.2,0,.112,0x7a1731],[0,h*.766,0,.129,0xb61942],
              [0,h,0,.093,j%2?0xc32243:red],[0,h+.109,0,.002,pink]],5);
            m.rod(0,h*.738,.119,0,h,.091,.009,0xff7b91,5);
            
          },1,-.426,-j*.309);
        }
      } else {
        m.frustum(0,.364,-.097,.206,.163,.246,dark,8);
        m.frustum(0,.484,-.097,.194,.19,.073,brass,8);
        if(!b)for(let i=-1;i<=1;i++) flame(m,.097*i,.483,-.107,.194+.138*prep-.047*i*i,0xff592a,t+i);
      }
    });
    m.group(0,ore||ant?.036:.093,.336+drive*.113,0,()=>{
      const r=ant?.223:.262;
      if(ant)for(let j=-1;j<=1;j++)m.group(.101*j,.162,.052,0,()=>{
        m.ellipsoid(0,0,0,.109,.07,.119,j===0?0xda5231:0xbf2a39,9,6);
      },1,.338,-.519*j);
      m.ellipsoid(0,0,0,r,r*.917,r,c,11,6);
      for(const d of sides) {
        if(!ore&&!ant) {
          m.ellipsoid(.212*d,.151,-.073,.088,.099,.051,c,7,4);
          bead(m,.214*d,.167,-.046,.051,tapir?pearl:0xa6563b);
        }
        
      }
      muzzle(m,p,s);
      const snout=b=>{
        if(bull) {
          for(const d of sides) {
            m.curve([[d*.154,.047,.032,.081,brass],[d*.279,.103,.12,.081,0xc59c7b],
              [d*.413,.139,.137,.052,pearl],[d*(b?.421:.492),b?.129:.242,.16,.004,cream]],8);
          }
          loop(m,0,-.146,.339,.047,.055,.012,gold,9);
        }
        if(tapir) {
          m.curve([[0,-.033,.17,.113,c],[0,-.063,.269,.09,c],[0,-.168,.376,.068,c],
            [0,-.122,.446,.061,0x8f6377]],9);
          return;
        }
        if(ore) {
          m.ellipsoid(0,-.079,.205,.164,.086,.144,0x6c1e32,8,5);
          m.ellipsoid(0,-.135-.069*drive,.222,.181,.063,.111,k,8,5);
          if(!b)for(let j=-1;j<=1;j++) spike(m,.073*j,-.099,.328,.038,.073,pearl,-.137);
        } else {
          m.ellipsoid(0,-.072,.201,.143,.119,ant?.223:.158,ant?0xffbc97:bull?0xffb572:shade(c,1.26),12,7);
          if(ant) {
            bead(m,0,-.073,.414,.042,dark);
            if(!b)for(const d of sides) toe(m,.186*d,-.156,.182+.161*drive,.062,k);
          } else for(const d of sides)bead(m,.06*d,-.072,.341,.022,dark);
        }
        if(rhino) {
          m.group(0,-.013,.334,0,()=>{
            if(b)return spike(m,0,0,0,.096,.116,brass);
            m.sweep([[0,-.011,0,.104,brass],[0,.046,0,.112,0xec4f19],[0,.147,0,.084,0xff8021],
              [0,.232,.01,.061,gold],[0,.333,-.018,.026,cream],[0,.381,-.076,.002,cream]],10);
          },1,.694);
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
