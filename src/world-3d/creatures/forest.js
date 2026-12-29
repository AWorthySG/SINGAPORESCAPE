import {ironTail} from '../forms/ironroot.js';
import {brushTail} from '../forms/brushes.js';
import {crescent,cloudFrill} from '../forms/moonHares.js';
import {hareEar,harePose,forepaw,joyfulEye} from './hares.js';
import {honeycomb} from '../forms/nectar.js';
import {winterCoat} from '../forms/coat.js';
import {rainveil} from './rainveil.js';
import {tufts,whiskerPad,glideWeb} from './canopy.js';
import {vaneTip} from './vanes.js';
import {contour,plate,rosette} from './contour.js';
import {paddedFoot} from './prowlers.js';
import {sheet} from '../../preview-3d/modelling.js';
import {finish,surface} from '../../preview-3d/surfaces.js';
import {pinna} from '../../preview-3d/models/pelage.js';
import {haunch} from './detail.js';
import {thicket} from './thicket.js';
import {treeTrim} from './fur.js';
import {groveHead,snack} from './forestTrim.js';
import { iris, dark, rose, pearl, gold, sides, shade, lock } from './shapes.js';
import { bead, badge } from '../../preview-3d/models/figure.js';

function toes(m,p,h,span,x,r,sock,fur) {
  for (const d of sides) for (const a of sides) {
    const u=d*x,z=a*span-.059,k=p.step*a*d;
    const reach=z+k*.134+(a>0?p.hit*.139:0);
    const y=.055+Math.max(0,k)*.104+(p.windup&&a===1?.076:0);
    haunch(m,u,h,z,u,y,reach,r,fur,a>0,d);
    paddedFoot(m,u,y,reach,r*1.16,sock,a>0?.841:.321);
  }
}
export {prowler} from './prowlers.js';
export {pasture} from './pasture.js';

// Each scute is rooted towards the shoulders. Curve its free edge over
// the next row towards the tail, with a central ridge and a dark lip.
function scute(m,skin,z,a,w,arc,c,h){
  if(m.coarse)return plate(m,skin,z,a,w,arc,c,h);
  const rows=[[.91,.23,.032],[.628,.875,.214],[.06,1.061,.631],[-.53,.87,.947],
    [-.849,.631,1],[-1,.171,.862],[-1.023,.138,.643]];
  sheet(m,(u,v)=>{
    const [t,span,f]=rows[Math.round(6*v)];
    const side=2*u-1;
    const fold=1-.367*side*side+.115*(1-Math.abs(side));
    return skin(z+w*(t+.143*side*side),a+side*span*arc,.002+h*f*fold);
  },4,6,(u,v)=>{
    const rib=1-Math.abs(2*u-1);
    return shade(c,v>.97?.543:v>.814?.724:.717+.239*rib+.233*v);
  });
}
function armour(m,skin,c,start,step,count,rows,height){
  surface(m,finish.horn,()=>{
    for(let i=0;i<count;i++){
      const z=start+i*step,turn=.5*(i%2);
      for(let j=-rows;j<=rows;j++){
        const a=(j+turn)*(1.857/rows);
        const width=step*(.908+.058*Math.sin(3.87*j+2.9*i));
        const tint=shade(c,.944+.094*Math.sin(.43*i-1.62*j)+.071*Math.cos(j*.41));
        scute(m,skin,z,a,width*1.052,1.174/rows,tint,height);
      }
    }
  });
}

// Curve the entire shingled surface, including the dark underlayer.
// Each plate and its normal sits on the same arc as the tail beneath.
function curledTail(m,p,c,buff,drum,moss){
  const field=p.form?.stage==='feral',hook=field&&!p.form.habitat;
  const turn=(drum?2.93:moss?1.42:hook?2.661:field?1.814:2.446)+.117*Math.sin(2.474*p.t)-.529*p.hit;
  const length=drum?1.034:moss?.697:field?.956:.827;
  const start=drum?-.147:field?.022:-.271;
  const arc=length/turn;
  const skin=(z,a,h=0)=>{
    const u=Math.max(0,Math.min(1,-z)),b=start+turn*u;
    const ny=Math.cos(b),nz=Math.sin(b),x=Math.sin(a),y=Math.cos(a);
    const r=.143*Math.sqrt(1-u)*(1-.192*u)+h;
    return [x*r,arc*(Math.cos(start)-ny)+r*y*ny,arc*(Math.sin(start)-nz)+r*y*nz,
      x,y*ny,y*nz];
  };
  // Overlap the belly with a rounded seat. A plane across the base
  // of the sweep would show when the tail swings out on the flank.
  m.ellipsoid(0,.009,.029,.144,.142,.137,shade(c,.803),12,7);
  sheet(m,(u,v)=>skin(-v,u*6.2831853),m.coarse?8:16,m.coarse?12:26,
    u=>Math.cos(6.2831853*u)<-.44?buff:shade(c,.737));
  const n=drum?9:field?8:7;
  armour(m,skin,c,-.847,.779/(n-1),n,m.coarse?2:3,field?.051:.034);
  if(moss||field)for(let i=0;i<5;i++){
    const z=-.233-.133*i,d=i%2?1:-1;
    const [x,y,b,nx,ny,nz]=skin(z,.495*d,.026);
    const r=.128+.039*Math.sin(i*1.56);
    vaneTip(m,[x,y-.012,b],[x+nx*r,y+ny*r*.902,b+nz*r*.627],
      [x+nx*r*2.013,y+(ny+.469)*r,b+(nz-.275)*r],[.038,.008,.036],
      moss?0x669d27:c,moss?0xb8d649:buff);
  }
}

function quills(m,skin,p,c){
  const {stage,habitat}=p.form||{};
  const count=(m.coarse?5:8)+(stage==='ancient'?2:stage==='elder'?1:0);
  const rows=m.coarse?3:habitat?6:5;
  const old=stage==='elder',large=stage==='ancient';
  const parted=large&&habitat&&p.key==='malayan_porcupine';
  surface(m,finish.horn,()=>{
    for(let i=0;i<count;i++)for(let j=-rows;j<=rows;j++){
      const v=i/(count-1),angle=(j+(i%2)*.463)*1.59/rows;
      const [x,y,z]=skin(-.414+v*.633,angle,-.014);
      const length=(.451+.549*(p.form?.reach??1))*(.293+.118*Math.sin(v*3.97))*(.94+.12*Math.sin(3.44*j-2.871*i));
      const spread=(old?1.333:large?.807:habitat?.931:.601)+.287*(p.form?.fan??1)+.531*v+
        (p.windup?.35:0)-.259*p.hit+.066*Math.sin(p.t*5+v*4+.3*j);
      const fan=large||habitat?.789:old?.369:.572;
      const dx=length*Math.sin(angle)*spread*fan,dy=length*Math.cos(angle)*spread;
      const dz=length*((old?-.547:large?-1.411:-1.122)+.22*v+(habitat?.281*Math.cos(angle*2.811):0));
      // Two rows of flexible guard quills arch over the harder spines.
      // The lower ranks flatten away from the muzzle into a side fan.
      const high=parted&&Math.abs(angle)<.483;
      const crest=high?.277+.182*v:0;
      const curl=parted?.223*Math.sin(angle*2.086):0;
      const stem=(t,r,hue)=>[x+t*dx*(parted?1.188:1)+curl*t*t,
        y+t*dy*(1.18-.263*t)*(parted?.702:1)+crest*t*(1.476-.538*t),
        z+t*dz+(high?.193*Math.sin(t*3.142)-.137*t:0),high?r*1.211:r,hue];
      const light=shade(pearl,(i+j)%2?.989:.794);
      m.sweep([stem(0,.022,c),stem(.221,.026,dark),stem(.363,.024,light),
        stem(.513,.022,light),stem(.574,.021,dark),stem(.798,.014,dark),
        stem(.856,.012,light),stem(1,.001,light)],m.coarse?4:6,true);
    }
  });
}

export function burrower(m,p) {
  const {t,step,hit,key}=p;
  const {stock=key,reach=1,fan=1,mane=1,rays=3,stage,habitat}=p.form||{};
  const old=stage==='elder',big=stage==='ancient'||stage==='dire',young=stage==='young';
  const spines=/quill|porcupine/.test(key),drum=key==='drumroot_pangolin',moss=stock==='mossback';
  const iron=stock==='ironroot_pangolin';
  const c=p.art==='ironroot_pangolin'?0x9c5246:drum?0xb4591e:spines?0x794534:key==='pangolin'?0xc66c31:p.c;
  const h=(young?.241:old?.272:big?.316:.284)+.037*Math.abs(step);
  const up=(p.windup?.227:0)-hit*.083;
  const buff=spines?shade(c,1.33):0xffc580;
  // High arched back, with a low waist flowing into the root of the tail.
  const body=contour(m,[[-.623,0,h-.084,h-.084],[-.516,.138,h-.126,h+.051],
    [-.389,.207,h-.131,h+.193],[-.241,.243,h-.139,h+.249],
    [-.082,.252,h-.154,h+.242],[.069,.221,h-.167,h+.204],
    [.192,.181,h-.126,h+.145],[.271,.114,h-.108,h+.089],[.342,0,h+.022,h+.022]],
    shade(c,.808),{belly:buff,back:c,n:20});
  toes(m,p,h,.221,.148,.061,0x503039,c);
  if(spines){
    quills(m,body,p,c);
    m.curve([[0,h,-.36,.061,c],[0,h-.112,-.59,.046,c],[.052,h-.149,-.696,.008,dark]],7);
  }else{
    const cuts=iron?6:moss?8:drum?7:young?6:old?7:big?10:8;
    armour(m,body,c,-.473,.681/(cuts-1),cuts,m.coarse?3:5,(iron?.07:.043)*mane);
    if(moss||iron||drum||p.form?.sections)for(const d of sides){
      const n=2+Math.min(6,rays);
      for(let j=0;j<n;j++){
        const u=j/n,a=.198-.623*u;
        const [x,y,z]=body(a,d*(.391+.079*(j%2)),.022);
        if(moss){
          const hue=j%2?0x5d861f:0x7fa731;
          for(let i=0;i<3;i++){
            vaneTip(m,[x,y,z],[x+.041*d,y+.062+i*.018,z-.04],
              [x+.071*d,y+.104-.022*i,z-.101-.016*i],[.034,0,.009],hue,shade(hue,.416));
          }
          if((j===1&&d>0)||(j===3&&d<0)||j===5){
            const h=.121+.041*(j%3);
            m.curve([[x,y,z,.013,hue],[x+.062*d,y+h*.617,z-.024,.009],
              [x+.101*d,y+h,z-.099,.006,0x88aa26]],6);
            for(let k=0;k<5;k++){
              const u=(k+.1)/5,a=x+.093*u*d,b=y+h*u,s=k%2?-d:d;
              vaneTip(m,[a,b,z-.085*u],[a+.031*s,b+.031,z-.081*u-.029],
                [a+.08*s,b+.048,z-.091*u-.063],[.016*s,-.024,.008],hue,0x29491a);
            }
          }
        }else{
          const control=(iron?.182:drum?.123:old?.142:big?.162:.079)*fan;
          if(iron||big||habitat&&j%2===0)plate(m,body,a,d*.991,.077,.377,shade(c,.771),.064);
          m.sweep([[x,y-.023,z,.047,c],[x+d*.022,y+control*.347,z-.036,.043,shade(c,1.137)],
            [x+d*control*.53,y+control*.68,z-.108*reach,.002,iron?0xdab382:buff]],6,true);
        }
      }
    }
    const extension=stage==='wild'?.291:stage==='feral'?.066:old?.156:big?.449:young?.212:.012;
    const sweep=moss?-1.273:stage==='feral'&&habitat?1.201:(habitat?1:-1)*(iron?(habitat?.446:.936):drum?.249:old?.813:young?.692:big?.348:.513);
    m.group(0,h-.046,-.441,sweep+.129*Math.sin(t*3.01),()=>{
      if(iron)return ironTail(m,p,c);
      if(moss||drum||stage==='feral'||habitat&&!stage)return curledTail(m,p,c,buff,drum,moss);
      const end=extension;
      const tail=contour(m,[[-.806,0,end+.059,end+.059],[-.759,.033,end-.03,end+.055],[-.66,.059,end-.14,end-.011],
        [-.553,.085,.46*end-.158,.56*end+.005],[-.382,.107,.19*end-.192,.194*end],
        [-.21,.118,-.161,.043],[-.076,.142,-.082,.121],[.137,0,.034,.034]],
        c,{n:14,belly:buff});
      armour(m,tail,c,-.613,.1,7,m.coarse?2:3,.033);
      if(old||big)for(let i=0;i<5;i++){
        const [x,y,z]=tail(-.303-i*.092,0);
        const tip=big?y+.163:y+.081;
        m.sweep([[x,y-.027,z,.047,c],[x,y+.039,z-.033,.046,shade(c,1.113)],
          [x,tip,z-.104,.002,buff]],6,true);
      }
    },young?.746:stage==='feral'?1.18:1,up+(habitat&&stage&&stage!=='feral'?.233:0));
  }
  m.group(0,h+(iron?.081:.036)+.046*hit,.293+hit*.103,.045*Math.sin(t*3),()=>{
    const brow=spines?c:buff,ink=shade(c,.618);
    const skull=contour(m,[[-.203,0,.022,.022],[-.137,.117,-.096,.099],
      [-.048,.168,-.129,.16],[.038,.164,-.132,.148],[.106,.122,-.119,.089],
      [.184,.075,-.096,.02],[.251,.051,-.077,-.013],[.282,0,-.043,-.043]],
      brow,{back:c,belly:spines?buff:pearl,n:18,bib:-.21});
    if(!spines)for(let i=0;i<3;i++)for(let j=-2;j<=2;j++){
      scute(m,skull,-.108+i*.062,.403*j+.174*(i%2),.058,.258,c,.02);
    }
    for(const d of sides){
      if(spines)m.group(.124*d,.104,-.033,.491*d,()=>pinna(m,d,.048,.048,c,rose));
      const [x,y,z]=skull(.092,1.344*d,-.003);
      m.group(x,y,z,.853*d,()=>{
        m.ellipsoid(0,0,-.002,.038,.036,.008,ink,10,6);
        iris(m,0,0,0,spines?.029:.034,0xa54d29,0xfff8ea,.966);
        if(spines||drum)m.curve([[-.024*d,.018,.008,.002,dark],[0,.031,.011,.008,dark],
          [.054*d,.058,-.017,.001,dark]],5);
      });
      rosette(m,skull,.086,d*1.853,spines?.029:.036,spines?.116:.158,spines?0xc55848:0xf69576);
      if(!spines&&!m.coarse)for(let j=-1;j<=1;j++){
        const spot=skull(.089+j*.016,d*1.854,.007);
        m.rod(spot[0],spot[1]-.008,spot[2]-.003,spot[0]+.004*d,spot[1]+.008,spot[2]+.003,.0028,pearl,4);
      }
      m.curve([[0,-.068,.26,.004,dark],[.04*d,-.069,.236,.005,dark],
        [.075*d,-.065,.185,.004,dark],[.096*d,-.045,.148,.001,dark]],6);
      if(spines)for(let j=-1;j<=1;j++)m.curve([[d*.052,-.042,.227,.003,pearl],
        [.115*d,-.035+.017*j,.261,.002,pearl],[.193*d,-.066+.04*j,.254,.0004,pearl]],4);
    }
    surface(m,finish.wet,()=>m.ellipsoid(0,-.036,.263,.041,.025,.028,spines?rose:dark,11,6));
  },young?1.113:iron?1.062:old?1.054:1,(iron?(habitat?.037:-.191):old?-.141:stage==='feral'?.354:habitat?.039:.159)-up);
}

export function groveMammal(m,p) {
  const {key,t,step,hit}=p;
  if(key==='rainveil_colugo')return rainveil(m,p);
  if(key==='binturong')return thicket(m,p,false);
  const glide=/colugo|glider/.test(key),bear=key==='sun_bear';
  const hare=/hare|bunny|cottontail|rabbit/.test(key),loris=key==='slow_loris';
  const tail=!bear&&!hare&&!loris&&!glide;
  const c=key==='dawn_mochi_hare'?0xff9abb:bear?0x483134:key==='plantain_squirrel'?0xc77632:key==='nutmeg_treeshrew'?0xad5026:
    key==='lychee_glider'?0xec7475:key==='colugo'?0xb47043:loris?0xb06e39:key==='jade_hare'?0xfff4ec:p.c;
  const shrew=key==='nutmeg_treeshrew',squirrel=key==='plantain_squirrel';
  const {stage,habitat}=p.form||{};
  const senior=stage==='ancient',old=stage==='elder'||senior;
  const russet=p.form?.habitat==='russet',pearlCoat=p.form?.habitat==='pale';
  const nectar=bear&&p.form?.habitat==='dusky';
  const ancient=bear&&p.form?.stage==='ancient';
  const challenge=bear&&stage==='elder'&&!habitat;
  const forager=bear&&!old&&!nectar;
  const climb=bear?(senior?.126:old?.083:nectar?.059:.017):0;
  // A slow loris brings its wrists together overhead as a threat
  // display, then reaches forward and down as it springs.
  const guardPose=loris&&russet&&!stage?(1-hit)*(1-(p.walk||0)):0;
  const h=(loris?senior?.292:old?.206:.254+.034*guardPose:squirrel?.322:shrew?.261:.294)+Math.abs(step)*.061+
    (glide?.25+.117*Math.sin(t*4):0)+(bear?.139+climb:0);
  const y=h+(loris?old?.181:.139+.061*guardPose:bear?.354:shrew?(habitat?.087:.209):squirrel?(senior?.302:old?.172:.243):.211)-.105*hit;
  const rear=shade(c,.804);
  const trim=bear?0xf1ac53:pearl;
  const z=(glide?.263:loris?.207:hare?.203:bear?.108:shrew?.17:.143)+.18*hit;
  const {fan=1,reach=1}=p.form||{};
  const w=glide?(senior?.511:old?.364:.438)*(.677+.323*fan)+.049*Math.sin(t*5):.195;
  if(tail)brushTail(m,p,h,c);
  let coat;
  snack(m,p,h);
  if(bear){
    m.lathe([[h-.327,0,0,rear,-.105],[h-.271,.182,.157,c,-.081],
      [h-.137,.226,.195,c,-.053],[h-.044,.197,.193,c,-.011],
      [h+.091,.217,.197,c,.014],[h+.18,.228,.187,c,.032],
      [h+.233,.158,.159,c,.054],[y-.034,.139,.139,c,z-.035],[y+.046,0,0,c,z]],18,true,true);
  }else{
    const depth=glide?.128:.181;
    coat=contour(m,[[-.404,0,h-.074,h-.074],[-.344,.122,h-.152,h+.033],
      [-.268,.168,h-depth,h+.112],[-.167,.19,h-depth*1.126,h+.161],
      [-.072,.177,h-depth,h+.185],[.022,.169,h-depth*.839,h+.19],
      [.129,.138,h-.068,h+.183],[.199,.095,h+.006,h+.151],[.245,0,h+.081,h+.081]],
      c,{n:18,back:rear,bib:-.162,belly:trim});
    m.curve([[0,h+.062,.043,.124,c],[0,y-.063,z-.096,.126,c],
      [0,y,z,.093,trim]],11);
  }
  treeTrim(m,p,h,c,coat);
  tufts(m,p,h,c,coat);
  if(key==='cloud_dome_bunny')cloudFrill(m,h);
  if(hare){
    m.ellipsoid(0,h-.032,-.364,.104,.098,.112,pearl,11,6);
    if(!m.coarse)for(let i=-2;i<=2;i++){
      lock(m,i*.029,h-.004,-.386,.03*i,.071-.008*i*i,-.072,.037,pearl,0xfff5ec);
    }
  }
  const food=/squirrel|treeshrew|mochi|jade_hare/.test(key);
  for (const d of sides) {
    const reach=d*step*.119;
    const lift=nectar&&d>0,swing=forager&&d<0;
    const guard=ancient?(russet?d>0:d<0):old&&pearlCoat;
    const height=ancient?guard?.207:-.016:lift?.097+.019*Math.sin(t*2)-.066*hit:nectar?.186:old?-.011:swing?.094:-.026;
    const spread=ancient?guard?.362:.219:lift?.385+.058*hit:nectar?.283:old?guard?.397:.279:swing?.319-.162*hit:.198;
    const arm=bear?[d*spread+.036*step,h+height+.129*hit+.091*step*d,
      (lift?.213:nectar?.227:guard?.311:old?.16:.217)+(lift?-.056:swing?.371:.242)*hit-.039*step*d]:food?[.104*d,h-.048,.288+hit*.182]:[w*d,h+(glide?.137:.033)+.089*hit-reach*.3,.144+hit*.22-reach];
    const ankle=[(glide?.338:forager?.165:nectar?.153:.138)*d,glide?h-.19:.062+.106*Math.max(0,d*step),glide?-.246:reach-.013+(nectar||forager?.058*d:0)];
    if(challenge){
      // Plant the feet, open the shoulders and raise one forepaw first.
      // The wrist comes forward and down with the strike.
      const guard=(1-hit)*(1-.491*(p.walk||0));
      arm[0]=d*(.244+.169*guard);
      arm[1]=h+.066+(.287+.097*d)*guard+.039*step*d;
      arm[2]=.247+.279*hit;
    }
    if(glide){
      // A bank moves fingertips, ankle and the attached membrane as
      // one. Keep the leading wrist shy of the tip of the nose.
      const turn=habitat?-.138:senior?.084:old?-.071:0;
      arm[1]+=d*turn+(old?senior?.086:-.042:0);
      arm[2]+=senior?-.116:old?.127:0;
      ankle[1]+=d*turn*.891;
      ankle[0]+=d*(senior?.136:old?-.071:habitat?.086:0);
    }
    if(hare)harePose(p,d,arm,ankle,h);
    if(glide)glideWeb(m,p,d,arm,ankle,h,c);
    if(loris){
      const stretch=(1-(p.walk||0))*(1-hit);
      const lead=d===(habitat?-1:1);
      const round=russet&&!stage?Math.sin(Math.PI*guardPose):0;
      const paw=guardPose*(h+.374+.009*d+.023*Math.sin(t*4))+.042+.114*Math.max(0,-d*step)+hit*.094+(old&&lead?(senior?.225:.107)*stretch:0);
      const place=.237-reach+.169*hit+stretch*(lead&&old?.178:habitat?.068:0)-.174*guardPose+.246*hit*(russet?1:0)+.041*round;
      const x=d*(.137+(old&&lead?.136:habitat?.063:0)*stretch-.143*guardPose+.161*round);
      // A reaching loris uncurls a long forearm. Keep the wrist
      // inside the palm even when the leading paw lifts to the cheek.
      const elbow=[x*.887+.231*d*guardPose,h-.062+.033*step+.329*guardPose,.134+hit*(russet?.207:.041)-.026*guardPose];
      m.curve([[d*.113,h+.046,.052,.076,c],[...elbow,.073,c],
        [x+.132*d*guardPose,(paw+elbow[1])*.496+.057*guardPose,place*.637+.044,.05,c],[x,paw,place,.041,rear]],9);
      if(guardPose){
        m.group(x,paw,place,.268*d*guardPose,()=>paddedFoot(m,0,0,0,.066,rear),1,
          .347*guardPose,-.239*d*guardPose);
      }else paddedFoot(m,x,paw,place,.066,rear);
    }else if(key==='dancer'){
      // The extended arms are attached with the costume in parade.js.
    }else if(hare&&key!=='jade_hare')forepaw(m,p,d,arm,h,c,rear);
    else{
      const radius=bear?old?.106:.091:glide?.036:.052;
      if(bear)for(let j=0;j<4;j++){
        const f=j/3,side=d*(.161+.041*f);
        lock(m,side,h+.149-.054*f,.101-.081*f,.066*d,-.072-.034*f,-.057,.029,c,shade(c,1.19));
      }
      m.curve([[.128*d,h+(bear?.144:.103),.029,radius,c],
        [d*(glide?.277:lift?.302:swing?.288:challenge?.324:bear?.231:.166),h+(glide?.114:lift?.033:challenge?.144:bear?.048:.006),.096+hit*.119,radius*.882,c],
        [arm[0],arm[1]+(glide?0:.021),arm[2]-.022,radius*.743,rear]],9);
      if(lift)m.group(arm[0]+.014,arm[1]+.131,arm[2]+.065,-.309,()=>honeycomb(m,t),1,-.119,.086);
      m.group(...arm,lift?-.45:swing?.2+.467*hit:food?-d*.59:d*.147,()=>{
        paddedFoot(m,0,0,0,radius,food?c:rear,bear?guard||swing||challenge?.945:.677:.128);
        if(challenge){
          m.ellipsoid(0,-.062,.031,.062,.013,.055,0xac7554,10,5);
          for(let i=-1;i<=1;i++)m.ellipsoid(.059*i,-.062,.133-.019*i*i,.024,.014,.027,0xc38c62,8,5);
        }
      },1,glide?.223:food?-.171:lift?-.213:nectar?-.66:swing?.168+.532*hit:challenge?-1.266+1.731*hit:bear?guard?.218:.881:.578);
    }
    if(glide){
      m.curve([[.122*d,h,-.157,.049,c],[.213*d,h-.113,-.147,.052,c],[...ankle,.033,c]],7);
      m.group(...ankle,2.413*d,()=>paddedFoot(m,0,0,0,.048,c));
    }else{
      if(bear)haunch(m,.127*d,h-.093,-.053,...ankle,.091,c,false,d,true);
      else{
        const [x,v,b]=ankle;
        // A folded thigh overlaps the flank down to the planted heel.
        // Straighten the lower leg as the animal springs forward.
        m.lathe([[v-.041,0,0,rear,b,0,x],[v-.01,.056,.095,rear,b-.055,0,x],
          [v+.056,.081,.122,rear,b*.577-.117,0,x],
          [h-.081,.106,.166,c,b*.354-.151,0,x],
          [h-.011,.114,.161,c,-.174,0,x*.93],[h+.061,.089,.122,c,-.187,0,x*.829],
          [h+.109,.051,.086,c,-.182,0,x*.662],[h+.136,0,0,c,-.169,0,x*.582]],12,true,true);
      }
      // The hare pushes off the length of its hind foot.
      if(hare) m.curve([[...ankle,.056,c],[ankle[0],ankle[1]-.008,ankle[2]+.12,.057,rear]],8);
      paddedFoot(m,ankle[0],ankle[1],ankle[2]+(hare?.112:0),bear?.093:.081,rear,bear?.463:0);
    }
  }
  const glance=shrew?(habitat?-.087:.306):squirrel?(senior?.146:old?.35:.062):loris?(senior?.391:old?-.286:habitat?.209:0):nectar?.415:forager?-.107:bear&&old?habitat?-.196:.156:0;
  m.group(0,y,z,.133*Math.sin(t*2.59)+glance*(1-hit),()=>{
    if(bear||loris||glide||hare)winterCoat(m,p,c,trim);
    const nose=key==='nutmeg_treeshrew'?.374:bear?.314:loris?.212:.253;
    const jaw=bear?.099:shrew?.058:.073;
    const skin=contour(m,[[-.21,0,.008,.008],[-.142,.152,-.115,.158],
      [-.061,.199,-.144,.187],[.036,.202,-.159,.178,-.136],
      [.096,.179,-.155,.142,-.153],[.149,.135,-.139,.088],
      [.183,jaw*1.23,-.111,.017],[nose-.022,jaw*.71,-.092,-.013,0,trim],
      [nose,0,-.049,-.049]],c,{n:20,back:shade(c,1.156),belly:trim,bib:bear?-.96:-.184});
    if(bear)contour(m,[[.114,0,-.062,-.062],[.163,.124,-.139,.039],
      [.217,.117,-.137,.018],[.282,.082,-.107,-.004],[.309,0,-.056,-.056]],
      trim,{belly:shade(trim,.887),n:14});
    whiskerPad(m,p,skin,c,trim,bear,hare,loris);
    for (const d of sides) {
      if(hare)hareEar(m,p,d,c,reach,fan);
      else if(key!=='lychee_glider'){
        m.group(d*.149,.134,-.06,.453*d,()=>{
          pinna(m,d,shrew?.072:squirrel?.083:.061,bear?.059:loris?.046:.076,c,bear?0xa6603d:rose,glide?.874:.063);
        },.488+.512*reach,-.248-.201*hit,-d*(.292*fan+.103*step+(p.form?.stage==='elder'?.516:0)));
      }
      if(loris){
        if(old||habitat)for(let j=0;j<3;j++)lock(m,.158*d,.029-j*.036,.05,
          d*(senior?.116:.073),-.057-j*.024,-.075,.041,old?0xd8b997:c,pearl);
        rosette(m,skin,.13,.978*d,.071,.836,pearl,shade(c,.436));
      }
      if(shrew)rosette(m,skin,.103,d*1.179,.097,.508,0xffdb88,0x72331b);
      const [x,v,w]=skin(bear?.148:loris?.151:.137,d*(loris?.988:bear?1.003:1.212),loris?.004:-.002);
      const r=loris?.058:bear?.034:shrew?.048:squirrel?.042:.037;
      m.group(x,v,w,d*(loris?.613:.829),()=>{
        if(key==='dawn_mochi_hare'||key==='radish_hare')return joyfulEye(m,c);
        m.ellipsoid(0,0,-.009,r*1.211,r*1.191,.017,shade(c,.461),10,6);
        iris(m,0,0,.001,r,0x97562e,0xfff7ea,.939);
        if(bear||key==='fernfoot_hare')m.curve([[-.038*d,.016,.004,.001,dark],
          [0,.03,.007,.007,dark],[.052*d,.047,-.014,.002,dark]],6);
      });
      if(!bear)rosette(m,skin,.119,1.918*d,.034,.148,0xf99689);
      if(!m.coarse&&hare)for(let j=-1;j<=1;j++)m.curve([[.044*d,-.056,nose-.027,.003,trim],
        [.111*d,-.044+.014*j,nose-.007,.002,trim],[.192*d,-.053+.036*j,nose-.029,.0003,trim]],5);
      m.curve([[0,-.059,nose,.004,dark],[.012*d,-.078,nose-.001,.005,dark],
        [jaw*.514*d,-.088,nose-.012,.005,dark],[jaw*.883*d,-.066,nose-.031,.001,dark]],5);
    }
    surface(m,finish.wet,()=>m.ellipsoid(0,-.041,nose-.006,bear?.051:.029,
      bear?.037:.02,bear?.032:.019,hare?0xe77d7b:dark,10,6));
    groveHead(m,p,c);
    if(squirrel&&old)for(const d of sides)for(let i=0;i<3;i++){
      const x=d*(.107+.02*i);
      lock(m,x,.141,-.047,.071*d,senior?.171:.078,-.091+.015*i,.025,c,trim);
    }
    if(bear&&old)for(const d of sides)for(let i=0;i<5;i++){
      const x=d*(.112+.019*i),a=i/5;
      lock(m,x,.109-.17*a,.014,.077*d,-.141-.046*a,-.097,.052,c,senior?0xaa6833:0xc88846);
    }
    if(bear){
      for(const d of sides){
        m.curve([[.086*d,-.046,.217,.002,dark],[d*.026,-.103,.291,.009,dark],
          [0,-.099,.299,.009,dark]],6);
        if(old&&!ancient){
          for(let j=0;j<4;j++){
            const x=(.115+.016*j)*d,z=.097-j*.018;
            lock(m,x,-.062,z,d*(.072-.009*j),-.136+.024*j,-.087,.042,0xc49e77,pearl);
            lock(m,x*.426,.068,z+.031,d*.099,.031-.008*j,-.003,.019,0xcbb098,pearl);
          }
        }else if(ancient)for(let j=0;j<4;j++){
          const x=(.117+.019*j)*d,y=.047-j*.023;
          lock(m,x,y,.102,d*.041,-.141+j*.012,-.11,.033,c,0xc08f73);
        }
      }
      if(!old)m.ellipsoid(0,-.112,.284,.034,.023,.016,0xed7487,9,6);
    }
    if(key==='jade_hare')m.group(0,.133,.128,0,()=>crescent(m),.871,-.452,.107);
    if(key==='comet_hare')m.group(0,.117,.132,0,()=>badge(m,0,0,0,.062,gold,5),1,-.412);
  },loris?1.107:squirrel?(old?1.029:1.148):shrew?.964:bear&&old?1.069:key==='cloud_dome_bunny'?1.087:1,
    (nectar?.171:bear?-.106:loris?old?-.17:-.063:shrew?.093:key==='dawn_mochi_hare'||key==='radish_hare'?-.211:hare?-.082:.012)+.094*hit,.05*step);
}
