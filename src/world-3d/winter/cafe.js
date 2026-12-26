import {toast,herbs,lime,coffee} from '../kitchen/table.js';
import {shade,bead,hoop,sides,tau,gold,teak,pearl,badge} from '../items/materials.js';
import {cane,holly,cream,cranberry,spruce,cookie,snowCrystal} from './figures.js';

// Glaze colours are festive, but tea and milk should reflect the ingredients.
export const winterDrink={
  santa:0x7c4025,reindeer:0xa95b31,elf:0x8cc955,snowman:0xbf6b2b,gingerbread:0x9e5f2a,
  peppermint:0x78392a,nutcracker:0x713118,holly:0xe82848,bauble:0xffddb1,sleigh:0xeb8626,
  robin:0x9d3827,snowflake:0xfff8d9,pudding:0xefc674,cracker:0xd9e962,poinsettia:0xce182f,
  carousel:0xc88043,penguin:0x43251c,post:0xd31837,choir:0xf7ae39,evergreen:0x88c14c,
  polar:0xe0ba82,globe:0x4851c0,bells:0xff8625,star:0xbd6426,
};
export function garnish(m,key,h){
  switch(key){
    case 'santa':
      for(let i=0;i<5;i++)m.group(Math.sin(1.26*i)*.134,h+.048,.112*Math.cos(i*1.26),i*.469,()=>{
        m.block(0,0,0,.104,.103,.112,pearl,.032);
      },1,i*.231,i*.172);
      cane(m,-.209,h+.041,.089,.376);break;
    case 'reindeer':
      for(let i=0;i<2;i++){
        const d=i?1:-1;
        m.curve([[d*.14,h+.012,.074,.011,coffee],[d*.14,h+.219,.024,.012],[d*.22,h+.284,.024,.009]],6);
        m.rod(.144*d,h+.201,.034,.109*d,h+.289,.024,.009,coffee);
      }
      bead(m,0,h+.038,.178,.056,cranberry);break;
    case 'elf':holly(m,-.124,h+.089,.039,.319);break;
    case 'snowman':
      for(const d of sides)bead(m,d*.111,h+.064,-.049,.119,pearl);
      bead(m,0,h+.142,.06,.099,cream);break;
    case 'gingerbread':m.group(-.201,h+.04,.104,-.21,()=>cookie(m,0),.32,0,.396);break;
    case 'peppermint':cane(m,-.193,h+.01,-.064,.536);break;
    case 'nutcracker':
      for(const d of sides)m.ellipsoid(.091*d,h+.049,.084,.063,.054,.089,toast,8,4);
      break;
    case 'bauble':
      for(const d of sides)bead(m,.082*d,h+.064,.063,.083,pearl);break;
    case 'sleigh':
      for(const d of sides)m.rod(d*.047,h,-.076,d*.128,h+.212,-.061,.021,toast);
      m.group(-.167,h+.052,.051,.111,()=>lime(m,0,0,0,.144),1,1.179);break;
    case 'robin':
      for(const d of sides)m.ellipsoid(d*.079,h+.049,.011,.067,.051,.073,0x80211a,9,5);break;
    case 'snowflake':
      snowCrystal(m,-.166,h+.167,.046,.226,0x6ebdfa);break;
    case 'pudding':
      for(let i=0;i<16;i++)bead(m,.187*Math.sin(i*2.417),h+.042,.142*Math.cos(i*2.545),.009,teak);
      break;
    case 'penguin':case 'globe':case 'polar':
      bead(m,0,h+.082,.046,.177,pearl);
      if(key==='globe')snowCrystal(m,0,h+.137,.206,.164,0x7385cc);
      else for(let i=0;i<4;i++)bead(m,.109*Math.sin(i*2.19),h+.219,.029+.096*Math.cos(i*2.19),.021,key==='polar'?cream:teak);
      break;
    case 'post':
      for(const d of sides){
        bead(m,.066*d,h+.104,.084,.074,cranberry);
        m.rod(.067*d,h+.111,.084,0,h+.284,.047,.009,spruce);
      }break;
    case 'poinsettia':
      for(let j=0;j<6;j++)m.group(0,h+.028,0,j*tau/6,()=>{
        m.ellipsoid(0,0,.109,.047,.013,.077,cranberry,8,4);
      });
      bead(m,0,h+.041,0,.037,gold);break;
    case 'carousel':for(const d of sides)
      m.group(.097*d,h+.053,.1,.214*d,()=>m.block(0,0,0,.11,.089,.102,toast,.012));break;
    case 'cracker':case 'bells':
      m.group(-.16,h+.084,.037,0,()=>lime(m,0,0,0,.123),1,1.143);
      if(key==='bells')badge(m,.102,h+.104,.058,.081,gold,5);
      break;
    case 'star':badge(m,-.116,h+.127,.113,.109,gold,5);break;
  }
}
