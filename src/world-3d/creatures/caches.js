// The food thieves carry their prize between the forepaws. Their visual
// landmarks stay readable in profile as well as head on.
import {contour,marking,rosette} from './contour.js';
import {glideWeb} from './canopy.js';
import {span} from './roost.js';
import {ruff,haunch} from './detail.js';
import {paddedFoot} from './paws.js';
import {pinna} from '../../preview-3d/models/pelage.js';
import {sides,dark,pearl,shade,iris,rose} from './shapes.js';

import {rigid} from '../../preview-3d/models/figure.js';
import {vaneTip} from './vanes.js';

// The civet has a narrow striped flag. The bearcat coils its muscular,
// prehensile tail behind the shoulders. Both keep their balance with it.
function ringtail(m,p,c,k,cat,baker,otter){
  const u=.067*Math.sin(4.35*p.t);
  // The seated otter draws its tail round the haunch as it crouches.
  const brace=.089*p.prep+.012*p.drive;
  const body=otter?[[0,-.08,-.118,.139],[.111,-.203+.69*brace,-.289,.116],
    [.241,-.281+brace,-.314,.092],[.392+u,-.301+brace,-.221,.074],
    [.453+u,-.318+brace,-.028,.049],[.407+u,-.296+brace,.101,.034],
    [.316+u,-.248+1.23*brace,.168,.003]]:
    baker?[[0,.022,-.307,.088],[-.151,.065,-.497,.096],[-.282,.216,-.544,.114],
      [-.294+u,.411,-.548,.118],[-.191+u,.588,-.534,.132],[-.017+u,.675,-.517,.126],
      [.167+u,.657,-.5,.098],[.261+u,.552,-.482,.071],[.252+u,.454,-.479,.053],
      [.182+u,.397,-.461,.034],[.136+u,.429,-.426,.004]]:
    cat?[[0,.02,-.286,.038],[-.126,.036,-.543,.093],[-.317,.161,-.604,.101],
      [-.391+u,.321,-.588,.099],[-.361+u,.492,-.552,.102],[-.211+u,.577,-.513,.098],
      [-.041+u,.576,-.492,.082],[.069+u,.512,-.471,.064],[.114+u,.411,-.442,.043],
      [.089+u,.379,-.413,.017]]:
    [[0,-.031,-.299,.081],[.136,.016,-.528,.081],[.241,.177,-.599,.109],
      [.262+u,.354,-.536,.141],[.157+u,.489,-.436,.162],[-.066+u,.538,-.392,.121],
      [-.239+u,.432,-.364,.105],[-.293+u,.308,-.339,.073],[-.227+u,.237,-.312,.026],
      [-.195+u,.248,-.327,.004]];
  const coat=shade(c,.862);
  m.curve(body.map(([x,y,b,r],i)=>[x,y,b,r,cat?i%2?dark:k:baker?coat:c]),12);
  if(m.coarse||otter||cat)return;
  for(let i=1;i<body.length-1;i++){
    const [x,y,z,w]=body[i],next=body[i+1],prev=body[i-1];
    const ax=next[0]-prev[0],ay=next[1]-prev[1],len=Math.hypot(ax,ay)||1;
    for(let j=0;j<7;j++){
      const a=(j+.31*i)*2*Math.PI/7,wave=Math.sin(a)*w;
      const delta=[wave*ay/len,-wave*ax/len,w*Math.cos(a)];
      const point=(f,s,r,col)=>[...delta.map((o,k)=>body[i][k]*(1-f)+next[k]*f+s*o),r*w,col];
      const tip=shade(c,baker?1.14:1.228);
      m.sweep([point(-.21,.606,.198,coat),point(.016,.888,.324,c),
        point(.406,1.101,.196,c),point(.846,1.206,.002,tip)],5,true);
    }
  }
}

function face(m,p,s){
  const {cat,baker,otter,bat,glide}=s;
  const {c,k}=p;
  const width=baker?.258:otter?.248:cat?.174:bat?.172:.187;
  const nose=bat?.168:glide?.187:otter?.219:cat?.266:.224;
  const h=glide?.172:otter?.182:baker?.196:cat?.162:.154;
  const under=baker?0x9a807f:otter?0xffecd2:cat?0xffefdc:k;
  const skin=contour(m,[[-.235,0,0,0],[-.171,width*.746,-.119,.123],
    [-.052,width,-.164,h],[.032,width,-.173,h],
    [.098,width*.916,-.144,h*.776,-.119],[.154,width*.741,-.128,.042,-.091],
    [nose*.889,width*.481,-.102,.002,0,under],[nose-.004,.039,-.092,-.019],
    [nose,0,-.054,-.054]],c,{n:20,bib:baker?-.778:-.336,belly:under,back:shade(c,1.18)});
  for(const d of sides){
    const x=d*(width-.034);
    m.group(x,bat?.162:otter?.072:cat?.136:.133,-.057,.497*d,()=>{
      pinna(m,d,bat?.087:otter?.042:cat?.093:.079,bat?.164:glide?.094:cat?.111:otter?.047:.081,
        c,otter?0x673834:rose,bat||cat?.878:.196);
    },1,-.233,-d*(bat?.287:.47));
    const orbit=bat?1.078:glide?.927:otter?1.088:1.005;
    const place=bat?.136:glide?.134:otter?.133:.134;
    const [u,y,z]=skin(place,d*orbit);
    if(cat||baker||bat)rosette(m,skin,.123,d*orbit,.078,.573,baker?shade(c,.563):dark);
    if(cat||glide)marking(m,skin,[[-.128,d*.437,.001],[.032,d*.44,.029],
      [.103,d*.399,.033],[.149,d*.31,.002]],cat?dark:pearl);
    if(!cat&&!baker)rosette(m,skin,.154,orbit*d,otter?.036:.045,otter?.321:.594,under);
    if(baker)for(let i=-1;i<2;i++){
      const y=.096-.029*i;
      vaneTip(m,[.068*d,y,.04],[.057*d,y+.099,.015],
        [d*(.079-.021*i),y+.105,-.127-.024*i],[.041,.036,.01],
        c,shade(c,1.077),[0,1,0]);
    }
        m.group(u,y+.007,z,d*.523,()=>{
      const r=glide?.048:baker?.046:otter?.045:.043;
      m.ellipsoid(0,0,-.011,r*1.433,r*1.216,.022,dark,10,6);
      iris(m,-.005*d,0,.012,r,bat?0x902b17:0xea9431,0xffffeb,bat?.684:.823);
      const pen=baker?0x332738:otter?0x622e21:cat?0x34253a:shade(c,.664);
      m.curve([[-.069*d,.004,.052,.004,pen],[-.022*d,.029,.044,.016,pen],
        [.025*d,.051,.025,.017,pen],[.081*d,.061,-.014,.002,c]],7);
      if(cat||glide) m.curve([[-.052*d,.032,.044,.002,pearl],
        [-.029*d,.057,.037,.011,pearl],[.061*d,.081,-.017,.001,pearl]],6);
    });
    const trim=baker?0x887481:under;
    ruff(m,x*.914,-.04,.106,d*.92,d*.21,baker?.101:.069,baker?.109:.059,c,trim,5);
    if(baker||otter||bat)for(let j=0;j<4;j++){
      const x=d*width,y=.023-.026*j;
      vaneTip(m,[x*.693,y,.103],[x*.991,y-.047,.135-j*.031],
        [x*((otter?1.146:1.266)-.047*j),y-.062,.071-j*.039],[.021*d,.027,.01],
        otter?under:c,otter?0xfff7df:bat?0xe77b31:0x97838d);
    }
    m.ellipsoid(d*.045,-.066,nose-.018,otter?.084:.059,.048,.051,trim,10,6);
    if(!glide&&!bat)for(let j=-1;j<=1;j++){
      m.curve([[d*.069,-.069+.009*j,nose+.026,.002,dark],
        [d*.154,-.048+.024*j,nose+.016,.003,pearl],
        [d*(baker?.311:.268),-.061+.051*j,nose-.025,.0003,pearl]],5);
    }
  }
  m.ellipsoid(0,-.033,nose+.021,.04,.027,.026,cat?0x933e49:dark,11,6);
  m.ellipsoid(-.013,-.022,nose+.046,.009,.004,.003,pearl,6,4);
  if(bat||otter||glide){
    m.ellipsoid(0,-.108,nose-.003,.067,.047,.021,dark,11,6);
    m.ellipsoid(0,-.128,nose+.012,.042,.019,.014,rose,10,5);
    if(bat)for(const d of sides)m.frustum(d*.038,-.104,nose+.019,.003,.012,.036,pearl,6);
  }else m.curve([[-.052,-.094,nose+.01,.002,dark],[0,-.111,nose+.021,.008,dark],
    [.063,-.084,nose+.019,.002,dark]],6);
}
export function cacheRaid(m,p,snack,bell){
  const {key,c,k,step,t,drive,prep}=p;
  const cat=key==='my_bell_civet',baker=key==='my_bakery_binturong',otter=key==='my_kaya_otter';
  const bat=key==='id_durian_bat',glide=key==='my_nutmeg_glider',air=glide||bat;
  const h=(air?.637+.075*Math.sin(t*6):otter?.384:baker?.323:.371)+.034*Math.abs(step)-.058*prep;
  const head=cat?.171:glide?.207:bat?.227:otter?.321:.142;
  const reach=cat?.419:otter?.132:bat?.172:glide?.231:.254;
  const w=cat?.144:glide?.183:bat?.159:otter?.218:.238;
  const stepZ=.084*step;
  m.group(0,h,drive*.139,0,()=>{
    const skin=contour(m,otter?[
      [-.292,0,-.129,-.129],[-.223,.129,-.26,.059],[-.133,.204,-.291,.184],
      [.017,.214,-.243,.254],[.117,.207,-.213,.219],[.198,.176,-.139,.196],
      [.237,.121,-.091,.139],[.261,0,.023,.023]]:[[-.463,0,-.041,-.041],[-.344,w*.827,-.109,.104],
      [-.193,w,-w,w],[-.067,w*.879,-w*.88,w*.886],[.037,w,-w*.823,w*.942],
      [.174,w*.812,-.089,.179],[.244,w*.443,-.021,.171],[.291,0,.072,.072]],c,
      {n:20,belly:k,bib:baker?-.752:-.321,back:shade(c,1.086)});
    if(otter||bat){
      const c0=otter?0xffe3b5:0xf19a3a;
      m.ellipsoid(0,.037,.183,.179,.212,.081,c0,14,9);
      for(const d of sides){
        ruff(m,d*.091,.154,.239,d*.68,d*.297,.079,.072,c0,k,6);
        ruff(m,d*(bat?.127:.164),.121,.102,d*.829,d*.34,.088,.131,bat?0xde6b28:c,c0,6);
      }
    }
    if(!bat)ringtail(m,p,c,k,cat,baker,otter);
    m.curve([[0,.032,.039,w*.921,c],[0,.141,reach*.601,w*.797,c],
      [0,head-.061,reach+.071*drive,w*.718,c]],11);
    for(const d of sides){
      if(bat)m.group(0,.019,-.04,0,()=>span(m,p,d,c,0x97456a,0x582333),1.13);
      if(glide){
        const wrist=[d*.541,.283+.117*Math.sin(t*5)-.13*drive,.103],foot=[d*.32,-.252,-.253];
        glideWeb(m,p,d,wrist,foot,0,c);
        m.curve([[d*.119,.043,-.19,.059,c],[d*.215,-.062,-.222,.051,c],[...foot,.031,c]],7);
        m.group(...foot,d*2.342,()=>paddedFoot(m,0,0,0,.043,c));
        paddedFoot(m,...wrist,.041,c);
      }
      if(!air){
        const v=-h+.057+.118*Math.max(0,step*d);
        const z=(otter?.097:-.291)+stepZ*d;
        haunch(m,d*w*.683,.011,-.198,d*.157,v,z,cat?.067:.082,c,false,d,!cat);
        paddedFoot(m,.157*d,v,z,cat?.074:.083,cat?dark:shade(c,.717),.061);
      }
      if(glide)continue;
      const loc=otter?[d*.188,.026+.045*drive,.38+.163*drive]:cat?[.138*d,-h+.054+.083*Math.max(0,-step*d)+.127*drive,.257-stepZ*d+.192*drive]:
        [d*(bat?.092:.187),bat?-.072+.096*drive:-.081+.083*drive,(bat?.379:.447)+.157*drive];
      if(cat){
        haunch(m,d*.129,-.026,.129,...loc,.067,c,true,d);
        paddedFoot(m,...loc,.072,dark,.213);
        for(let j=0;j<6;j++){
          const z=-.351+.099*j;
          rosette(m,skin,z+.021,d*(1.508+.171*(j%2)),.029,.246,dark);
          rosette(m,skin,z,d*(.87+.126*(j%3)),.034,.199,dark);
          if(j>0&&j<6)rosette(m,skin,z+.027,d*(.364+.103*(j%2)),.026,.179,shade(c,.424));
        }
      }else{
        const r=air?.041:.069;
        m.curve([[d*.119,bat?-.038:.066,bat?-.114:.066,r*1.569,c],
          [d*(bat?.142:.222),bat?-.202:-.059,.109,r*1.15,c],
          [loc[0]*1.13,loc[1],loc[2]-.088,r,c],[...loc,r*.671,c]],8);
        m.group(...loc,(otter?-.561:-.74)*d,()=>paddedFoot(m,0,0,0,r,c,.053),1,otter?-.059:.451);
      }
      if(baker)for(let i=0;i<4;i++){
        const z=-.239+.121*i;
        for(let j=0;j<4;j++){
          const x=.114+.037*j,y=.149-.064*j;
          vaneTip(m,[x*d*.73,y,z],[x*d,y+.044,z-.052],
            [(x+.037)*d,y+.026-.034*j,z-.153],[.021*d,.046,.02],
            c,shade(c,1.114),[d,1,0]);
        }
      }
    }
    if(!cat){
      const y=glide?.132-.04*drive:otter?.039+.051*drive:bat?-.137+.084*drive:-.107+.081*drive;
      const z=glide?.414+.096*drive:otter?.377+.16*drive:.412+.158*drive;
      m.group(0,y,z,0,()=>snack(m,key),glide?.917:1,
        otter?.127+.27*drive:glide?.182:-.206+.29*drive,.081*step);
    }
    else{
      const z=.461+.09*drive;
      m.curve([[-.098,.087,z-.157,.029,0x7a1c25],[-.131,-.044,z-.019,.022,0xcb3043],
        [0,-.076,z+.057,.027,0xcb3043],[.131,-.044,z-.019,.022,0xcb3043],[.098,.087,z-.157,.029,0x7a1c25]],7);
      for(let j=-1;j<=1;j++)m.group(j*.11,-.071+.021*j*j,z+.045-.051*j*j,0,()=>{
        bell(m,0,-.094,0,.062);
      },1,.211*Math.sin(6*t+j)+.374*drive,.202*step+.24*j);
    }
    m.group(0,head-.041*drive,reach+.097*drive,.084*Math.sin(t*3),()=>{
      rigid(m,'thief/head/'+key,q=>face(q,p,{cat,baker,otter,bat,glide}),m.coarse);
    },baker?1.083:1,.114*drive,.049*step);
  },1,-.073*prep+.049*drive);
}
