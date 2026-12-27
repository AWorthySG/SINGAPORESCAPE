// Tiny hand-painted figures. Each hangs from its own centre of gravity.
// Local +Z faces the viewer. The same silhouettes are used for icing,
// pocket charms, paper toys, and for the matching ornaments on the tree.
import {shade,bead,loop,hoop,sides,tau,gold,brass,teak,wood,pearl,jute,jade,ink,
  badge,leaf,stroke,silver,pink} from '../items/materials.js';

export const cream=0xffefc7,cranberry=0xd51532,spruce=0x106945,honey=0xf9a526;
export function bow(m,x,y,z,size,c=cranberry){
  m.group(x,y,z,0,()=>{
    for(const d of sides){
      m.group(0,0,0,0,()=>{
        m.ellipsoid(.126*d,0,0,.142,.082,.058,c,10,5);
        m.ellipsoid(.145*d,.011,.046,.069,.039,.019,shade(c,.649),9,4);
        m.box(.052*d,-.105,-.019,.09,.223,.047,c);
      },1,0,d*.398);
    }
    bead(m,0,0,.036,.068,shade(c,1.226));
  },size);
}
export function cap(m,x,y,z,size,c=cranberry){
  m.group(x,y,z,0,()=>{
    m.curve([[0,.034,0,.323,c],[-.024,.237,0,.242],[-.032,.396,-.018,.158],
      [.06,.549,-.029,.099],[.278,.486,-.012,.054],[.367,.319,.046,.031]],11);
    m.lathe([[-.05,.298,.281,pearl],[.014,.364,.338,cream],[.12,.343,.315,pearl],[.141,.258,.243,pearl]],16,true);
    for(let i=0;i<15;i++)bead(m,.323*Math.sin(tau*i/15),.047,.289*Math.cos(tau*i/15),.089,pearl);
    bead(m,.381,.263,.058,.119,pearl);
  },size);
}
export function eyes(m,y,z,r=.034,w=.094,c=ink){
  for(const d of sides){
    m.ellipsoid(d*w,y,z,r*.95,r*1.251,r,c,8,4);
    bead(m,d*w-r*.164,y+r*.472,z+r*.73,r*.34,pearl);
  }
}
export function cookie(m,y,c=0xb95922,icing=pearl){
  m.group(0,y,0,0,()=>{
    m.ellipsoid(0,.34,0,.181,.244,.078,c,12,6);
    m.ellipsoid(0,.699,0,.231,.225,.089,c,14,7);
    for(const d of sides){
      for(const h of [0,.368]){
        const x=d*(h?.312:.176);
        m.rod(d*.064,.19+.762*h,0,x,.039+1.253*h,0,.102,c,10);
        bead(m,x,.039+1.253*h,0,.103,c);
        stroke(m,[[x*.668,.121+1.176*h,.089],[x*.808,.082+1.181*h,.106],
          [x*.975,.103+1.131*h,.089]],.019,icing);
      }
    }
    eyes(m,.744,.082,.029,.083,icing);
    m.curve([[-.102,.655,.074,.014,icing],[0,.603,.09,.018],[.104,.655,.074,.014]],6);
    bow(m,0,.486,.078,.501,spruce);
    for(let i=0;i<2;i++)bead(m,0,.24+i*.103,.078,.036,i?cranberry:icing);
  });
}
export function cane(m,x,y,z,scale,c=cranberry){
  m.group(x,y,z,0,()=>{
    const line=[];
    for(let i=0;i<=13;i++)line.push([-.145,i*.055,0]);
    for(let i=1;i<=12;i++){
      const a=i*Math.PI/12;
      line.push([-.145*Math.cos(a),.715+.145*Math.sin(a),0]);
    }
    line.push([.145,.668,0]);
    for(let i=1;i<line.length;i++)m.rod(...line[i-1],...line[i],.055,i%4<2?c:pearl,10);
    bead(m,...line.at(-1),.055,c);
    bead(m,...line[0],.055,c);
  },scale,0,-.219);
}
export function holly(m,x,y,z,size,c=spruce){
  m.group(x,y,z,0,()=>{
    for(const d of sides){
      leaf(m,0,0,0,d*1.198,.443,c,.411,.349);
      leaf(m,.079*d,.038,.016,d*1.339,.279,shade(c,1.259),.716,.356);
    }
    for(const [u,v,w] of [[-.068,.023,.092],[.069,.021,.089],[0,.129,.074]]){
      bead(m,u,v,w,.079,cranberry);
      bead(m,u-.016,v+.027,w+.064,.019,pearl);
    }
  },size);
}
export function snowCrystal(m,x,y,z,size,c=0x70d4fd,inner=pearl){
  m.group(x,y,z,0,()=>{
    for(let i=0;i<6;i++)m.group(0,0,0,0,()=>{
      m.rod(0,0,0,0,.48,0,.027,c,6);
      for(const d of sides){
        m.rod(0,.242,0,.126*d,.356,0,.02,c);
        m.rod(0,.174,0,.103*d,.091,0,.024,inner);
      }
      bead(m,0,.477,0,.039,inner);
    },1,0,i*tau/6);
    m.ellipsoid(0,0,.012,.119,.119,.063,inner,6,4);
    badge(m,0,0,.079,.093,c,6);
  },size);
}
export function tree(m,x,y,z,size,top=true,c=spruce){
  m.group(x,y,z,0,()=>{
    m.frustum(0,.091,0,.081,.069,.18,wood,8);
    for(let i=0;i<3;i++){
      const y=.147+.206*i,r=.337-.068*i;
      m.frustum(0,y+.201,0,r,.009,.408,shade(c,1+i*.143),12);
      if(!top)continue;
      const pts=[];
      for(let j=0;j<=16;j++){
        const a=j*tau/16+i*.683;
        const h=.06+.04*Math.cos(3*a),w=r*(1-h/.409)+.005;
        pts.push([w*Math.cos(a),y+h,w*Math.sin(a)]);
        if(j%4===1)bead(m,...pts.at(-1),.039,j%8===1?cranberry:honey);
      }
      stroke(m,pts,.012,gold,5);
    }
    if(top)badge(m,0,.943,.022,.121,gold,5);
  },size);
}
export function cabin(m,x,y,z,size,c=0xb46328){
  m.group(x,y,z,0,()=>{
    m.block(0,.229,0,.653,.458,.493,c,.027);
    for(const d of sides){
      m.tri([-.324,.444,d*.245],[.322,.444,d*.245],[0,.757,d*.245],c);
      m.group(.198*d,.597,0,0,()=>{
        m.box(0,0,0,.574,.091,.647,teak);
        m.block(0,.064,0,.591,.072,.656,pearl,.024);
        for(let i=0;i<5;i++)bead(m,(i-2)*.113,.054,.312,.061,pearl);
      },1,0,-d*.708);
      m.box(.196*d,.239,.257,.137,.163,.025,0xffcc4c);
      for(const a of [0,1])m.box(.196*d,.239,.276,a?.148:.024,a?.023:.176,.02,teak);
    }
    m.box(0,.139,.267,.151,.279,.041,cranberry);
    m.box(-.214,.681,-.081,.108,.29,.111,c);
    badge(m,0,.549,.251,.079,gold,5);
  },size);
}
export function bell(m,x,y,z,scale,c=gold,roll=0){
  m.group(x,y,z,0,()=>{
    loop(m,0,.484,0,.063,.093,.021,brass);
    m.lathe([[.043,.251,.251,brass],[.061,.273,.273,honey],[.089,.27,.27,c],
      [.146,.211,.211,c],[.317,.184,.184,c],[.43,.144,.144,c],[.477,.036,.036,honey],
      [.47,0,0,brass]],16,true);
    hoop(m,0,.139,0,.215,.018,brass,16);
    badge(m,0,.294,.188,.081,cream,5);
    bead(m,0,.037,0,.082,teak);
  },scale,0,roll);
}
export function bird(m,robin=false){
  const colour=robin?0x71422c:0x132939;
  for(const d of sides){
    if(!robin){
      m.rod(d*.104,.029,-.105,d*.104,.029,.211,.024,silver);
      m.rod(d*.104,.033,.013,d*.104,.124,.022,.019,ink);
    }
    m.ellipsoid(d*.106,.119,.092,.081,.036,.129,honey,9,4);
    m.group(d*.201,.375,-.029,0,()=>m.ellipsoid(0,0,0,.076,.243,.113,shade(colour,1.288),10,5),1,.255,-d*.7);
  }
  if(robin)m.sweep([[0,.277,-.109,.115,colour],[0,.324,-.283,.089],[0,.484,-.506,.011]],7);
  m.ellipsoid(0,.358,-.016,.236,.261,.238,colour,12,7);
  m.ellipsoid(0,.343,.092,.189,.237,.163,robin?cranberry:pearl,11,6);
  m.ellipsoid(0,.597,.057,.209,.197,.208,colour,13,7);
  if(!robin)for(const d of sides)m.ellipsoid(.07*d,.587,.192,.117,.131,.081,pearl,8,5);
  eyes(m,.626,robin?.232:.262,.037,.093);
  m.sweep([[0,.575,.22,.057,honey],[0,.537,.357,.007]],6);
  if(!robin)cap(m,0,.726,.039,.54);
}
export function reindeer(m,c=wood,antlers=true,pony=false){
  const legs=pony?.202:.184;
  m.ellipsoid(0,.356,-.055,.186,.205,.306,c,11,7);
  for(const d of sides){
    for(const f of sides){
      const x=d*.112,z=f*.174-.063;
      m.sweep([[x,.296,z,.064,c],[x,.105,z+.031*d,.049],[x,.052,z+.047*d,.061,ink]],7);
      m.frustum(x,.041,z+.044*d,.067,.056,.053,teak,7);
    }
    m.sweep([[d*.127,.71,.219,.062,c],[d*.229,.842,.196,.006]],6);
    if(antlers){
      m.curve([[d*.119,.744,.161,.037,teak],[d*.172,.843,.109,.034],
        [d*.287,.925,.097,.03],[d*.303,1.05,.076,.019]],6);
      m.rod(d*.19,.857,.114,d*.177,.997,.104,.019,teak,6);
      m.rod(d*.285,.937,.073,d*.404,.998,.046,.017,teak,6);
    }
  }
  m.sweep([[0,.331,.066,.142,c],[0,.492,.145,.125],[0,.686,.213,.112]],10);
  m.ellipsoid(0,.639,.249,.201,.181,.19,c,12,7);
  m.ellipsoid(0,.556,pony?.435:.373,.142,.106,pony?.157:.122,cream,11,5);
  if(pony){
    m.ellipsoid(0,.537,.56,.093,.041,.033,teak,7,4);
    m.ellipsoid(0,.536,-.061,.214,.073,.173,cranberry,10,5);
    for(let i=0;i<5;i++)bead(m,0,.452+.071*i,-.062+i*.048,.093,honey);
    m.curve([[0,.413,-.294,.072,honey],[-.13,.357,-.471,.088],[-.232,.089,-.551,.007]],7);
    m.rod(0,.008,-.061,0,1.021,-.061,.024,gold);
    bead(m,0,1.01,-.061,.057,honey);
  }else{
    bead(m,0,.58,.479,.069,cranberry);
    bead(m,-.017,.601,.538,.018,pearl);
    bead(m,0,.431,-.327,.079,cream);
  }
  eyes(m,.675,.395,.031,.106);
  hoop(m,0,.462,.139,legs*.776,.021,cranberry);
  bead(m,0,.437,.301,.038,gold);
}
export function polar(m,head=false){
  const y=head?.25:.579;
  if(!head){
    m.ellipsoid(0,.292,0,.236,.291,.219,cream,13,7);
    for(const d of sides){
      m.ellipsoid(.164*d,.094,.139,.118,.123,.137,pearl,11,5);
      m.ellipsoid(.164*d,.095,.26,.071,.072,.024,pink,9,4);
      m.ellipsoid(.215*d,.291,.103,.081,.187,.108,pearl,10,5);
    }
    hoop(m,0,.405,.016,.239,.052,0x3375b3);
    m.block(.111,.276,.237,.121,.254,.05,0x277ac6,.022);
  }
  m.ellipsoid(0,y,.031,.29,.236,.246,pearl,14,8);
  for(const d of sides){
    bead(m,d*.209,y+.168,.046,.094,pearl);
    bead(m,d*.208,y+.177,.105,.052,0xe5aca5);
  }
  eyes(m,y+.006,.255,.027,.105);
  m.ellipsoid(0,y-.061,.255,.129,.092,.082,cream,10,5);
  m.ellipsoid(0,y-.023,.322,.063,.037,.036,ink,9,5);
}
export function snowman(m,icing=false){
  m.ellipsoid(0,.246,0,.287,.28,.275,icing?cream:pearl,12,7);
  for(const d of sides){
    if(!icing)m.rod(.121*d,.257,0,.398*d,.411,.061,.023,teak);
    bead(m,.377*d,.407,.054,.071,cranberry);
  }
  for(const y of [.233,.349])bead(m,0,y,.268,.029,ink);
  m.ellipsoid(0,.589,0,.224,.21,.22,pearl,13,7);
  hoop(m,0,.433,0,.217,.052,cranberry);
  m.block(-.083,.363,.237,.096,.222,.072,cranberry,.016);
  eyes(m,.621,.202,.027,.074);
  m.sweep([[0,.565,.192,.049,honey],[.057,.531,.372,.005,0xe46518]],8);
  m.frustum(0,.742,0,.273,.273,.041,ink,13);
  m.frustum(0,.847,0,.144,.174,.197,ink,13);
  m.frustum(0,.793,0,.152,.157,.053,spruce,13);
  holly(m,.066,.788,.132,.277);
}
export function letter(m,c=pearl,a=cranberry){
  m.block(0,.253,0,.784,.482,.082,c,.022);
  stroke(m,[[-.386,.019,.046],[0,.316,.046],[.38,.016,.046]],.012,a);
  m.tri([-.39,.488,.056],[.39,.488,.056],[0,.18,.062],shade(c,.93));
  stroke(m,[[-.386,.486,.062],[0,.185,.068],[.388,.486,.062]],.014,a);
  bead(m,0,.21,.074,.081,a);
  badge(m,0,.21,.158,.044,gold,5);
  m.box(-.292,.371,-.049,.141,.17,.023,a);
  for(const y of [.133,.206,.273])m.box(.129,y,-.044,.394,.015,.013,teak);
}
export function sleigh(m,c=cranberry){
  for(const d of sides){
    m.curve([[-.427,.03,d*.204,.024,honey],[-.007,.03,d*.204,.023],
      [.39,.061,d*.204,.026],[.521,.197,d*.204,.03],[.451,.24,d*.204,.026]],7);
    for(const s of sides)m.rod(s*.22,.04,d*.204,s*.221,.212,d*.204,.023,brass);
    m.group(0,0,.204*d,0,()=>{
      m.quad([-.392,.546,0],[-.267,.159,0],[.302,.159,0],[.39,.371,0],c);
      m.curve([[-.412,.554,0,.026,gold],[-.173,.404,0,.023],[.132,.318,0,.023],[.4,.382,0,.028]],7);
      badge(m,-.119,.277,.016*d,.076,gold,5);
    });
  }
  m.block(0,.205,0,.591,.112,.414,c,.019);
  m.block(-.319,.388,0,.11,.324,.41,c,.027);
  m.block(.32,.273,0,.103,.21,.427,c,.021);
  m.block(-.135,.353,0,.213,.216,.258,spruce,.021);
  m.box(-.135,.383,0,.223,.043,.265,gold);
  bow(m,-.136,.482,0,.434);
}
