import {wood,teak,jute,gold,ink,red,cedar,pearl,pink,lime,jade,grape,sides,rosette,blossom,shade,loop} from './details.js';
import {blades} from './sprays.js';

// Roof, comb housing, flowers and the immediate habitat.
const hives={
  hive_buloh:['flat',0xba6724,0xf2a549,'stilt'],
  hive_celestial:['lantern',0xc597e9,0xe7d5ff,'mist'],
  hive_changi:['gable',0xffbc45,0x505acc,'beach'],
  hive_gardens:['flat',0xee6d88,pink,'garden'],
  hive_kampong:['thatch',0xffc050,pearl,'log'],
  hive_kranji:['flat',0xefad37,jute,'shade'],
  hive_macritchie:['gable',0xc56985,0xb871ff,'wood'],
  hive_mandai:['flat',0xe59532,0xefb32e,'tree'],
  hive_rift:['spire',0xaa48b1,0xd29ffa,'ring'],
  hive_southern:['thatch',0xd93936,0xe63c41,'isle'],
  hive_temasek:['pavilion',0xe39220,0xf6bb2c,'pond'],
  hive_ubin:['flat',0xce7537,0xe4a13f,'nut'],
  home_hive:['tile',0xf4b044,0xff8597,'garden']
};
function roof(m,k,c,lod){
  if(k==='flat'){
    m.block(0,.693,0,.787,.083,.679,wood);
    m.block(0,.742,0,.772,.052,.66,0xf5a559,.022);
    if(!lod)for(const d of sides)m.box(d*.136,.77,0,.011,.009,.62,cedar);
  }else if(k==='gable'||k==='tile'){
    for(const d of sides)m.group(.187*d,.713,0,0,()=>{
      m.box(0,0,0,.466,.066,.683,k==='tile'?0xb3342a:wood);
      for(let i=-2;i<=2;i++)m.rod(-.218,.026,i*.129,.224,.026,i*.129,.067,k==='tile'?red:cedar,7);
    },1,0,-d*.433);
    m.rod(0,.83,-.373,0,.83,.373,.053,k==='tile'?0xe97131:wood);
  }else{
    const thatch=k==='thatch',color=thatch?0xe39c37:k==='lantern'?0x9c75d6:c;
    m.frustum(0,.749,0,.543,.114,.237,color,thatch?14:8);
    if(!lod)for(let j=0;j<(thatch?16:8);j++) {
      const a=j*(thatch?.393:.785);
      m.rod(.106*Math.sin(a),.861,.106*Math.cos(a),.49*Math.sin(a),.631,.49*Math.cos(a),
        thatch?.059:.019,thatch?jute:shade(color,1.361),6);
    }
    m.frustum(0,.882,0,.102,.077,.071,gold,9);
    if(!thatch)m.ellipsoid(0,.941,0,.054,.058,.054,pearl,7,4);
  }
}
export function hive(m,o,state,lod) {
  const [cap,c,bloom,zone]=hives[o.objId]||hives.home_hive;
  const mist=zone==='mist'||zone==='ring',wet=zone==='pond'||zone==='stilt';
  const rounded=zone==='log'||zone==='isle';
  m.ellipsoid(0,.038,0,.561,.085,.481,wet?0x227989:mist?0x8661a6:0x6d8e2a,12,4);
  for(const d of sides){
    for(const f of sides){
      const x=d*.251,z=f*.211;
      m.rod(x,.217,z,.317*d,.037,z*1.459,.054,wood,7);
      if(zone==='stilt')m.rod(x,.137,z,.408*d,.038,.097*f,.031,teak,6);
    }
    if(rounded)m.rod(d*.337,.077,-.192,d*.337,.077,.184,.086,wood);
  }
  for(let i=0;i<3;i++){
    const tint=i===1?shade(c,1.296):i===2?shade(c,1.076):c,y=.243+i*.162;
    if(rounded){
      m.frustum(0,y,0,.364,.354,.157,tint,13);
      m.frustum(0,y+.079,0,.367,.367,.021,wood,14);
    }else{
      m.block(0,y,0,.638,.159,.562,tint,.027);
      m.block(0,y+.077,0,.668,.03,.595,mist?grape:wood,.013);
    }
  }
  roof(m,cap,c,lod);
  const z=rounded?.354:.286;
  m.block(0,.319,z,.243,.069,.032,ink,.028);
  m.block(0,.27,z+.046,.264,.043,.116,cedar,.012);
  if(state)for(let i=-1;i<=1;i++){
    m.ellipsoid(i*.059,.301,z+.029,.041,.039,.028,gold,7,4);
    if(state===2)m.ellipsoid(i*.057,.247+i%2*.023,z+.102,.031,i%2?.066:.044,.029,0xffa913,7,5);
  }
  if(zone==='shade'||zone==='tree'){
    m.curve([[-.421,0,-.196,.124,wood],[-.464,.326,-.24,.086,cedar],[-.436,.769,-.209,.073,wood],[-.234,.934,-.162,.031]]);
    blades(m,-.291,.911,-.127,.366,-.319,jade,10,lod,.337);
  }
  for(const d of sides){
    const x=d*.398;
    if(mist) {
      for(let i=0;i<3;i++)m.ellipsoid(x,.116,.257-i*.171,.137,.101,.148,i%2?0xe5c4eb:0xb896ef,7,4);
      if(!lod&&zone==='ring')loop(m,x,.213,.334,.106,.093,.017,pink,9);
    }else{
      blades(m,x,.089,.159,.187,.434,0x679f25,6,lod,.343);
      blossom(m,x,.224,.214,.106,bloom);
      if(!lod&&zone==='garden')blossom(m,x*.832,.347,.261,.084,bloom);
      if(zone==='pond')m.ellipsoid(.251*d,.091,.349,.141,.036,.123,lime,8,4);
    }
  }
  if(zone==='nut'){
    m.ellipsoid(-.279,.143,.332,.131,.119,.124,wood,9,5);
    m.ellipsoid(-.274,.177,.399,.114,.083,.07,pearl,8,4);
    rosette(m,.331,.039,.266,.266,jade,6);
  }
  if(zone==='beach')for(let j=0;j<4;j++)m.ellipsoid(-.233+.132*j,.091,.342,.076,.061,.063,j%2?jute:0x655b68,6,4);
}
