import {scaleMail,lanternTail,standards,geode,carmineJaw,proboscis,orchidTrain,kiln} from './caravan.js';
import {prison,lotus,bloom,battlements,barding,muzzle,coat,festival} from './heritage.js';
import {barrel,weightLeg,brow} from '../creatures/heavy.js';
import {haunch} from '../creatures/detail.js';
import {contour,plate} from '../creatures/contour.js';
import {scaledHead} from '../creatures/saurian.js';
import {talonLeg} from '../creatures/hide.js';
import {sculpture,pad} from './finish.js';
import { rig, joint, bead, spike, shade, gem, rosette, blossom, loop, badge, bell, flame,
  sides,dark,brass,red,slate,pearl,cream,gold,moss,pink,amethyst } from './forms.js';

// Lower jaws turn beneath the maxilla. The copper chain extends from the
// jailer's collar. The gavial opens its lotus only during the attack tell.
function ambush(m,p) {
  const {key,c,k,step,prep,drive,beat}=p;
  const chain=key==='my_danga_jailer';
  const y=.281+.029*Math.abs(step)-.038*prep;
  for(const a of sides)for(const d of sides) {
    const turn=step*a*d;
    const x=d*.287,z=a*.229-.084+.106*turn,h=.078+Math.max(0,.114*turn);
    talonLeg(m,d,a>0,x,h,z,y,c,pearl);
  }
  m.group(0,y,.115*drive,0,()=>{
    joint(m,p,0,-.148,.163,-.139,.173,b=>{
      const skin=contour(m,[[-.596,0,-.019,-.019],[-.513,.167,-.106,.116],
        [-.376,.261,-.17,.194,.17],[-.259,.302,-.173,.216,.17],
        [-.118,.317,-.194,.209,.214],[.021,.296,-.181,.189,.217],
        [.15,.24,-.143,.146],[.249,.142,-.077,.134],[.321,0,.014,.014]],
        c,{n:19,belly:k,bib:-.467});
      for(const d of sides)for(let j=0;j<7;j++){
        if(d<0&&j===2&&b)continue;
        for(let i=0;i<3;i++){
          const a=(.294+.483*i)*d;
          plate(m,skin,.134-.098*j-.017*(i%2),a,.091,.346,
            j%2?moss:shade(c,1.208),i===0?.068:.031);
        }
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
      if(!b&&chain)for(const d of sides){
        const x=d*.196;
        m.rod(x,.211,-.212,x,.486,-.212,.021,brass,8);
        m.sweep([[x,.427,-.212,.069,0x67302d],[x,.536,-.212,.044,gold],[x,.611,-.212,.003,pearl]],6);
        if(d>0)for(let j=0;j<5;j++)m.group(x*.462*j-.182,.516-.11*Math.sin(j*.785),-.212,0,
          ()=>loop(m,0,0,0,.067,.031,.01,j%2?gold:brass,9),1,j%2?.56:0);
      }
      sculpture(m,key+'/scales/'+c+'/'+b,q=>chain?prison(q,p,b):lotus(q,p,b));
    });
    if(!chain){
      const tail=[[0,0,-.31,.17,c],[.117,-.051,-.516,.151,c],
        [.389,-.091,-.731,.121,k],[.549,-.084,-.576,.083,c],
        [.633+.067*beat,-.029,-.302,.061,c],[.604+.061*beat,.107,-.131,.042,k],
        [.534+.079*beat,.296,-.121,.016,c]];
      m.curve(tail,10);
      for(let i=1;i<6;i++){
        const [x,h,z,r]=tail[i];
        m.sweep([[x,h,z,.73*r,c],[x+.046,h+.856*r,z,.49*r,moss],
          [x+.069,h+1.852*r,z-.041,.002,pearl]],6);
      }
    }else m.curve([[0,0,-.31,.185,c],[-.13,-.051,-.494,.134,c],[-.259,-.076,-.62,.089,k],
      [-.469,-.026,-.444,.061,c],[-.474+.048*beat,.184,-.311,.029,c],[-.382+.114*beat,.22,-.302,.004,k]]);
    joint(m,p,2,chain?.29:0,chain?.137:.347,chain?.157:-.121,.136,b=>{
      if(chain) {
        const n=7+Math.round(drive*5);
        const end=.412+drive*.538;
        for(let i=0;i<=(b?3:n);i++) {
          const u=i/n,x=.215+.241*u,z=-.114+(.114+end)*u;
          const sag=.181*(1-.69*drive)*Math.sin(u*Math.PI);
          m.group(x,.125-sag,z,-1.57+Math.atan2(.241,end+.114),
            ()=>loop(m,0,0,0,.067,.039,.012,i%2?gold:brass,11),
            1,i%2?1.571:0,0);
        }
        if(!b)gem(m,.456,.125,end,.104,brass);
      } else if(!b) for(let j=-1;j<=1;j++) {
        const y=.423-.179*j*j+.051*beat;
        m.curve([[.174*j,.193,-.236,.018,moss],[.271*j,.253,-.198,.018,moss],
          [.243*j,y,-.172-.113*j,.009,moss]],6);
        bloom(m,.243*j,y,-.172-.113*j,pink,(j?.139:.215)+.017*prep,prep,1);
      }
    });
    m.group(0,.107,.201+.109*drive,0,()=>{
      if(chain)prison(m,p,p.arm,true);
      joint(m,p,1,0,-.046,chain?.412:.575,.139,b=>{
        m.group(0,.029,.059,0,()=>{
          const gape=b?.119:.24+.877*prep+.159*beat-.134*drive;
          scaledHead(m,chain?'jailer':'gavial',c,shade(c,1.247),k,Math.max(.043,gape),{broken:b});
          if(!chain)for(const d of sides)m.sweep([[d*.017,.009,.443,.017,c],
            [d*.032,.043,.461,.026,c],[d*.022,.058,.466,.012,dark]],7,true);
        },1.453);
      });
    },1,-.091+.172*drive);
  });
}

// Charge, gore and slam share a four-foot gait. Keep the special attack
// on the shell, fort, lamp, orchid mantle or furnace that telegraphs it.
function charge(m,p) {
  const {key,c,k,step,prep,drive,beat,t}=p;
  const bull=key==='my_bastion_bull',tapir=key==='my_endau_tapir';
  const rhino=key==='id_furnace_rhino',ore=key==='id_bauxite_guard',ant=key==='my_jonker_pangolin';
  const s={ore,ant,rhino,tapir,bull};
  const height=ore?.297:ant?.284:tapir?.439:bull?.403:.411;
  const y=height+.036*Math.abs(step)-.057*prep;
  for(const axis of sides)for(const d of sides) {
    const stride=axis*d*step,foot=.091+.092*Math.max(0,stride);
    const span=ore?.329:ant?.173:bull?.274:rhino?.231:.201;
    const x=span*d,z=(ore?.293:bull?.317:tapir?.241:.264)*axis+.125*stride-.056;
    const hoof=b=>{
      if(ore||ant) {
        haunch(m,d*.182,y,.221*axis-.066,x,foot,z,ore?.094:.101,c,axis>0,d,true);
        pad(m,x,foot,z+.014,.116,c,pearl,b);
        if(ore) for(let i=-1;i<=1;i++)m.ellipsoid(x+.049*i,foot+.09,z+.088,.049,.069,.061,i%2?k:0x7a2426,7,5);
      }
      else {
        weightLeg(m,p,s,d,axis>0,x,foot,z,y);
        if(rhino||bull)for(let j=0;j<2;j++){
          const h=foot+.124+j*.071;
          m.frustum(x,h,z,.132,.127,.057,rhino?slate:0x998374,9);
          m.frustum(x,h-.036,z,.134,.134,.021,rhino?k:0x603d36,9);
        }
        m.frustum(x,foot+.074,z,.118,.114,.057,tapir||rhino?gold:k,8);
      }
    };
    if(d<0&&axis>0&&tapir)joint(m,p,1,x,foot,z,.11,hoof);else hoof(false);
  }
  m.group(0,y,.14*drive,0,()=>{
    joint(m,p,0,.161,.163,-.151,.186,b=>{
      const skin=barrel(m,p,s);
      if(!b)for(const d of sides)for(let j=-1;j<=2;j++) {
        const z=-.105-j*.127;
        if(rhino||ore||bull) {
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
      }else sculpture(m,key+'/plates/'+c+'/'+b,q=>{
        if(ant)scaleMail(q,skin,b);
        else coat(q,s,b);
      });
    });
    const tip=ant?[-.532-.096*p.drive+.045*p.step,.339+.041*p.beat+.063*p.prep-.085*p.drive,-.014+.181*p.drive]:bull?[0,.421,-.079]:[0,.369,-.094];
    joint(m,p,2,...tip,.179,b=>{
      if(ant) {
        lanternTail(m,p,b,()=>festival(m,p));
      } else if(bull) {
        sculpture(m,key+'/fort/'+b,q=>{
          q.group(0,-.057,-.013,0,()=>battlements(q,b),1.246);
          if(!b)standards(q);
        });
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
        if(!b)sculpture(m,'endau/orchids',orchidTrain);
        if(!b)for(let j=0;j<8;j++) {
          const a=j*.7854;
          m.group(.232*Math.sin(a),.312+.017*beat,-.117+.227*Math.cos(a),a,()=>{
            blossom(m,0,0,0,.132,j%2?0xcb50c3:amethyst,pink,6);
            blossom(m,0,0,.052,.065,pink,gold,5);
          },1,-.727);
        }
      } else if(ore) {
        m.group(0,.062*prep,0,0,()=>sculpture(m,'bauxite/'+b,q=>geode(q,b)),1,.093*prep);
      } else {
        sculpture(m,'furnace/'+b,q=>kiln(q,b));
        if(!b)for(let i=-1;i<=1;i++)flame(m,.073*i,.553,-.205,.194+.138*prep-.047*i*i,0xff592a,t+i);
      }
    });
    const lead=ore?.455:ant?.411:tapir?.371:.336;
    m.group(0,ore?.108:ant?.056:.093,lead+drive*.113,tapir?.106*beat:0,()=>{
      if(ant)for(let j=-1;j<=1;j++)m.group(.101*j,.162,.052,0,()=>{
        m.sweep([[0,-.023,.047,.098,0x852132],[0,.013,-.004,.106,0xdc4c34],
          [0,.057,-.066,.069,0xea6d40],[0,.093,-.131,.002,0xff9860]],7);
      },1,.338,-.519*j);
      brow(m,p,s);
      muzzle(m,p,s);
      const snout=b=>{
        if(bull) {
          for(const d of sides) {
            m.curve([[d*.154,.047,.032,.081,brass],[d*.279,.103,.12,.081,0xc59c7b],
              [d*.413,.139,.137,.052,pearl],[d*(b?.421:.492),b?.129:.242,.16,.004,cream]],8);
          }
          loop(m,0,-.146,.339,.047,.055,.012,gold,9);
        }
        if(tapir)return proboscis(m,p);
        if(ore)return carmineJaw(m,p,b);
        {
          const tone=ant?0xffbc97:bull?0xffb572:shade(c,1.26),len=ant?.42:.363;
          contour(m,[[.062,0,-.082,-.082],[.114,.142,-.152,.019],[.172,.153,-.169,.036],
            [.222,.141,-.179,.049],[len-.061,ant?.083:.154,-.156,.008],
            [len-.02,ant?.059:.096,-.128,-.023],[len,0,-.071,-.071]],
            tone,{n:16,belly:shade(tone,.731),bib:-.713});
          if(ant) {
            bead(m,0,-.073,.414,.042,dark);
            if(!b)m.curve([[0,-.112,.387,.009,red],[.017,-.133,.44,.011,0xdb5272],
              [.03,-.142,.461+.132*drive,.006,pink],[.021,-.121,.47+.168*drive,.001,pink]],5);
          } else for(const d of sides)bead(m,.06*d,-.072,.341,.022,dark);
        }
        if(rhino) {
          m.group(0,-.013,.334,0,()=>{
            if(b)return spike(m,0,0,0,.096,.116,brass);
            m.sweep([[0,-.011,0,.104,brass],[0,.046,0,.112,0xec4f19],[0,.147,0,.084,0xff8021],
              [0,.232,.01,.061,gold],[0,.333,-.018,.026,cream],[0,.381,-.076,.002,cream]],10);
          },1,.461);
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
