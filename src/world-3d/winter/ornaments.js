import {shade,bead,loop,hoop,sides,tau,gold,brass,teak,wood,pearl,jute,jade,ink,
  badge,leaf,stroke,silver,pink} from '../items/materials.js';
import {cap,cane,holly,cookie,bell,cream,honey,cranberry,spruce,bow,tree,cabin,
  letter,sleigh,polar,bird,reindeer,snowman,snowCrystal,eyes} from './figures.js';

export function shoemaker(m,c,tip=gold){
  m.block(.076,.082,0,.667,.116,.382,teak,.046);
  m.ellipsoid(.13,.189,.007,.383,.151,.218,c,12,6);
  m.frustum(-.111,.353,0,.199,.22,.433,c,12);
  m.frustum(-.111,.542,0,.234,.248,.127,cranberry,12);
  for(let i=0;i<9;i++){
    const a=tau*i/9;
    m.sweep([[-.111+Math.cos(a)*.211,.522,Math.sin(a)*.211,.084,cranberry],
      [-.111+Math.cos(a)*.229,.389,Math.sin(a)*.229,.004]],6);
  }
  m.curve([[.298,.18,0,.158,c],[.414,.205,0,.088],[.515,.358,0,.047],[.45,.411,0,.025]],9);
  bead(m,.441,.401,.016,.068,tip);
  m.box(-.047,.285,.186,.146,.117,.037,gold);
  m.box(-.047,.285,.201,.088,.059,.024,teak);
}
export function person(m,singer=false){
  const c=singer?0x74417e:cranberry;
  for(const d of sides){
    m.block(d*.078,.069,.037,.113,.125,.169,ink,.026);
    m.frustum(d*.078,.189,0,.049,.065,.224,singer?0x3b2256:0x0a5272,7);
    m.rod(.129*d,.488,0,.191*d,.321,singer?.164:0,.046,c);
    bead(m,.187*d,.31,singer?.164:0,.046,cream);
    m.frustum(.145*d,.46,0,.064,.067,.049,gold,7);
  }
  m.frustum(0,.383,0,singer?.234:.151,.137,singer?.383:.264,c,12);
  m.frustum(0,.291,0,singer?.186:.158,singer?.18:.153,.046,singer?gold:ink,12);
  for(let i=0;i<3;i++)m.box(0,.339+i*.057,.148,.163,.018,.017,gold);
  m.ellipsoid(0,.631,0,.172,.188,.158,0xffc992,12,7);
  eyes(m,.649,.147,.022,.056);
  if(singer){
    m.ellipsoid(0,.576,.149,.033,.044,.016,ink,8,5);
    for(const d of sides){
      bead(m,.157*d,.59,0,.053,cream);
      m.group(.095*d,.413,.206,-d*.481,()=>{
        m.box(0,0,0,.219,.246,.037,teak);
        m.box(0,.018,-.019,.202,.233,.024,cream);
        badge(m,0,0,.031,.049,gold,4);
      });
    }
    cap(m,0,.732,0,.459,c);
  }else{
    for(const d of sides){
      m.ellipsoid(d*.066,.589,.151,.071,.03,.037,ink,9,5);
      for(let i=0;i<3;i++)bead(m,d*.151,.561+.064*i,.009,.049,pearl);
    }
    m.box(0,.53,.141,.122,.044,.034,pearl);
    m.frustum(0,.821,0,.18,.198,.208,ink,12);
    m.frustum(0,.752,0,.184,.19,.031,gold,12);
    m.frustum(0,.921,0,.201,.204,.028,cranberry,12);
    badge(m,0,.838,.192,.064,gold,5);
  }
}
export function poinsettia(m,size,c=cranberry){
  m.group(0,.023,0,0,()=>{
    for(let i=0;i<6;i++){
      const a=i*tau/6;
      leaf(m,0,0,0,a,.451,spruce,.037,.373);
      leaf(m,0,.058,0,a+.443,.415,i%2?c:shade(c,1.185),.397,.324);
      leaf(m,0,.121,0,a,.248,shade(c,1.079),.562,.297);
      bead(m,.066*Math.sin(a),.221,.065*Math.cos(a),.039,honey);
    }
    bead(m,0,.23,0,.043,gold);
  },size);
}
export function bauble(m,c,a){
  m.ellipsoid(0,.342,0,.331,.348,.331,c,18,11);
  for(const d of sides){
    hoop(m,0,.338+.098*d,0,.321,.014,gold,18);
    hoop(m,0,.338+.125*d,0,.314,.011,cream,18);
    for(let i=0;i<8;i++)m.group(0,.33,0,i*tau/8,()=>{
      bead(m,0,.182*d,.28,.024,a);
      if(d===1)badge(m,0,0,.333,.079,cream,6);
    });
  }
  m.frustum(0,.691,0,.087,.081,.092,honey,10);
  m.ellipsoid(-.114,.523,.265,.036,.077,.018,pearl,8,4);
}
export function pudding(m,base=0x69311b){
  m.lathe([[0,0,0,base],[.028,.354,.354,base],[.114,.346,.346,base],
    [.264,.286,.286,base],[.332,.219,.219,base],[.395,.104,.104,cream],[.41,0,0,cream]],17,true);
  for(let i=0;i<11;i++){
    const a=i*tau/11;
    m.ellipsoid(Math.sin(a)*.165,.334,.165*Math.cos(a),.123,.071+i%3*.027,.103,pearl,8,4);
    bead(m,.329*Math.sin(a),.153,.329*Math.cos(a),.021,i%2?honey:cranberry);
  }
  holly(m,0,.419,0,.627);
}
export function crown(m,c,a){
  m.frustum(0,.1,0,.357,.392,.193,c,9);
  for(let i=0;i<9;i++)m.group(0,0,0,i*tau/9,()=>{
    m.tri([-.139,.19,.363],[.136,.19,.363],[0,.418,.437],i%2?a:c);
    bead(m,0,.411,.432,.034,gold);
    m.ellipsoid(0,.12,.361,.037,.062,.018,i%2?cranberry:0x2dc9ce,6,4);
  });
  hoop(m,0,.024,0,.365,.019,gold,9);
}
export function globe(m,c){
  m.frustum(0,.071,0,.323,.273,.143,c,16);
  hoop(m,0,.045,0,.303,.018,gold,16);
  m.ellipsoid(0,.137,0,.292,.079,.286,pearl,16,5);
  cabin(m,.051,.18,.02,.39,0xb55038);
  tree(m,-.144,.186,-.04,.356,false);
  tree(m,.11,.18,-.131,.274,false);
  // Openwork glass is outlined around the miniature, preserving a view
  // through it without order-dependent transparency in the world pass.
  for(const a of [0,1.57])m.group(0,0,0,a,()=>{
    const line=[];
    for(let i=0;i<=21;i++){
      const t=-2.296+4.592*i/21;
      line.push([.339*Math.sin(t),.38+.341*Math.cos(t),0]);
    }
    stroke(m,line,.011,0x8ee3ff);
  });
  for(let i=0;i<17;i++)bead(m,Math.sin(i*1.77)*.173,.226+.294*(i%7)/7,.21*Math.cos(2.35*i),.017,pearl);
  m.ellipsoid(-.142,.566,.222,.026,.064,.019,pearl,8,4);
}
const hang={santa:.628,reindeer:.821,elf:.614,snowman:.936,gingerbread:.914,peppermint:.89,nutcracker:.935,
  holly:.257,bauble:.73,sleigh:.503,robin:.772,snowflake:1,pudding:.561,cracker:.196,poinsettia:.644,
  carousel:1.041,penguin:1.005,post:.487,choir:.996,evergreen:1.016,polar:.798,globe:.715,bells:.639,star:.973};
export function ornament(m,line,hanging=true){
  const {c,accent:a,def:{key}}=line;
  if(hanging){
    const x=key==='santa'?.118:key==='elf'?-.114:key==='peppermint'?.193:0;
    const y=hang[key];
    loop(m,x,y+.073,0,.071,.092,.014,gold,11);
    m.frustum(x,y,0,.047,.036,.073,brass,8);
    if(key==='cracker')m.rod(0,.174,.36,0,.189,-.36,.019,brass,6);
    if(key==='holly')m.rod(0,.227,0,0,.081,.049,.019,brass,6);
    if(key==='sleigh')m.rod(0,.482,0,-.163,.441,0,.018,brass,6);
    if(key==='reindeer')m.rod(0,.819,0,0,.702,.121,.019,brass,6);
  }
  switch(key){
    case 'santa': cap(m,0,.078,0,1.029,c);break;
    case 'reindeer': reindeer(m);break;
    case 'elf': shoemaker(m,c);break;
    case 'snowman': snowman(m);break;
    case 'gingerbread': cookie(m,.081);break;
    case 'peppermint': cane(m,0,0,0,1,c);bow(m,-.022,.531,.061,.815,spruce);break;
    case 'nutcracker': person(m);break;
    case 'holly': holly(m,0,.013,0,1.175,c);break;
    case 'bauble': bauble(m,c,a);break;
    case 'sleigh': sleigh(m,c);break;
    case 'robin': bird(m,true);break;
    case 'snowflake':snowCrystal(m,0,.51,0,1,c);break;
    case 'pudding':pudding(m);break;
    case 'cracker':crown(m,c,a);break;
    case 'poinsettia':m.group(0,.358,0,0,()=>poinsettia(m,1,c),1,1.017);break;
    case 'carousel':m.group(0,0,0,1.023,()=>reindeer(m,cream,false,true));break;
    case 'penguin':bird(m);break;
    case 'post':letter(m);break;
    case 'choir':person(m,true);break;
    case 'evergreen':tree(m,0,0,0,1);break;
    case 'polar':polar(m);break;
    case 'globe':globe(m,c);break;
    case 'bells':
      for(const d of sides)m.group(.286*d,0,0,0,()=>bell(m,0,.064,0,.963,c,d*.427));
      bow(m,0,.631,0,.916,a);break;
    case 'star':
      for(const d of sides)m.group(0,.499,0,d===1?0:Math.PI,()=>{
        badge(m,0,0,0,.483,gold,8);badge(m,0,0,.116,.283,c,4);
        bead(m,0,0,.222,.051,pearl);
      });break;
  }
}
