import {tau,bead,brass,gold,gleam,ink,leather,pearl,rigid,sides} from '../../preview-3d/models/figure.js';
import {sheet,tint} from '../../preview-3d/modelling.js';
import {animalCoat,finish,surface} from '../../preview-3d/surfaces.js';
import {lock} from './hair.js';

const chin=0xffe3a4,honey=0xef8f28,sable=0xa45321,white=0xfff4cb;
function dogHead(m,found){
  const face=[[-.187,.049,.081,.042],[-.166,.167,.182,.049],
    [-.122,.239,.218,.044],[-.028,.296,.265,.012],
    [.096,.306,.281,0],[.166,.283,.249,0],[.227,.225,.203,0],
    [.275,.126,.132,0],[.287,0,0,0]];
  const at=(u,v)=>{
    const j=Math.min(7,Math.floor(v*8)),f=8*v-j;
    const a=tau*u,lerp=i=>face[j][i]*(1-f)+face[j+1][i]*f;
    return [lerp(1)*Math.sin(a),lerp(0),lerp(3)+lerp(2)*Math.cos(a)];
  };
  sheet(m,at,m.coarse?16:42,m.coarse?8:24,(u,v)=>{
    const a=tau*u,[x,y,z]=at(u,v);
    const crown=((x+.16)/.155)**2+((z+.017)/.224)**2;
    const colour=crown<1.032+.053*Math.sin(13*a)&&y>.112?honey:white;
    return tint(colour,.829+.146*Math.min(1,v*2.03)+.046*Math.sin(a+.03));
  });
  if(found){
    m.ellipsoid(0,-.111,.279,.094,.068,.026,0x502030,12,7);
    m.ellipsoid(0,-.139,.296,.062,.049,.019,0xef656d,13,7);
    m.rod(-.002,-.111,.315,.002,-.14,.316,.005,0xcb4655,6);
  }
  for(const d of sides){
    const rise=found?.042:.008;
    m.curve([[.068*d,.039,.278,.013,ink],[.094*d,.049+rise*.643,.267,.02],
      [.134*d,.057+rise,.249,.018],[.166*d,.046+rise*.72,.231,.017],[.191*d,.031,.209,.012]],8);
    m.group(.195*d,-.024,.204,.615*d,()=>{
      m.ellipsoid(0,0,0,.058,.036,.014,0xff8471,11,5);
      if(!m.coarse)for(const x of [-.023,0,.023])m.rod(x-.009,-.016,.017,x+.009,.016,.017,.0055,0xd35355,5);
    });
    m.ellipsoid(.055*d,-.066,.259,.084,.053,.059,pearl,12,7);
    if(!m.coarse)for(let j=0;j<3;j++){
      const x=d*(.074+.019*j),y=-.049-.018*(j%2);
      const z=.313-.009*j;
      m.ellipsoid(x,y,z,.006,.005,.005,0x975839,6,3);
    }
    m.curve([[0,-.063,.321,.009,leather],[.03*d,-.097,.313,.01],
      [.059*d,-.103,.306,.011],[.099*d,-.078,.29,.004]],6);
    if(!m.coarse)for(let j=0;j<3;j++){
      const x=d*(.239+.017*j);
      lock(m,[[x,.013,-.039,.06],[x,.014,.063,.053],[x+d*.036,-.049,.106,.032],
        [x+d*.034,-.076-.021*j,.121,.001]],0xffdc95,[d,0,1]);
    }
  }
  surface(m,finish.wet,()=>{
    m.lathe([[-.071,.009,.011,ink,.327],[-.058,.036,.029,ink,.327],
      [-.027,.06,.038,ink,.323],[-.006,.05,.032,0x392936,.319],
      [.001,.026,.022,0x5b3b33,.318],[.002,0,0,ink,.318]],13,true,true);
    m.ellipsoid(-.016,-.02,.358,.014,.007,.004,0xa3816f,8,4);
  });
}
function dogEar(m,d){
  const c=d<0?0xc36924:honey;
  const rows=[
    [-.224,.019,.029,.174,.098],[-.208,.051,.062,.181,.096],
    [-.162,.084,.099,.197,.076],[-.1,.098,.125,.199,.038],
    [-.037,.124,.127,.173,.018],[.016,.139,.119,.128,.012],
    [.053,.117,.095,.097,.008],[.078,.062,.057,.082,0],[.083,0,0,.081,0]
  ];
  const form=(u,v,b=0)=>{
    const a=tau*u,j=Math.min(7,Math.floor(8*v)),f=8*v-j;
    const k=i=>rows[j][i]+f*(rows[j+1][i]-rows[j][i]);
    const fold=.005*Math.sin(7*a+v*2)*Math.sin(v*Math.PI);
    return [d*k(3)+(k(1)+fold+b)*Math.sin(a),k(0),k(4)+(k(2)+fold+b)*Math.cos(a)];
  };
  sheet(m,form,m.coarse?11:26,m.coarse?8:16,(u,v)=>tint(c,.831+.263*v+.054*Math.sin(tau*7*u+2*v)));
  if(!m.coarse)for(let j=-2;j<=2;j++){
    const u=d*(.103+j*.07);
    const shade=tint(c,1.043+.133*Math.cos(3.07*j));
    m.curve([[...form(u-.022,.798),.007,shade],
      [...form(u,.56,.006),.008],[...form(u+.023,.321+.03*j,.002),.006],
      [...form(u+.021,.187+.039*j),.001]],5);
  }
}
function back(m,found){
  const rib=found?.243:.212;
  // Walk along the spine and offset the centre of each cross-section.
  // Paint the two patches into the coat so they move with the ribs.
  const sections=[[-.448,.349,.009,.017],[-.432,.343,.093,.084],
    [-.387,.339,.173,.152],[-.294,.329,rib,.196],[-.139,.334,rib*.935,.185],
    [.014,.335,rib*.919,.194],[.151,.345,rib,.22],[.246,.354,rib*1.039,.234],
    [.33,.366,rib*.924,.229],[.395,.39,.161,.178],[.447,.421,.077,.102],[.457,.431,0,0]];
  const flank=(u,v,bias=0)=>{
    const j=Math.min(10,Math.floor(v*11)),f=11*v-j;
    const a=tau*u,at=i=>sections[j][i]*(1-f)+sections[j+1][i]*f;
    const lift=.003*Math.sin(9*a+v*4);
    return [(at(2)+lift+bias)*Math.sin(a),at(1)+(at(3)+bias+lift)*Math.cos(a),at(0)];
  };
  const coat=(u,v)=>{
    const a=tau*u;
    const patch=.437+.061*Math.sin(5*a)-.089*Math.sin(2.29*a);
    const side=v<.231||v<patch&&Math.cos(a)>.103;
    const shade=.844+.132*Math.cos(a)+.021*Math.sin(19*a+v*4.12);
    return tint(side?(v<.22?0xe07823:honey):white,shade);
  };
  sheet(m,flank,m.coarse?15:32,m.coarse?11:33,coat,true);
  if(!m.coarse)for(const d of sides)for(let j=0;j<13;j++){
    const u=d*(.016+.0184*j),v=.497+.253*Math.sin(j*4.529);
    const c=coat(u,v);
    const [x,y,z]=flank(u,v);
    m.curve([[x*.916,y-.018,z+.038,.016,c],[x,y,z,.027,c],
      [x*1.044,y-.016,z-.045,.016,tint(c,1.059)],
      [x*1.033,y-.017,z-.084,.001]],5);
  }
}
function pup(m,p,found) {
  const {t,step}=p,wag=Math.sin(t*(found?8.361:3.74)),care=found?0:1;
  const bob=.031*step*step+.008*Math.cos(t*3.271)-.021*care;
  for(const d of sides)for(const k of sides){
    const stepZ=d*k*step;
    const limp=k===1&&d===-1&&!found;
    const lift=limp?.103:.071*Math.max(0,d*k*Math.cos(t*14))*(p.walk||0);
    const x=.157*d,y=.068+lift,z=.263*k+stepZ*.106+.076*Number(limp);
    m.sweep([[x,.311+bob,.242*k,.103,white],[x,.212+lift*.477,.255*k+.061*stepZ,.079,white],
      [x,y+.042,z,.063,chin],[x,y,z,.071]],9,true);
    m.ellipsoid(x,y,z+.041,.079,.065,.108,white,11,6);
    for(const s of [-1,0,1])m.ellipsoid(x+.043*s,y-.014,z+.093,.034,.043,.054,pearl,8,5);
    if(limp){
      m.frustum(x,y+.059,z,.083,.081,.088,pearl,11);
      m.frustum(x,y+.077,z,.084,.084,.012,0xc3a880,11);
    }
  }
  m.group(0,bob,0,.058*step,()=>{
    rigid(m,'dog/body/'+Number(found),b=>back(b,found),m.coarse);
    m.ellipsoid(0,.36,-.404,.069,.078,.1,honey,11,6);
    m.group(0,.36,-.404,(found?.711:.222)*wag,()=>{
      m.curve([[0,0,0,.049,sable],[-.021,.061,-.136,.076,honey],
        [-.031,.183,-.192,.081],[.013,.316,-.141,.075],
        [.043,.363,-.032,.051,white],[.051,.345,.042,.003,pearl]],10);
    },1,found?.19-.11*wag:-1.768+.095*wag);
    m.group(.01,.475+.071*found,.302,.211*Math.sin(t*1.69),()=>{
      surface(m,finish.leather,()=>m.lathe([[-.193,.196,.211,leather,.019],
        [-.178,.236,.246,found?0xb51d2a:0x88412c,.026],
        [-.118,.255,.258,found?0xe63437:brass,.018],[-.1,.227,.242,gold,.011]],17,true));
      m.group(0,-.159,.269,0,()=>{
        m.rod(0,.019,0,0,-.049,0,.013,brass,7);
        surface(m,finish.metal,()=>{
          m.lathe([[-.146,.011,.011,brass],[-.132,.048,.049,brass],[-.112,.06,.061,found?gold:brass],
            [-.091,.064,.065,found?gleam:brass],[-.082,.061,.061,found?gold:brass],[-.05,.047,.044,brass],
            [-.034,.011,.009,gold]],12,true,true);
          m.rod(-.028,-.089,.054,.029,-.089,.054,.009,leather,4);
          bead(m,-.018,-.071,.054,.011,gleam);
        });
      },1,-.161,.213*step);
      rigid(m,'dog/portrait/'+Number(found),b=>dogHead(b,found),m.coarse);
      for(const d of sides)m.group(.188*d,.192,.028,0,()=>rigid(m,'dog/ear/'+d,b=>dogEar(b,d),m.coarse),1,
        .096*Math.sin(t*5.13)-.231*step,d*(found?-.059+.076*wag:-.213+.04*wag));
    },1,care*.181-.086+.047*Math.sin(t*3.71),.091*Math.sin(t*1.854));
  });
}

export function lucky(m,p){surface(m,animalCoat(finish.fur),()=>pup(m,p,true));}
export function stray(m,p){surface(m,animalCoat(finish.fur),()=>pup(m,p,false));}
