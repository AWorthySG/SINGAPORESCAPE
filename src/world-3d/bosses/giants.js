import {giantBack} from './kilnback.js';
import {wall,grasp} from './wallbearers.js';
import {relic} from './outcrop.js';
import {waist,stance,breast,boulder,limb,giantFoot,fingers,lichen} from './burden.js';
import {crag} from '../creatures/masonry.js';
import {deathMask} from '../creatures/bone.js';
import {portrait} from '../creatures/drapery.js';
import {ribcage,crownedSkull,jointsOfBone,shinPlates,knucklePlates} from './ossuary.js';
import {joint,bead,arc,loop,spike,shade,sides,slate,red,gold,brass,pearl,cream,wood} from './forms.js';
import {tuft,gaze,blush,frown,ink,sculpture} from './finish.js';

function shackle(m,x,y,z,w){
  m.group(x,y,z,0,()=>{
    m.frustum(0,0,0,.13,.127,.084,slate,10);
    for(const h of [-.044,.042])m.frustum(0,h,0,.134,.136,.017,brass,10);
    for(let i=0;i<6;i++)m.group(0,0,0,i*1.047,()=>bead(m,0,0,.124,.02,0xbab0ae));
  },w);
}
function skull(m,p,chip){
  const {c}=p;
  m.group(0,.019,.007,0,()=>deathMask(m,p,c,chip?ink:red,chip?.764:.341,1.043),.846);
  for(const d of sides){
    m.sweep([[.107*d,.087,.041,.062,wood],[.242*d,.078,0,.076,wood],
      [.312*d,.16,-.036,.053,brass],[.296*d,.245,-.017,.039,c],
      [.191*d,.332,.042,.001,cream]],10);
    for(let i=0;i<3;i++)m.rod(.19*d+.013*i*d,.081+.014*i,0,.205*d+.013*i*d,.091+.014*i,0,.08-i*.004,0x642933,10);
  }
}
function bones(m,p,chip){
  m.rod(0,-.182,-.05,0,.198,-.056,.082,p.c,10);
  m.ellipsoid(0,.019,.029,.179,.184,.129,0x621d25,12,8);
  for(let j=0;j<5;j++){
    const y=j*.067-.096;
    for(const d of sides){
      if(chip&&d<0&&j<4)continue;
      const x=(.207-j*j*.001)*d;
      m.curve([[0,y,-.067,.026,pearl],[x,y+.033,.001,.032,p.c],
        [x*.931,y,.124,.032,p.c],[d*.031,y-.017,.179,.027,p.c],[.021*d,y+.009,.168,.016,cream]],7);
    }
  }
  m.frustum(0,-.134,0,.191,.196,.072,red,9);
  m.frustum(0,-.107,0,.197,.205,.021,gold,9);
  for(const d of sides){
    m.group(.252*d,.126,0,0,()=>{
      m.ellipsoid(0,0,0,.144,.126,.148,p.c,11,7);
      m.frustum(0,.061,0,.191,.121,.091,red,11);
      m.frustum(0,.016,0,.193,.19,.031,gold,11);
      m.ellipsoid(0,.082,0,.138,.079,.12,red,11,7);
      spike(m,.032*d,.125,0,.055,.126,brass,-.21,-d*.37);
    },1,0,-d*.417);
  }
}
function giantFace(m,p,spirit,chip){
  const blue=0x246092, hair=spirit?blue:0xc4511a, skin=spirit?0x56bceb:0xca7647;
  m.group(0,.012,-.016,0,()=>portrait(m,skin,.013),.886);
  m.frustum(0,.097,0,.207,.198,.065,spirit?gold:pearl,15);
  m.frustum(0,.076,0,.211,.209,.014,spirit?red:cream,15);
  if(spirit) {
    for(let i=-3;i<=3;i++)tuft(m,i*.041,.081,-.071,.385-.015*i*i,Math.sign(i)||1,hair,0x6fdbff,-i*.236);
    bead(m,0,.102,.213,.029,red);
  }else{
    for(let i=-3;i<=3;i++)tuft(m,i*.048,.086,-.011,.517-.019*i*i,Math.sign(i)||1,hair,0xff8235,-i*.288);
  }
  for(const d of sides){
    gaze(m,.084*d,.007,.147,.038,1,ink,.384);
    m.curve([[0,-.041,.171,.03,hair],[d*.067,-.038,.191,.05,hair],[d*.119,-.076,.147,.03,hair],
      [d*.171,-.053,.133,.001,hair]],8);
  }
  m.curve([[0,.044,.154,.024,skin],[0,-.007,.181,.041,skin],[0,-.03,.204,.033,skin],[0,-.053,.186,.019,skin]],8);
  for(let j=-2;j<=2;j++) {
    const z=.141-j*j*.019;
    m.curve([[j*.053,-.06,z,.053,hair],[j*.064,-.12,z+.013,.059,hair],
      [j*.077,-.171+.012*j*j,z+.027,.036,hair],[j*.078,-.226+j*j*.019,z+.064,.002,shade(hair,1.27)]],8);
  }
}
function lantern(m){
  loop(m,0,.097,0,.061,.083,.011,slate,11);
  m.frustum(0,0,0,.086,.071,.139,0xffb821,10);
  m.ellipsoid(0,0,.054,.039,.059,.026,cream,8,5);
  for(const h of [-.071,.071]){
    m.frustum(0,h,0,.101,.089,.036,slate,11);
    m.frustum(0,h+.015,0,.096,.089,.011,brass,11);
  }
  m.frustum(0,.104,0,.09,.029,.061,slate,10);
  for(let j=0;j<5;j++)m.group(0,0,0,j*1.257,()=>m.rod(0,.068,.076,0,-.071,.086,.01,brass,6));
}
function cairn(m,p,chip){
  const {c}=p;
  crag(m,0,.015,0,.257,.18,.206,c,.217);
  crag(m,0,.177,-.078,.168,.146,.084,0x9f9988,-.019);
  m.block(0,.132,-.079,.326,.242,.133,0x999180,.035);
  if(!chip){
    loop(m,0,.169,-.004,.127,.109,.012,slate,15);
    m.block(0,.167,.008,.023,.129,.017,slate);
    for(let j=-3;j<=3;j++){
      const h=.147-.007*j*j;
      lichen(m,j*.061,h,.08,j%2?0x91b627:0xbdcf27,j);
      if(Math.abs(j)>1)bead(m,j*.081,h-.034,.098,.037,0x84bd31);
    }
  }
  for(const d of sides){
    gaze(m,d*.108,.012,.187,.047,1,ink,.281);
    blush(m,.151*d,-.054,.162,.048);
  }
  frown(m,0,-.083,.186,.058);
}
function trunk(m,p,blue,grave,chip){
  const {c}=p;
  const skin=grave?c:blue?0x45ace8:0xca7647;
  if(grave) {
    crag(m,0,.021,0,.267,.246,.199,c,.128);
    for(const d of sides)crag(m,.241*d,.097,-.024,.16,.147,.123,c,.319*d);
    m.curve([[-.239,.09,.11,.039,c],[0,.013,.219,.056,0xa59d81],[.231,-.086,.093,.052,c]],8);
    if(!chip)for(const d of sides)for(let j=-1;j<=1;j++)lichen(m,.279*d,.223-.019*j*j,.067*j,0x94b333,j);
  }else{
    breast(m,skin,blue,chip);
    const tunic=blue?0xf38620:0x744635;
    waist(m,blue,tunic);
    if(!chip)m.curve([[-.19,-.091,.117,.03,cream],[.009,.007,.204,.044,blue?brass:pearl],
      [.279,.18,.093,.046,blue?gold:cream],[.253,.2,-.036,.046,cream]],7);
  }
}
function heave(m,p,chip){
  if(chip)return;
  const {drive,prep}=p;
  m.group(-.023,.239+.028*prep,-.079+.173*drive,0,()=>boulder(m,p,false),1,.61*drive,-.217*prep);
}
function knuckles(m,p,d,chip,bone,blue,grave,ox){
  fingers(m,p,d,chip,bone,grave,ox,blue||(!bone&&!grave&&d>0));
  if(bone&&!ox&&!chip)knucklePlates(m,d);
  if(ox||!bone&&!grave)shackle(m,0,blue||!bone&&d>0?-.079:.082,-.044,.937);
  if(ox&&!chip)for(let i=0;i<4;i++)m.group(.133*d,-.011-i*.067,0,i%2*1.266,()=>arc(m,0,0,0,.046,slate,10));
  if(grave)for(let i=-1;i<=1;i++)lichen(m,i*.062,.119,-.016,i?0x91b425:0xb1d132,d);
}
export function giant(m,p){
  const {c,key,drive,prep,step,beat}=p;
  const grave=key==='bukit_brown_revenant',ox=key==='chainbreaker',bone=ox||key==='bone_colossus';
  const blue=key==='spirit_of_badang',strong=!bone&&!grave;
  const skin=strong?blue?0x4baaea:0xc27548:c;
  const skeleton=bone&&!ox;
  const y=(skeleton?.597:blue?.531:grave?.436:ox?.561:.515)+.039*Math.abs(step)+.018*beat-.073*prep;
  for(const d of sides){
    const w=(skeleton?.21:blue?.222:grave?.16:.186)*d,h=.087+.084*Math.max(d*step,0),z=.149*step*d;
    const x=w+.04*d;
    const knee=[x,.238+.052*Math.max(0,d*step),z+.076];
    if(strong)stance(m,w,h,z,y,d,skin,blue);
    else limb(m,[.114*d,y-.122,0],knee,d,skin,bone?'bone':'arm',bone?.061:.099);
    if(!strong)limb(m,knee,[w,h,z],d,skin,bone?'pair':'calf',bone?.053:.087);
    if(bone)jointsOfBone(m,...knee,d,.717);
    if(skeleton)shinPlates(m,...knee,d,.961);
    if(grave)crag(m,...knee,.09,.086,.097,skin);
    giantFoot(m,d,w,h,z,skin,bone,grave,blue);
    if(ox||strong)shackle(m,w,h+.039,z,.761);
  }
  m.group(0,y,.069*drive,.241*prep-.191*drive,()=>{
    relic(m,p);
    giantBack(m,p);
    joint(m,p,0,-.122,.043,.089,.169,chip=>sculpture(m,key+'/trunk/'+c+'/'+chip,q=>{
      if(skeleton)ribcage(q,p,chip);else if(ox)bones(q,p,chip);else trunk(q,p,blue,grave,chip);
    }));
    const top=(skeleton?.328:.247)+.023*beat-.031*drive;
    const head=chip=>m.group(0,top,skeleton?.089:.046,-.181*prep+.165*drive,()=>{
      sculpture(m,key+'/brow/'+c+'/'+chip,q=>{
        if(skeleton)crownedSkull(q,p,chip);else if(ox)skull(q,p,chip);else if(grave)cairn(q,p,chip);else giantFace(q,p,blue,chip);
      });
    },1,.236*drive);
    if(!strong)joint(m,p,2,0,top,.159,.151,head);else head(false);
    for(const d of sides){
      const lifting=strong&&(d>0||blue),smash=drive*(lifting?1:d<0?.84:.413);
      const h=lifting?(blue?.346:.256)+.126*prep-.114*smash:grave&&d>0?.014:(skeleton?-.185:-.086)+.179*prep+.103*smash+d*.039*step;
      const x=d*(blue?.321:(lifting?.371:skeleton?.459:.405)+.033*prep-.115*smash);
      const z=(lifting?.002:.177)-.107*prep+.372*smash;
      const hand=chip=>{
        const elbow=(skeleton?.416:lifting?blue?.459:.492:.362)*d;
        const midy=skeleton?.032+.236*h:(lifting?.034:-.045)+h*.389;
        const pivot=[elbow,midy,-.043];
        limb(m,[.235*d,.126,0],pivot,d,skin,bone?'bone':'arm',bone?.062:.097);
        limb(m,pivot,[x,h,z],d,skin,bone?'pair':'wrist',bone?.053:.097);
        if(ox&&!chip){
          const n=m.coarse?4:6;
          for(let i=0;i<n;i++){
            const v=i/n;
            m.group(x+d*(.067+.179*v),h-.044-.17*v+.14*smash*v,
              z-.061-.22*v+.171*v*smash,0,()=>loop(m,0,0,0,.038,.066,.014,i%2?slate:brass,9),
              1,i%2?.967:.031,d*.591);
          }
        }
        if(bone){
          jointsOfBone(m,...pivot,d,.864);
          jointsOfBone(m,x,h+.042,z-.073,d,.662);
        }
        if(grave)crag(m,...pivot,.142,.129,.116,skin,-.148);
        if(strong)m.curve([[elbow-.084*d,midy+.016,-.033,.001,skin],[elbow-.063*d,midy+.019,-.034,.061,skin],[...pivot,.093,skin],[elbow+.076*d,midy-.017,-.051,.044,skin],[elbow+.088*d,midy-.017,-.051,.001,skin]],8);
        m.group(x,h,z,d*-.162,()=>{
          sculpture(m,key+'/fist/'+d+'/'+c+'/'+chip,q=>knuckles(q,p,d,chip,bone,blue,grave,ox));
          if(p.form?.lair&&!chip)grasp(m,d,skeleton,grave);
          if(grave&&d>0)m.group(0,-.263,.069,0,()=>lantern(m),1,-smash*.6,.174*step);
          if(lifting&&!blue&&d>0)heave(m,p,chip);
        },1,lifting?-.143-.114*prep+.298*drive:.298*smash,lifting?-.08*d:.14*d);
        // Both palms plant under a single load, including at full extension.
        if(blue&&d>0&&!chip){
          const gate=p.form?.lair;
          m.group(0,h+(gate?.104:.176),z-.035,-.023*prep,()=>{
            if(gate)wall(m);else boulder(m,p,true);
          },gate?1.096:1.19,-.129-.113*prep+.312*drive);
        }
      };
      if(d<0||lifting)joint(m,p,d<0?1:2,x,h,z+.054,.126,hand);else hand(false);
    }
  },1,.13*drive-.069*prep,.056*step);
}
