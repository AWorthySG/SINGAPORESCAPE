import {shade,bead,loop,hoop,sides,tau,gold,brass,teak,pearl,ink,stroke,badge} from '../items/materials.js';
import {fold,wheel} from '../items/folds.js';
import {cap,holly,cream,honey,cranberry,spruce,bow,cabin,letter,snowCrystal,eyes} from './figures.js';
import {bonbon,carousel} from './parcels.js';
import {poinsettia,crown,person} from './ornaments.js';

export function fan(m,c,a,time=0,red=cranberry){
  const spread=1.125+.236*Math.sin(time*2.218);
  const n=22;
  m.group(0,.21,0,0,()=>{
    for(let j=0;j<n;j++){
      const point=(k,r)=>[Math.sin(spread*(k/n*2-1))*r,Math.cos(spread*(k/n*2-1))*r,k%2?.031:-.034];
      m.quad(point(j,.152),point(j+1,.152),point(j+1,.491),point(j,.491),j%2?c:shade(c,1.217));
      m.quad(point(j,.49),point(j+1,.49),point(j+1,.545),point(j,.545),j%2?red:a);
      m.rod(0,0,0,...point(j,j?.371:.533),j?.009:.017,j%2?teak:gold,5);
      if(j%3===1)bead(m,...point(j,.411),.021,cream);
    }
    m.rod(0,0,0,Math.sin(spread)*.54,Math.cos(spread)*.54,-.035,.017,teak,5);
  });
  bead(m,0,.195,0,.041,gold);
  m.sweep([[0,.169,0,.013,teak],[0,.113,0,.017,c],[.017,0,.021,.039,red]],8);
}
function card(m,key,c,a,t){
  const pop=key==='santa',globe=key==='globe',music=key==='choir',place=key==='holly';
  const h=place?.331:.591;
  m.group(0,.011,0,0,()=>{
    m.box(0,h/2,0,.759,h,.034,c);
    m.box(0,h/2,.021,.705,h-.057,.017,cream);
    if(music||key==='pudding'){
      for(let i=0;i<5;i++){
        const y=.113+i*.051;
        m.box(0,y,.039,.6-(music?0:i*.038),.009,.016,music?ink:teak);
        if(music){
          const x=-.244+i*.116;
          m.ellipsoid(x,y,.056,.036,.022,.013,ink,8,4);
          m.rod(x+.032,y,.052,x+.032,y+.112,.052,.009,ink);
        }
      }
      if(!music)holly(m,0,.431,.041,.516);
      else badge(m,-.211,.465,.038,.053,gold,5);
    }else if(globe){
      loop(m,0,.315,.056,.223,.218,.017,0x3ea8cc);
      m.group(.032,.116,.078,0,()=>cabin(m,0,0,0,.268));
      for(let j=0;j<18;j++){
        const d=.16*Math.sin(2.33*j);
        const span=2*Math.sqrt(.192**2-d*d);
        bead(m,d,.311+span*(.5-(j*.17+t*.533)%1),.149,.014,pearl);
      }
    }else if(place){
      holly(m,-.244,.172,.042,.267);
      m.box(.062,.123,.031,.361,.017,.011,c);
    }else{
      for(const d of sides)snowCrystal(m,d*.238,.366,.038,.149,0x858cbe);
    }
  },1,pop?-.073:-.308);
  if(pop){
    m.box(0,.019,.302,.754,.026,.612,c);
    m.box(0,.036,.292,.708,.012,.548,cream);
    m.group(0,.047,.333,0,()=>{
      m.ellipsoid(0,.247,0,.182,.196,.092,pearl,11,6);
      m.ellipsoid(0,.318,.031,.148,.123,.083,0xffc082,11,6);
      eyes(m,.333,.111,.014,.056);cap(m,0,.398,0,.504);
      bead(m,0,.283,.12,.029,cranberry);
      for(const d of sides)fold(m,[.04*d,.279,.121],[.139*d,.232,.143],.033,pearl);
    },1,-.271+.245*Math.sin(t*2));
  }else m.group(0,.011,-.229-.323*(h-.331),0,()=>m.box(0,h*.5,0,.755,h,.023,c),1,.307);
}
function reindeer(m,c,a){
  for(const d of sides){
    fold(m,[.138*d,.51,.031],[.277*d,.821,.051],.031,teak);
    fold(m,[.193*d,.619,.035],[.344*d,.676,.035],.028,teak);
    fold(m,[.177*d,.412,.024],[.343*d,.55,.073],.087,c);
    m.tri([0,.009,.157],[.269*d,.454,0],[0,.571,0],d>0?c:shade(c,1.22));
    m.tri([0,.009,.157],[.269*d,.454,0],[0,.569,-.139],d<0?c:shade(c,.69));
    m.tri([0,.571,0],[.269*d,.454,0],[0,.569,-.139],c);
  }
  eyes(m,.333,.091,.029,.087);bead(m,0,.126,.15,.073,a);
}
function robin(m,c,a){
  loop(m,0,.239,0,.209,.215,.029,c);
  for(let i=0;i<5;i++)loop(m,0,.211,.009,.048+.027*i,.051+.029*i,.014,i%2?a:c);
  loop(m,.119,.491,0,.147,.149,.026,c);
  bead(m,.164,.508,0,.027,ink);
  fold(m,[.243,.473,0],[.378,.433,0],.034,honey);
  for(let i=0;i<3;i++)fold(m,[-.174,.231,.033],[-.351-i*.031,.297+.081*i,.051],.047,c);
}
export const movingFolds=new Set(['santa','peppermint','bauble','carousel','globe','nutcracker','star']);
export function folded(m,line,time=0){
  const {c,accent:a,def:{key}}=line;
  switch(key){
    case 'santa':case 'holly':case 'pudding':case 'choir':case 'globe':card(m,key,c,a,time);break;
    case 'reindeer':reindeer(m,c,a);break;
    case 'elf':
      m.frustum(0,.371,0,.343,.01,.732,c,7);
      m.frustum(0,.096,0,.396,.357,.196,a,7);
      for(let i=0;i<7;i++)m.group(0,0,0,i*tau/7,()=>{
        m.tri([-.159,.184,.319],[.159,.184,.319],[0,.35,.239],i%2?cream:a);
        bead(m,0,.346,.234,.029,gold);
      });
      bead(m,0,.749,0,.062,cranberry);break;
    case 'snowman':
      for(const [j,h,w] of [[9,.208,.218],[7,.554,.157]]){
        for(let i=0;i<j;i++){
          const t=i/(j-1),r=w*Math.sqrt(Math.max(.08,1-(2*t-1)**2));
          m.frustum(0,h+(t-.5)*w*1.862,0,r*.773,r,.059,i%2?0x8dd1de:pearl,12);
        }
      }
      eyes(m,.581,.149,.022,.067);
      m.sweep([[0,.541,.144,.044,honey],[.093,.523,.211,.001]],6);
      m.frustum(0,.394,0,.144,.134,.064,a,11);
      m.frustum(0,.712,0,.191,.191,.024,ink,12);
      m.frustum(0,.768,0,.116,.12,.119,ink,12);
      break;
    case 'gingerbread':
      cabin(m,0,0,0,1,0xea9a4e);
      for(const d of sides){
        m.tri([.324*d,.224,.243],[.494*d,0,.256],[.324*d,0,.263],c);
        m.box(.359*d,.013,0,.194,.017,.582,cream);
      }
      break;
    case 'peppermint':wheel(m,{...line,accent:pearl,def:{key:'windmill'}},time);break;
    case 'nutcracker':
      m.group(0,.529,0,0,()=>m.group(0,-.529,0,0,()=>person(m)),1,0,.171*Math.sin(time*2.861));
      for(const d of sides)m.rod(d*.117,.467,d*.073,d*.262,1.061,.012,.007,teak,5);
      m.rod(-.338,1.061,0,.338,1.061,0,.024,teak);
      break;
    case 'bauble':fan(m,c,a,time);break;
    case 'sleigh':
      for(const d of sides){
        const z=.213*d;
        m.quad([-.476,.537,z],[-.278,.125,z],[.279,.125,z],[.433,.402,z],c);
        stroke(m,[[-.491,.018,z],[.349,.017,z],[.502,.125,z],[.419,.186,z]],.021,a);
        for(const f of sides)fold(m,[.211*f,.011,z],[.181*f,.178,z],.033,a);
        fold(m,[-.455,.526,z],[.421,.391,z],.044,gold);
        for(let j=-1;j<=1;j++)badge(m,j*.201,.291,z+.01*d,.058,cream,5);
      }
      m.box(0,.153,0,.597,.058,.426,c);break;
    case 'robin':robin(m,c,a);break;
    case 'snowflake':
      snowCrystal(m,0,.497,0,.961,c,pearl);
      for(let i=0;i<6;i++)m.group(0,.498,0,0,()=>loop(m,0,.261,0,.079,.171,.015,a,7),1,0,tau*(i+.5)/6);
      break;
    case 'cracker':bonbon(m,a,c);bow(m,-.341,.207,0,.412,pearl);break;
    case 'poinsettia':
      m.group(0,.31,0,0,()=>poinsettia(m,.811,c),1,1.01);
      for(let i=0;i<6;i++)m.group(0,.341,0,0,()=>fold(m,[0,0,-.025],[0,.443,0],.131,spruce),1,0,i*tau/6);
      break;
    case 'carousel':carousel(m,c,a,time,true);break;
    case 'penguin':
      m.box(0,.461,0,.383,.853,.041,c);
      m.ellipsoid(0,.349,.019,.167,.274,.026,pearl,11,5);
      eyes(m,.707,.027,.03,.089,pearl);
      m.tri([-.061,.664,.046],[.067,.664,.046],[0,.586,.076],honey);
      for(const d of sides)fold(m,[.172*d,.588,0],[.29*d,.282,.049],.06,c);
      loop(m,0,.89,0,.052,.067,.018,a,10);break;
    case 'post':
      letter(m,0xffe9b5,spruce);
      for(let i=0;i<7;i++)m.box(-.301+i*.096,.422,.074,.055,.021,.018,i%2?0x2887a9:cranberry);
      break;
    case 'evergreen':
      for(let i=0;i<4;i++){
        const w=.339-i*.064;
        for(let j=0;j<9;j++)m.group(0,.053+i*.173,0,tau*j/9,()=>{
          m.tri([0,.019,0],[0,.28,0],[.09,0,w],j%2?c:shade(c,1.274));
          m.tri([0,.019,0],[0,.28,0],[-.079,0,w],shade(c,.742));
          if(j%3===i%3)bead(m,.041,.028,w*.913,.027,a);
        });
      }
      badge(m,0,.868,0,.096,gold,5);break;
    case 'polar':
      for(const d of sides){
        loop(m,.156*d,.302,.013,.147,.153,.071,pearl,10);
        loop(m,.231*d,.479,0,.081,.086,.038,pearl,10);
        m.rod(.324*d,.277,0,.338*d,-.068,-.097,.018,teak);
      }
      m.ellipsoid(0,.147,.065,.164,.124,.082,cream,12,6);
      m.ellipsoid(0,.18,.153,.073,.046,.036,ink,9,4);break;
    case 'bells':crown(m,c,a);for(const d of sides)bead(m,.187*d,.096,.346,.063,gold);break;
    case 'star':
      loop(m,0,.992,0,.076,.106,.013,honey);
      for(let i=0;i<5;i++)m.group(0,.531,0,0,()=>{
        fold(m,[0,0,0],[0,.512,0],.169,i%2?c:a);
        fold(m,[0,0,.068],[0,.372,.047],.098,i%2?a:cream);
      },1,0,tau*i/5);
      bead(m,0,.531,.116,.09+.008*Math.sin(time*4.19),cream);break;
  }
}
