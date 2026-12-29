import {settle} from './tresses.js';
import { bib,workCoat } from './workCoats.js';
import { journey } from './travelDress.js';
import { pelt, vestOpening } from './sashes.js';
import {fitJacket,onCollar} from './fitMascot.js';
import {printMotif} from './batik.js';
import {vestments} from './vestments.js';
import {silks,ties} from './silks.js';
import {sheet,piping,tint} from '../modelling.js';
import {regalia,follow} from './regalia.js';
import {utility,lapels} from './livery.js';
import {wornPendant} from './jewels.js';
import {fishingPack} from './offhand.js';
import {drape} from './drape.js';
import {surface,finish,tailoring as trimPalette} from '../surfaces.js';
import {jacketShape,hem} from './apparel.js';
import {headpiece} from './hats/gear.js';
import { tailoring } from './tailoring.js';
import { backQuiver, fieldGear } from './fieldGear.js';
import { hatTrim } from './millinery.js';
import { mantle } from './mantles.js';
import { metal } from './finish.js';
import { bead, badge, gold, gleam, ink, leather, pearl, rigid, sides, silver, stroke } from './figure.js';
import { flower, headwear } from './headwear.js';
import { wardrobes } from './wardrobe.js';

function strap(m,side,c,quiver=false) {
  // A broad strap goes under the back-mounted case and turns around
  // the coat towards the front strap at each shoulder.
  const at=(t,k=0,r=0)=>{
    const a=(t-.5)*2.68;
    const lift=(quiver?.094:.046)-.016*Math.abs(a)-(quiver?.114:.062)*(a/1.34)**8;
    return follow(Math.PI+side*a,.553-.177*a+k*.048,lift+r);
  };
  surface(m,finish.leather,()=>{
    sheet(m,(t,v)=>at(t,2*v-1,.008*Math.sin(v*Math.PI)),32,5,
      (t,v)=>v===0||v===1?tint(c,.69):tint(c,1.104+.129*v),side<0);
    for(const d of sides) {
      piping(m,u=>at(u,d),27,.007,tint(c,.629),5);
      for(let j=0;j<14;j++)piping(m,t=>at((j+.183+t*.593)/14,.701*d,.007),2,.004,0xe6924a,4);
    }
  });
  const t=quiver?.23:.497;
  m.group(...at(t,0,.014),Math.PI+side*(t-.5)*2.68,()=>{
    m.block(0,0,0,.139,.116,.031,gold,.009);
    m.block(0,0,.019,.089,.067,.017,leather,.006);
    m.block(.029,0,.029,.049,.018,.012,gleam,.005);
  },1,0,-side*.414);
}
function pass(m,strap,colour) {
  // The lanyard rests on top of the lapels. A short brass clasp joins
  // both halves just above the tilted card and below the tie knot.
  for (const d of sides) m.curve([[.156*d,.749,.453,.011,strap],
    [.122*d,.673,.491,.012],[.073*d,.581,.505,.012],[.008*d,.493,.484,.012]],7);
  m.group(0,.421,.44,0,()=>{
    m.block(0,0,0,.176,.128,.023,ink,.011);
    m.block(0,0,.014,.157,.106,.016,pearl,.007);
    m.block(-.037,.004,.027,.048,.055,.009,colour,.004);
    for (const i of [-1,1])m.box(.034,.007+i*.014,.027,.053,.01,.007,ink);
    m.block(0,.06,.021,.033,.044,.014,gold,.006);
  },1,.311);
}
function jacket(m,id,palette) {
  const [dark,main,edge,,cut,detail]=palette;
  const long=cut==='robe'||cut==='mantle'&&id!=='ranger',waist=cut==='wrap'||cut==='sash';
  const seam=long?gold:edge;
  // Close short uniforms over the lower curve. Keep the cream at the
  // bottom visible between the edges of a wrap, breastplate or mantle.
  const closed=cut==='field'||cut==='zip'||cut==='tunic'||cut==='suit'||cut==='reflector'||cut==='apron';
  const hem=closed?[[.111,0,0,dark],[.12,.111,.103,dark],[.137,.164,.146,dark],
    [.169,.228,.201,main],[.208,.275,.253,main],[.27,.332,.292,main]]:
    long?[[.155,.263,.246,ink],[.159,.338,.319,dark],[.182,.387,.354,gold],
      [.201,.397,.359,dark],[.258,.392,.357,main]]:
    [[.229,.274,.265,ink],[.248,.306,.284,dark],[.27,.333,.301,main]];
  m.lathe([...hem,[.333,.385,.336,main],
    [.392,.41,.365,main],[.448,.426,.382,main],[.485,.435,.393,main],
    [.534,.451,.404,main],[.587,.464,.413,main],[.631,.471,.418,main],
    [.66,.473,.418,main],[.738,.471,.422,dark,0,.072],
    [.777,.477,.426,seam,0,.093],[.812,.465,.417,dark,0,.099],
    [.812,.371,.338,dark,0,.099]],32,true);
  if (cut==='cuirass'||cut==='plates'||cut==='coat'||cut==='vest') {
    if (detail==='hydra') {
      m.lathe([[.334,.394,.354,dark],[.358,.408,.366,leather],[.423,.434,.393,seam],[.436,.428,.39]],24);
    } else regalia(m,id,palette);
    if (detail==='bandolier')for(const d of sides)strap(m,d,leather);
  }
  if (waist||id==='ranger') silks(m,id,palette);
  else if (long) vestments(m,id,palette);
  if(id==='brawler') for(const d of sides)vestOpening(m,d,dark,edge);
  if (cut==='fur') {
    pelt(m);
    for (const d of sides) for (const y of [.37,.489]) m.rod(.096*d,y,.419,-.095*d,y+.112,.419,.019,gold);
  }
  if (cut==='apron') {
    for (const d of sides) {
      m.rod(.244*d,.796,.364,.184*d,.477,.38,.031,detail==='tape'&&d>0?edge:dark);
      bead(m,d*.181,.608,.409,.025,gold);
      m.rod(.293*d,.78,-.315,-.182*d,.428,-.386,.028,dark);
    }
    bib(m,id,dark);
    if (detail==='tea') for (const i of [-1,0,1]) bead(m,i*.069,.436,.477,.023,ink);
    if (detail==='blooms') flower(m,0,.482,.477,.062,gold);
    if (detail==='scarf') bead(m,.139,.724,.424,.063,0xde1931);

  }
  if (cut==='zip') {
    m.rod(0,.704,.432,0,.281,.319,.013,pearl,6);
    m.block(0,.666,.457,.048,.091,.026,silver,.012);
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
  if (cut==='field') {
    utility(m,id,palette);
    if (detail==='lens'||detail==='bobber') strap(m,1,leather);
  }
  if (cut==='tunic'||cut==='suit') {
    lapels(m,id,palette);
    if (detail==='pass') pass(m,dark,main);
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
  workCoat(m,id,palette);
  journey(m,id);
  if (detail==='quiver') strap(m,-1,leather,true);
}

// The knot and both tails sit to one side of the quiver and the backpack.
// Curve the hem away from the coat as the hero picks up speed.
function scarf(m,[cloth,resist,print],time,walk) {
  rigid(m,'batik/'+cloth+'/'+print,part=>{
    part.lathe([[.715,.451,.426,cloth,0,.096],[.73,.496,.477,resist,0,.099],
      [.747,.511,.49,cloth,0,.095],[.828,.498,.477,cloth,0,.041],
      [.849,.481,.453,resist,0,.028],[.86,.471,.447,cloth,0,.031],[.851,.422,.384,cloth,0,.031]],24,true);
    part.ellipsoid(-.368,.778,-.293,.124,.084,.098,cloth,10,6);
    for(const side of [-2,-1,0,1,2]) {
      const a=side*.368;
      part.group(.507*Math.sin(a),.733+Math.abs(side)*.015,.486*Math.cos(a),a,()=>{
        part.group(0,0,.006,0,()=>printMotif(part,print,cloth,resist,gold,true),side?.05:.065,-.12);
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
  // Only simplify the garment. Even at the reduced effects setting the
  // player keeps the same expression, finger placement and silhouette.
  const clothLevel=m.coarse||motion.lightCloth?1:0;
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
      const plate=cut==='cuirass'||cut==='plates';
      surface(part,plate?finish.metal:finish.cloth,()=>jacket(part,id,palette),trimPalette);
      if(look) specialTrim(part,look);
      else{
        if(!hidePack)fieldGear(part,id,palette);
        tailoring(part,id,palette,hidePack);
      }
    }
    if(!kit?.mail||look)drape(part,0,cut==='cuirass'||cut==='plates'?'mail':'hero');
    fitJacket(part);
  },clothLevel);
  if(!look&&!kit?.mail)onCollar(m,()=>ties(m,id,time,walk,motion,palette));
  if(!look&&kit?.greaves)rigid(m,'hem/'+kit.greaves.id,part=>{
    hem(part,kit.greaves);
    fitJacket(part);
  });
  const fitted=!look&&kit?.helmPattern;
  m.group(0,.024,0,(motion.look||0)-(motion.turn||0),()=>{
    const first=m.count;
    rigid(m,fitted?'hat/'+fitted.id:'cap/'+id+'/'+look+'/'+(kit?.helm||0),part=>{
      if(fitted)return part.group(0,fitted.family==='plate'?1.348:1.302,0,0,()=>headpiece(part,fitted));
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
    },clothLevel);
    if(!fitted&&!look&&(id==='dancer'||id==='tuition_teacher'||id==='florist'))
      settle(m,first,time,walk,motion,id!=='dancer');
  });
  onCollar(m,()=>{
    if (detail==='quiver'||aux?.quiver) backQuiver(m,id,{time,walk,...motion},aux?.quiver?aux:null,covered);
    if(aux?.box)fishingPack(m,aux,motion.stride||0,covered);
    if(!look&&kit?.pendant)wornPendant(m,kit.pendant,{time,walk,...motion});
    if (kit?.scarf) scarf(m,kit.scarf,time,walk);
    if(covered){
      mantle(m,id,{time,walk,...motion},dark,kit?.cape||cloth,cut==='mantle'?gold:edge,kit?.cloak);
    }
  });
}
