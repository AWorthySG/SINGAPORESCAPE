import {shroud,hellPlate} from './wraiths.js';
import {collar,sailorTrim,navalTails,seals,spiritCurls,gauntlet} from './courtTrim.js';
import {lairAspect,hunger} from './apparitions.js';
import {relics} from './oldTales.js';
import {sheet as fabric,piping} from '../../preview-3d/modelling.js';
import {surface,finish} from '../../preview-3d/surfaces.js';
import {closedHand} from '../../preview-3d/models/hands.js';
import {scroll} from './brush.js';
import {joint,bead,loop,gem,shade,sides,slate,red,gold,brass,pearl,cream,wood,ice,gleam,leaf,pink} from './forms.js';
import {gaze,blush,coronet,frown,ink,sculpture,tau} from './finish.js';
import {crag} from '../creatures/masonry.js';
import {veil,faceShape,impTorso,impFoot,ram} from './afterlife.js';

const navy=0x263253, lilac=0xb863db;
export function smile(m,x,y,z,r,d,c=ink){
  m.curve([[x-.967*d*r,y-r*.328,z+r*.092,r*.112,c],[x-.651*d*r,y+r*.239,z+r*.12,r*.241,c],
    [x+.091*d*r,y+.524*r,z,r*.247,c],[x+.756*d*r,y+.167*r,z-.129*r,r*.181,c],
    [x+.97*d*r,y-r*.312,z-.286*r,r*.066,c]],7);
}
export function grin(m,x,y,z,r,wide,fang=false){
  const h=r*wide;
  m.group(x,y,z,0,()=>{
    m.ellipsoid(0,0,0,r,h,r*.226,ink,13,8);
    if(wide>.419)m.ellipsoid(0,-h*.416,r*.192,r*.694,h*.492,r*.109,0xff708e,10,6);
    if(fang)for(const d of sides)m.frustum(.639*d*r,-.043*h,.259*r,.002,.191*r,r*.533,cream,7);
  });
}
function anchor(m){
  loop(m,0,.027,.001,.011,.011,.004,gold,10);
  m.rod(0,.018,0,0,-.031,0,.005,gold,5);
  m.rod(-.021,.006,0,.021,.006,0,.004,gold,6);
  for(const d of sides)m.curve([[0,-.032,0,.004,gold],[.031*d,-.019,0,.006,gold],[d*.036,-.006,0,.002,gold]],5);
}
function uniform(m,chip){
  m.lathe([[-.127,.314,.293,navy],[-.1,.319,.291,navy],[-.071,.31,.279,0x334579],
    [.061,.281,.277,navy],[.084,.327,.304,pearl],[.114,.309,.299,cream],[.127,.283,.261,navy]],15);
  for(const d of sides){
    for(let i=0;i<2;i++)bead(m,.098*d,-.059+.072*i,.271,.019,gold);
    m.rod(0,.063,.314,.234*d,.139,.174,.015,cream,7);
    m.rod(0,.082,.31,.211*d,.156,.191,.019,navy,7);
  }
  collar(m,chip);
  if(!chip)m.group(-.019,.508,0,0,()=>{
    sailorTrim(m);
    m.lathe([[-.048,.199,.199,navy],[-.011,.222,.221,pearl],[.039,.252,.25,cream],[.069,.251,.251,pearl],
      [.092,.194,.192,cream],[.101,0,0]],17,true);
    m.ellipsoid(0,-.031,.173,.157,.027,.106,navy,13,6);
  },1,.049,.218);
}
function sheet(m,p,s,chip){
  const {c,k}=p;
  if(s.sailor)m.group(0,-.057,0,0,()=>uniform(m,chip));
  if(s.hungry){
    if(!chip)for(const d of sides){
      scroll(m,.264*d,-.069,.082,d,.593,0x8cce69,0xc3e695,.42*d);
      m.curve([[.018*d,.246,.264,.007,gold],[.107*d,.268,.231,.013,0xffeb8a],[.15*d,.296,.186,.003,gleam]],6);
    }
    if(!chip)seals(m);
    if(!chip)m.group(.029,.438,0,0,()=>coronet(m,.164,red),1,.14,-.197);
    m.group(0,-.013,0,0,()=>{
      m.lathe([[-.049,.292,.275,brass],[-.036,.293,.291,gold],
        [.041,.286,.282,0xffd25e],[.052,.278,.261,brass]],16,true,true);
      for(let i=-1;i<=1;i++)m.group(0,0,0,.31*i,()=>{
        m.block(0,0,.288,.073,.076,.014,red,.004);
        m.box(0,0,.298,.049,.051,.013,0xffdc65);
      });
    },1,0,.41);
  }
}
function royalMantle(m,s){
  const cape=s.shade?0xc82773:0x951933;
  const edge=s.shade?0xff7ba7:gold;
  const n=m.coarse?22:48;
  // A flared, open cloak. The curved binding is sampled from the very
  // same folds as the velvet, including on the inside of the hem.
  const at=(u,v,offset=0)=>{
    const slit=.03+1.274*(1-(1-v)**4);
    const a=slit+(tau-2*slit)*u;
    const z=Math.cos(a),wave=Math.cos(a*10+1.75*v);
    const width=.29+.173*v+.049*Math.sin(Math.PI*v)+offset;
    const drop=.429-.106*Math.max(0,z);
    const r=width+(.009+.018*v)*wave;
    return [r*Math.sin(a),.116-v*drop-.055*Math.max(0,z)-.015*v*wave,
      (r*.817+.052)*z-.154*v+.015];
  };
  surface(m,finish.cloth,()=>{
    fabric(m,at,n,13,(u,v)=>shade(cape,.866+.183*Math.cos(17*Math.PI*u+v*4.16)-.047*v),true);
    if(!m.coarse)fabric(m,(u,v)=>at(u,v,-.011),n,13,shade(cape,.527));
    for(const u of [0,1]){
      piping(m,t=>at(u,t),18,.016,edge,6);
      if(!m.coarse)piping(m,t=>at(u?.987:.013,t,.006),18,.006,cream,5);
    }
    piping(m,t=>at(t,1),n,.013,edge,6);
    if(!m.coarse)piping(m,t=>at(t,.942,.006),n,.006,edge,5);
    // Padded collar surrounds the clasp and remains above both wrists.
    const shoulder=d=>[[0,.057,.294,.032,edge],[d*.139,.065,.292,.054,cape],
      [d*.28,.092,.173,.077,cape],[d*.307,.114,.018,.063,cape],
      [d*.24,.117,-.124,.053,cape],[d*.131,.112,-.211,.062,cape]];
    m.curve([...shoulder(-1),[0,.107,-.233,.062,cape],...shoulder(1).reverse()],10);
  });
  surface(m,finish.metal,()=>{
    for(const d of sides){
      const chain=t=>[d*(.034+.23*t),.043-.071*Math.sin(Math.PI*t)+.022*t,
        .331-.093*t*t+.008*Math.sin(Math.PI*t)];
      piping(m,chain,12,.009,gold,6);
      if(!m.coarse)for(let i=1;i<8;i++)bead(m,...chain(i/8),.013,i%2?gleam:brass);
    }
    // Follow the back fold with a sunburst or a pair of swept
    // wings. A single line of the motif survives the ordinary LOD.
    const motif=(X,Y,r,colour)=>{
      fabric(m,(t,u)=>at(X(t),Y(t)+r*(u-.5),.014),m.coarse?5:9,1,colour,true);
    };
    for(const d of sides){
      if(s.shade){
        for(let i=0;i<(m.coarse?1:3);i++)
          motif(t=>.5+d*t*(.146-i*.029),t=>.472+.05*i-.196*t*t+.028*Math.sin(t*5),.027,i===1?cream:edge);
      }else{
        for(let i=0;i<(m.coarse?1:4);i++){
          const a=i*.86+.335;
          motif(t=>.5+d*(.013+.058*t)*Math.sin(a),t=>.438+(.054+.196*t)*Math.cos(a),.026,i%2?gold:0xed852e);
        }
      }
    }
    fabric(m,(t,u)=>at(.5+.037*(t-u),.413+.123*(t+u-1),.02),4,3,gleam,true);
    if(!m.coarse)for(let i=0;i<9;i++){
      const u=(i+.5)/9;
      // Embroider a scalloped edge on the Sovereign and tongues of flame
      // on the Demon Lord. Both stay on the flared fabric as it lifts.
      if(s.shade){
        fabric(m,(t,q)=>at(u+(t-.5)/9,
          .805-.083*Math.sin(Math.PI*t)+.012*q,.009),9,1,0xf8a8cf,true);
        fabric(m,(t,q)=>at(u+.009*(t-q),.751+.052*(t+q-1),.013),
          2,2,gleam,true);
      }else{
        const length=i%2?.161:.208;
        fabric(m,(t,q)=>at(u+.009*Math.sin(7.4*q)+(t-.5)*.043*Math.sin(Math.PI*q**.71),
          .885-length*q,.009),4,9,(t,q)=>q>.67||t>.66?gold:t>.27?0xf55a2c:brass,true);
      }
      const diamond=(t,q)=>at(u+.013*(t-q),.883+.042*(t+q-1),.012);
      fabric(m,diamond,2,2,i%2?brass:gold,true);
    }
  });
}
function ramHorns(m){
  // Growth rings taper along one continuous curl on each side.
  surface(m,finish.horn,()=>{
    const n=m.coarse?11:27;
    for(const d of sides){
      const path=[];
      for(let j=0;j<=n;j++){
        const t=j/n,a=-1.686+2.63*t;
        const x=.195+.183*Math.cos(a)+.008*Math.sin(5*t);
        const y=.426+.147*Math.sin(a);
        const band=Math.cos(13*Math.PI*t);
        const r=(.096+.024*Math.sin(4.119*t))*(1-t**1.91)*(.972+.06*band);
        const tone=t>.87?cream:t>.724?0xef955e:shade(0x87263d,.875+.331*band+.211*t);
        path.push([d*x,y,-.023+.074*t*t,Math.max(.001,r),tone]);
      }
      m.sweep(path,m.coarse?7:12,true);
    }
  });
}
function bully(m,p,s,chip){
  const {c,k}=p;
  impTorso(m,p,s);
  if(s.earth)return ram(m,p,chip);
  m.frustum(0,-.137,0,.291,.269,.131,k,13);
  for(let i=-3;i<=3;i++)m.group(0,0,0,i*.251,()=>bead(m,0,-.028+.011*i*i,.265,.036,gold));
  gem(m,0,-.052,.301,.084,gold);
  if(!chip)m.group(.026,.366,0,0,()=>{
    m.frustum(0,.051,0,.19,.171,.153,0x352549,13);
    m.frustum(0,-.026,0,.199,.201,.03,gold,13);
  },1,0,.209);
}
function visage(m,p,s,chip){
  const {c}=p;
  if(s.shade||s.demon)surface(m,finish.skin,()=>faceShape(m,p,s));
  else faceShape(m,p,s);
  const z=s.shroud?.166:s.toy?.222:.226, open=s.shade||s.sailor;
  if(s.demon)m.group(0,.402,-.006,0,()=>coronet(m,.159,red));
  if(s.shade||s.demon){
    // Raised temples taper to the ears. Echo the central stone below
    // the diadem, keeping the existing eye and mouth animations clear.
    for(const d of sides){
      m.curve([[.093*d,.342,.163,.004,p.k],[.161*d,.308,.164,.018,shade(c,1.183)],
        [.209*d,.26,.139,.021,c],[.267*d,.263,.051,.009,p.k]],6);
      m.curve([[.197*d,.168,.136,.003,p.k],[.229*d,.149,.113,.021,c],
        [.286*d,.176,.078,.024,shade(c,1.164)],[.333*d,.239,.002,.001,p.k]],7);
    }
    if(s.shade){
      m.curve([[-.077,.353,.142,.003,pearl],[0,.327,.188,.011,gleam],
        [.077,.353,.142,.003,pearl]],6);
      gem(m,0,.318,.197,.036,lilac);
    }
  }
  if(s.earth) {
    grin(m,0,.067,.222,.102,.474,true);
    m.ellipsoid(0,.117,.197,.153,.077,.081,0xe06338,12,7);
    for(const d of sides)m.ellipsoid(.043*d,.123,.268,.019,.024,.011,ink,8,5);
  }
  for(const d of sides){
    if(open||s.hungry||s.shroud) {
      smile(m,d*.113,.231,z,.051,d,chip?slate:ink);
      if(!open&&!chip)m.rod(d*.046,.288,z-.004,d*.152,.336,z-.059,.015,ink,6);
    }else gaze(m,d*.117,.211,z,.041,1,ink,.401);
    if(s.shade){
      m.curve([[.059*d,.293,.222,.003,ink],[.106*d,.321,.192,.011,ink],[.158*d,.313,.178,.003,ink]],6);
    }
    if(!s.earth)blush(m,d*.173,.166,z-.039,.046);
  }
  if(open)grin(m,0,.157,z+.015,.069,.757);
  else if(s.demon||s.toy)grin(m,0,.146,z+.031,.086,.351,true);
  else if(s.hungry&&!p.form?.lair)frown(m,0,.16,z+.013,.043);
}
// Three flexed fingers and an opposing thumb. Carry the whole palm in
// the wrist frame, so a broken claw cannot leave a second fist behind.
function impHand(m,d,c,demon,chip){
  surface(m,finish.skin,()=>{
    const warm=shade(c,1.118);
    m.lathe([[-.076,0,0,c,.028],[-.062,.069,.054,c,.018],
      [-.027,.096,.077,c,.008],[.025,.097,.085,warm],
      [.059,.084,.078,c,-.013],[.086,.071,.059,c,-.023],
      [.107,0,0,c,-.032]],14,true,true);
    m.curve([[-.049*d,.036,.014,.042,c],[-.089*d,.015,.042,.041,c],
      [-.092*d,-.013,.069,.029,warm],[-.073*d,-.027,.083,.012,warm],
      [-.067*d,-.026,.084,.001,c]],8);
    for(let j=-1;j<=1;j++){
      const x=j*.055*d,r=j===0?.036:.031,z=.053-.012*j*j;
      const end=demon&&!chip?-.084:-.064;
      m.curve([[.81*x,.013,z-.008,r,c],[x,-.029,z+.021,r+.003,warm],
        [1.053*x,end+.009,z+.018,r,c],[x,end-.009,z+.005,.026,c],
        [x,end-.017,z-.02,.005,c]],9);
      if(demon&&!chip)surface(m,finish.horn,()=>m.curve([
        [x,end+.019,z+.038,.017,0xe59752],[x,end+.002,z+.043,.022,0xffdb7a],
        [x,end-.026,z+.036,.013,cream],[.95*x,end-.043,z+.008,.001,cream]],7));
    }
    if(!chip)gauntlet(m,d,!demon);
  });
}

export function phantom(m,p) {
  const {key,c,drive,prep,beat,step}=p;
  const s={shroud:key==='hantu_tinggi',demon:key==='demon_lord',hungry:key==='hungry_ghost_king',
    sailor:key==='changi_phantom',shade:key==='shadow_sovereign',toy:key==='toyol_kingpin',earth:key==='jembalang_lord'};
  const float=s.shroud||s.sailor||s.hungry;
  const h=float?(s.shroud?(p.form?.lair?.659:.682):s.hungry?.456:.51)+.047*beat:.381+.042*Math.abs(step)+.012*beat;
  if(!float)for(const d of sides){
    const y=.086+.085*Math.max(d*step,0),z=.126+.083*d*step;
    if(s.shade||s.demon)surface(m,finish.skin,()=>impFoot(m,p,s,d,y,z));
    else impFoot(m,p,s,d,y,z);
  }
  // Loose coins stay with the pile at his feet through the lunge.
  if(s.toy)for(const d of sides)for(let i=0;i<3;i++){
    const x=d*(.226+.062*i),z=.213-i*.084;
    for(let j=0;j<2+i*2;j++){
      m.frustum(x,.023+j*.022,z,.051,.055,.021,j%2?gold:brass,10);
    }
  }
  if(s.toy&&!p.arm)for(let i=0;i<8;i++){
    const a=i*tau/8,r=.281+.037*Math.cos(3*a);
    for(let n=0;n<(i%3===0?2:1);n++){
      m.frustum(r*Math.sin(a)+.012*n,.018+.021*n,(r+.027)*Math.cos(a),.048,.048,.022,gold,9);
    }
  }
  m.group(0,h-.059*prep,.174*drive,.211*step,()=>{
    joint(m,p,0,-.237,s.shroud?-.087:.022,0,.137,chip=>{
      if(float){
        veil(m,p,s,chip);
        if(!chip&&s.sailor)navalTails(m,p);
        if(!chip&&(s.sailor||s.hungry))spiritCurls(m,p,s);
      }
      sculpture(m,key+'/drape/'+c+'/'+chip,q=>{
        if(float)sheet(q,p,s,chip);
        else if(s.shade||s.demon){
          surface(q,finish.skin,()=>impTorso(q,p,s));
          if(s.demon)ramHorns(q);
        }
        else bully(q,p,s,chip);
      });
      if(!chip&&(s.shade||s.demon)){
        if(!p.form?.lair)for(const d of sides){
          if(s.shade)shroud(m,p,d);
          else m.group(0,.037*prep,.071*drive,0,()=>sculpture(m,'demon/guard/'+d,q=>hellPlate(q,d)));
        }
        const lift=.185*drive+.053*prep+.038*beat+.062*Math.abs(step);
        m.group(0,.091,0,0,()=>m.group(0,-.091,0,0,()=>
          sculpture(m,key+'/velvet',q=>royalMantle(q,s))),1,lift,.049*step);
      }
    });
    if(p.form?.lair)lairAspect(m,p,s);
    if(!s.demon)relics(m,p);
    const expression=chip=>m.group(0,s.shroud||s.toy||s.earth?0:s.sailor?.011:s.hungry?.023:.044,s.shroud?.044:s.earth?.077:s.hungry?.044:.038,0,()=>
      sculpture(m,key+'/face/'+c+'/'+chip,q=>visage(q,p,s,chip)));
    if(s.hungry&&p.form?.lair)hunger(m,p,p.spent);
    if(s.hungry||s.shroud)joint(m,p,2,0,.192,.172,.091,expression);
    else{
      expression(false);
      const x=s.toy?.283:0,y=s.shade?.431:s.toy?-.092:s.sailor?.416:.021;
      const z=s.toy?-.176:s.shade?0:s.sailor?.249:.342;
      joint(m,p,2,x,y,z,.104,chip=>{
        if(s.toy){
          m.group(x,y,z,0,()=>m.lathe([[-.154,0,0,brass],[-.116,.157,.149,wood],
            [-.052,.192,.179,wood],[.036,.169,.164,wood],[.103,.114,.106,wood],
            [.133,.067,.064,brass],[.146,0,0,wood]],14,true,true));
          m.frustum(x,y+.143,z,.078,.052,.057,brass,9);
          if(!chip)for(let i=-1;i<=1;i++)bead(m,x+.039*i,y+.187,z,.028,gold);
        }
        if(chip)return;
        if(s.shade)m.group(0,.447,0,0,()=>{
          coronet(m,.164,pink,0xf9d77a,0xaa414e,5);
          for(const d of sides){
            m.curve([[d*.112,.043,.037,.024,brass],[d*.182,.087,.002,.022,gold],
              [d*.24,.168,-.037,.013,gleam],[d*.206,.234,-.078,.003,gold]],6);
            m.curve([[d*.136,.008,.027,.033,0x8a294c],[d*.204,.042,-.034,.039,0x953785],
              [d*.271,.093,-.06,.016,lilac],[d*.304,.149,-.093,.002,pink]],8);
          }
        });
        if(s.sailor)m.group(-.017,.466,.248,0,()=>anchor(m),1.296);
        if(s.earth)gem(m,0,-.034,.264,.079,red);
        if(s.demon)gem(m,0,.046,.326,.079,gold);
      });
    }
    if(s.shade)gem(m,0,.041,.32,.079,gold);
    for(const d of sides){
      const reach=d<0?drive:drive*.786,wide=s.shroud?(p.form?.lair?.481:.314):s.sailor&&!p.form?.lair?.389:s.shade?.313:s.demon?.363:.341;
      const x=d*(wide-.127*reach+.056*prep);
      const y=(s.shade||s.demon?-.132:s.shroud?p.form?.lair?-.231:.076:.003)+.097*prep+.05*reach+.029*d*beat;
      const z=(s.shade||s.demon?.219:s.earth?.225:.123)+(s.shroud?.48:.36)*reach;
      const hand=chip=>{
        const arm=()=>m.curve([[.216*d,.067,0,.081,c],[x,.011,.016,.085,s.sailor?navy:c],
          [x,y,z,.067,s.sailor?pearl:c]],8);
        if(s.shade||s.demon){
          surface(m,finish.skin,()=>m.curve([[.213*d,.062,0,.074,c],
            [.283*d,.046,.034,.089,c],[x+.029*d,y+.107+.049*reach,.092+.199*reach,.077,c],
            [x,y+.048,z-.065,.082,c],[x,y,z,.062,c]],10));
          m.group(x,y,z,d*(-.328+.156*reach),()=>sculpture(m,
            key+'/wrist/'+d+'/'+c+'/'+chip,q=>impHand(q,d,c,s.demon,chip)),
            chip?.87:1,-.773-.327*reach,-d*(.143+.086*prep));
          return;
        }
        if(s.shroud&&!p.form?.lair){
          const turn=x+.114*d,k=p.k;
          const curve=[[.159*d,.106,.003,.066,k],[.243*d,.132,.019,.084,c],
            [x+.072*d,y+.021,.069+.107*reach,.073,c],
            [turn,y-.064,.105+.238*reach,.054,c],[x+.057*d,y-.116,z-.056,.069,c],
            [x-.014*d,y-.093,z,.079,c],[x-.016*d,y-.017,z+.016,.063,c],
            [x+.031*d,y+.004,z+.03,.036,k],[x+.047*d,y-.047,z+.046,.007,c]];
          m.curve(curve,9);
          if(!chip){
            m.curve(curve.slice(2).map(([a,b,v,r],i)=>[a,b,v+r*.942,i===6?.001:.011,i<4?0xd8c7f2:0xb19aca]),6);
            return;
          }
        }else if(s.hungry||s.sailor){
          const c0=s.sailor?navy:shade(c,.83),c1=s.sailor?0x435590:c;
          m.curve([[d*.166,.009,-.072,.051,c0],[d*.26,.033,-.034,.097,c1],
            [d*(.359+.029*prep),-.044+.037*prep,.017+.132*reach,.079,c0],
            [x,y-.019,z-.076,.08,c1],[x,y,z,.056,c]],8);
        }else arm();
        const radius=s.earth?.145:.09;
        if(s.sailor){
          m.rod(x,y,z-.087,x,y,z-.013,.105,navy,10);
          m.rod(x,y,z-.044,x,y,z-.019,.108,pearl,10);
        }
        if(!chip&&!s.earth){
          m.group(x,y,z,-.344*d,()=>closedHand(m,d,c,shade(c,1.153),false,s.shroud),.94,.228,-d*.459);
          return;
        }
        if(s.earth)crag(m,x,y,z,radius,radius,radius,c,d*.482);
        else m.group(x,y,z,-.344*d,()=>closedHand(m,d,c,shade(c,1.16),false,false),1,.132,-d*.421);
        if(s.earth&&!chip){
          for(let j=-1;j<=1;j++)crag(m,x+.036*d+.081*j,y+.014*j,z+.102,.061,.099,.068,
            j?0xaa5827:0xdd7b18,d*.214);
          m.sweep([[x-.085,y+.058,z+.114,.009,gold],[x+.004,y+.007,z+.148,.016,0xff7812],
            [x+.077,y+.039,z+.132,.009,gold],[x+.119,y-.009,z+.079,.004,gold]],6);
          m.sweep([[x,y,z+.148,.011,0xff7821],[x-.023,y-.107,z+.097,.006,gold]],6);
          for(let i=-1;i<=1;i++){
            const u=x+i*radius*.449;
            m.curve([[u,y,z+.033,.031,c],[u,y-.013,z+.071,.027,c],
              [u,y-.057,z+.096,.003,cream]],6);
          }
        }
      };
      if(d<0)joint(m,p,1,x,y,z,.103,hand);else hand(false);
    }
  },1,.21*drive-.112*prep,.076*step);
}
