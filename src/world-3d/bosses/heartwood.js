import {streamer} from '../creatures/vapours.js';
import {whorl} from '../creatures/foliage.js';
import {joint,bead,shade,gem,blossom,rosette,sides,gold,brass,pink,cream,gleam} from './forms.js';
import {spiritMask,spiritBody,spectralHand,bellsleeves,chime} from './crooks.js';
import {crownOfTree} from './boughs.js';
import {gaze,blush,ink,frown,tau} from './finish.js';

function trunk(m,p,s,h,chip) {
  const {c}=p,light=shade(c,1.312);
  if(s.pink){
    m.lathe([[.014,.312,.296,0xa23572],[.057,.311,.296,pink],[.142,.282,.252,0xffb9d3],[.43,.21,.201,pink],
      [h,.204,.199,0xd54b84],[h+.123,.245,.241,0xdc5584],[h+.127,0,0]],16,true);
    if(chip)return;
    for(let i=0;i<10;i++){
      const a=i*tau/10;
      m.group(0,0,0,a,()=>{
        m.curve([[0,.02,.318,.021,0xce4682],[0,.192,.269,.021,0xbf3669],[0,.422,.216,.016,0x983561]],6);
      });
    }
    for(let i=0;i<2;i++){
      const path=[];
      const r=.296-.051*i;
      for(let j=0;j<=24;j++){
        const a=j*tau/24;
        path.push([r*Math.sin(a),.147+i*.18+.024*Math.cos(a*3),r*Math.cos(a),.024,0xba3379]);
      }
      m.curve(path,7);
    }
    return;
  }
  m.lathe([[.043,0,0,c],[.114,.286,.281,c],[.279,.235,.211,light],[h-.162,.192,.194,c],
    [h,.219,.201,c],[h+.122,.243,.221,light],[h+.167,0,0]],15,true);
  const n=s.fig?9:7;
  for(let j=0;j<n;j++){
    if(chip&&j%3===0)continue;
    const a=(j+.5)*tau/n;
    const curve=(th,tint)=>{
      const rows=[];
      for(let i=0;i<6;i++){
        const u=i/5, t=a+Math.sin(5.3*u+j)*(s.fig||s.banyan?.653:.212);
        const r=(.223+.058*Math.cos(u*tau)+.016*(j%2))*(th<.021?1.134:1.007);
        rows.push([r*Math.sin(t),.077+(h+.077)*u,r*Math.cos(t),th*(1.2-.328*u),tint]);
      }
      m.curve(rows,7);
      if(!m.coarse&&th>.021)for(const d of sides){
        m.curve(rows.map(([x,y,z,r],j)=>[x+r*(Math.sin(a)+d*.546*Math.cos(a))*.84,
          y,z+r*(Math.cos(a)-d*.546*Math.sin(a))*.84,j<1||j===5?.002:.008,d===1?shade(c,.659):light]),5);
      }
    };
    curve(.053,j%2?light:c);
    if(!m.coarse)curve(.009,j%2?shade(c,.636):light);
  }
  if(s.bell){
    for(let i=0;i<7;i++){
      const a=1.194+i*.662;
      const x=.27*Math.sin(a),z=.252*Math.cos(a);
      m.curve([[.041,h-.079,0,.112,c],[x*.591,h+.118,z*.651,.082,0xb8561b],
        [x*.78,h+.143,z,.052,0xd96417],[x*1.39,h+.201,z*1.43,.009,0x913313]],8);
      rosette(m,x*.85,h+.159,z,.173,0x7c9d15,5,-.46);
    }
  }
  if(s.fig&&!chip){
    m.ellipsoid(0,.327,.264,.127,.141,.03,ink,12,7);
    gem(m,0,.33,.298,.129,gold);
    for(const d of sides)m.curve([[.148*d,.043,.197,.031,c],[.116*d,.162,.281,.043,light],
      [d*.13,.297,.319,.029,c],[.114*d,.456,.241,.011,light]],7);
  }
}
function face(m,p,s,chip) {
  const {c,beat,drive}=p;
  if(s.ghost)return spiritMask(m,p,chip);
  const lofty=s.banyan;
  const calm=s.tembusu||s.hive||s.pink||s.fig;
  const base=s.bell?0xe3762b:s.pink||s.fig?0xffdfb8:s.hive?0xffc379:s.tembusu?0xf29757:shade(c,1.126);
  m.lathe([[-.179,0,0,shade(base,.697)],[-.135,.109,.06,base],[-.071,.184,.088,base],
    [.02,.207,.101,base],[.082,.189,.092,base],[.149,.13,.071,base],[.189,0,0,base]],
    18,true,true);
  if(!s.pink)for(const d of sides){
    m.curve([[.03*d,.142,.046,.019,c],[d*.169,.111,.039,.046,shade(c,1.116)],
      [d*.216,.019,.007,.036,c],[d*.176,-.097,.023,.021,c],[d*.108,-.149,.064,.002,shade(c,1.26)]],7);
    if(calm&&!s.pink)for(let j=0;j<3;j++){
      const r=.123+.04*j;
      m.curve([[d*.016,.163,.017,.013,shade(c,.817)],
        [d*r,.158,.039-.047*j,.022,shade(c,1.247)],
        [d*(r+.069),.103,.013-.071*j,.034,c],[d*(r+.121),.038,-.147-.068*j,.011,shade(c,.877)]],7);
    }
    if(s.hive||s.tembusu)blossom(m,d*.209,.084,.052,.054,s.hive?gold:cream);
  }
  for(const d of sides){
    if(calm){
      m.curve([[d*.049,.016,.094,.01,ink],[d*.083,.046,.091,.016,ink],[d*.128,.016,.068,.012,ink]],7);
      m.curve([[d*.039,.082,.086,.005,ink],[d*.081,.109,.076,.011,ink],[d*.142,.087,.042,.005,ink]],6);
      blush(m,.132*d,-.023,.073,.046,.38);
    }else{
      m.ellipsoid(d*.091,.021,.095,.077,.065,.031,s.bell?0xffd532:gleam,11,7);
      gaze(m,d*.095,.021,.123,.049,.76,ink,.163);
      m.curve([[.008*d,.04,.14,.017,shade(c,.749)],[d*.074,.091,.131,.033,s.bell?0xe36523:c],
        [d*.206,.144,.043,.044,shade(c,1.221)],[d*.277,.192,-.103,.006,c]],8);
      if(lofty){
        blush(m,.159*d,-.013,.087,.038,.286);
        for(let j=0;j<3;j++)m.curve([[d*.024,-.041,.104,.021,c],[d*.11,-.064-j*.04,.111,.038,shade(c,1.417)],
          [d*(.204+j*.02),-.144-j*.029,.037,.03,c],[d*(.264-.016*j),-.204-j*.033,.064,.002,c]],8);
      }
    }
  }
  if(calm){
    if(s.fig||drive>.1){
      m.ellipsoid(0,-.057,.083,.059,.047+.033*drive,.026,ink,12,8);
      m.ellipsoid(0,-.073-.019*drive,.101,.046,.026,.018,0xf56065,10,7);
    }else m.curve([[-.053,-.033,.087,.008,ink],[0,-.063,.091,.012,ink],[.053,-.033,.087,.009,ink]],7);
  }else frown(m,0,-.052,.108,.049);
}
function roots(m,p,s){
  const {c,step,drive,prep,beat}=p;
  const draw=chip=>{
    for(let i=0;i<10;i++){
      if(chip&&i%3===2)continue;
      const a=(i+.5)*tau/10;
      const v=.392+.051*Math.sin(i*3.412),x=Math.sin(a)*v,z=Math.cos(a)*v;
      const slam=i===9&&s.bell;
      const h=.061+.091*Math.max(0,step*Math.sin(a))+(slam?.159*prep:0);
      const land=z+(slam?.371*drive:0);
      const rad=s.pink?.051:.089;
      if(s.pink){
        m.group(x*.878,.055,z*.882,a,()=>whorl(m,5,.117,.042,i%2?0x52952a:0x92b725,.134,.279));
        if(i%3===0)blossom(m,x*.924,.086,z*.924,.036,pink);
        continue;
      }
      if(s.ghost){
        streamer(m,p,[[x*.39,.407,z*.431,.071],[x*.617,.271,z*.611,.086],
          [x*.89,.192,z*.699,.052],[x+.041*beat,.039,z+.073,.034],
          [x+.076*beat,-.09,z+.012,.002]],i%2?0xb274b1:c,shade(c,.662),i,
          [Math.sin(a),.052,Math.cos(a)]);
        continue;
      }
      m.curve([[x*.32,.379,z*.31,rad*1.37,c],[x*.526,.216,z*.521,rad,shade(c,1.189)],
        [x*.764,h+.063,land*.782,rad*.852,c],[x,h,land,rad*.537,c],
        [x*1.126,.023+Math.max(0,h-.061),land*1.134,.009,shade(c,1.341)]],8);
      if(m.coarse!==2){
        const u=.073*Math.cos(a),v=-.073*Math.sin(a);
        m.curve([[x*.483,.267,z*.488,.017,shade(c,.721)],
          [x*.619+u,h+.091,land*.602+v,.032,shade(c,1.123)],
          [x*.819+u,h+.04,land*.859+v,.037,c],
          [x*.877+u*2,h-.016,land*.967+v*2,.023,shade(c,.822)],
          [x+u*2.614,h-.024,land+v*2.614,.004,c]],6);
      }
    }
  };
  if(s.bell)joint(m,p,1,-.124,.111,.361+.371*drive,.15,draw);
  else if(s.tembusu||s.ghost)joint(m,p,s.ghost?0:2,-.133,.16,.281,.136,draw);
  else draw(false);
}
function aerial(m,p,s,d,h) {
  const x=d*.413;
  const hanging=chip=>{
    for(let i=0;i<4;i++){
      if(chip&&i%2===0)continue;
      const X=x+d*.046*i-.128*d,Z=-.177+.114*i;
      if(s.fig||s.banyan){
        m.curve([[X,h+.089,Z,.022,p.c],[X+.131*d,h-.132,Z+.063,.031,p.c],
          [X-.041*d,h-.336,Z+.123,.018,shade(p.c,1.311)],
          [X+.051*d,.119,Z+.134,.023,p.c],[X+.104*d,.037,Z+.19,.006,shade(p.c,1.274)]],7);
      }
      const y=chip?h-.17:.109+.121*Math.sin(i*8.131)*.613;
      m.curve([[X,h+.148,Z,.027,p.c],[X+.043*d,h-.076,Z-.026,.021,p.c],
        [X+d*.014,(h+y)*.493,Z+.051,.014,shade(p.c,1.166)],
        [X+.048*p.beat,y,Z+.041,.004,s.ghost?pink:p.c]],6);
    }
  };
  if(d>0&&!s.ghost)joint(m,p,2,x,h-.178,.129,.127,hanging);else hanging(false);
}
function bough(m,p,s,d,h){
  const {c,k,drive,prep,beat}=p;
  if(s.bell)return bellsleeves(m,p,d,h);
  const punch=s.fig||s.ghost||s.banyan;
  const lead=d<0;
  const x=d*(punch?.414:s.hive&&!lead?.506:.457);
  const y=h-(s.hive&&!lead?.053:punch?.337:.136)+.059*d*beat+(lead?.186*prep-.089*drive:0);
  const z=(punch?.202:.044)+(lead?drive*.351:0);
  const draw=chip=>{
    if(s.ghost)return spectralHand(m,p,x,y,z,d,h,chip);
    const pigment=s.pink?0x539543:c;
    m.curve([[.139*d,h-.211,0,.097,pigment],[.318*d,h-.161,.019,.078,pigment],
      [.377*d,y+.043,z*.632,.061,pigment],[x,y,z,.059,pigment]],9);
    if(chip)return;
    if(s.hive&&!lead){rosette(m,x-.04,y+.02,z,.124,k,5,.413);return;}
    if(s.banyan){
      rosette(m,x,y+.092,z,.137,p.k,6,.421);
      for(const i of [-1,1])m.curve([[d*.246,h-.166,.127,.042,pigment],
        [d*.381,h-.173,.146+i*.064,.056,shade(pigment,1.23)],[d*.413,y+.097,z+i*.076,.066,c],
        [x+.079*d,y-.032,z,.022,pigment]],8);
      m.ellipsoid(x,y,z,.112,.124,.106,shade(c,1.259),11,7);
      for(let j=-1;j<=1;j++)m.ellipsoid(x-.011*d,y+.059*j,z+.061,.094,.036,.051,c,9,5);
    }else {
      for(let i=-1;i<=1;i++){
        const a=punch?-.14:.124,tip=x+.082*d+.056*i;
        m.curve([[x,y,z,.039,pigment],[tip,y+a*.679,z+.029*i,.027,shade(pigment,1.32)],
          [tip+.023*d,y+a,z+.047,.011,s.ghost?pink:pigment]],7);
        if(i!==0&&!s.ghost&&!s.bell)rosette(m,tip+.018*d,y+a,z+.044,.071,k,4,.469);
      }
      if(s.tembusu)blossom(m,x+.08*d,y+.126,z+.126,.081,cream);
    }
  };
  if(lead)joint(m,p,1,x,y+(s.ghost?.113:0),z+(s.ghost?.171:0),.124,draw);else draw(false);
  if(s.hive&&!lead){
    m.group(x,y,.078,0,()=>{
      joint(m,p,2,0,-.167,.038,.124,chip=>{
        m.rod(0,0,0,0,-.093,.014,.011,brass,7);
        if(chip)return;
        for(let j=-2;j<=2;j++){
          const w=.106-.014*j*j;
          m.ellipsoid(0,-.157+j*.039,.021,w,.043,w,j%2?0xf49320:gold,12,7);
        }
        m.ellipsoid(0,-.172,.121,.036,.031,.013,0x64311b,8,5);
        for(let i=0;i<2;i++){
          const a=p.t*4.1+i*3;
          const X=.149*Math.sin(a),Y=-.132+.053*Math.sin(a*2),Z=.131*Math.cos(a);
          m.ellipsoid(X,Y,Z,.026,.019,.021,gold,7,4);bead(m,X+.018,Y,Z,.012,ink);
          bead(m,X,Y+.019,Z,.012,cream);
        }
      });
    },1,.11*beat,.28*beat+.371*drive);
  }
}

export function tree(m,p){
  const {key,c,drive,beat,prep}=p;
  const ghost=key==='banyan_wraith',banyan=key==='banyan_matriarch';
  const pinkTree=key==='supertree_guardian',bellTree=key==='bellroot_warden';
  const fig=key==='strangler_fig_mother',hive=key==='tualang_treant',tembusu=key==='ancient_tembusu';
  const s={ghost,banyan,pink:pinkTree,bell:bellTree,fig,hive,tembusu};
  const h=(fig||banyan?.743:.671)+.022*beat-.077*drive+.038*prep;
  m.group(0,ghost?.153+.063*beat:0,.066*drive,0,()=>{
    roots(m,p,s);
    const bark=chip=>trunk(m,p,s,h,chip);
    if(!ghost)joint(m,p,0,-.09,.391,.191,.149,bark);
    else spiritBody(m,p,h);
    if(ghost||banyan||fig)for(const d of sides)aerial(m,p,s,d,h);
    if(banyan||bellTree){
      for (const d of sides) {
        const t=bellTree?0x983216:c;
        m.curve([[.038*d,h-.071,.444,.04,shade(t,1.364)],[.167*d,h+.032,.292,.074,t],
          [.14*d,h+.111,.171,.051,shade(t,1.3)],[.019*d,h+.204,.097,.042,t],[.054*d,h+.239,.02,.003,t]],8);
        m.curve([[.07*d,h+.013,.413,.008,0xffbc62],[.129*d,h+.047,.313,.016,0xf19b3c],
          [.084*d,h+.148,.189,.009,0xa04519],[.042*d,h+.217,.103,.002,0xffaf43]],6);
      }
    }
    const y=h-(fig?.157:bellTree?.06:ghost?.153:.184);
    m.group(0,y,(banyan?.376:fig?.321:bellTree?.369:ghost?.312:pinkTree?.197:.227)+.059*drive,.082*beat,()=>{
      if(ghost)joint(m,p,2,0,0,.091,.129,chip=>face(m,p,s,chip));
      else face(m,p,s,false);
    },bellTree?.921:banyan?1.11:1,.223*drive);
    for(const d of sides)bough(m,p,s,d,h);
    if(bellTree)m.group(0,y-.147,.423,0,()=>{
      joint(m,p,2,0,-.184,0,.161,chip=>chime(m,chip));
    },1,-.153+.274*drive,.178*beat+.623*drive);
    crownOfTree(m,p,s,h);
  });
}
