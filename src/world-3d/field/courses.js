import {cedar,teak,wood,jute,gold,ink,slate,silver,jade,red,pearl,lime,grape,pink,
  sides,rosette,stroke,loop,plank,blossom,leaf,shade,tau} from './details.js';

// The silhouette, including the support, identifies the obstacle. These
// are independent of the jump/climb motion used by the player's rig.
import {post,verge,cluster,sky,crag,links,arc,footboard,fabric} from './crossings.js';
import {finish as F,surface} from '../../preview-3d/surfaces.js';
import {mix} from '../../preview-3d/carpentry.js';

function boardwalk(m,lod){
  for(const d of sides){
    for(const x of [-.424,.054])post(m,x,.245*d,.629,lod);
    post(m,.49,d*.155,.764,lod);
    stroke(m,[[-.424,.536,.245*d],[-.208,.526,.245*d],[.054,.535,.245*d],[.49,.69,.155*d]],.019,jute);
  }
  for(let j=0;j<3;j++){
    const x=j*.448-.45,y=.19+j*.085;
    m.frustum(x,y/2,0,.069,.062,y,wood,7);
    for(let i=-1;i<=1;i++)footboard(m,x+i*.115,y,0,.042*i,.39,.111,i?cedar:jute,lod);
  }
  m.rod(.49,.661,-.155,.49,1.057,-.155,.022,wood);
  m.tri([.49,1.049,-.155],[.49,.871,-.155],[.741,.972,-.108],red);
}
function beam(m,lod,slide){
  for(const d of sides){
    const y=slide?.52+d*.28:.411;
    if(!slide||d>0)post(m,d*.412,0,y,lod);
    else verge(m,-.405,.126,lod);
  }
  m.group(0,slide?.52:.411,0,0,()=>{
    surface(m,F.bark,()=>m.sweep([[-.586,0,0,.154,wood],[-.312,.021,0,.143,cedar],
      [.044,.023,-.014,.143,0xbf6526],[.277,.026,.018,.136,cedar],[.582,0,0,.143,wood]],14,true));
    for(const d of sides){
      for(let i=0;i<(lod?1:4);i++)m.rod(d*(.585+i*.004),0,0,d*(.589+i*.004),0,0,.136-i*.034,i%2?cedar:jute,12);
      if(!slide)for(const x of [.455,.49])m.rod(d*x,0,0,d*(x+.023),0,0,.159,jute,11);
      else cluster(m,.317*d,.083,.086*d,.133,lod);
    }
    if(!lod)for(let i=0;i<5;i++){
      const a=i*tau/5;
      const y=.139*Math.sin(a),z=.14*Math.cos(a);
      m.curve([[-.537,y,z,.003,teak],[-.229,y+.031,z-.008,.008,wood],
        [.132,y+.025,z+.015,.006,0xffb657],[.492,y,z,.004,wood]],5);
    }
  },slide?1.12:1,0,slide?.531:0);
}
function bridge(m,lod,kind){
  const mist=kind==='cloud',magic=kind==='void'||kind==='ghost';
  for(const d of sides){
    const x=.499*d;
    if(kind==='sky')sky(m,x,.959,.222,lod);
    else if(kind==='canopy'){
      post(m,x,0,.817,lod);cluster(m,x,.807,0,.254,lod);
    }else post(m,x,0,.746,lod);
  }
  for(const d of sides){
    const z=d*.15;
    arc(m,-.492,.492,z,.475,.198,.022,jute,lod);
    if(!magic&&!mist){
      arc(m,-.488,.488,z,.646,.113,.019,jute,lod);
      if(!lod)for(let j=-3;j<=3;j++){
        const x=j*.129,y=.31+j*j*.013;
        m.rod(x,y,z,x,.536+j*j*.008,z,.013,cedar,6);
        for(const h of [y,.536+j*j*.008])m.frustum(x,h,z,.027,.028,.041,0xf7c874,7);
      }
    }
    for(const x of [-.49,.49])m.rod(x,.467,0,x,.471,z,.027,wood,5);
  }
  for(let j=-3;j<=3;j++){
    const x=.129*j,h=.295+.013*j*j;
    if(mist){
      for(const d of sides)m.ellipsoid(x,h+((j%2)*d)*.036,d*.088,.139,.104,.136,d>0?0xc7deff:pearl,8,5);
    }else if(magic){
      const c=kind==='void'?0x8b28ca:0x19d7dd;
      fabric(m,x,h,c,j,lod);
    }else footboard(m,x,h,0,.198*j,.369,.123,j%2?cedar:0xe99f49,lod);
  }
}
function swing(m,lod,kind){
  const tree=kind==='vine',wire=kind==='zip'||kind==='sky'||kind==='glide',lantern=kind==='lantern';
  if(tree){
    surface(m,F.pool,()=>m.ellipsoid(0,.013,0,.489,.038,.355,0x30bbd1,13,5));
    for(const d of sides)for(let i=0;i<3;i++)m.ellipsoid(.321*d+.089*i*d,.061,.162-i*.134,.082,.078,.09,i%2?slate:0xa79677,8,5);
    if(!lod)for(let i=0;i<3;i++)m.curve([[-.276,.053,.051*i,.004,pearl],[-.066,.054,.031+.049*i,.013,pearl],
      [.219,.055,.02+.057*i,.004,pearl]],5);
    m.curve([[-.523,0,0,.132,wood],[-.48,.679,0,.094,cedar],[-.297,.933,0,.086],[.437,.969,0,.059,wood]]);
    for(const d of sides)cluster(m,d*.41,.974,0,.242,lod);
    verge(m,-.436,.062,lod);verge(m,.444,-.098,lod);
  }else {
    for(const d of sides)kind==='sky'?sky(m,d*.517,1.009,.212,lod):post(m,d*.48,0,1.117,lod);
    if(wire||lantern)arc(m,-.478,.478,0,.998,.134,.024,wire?slate:jute,lod);
    else m.rod(-.47,.985,0,.47,.985,0,.058,cedar);
  }
  if(lantern){
    for(let i=-1;i<=1;i++){
      const x=.287*i,y=.574+Math.abs(i)*.075;
      m.rod(x,y-.238,0,x,.866+Math.abs(i)*.077,0,.032,red);
      surface(m,F.paper,()=>m.ellipsoid(x,y,0,.133,.157,.127,0xffb940,12,7));
      if(!lod)for(let j=-3;j<=3;j++){
        const r=.133*Math.sqrt(1-(j*.241)**2);
        m.frustum(x,y+.038*j,0,r+.001,r,.007,0xd8691e,13);
      }
      if(!lod)blossom(m,x,y,.126,.057,red);
      m.frustum(x,y-.212,0,.052,.017,.101,red,7);
    }
    return;
  }
  if(wire)for(const d of sides){
    m.rod(0,.874,d*.024,0,.874,d*.069,.088,slate,11);
    m.rod(0,.874,d*.069,0,.874,d*.084,.063,silver,11);
    m.rod(0,.874,d*.084,0,.874,d*.098,.031,ink,9);
  }
  for(const d of sides){
    const x=d*.174,u=wire?d*.024:x,y=wire?.832:.995;
    m.rod(u,y,0,x,.311,.027,.022,tree?jade:jute,6);
    if(tree&&!lod)for(let i=0;i<4;i++)leaf(m,x,.465+i*.119,.03,i%2?.79:-.75,.134,lime,-.528,.39);
  }
  m.block(0,.303,.03,.428,.076,.211,cedar,.031);
}
function wall(m,lod,kind){
  const ivy=kind==='vines',ledge=kind==='wall';
  for(const d of sides)post(m,.478*d,0,1.091,lod);
  if(ledge){
    for(let i=0;i<6;i++){
      m.block(0,.12+i*.161,0,.888,.163,.125,i%2?wood:cedar,.02);
      m.block((i%2?1:-1)*(.18+(i%3)*.06),.165+i*.149,.136,.205,.067,.171,jute,.027);
    }
    return;
  }
  for(let i=0;i<=5;i++){
    const y=.098+i*.178;
    arc(m,-.465,.465,0,y,.044,.021,i%5?jute:cedar,lod);
    for(let j=-2;j<=2;j++) {
      const x=j*.145;
      if(i===0)m.rod(x,.041,.028,x,.99,.028,.023,ivy?jade:jute,6);
      const h=y-.044+.0041*j*j;
      if(ivy)leaf(m,x,h,.025,.639*Math.sin(i*2.91+j*2),.179,(j+i)%2?lime:0x599321,-.812,.324);
      else if(!lod){
        m.frustum(x,h,.026,.031,.032,.081,0xd68d36,7);
        m.rod(x-.041,h,.018,x+.041,h,.021,.031,0xe9af65,7);
      }
    }
  }
}
function canopy(m,lod){
  m.curve([[-.427,0,0,.147,wood],[-.389,.444,0,.091],[-.346,.968,0,.075,cedar]]);
  m.curve([[-.423,.186,0,.117,wood],[-.233,.475,.025,.082],[.213,.48,0,.071],[.524,.665,0,.038]]);
  cluster(m,-.42,1,0,.292,lod);cluster(m,.5,.686,0,.196,lod);
  for(let i=-2;i<=2;i++)m.box(i*.139,.536+.021*i,0,.116,.057,.261,jute);
  verge(m,-.417,.055,lod);
}
function stair(m,lod){
  sky(m,0,1.344,.463,lod);
  const rail=[];
  for(let i=0;i<18;i++){
    const a=i*.384+.951,y=.129+i*.054;
    m.group(0,y,0,a,()=>{
      m.box(0,0,.337,.176,.058,.23,i%2?cedar:jute);
      if(!lod||i%3===0)m.frustum(0,.092,.435,.014,.013,.173,teak,5);
    });
    rail.push([.442*Math.sin(a),y+.173,.442*Math.cos(a),.022,jute]);
  }
  m.sweep(rail,6);
}
function cargo(m,lod,kind){
  function container(x,y,z,c){
    surface(m,F.zinc,()=>{
      m.block(x,y,z,.495,.329,.505,c,.024);
      if(!lod){
        for(const d of sides){
          const u=x+.118*d;
          m.box(u,y,z+.267,.214,.254,.016,mix(c,ink,.169));
          m.box(u,y,z+.28,.174,.219,.014,c);
          for(const k of sides)m.rod(u+.051*k,y-.114,z+.293,u+.051*k,y+.114,z+.293,.007,silver,4);
          m.rod(u-.024,y-.044,z+.3,u+.024,y-.044,z+.3,.008,ink,5);
        }
        m.box(x-.1,y+.064,z+.298,.047,.039,.008,pearl);
        for(let i=-3;i<=3;i++)m.box(x+i*.062,y+.166,z,.019,.011,.429,mix(c,pearl,.192));
      }
    });
    for(const d of sides){
      m.box(x,y+.143*d,z,.52,.04,.523,shade(c,1.43));
      if(!lod)for(let j=-2;j<=2;j++){
        if(d<0)m.box(x+.088*j,y,z+.25*d,.027,.294,.025,shade(c,.758));
        m.box(x+.25*d,y,z+.089*j,.024,.286,.026,shade(c,.776));
      }
    }
  }
  const blue=0x275abe;
  if(kind==='stack'||kind==='gap'){
    const gap=kind==='gap'?.379:.264;
    container(-gap,.174,0,blue);container(gap,.174,0,gold);
    if(kind==='stack'){
      container(0,.521,0,red);
      for(let i=-1;i<=1;i++)m.rod(i*.15,.012,.427,i*.15,.663,.263,.022,jute,6);
      for(let j=0;j<5;j++)m.rod(-.224,.084+j*.138,.41-j*.035,.224,.084+j*.138,.41-j*.035,.022,jute);
    }else{
      container(-gap,.52,0,red);container(gap,.52,0,blue);
    }
  }else if(kind==='chute'){
    for(const d of sides){
      m.box(-.316+d*.205,.297,0,.078,.572,.382,slate);
      m.box(-.33,.514,0,.587,.084,.663,slate);
      m.rod(-.568,.695,d*.318,-.045,.695,d*.318,.028,gold);
    }
    container(-.321,.74,-.018,red);
    m.rod(-.13,.715,0,-.046,.715,0,.127,ink,9);
    for(const d of sides)stroke(m,[[-.055,.668,.102*d],[.083,.593,.102*d],[.324,.193,.102*d],[.551,.131,.102*d]],.043,silver);
    plank(m,-.057,.631,0,.352,.147,0,.214,.058,slate);
    m.box(.44,.12,0,.226,.048,.234,slate);
  }else if(kind==='crane'){
    for(const d of sides){
      m.box(.456*d,.466,0,.129,.868,.161,gold);
      m.box(.456*d,.086,0,.214,.172,.294,slate);
      m.rod(.459*d,.691,0,.262*d,.884,0,.043,cedar);
    }
    m.block(0,.91,0,1.112,.133,.164,gold);
    m.rod(0,.892,0,0,.643,0,.037,ink);
    m.block(0,.598,0,.218,.184,.163,0xfcb514);
    m.curve([[0,.528,0,.028,slate],[.063,.455,0,.033,silver],[.039,.369,0,.038,slate],
      [-.041,.336,0,.031,slate],[-.097,.365,0,.017,silver],[-.103,.402,0,.002,silver]],8);
    for(const d of sides){
      m.box(.456*d,.509,.085,.063,.68,.013,0xdf9024);
      for(let j=0;j<4;j++)m.rod(.456*d,.242+j*.173,.09,.456*d,.242+j*.173,.105,.022,ink,6);
    }
    if(!lod)for(const x of [-.06,.023])m.rod(x-.047,.54,.079,x+.062,.653,.079,.023,ink,5);
  }else for(const d of sides){
    for(const s of sides)post(m,.398*d,.228*s,.658,lod);
    stroke(m,[[-.411,.505,d*.228],[0,.402,d*.228],[.411,.505,d*.228]],.033,jute);
    if(d>0)loop(m,.42,.232,.316,.103,.103,.036,red,12);
  }
}

function cliffs(m,lod,kind){
  const chain=kind==='chain',ledge=kind==='ledge';
  for(let i=-2;i<=2;i++){
    if(chain&&Math.abs(i)!==2) continue;
    const x=i*.204,h=chain?.947:1.06-i*i*.078;
    m.group(x,0,-.096,.073*i,()=>crag(m,.198,h,.203,i+5,lod,0));
    if(i%2===0)rosette(m,x,h+.039,-.099,.175,0x609123,5);
    if(!chain){
      const y=ledge?.393+.078*i:.407+.163*i;
      m.group(ledge?x:x*.479,y,.116,.061*i,()=>crag(m,ledge?.177:.122,.117,.117,i+5,true));
    }
    if(ledge)m.ellipsoid(x,.061,.143,.219,.123,.241,i%2?pearl:0xb4c9fc,7,5);
  }
  if(chain)links(m,lod);
  for(const d of sides)verge(m,.43*d,.119,lod);
}
function platforms(m,lod,kind){
  const gap=kind==='gap',grave=kind==='grave',pier=kind==='pier',float=kind==='float';
  const n=gap?2:kind==='steps'?4:3;
  for(let i=0;i<n;i++){
    const u=i/(n-1),x=(u-.5)*(n===4?.935:.856),z=(float?.079:.121)*Math.sin(i*4),y=gap?.376:grave?.151:pier?.307:.23+u*.379;
    m.group(x,y,z,.105*Math.sin(i),()=>{
      if(grave){
        m.block(0,-.083,0,.308,.142,.201,0x796367);
        m.block(0,.111,0,.269,.261,.103,0x9b8481,.028);
        m.block(0,.153,.057,.204,.229,.021,0x67586a,.009);
        if(!lod)for(let j=0;j<2;j++)m.box(0,.075+.028*j,.071,.107+j*.029,.009,.008,0xd6c9b6);
        m.ellipsoid(0,.241,0,.136,.141,.054,0xab9186,8,5);
        if(!lod)blossom(m,0,.184,.061,.076,0xd9b988,0x604949);
        rosette(m,.127,-.117,.053,.132,lime,4);
      }else if(pier){
        m.frustum(0,-.157,0,.073,.068,.317,wood,6);
        for(let j=-1;j<=1;j++)footboard(m,j*.094,0,0,Math.sin(j+.79*i)*.065,.349,.089,cedar,lod);
        if(!i)post(m,-.108,-.131,.353,lod);
      }else {
        const r=gap?.218:float?.159:.118;
        const h=gap?.348:.222;
        m.group(0,-h+.031,0,0,()=>crag(m,r,h,r*.973,i+2,lod,float?1:0));
        if(!float)rosette(m,0,.029,-.074,gap?.142:.088,0x75a213,lod?3:6,.346);
      }
    });
  }
}
function portal(m,lod){
  loop(m,0,.626,0,.435,.463,.109,0xb88666,15);
  m.ellipsoid(0,.621,0,.36,.381,.07,0x3829a7,14,6);
  for(let i=0;i<(lod?2:4);i++){
    const row=[];
    for(let j=0;j<=12;j++){
      const a=i*1.571+.174*j,r=.019+j*.026;
      row.push([r*Math.sin(a),.621+r*Math.cos(a),.088,.027+.002*j,j<6?0x80fff2:0x2093f6]);
    }
    m.sweep(row,5);
  }
  m.ellipsoid(0,1.114,0,.158,.161,.144,0xf3c989,10,6);
  for(const d of sides){
    m.ellipsoid(.064*d,1.135,.136,.022,.029,.021,ink,6,4);
    blossom(m,.425*d,.635,.111,.107,pearl);
    verge(m,.429*d,.085,lod);
    m.block(0,d===1?.169:.062,d===1?.132:.323,d===1?.528:.651,.105,.242,0xd0a076);
  }
}

const routes={
  agility_balance:[beam,.606],agility_course:[boardwalk,1.07],agility_ledge:[wall,1.104,'wall'],
  agility_net:[wall,1.104],agility_rope:[swing,1.14],agility_zip:[swing,1.14,'zip'],
  canopy_course_log_slide:[beam,.995,true],canopy_course_rope_bridge:[bridge,.997,'canopy'],
  canopy_course_treetop_walk:[canopy,1.19],canopy_course_vine_swing:[swing,1.153,'vine'],
  cloud_steps_cloud_bridge:[bridge,.778,'cloud'],cloud_steps_glide:[swing,1.14,'glide'],
  cloud_steps_ledge:[cliffs,1.21,'ledge'],cloud_steps_rock_climb:[cliffs,1.21],
  cloud_steps_stepping_stones:[platforms,.714,'steps'],
  container_yard_run_chute:[cargo,.938,'chute'],container_yard_run_crane:[cargo,1.007,'crane'],
  container_yard_run_gap:[cargo,.732,'gap'],container_yard_run_ropes:[cargo,.683],
  container_yard_run_stack:[cargo,.724,'stack'],
  rift_leap_chain_climb:[cliffs,1.126,'chain'],rift_leap_chasm:[platforms,.481,'gap'],
  rift_leap_floating_rocks:[platforms,.669,'float'],rift_leap_portal_dive:[portal,1.29],
  rift_leap_void_bridge:[bridge,.778,'void'],supertree_skyway_bridge:[bridge,1.11,'sky'],
  supertree_skyway_stairs:[stair,1.593],supertree_skyway_vines:[wall,1.104,'vines'],
  supertree_skyway_zipline:[swing,1.133,'sky'],wraith_run_broken_pier:[platforms,.697,'pier'],
  wraith_run_ghost_bridge:[bridge,.778,'ghost'],wraith_run_gravestones:[platforms,.584,'grave'],
  wraith_run_lantern_swing:[swing,1.14,'lantern']
};
export function course(o,lod){
  const [draw,h,kind]=routes[o.objId]||routes.agility_course;
  return [m=>draw(m,lod,kind),1.248,h,o.def.agilityMotion||'jump'];
}

