import {sheet} from '../../preview-3d/modelling.js';
import {finish,surface} from '../../preview-3d/surfaces.js';
import {proa,mangrove} from './estuary.js';
import {scroll} from './brush.js';
import {sides,shade,bead,loop,leaf,gem,badge,cream,pearl,gleam,gold,brass,red,ice,pink,teal,slate,dark} from './forms.js';
import {coronet,tuft,tau} from './finish.js';
export const cobalt=0x254bb0,glaze=0xfff8d6,juice=0xff9317,pepper=0xd22622;
export const shell=0xffd59d,kelp=0x548636,kelpTip=0x9bce31;
export const nacre=0xfdf1ec;
export const stripes=[teal,0x5443a2,pink,gold,0x27aba3,0x884189];

export function pearlDrop(m,x,y,z,r){
  m.ellipsoid(x,y,z,r,r,r,0xe5cddd,11,7);
  m.ellipsoid(x-.046*r,y+.118*r,z+.104*r,r*.913,r*.87,r*.914,nacre,10,6);
  if(!m.coarse)m.ellipsoid(x-.319*r,y+.311*r,z+.819*r,r*.317,r*.278,r*.218,0xffffff,8,5);
}
function chilli(m,chip){
  // A continuous pool with a turned-under edge. Leave room above the
  // eyes for the brow line, including when the garnish is knocked off.
  const sauce=[
    [.001,.352,0,0xff991c],[.31,.337,0,0xffb536],[.673,.284,.045,juice],
    [.819,.238,.17,0xff8214],[.903,.211,.487,0xffa024],[.947,.197,.899,0xff9420],
    [.937,.179,1,0xed5d12],[.904,.177,.93,0xb93110],[.665,.148,.407,0xa92c0b],
  ];
  surface(m,finish.wet,()=>{
    sheet(m,(u,v)=>{
      const a=u*tau,x=Math.sin(a),z=Math.cos(a);
      const [r,h,w]=sauce[Math.round(v*8)];
      const flow=.5+.5*Math.cos(9*a+.825*Math.sin(4*a)+.33);
      const shadeEye=z>.65?Math.min(1,Math.abs(Math.abs(x)-.397)*4.06):1;
      const drop=(.042+.099*shadeEye)*flow**1.68*(chip?.572:1);
      const rim=r+w*.048*Math.sin(5*a+.56)-w*.083*flow;
      return [.445*x*rim,h-w*drop+.012*r*Math.sin(6*a),(.336+.031*z)*z*rim+.013];
    },m.coarse?36:81,8,(_,v)=>sauce[Math.round(v*8)][3],true);
  });
  if(!m.coarse)for(let j=0;j<7;j++){
    const a=j*tau/7+.11,x=.284*Math.sin(a),z=.221*Math.cos(a);
    m.group(x,.284,z,a,()=>{
      m.lathe([[-.034,.037,.026,0x427824],[-.018,.042,.028,0x57a529],
        [.037,.044,.026,0x8abe2d],[.041,.042,.027,0xdcf063],[.041,.027,.015,0xe1ef7b],
        [.035,.023,.013,0x628316],[.001,.019,.011,0x42772a]],10,true);
    },.848+.123*Math.sin(j*3.57),.529,.266*Math.sin(j*2));
  }
  if(chip)return;
  m.curve([[-.233,.533,.034,.019,kelp],[-.166,.491,.02,.027,kelp],
    [-.156,.441,.048,.041,kelp],[-.137,.392,.061,.066,0xeb4125],
    [-.058,.377,.084,.081,pepper],[.073,.378,.093,.059,0xf1262a],
    [.178,.418,.083,.029,pepper],[.209,.476,.067,.002,red]],11);
  if(!m.coarse)m.curve([[-.133,.438,.095,.017,0xff964b],[-.069,.437,.131,.012,0xffbaa1],
    [-.012,.421,.156,.006,0xffdbb9],[.039,.421,.137,.002,0xffb093]],6);
}
function crownShell(m){
  // Fan of scallop ribs with a navy peak under the brim.
  for(let j=-4;j<=4;j++) {
    const a=.263*j;
    m.group(0,.213,.095,0,()=>{
      m.sweep([[0,.022,0,.046,shell],[0,.156,0,.056,shell],[0,.222,-.012,.05,0xffe8c4],
        [0,.259,-.017,.033,cream],[0,.267,-.019,.002,cream]],8);
      if(!m.coarse)m.curve([[0,.12,.051,.003,brass],[-.014,.19,.053,.009,shell],[-.01,.247,.021,.003,brass]],5);
    },1,-.081,a);
  }
  m.curve([[-.216,.223,.144,.047,0x1e436c],[-.111,.264,.234,.057,cobalt],
    [0,.281,.253,.057,0x2f90cf],[.111,.264,.234,.057,cobalt],[.216,.223,.144,.047,0x1e436c]],10);
  m.ellipsoid(0,.212,.266,.223,.034,.103,brass,11,5);
  m.ellipsoid(0,.218,.269,.21,.032,.102,cream,11,5);
}
function net(m,damage) {
  const n=9;
  for(let j=0;j<n;j++){
    const a=tau*j/n;
    const x=.353*Math.sin(a),z=.294*Math.cos(a);
    m.group(x,.139,z,a,()=>{
      const u=.026*(j%2);
      m.curve([[-.148,-.029,-.037,.022,brass],[-.071,u,.006,.021,shell],
        [0,u+.016,.008,.019,brass],[.073,u,.002,.021,shell],[.126,-.017,-.03,.019,brass]],7);
      if((j===0||j===1||j===n-1||j===4||j===5)&&!damage){
        const rise=j===0?.096:.135;
        m.rod(0,.003,0,0,rise,.027,.017,brass,7);
        if(!damage)m.rod(0,rise,.018,z*Math.sin(a)-x*Math.cos(a),.28,-x*Math.sin(a)-z*Math.cos(a),.013,brass,7);
        m.ellipsoid(0,rise,.031,.069,.071,.07,cream,12,7);
        m.frustum(0,rise,.031,.071,.071,.016,red,12);
      }
    });
    if(damage&&j%2===0)continue;
    m.rod(x,.189,z,0,.43,0,.011,brass,6);
    m.rod(x,.168,z,.172*Math.sin(a+.751),.312,.164*Math.cos(a+.748),.01,shell,5);
  }
  if(!damage){
    m.ellipsoid(0,.419,0,.047,.053,.049,brass,8,5);
    loop(m,0,.484,0,.048,.053,.013,shell,12);
  }
}
export function branch(m,x,y,z,d,r){
  m.group(x,y,z,.262*d,()=>{
    const twigs=[[0,0,0,.04,red],[.012*d,.089,0,.034,0xfc5737],[.054*d,.155,.014,.025,red],
      [.039*d,.228,0,.016,0xff874d]];
    m.curve(twigs,8);
    for(const dir of sides){
      m.curve([[.029*d,.103,0,.025,red],[dir*.068,.143,.009,.021,0xff7344],[dir*.098,.159,-.012,.014,0xff8c51]],7);
      bead(m,dir*.098,.159,-.012,.016,0xffa179);
      m.rod(.074*dir,.148,0,.078*dir,.211,.016,.011,0xff7f54,5);
    }
    bead(m,.039*d,.228,0,.018,0xffa179);
  },r,-.223,-d*.298);
}
export function porcelain(m,diameter,damage) {
  m.group(0,0,0,0,()=>{
    m.lathe([[-.097,.372,.311,brass],[-.076,.412,.323,gold],[-.044,.416,.324,glaze],
      [.004,.394,.314,glaze],[.084,.356,.263,glaze],[.142,.287,.191,glaze],[.178,.18,.122,cobalt],[.191,0,0]],17,true);
    for(let i=0;i<12;i++){
      const a=i*tau/12;
      m.group(0,0,0,a,()=>{
        const f=Math.cos(a),r=.33+.086*(1-f*f);
        if(damage&&i>7) {
          m.curve([[0,-.058,r,.012,brass],[-.023,.014,r-.032,.016,slate],[0,.041,r-.063,.014,slate]],6);
          return;
        }
        m.curve([[0,-.087,r+.006,.014,gold],[0,-.019,r,.017,gleam],[0,.077,r*.838,.01,gold],[0,.169,.104,.009,gold]],6);
        for(let j=0;j<4;j++){
          const u=j*Math.PI*.5;
          m.group(.079,.039,r-.045,0,()=>m.ellipsoid(0,.045,0,.031,.054,.023,cobalt,9,6),1,-.593,-u);
        }
      });
    }
  },diameter);
}
function admiral(m,chip){
  m.group(0,.283,-.027,0,()=>{
    m.lathe([[-.066,0,0,gold],[-.046,.321,.262,0x223762],[-.007,.391,.289,gold],
      [.017,.384,.277,0x334674],[.116,.286,.216,0x2e3e79],[.201,.173,.127,0x203466],[.207,0,0]],9);
    for(const d of sides){
      m.rod(.071*d,.063,.258,.219*d,.027,.23,.009,gleam,5);
      m.rod(.071*d,.1,.227,.208*d,.062,.22,.008,gold,5);
    }
    if(!chip){
      badge(m,0,.076,.261,.088,gold,5);
      m.curve([[.052,.154,0,.06,cream],[-.069,.287,-.076,.067,cream],[-.206,.279,-.14,.044,pearl],[-.239,.21,-.207,.01,pearl]],8);
    }
  });
}
export function trim(m,p,s,damage){
  if(s.hot)chilli(m,damage);
  if(s.net){
    net(m,damage);
  }
  if(s.queen)porcelain(m,1,damage);
  if(s.pearls)for(let j=-4;j<=4;j++){
    if(damage&&j<2)continue;
    const a=j*.268;
    pearlDrop(m,Math.sin(a)*.324,-.113+.091*a*a,.399*Math.cos(a),.044);
  }
}
export function cape(m,p,s,worn){
  const {c,k}=p;
  if(s.sand){
    m.group(0,.266,.071,0,()=>coronet(m,worn?.103:.157,red),1,.21);
  }else if(s.coral){
    proa(m,worn);
  }else if(s.queen){
    for(let j=-3;j<=3;j++)branch(m,j*.07,.251,-.1,Math.sign(j)||1,worn?.427:1.21-.139*Math.abs(j));
    m.group(0,.341,.023,.24,()=>coronet(m,.126,cobalt));
  }else if(s.pearls){
    for(const d of sides)m.curve([[d*.032,.208,.293,.038,brass],[d*.114,.247,.196,.045,gold],
      [d*.177,.286,.041,.026,teal],[d*.242,.367,-.032,.002,gleam]],8);
    m.curve([[-.091,.132,.363,.014,brass],[0,.148,.389,.042,gold],[.091,.132,.363,.014,brass]],8);
    gem(m,0,.179,.403,.061,ice);
  }else if(s.cap){
    if(!worn)crownShell(m);
  }else if(s.kelp){
    if(!worn){
      for(const d of sides)for(let j=0;j<3;j++){
        scroll(m,.161*d,.197-j*.051,-.02-.111*j,d,1.01,kelp,kelpTip,d*(.507-.211*j),d*.641);
      }
      for(let i=-2;i<=2;i++)tuft(m,.067*i,.241,-.063,1.038-.139*Math.abs(i),Math.sign(i)||1,kelp,kelpTip,-.315*i);
      for(const d of sides){
        m.curve([[0,.181,.274,.031,brass],[d*.121,.233,.229,.047,gold],[d*.239,.267,.118,.04,kelp],
          [d*.328,.233,.054,.003,gleam]],9);
        m.curve([[d*.121,.189,.21,.029,brass],[d*.199,.123,.286,.018,gold],[d*.291,.089,.284,.002,gleam]],7);
      }
      m.curve([[0,.148,.331,.022,brass],[0,.295,.281,.042,gold],[0,.369,.232,.002,gleam]],7);
      badge(m,0,.296,.28,.109,gold,4);
    }
    for(let i=0;i<6;i++)leaf(m,0,.263,-.136,i*tau/6,.382,shade(kelp,.941),-.373,.349);
  }else if(s.admiral){
    admiral(m,worn);
    if(!worn)for(const d of sides){
      m.group(d*.087,.122,.331,d*.148,()=>{
        loop(m,0,0,.018,.062,.069,.011,gold,12);
        m.ellipsoid(0,-.011,.014,.056,.044,.029,0x587ab0,9,6);
      });
    }
  }
  else if(s.long){
    if(!worn){
      for(let j=-2;j<=2;j++){
        const x=j*.115;
        bead(m,x,.264-.021*j*j,.069,.051,s.shear?stripes[j+2]:s.mud?0x96522e:teal);
      }
      if(s.mud)mangrove(m);
    }
  }
}
