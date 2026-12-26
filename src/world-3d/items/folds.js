// Lantern Market paper models. The ridges have two different facets so an
// edge catches light while the player turns a sheet, puppet or hanging.
import {shade,bead,loop,hoop,sides,tau,gold,brass,teak,wood,pearl,jute,jade,ink,pink,
  badge,leaf,rosette} from './materials.js';
import {collection} from './collections.js';
import {imprint} from './imprints.js';

export function fold(m,from,to,width,c) {
  const [x,y,z]=from,[u,v,w]=to;
  const length=Math.hypot(u-x,v-y);
  if(length<.001)return;
  const left=width*(v-y)/length,top=width*(x-u)/length;
  const middle=[x*.487+u*.513,y*.487+v*.513,z*.487+w*.513];
  const ridge=[middle[0],middle[1],middle[2]+width*.587];
  for(const d of sides){
    const p=[middle[0]+d*left,middle[1]+d*top,middle[2]];
    const tint=d===1?c:shade(c,.769);
    m.tri(from,p,ridge,tint);m.tri(ridge,p,to,tint);
    m.tri(to,p,from,shade(tint,.931));
  }
}
function hanging(m,x,y,z,c,drop=.128) {
  loop(m,x,y+.054,z,.054,.083,.008,brass,12);
  m.rod(x,y,z,x,y-drop,z,.01,c,5);
}
function tassel(m,x,y,z,c,r=.095) {
  bead(m,x,y,z,.031,gold);
  m.frustum(x,y-.066,z,.046,.024,r,c,7);
  for(let i=0;i<6;i++)m.rod(x,y-.081,z,x+.039*Math.sin(tau*i/6),y-r-.095,z+.039*Math.cos(tau*i/6),.007,c,4);
}
export function wheel(m,line,t){
  const {c,accent:a,def:{key:k}}=line;
  const spinner=k==='windmill',compass=k==='compass';
  const n=spinner?5:compass?8:k==='seashell'?17:14;
  if(spinner)m.rod(-.167,.024,-.067,0,.636,-.042,.022,teak,7);
  const y=spinner?.511:.447;
  m.group(0,y,0,0,()=>{
    if(!spinner)for(const r of [.207,.263,.342])loop(m,0,0,-.013,r,r,.013,r>.316?gold:c,22);
    for(let j=0;j<n;j++)m.group(0,0,0,0,()=>{
      if(spinner){
        m.tri([0,0,0],[.291,.266,0],[.066,.382,.039],j%2?a:c);
        m.tri([.291,.266,0],[.097,.192,.133],[0,0,.006],shade(c,1.313));
      }else fold(m,[0,0,0],[0,compass&&j%2?.286:.4,.031],compass?.076:.048,j%2?a:c);
    },1,0,tau*j/n);
    m.ellipsoid(0,0,.077,.134,.132,.031,pearl,13,5);
    if(spinner)bead(m,0,0,.113,.051,gold);
    else imprint(m,line,0,0,.111,.118);
  },1,0,spinner?-(1.97*t+.537*Math.sin(1.71*t)):0);
}
function kite(m,line){
  const {c,accent:a}=line;
  m.group(0,.536,0,0,()=>{
    for(const d of sides){
      m.tri([0,.297,0],[.304*d,.033,0],[0,.033,.046],d<0?c:a);
      m.tri([0,.033,.046],[.304*d,.033,0],[0,-.347,0],d<0?a:c);
      m.rod(.308*d,.033,0,0,.033,.046,.009,wood,5);
      tassel(m,.298*d,.034,0,a,.058);
    }
    m.rod(0,-.354,0,0,.294,0,.013,teak,6);
    badge(m,0,.02,.067,.107,gold,5);
    m.curve([[0,-.338,0,.011,c],[-.104,-.393,.043,.013],[.029,-.463,.058,.013],[.034,-.507,.069,.007]],5);
  },1,-.259,.173);
}
function lantern(m,line,t){
  const {def:{key:k},c,accent:a}=line;
  const jar=k==='firefly',fruit=k==='pineapple';
  if(jar||fruit){
    if(jar){
      m.frustum(0,.369,0,.216,.221,.497,0x194564,16);
      for(let j=0;j<23;j++)m.group(0,.183+.014*j,0,j*2.4,()=>{
        bead(m,0,0,.222,(.022+.011*Math.sin(4.158*t+j*7)),j%3?a:pearl);
      });
      m.frustum(0,.099,0,.233,.228,.051,c,14);
      hoop(m,0,.607,0,.228,.017,gold);
      loop(m,0,.672,0,.158,.213,.016,brass,12);
    }
    for(let j=0;j<(jar?9:18);j++)m.group(0,.355,0,tau*j/(jar?9:18),()=>{
      if(jar)m.box(0,0,.226,.024,.531,.014,c);
      else{
        for(let i=-1;i<=1;i++)m.group(0,.167*i,i?.122:.158,0,()=>{
          fold(m,[0,-.123,.033],[0,.115,.042],.078,j%2?c:shade(c,1.248));
        },1,-.43*i);
      }
    });
    if(fruit)for(let i=0;i<2;i++)rosette(m,0,.587+i*.05,0,.193,a,8,1.302,.14);
    else m.frustum(0,.633,0,.247,.219,.055,jute,12);
  }else{
    m.group(0,.432,0,0,()=>{
      m.lathe(Array.from({length:18},(_,j)=>{
        const v=j/17,r=.129+.151*Math.sin(v*Math.PI)-(j%2)*.037;
        return [(v-.5)*.441,r,r,j%2?c:shade(c,.741)];
      }),16,false);
      for(const d of sides)m.frustum(0,.212*d,0,.152,.147,.068,a,12);
      m.ellipsoid(0,0,.258,.147,.143,.029,pearl,11,5);
      imprint(m,line,0,0,.292,.129);
      tassel(m,0,-.244,0,a,.084);hanging(m,0,.281,0,c,.087);
    });
  }
}
function animal(m,line){
  const {def:{key:k},c,accent:a}=line;
  const fox=k==='fox',dragon=k==='qilin',mask=k==='hornbill';
  if(!mask){
    m.frustum(0,.228,0,.208,.114,.344,c,fox?5:9);
    if(!fox)m.rod(0,0,-.123,0,.381,-.099,.023,wood,7);
    for(const d of sides){
      fold(m,[d*.088,.327,0],[d*.245,.186,.121],.073,a);
      m.ellipsoid(d*.094,.071,.097,.086,.041,.081,ink,7,4);
    }
    if(fox){
      fold(m,[.071,.118,-.089],[.367,.453,-.336],.147,c);
      fold(m,[.32,.398,-.279],[.391,.597,-.399],.067,pearl);
    }
  }
  m.group(0,mask?.427:.516,0,.124,()=>{
    m.ellipsoid(0,0,0,.271,.233,.169,c,fox?6:9,4);
    for(const d of sides){
      if(fox){
        m.tri([.114*d,.121,.05],[.224*d,.321,.059],[.261*d,.077,.016],c);
        m.tri([.143*d,.143,.091],[.21*d,.281,.074],[.237*d,.09,.086],a);
        fold(m,[0,-.191,.163],[d*.247,-.026,.101],.087,pearl);
      }else if(dragon){
        m.sweep([[.092*d,.139,0,.041,brass],[.191*d,.337,0,.029,gold],[.142*d,.397,-.042,0]],6);
        fold(m,[.122*d,.056,-.012],[.367*d,.254,-.137],.076,a);
        m.ellipsoid(.152*d,-.101,.059,.146,.132,.108,pearl,8,4);
        tassel(m,d*.161,-.221,.141,a,.065);
      }else if(!mask)bead(m,d*.191,.136,.012,.083,c);
      m.ellipsoid(.123*d,.044,.136,.082,.074,.029,dragon?a:pearl,9,5);
      bead(m,d*.116,.052,.164,.043,ink);
      bead(m,d*.103,.064,.206,.011,pearl);
    }
    if(mask){
      m.sweep([[0,-.061,.079,.137,a],[0,-.104,.291,.101,gold],[0,-.219,.413,.019,a]],7);
      m.curve([[0,.178,-.048,.054,a],[0,.208,.182,.109],[0,.175,.298,.034,gold]]);
      loop(m,0,.067,-.041,.307,.199,.016,teak);
    }else{
      m.ellipsoid(0,-.094,.162,.133,.077,.089,pearl,7,4);
      bead(m,0,-.062,.241,.036,ink);
    }
  },mask?1.19:1);
}
function garland(m,line,k) {
  const {c,accent:a}=line;
  if(k==='lotus'||k==='orchid'){
    m.frustum(0,.117,0,.185,.329,.092,jade,8);
    for(let j=0;j<3;j++)for(let i=0;i<7;i++)m.group(0,.116+j*.068,0,tau*i/7+.414*j,()=>{
      fold(m,[0,0,0],[0,.166+.086*j,.396-.111*j],.122-.021*j,j===0?a:j===1?c:shade(c,1.292));
    });
    if(k==='lotus'){
      m.frustum(0,.363,0,.086,.081,.133,pearl,10);
      m.sweep([[0,.411,0,.022,gold],[0,.479,0,.056],[.041,.592,0,.002]],6);
    }else{
      bead(m,0,.346,0,.087,jute);
      for(const d of sides)fold(m,[0,.105,0],[.134*d,0,.411],.091,c);
    }
  }else if(k==='butterfly'){
    for(let j=-6;j<=6;j++)m.group(0,.149,0,0,()=>{
      fold(m,[0,0,0],[0,.528,0],.073,j%2?pink:c);
      m.rod(0,0,0,0,.289,.039,.009,brass,5);
      m.tri([0,.227,0],[-.093,.516,0],[.093,.526,.006],j%2?a:c);
    },1,0,.192*j);
    tassel(m,0,.164,0,a,.047);
    m.ellipsoid(0,.504,.034,.133,.131,.013,pearl,12,4);
    imprint(m,line,0,.504,.049,.121);
  }else{
    m.group(0,.389,0,0,()=>{
      m.frustum(0,0,0,.288,.288,.321,c,14);
      for(const d of sides){
        m.frustum(0,.174*d,0,.313,.31,.041,a,14);
        m.frustum(0,.199*d,0,.265,.26,.031,jute,14);
      }
      for(let i=0;i<13;i++)m.group(0,0,0,tau*i/13,()=>m.rod(-.069,-.162,.286,.069,.162,.286,.013,gold,5));
      m.group(0,.221,0,0,()=>imprint(m,line,0,0,0,.192),1,-1.571);
      for(const d of sides){
        m.rod(d*.361,-.13,.036,d*.376,.307,.071,.016,wood,6);
        bead(m,d*.38,.34,.071,.039,a);
      }
    },1,.766);
  }
}
function bird(m,c,a){
  fold(m,[-.378,-.086,.061],[.209,.078,0],.142,c);
  for(const d of sides){
    m.tri([-.151,.091,0],[.106,.054,0],[-.197,.334,.276*d],d<0?c:a);
    m.tri([-.227,.009,.036],[-.391,.043,.119*d],[-.388,-.102,.078*d],a);
  }
  m.ellipsoid(.158,.103,0,.123,.123,.112,c,7,4);
  m.tri([.244,.123,.038],[.431,.014,.068],[.206,.018,.044],gold);
  bead(m,.202,.122,.104,.026,ink);
}
function suspended(m,line,k,t){
  const {c,accent:a}=line;
  if(k==='kingfisher'){
    m.group(0,.339,0,-.266,()=>bird(m,c,a),1.119);
    m.rod(-.218,.216,0,.329,.201,0,.024,teak);
    for(let i=0;i<3;i++)leaf(m,-.17,.215,0,-1-.336*i,.209,jade,.152+.209*i,.296);
    return;
  }
  m.rod(-.429,.713,0,.437,.713,0,.013,teak,5);
  hanging(m,0,.802,0,brass,.103);
  if(k==='sunbird'){
    for(let i=-1;i<=1;i++){
      const y=i===0?.183:.414+.044*i;
      const phase=(i?4.861:3.63)*t+1.88*i;
      m.group(.279*i,.714,0,0,()=>{
        m.rod(0,y-.682,0,0,0,0,.008,brass,5);
        m.group(0,y-.714,0,(i===1?Math.PI:0)+.387*Math.sin(phase*.671),
          ()=>bird(m,i===0?c:a,i===0?a:c),i?.414:.563);
      },1,.186*Math.sin(phase*.877),.224*Math.sin(phase));
    }
  }else{
    m.rod(-.389,.707,0,-.407,.073,0,.019,wood,6);
    for(let j=0;j<3;j++){
      const y=.531-.188*j,scale=.88-j*.062;
      const lineX=-.389-.018*(.717-y)/.63;
      m.rod(lineX,y,0,lineX+.069,y,0,.008,brass,5);
      m.group(lineX+.069,y,0,.287*Math.sin(4*t+1.7*j),()=>{
        m.group(.209,0,0,0,()=>{
      m.group(0,0,0,0,()=>{
        const p=j===1?c:j===2?0x33528d:0x398684;
        m.lathe([[-.382,.034,.046,p],[-.297,.066,.087,p],[-.098,.087,.098,p],
          [.157,.078,.088,p],[.177,.074,.074,gold],[.209,.069,.074,gold]],10);
      },1,0,1.567);
      fold(m,[.291,0,.012],[.423,.091,0],.043,a);
      fold(m,[.291,0,.012],[.423,-.091,0],.043,a);
      bead(m,-.103,.018,.092,.036,pearl);bead(m,-.117,.021,.118,.016,ink);
      for(let i=0;i<4;i++)m.ellipsoid(.041+i*.051,0,.092,.016,.061,.016,i%2?a:pearl,6,4);
        });
      },scale,0,.133*Math.sin(2.851*t+j)-.04);
    }
  }
}
function stage(m,line,k) {
  const {c,accent:a}=line;
  if(k==='ferry'){
    m.lathe([[.122,0,0,ink],[.142,.347,.112,c],[.297,.496,.216,a],[.331,.504,.223,pearl],
      [.337,.443,.192,pearl],[.214,.371,.122,c],[.205,0,0,ink]],8);
    m.block(-.039,.371,0,.465,.196,.239,pearl,.014);
    for(let i=-2;i<=2;i++)for(const d of sides)m.box(-.034+i*.081,.384,d*.124,.061,.079,.012,c);
    m.box(-.04,.472,0,.526,.033,.271,a);
    m.box(.038,.529,0,.043,.17,.043,teak);
    m.tri([.023,.622,0],[.166,.573,0],[.024,.527,0],c);
    for(const d of sides)loop(m,.318,.281,.174*d,.054,.057,.016,a,9);
    return;
  }
  if(k==='bamboo'){
    m.box(0,.448,0,.532,.581,.019,pearl);
    for(const d of sides){
      m.rod(-.357,.45+.287*d,0,.357,.45+.287*d,0,.039,c,8);
      m.box(d*.228,.44,0,.029,.531,.033,a);
      tassel(m,.282*d,.17,0,c,.052);
    }
    imprint(m,line,0,.433,.016,.207);
    return;
  }
  if(k==='shophouse'){
    m.block(0,.059,.052,.824,.037,.567,teak,.011);
    for(const j of [-1,0,1])m.group(j*.228,.073,.027-.069*Math.abs(j),0,()=>{
      const h=j===0?.58:.48;
      m.box(0,.5*h,0,.221,h,.182,j===0?c:j>0?0xffbf79:0x92c7bd);
      m.box(0,.116,.101,.129,.216,.027,ink);
      for(const d of sides){
        m.box(d*.048,h-.096,.097,.067,.133,.019,pearl);
        m.box(d*.048,h-.096,.111,.049,.101,.014,shade(c,.632));
        m.group(d*.059,h+.036,0,0,()=>m.box(0,0,0,.144,.031,.258,a),1,0,-d*.546);
      }
      m.box(0,.231,.131,.221,.043,.136,jute);
    });
    return;
  }
  const frame=k==='rabbit';
  if(frame){
    m.box(0,.34,-.073,.728,.533,.041,c);
    m.box(0,.314,-.044,.634,.393,.028,ink);
    m.ellipsoid(0,.353,0,.171,.171,.041,pearl,12,6);
    imprint(m,line,0,.347,.043,.161);
    m.box(0,.053,0,.811,.077,.237,a);
    m.box(0,.611,0,.833,.062,.175,a);
    for(const d of sides){
      m.tri([d*.369,.61,.041],[d*.141,.611,.054],[d*.367,.076,.089],0xb83143);
      tassel(m,d*.302,.639,.124,a,.089);
    }
    return;
  }
  for(let i=-2;i<=2;i++)m.group(i*.162,.362,(i%2?.039:-.039),i%2?.429:-.429,()=>{
    m.block(0,0,0,.186,.591,.024,jute,.009);
    m.box(0,0,.016,.149,.561,.006,i%2?c:pearl);
    for(const d of sides)m.box(.08*d,0,0,.014,.656,.036,teak);
  });
  m.ellipsoid(0,.379,.077,.202,.201,.023,pearl,12,4);
  imprint(m,line,0,.381,.101,.192);
}
export const movingPaper=id=>/^lantern_(windmill|koi|sunbird|firefly)_paper$/.test(id);
export function paperCraft(m,id,t=0){
  const line=collection(id),k=line.def.key;
  if(k==='kite')return kite(m,line);
  if(['compass','windmill','seashell','eclipse'].includes(k))return wheel(m,line,t);
  if(['firefly','pineapple','lantern'].includes(k))return lantern(m,line,t);
  if(['otter','hornbill','fox','qilin'].includes(k))return animal(m,line);
  if(['lotus','orchid','thunder','butterfly'].includes(k))return garland(m,line,k);
  if(['sunbird','kingfisher','koi'].includes(k))return suspended(m,line,k,t);
  stage(m,line,k);
}
