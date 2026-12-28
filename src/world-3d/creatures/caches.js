// The food thieves carry their prize between the forepaws. Their visual
// landmarks stay readable in profile as well as head on.
import {contour,marking,rosette} from './contour.js';
import {glideWeb} from './canopy.js';
import {span} from './roost.js';
import {ruff,haunch} from './detail.js';
import {paddedFoot} from './paws.js';
import {pinna} from '../../preview-3d/models/pelage.js';
import {sides,dark,pearl,shade,iris,rose} from './shapes.js';

function ringtail(m,p,c,k,cat,baker,otter){
  const u=.066*Math.sin(4.35*p.t);
  const z=otter?-.211:.596;
  const body=otter?[[0,-.032,-.179,.134],[-.114,-.157,-.368,.103],
    [-.256,-.263,-.453,.092],[-.376+u,-.296,-.329,.081],
    [-.391+u,-.274,-.064,.056],[-.337+u,z,.161,.024],[-.301,z+.076,.207,.003]]:
    [[0,-.012,-.287,.061],[-.061,.014,-.493,.073],
    [-.164,.146,-.628,.101],[-.234+u,.36,-.648,baker?.114:.123],
    [-.211+u,z-.036,-.569,baker?.106:.122],[-.083+u,z+.041,-.448,.1],
    [.073+u,z+.023,-.298,.081],[.132+u,z-.059,-.223,.059],[.096+u,z-.099,-.174,.003]];
  if(!otter)for(let i=1;i<body.length;i++){
    const a=i/(body.length-1);
    if(baker){
      body[i][0]+=.31*a*a;
      body[i][1]+=.06*Math.sin(a*5.1);
      body[i][2]-=.18*a*a;
    }else if(cat){
      body[i][0]+=.12*Math.sin(5.28*a);
      body[i][1]-=.093*a;
      body[i][2]-=.216*a;
      body[i][3]*=.739;
    }else{
      body[i][0]+=.421*a;
      body[i][1]-=.234*a*a;
      body[i][0]+=.159*Math.sin(5*a+.583)*a;
      body[i][2]-=.173*a;
    }
  }
  const coat=shade(c,.857);
  m.curve(body.map(([x,y,b,r],i)=>[x,y,b,r,cat?i%2?dark:k:i===body.length-1?k:coat]),12);
  if(!m.coarse&&!otter)for(let i=1;i<body.length-1;i++){
    const [x,y,z,w]=body[i];
    const [u,h,v]=body[i+1];
    const pen=cat?(i%2?dark:k):c;
    const count=baker?9:6;
    for(let j=0;j<count;j++){
      const a=(j+.291*i)*2*Math.PI/count,d=w*Math.sin(a),e=w*Math.cos(a);
      m.sweep([[x+d*.53,y,z+e*.73,.027,pen],[x+d,y+.013,z+e,.026,pen],
        [x*.33+u*.67+d*1.07,y*.33+h*.67+.039,z*.33+v*.67+e*1.064,.001,shade(pen,1.148)]],5,true);
    }
  }
}
function face(m,p,s){
  const {cat,baker,otter,bat,glide}=s;
  const {c,k}=p;
  const width=baker?.24:otter?.219:cat?.179:.183;
  const nose=bat?.189:glide?.219:otter?.238:cat?.313:.254;
  const h=glide?.169:otter?.149:.183;
  const under=baker?0x9a807f:k;
  const skin=contour(m,[[-.235,0,0,0],[-.171,width*.746,-.119,.123],
    [-.052,width,-.164,h],[.032,width,-.173,h],
    [.098,width*.916,-.144,h*.776,-.119],[.154,width*.741,-.128,.042,-.091],
    [nose*.889,width*.481,-.102,.002,0,under],[nose-.004,.039,-.092,-.019],
    [nose,0,-.054,-.054]],c,{n:20,bib:baker?-.778:-.336,belly:under,back:shade(c,1.18)});
  for(const d of sides){
    const x=d*(width-.039);
    m.group(x,bat?.169:otter?.073:.122,-.082,.656*d,()=>{
      pinna(m,d,bat?.094:otter?.042:.066,bat?.172:glide?.093:cat?.12:otter?.041:.062,
        c,otter?0x673834:rose,bat||cat?.878:.196);
    },1,-.233,-d*(bat?.287:.47));
    const orbit=bat?1.158:glide?.951:1.104;
    const place=bat?.129:glide?.126:.135;
    const [u,y,z]=skin(place,d*orbit);
    if(cat||baker||bat)rosette(m,skin,.123,d*orbit,.078,.573,baker?shade(c,.563):dark);
    if(cat)marking(m,skin,[[-.1,d*.437,.001],[.032,d*.44,.016],
      [.103,d*.399,.021],[.221,d*.31,.002]],k);
    m.group(u,y,z,d*.721,()=>{
      const r=glide?.039:otter?.036:.032;
      m.ellipsoid(0,0,-.011,r*1.433,r*1.216,.022,dark,10,6);
      iris(m,0,0,.011,r,bat?0x902b17:0x995634,0xffffeb,bat?.518:.823);
      const bend=cat||baker||otter?1:-.19;
      m.curve([[-.041*d,.027-bend*.017,.009,.004,dark],[-.009*d,.037,.006,.009,dark],
        [.037*d,.038+bend*.011,-.001,.013,shade(c,.531)],[.064*d,.042+bend*.031,-.024,.001,c]],6);
    });
    const trim=baker?0x887481:under;
    ruff(m,x,-.023,.114,d*1.11,.38,baker?.101:.069,baker?.156:.086,c,trim,7);
    if(baker)for(let j=0;j<3;j++){
      ruff(m,d*.193,.047-j*.041,.014-j*.043,d*1.031,d*.814,.083,.126,c,0xd1b598,5);
    }
    m.ellipsoid(d*.046,-.067,nose-.024,.061,.041,.051,trim,9,5);
    if(!bat&&!glide)for(let j=-1;j<=1;j++){
      m.curve([[d*.069,-.069+.009*j,nose+.011,.002,dark],
        [d*.154,-.048+.024*j,nose+.016,.003,pearl],
        [d*(baker?.311:.268),-.061+.051*j,nose-.025,.001,pearl]],5);
    }
  }
  m.ellipsoid(0,-.043,nose+.01,.037,.022,.02,dark,9,5);
  m.curve([[-.054,-.097,nose,.002,dark],[0,-.111,nose+.011,.01,dark],[.049,-.089,nose,.002,dark]],6);
  if(bat)for(const d of sides)m.frustum(d*.031,-.108,nose+.009,.003,.012,.041,pearl,6);
}
export function cacheRaid(m,p,snack,bell){
  const {key,c,k,step,t,drive,prep}=p;
  const cat=key==='my_bell_civet',baker=key==='my_bakery_binturong',otter=key==='my_kaya_otter';
  const bat=key==='id_durian_bat',glide=key==='my_nutmeg_glider',air=glide||bat;
  const h=(air?.602+.083*Math.sin(t*6):otter?.371:baker?.312:.347)+.034*Math.abs(step)-.058*prep;
  const head=cat?.137:glide?.193:bat?.181:otter?.338:.159;
  const reach=cat?.376:otter?.153:bat?.149:.25;
  const w=cat?.166:glide?.161:bat?.131:otter?.201:.224;
  const stepZ=.084*step;
  m.group(0,h,drive*.139,0,()=>{
    const skin=contour(m,[[-.463,0,-.041,-.041],[-.344,w*.827,-.109,.104],
      [-.193,w,-w,w],[-.067,w*.879,-w*.88,w*.886],[.037,w,-w*.823,w*.942],
      [.174,w*.812,-.089,.179],[.244,w*.443,-.021,.171],[.291,0,.072,.072]],c,
      {n:20,belly:k,bib:baker?-.752:-.321,back:shade(c,1.086)});
    if(otter)for(const d of sides){
      ruff(m,d*.092,.208,.235,d*.68,.247,.079,.072,shade(c,1.221),k,7);
      ruff(m,d*.158,.174,.088,d*1.19,.37,.106,.178,c,shade(c,1.299),7);
    }
    if(!bat)ringtail(m,p,c,k,cat,baker,otter);
    m.curve([[0,.032,.039,w*.921,c],[0,.141,reach*.601,w*.797,c],
      [0,head-.061,reach+.071*drive,w*.718,c]],11);
    for(const d of sides){
      if(bat)span(m,p,d,c,0x97456a,0x582333);
      if(glide){
        const wrist=[d*.536,.185+.092*Math.sin(t*5)-.13*drive,.121],foot=[d*.313,-.152,-.267];
        glideWeb(m,p,d,wrist,foot,0,c);
        m.curve([[d*.119,.043,-.19,.059,c],[d*.215,-.062,-.222,.051,c],[...foot,.031,c]],7);
        m.group(...foot,d*2.342,()=>paddedFoot(m,0,0,0,.043,c));
        paddedFoot(m,...wrist,.041,c);
      }
      if(!air){
        const v=-h+.057+.118*Math.max(0,step*d);
        const z=(otter?.003:-.291)+stepZ*d;
        haunch(m,d*w*.683,.011,-.198,d*.157,v,z,cat?.067:.082,c,false,d,!cat);
        paddedFoot(m,.157*d,v,z,cat?.074:.083,cat?dark:shade(c,.717),.061);
      }
      if(glide)continue;
      const loc=cat?[.138*d,-h+.054+.083*Math.max(0,-step*d)+.127*drive,.257-stepZ*d+.192*drive]:
        [d*(bat?.124:.147),-.108+.083*drive,.352+.161*drive];
      if(cat){
        haunch(m,d*.129,-.026,.129,...loc,.067,c,true,d);
        paddedFoot(m,...loc,.072,dark,.213);
        for(let j=0;j<7;j++){
          const z=-.353+.089*j;
          rosette(m,skin,z,d*(.87+.126*(j%3)),.034,.199,dark);
          if(j>0&&j<6)rosette(m,skin,z+.027,d*(.364+.103*(j%2)),.026,.179,shade(c,.424));
        }
      }else{
        const r=air?.041:.058;
        m.curve([[d*.119,bat?-.038:.066,bat?-.114:.066,r*1.569,c],
          [d*(bat?.142:.222),bat?-.202:-.059,.109,r*1.15,c],
          [loc[0]*1.13,loc[1],loc[2]-.088,r,c],[...loc,r*.671,c]],8);
        m.group(...loc,-.9*d,()=>paddedFoot(m,0,0,0,r,c,.053),1,.51);
      }
      if(baker)for(let i=0;i<4;i++){
        ruff(m,.179*d,.093,-.26+.126*i,1.42*d,.431,.077,.228,c,shade(c,1.204),6);
      }
    }
    if(!cat)m.group(0,glide?-.032-.04*drive:-.124+.081*drive,glide?.411+.087*drive:.364+.171*drive,0,()=>snack(m,key),glide?.893:1,-.206+.29*drive,.081*step);
    else{
      m.curve([[-.116,.064,.283,.021,0x7a1c25],[0,-.097,.414,.027,0xcb3043],[.116,.064,.283,.021,0x7a1c25]],7);
      for(let j=-1;j<=1;j++)bell(m,j*.104,-.128+.014*j*j,.425-.041*j*j,.064);
    }
    m.group(0,head-.041*drive,reach+.097*drive,.084*Math.sin(t*3),()=>{
      face(m,p,{cat,baker,otter,bat,glide});
    },baker?1.083:1,.114*drive,.049*step);
  },1,-.073*prep+.049*drive);
}
