import {joint,bead,shade,badge,gem,loop,bell,blossom,rosette,sides,gold,brass,pink,ice,red,cream,gleam,slate} from './forms.js';
import {crownOfTree} from './boughs.js';
import {gaze,blush,tuft,ink,frown,tau,sculpture} from './finish.js';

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
  const n=s.oak?12:s.fig?9:7;
  for(let j=0;j<n;j++){
    if(chip&&j%3===0)continue;
    const a=(j+.5)*tau/n;
    const curve=(th,tint)=>{
      const rows=[];
      for(let i=0;i<6;i++){
        const u=i/5, t=a+Math.sin(5.3*u+j)*(s.oak?.161:s.fig||s.banyan?.653:.212);
        const r=(.223+.058*Math.cos(u*tau)+.016*(j%2))*(th<.021?1.134:1.007);
        rows.push([r*Math.sin(t),.077+(h+.077)*u,r*Math.cos(t),th*(1.2-.328*u),tint]);
      }
      m.curve(rows,7);
    };
    curve(s.oak?.041:.053,j%2?light:c);
    if(!m.coarse)curve(.009,j%2?shade(c,.636):light);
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
  const lofty=s.banyan||s.oak||s.bell;
  const calm=s.tembusu||s.hive||s.pink||s.fig;
  const base=s.ghost?chip?slate:0xffe5e4:s.pink||s.fig?0xffdfb8:s.hive?0xffc379:s.tembusu?0xf29757:shade(c,1.126);
  m.ellipsoid(0,0,0,.203,.171,.092,base,15,9);
  if(s.ghost){
    for(const d of sides){
      tuft(m,.13*d,.071,.057,.636,d,base,cream,-d*.53);
      tuft(m,.146*d,.09,.018,1.053,d,c,0x9d609d,-d*.937);
    }
    gem(m,0,.111,.083,.037,pink);
  }
  for(const d of sides){
    if(calm){
      m.curve([[d*.049,.016,.094,.01,ink],[d*.083,.046,.091,.016,ink],[d*.128,.016,.068,.012,ink]],7);
      m.curve([[d*.039,.082,.086,.005,ink],[d*.081,.109,.076,.011,ink],[d*.142,.087,.042,.005,ink]],6);
      blush(m,.132*d,-.023,.073,.046,.38);
    }else{
      const eye=s.ghost?0x691166:s.oak?0xff9e25:ink;
      m.ellipsoid(d*.087,.029,.079,.064,.052,.031,s.bell?0xffa519:gleam,11,7);
      gaze(m,d*.091,.031,.099,.042,1.307,eye,.163);
      m.curve([[.008*d,.04,.14,.017,shade(c,.617)],[d*.074,.079,.131,.038,c],
        [d*.206,.144,.043,.044,shade(c,1.221)],[d*.277,.192,-.103,.006,c]],8);
      if(lofty&&!s.oak){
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
      const slam=i===9&&(s.oak||s.bell);
      const h=.061+.091*Math.max(0,step*Math.sin(a))+(slam?.159*prep:0);
      const land=z+(slam?.371*drive:0);
      const rad=s.pink?.051:s.oak?.066:.089;
      if(s.pink){
        m.ellipsoid(x*.878,.056,z*.882,.079,.056,.074,i%2?0x52952a:0x92b725,9,6);
        if(i%3===0)blossom(m,x*.924,.086,z*.924,.036,pink);
        continue;
      }
      if(s.ghost){
        m.curve([[x*.39,.361,z*.431,.081,c],[x*.89,.192,z*.699,.043,c],
          [x+.041*beat,.039,z+.073,.023,0xb274b1],[x+.02,-.049,z+.079,.002,pink]],8);
        continue;
      }
      m.curve([[x*.32,.379,z*.31,rad*1.37,c],[x*.526,.216,z*.521,rad,shade(c,1.189)],
        [x*.764,h+.063,land*.782,rad*.852,c],[x,h,land,rad*.537,c],
        [x*1.126,.023+Math.max(0,h-.061),land*1.134,.009,shade(c,1.341)]],8);
    }
  };
  if(s.bell||s.oak)joint(m,p,1,-.124,.111,.361+.371*drive,.15,draw);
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
  const punch=s.fig||s.bell||s.ghost||s.banyan;
  const lead=d<0;
  const x=d*(punch?.414:s.hive&&!lead?.506:.457);
  const y=h-(s.hive&&!lead?.053:punch?.337:.136)+.059*d*beat+(lead?.186*prep-.089*drive:0);
  const z=(punch?.202:.044)+(lead?drive*.351:0);
  const draw=chip=>{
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
  if(lead&&!s.bell&&!s.oak)joint(m,p,1,x,y,z,.124,draw);else draw(false);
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
  const ghost=key==='banyan_wraith',banyan=key==='banyan_matriarch',oak=key==='twelve_oaks';
  const pinkTree=key==='supertree_guardian',bellTree=key==='bellroot_warden';
  const fig=key==='strangler_fig_mother',hive=key==='tualang_treant',tembusu=key==='ancient_tembusu';
  const s={ghost,banyan,oak,pink:pinkTree,bell:bellTree,fig,hive,tembusu};
  const h=(fig||oak||banyan?.743:.671)+.022*beat-.077*drive+.038*prep;
  m.group(0,ghost?.153+.063*beat:0,.066*drive,0,()=>{
    roots(m,p,s);
    const bark=chip=>trunk(m,p,s,h,chip);
    if(!ghost)joint(m,p,0,-.09,.391,.191,.149,bark);else bark(false);
    if(ghost||banyan||fig)for(const d of sides)aerial(m,p,s,d,h);
    if(ghost)for(const d of sides){
      for(let i=0;i<3;i++){
        const v=d*(.142+.063*i);
        m.curve([[v,h-.072,.12,.049,0x624777],[v*1.37,h-.293,.157,.061,0x845495],
          [v*1.47+.037*beat,.246,.16,.044,0x784a9a],
          [v*1.713+.041*beat,.146,.061,.027,0xb179d8],[v*1.842,.041,-.091,.003,pink]],7);
      }
    }
    const y=h-(fig?.157:oak?.21:bellTree?.086:.184);
    m.group(0,y,(banyan||oak||fig?.311:ghost||bellTree?.29:.253)+.059*drive,.082*beat,()=>{
      if(ghost)joint(m,p,2,0,0,.091,.129,chip=>face(m,p,s,chip));
      else face(m,p,s,false);
    },bellTree?.921:banyan?1.11:1,.223*drive);
    for(const d of sides)bough(m,p,s,d,h);
    if(bellTree)m.group(0,y-.182,.368,0,()=>{
      joint(m,p,2,0,-.092,0,.144,chip=>{
        if(chip)return;
        loop(m,0,-.017,0,.04,.051,.014,brass,13);
        bell(m,0,-.238,.011,.188);
      });
    },1,.161+.274*drive,.256*beat+.713*drive);
    crownOfTree(m,p,s,h);
  });
}
