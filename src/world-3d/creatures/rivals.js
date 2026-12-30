import {blade,cowl,flintlock,sling} from '../forms/trailKit.js';
import {mantle,hat,hoodSeam,swag,grip} from '../forms/highway.js';
import {buckler,crest,visor} from '../forms/shieldwork.js';
import {toyol} from '../forms/toyols.js';
import {mossCover,cobble,boulderFist,fists} from '../forms/pebbles.js';
import {overburden} from '../forms/strata.js';
import {uniform,helm} from '../forms/uniforms.js';
import {fittings} from '../forms/hands.js';
// The wandering band, not the town guard. Their gear is attached to the
// striking hand so a flintlock, a dagger and a polearm have different reach.
import {deathMask} from './bone.js';
import {mischief,browLocks} from './fiends.js';
import {contour} from './contour.js';
import {crag} from './masonry.js';
import {closedHand} from '../../preview-3d/models/hands.js';
import {cheek,shade,smile,lock,dark,rose,pearl,gold,sides} from './shapes.js';
import {pinions,coals,ember} from '../forms/imps.js';
import {bead,badge} from '../../preview-3d/models/figure.js';
import {leaf} from '../field/details.js';

const wine=0x982734,red=0xdd3941,brass=0xc4782d,leather=0x73402d,cloth=0xa9602d;
const ink=0x2b2038,bone=0xecd0a4;
function weapon(m,key,hit,scale){
  if(key==='outlaw'){
    flintlock(m);
    if(hit>.746)m.rod(0,.078,.357,0,.078,.426,.013,0xffce62,6);
    if(hit>.746)badge(m,0,.079,.426,.103*(hit-.746)*4,0xffec8e,5);
    return;
  }
  const spear=key==='goblin',fork=key==='imp',tall=spear||fork;
  const length=tall?.478:.354;
  // Grip a longer fork closer to the butt so that the prongs extend
  // past the claws without the heel cutting through the path.
  m.rod(0,fork?-.309/scale:tall?-.373:-.131,0,0,tall?.336:.137,0,.031,fork?wine:leather,8);
  if(fork) {
    m.curve([[-.148,.466,0,.023,wine],[-.12,.293,0,.023,red],[0,.274,0,.033,red],
      [.125,.301,0,.022,red],[.148,.466,0,.023,wine]],8);
    for(let i=-1;i<=1;i++){
      m.rod(.146*i,.339,0,.146*i,.482,0,.02,wine,6);
      const y=.524-.046*i*i;
      m.frustum(.146*i,y,0,.056,0,.144,0xe84434,6);
    }
  }else{
    const h=spear?.298:.115;
    if(!spear)m.rod(-.097,h,.005,.097,h,.005,.029,brass,7);
    m.frustum(0,h,0,.053,.035,.083,gold,8);
    blade(m,h,length,key==='bandit',spear);
  }
}
function head(m,p,c){
  const {key}=p,bandit=key==='bandit',outlaw=key==='outlaw',skeleton=key==='skeleton';
  if(skeleton){
    deathMask(m,p,bone,0x68dae0,.108+p.hit*.463);
    helm(m,p);
    return visor(m,p);
  }
  if(bandit&&p.form?.rank>1){
    const {stage,mane,rays}=p.form;
    const fox=stage==='wild';
    if(stage!=='feral')for(const d of sides){
      if(fox)m.curve([[.139*d,.116,-.016,.092,leather],[.187*d,.231,-.104,.077,cloth],
        [.264*d,.389,-.096,.011,leather]],8);
      else for(let i=0;i<rays;i++)lock(m,.194*d,.137-.049*i,.098,.154*d,.132*mane-.027*i,-.097,
        .054,stage==='elder'?bone:leather,cloth);
    }
  }
  if(bandit){
    m.lathe([[-.268,0,0,leather],[-.222,.214,.223,cloth],
      [-.094,.319,.272,cloth],[.044,.308,.246,cloth,-.023],
      [.193,.246,.201,cloth,-.059,0,-.031],[.274,.161,.169,leather,-.079,0,-.094],
      [.317,.073,.098,cloth,-.11,0,-.18],[.33,0,0,cloth,-.131,0,-.238]],16,true,true);
    hoodSeam(m,p);
    cowl(m);
    m.ellipsoid(0,-.012,.169,.246,.228,.117,0xf8ad57,14,7);
    m.ellipsoid(0,-.012,.189,.221,.208,.124,0xffefca,14,8);
    for(const d of sides){
      const a=d*.096;
      m.curve([[a-.041,-.031,.299,.013,ink],[a,.006,.311,.016],[a+.041,-.031,.301,.012]],7);
      cheek(m,d*.144,-.056,.279,.045);
    }
    smile(m,0,-.099,.304,.051,.021);
    badge(m,0,.097,.299,.042,brass);
    return;
  }
  const imp=key==='imp';
  if(outlaw){
    contour(m,[[-.281,0,0,0],[-.187,.197,-.146,.171],[-.041,.243,-.203,.231],
      [.127,.219,-.187,.209],[.233,.153,-.128,.073],[.273,0,-.011,-.011]],
      c,{n:16,belly:pearl});
    for(const d of sides){
      const x=.106*d;
      m.curve([[x-.046,0,.236,.013,dark],[x,.043,.251,.017],[x+.046,0,.237,.012]],6);
      for(let i=0;i<3;i++){
        m.curve([[d*.143,.106,.105-.066*i,.059,ink],[d*.223,.067,.116-.077*i,.076,0x412036],
          [d*(.266+.012*i),-.044,.071-.083*i,.065,0x36213a],
          [d*.258,-.104-.037*i,.045-.136*i,.033,0x4b2943],
          [d*(.283+.026*i),-.137-.021*i,-.034-.166*i,.002,ink]],7);
      }
    }
    for(let i=-3;i<=3;i++){
      const z=-.183+.01*i*i;
      lock(m,.054*i,.096,z,.023*i,-.315+.006*i*i,-.116-.058*p.hit,.075,ink,i%2?0x49314b:0x422844);
    }
    hat(m,p);
    m.lathe([[-.223,.064,.091,wine,.017],[-.169,.173,.219,wine,.064],
      [-.083,.237,.264,wine,.009],[-.041,.237,.247,red,.018],[-.029,.141,.206,wine,.012]],14,true,true);
    m.curve([[-.22,-.031,.123,.017,red],[0,-.071,.269,.021],[.223,-.039,.118,.016]],8);
  }else{
    mischief(m,p,c,imp);
    if(!imp){
      const rank=p.form?.rank;
      browLocks(m,ink,0x824625,rank===1?2:3,rank===4?.136:.064);
      crest(m,p);
    }
  }
}

function mossStone(m,p){
  const {hit,t,step}=p;
  const granite=0x625b6c,clay=0xa48a70;
  const {stage}=p.form||{};
  const height=stage==='young'?.306:stage==='elder'?.341:stage==='celestial'?.518:stage==='dire'?.489:.41;
  const y=height+.028*Math.abs(step)-hit*.061;
  m.group(0,y,0,0,()=>overburden(m,p));
  for(const d of sides){
    const {hand,foot,scale}=fists(p,d);
    const z=d*.156*step+foot,b=.078+.096*Math.max(0,d*step);
    m.rod(d*.161,y,0,d*.183,b,z,.116,granite,8);
    cobble(m,d*.183,b+.007,z+.048,.143,.101,.163,clay,d);
    if(!m.coarse)for(let j=-1;j<=1;j++)cobble(m,d*.183+.071*j,b-.011,z+.161,.051,.056,.069,granite,j);
    const punch=d===-1?hit:0;
    const elbow=[hand[0]*.583+d*.18,y+.051+(hand[1]-.239)*.456,.057];
    m.sweep([[d*.251,y+.188,.015,.156,granite],[...elbow,.156*scale,clay],[...hand,.111*scale]],7);
    boulderFist(m,d,hand,granite,clay,punch,scale);
    crag(m,d*.353,y+.201,.039,.203,.179,.197,clay,.476*d);
    if(!m.coarse)for(let j=0;j<3;j++)crag(m,d*(.249+.076*j),y+.247,.176-.014*j,
      .056,.067,.053,granite,.302*j);
    mossCover(m,.359*d,y+.349,.056,d===1?.973:.836);
  }
  m.lathe([[y-.216,.17,.111,granite],[y-.138,.244,.192],[y+.109,.347,.249,clay],[y+.216,.211,.163],[y+.24,0,0]],8);
  for(const d of sides){
    cobble(m,d*.134,y+.071,.139,.163,.108,.112,granite,d);
    crag(m,.106*d,y-.064,.121,.105,.089,.101,clay,-.471*d);
  }
  m.group(0,y+.419+.015*Math.sin(4*t),.063+.157*hit,0,()=>{
    crag(m,0,0,-.017,.274,.207,.221,granite,.128);
    crag(m,0,-.131,.109,.224,.104,.151,clay,-.069);
    m.curve([[-.132,-.119,.204,.008,dark],[-.051,-.092,.252,.016,dark],[.081,-.093,.252,.017,dark],[.148,-.121,.19,.006,dark]],6);
    for(const d of sides) {
      m.group(d*.108,.018,.204,d*.394,()=>{
        m.ellipsoid(0,0,0,.098,.062,.042,0x351f29,9,5);
        m.ellipsoid(0,.005,.029,.076,.039,.032,0xff8c1b,8,5);
        m.ellipsoid(-.008*d,.001,.053,.019,.032,.013,0xffed84,7,4);
      },1,0,.302*d);
      m.group(d*.124,.086,.197,-d*.231,()=>crag(m,0,0,0,.127,.051,.073,clay,.167*d),1,0,d*.403);
    }
    crag(m,0,-.034,.208,.076,.073,.082,granite,-.281);
    crag(m,-.066,-.169,.202,.084,.053,.061,granite,.309);
    mossCover(m,-.046,.183,-.054,.986,true);
    if(!m.coarse){
      crag(m,.144,.176,.039,.067,.056,.071,clay,.274);
      crag(m,.128,.112,.108,.053,.047,.07,granite,.034);
    }
  },1,-.176+.318*hit);
}

export function brute(m,p){
  const {step,hit,key,t}=p;
  if(key==='stone_golem')return mossStone(m,p);
  if(key==='toyol')return toyol(m,p);
  const skel=key==='skeleton',imp=key==='imp',guard=key==='goblin';
  const outlaw=key==='outlaw',bandit=key==='bandit',gripPose=grip(p);
  const skin=p.art==='wildform_goblin'?0xf97d23:outlaw?pearl:bandit?0xffd88e:imp?0xcc3830:skel?bone:0x88bb36;
  const dress=outlaw?0x453042:bandit?0x9e562b:imp?skin:leather;
  const y=(imp?.406:skel?.522:guard?.451:.448)+.038*Math.abs(step)+.016*Math.sin(t*4)-.031*hit;
  for(const d of sides){
    const z=d*step*.14+.048+d*(.038+(gripPose?.step??0));
    const h=.079+Math.max(0,d*step*.105);
    if(!skel)m.sweep([[.089*d,y-.033,0,.081,skin],[(guard?.179:.144)*d,.234+.026*d*step,z+(guard?.084:.039),.061],
      [.151*d,h,z,.056]],7);
    else{
      const knee=.234+.026*d*step,end=shade(bone,.774);
      m.sweep([[.086*d,y-.055,.016,.051,end],[.122*d,y-.118,.024,.044,bone],
        [.134*d,y-.184,z*.779,.027,bone],[.147*d,knee+.036,z+.026,.039,end],
        [.144*d,knee,z+.039,.04,bone],[.138*d,knee-.047,z+.02,.026,end],[.151*d,h,z,.032,bone]],7,true);
      m.sweep([[.144*d,.234+.026*d*step,z+.039,.037,bone],[.186*d,.182,z+.044,.019,bone],
        [.157*d,h,z+.022,.028,bone]],6);
      bead(m,.144*d,.234+.026*d*step,z+.04,.049,bone);
    }
    const barefoot=skel||imp||guard;
    m.group(.15*d,h,z,.246*d,()=>{
      if(skel)bead(m,0,.016,.018,.041,bone);
      const boot=barefoot?skin:leather;
      contour(m,[[-.093,0,0,0],[-.062,.057,-.052,.061],
        [.013,.082,-.064,.093],[.081,.096,-.064,.042],[.147,.077,-.049,.027],
        [.191,0,-.028,-.028]],boot,{n:10,belly:barefoot?shade(boot,.841):ink});
      if(guard){
        for(let i=-1;i<=1;i++){
          const x=i*d,l=.246-.023*(i+1);
          m.sweep([[x*.038,-.006,.058,.032,skin],[x*.047,-.014,.116,.036,skin],
            [x*.053,-.033,l-.04,.031,shade(skin,1.279)],
            [x*.056,-.048,l,.011,shade(skin,.639)]],6,true);
          if(!m.coarse)m.sweep([[x*.053,-.019,l-.051,.017,0xbc9e55],
            [x*.056,-.024,l-.014,.011,0xfedca4],[x*.056,-.033,l+.003,.002,pearl]],6,true);
        }
        m.frustum(0,.083,.01,.07,.079,.049,leather,8);
        m.frustum(0,.103,.011,.081,.08,.017,brass,8);
      }else if(barefoot)for(let i=-1;i<=1;i++)m.sweep([[i*.041,-.007,.079,.027,skin],
        [i*.053,-.026,.146,.026,skin],[i*.061,-.031,.201-i*i*.027,.021,imp?bone:skin],
        [i*.064,-.059,.222-i*i*.025,imp?.001:.011,bone]],6,true);
      else m.lathe([[.006,.069,.074,dark],[.078,.087,.068,leather],
        [.112,.102,.086,dark],[.132,.101,.085,brass],[.141,.074,.066,leather]],11,true,true);
      if(outlaw){
        m.rod(0,.044,-.06,0,.054,-.116,.012,brass,6);
        m.group(.024*d,.051,-.116,1.571,()=>badge(m,0,0,0,.044,gold,6));
        m.block(.088*d,.093,.019,.021,.046,.048,brass,.007);
      }
    });
  }
  m.group(0,y,.071*hit,gripPose?.turn??0,()=>{
    if(imp)pinions(m,p);
    else uniform(m,p,dress);
    if(p.art==='wildform_goblin') {
      for(let i=0;i<7;i++)leaf(m,0,.572,0,i*.897,.417,0x6b9424,.083,.354);
      bead(m,0,.624,0,.081,0x7dbd43);
    }
    if(skel){
      m.curve([[0,-.139,0,.04,bone],[0,-.031,-.037,.031,bone],
        [0,.154,-.048,.037,bone],[0,.24,.047,.042,bone]],7);
      for(let j=0;j<6;j++)m.frustum(0,-.104+j*.053,-.031,.053,.046,.026,bone,7);
      for(const d of sides)m.curve([[0,.143,.091,.019,bone],[d*.082,.161,.042,.024,bone],
        [d*.179,.128,.011,.036,bone]],6);
      for(let j=-1;j<=1;j++)m.curve([[-.161,.093*j+.072,.029,.027,bone],
        [-.127,.077*j+.057,.131,.029],[0,.069*j+.053,.156,.027],[.136,.077*j+.067,.128,.03],
        [.161,.093*j+.072,.029,.027]],7);
      for(let j=-1;j<=1;j++)for(const d of sides){
        m.curve([[0,.092*j+.077,-.047,.023,bone],[.096*d,.099*j+.085,-.074,.022,bone],
          [.161*d,.093*j+.072,.029,.027,bone]],6);
      }
      const joint=shade(bone,.681);
      m.lathe([[-.049,0,0,joint,.158],[-.007,.021,.017,bone,.154],
        [.097,.033,.021,bone,.158],[.146,.026,.018,joint,.123],[.164,0,0,bone,.104]],7,true);
      for(const d of sides){
        // A tilted pelvic arch leaves daylight on both sides of the
        // sacrum and a socket for each upper leg.
        m.sweep([[0,-.079,-.013,.05,joint],[d*.084,-.064,-.044,.042,bone],
          [d*.154,-.044,-.021,.05,bone],[d*.148,-.089,.016,.031,bone],
          [d*.102,-.124,.021,.039,joint],[d*.077,-.093,.086,.021,bone],
          [0,-.096,.096,.025,bone]],7,true);
        if(!m.coarse)m.sweep([[d*.034,.139,-.063,.012,joint],
          [d*.126,.147,-.071,.037,bone],[d*.126,.072,-.091,.025,bone],
          [d*.068,.036,-.088,.004,joint]],6,true);
      }
    }else{
      const waist=guard?.186:imp?.139:.203;
      m.lathe([[-.191,0,0,leather],[-.134,waist*.93,.151,dress,.02],
        [-.078,waist,.143,dress,.026],[.003,waist*.904,.136,dress,.014],
        [.098,waist+.044,.163,dress],[.161,waist+.021,.123,dress,.017],
        [.226,.089,.079,skin,.031],[.261,0,0,skin,.031]],14,true,true);
      if(!imp) {
        if(guard||outlaw||bandit)sling(m,outlaw,guard);
        m.lathe([[-.129,waist+.012,.171,brass,.018],[-.119,waist+.019,.173,leather,.018],
          [-.068,waist+.022,.172,leather,.018],[-.058,waist+.011,.169,brass,.018]],14,true);
        m.block(0,-.094,.193,.093,.068,.027,gold,.011);
        m.block(0,-.094,.211,.062,.039,.014,leather,.007);
        m.rod(.009,-.096,.217,.041,-.096,.217,.007,gold,5);
      }else coals(m,skin);
      if(bandit||outlaw)mantle(m,p,outlaw);
    }
    for(const d of sides) {
      const leading=d<0;
      const prep=p.windup?1:Math.max(0,1-Math.abs((p.swing||0)-.24)*4.11);
      const draw=leading?hit:0;
      const hold=!leading&&(guard||skel);
      const hand=[d*((imp?.343:guard&&leading?.392:bandit?.362:.304)+.057*prep-.084*draw),
        -.017+.061*d*step+(outlaw&&leading?.116:0)+.067*draw+.068*prep+(bandit&&!leading?.061:0),
        (hold?.221:imp?.227:bandit?.235:outlaw?.189:.147)+draw*(guard||imp?.361:.178)+(leading&&guard?-.113*prep:0)];
      const elbow=[(guard&&leading?.353:.306)*d,.06-.071*prep,.016+.051*draw];
      const field=(bandit||outlaw)&&p.form?.habitat;
      const elder=bandit&&field&&p.form.rank===4;
      const ready=(1-draw)*(1-.5*prep);
      if(field){
        const reach=leading?ready*(outlaw?([.048,.017,.092,.077,.033,.026][p.form.rank]??.04):.053):elder?.063:.029;
        elbow[0]+=reach*d*.663;
        hand[0]+=reach*d;
        hand[1]+=leading?ready*(outlaw?.034:elder?.151:.036):elder?.154:0;
      }
      if(imp&&p.form?.rank===8){
        const light=!!p.form.habitat;
        hand[0]+=d*(leading?.182*ready:.14);
        hand[1]+=leading?.121*ready:light?.186-.079*hit:.049;
        elbow[0]+=d*.062;
        if(!leading&&light)m.group(...hand,0,()=>ember(m,p),1,-.125*hit);
      }else if(imp&&p.form?.rank===3){
        hand[1]+=leading?.17*ready:.096;
        hand[0]+=d*(leading?.087*ready:.079);
        elbow[1]+=.082;
      }
      if(gripPose){
        const lift=(leading?gripPose.weapon:gripPose.other)*ready;
        hand[1]+=lift;
        elbow[1]+=.539*lift;
        if(guard&&leading)hand[0]-=.066*ready;
      }
      if(skel) {
        m.sweep([[d*.149,.128,0,.053,bone],[d*.206,.118,-.019,.032,bone],
          [d*.264,.106,-.006,.021,bone],[...elbow,.032,shade(bone,.721)],
          [...hand,.024,bone]],7,true);
      }else m.curve([[d*.148,.128,0,.083,dress],[...elbow,.068,skin],[...hand,.049]],8);
      if(bandit||outlaw){
        const forearm=a=>elbow.map((v,i)=>v+a*(hand[i]-v));
        m.sweep([[...forearm(.13),.076,dress],[...forearm(.22),.079,brass],
          [...forearm(.32),.076,leather],[...forearm(.56),.069,dress],
          [...forearm(.673),.071,brass],[...forearm(.714),.066,leather]],8,true);
      }
      if(skel){
        bead(m,...elbow,.048,bone);
        m.sweep([[...elbow,.032,bone],[.338*d,.005,.076+.137*draw,.014,bone],[...hand,.026,bone]],6);
      }
      m.group(...hand,-d*.24,()=>closedHand(m,d,skin,shade(skin,1.143),!skel),skel?.719:.89);
      if(bandit&&!leading)m.group(...hand,.081,()=>swag(m,p));
      if(hold)m.group(hand[0],hand[1],hand[2]+.064,0,()=>buckler(m,p,skel),(.434+.566*(p.form?.fan??1))*(guard?1.167:1));
      if(leading){
        const angle=outlaw?-.013-.278*draw-(field?([.453,.178,.831,.525,.292,.157][p.form.rank]??.3)*ready:0):imp?.151+draw*1.334-prep*.598:guard?.114+draw*1.457-prep*.563:.386+draw*1.313-prep*.771;
        const size=.431+.569*(p.form?.reach??1);
        m.group(...hand,.157,()=>{weapon(m,key,hit,size);fittings(m,p);},size,angle+(gripPose?.pitch??0)*ready,
          (outlaw?0:gripPose?.roll??(guard?.137:.27))*(1-draw));
      }
    }
    m.group(0,(skel?.453:imp?.347:guard?.371:.383)-.057*hit,(imp?.147:.049)+.083*hit,0,()=>head(m,p,skin),guard?.936:bandit?.913:1,skel?-.156+.302*hit:.146*hit,.045*step);
  },1,.125*hit);
}
