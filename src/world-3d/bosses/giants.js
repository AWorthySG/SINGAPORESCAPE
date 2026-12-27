import {ribcage,crownedSkull,jointsOfBone} from './ossuary.js';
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
  m.ellipsoid(0,.019,0,.203,.169,.186,c,15,9);
  m.block(0,-.076,.12,.211,.118,.112,c,.036);
  m.block(0,-.101,.181,.169,.068,.026,ink,.014);
  for(const d of sides) {
    m.ellipsoid(.129*d,-.041,.12,.068,.051,.066,c,9,6);
    m.group(d*.084,0,.174,d*.38,()=>{
      m.ellipsoid(0,0,0,.067,.061,.027,ink,11,7);
      if(!chip){
        m.ellipsoid(0,-.003,.024,.031,.033,.014,red,9,6);
        bead(m,0,.001,.036,.015,gold);
      }
      m.rod(-d*.058,.028,.037,d*.072,.079,-.004,.029,c,8);
    });
    m.ellipsoid(.013*d,-.051,.189,.012,.019,.011,ink,8,5);
    m.sweep([[.107*d,.087,.041,.062,wood],[.242*d,.078,0,.076,wood],
      [.312*d,.16,-.036,.053,brass],[.296*d,.245,-.017,.039,c],
      [.191*d,.332,.042,.001,cream]],10);
    for(let i=0;i<3;i++)m.rod(.19*d+.013*i*d,.081+.014*i,0,.205*d+.013*i*d,.091+.014*i,0,.08-i*.004,0x642933,10);
  }
  for(let i=-2;i<=2;i++) {
    if(chip&&i<0)continue;
    m.block(.032*i,-.083,.197,.03,.041,.027,c,.006);
    m.block(.032*i,-.13,.192,.03,.034,.026,pearl,.006);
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
  m.ellipsoid(0,0,0,.197,.171,.173,skin,14,8);
  m.frustum(0,.097,0,.207,.198,.065,spirit?gold:pearl,15);
  m.frustum(0,.076,0,.211,.209,.014,spirit?red:cream,15);
  if(spirit) {
    m.ellipsoid(0,.123,-.041,.179,.079,.158,hair,11,7);
    bead(m,0,.102,.213,.029,red);
  }else{
    for(let i=-3;i<=3;i++)tuft(m,i*.048,.086,-.011,.517-.019*i*i,Math.sign(i)||1,hair,0xff8235,-i*.288);
  }
  for(const d of sides){
    gaze(m,.084*d,.007,.147,.038,1,ink,.384);
    m.curve([[0,-.041,.171,.03,hair],[d*.067,-.038,.191,.05,hair],[d*.119,-.076,.147,.03,hair],
      [d*.171,-.053,.133,.001,hair]],8);
  }
  m.ellipsoid(0,-.019,.174,.037,.032,.041,skin,10,6);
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
  m.ellipsoid(0,0,0,.253,.179,.203,c,13,8);
  m.ellipsoid(0,.131,-.089,.188,.167,.081,0x9f9988,14,9);
  m.block(0,.132,-.079,.326,.242,.133,0x999180,.035);
  if(!chip){
    loop(m,0,.169,-.004,.127,.109,.012,slate,15);
    m.block(0,.167,.008,.023,.129,.017,slate);
    for(let j=-3;j<=3;j++){
      const h=.147-.007*j*j;
      m.ellipsoid(j*.061,h,.08,.067,.046,.079,j%2?0x91b627:0xbdcf27,9,6);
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
  m.ellipsoid(0,0,0,.242,.234,.171,skin,12,8);
  for(const d of sides){
    m.ellipsoid(.24*d,.097,-.024,.141,.148,.129,skin,11,8);
    m.ellipsoid(.107*d,.039,.116,.146,.109,.093,chip&&d<0?shade(skin,.708):skin,11,8);
  }
  if(grave) {
    m.curve([[-.239,.09,.11,.039,c],[0,.013,.219,.056,0xa59d81],[.231,-.086,.093,.052,c]],8);
    if(!chip)for(const d of sides)for(let j=-1;j<=1;j++)bead(m,.279*d,.236-.019*j*j,.067*j,.054,0x94b333);
  }else{
    const tunic=blue?0xf38620:0x744635;
    m.frustum(0,-.137,0,.217,.204,.099,tunic,13);
    m.frustum(0,-.099,0,.223,.219,.043,blue?gold:cream,13);
    if(!chip)m.curve([[-.19,-.091,.117,.03,cream],[.009,.007,.204,.044,blue?brass:pearl],
      [.279,.18,.093,.046,blue?gold:cream],[.253,.2,-.036,.046,cream]],7);
    m.sweep([[.066,-.1,.179,.051,tunic],[.043,-.208,.221,.056,tunic],[-.034,-.367,.271,.043,blue?gold:pearl]],7);
  }
}
function heave(m,p,chip,blue){
  if(chip)return;
  const {drive,prep}=p;
  m.group(blue?-.216:-.023,.177+.069*prep,-.079+.173*drive,0,()=>{
    const stone=blue?0x886047:0x736258;
    m.ellipsoid(0,0,0,blue?.314:.218,.173,.202,stone,9,6);
    for(let i=0;i<7;i++)m.group(blue?.138*Math.sin(i*.898):0,0,0,i*.898,()=>m.ellipsoid(0,.013,.141,.106,.12,.091,i%2?shade(stone,1.278):stone,7,5));
    m.ellipsoid(0,.131,0,blue?.271:.167,.066,.152,shade(stone,1.379),8,6);
  },blue?1.317:1,.61*drive,-.217*prep);
}
function knuckles(m,p,d,chip,bone,blue,grave,ox){
  const {c}=p;
  const tone=bone||grave?c:blue?0x48acf0:0x926953;
  m.ellipsoid(0,0,0,.137,.139,.122,tone,10,7);
  if(!chip)for(let j=-1;j<=1;j++){
    const x=.073*j,y=.039-.023*j*j;
    m.ellipsoid(x,y,.097,.052,.076,.061,tone,9,6);
    m.ellipsoid(x,y-.063,.088,.044,.059,.056,shade(tone,1.19),8,6);
    if(grave)spike(m,x,y-.042,.106,.041,.102,pearl,2.179);
  }
  m.ellipsoid(-.093*d,-.029,.092,.057,.069,.044,tone,10,6);
  if(bone&&!chip&&!ox)for(let j=-1;j<=1;j++){
    const x=.076*j;
    m.curve([[x,.041,.144,.029,0xc99a67],[x,-.031,.181,.038,0xfff0cf],
      [x,-.114,.158,.029,0xeab580],[x,-.144,.12,.011,0xffecd3]],8);
  }
  if(ox||!bone&&!grave)shackle(m,0,blue||!bone&&d>0?-.079:.082,-.044,.937);
  if(ox&&!chip)for(let i=0;i<4;i++)m.group(.133*d,-.011-i*.067,0,i%2*1.266,()=>arc(m,0,0,0,.046,slate,10));
  if(grave)for(let i=-1;i<=1;i++)bead(m,i*.062,.119,-.016,.063,i?0x91b425:0xb1d132);
}
export function giant(m,p){
  const {c,key,drive,prep,step,beat}=p;
  const grave=key==='bukit_brown_revenant',ox=key==='chainbreaker',bone=ox||key==='bone_colossus';
  const blue=key==='spirit_of_badang',strong=!bone&&!grave;
  const skin=strong?blue?0x4baaea:0xc27548:c;
  const skeleton=bone&&!ox;
  const y=(skeleton?.597:.493)+.039*Math.abs(step)+.018*beat-.073*prep;
  for(const d of sides){
    const w=(skeleton?.21:.179)*d,h=.087+.084*Math.max(d*step,0),z=.149*step*d;
    const x=w+.04*d;
    m.rod(.108*d,y-.136,0,x,.254,.064+z,bone?.06:.109,skin,9);
    m.rod(x,.254,.064+z,w,h,z,bone?.049:.081,skin,8);
    m.ellipsoid(x,.249,z+.078,.083,.069,.065,skin,10,6);
    if(skeleton)jointsOfBone(m,x,.248,.056+z,d,.717);
    if(bone)m.rod(x-.051*d,.23,.04+z,w-.051*d,h,z,.027,pearl,7);
    m.ellipsoid(w,h,z+.053,.132,.089,.143,skin,10,6);
    if(!strong)for(let i=-1;i<=1;i++)m.ellipsoid(w+.071*i,h-.027,z+.164,.046,.061,.067,skin,8,6);
    if(ox||strong)shackle(m,w,h+.066,z,.812);
  }
  m.group(0,y,.069*drive,.241*prep-.191*drive,()=>{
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
      const h=lifting?(blue?.29:.23)+.126*prep-.114*smash:grave&&d>0?.014:(skeleton?-.185:-.086)+.179*prep+.103*smash+d*.039*step;
      const x=d*((lifting?(blue?.29:.36):skeleton?.459:.405)+.033*prep-.115*smash);
      const z=(lifting?.002:.177)-.107*prep+.372*smash;
      const hand=chip=>{
        const elbow=(skeleton?.422:.384)*d,midy=skeleton?.032+.236*h:(lifting?.044:-.01)+h*.399;
        m.rod(.239*d,.136,0,elbow,midy,-.047,bone?.059:.097,skin,9);
        m.rod(elbow,midy,-.047,x,h,z,bone?.059:.094,skin,9);
        m.ellipsoid(elbow,midy,-.046,.117,.113,.101,skin,10,7);
        if(skeleton){
          jointsOfBone(m,elbow,midy,-.026,d,1.024);
          jointsOfBone(m,x,h+.064,z-.092,d,.85);
        }
        if(bone)m.rod(elbow-.074*d,midy,-.047,x-.074*d,h,z,.036,pearl,7);
        m.group(x,h,z,d*-.162,()=>{
          sculpture(m,key+'/fist/'+d+'/'+c+'/'+chip,q=>knuckles(q,p,d,chip,bone,blue,grave,ox));
          if(grave&&d>0)m.group(0,-.263,.069,0,()=>lantern(m),1,-smash*.6,.174*step);
          if(lifting&&d>0)heave(m,p,chip,blue);
        },1,lifting?-.143-.114*prep+.298*drive:.298*smash,lifting?-.08*d:.14*d);
      };
      if(d<0||lifting)joint(m,p,d<0?1:2,x,h,z+.054,.126,hand);else hand(false);
    }
  },1,.13*drive-.069*prep,.056*step);
}
