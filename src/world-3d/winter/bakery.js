import {plate,toast,coffee,coconut,pea} from '../kitchen/table.js';
import {shade,bead,loop,hoop,sides,tau,gold,teak,pearl,ink,badge} from '../items/materials.js';
import {cap,cane,holly,cookie,cream,honey,cranberry,spruce,bow,
  bell,letter,snowman,snowCrystal,eyes,tree} from './figures.js';
import {poinsettia,pudding} from './ornaments.js';
import {bonbon} from './parcels.js';

function shell(m,r=.34){
  m.frustum(0,.069,0,r*.89,r,.134,toast,20);
  for(let i=0;i<20;i++)m.group(0,0,0,i*tau/20,()=>{
    m.rod(0,.037,r*.872,0,.114,r*.98,.044,i%2?toast:0xdb8231,7);
  });
  m.frustum(0,.117,0,r*.908,r*.911,.042,cream,18);
}
function praline(m){
  m.ellipsoid(0,.177,0,.264,.183,.239,coffee,14,7);
  eyes(m,.207,.213,.029,.082,cream);
  bead(m,0,.128,.251,.061,cranberry);
  for(const d of sides){
    m.curve([[d*.114,.279,0,.029,teak],[d*.196,.39,0,.024],[d*.29,.428,0,.019],[d*.301,.561,0,.011]],7);
    m.rod(d*.191,.393,0,d*.191,.518,0,.021,teak);
  }
}
function logCake(m){
  m.rod(-.359,.201,0,.351,.201,0,.204,coffee,17);
  m.rod(-.371,.201,0,.376,.201,0,.171,cream,18);
  for(const d of sides){
    const pts=[];
    for(let j=0;j<48;j++){
      const r=.019+j*.003;
      pts.push([d*.378,.201+r*Math.cos(j*.29),r*Math.sin(j*.29)]);
    }
    for(let i=1;i<pts.length;i++)m.rod(...pts[i-1],...pts[i],.016,coffee,6);
  }
  for(let j=0;j<11;j++){
    const a=j*.312;
    m.rod(-.353,.201+.183*Math.sin(a),.185*Math.cos(a),.344,
      .201+.183*Math.sin(a),.185*Math.cos(a),.038,j%2?coffee:shade(coffee,1.115),8);
  }
  holly(m,-.104,.423,0,.411);
}
function biscuit(m,k){
  const pony=k==='carousel',height=pony?.287:.382;
  m.ellipsoid(0,height,0,.347,.359,.067,toast,16,7);
  loop(m,0,height,.044,.286,.297,.019,cream,20);
  if(pony){
    m.ellipsoid(0,.271,.07,.16,.091,.019,teak,9,5);
    m.ellipsoid(.112,.382,.076,.084,.073,.018,cream,9,5);
    m.rod(.09,.302,.081,.117,.41,.081,.038,teak,7);
    for(const d of sides)m.rod(.106*d,.237,.08,.124*d,.148,.08,.022,teak,6);
    m.curve([[-.158,.287,.081,.021,teak],[-.233,.27,.081,.026],[-.178,.21,.081,.012]],6);
    m.box(.002,.311,.096,.126,.092,.025,cranberry);
  }else{
    m.box(0,.331,.074,.257,.231,.044,cranberry);
    for(let i=0;i<3;i++)m.box(0,.249+i*.069,.107,.221,.017,.019,cream);
    m.ellipsoid(0,.491,.067,.133,.113,.031,coconut,10,5);
    eyes(m,.481,.101,.016,.052);
    m.box(0,.58,.113,.248,.107,.026,coffee);
    m.box(0,.566,.132,.228,.026,.017,honey);
    for(const d of sides)m.box(.073*d,.157,.082,.074,.129,.032,coffee);
  }
}
export function dessert(m,line){
  const {c,accent:a,def:{key}}=line;
  plate(m,c);
  m.group(0,.131,0,0,()=>{
    switch(key){
      case 'santa':
        for(let i=0;i<5;i++)m.group(.201*Math.cos(i*1.256),.051+.009*i,.204*Math.sin(i*1.256),i*.219,()=>{
          m.frustum(0,0,0,.177,.181,.071,toast,12);
          for(let j=0;j<10;j++)bead(m,.126*Math.sin(tau*j/10),.031,.129*Math.cos(tau*j/10),.039,0xffc15e);
          bead(m,0,.03,0,.069,i%2?cranberry:coffee);
        });
        holly(m,0,.166,.047,.334);break;
      case 'reindeer':praline(m);break;
      case 'elf':
        m.frustum(0,.122,0,.201,.243,.244,cranberry,12);
        m.ellipsoid(0,.247,0,.246,.103,.246,toast,12,6);
        cap(m,0,.314,0,.683,spruce);break;
      case 'snowman':snowman(m,true);break;
      case 'gingerbread':
        m.group(0,.081,.406,0,()=>cookie(m,0),1,-1.29);break;
      case 'peppermint':
        for(const d of sides)m.group(d*.071,.131,.428,d*.41,()=>cane(m,0,0,0,.914,d>0?cranberry:spruce),1,-1.435);
        bow(m,0,.247,0,.509,cranberry);break;
      case 'carousel':case 'nutcracker':
        m.group(0,.038,.196,0,()=>biscuit(m,key),1,-.753);break;
      case 'holly':
        hoop(m,0,.079,0,.249,.087,toast,17);
        hoop(m,0,.133,0,.25,.053,spruce,17);
        for(let i=0;i<12;i++)bead(m,.246*Math.cos(i*tau/12),.188,.246*Math.sin(i*tau/12),.044,i%2?cream:cranberry);
        bow(m,-.02,.174,.259,.433,cranberry);break;
      case 'bauble':
        m.ellipsoid(0,.193,0,.278,.242,.279,0xffe1cc,16,9);
        hoop(m,0,.201,0,.279,.013,cranberry,16);
        m.frustum(0,.428,0,.073,.071,.079,toast,11);
        loop(m,0,.511,0,.05,.071,.017,coffee);
        for(let i=0;i<8;i++)m.group(0,0,0,i*tau/8,()=>bead(m,0,.29,.257,.026,honey));break;
      case 'sleigh':m.group(0,0,0,.521,()=>logCake(m));break;
      case 'robin':
        shell(m,.297);
        for(let j=0;j<5;j++)hoop(m,0,.158+.026*j,0,.256+j*.007,.023,j%2?coffee:teak,11);
        for(let i=0;i<3;i++)m.ellipsoid(.112*Math.cos(i*2.094),.243,.105*Math.sin(i*2.094),.096,.121,.087,i?0x9adbd7:cream,8,5);
        break;
      case 'snowflake':
        m.frustum(0,.076,0,.369,.362,.147,toast,12);
        m.group(0,.178,0,0,()=>snowCrystal(m,0,0,0,.631,pearl,0x7bb5e2),1,-1.571);break;
      case 'pudding':pudding(m);break;
      case 'cracker':
        for(const d of sides)m.group(.054*d,.012,d*.136,d*.197,()=>bonbon(m,d>0?0x832b4d:0x543424,honey,true),.619);
        break;
      case 'poinsettia':shell(m);m.group(0,.133,0,0,()=>poinsettia(m,.783));break;
      case 'penguin':
        for(const d of sides)m.ellipsoid(0,.179+.083*d,0,.272,.092,.277,ink,14,7);
        m.frustum(0,.178,0,.246,.247,.093,cream,13);
        for(const d of sides)bead(m,d*.106,.297,.093,.078,pearl);
        eyes(m,.337,.16,.026,.107);
        m.sweep([[0,.287,.122,.043,honey],[0,.256,.211,.006]],6);
        break;
      case 'post':
        m.group(0,.107,.229,0,()=>letter(m,toast,cranberry),.913,-1.407);break;
      case 'choir':
        m.block(0,.119,0,.581,.23,.407,0xb77137,.046);
        for(const d of sides)m.group(d*.138,.251,0,0,()=>{
          m.block(0,0,0,.292,.057,.406,coconut,.021);
          for(let j=0;j<5;j++)m.box(0,.033,-.084+.041*j,.247,.011,.009,coffee);
          m.ellipsoid(0,.037,.014,.037,.017,.029,coffee,7,4);
          m.box(.029,.037,-.046,.017,.016,.116,coffee);
        },1,0,d*.142);
        m.box(0,.27,.124,.042,.026,.32,cranberry);break;
      case 'evergreen':
        m.frustum(0,.05,0,.232,.232,.102,toast,11);tree(m,0,.046,0,.781,true,pea);break;
      case 'polar':
        m.ellipsoid(0,.204,0,.324,.237,.286,coconut,14,8);
        for(const d of sides)bead(m,.217*d,.342,.093,.089,coconut);
        eyes(m,.239,.262,.026,.105);
        m.ellipsoid(0,.209,.281,.061,.033,.022,teak,8,4);break;
      case 'globe':
        m.frustum(0,.067,0,.303,.301,.112,toast,16);
        m.ellipsoid(0,.247,0,.261,.223,.257,0x72bfec,16,9);
        snowCrystal(m,0,.223,.258,.233,pearl);
        for(let j=0;j<9;j++)bead(m,Math.sin(j*2.31)*.182,.411,.156*Math.cos(j*2.31),.021,pearl);break;
      case 'bells':
        for(const d of sides)bell(m,.196*d,.027,d*.061,.714,0xb95718,.118*d);
        holly(m,0,.369,.107,.383);
        break;
      case 'star':
        shell(m,.324);
        for(let j=0;j<5;j++)m.group(0,.161,0,j*tau/5,()=>{
          m.tri([-.106,0,.109],[.106,0,.109],[0,.033,.369],honey);
          m.rod(-.092,.019,.107,0,.054,.367,.016,toast,6);
          m.rod(.092,.019,.107,0,.054,.367,.016,toast,6);
        });
        m.ellipsoid(0,.183,0,.194,.086,.188,0xe57c17,12,6);
        break;
    }
  });
}
