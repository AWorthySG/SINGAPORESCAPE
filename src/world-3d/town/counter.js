// The familiar faces a new player meets around Kampong Glam. These coats
// follow the round mascot body, even where the front opens into a V.
import {bead,brass,gleam,gold,ink,leather,pearl,sides} from '../../preview-3d/models/figure.js';
import {flower,leaves} from '../../preview-3d/models/headwear.js';

const red=0xd32b2f,green=0x486322,leaf=0x789735,cream=0xffe3a8;
function vest(m) {
  const velvet=0x452938;
  const edge=(i,k)=>{
    const a=i*Math.PI/12;
    const u=Math.cos(a),v=Math.sin(a),q=Math.abs(i);
    const [r,y,c]=[
      [.337,.296+.094*(q===0),ink],
      [.365,.333+.089*(q===0),0x352230],
      [.426,.469,velvet],
      [.455,.667,0x644244],
      [.457,.787-.082*Math.max(0,u),ink],
      [.449,.809-.081*Math.max(0,u),0x392638]
    ][k];
    return [r*v,y,r*u*.917,v,[0,-.712,-.22,-.056,0,.54][k],u,c];
  };
  for(let i=-12;i<12;i++)for(let k=0;k<5;k++){
    const a=edge(i,k),b=edge(i+1,k),c=edge(i+1,k+1),d=edge(i,k+1);
    m.vertex(...a);m.vertex(...b);m.vertex(...d);
    m.vertex(...b);m.vertex(...c);m.vertex(...d);
  }
  for(const d of sides)m.group(0,.738,.429,0,()=>{
    m.ellipsoid(.093*d,0,0,.091,.086,.062,0x8b1621,12,6);
    m.ellipsoid(.09*d,.009,.014,.084,.079,.059,red,12,6);
    m.ellipsoid(.111*d,.044,.061,.043,.018,.012,0xff8165,7,3);
  },1,0,d*.18);
  m.block(0,.737,.491,.082,.096,.065,0xea4029,.023);
  for(let i=0;i<2;i++){
    bead(m,0,.489+i*.117,.402+i*.016,.048,brass);
    bead(m,0,.498+i*.117,.412+i*.016,.041,gold);
    bead(m,-.012,.51+i*.117,.446+i*.016,.012,gleam);
  }
}
function apron(m,checks) {
  const cloth=checks?0xcd2928:0xfff8f0,trim=checks?0xea5441:0xe8d5c8;
  const point=(u,v,z=0)=>{
    const a=u*.163,r=.445+z+.028*Math.sin(v*.54);
    return [r*Math.sin(a),.229+v*.081-.022*Math.cos(a),r*.917*Math.cos(a)];
  };
  m.lathe([[.187,.391,.344,ink],[.211,.442,.406,trim],[.341,.45,.413,cloth],
    [.566,.467,.413,cloth],[.688,.456,.41,trim],[.707,.456,.407,ink],[.718,.449,.405]],20,true,true);
  for(let i=-8;i<8;i++)for(let j=0;j<6;j++){
    const c=!checks?cloth:(i+j)%2===0?cream:i%2?0xeb5430:0xf48560;
    m.quad(point(i,j,.016),point(i+1,j,.016),point(i+1,j+1,.016),point(i,j+1,.016),c);
  }
  for(const d of sides) {
    m.ellipsoid(d*.109,.546,-.477,.144,.067,.063,cream,9,4);
    m.curve([[0,.538,-.473,.052,cream],[.174*d,.46,-.491,.051,pearl],[.246*d,.327,-.461,.036,cream]],6);
  }
  m.ellipsoid(0,.469,.449,.19,.123,.047,leather,13,6);
  m.ellipsoid(0,.479,.46,.18,.115,.047,checks?cream:pearl,13,6);
  m.block(0,.542,.483,.373,.065,.065,checks?cream:pearl,.021);
  m.rod(-.142,.567,.513,.142,.567,.513,.012,brass,5);
}
function fieldKit(m,siti) {
  // The expedition scarf rounds the back of the head below the sun hat.
  if(siti) {
    m.ellipsoid(0,1.052,-.174,.466,.414,.29,green,15,8);
    for(const d of sides)m.curve([[.241*d,1.366,.092,.075,green],[.373*d,1.192,.07,.079,leaf],
      [.421*d,.969,.05,.083,leaf],[.381*d,.864,.125,.112,green],[.227*d,.782,.381,.07,leaf]],8);
  }
  m.lathe([[.722,.431,.414,green],[.77,.486,.445,leaf],[.808,.46,.423,green],[.843,.433,.403]],18,true,true);
  for(const d of sides){
    m.rod(.254*d,.743,.382,.124*d,.515,.44,.021,ink,6);
    m.ellipsoid(.273*d,.339,.111,.136,.123,.223,green,9,4);
    m.ellipsoid(.279*d,.337,.29,.086,.058,.049,leaf,7,4);
  }
  bead(m,0,.752,.448,.067,leaf);
  m.block(0,.642,-.491,.644,.683,.32,green,.069);
  m.block(0,.742,-.61,.625,.342,.14,leaf,.047);
  for(const d of sides){
    m.block(.199*d,.644,-.696,.076,.22,.037,leather,.015);
    m.block(.199*d,.631,-.716,.091,.043,.027,gold,.01);
  }
  leaves(m,0,1.43,.37,.548);
}

export function fit(m,s) {
  switch(s.id){
    case 'banker':vest(m);return true;
    case 'hawker':apron(m,true);return true;
    case 'life_ah_huat':
      apron(m,false);
      for(let i=0;i<2;i++)m.rod(-.29+.056*i,.839,.321,-.234+.056*i,.94,.362,.009,ink,5);
      m.rod(-.288,.929,.321,-.182,.857,.379,.01,ink,6);
      return true;
  }
  return false;
}
export function finishing(m,s) {
  if(s.id==='rq_ranger_siti'||s.id==='rq_ranger_boon')fieldKit(m,s.id==='rq_ranger_siti');
  if(s.id==='life_faridah') {
    m.lathe([[.586,.437,.406,0xa54491],[.658,.501,.479,0xd969a8],
      [.708,.507,.456,0x983277],[.771,.489,.455,0xe775ae],[.804,.456,.408,0xf6a3c1]],20,true,true);
    flower(m,.272,.795,.386,.079,0xf54e35);
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5;
      m.group(.469*Math.sin(a),.314+i%2*.108,.452*Math.cos(a),a,()=>flower(m,0,0,0,.067,0xff81a4));
    }
  }
}
export function brassKey(m) {
  // Rounded quatrefoil ring, thumb stop and two stepped teeth.
  m.rod(0,-.162,0,0,.161,0,.032,brass,10);
  m.rod(0,-.162,.013,0,.161,.013,.025,gold,9);
  for(const d of sides){
    m.block(.028,-.116+.031*d,.011,d===1?.106:.134,.041,.052,gold,.009);
  }
  const points=Array.from({length:33},(_,i)=>{
    const a=i*Math.PI/16,r=.092+.024*Math.cos(a*4);
    return [r*Math.sin(a),.226+r*Math.cos(a),.01,.029,gold];
  });
  m.sweep(points,8);
  for(const v of [.098,-.083])m.frustum(0,v,.008,.049,.048,.027,gleam,8);
  bead(m,-.079,.238,.032,.016,gleam);
}
export function foldedTowel(m){
  m.curve([[-.064,-.16,.048,.058,cream],[-.066,-.028,.062,.065,0xfff9ee],
    [-.043,.084,.041,.078,cream],[.026,.101,-.018,.066,pearl],[.082,-.093,-.053,.046,cream]],9);
  m.ellipsoid(-.064,-.154,.057,.059,.023,.058,pearl,8,4);
}
