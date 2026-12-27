import {wornPendant} from './jewels.js';
import {fishingPack} from './offhand.js';
import {jacketShape,hem} from './apparel.js';
import {headpiece} from './hats/gear.js';
import { tailoring } from './tailoring.js';
import { backQuiver, fieldGear } from './fieldGear.js';
import { hatTrim } from './millinery.js';
import { mantle } from './mantles.js';
import { metal } from './finish.js';
import { bead, badge, gold, gleam, ink, leather, pearl, rigid, sides, silver, stroke } from './figure.js';
import { flower, leaves, headwear } from './headwear.js';
import { wardrobes } from './wardrobe.js';

function strap(m,side,c,back=false) {
  const dir=back?-1:1;
  const path=[[-.323*side,.782,.313*dir],[-.165*side,.65,.398*dir],[0,.546,.412*dir],
    [.161*side,.434,.377*dir],[.279*side,.347,.258*dir]];
  stroke(m,path,.046,c,7,true);
  m.group(0,.54,dir*.438,0,()=>{
    m.block(0,0,0,.139,.116,.031,gold,.009);
    m.block(0,0,dir*.019,.089,.067,.017,leather,.006);
  },1,0,-side*.59);
}
function pockets(m,dark,cloth,edge) {
  for (const d of sides) m.group(d*.215,.549,.349,d*.479,()=>{
    m.block(0,0,0,.18,.169,.067,dark,.024);
    m.block(0,-.01,.012,.162,.138,.066,cloth,.021);
    m.block(0,.042,.052,.165,.044,.021,dark,.009);
    bead(m,0,.017,.068,.016,edge);
  });
}
function pass(m,strap,colour) {
  for (const d of sides) m.rod(.16*d,.805,.431,.03*d,.569,.473,.019,strap,5);
  m.block(0,.507,.429,.17,.135,.041,ink,.016);
  m.block(0,.508,.452,.155,.115,.019,pearl,.007);
  m.block(-.037,.512,.466,.052,.07,.014,colour,.005);
  for (const i of [-1,1]) m.box(.033,.514+i*.019,.464,.05,.014,.013,ink);
}
function jacket(m,id,[dark,main,edge,,cut,detail]) {
  const long=cut==='robe'||cut==='mantle',waist=cut==='wrap'||cut==='sash';
  const seam=long?gold:edge;
  m.lathe([[long?.166:.229,long?.399:.266,long?.368:.259,ink],
    [long?.187:.26,long?.415:.317,long?.369:.284,dark],[.333,.385,.336,main],
    [.485,.435,.393,main],[.66,.473,.418,main],[.738,.471,.422,dark,0,.072],
    [.777,.477,.426,seam,0,.093],[.812,.465,.417,dark,0,.099],
    [.812,.421,.382]],24,true);
  if (cut==='cuirass'||cut==='plates'||cut==='coat'||cut==='vest') {
    m.lathe([[.334,.394,.354,dark],[.358,.408,.366,leather],[.423,.434,.393,seam],[.436,.428,.39]],24);
    if (cut==='plates') {
      for (let i=0;i<3;i++) {
        const y=.378+i*.129,r=.437+Math.min(1,i)*.039;
        m.lathe([[y,r,r*.911,dark,0,.049],[y+.031,r+.008,r*.916,main,0,.049],
          [y+.108,r+.004,r*.91,detail==='studs'?0xf89036:edge,0,.052],[y+.124,r,r*.907]],20);
        for (const d of sides) for (const s of sides) bead(m,s*.261,y+.064,d*(r*.913-.069),.027,edge);
      }
    } else {
      for (let i=0;i<2;i++) {
        const y=.514+.119*i;
        if (detail==='ties'||detail==='frogs') for (const d of sides)
          m.rod(-.15,y-.047*d,.407,.15,y+.047*d,.407,.018,gold,6);
        else bead(m,0,y,.421,.039,gold);
      }
      if (detail==='sapphire'||detail==='medal'||detail==='lance') {
        for (const d of sides) m.rod(.327*d,.734,.322,.106*d,.613,.429,.027,edge,6);
        badge(m,0,.609,.457,.121,detail==='sapphire'?0x167bd8:gold,detail==='medal'?8:4);
      }
    }
    if (cut==='vest') for (const d of sides) m.rod(d*.129,.689,.413,d*.129,.323,.354,.032,0xe0974b,7);
    if (detail==='bandolier') {
      for (const d of sides) {
        m.rod(.26*d,.777,.359,.304*d,.482,.305,.029,edge,7);
        strap(m,d,leather,true);
      }
    }
  }
  if (waist) {
    for (const d of sides) m.group(0,.651,0,0,()=>{
      m.lathe([[-.082,.472,.419,dark],[-.052,.487,.438,d>0?main:edge],[.058,.479,.43,dark],[.078,.471,.418]],24);
    },1,0,d*.207);
    if (detail==='quiver'||detail==='patch'||detail==='leaf') strap(m,-1,leather);
    if (detail==='knot') {
      bead(m,.241,.545,.413,.079,main);
      for (const d of sides) m.group(.25,.545,.401,0,()=>m.ellipsoid(0,-.079,0,.047,.139,.038,edge,9,4),1,0,d*.564);
    }
    if (detail==='jewel') badge(m,0,.546,.456,.104,gold);
    if (detail==='leaf') leaves(m,-.219,.403,.362,1.15);
    if (detail==='patch') m.block(.238,.57,.369,.143,.133,.028,0xf7bc74);
    if (detail==='flowers') flower(m,0,.634,.45,.094,gleam);
    if (detail==='mala') for (let i=-6;i<=6;i++) {
      const a=i*.238;
      bead(m,.454*Math.sin(a),.58+.211*(1-Math.cos(a)),.437*Math.cos(a),.057,i%2?leather:0xac5324);
    }
    if (detail==='mala') m.frustum(0,.467,.428,.073,.024,.131,gold,9);
  }
  if (long) {
    for (const d of sides) {
      stroke(m,[[0,.694,.447],[d*.11,.437,.414],[d*.252,.192,.301]],.021,gold);
      if (cut==='robe') {
        m.block(d*.209,.471,.353,.118,.398,.053,gold,.025);
        m.block(d*.209,.491,.377,.087,.363,.027,pearl,.01);
        m.block(d*.209,.507,.401,.031,.113,.014,gold,.006);
        m.block(d*.209,.53,.404,.073,.024,.013,gold,.006);
      }
    }
    if (detail==='moon') {
      const pt=i=>[.09*Math.cos(i*.49),.669+.09*Math.sin(i*.49),.47];
      for (let i=2;i<11;i++) m.rod(...pt(i),...pt(i+1),.014+.027*Math.sin((i-2)*Math.PI/8),gold,6);
    } else if (detail==='sun') {
      m.block(0,.565,.448,.055,.224,.039,gold,.018);
      m.block(0,.595,.458,.18,.053,.035,gold,.017);
    } else badge(m,0,.659,.465,.114,gold,detail==='star'?5:4);
  }
  if (cut==='fur') {
    for (let i=-9;i<9;i++) {
      const a=i*Math.PI/9;
      m.ellipsoid(.417*Math.sin(a),.771-.081*Math.cos(a),.381*Math.cos(a),.116,.093,.103,i%2?pearl:0xffd9a4,8,5);
    }
    for (const d of sides) for (const y of [.37,.489]) m.rod(.096*d,y,.419,-.095*d,y+.112,.419,.019,gold);
  }
  if (cut==='apron') {
    for (const d of sides) {
      m.rod(.244*d,.796,.364,.184*d,.477,.38,.031,detail==='tape'&&d>0?edge:dark);
      bead(m,d*.181,.608,.409,.025,gold);
      m.rod(.293*d,.78,-.315,-.182*d,.428,-.386,.028,dark);
    }
    m.block(0,.487,.388,.37,.312,.077,detail==='scarf'?pearl:main,.035);
    m.block(0,.445,.433,.239,.131,.031,dark,.014);
    m.block(0,.439,.449,.215,.097,.021,detail==='scarf'?pearl:main,.008);
    if (detail==='tea') for (const i of [-1,0,1]) bead(m,i*.069,.436,.477,.023,ink);
    if (detail==='blooms') flower(m,0,.482,.477,.062,gold);
    if (detail==='scarf') bead(m,.139,.724,.424,.063,0xde1931);
    if (detail==='tape') for (let i=0;i<6;i++) m.box(.217,.738-i*.051,.407,.045,.012,.019,ink);
    if (detail==='stripes') for (const d of sides) for (let i=0;i<3;i++)
      m.rod(d*.279,.673,.347,d*(.142+.047*i),.773,.383,.012,pearl);
  }
  if (cut==='zip') {
    m.rod(0,.704,.432,0,.281,.319,.013,pearl,6);
    m.block(0,.666,.457,.048,.091,.026,silver,.012);
    for (const d of sides) {
      m.rod(.134*d,.73,.418,.154*d,.524,.412,.009,edge,6);
      bead(m,.154*d,.519,.418,.019,pearl);
      m.rod(.229*d,.505,.36,.277*d,.412,.309,.013,dark);
    }
    m.ellipsoid(0,.714,-.385,.315,.184,.115,dark,14,7);
    if (id==='delivery_rider') {
      m.block(0,.625,-.454,.543,.519,.27,dark,.047);
      m.block(0,.654,-.501,.52,.453,.228,main,.039);
      m.block(0,.773,-.611,.487,.054,.019,pearl);
    }
    if (detail==='heart') for (const d of sides) bead(m,.184+.023*d,.538,.4,.031,0xff99b8);
    if (detail==='driver'||detail==='badge') m.block(.217,.547,.405,.112,.082,.024,edge,.009);
    if (detail==='founder') badge(m,-.222,.582,.394,.066,edge);
  }
  if (cut==='tunic'||cut==='suit'||cut==='field') {
    m.tri([-.218,.792,.426],[0,.54,.461],[.218,.792,.426],pearl);
    for (const d of sides) {
      m.tri([.272*d,.784,.366],[.162*d,.573,.397],[0,.523,.461],dark);
      m.rod(.247*d,.786,.394,0,.532,.469,.018,detail==='pass'?edge:pearl,6);
    }
    if (cut==='field') {
      pockets(m,dark,main,edge);
      if (detail==='camo'||detail==='leaves') {
        for (const d of sides) for (let i=0;i<4;i++)
          m.ellipsoid(d*.259,.337+i*.11,-.259-i*.034,.109,.047,.057,i%2?dark:edge,7,4);
      }
      if (detail==='lens'||detail==='bobber') strap(m,1,leather,true);
      if (detail==='silver'||detail==='signal') badge(m,.189,.678,.402,.05,edge,6);
    }
    if (detail==='pass'||detail==='driver'||detail==='medic') pass(m,dark,detail==='medic'?0xf75863:main);
    else if (detail==='bow') {
      for (const d of sides) m.ellipsoid(d*.072,.716,.435,.064,.048,.035,dark,9,4);
      bead(m,0,.715,.462,.034,ink);
    } else if (cut==='suit') {
      m.group(0,.651,.442,0,()=>m.frustum(0,0,0,.052,.026,.17,detail==='sound'?gold:dark,4),1,0,.144);
    }
    if (cut!=='field') for (let i=0;i<2;i++) bead(m,0,.392+.083*i,.4,.025,gold);
  }
  if (cut==='reflector') {
    for (const y of [.407,.632]) m.frustum(0,y,0,y>.5?.47:.424,y>.5?.479:.443,.068,edge,20);
    m.block(0,.542,.445,.092,.364,.037,dark,.015);
    if (id==='firefighter') for (const d of sides) {
      m.frustum(.127*d,.624,-.437,.115,.108,.513,0xf3ca37,12);
      m.frustum(.127*d,.639,-.437,.122,.122,.081,ink,12);
    }
    if (detail==='ticket') for (let i=0;i<3;i++) bead(m,0,.441+.103*i,.474,.021,gold);
  }
  if (detail==='quiver') strap(m,-1,leather,true);
}

// The knot and both tails sit to one side of the quiver and the backpack.
// Curve the hem away from the coat as the hero picks up speed.
function scarf(m,[cloth,resist,print],time,walk) {
  rigid(m,'batik/'+cloth,part=>{
    part.lathe([[.711,.458,.428,cloth],[.741,.49,.456,resist],
      [.758,.493,.459,cloth],[.806,.481,.444,cloth],[.824,.458,.414,resist]],24,true);
    part.ellipsoid(-.368,.778,-.293,.124,.084,.098,cloth,10,6);
    for(const side of sides) {
      part.group(.285*side,.778,.375,.54*side,()=>{
        if(print==='sireh') badge(part,0,0,0,.055,resist,6);
        else if(print==='pandan') {
          for(const d of sides)part.rod(0,-.023,0,d*.058,.022,0,.016,resist,5);
        } else {
          for(const d of sides)for(const s of sides)bead(part,.022*s,.019*d,0,.022,resist);
          bead(part,0,0,.018,.017,gold);
        }
      });
    }
  });
  for(const d of sides) {
    const length=d===1?.465:.35;
    const edge=(t,side)=>{
      const wind=Math.sin(time*5.13-4*t+d)*(.019+.035*walk);
      return [-.341+.084*d*t+.059*side+wind*t,.766-length*t+walk*.177*t*t+.021*side*d*t,
        -.313-(.165+walk*.264)*t+.035*side*t-.036*Math.sin(t*4)];
    };
    const rows=[0,.33,.63,.77,.853,.908,1];
    for(let i=1;i<rows.length;i++){
      const a=rows[i-1],b=rows[i];
      m.quad(edge(a,-1),edge(a,1),edge(b,1),edge(b,-1),i===4||i===6?resist:cloth);
    }
  }
}

// The numbered trims follow OUTFITS in game/personal. The two training
// looks share a base but have different hems, footwear and embroidery.
const fabric={
  1:[0x273e6a,0xfbf1db,0x355386,'pencil','tunic','school'],
  3:[0x243651,0xf6cf55,pearl,'tuft','jersey','shorts'],
  5:[0x90223c,0xe9353e,pearl,'tuft','jersey','lions'],
  6:[0x293861,0x366584,0xffdb8c,'flower','apron','batik'],
  7:[0x832f46,0xcb273f,pearl,'winter','winter','fir'],
  8:[0x153d51,0x197c69,0xb7f57b,'visor','cuirass','hydra'],
};
function specialTrim(m,look) {
  if (look===1) {
    m.frustum(0,.591,.478,.055,.034,.246,0x324979,5);
    bead(m,0,.587,.527,.021,gold);
    badge(m,.199,.651,.454,.048,gold,6);
  } else if (look===3) {
    m.lathe([[.192,.286,.275,ink],[.259,.382,.329,0x202e51],
      [.417,.437,.395,0x263151],[.454,.442,.401,pearl]],20);
    for(const d of sides)m.rod(.413*d,.442,.113,.347*d,.246,.116,.021,pearl,5);
  } else if (look===5) {
    for(const d of sides) {
      m.group(0,0,0,d===1?0:Math.PI,()=>{
        for(const a of sides)m.rod(a*.275,.746,.372,0,.631,.474,.029,pearl);
        // Sew 65 into each face of the shirt.
        for(const a of sides) {
          const x=.077*a;
          for(const y of [.371,.462,.553])m.box(x,y,.433,.109,.024,.026,pearl);
          m.box(x-.048,.51,.433,.026,.113,.026,pearl);
          m.box(x+.048,.416,.433,.026,.105,.026,pearl);
          if(a<0)m.box(x-.048,.416,.433,.026,.105,.026,pearl);
        }
      });
    }
  } else if (look===6) {
    for(const [x,y] of [[-.16,.563],[.12,.437],[.194,.664]])
      flower(m,x,y,.456,.079,0xff93b6);
  } else if (look===7) {
    for(let i=0;i<20;i++){
      const a=i*.31416;
      bead(m,.451*Math.cos(a),.69,.425*Math.sin(a),.074,pearl);
    }
    m.lathe([[.364,.412,.362,leather],[.457,.444,.402,ink],[.465,.404,.372]],20);
    m.block(0,.409,.406,.131,.113,.038,gold,.014);
    m.box(0,.41,.429,.081,.058,.016,ink);
  } else if (look===8) {
    m.ellipsoid(0,.584,.449,.21,.163,.046,0x115644,14,7);
    for(let i=-1;i<=1;i++) {
      const h=.596-.045*Math.abs(i),x=i*.11;
      bead(m,x,h,.481,.066,0xb5ee58);
      bead(m,x,h+.019,.536,.021,ink);
    }
  }
}
export function costume(m,id,time,walk,kit,motion={}) {
  const look=kit?.costume||0;
  if(kit?.outfit&&wardrobes[kit.outfit])id=kit.outfit;
  const palette=fabric[look]||wardrobes[id];
  const [dark,cloth,edge,,cut,detail]=palette;
  const trailing=cut==='mantle'||cut==='robe'||cut==='cuirass'||detail==='jewel';
  const aux=kit?.guardPattern;
  const covered=!!(kit?.cape||trailing&&!['tank','delivery','quiver'].includes(detail));
  const pack=aux?.box||aux?.quiver;
  const hidePack=!!(covered||pack);
  rigid(m,'suit/'+id+'/'+look+'/'+hidePack+'/'+(!look&&kit?.mail?.id),part=>{
    if(kit?.mail&&!look){
      jacketShape(part,kit.mail);
      if(!hidePack)fieldGear(part,id,palette);
      if(id==='firefighter')for(const d of sides){
        part.frustum(.127*d,.624,-.437,.115,.108,.513,0xf3ca37,12);
        part.frustum(.127*d,.639,-.437,.122,.122,.081,ink,12);
      }
    }else{
      jacket(part,id,palette);
      if(look) specialTrim(part,look);
      else{
        if(!hidePack)fieldGear(part,id,palette);
        tailoring(part,id,palette,hidePack);
      }
    }
  });
  if(!look&&kit?.greaves)rigid(m,'hem/'+kit.greaves.id,part=>hem(part,kit.greaves));
  const fitted=!look&&kit?.helmPattern;
  m.group(0,0,0,-(motion.turn||0),()=>rigid(m,fitted?'hat/'+fitted.id:'cap/'+id+'/'+look+'/'+(kit?.helm||0),part=>{
    if(fitted)return part.group(0,1.302,0,0,()=>headpiece(part,fitted));
    if(look===7) {
      part.curve([[0,1.351,0,.304,cloth],[.045,1.553,0,.183,cloth],
        [.252,1.613,0,.09,cloth],[.427,1.474,0,.03,cloth]],18);
      for(let i=0;i<18;i++)bead(part,.306*Math.sin(i*.349),1.347,.259*Math.cos(i*.349),.07,pearl);
      bead(part,.437,1.441,0,.101,pearl);
    } else {
      headwear(part,id,palette);
      hatTrim(part,id,palette);
    }
    metal(part,0,kit?.helm);
  }));
  if (detail==='quiver'||aux?.quiver) backQuiver(m,id,{time,walk,...motion},aux?.quiver?aux:null,covered);
  if(aux?.box)fishingPack(m,aux,motion.stride||0,covered);
  if(!look&&kit?.pendant)wornPendant(m,kit.pendant,{time,walk,...motion});
  if (kit?.scarf) scarf(m,kit.scarf,time,walk);
  if(covered){
    mantle(m,id,{time,walk,...motion},dark,kit?.cape||cloth,cut==='mantle'?gold:edge,kit?.cloak);
  }
}
