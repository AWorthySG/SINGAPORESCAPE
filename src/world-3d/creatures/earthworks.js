import {sides,shade,pearl,gold,dark} from './shapes.js';
import {loop,bead,rigid} from '../../preview-3d/models/figure.js';
import {crag} from './masonry.js';
import {leaf} from '../field/details.js';

const bronze=0xb46c30,iron=0x525468,bright=0xffac24,rust=0xb45121;
function girder(m,d,c){
  for(let i=-1;i<=1;i++){
    const x=d*(.291+.054*i),z=-.14+.059*i;
    const top=.581-.049*i*i;
    const end=x+d*(.15+.027*i);
    m.sweep([[x,.103,z,.032,iron],[x,.289,z,.036,c],
      [end,top-.082,z-.092,.029,bronze],[end,top,z-.093,.029,iron]],8);
    for(let j=0;j<4;j++){
      const a=(j+1)/5;
      m.rod(x+(end-x)*a,.289+(top-.371)*a,z-.094*a,
        x+(end-x)*a+.012*d,.306+(top-.371)*a,z-.094*a,.043,0x6d4532,8);
    }
  }
}
function foundry(m,c){
  const bar=shade(c,.638);
  m.lathe([[-.244,0,0,bar],[-.203,.163,.154,c],[-.13,.246,.211,bar],
    [.018,.321,.236,c],[.164,.342,.239,c],[.21,.187,.139,bar],[.242,0,0,c]],9,false);
  m.group(0,.329,0,.073,()=>{
    m.block(0,0,0,.433,.286,.356,bar,.063);
    m.block(0,.019,.056,.443,.169,.321,c,.041);
    m.block(0,.127,.043,.401,.07,.327,shade(c,1.216),.017);
    for(const d of sides){
      m.block(d*.107,-.011,.217,.134,.051,.046,0x3d2430,.014);
      m.block(d*.107,-.014,.241,.098,.018,.013,bright,.005);
      bead(m,d*.15,.094,.198,.019,bronze);
    }
    for(let j=-2;j<=2;j++)m.rod(j*.053,-.139,.213,j*.059,-.076,.232,.012,bronze,6);
  });
  for(const d of sides){
    const chain=[[.312,.219,.033],[.304,.201,.178],[.221,.154,.227],[.127,.102,.257],
      [.04,.039,.263],[-.066,-.027,.248],[-.158,-.103,.187],[-.22,-.116,.036],
      [-.226,-.066,-.124],[-.171,.043,-.216],[.011,.082,-.237],[.177,.193,-.178],[.291,.184,-.13]];
    for(let j=0;j<chain.length;j++){
      const [x,y,z]=chain[j];
      m.group(d*x,y,z+.016*d,j%2?-.616:.376,()=>{
        loop(m,0,0,0,.046,.088,.018,j%2?iron:0x373548,m.coarse?7:10);
      },1,j>6?.68:0,-d*(j>6?1.53:.973));
    }
    for(let j=0;j<3;j++){
      const x=(.317-.024*j)*d;
      m.group(x,.147+j*.039,-.021-.063*j,0,()=>{
        m.block(0,.019,0,.293,.081,.196,j%2?bar:c,.021);
        bead(m,.081*d,.053,.061,.026,bronze);
      },1,-.241,-.211*d);
    }
  }
}
function drum(m,c){
  m.group(0,-.04,.217,-.432,()=>{
    m.lathe([[-.222,0,0,iron],[-.198,.117,.117,dark],[-.139,.192,.192,c],
      [.023,.212,.212,pearl],[.11,.174,.174,0xf68714],[.147,.108,.108,0x863c22],
      [.179,.084,.084,iron],[.203,.092,.092,0x914926],[.209,.06,.06,gold],[.174,0,0,dark]],13,true,true);
    for(const d of sides){
      m.frustum(0,.056*d,0,.219,.211,.034,d<0?iron:bright,13);
      m.rod(.24*d,.035,-.044,.208*d,.018,.103,.034,bronze,6);
    }
  },1,1.294);
}
function vents(m,d,c){
  m.group(d*.294,.251,-.097,0,()=>{
    const h=d>0?.244:.393;
    m.lathe([[-.211,0,0,c],[-.067,.103,.102,shade(c,.64)],[.04,.104,.096,c],
      [h-.031,.061,.062,c],[h,.084,.077,0xba6e36],[h+.033,.084,.077,0xeca24b],
      [h+.033,.053,.051,0x4c303b],[h-.014,0,0,bright]],8,true);
    for(let i=0;i<3;i++)m.frustum(0,.023+.061*i,0,.106-.009*i,.104-.009*i,.023,bronze,8);
  },1,-.237,-d*.383);
}
function assemble(m,p,c,k){
  const {key}=p;
  if(key==='rust_golem')return foundry(m,c);
  if(key==='concrete_golem')return drum(m,c);
  if(key==='mud_golem'){
    for(let j=0;j<4;j++){
      const a=1.571*j;
      m.group(0,.424,-.016,a,()=>{
        const top=j===0?.207:.156;
        m.curve([[0,0,0,.038,0x49622d],[.016,.093,.042,.022,0x6d852f],[0,top,.114,.011,0x9eb835]],6);
        leaf(m,0,top,.114,0,.178,0x84b733,.286,.511);
      });
    }
  }
  for(const d of sides){
    if(key==='kiln_sentinel')vents(m,d,c);
    if(key==='rebar_golem')girder(m,d,c);
    if(key==='sandcastle_golem'){
      const x=d*.376;
      m.frustum(x,.24,-.084,.128,.093,.247,c,10);
      m.frustum(x,.352,-.084,.128,.121,.064,k,10);
      for(let i=0;i<6;i++)m.group(x,.387,-.084,i*1.047,()=>{
        m.block(0,0,.09,.059,.074,.059,k,.009);
      });
      m.ellipsoid(x,.284,.021,.024,.044,.012,0x8d592f,7,4);
    }
    if(key==='brickclay_golem'){
      for(let j=0;j<3;j++)m.group(d*(.304+.014*j),.237-.076*j,-.029,0,()=>{
        m.block(0,0,0,.261,.085,.284,j%2?k:c,.019);
        for(let i=0;i<2;i++)m.ellipsoid(d*(-.037+.091*i),.044,.066,.028,.009,.053,shade(c,.487),7,5);
      },1,.173,-d*.448);
    }
    if(key==='saltbolt_golem'){
      for(let j=0;j<3;j++){
        const x=.319*d,h=.188;
        m.group(x,h,-.126*j,0,()=>{
          m.lathe([[-.084,0,0,iron],[.048,.107,.103,k],[.076,.104,.098,0x7eaac9],
            [.268,.064,.068,0x7ed8e6],[.38,0,0,pearl]],5,false);
        },.891+.13*j,-.203*j,-d*(.259+.237*j));
      }
    }
    if(key==='gravel_greeter'){
      for(let i=0;i<3;i++)crag(m,d*(.136+.071*i),.032-i*.071,.131,.119,.091,.113,i%2?c:k,.94*d);
      leaf(m,.046*d,.493,0,d*1.601,.196,0x8fc536,1.257,.416);
    }
  }
}
export function works(m,p,c,k){
  rigid(m,'trade/'+p.key+'/'+c+'/'+k,q=>assemble(q,p,c,k),m.coarse);
}
export function hammer(m,p,d,to,c,k){
  m.group(...to,-d*.097,()=>{
    if(p.key==='saltbolt_golem'){
      m.group(0,0,.141,0,()=>{
        m.frustum(0,.094,0,.147,.011,.318,iron,10);
        const thread=[];
        for(let i=0;i<=21;i++){
          const a=i*1.079+p.t*4+p.hit*2.76,r=.139-.0058*i;
          thread.push([r*Math.sin(a),-.018+.013*i,r*Math.cos(a),r*.172,0x8cdae1]);
        }
        m.curve(thread,6);
      },1,1.571);
    }else if(p.key==='rust_golem'){
      m.group(0,0,.003,0,()=>{
        m.frustum(0,0,0,.166,.163,.236,iron,10);
        for(const dir of sides)m.frustum(0,.093*dir,0,.187,.186,.037,rust,10);
        for(let j=0;j<8;j++){
          const x=.127*Math.sin(j*.785),z=.127*Math.cos(j*.785);
          m.rod(x,.114,z,x,.147,z,.024,bronze,6);
        }
      },1,1.571);
    }else if(p.key==='gravel_greeter'){
      for(let j=-1;j<=1;j++){
        const x=j*.069;
        crag(m,x,.146-.019*j*j,.119,.052,.089,.049,j?k:c,.23*j);
      }
    }
  },1,-.079+.249*p.hit,.143*d);
}
