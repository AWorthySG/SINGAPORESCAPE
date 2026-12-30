import {hornProfile,poll,withers,graze} from '../forms/hoofstock.js';
import {proboscis,saddleMarkings} from './saddle.js';
import {ruff,brow} from './ruff.js';
import {tines,cloudTail} from './tines.js';
import {guardHair} from '../forms/coat.js';
import {finish,surface} from '../../preview-3d/surfaces.js';
import {pinna} from '../../preview-3d/models/pelage.js';
import {haunch,hoof} from './detail.js';
import {contour,rosette,marking} from './contour.js';
import {pastureTrim,earsAndHorns} from './fur.js';
import {antlerOrnament,flank} from './forestTrim.js';
import {dark,pearl,gold,sides,iris,shade,lock} from './shapes.js';
import {bead,badge} from '../../preview-3d/models/figure.js';

function bell(m,h,z,wide){
  m.group(0,h,z,0,()=>{
    const r=wide?.169:.126;
    m.frustum(0,0,0,r,r+.004,.044,0xbd3632,15);
    surface(m,finish.metal,()=>m.group(0,0,r,0,()=>{
      m.lathe([[-.092,.059,.052,0x82402b],[-.081,.061,.053,gold],[-.044,.045,.036,gold],
        [-.023,.044,.035,0xf8b932],[-.01,.017,.011,gold],[-.007,0,0,0xffea98]],11,true,true);
      bead(m,0,-.1,0,.014,dark);
    }));
  },1,-.352);
}

function rack(m,d,antler,rare,bull,goat,qilin,form){
  if(hornProfile(m,d,form))return;
  const bone=qilin?0xf6a431:rare?0x79e3e4:0x966035;
  const base=shade(bone,.694),tip=shade(bone,1.564);
  if(antler){
    if(tines(m,d,form,bone,base,tip))return;
    m.curve([[d*.082,.091,.009,.026,base],[d*.119,.176,-.013,.031,bone],
      [d*.162,.268,-.034,.023,bone],[d*.248,.329,-.117,.019,bone],
      [d*.283,.414,-.179,.014,tip],[d*.273,.504,-.21,.001,tip]],8);
    m.curve([[d*.142,.219,-.019,.018,base],[d*.094,.286,.022,.014,bone],
      [d*.071,.382,.081,.001,tip]],7);
    m.curve([[d*.215,.308,-.092,.017,bone],[d*.302,.361,-.051,.013,bone],
      [d*.362,.439,-.041,.001,tip]],7);
    m.curve([[d*.265,.371,-.144,.013,bone],[d*.211,.431,-.114,.009,bone],
      [d*.192,.487,-.086,.001,tip]],6);
    if(rare&&!qilin)bead(m,.273*d,.504,-.21,.024,0xe793ed);
    return;
  }
  if(goat){
    m.curve([[d*.079,.093,-.006,.036,base],[d*.089,.182,-.048,.033,bone],
      [d*.134,.244,-.157,.019,tip],[d*.129,.211,-.251,.001,pearl]],8);
  }else if(bull){
    const span=.329+.134*(form?.fan??1);
    const height=.132*(form?.reach??1);
    const hue=form?.habitat==='pale'?0x918876:0x645350;
    m.curve([[d*.096,.068,-.037,.067,0x383337],[d*.172,.124,-.114,.078,hue],
      [d*span*.694,.119,-.213,.071,0x8b7764],[d*span*.927,.134,-.23,.057,0xb89d73],
      [d*span,.179,-.151,.042,0xcbad83],[d*span*.924,.144+height*.711,-.027,.024,0xeace9c],
      [d*span*.781,.139+height,.058,.001,pearl]],11);
    if(!m.coarse)for(let i=0;i<6;i++){
      const u=i/6,x=.184+u*(span*.686-.184),z=-.127-u*.094;
      m.curve([[x*d,.12,z+.073,.007,hue],[x*d,.172,z+.052,.007,hue],
        [x*d,.191,z-.017,.006,hue],[x*d,.159,z-.057,.003,hue]],4);
    }
  }else m.curve([[d*.097,.091,-.014,.048,0x9b6348],[d*.172,.169,-.024,.031,gold],
    [d*.226,.231,-.069,.017,0xffdda7],[d*.231,.296,-.061,.001,pearl]],8);
}

function head(m,p,c,tapir,cattle,goat,little,rare,bull){
  const {key,t}=p,antler=!little&&!goat&&!cattle&&!tapir;
  const {stage,habitat}=p.form||{};
  const deer=!cattle&&!tapir&&!goat;
  const width=cattle?.186:tapir?.152:deer?.153:.136;
  const nose=cattle?.119:tapir?.079:.064,z=cattle?.315:tapir?.269:deer?.276:.291;
  const lip=cattle?bull?0x805f53:0xe7968c:tapir?c:0xffdfb0;
  const mask=key==='pine_shadow_hind'?0x653f3e:shade(c,.769);
  const skin=contour(m,[[-.17,0,.004,.004],[-.11,width*.811,-.117,.112],
    [-.031,width,-.133,.139],[.043,width*.953,-.13,.127],
    [.103,width*.819,-.153,.095,-.138],[.157,width*.669,-.172,.021],
    [z-.059,nose,-.183,-.043,0,lip],[z-.023,nose*.936,-.177,-.063,0,lip],
    [z,0,-.114,-.114]],c,{n:18,belly:tapir?c:cattle?lip:pearl,back:mask});
  for(const d of sides){
    m.group(d*width*.817,.089,-.027,d*.51,()=>{
      const white=tapir?pearl:c;
      pinna(m,d,tapir?.057:deer?.082:.059,tapir?.109:deer?.151:.112,white,key==='malayan_tapir'?shade(c,1.456):tapir?mask:0xcf8874,tapir?.11:.733);
    },tapir?(p.form?.habitat==='russet'?1.43:.63+(p.form?.fan??1)*.37):little&&habitat?1.346:stage==='elder'?1.191:1,-.273,
      -d*(graze(p)?.[7]??(tapir?(p.form?.stage==='elder'?.861:p.form?.stage==='ancient'?.279:.485):cattle?1.331:goat?1.721:habitat?.611:stage==='ancient'?.741:1.067+.066*Math.sin(t*4+d))));
    poll(m,p,d,c);
    antlerOrnament(m,key,d,t);
    earsAndHorns(m,p,d);
    if(antler||cattle||goat)surface(m,finish.horn,()=>rack(m,d,antler,rare,bull,goat,key==='celestial_qilin',p.form));
    if(deer)brow(m,c,mask,skin,d,little);
    const x=width*(deer?.767:.831),r=tapir?.023:deer?little?.036:.034:.028;
    m.group(d*x,.008,.086,(deer?.871:.972)*d,()=>{
      m.ellipsoid(0,0,-.004,deer?.048:.042,deer?.042:.032,.014,mask,11,5);
      iris(m,0,0,deer?.007:.001,r,rare?0x178677:0x814628,0xfffdf5,.912);
      m.curve([[-.042*d,.013,.001,.002,c],[-.017*d,.029,.009,.009,mask],
        [.019*d,bull?.043:deer?.041:.035,.001,.013,mask],[.052*d,.027,-.012,.001,c]],7);
      if(!tapir)m.curve([[-.046*d,-.009,.004,.002,pearl],[0,deer?-.04:-.032,.004,.007,pearl],
        [.049*d,-.013,-.009,.001,pearl]],6);
    });
    if(key==='thunder_tapir'){
      const bolt=[[.012,.313,.002],[.075,.911,.027],[.064,.782,.008],[.152,1.216,.022],[.128,1.193,.012],[.237,1.473,.005]];
      marking(m,skin,bolt.map(([u,a,w])=>[u,d*a,w]),0x32b2fa,.007);
      marking(m,skin,bolt.map(([u,a,w])=>[u,d*a,.382*w]),0x9efffa,.009);
    }
    if(!tapir&&!m.coarse)marking(m,skin,[[.044,.73*d,.002],[.071,1.103*d,.009],
      [.094,1.242*d,.001]],shade(c,1.208));
    if(!tapir){
      m.curve([[.003*d,-.15,z-.001,.004,dark],[nose*.59*d,-.151,z-.019,.005,dark],
        [d*nose*.838,-.139,z-.047,.001,dark]],5);
      m.ellipsoid(d*nose*.549,-.097,z-.011,cattle?.021:.009,.012,.009,dark,8,4);
    }
  }
  if(tapir&&key==='malayan_tapir')proboscis(m,p,c);
  else if(tapir){
    const spark=key==='thunder_tapir';
    const drop=.049*Math.sin(t*2)+.063*p.hit+(spark?.093:0);
    if(spark)for(const d of sides){
      m.sweep([[.079*d,-.055,.181,.004,0x60efff],[.071*d,-.094,.227,.013,0x03b7ff],
        [.054*d,-.127,.272,.008,0x89cfff],[.059*d,-.125,.308,.003,pearl]],5,true);
    }
    m.curve([[0,-.055,.169,.08,c],[0,-.091,.226,.085,c],[0,-.124,.292,.076,c],
      [0,-.178+.41*drop,.343,.057,c],[0,-.267+drop,.352,.046,shade(c,1.163)]],12);
    m.group(0,-.265+drop,.352,0,()=>{
      m.ellipsoid(0,0,0,.054,.026,.047,shade(c,1.213),10,6);
      for(const d of sides)m.ellipsoid(d*.019,-.016,.021,.011,.008,.014,dark,8,4);
    },1,.576);
  }else if(!cattle){
    m.ellipsoid(0,-.097,z-.006,.043,.027,.022,dark,11,6);
    if(goat)for(let j=-1;j<=1;j++)lock(m,.019*j,-.148,.241,.018*j,-.142+.021*j*j,-.036,.022,c,pearl);
    if(rare)badge(m,0,.107,.097,.053,gold);
  }
}

export function pasture(m,p) {
  const {key,t,step,hit}=p;
  const tapir=key.includes('tapir'),goat=/goat|sheep/.test(key),cattle=/cow|buffalo/.test(key);
  const little=/kancil|mouse_deer|brocket|fawn|hind/.test(key),rare=/qilin|aurora|glasshorn/.test(key);
  const bull=key.includes('buffalo');
  const c=key==='ginger_mouse_deer'?0xb35b27:key==='aurora_hart'?0x378c91:tapir?0x403751:key==='rainforest_brocket'?0xce7437:key==='ginger_grove_stag'?0xbb692a:key==='peppercorn_fawn'?0x935732:key==='pine_shadow_hind'?0x987355:goat||key.includes('cow')?0xffedcf:key==='celestial_qilin'?0xffbd38:p.c;
  const sock=rare?gold:0x433040;

  const {stage,habitat}=p.form||{};
  const mature=stage==='ancient',old=stage==='elder';
  const [body=0,elevate=0,ahead=0,yaw=0,angle=0,hoofLift=0,stance=0]=graze(p)||[];
  const extra=mature?.054:old?-.042:stage==='young'?-.084:habitat?.021:0;
  const fawn=key==='peppercorn_fawn',mouseling=key==='ginger_mouse_deer';
  const calm=fawn&&!p.windup?Math.max(0,1-p.walk-Math.max(0,Math.sin(p.swing*Math.PI))):0;
  const h=(fawn?.424-.242*calm:key==='kancil'?.401:mouseling?.46:key==='thunder_tapir'?.458:
    tapir?.392:bull?.471:cattle?.518:goat?.49:little?.462:.601)+extra+body+.025*Math.abs(step);
  const rest=(1-(p.walk||0))*(1-hit)*(p.windup?.38:1);
  const leap=key==='rainforest_brocket'||key==='jelly_deer';
  const tall=key==='aurora_hart'||key==='celestial_qilin';
  const highStep=hoofLift||(key==='aurora_hart'?.237:key==='celestial_qilin'?.136:key==='ginger_grove_stag'?.126:0);
  const r=bull?.287:tapir?.249:cattle?.241:goat?.174:key==='kancil'?.177:fawn?.167:little?.144:key==='glasshorn_stag'?.203:key==='ginger_grove_stag'?.163:.176;
  const hip=shade(c,.84),saddle=tapir?0xffeddb:c;
  const skin=contour(m,[[-.558,0,h,h],[-.498,r*.66,h-r*.513,h+.774*r,.152],
    [-.392,r*.914,h-r*.711,h+1.025*r,.066],[-.341,r*.973,h-r*.808,h+r*1.073],
    [-.321,r,h-r*.842,h+r*1.075,0,saddle],[-.167,r,h-r*.947,h+r,.128,saddle],
    [-.034,r,h-r,h+.956*r,.143,saddle],[.04,r*.976,h-1.03*r,h+.931*r,.049,saddle],
    [.071,r*.95,h-1.027*r,h+r*.955],[.179,r*.921,h-r*1.012,h+r*1.092],
    [.265,r*.797,h-r*.774,h+r],[.367,0,h,h]],c,{n:18,
    belly:tapir?hip:shade(c,1.293),back:hip,bib:tapir?-.92:-.541});
  withers(m,p,skin,c);
  if(key==='malayan_tapir')saddleMarkings(m,p,skin,c);
  if(!tapir)guardHair(m,p,skin,c,pearl,{width:cattle?1.021:little?.561:.817});
  if(bull){
    for(let i=-2;i<=2;i++){
      const x=i*.047;
      m.curve([[x,h+.073,-.068,.081,c],[x,h+.196,.054,.074,hip],
        [x,h+.272-.017*i*i,.121,.064,hip],[x,h+.243,.241,.037,c]],8);
    }
    for(let j=-2;j<=2;j++)lock(m,.037*j,h+.058,.281,.024*j,-.241+.013*j*j,.059,.039,c,hip);
  }
  for(const d of sides){
    if(key==='pine_shadow_hind'||p.form?.stock==='pine_shadow_hind'){
      for(let i=0;i<3;i++){
        const b=-.37+.081*i;
        marking(m,skin,[[b-.033,d*.16,.004],[b,d*.661,.021],
          [b+.064,d*1.15,.013],[b+.09,d*1.417,.001]],0x4a2921);
      }
      m.curve([[0,h+.032,-.43,.043,c],[d*.037,h+.129,-.546,.062,pearl],
        [d*.046,h+.216,-.517,.032,c],[d*.02,h+.251,-.46,.001,pearl]],6);
    }
    for(const a of sides){
      const front=a>0,k=step*d*a,z=front?.194:-.379,x=r*.687*d;
      const offset=leap?(front?.145+.085*d:-.156+.108*d):front&&d>0?highStep*.869:
        goat?.041*d*a:key==='glasshorn_stag'?.046*d:bull?.036*a:0;
      const reach=z+.157*k+(front?.091*hit:-.055*hit)+.025*d+(offset+stance*(front?d:-.499*d))*rest;
      const lift=Math.max(0,k)*.125+(front&&p.windup?.074:0)+
        (leap?front?.157-.056*d:.017+.016*d:front&&d>0?highStep:0)*rest;
      const size=cattle?.078:tapir?.074:goat?.051:little?.041:.048;
      if(fawn){
        // The knees fold back at rest. Keep the same joint count as the
        // character unfolds to run so a cached stride can carry the weight.
        const foot=reach+(front?.063:.397)*calm,elbow=z+(front?-.031:.093)*calm;
        const wrist=z+(front?.172:-.084)*calm;
        m.curve([[x,h,z,.079,c],[x*1.184,h*.803,elbow,.069,c],
          [x*1.175,h*.601,elbow*.427+wrist*.573,.056,c],
          [x*1.16,h*.488,wrist,.037,shade(c,1.138)],[x*1.124,lift+.058,foot,.026,pearl],
          [x*1.12,lift+.028,foot,.021,c]],9);
        hoof(m,x*1.12,lift,foot,size*1.073,sock);
      }else if(front&&(leap||highStep>.031&&d>0&&!cattle&&!tapir)){
        const r=size,tuck=leap?(d>0?.403:1):key==='ginger_grove_stag'?.476:Math.min(.864,highStep*7.3);
        const bend=tuck*rest,q=lift*(leap?.44:.414);
        const elbow=z+(reach-z)*.231-.066*rest;
        const joint=reach+.122*bend,l=.426*h+q;
        m.curve([[x,h+.029,z,.115,c],[x,h-.051,z-.012,.107,c],
          [x,h*.773+q*.317,elbow,r*1.323,c],
          [x,l+.043,elbow*.206+joint*.794,r*.912,c],[x,l,joint,r*1.023,shade(c,1.086)],
          [x,l-.043,joint-.009,r*.869,c],[x,lift+.069,reach+.019*bend,r*.676,c],
          [x,lift+.044,reach-.006,r*.773,c],[x,lift+.021,reach,r*.582,sock]],9);
        m.group(x,lift+.021,reach,0,()=>hoof(m,0,-.021,0,size*1.073,sock),1,bend*1.268);
      }else{
        haunch(m,x,h,z,x,lift+size*.644,reach,size,c,front,d,cattle||tapir);
        hoof(m,x,lift,reach,size*1.073,sock);
      }
    }
    if(!bull&&cattle)for(let i=0;i<3;i++)
      rosette(m,skin,-.309+.158*i,d*(1.248+.247*Math.sin(i*4)),.094,i===1?.391:.547,0x925134);
    flank(m,p,d,h,skin);
    pastureTrim(m,p,h,d,c);
    if(rare||key==='peppercorn_fawn'||key==='rainforest_brocket'||p.art==='wildform_ginger_mouse_deer'){
      for(let i=0;i<5;i++){
        rosette(m,skin,-.376+.132*i,d*(1.004+.187*(i%2)),.018,.099,rare?gold:pearl);
        rosette(m,skin,-.279+.091*i,d*(.507+.127*(i%2)),.017,.113,pearl);
      }
    }
  }
  const swish=.059*Math.sin(t*4.07);
  if(cattle||tapir){
    const drop=tapir?.166:.362;
    m.curve([[0,h+.084,-.441,.028,hip],[swish*.391,h-.07,-.554,.019,c],
      [swish,h-drop*.718,-.552,.012,hip],[swish,h-drop,-.507,.003,hip]],7);
    if(!tapir)lock(m,swish,h-drop*.727,-.552,.015,-.12,.048,.029,hip,0x493434);
  }else if(key==='celestial_qilin')cloudTail(m,p,h,c);
  else if(p.form?.stock!=='pine_shadow_hind')lock(m,0,h+.037,-.462,swish,.146,-.147,.061,c,pearl);
  const neck=p.form?.stock==='pine_shadow_hind'?.335:tapir?.116:bull?.157:cattle?.214:
    goat?.237:fawn?.228:mouseling?.176:key==='kancil'?.201:little?.248:key==='ginger_grove_stag'?.354:key==='aurora_hart'?.476:.398;
  const dz=hit*.166,z=.405+dz+ahead*rest+(key==='sambar_deer'?.092:goat?.063:tall?-.047:leap?.051:0)*rest;
  const tilt=angle+(old?.074:mature?-.089:0)+(habitat?-.059:0);
  const high=h+neck+(elevate-tilt+angle)*rest+(key==='sambar_deer'?-.093:goat?-.081:tall?.047:key==='glasshorn_stag'?-.024:0)*rest-(tapir?.08:little?.13:.209)*hit+(p.windup?.089:0);
  const wide=tapir||cattle?.144:little?.083:.102;
  if(!tapir&&!cattle&&!goat)ruff(m,h,z,high,r,wide,c,little);
  else m.curve([[0,h,.136,r*.691,c],[0,h+neck*.164,.201,r*.818,c],
    [0,(h+high)*.5,z*.714,wide*1.124,c],[0,high-.061,z-.076,wide,c],
    [0,high,z,wide*.887,c]],13);
  if(cattle||goat)bell(m,high-.139,z-.093,cattle);
  const glance=yaw||(goat?.246:tall?.171:key==='sambar_deer'?.293:key==='ginger_grove_stag'?.382:key==='glasshorn_stag'?-.209:cattle&&!bull?.076:0);
  m.group(.014*step,high,z,.07*Math.sin(t*2.71)+(glance+(old?.154:habitat?-.207:mature?.18:0))*rest,()=>head(m,p,c,tapir,cattle,goat,little,rare,bull),
    fawn?1.218:key==='ginger_grove_stag'?1.229:mouseling?1.023:little?1.072:cattle?1.116:goat?1.136:tall?1.038:tapir?1.052:1.151,
    (tapir&&key!=='thunder_tapir'?.063:bull?.138:fawn?-.144:mouseling?.141:leap?-.169:key==='sambar_deer'?.197:goat?.122:key==='ginger_grove_stag'?-.234:key==='aurora_hart'?-.168:-.042)+.25*hit+tilt*rest,.046*step-.193*glance);
}
